// src/main.js
// Main initialization & 60fps loop for Tịnh Tâm Tự (Vite + Vanilla JS + Three.js).

import './styles/main.css';
import * as THREE from 'three';
import {
  ECON_GOD_BLESSINGS,
  PILGRIMAGE_ENCOUNTERS,
  ZONES
} from './config/gameData.js';
import { GameState } from './state/gameState.js';
import { AudioSystem } from './audio/soundEngine.js';
import { createScenePipeline, TempleWorld, SandboxDecorManager } from './scene/templeWorld.js';
import { ChibiMonk, CompanionManager, PilgrimSystem, BossBattle } from './scene/character.js';
import {
  SweepingGame,
  RhythmGame,
  MeditationGame,
  TeaGame,
  CloudFlightGame,
  TempleEvents
} from './minigames/minigames.js';
import { PhotoMode, UIManager } from './ui/hudController.js';
import { CloudSyncService } from './services/cloudSync.js';

function lerpAngle(a, b, t) {
  const twoPi = Math.PI * 2;
  let diff = (b - a) % twoPi;
  if (diff > Math.PI) diff -= twoPi;
  if (diff < -Math.PI) diff += twoPi;
  return a + diff * t;
}

const TIME_MODES_ORDER = ['sunset', 'night', 'rain', 'dawn', 'auto'];

class TempleGameApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.hasEnteredTemple = false;
    this.activeMinigame = null; // null | 'rhythm' | 'meditate' | 'tea' | 'cloud'
    this.isFirstPerson = false;

    this.keys = new Set();
    this.mobileMove = { x: 0, z: 0 };
    this.joystickPointerId = null;
    this.cameraPointerId = null;
    this.isDraggingCamera = false;
    this.lastPointer = { x: 0, y: 0 };

    this.camYaw = 0.0;
    this.camPitch = 0.42;
    this.camDistance = 6.6;
    this.camLookCurrent = new THREE.Vector3(0, 1.15, 5.5);
    this.steleRefreshTimer = 0;
    this.gardenVisualTimer = 0;
    this.cloudSyncTimer = 0;

    this.bodhiCooldown = 0;
    this.koiFeedCooldown = 0;
    this.econWorshipCooldown = 0;
    this.encounterCooldown = 0;
    this.promptNeedsBroomEquip = false;
    this.isSummitMeditation = false;

    const pipeline = createScenePipeline(this.container);
    this.scene = pipeline.scene;
    this.camera = pipeline.camera;
    this.renderer = pipeline.renderer;
    this.composer = pipeline.composer;
    this.bloomPass = pipeline.bloomPass;

    this.initSystems();
    this.bindControls();

    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initSystems() {
    this.gameState = new GameState();
    this.cloudSync = new CloudSyncService({ gameState: this.gameState });
    this.audio = new AudioSystem();
    this.world = new TempleWorld(this.scene);

    const maxAniso = Math.min(16, this.renderer.capabilities.getMaxAnisotropy());
    this.world.group.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.anisotropy = maxAniso;
          if (m.bumpMap) m.bumpMap.anisotropy = maxAniso;
        });
      }
    });

    this.monk = new ChibiMonk();
    this.playerPos = new THREE.Vector3(0, 0, 5.8);
    this.monk.group.position.copy(this.playerPos);
    this.monk.group.rotation.y = 0;
    this.scene.add(this.monk.group);

    this.ui = new UIManager({
      gameState: this.gameState,
      audio: this.audio,
      camera: this.camera,
      cloudSync: this.cloudSync,
      onToggleBroom: () => this.toggleBroom(),
      onSpawnLeaves: () => this.sweepingGame.spawnFreshLeaves(true),
      onNewDay: () => this.sweepingGame.spawnFreshLeaves(true),
      onTriggerInteract: () => {
        if (this.promptNeedsBroomEquip) {
          this.toggleBroom();
        } else {
          this.handlePrimaryAction();
        }
      },
      onQuickChant: () => this.handleQuickChant(),
      onUnlockApplied: () => this.syncWorldUnlocks(),
      onCycleTime: () => this.cycleTimeOfDay(),
      onEnterPhotoMode: () => this.enterPhotoMode(),
      onStartBoss: () => this.triggerManualBoss(),
      onTogglePOV: () => this.toggleFirstPersonPOV(),
      onStartCloudFlight: () => this.startCloudFlight(),
      onToggleSandbox: () => this.toggleSandboxMode(),
      onSwitchZone: (zoneId) => this.switchZone(zoneId),
      onVisitFriend: (friendObj) => this.visitFriendTemple(friendObj),
      onLeaveFriend: () => this.leaveFriendTemple(),
      onVisitAction: (actionType) => this.handleFriendVisitAction(actionType),
      onStartDeadlineBurst: () => this.startDeadlineStressBurst(),
      onConfirmLanternWish: (wishText) => this.executeKoiFeedAndLantern(wishText),
      onNameChanged: (newName) => {
        this.monk.setNameplate(newName && newName !== 'Tiểu Sa Di' ? newName : null);
        this.world.updateLeaderboardStele(this.gameState.getLeaderboard());
      }
    });

    this.sweepingGame = new SweepingGame({
      scene: this.scene,
      audio: this.audio,
      gameState: this.gameState,
      ui: this.ui
    });

    this.rhythmGame = new RhythmGame({
      audio: this.audio,
      gameState: this.gameState,
      world: this.world,
      monk: this.monk,
      ui: this.ui,
      onExit: () => {
        this.activeMinigame = null;
        this.syncPovVisibility();
      }
    });

    this.meditationGame = new MeditationGame({
      audio: this.audio,
      gameState: this.gameState,
      monk: this.monk,
      ui: this.ui,
      onExit: (completed) => {
        this.activeMinigame = null;
        if (this.isSummitMeditation && completed) {
          const bonus = Math.round(160 * this.gameState.getTotalMultiplier());
          this.gameState.addReward(bonus, 95, 'Ngồi Thiền Thỉnh Kinh Đỉnh Núi');
          this.gameState.addTempBuff({
            id: 'summit_sutra',
            label: 'Chân Kinh Đỉnh Núi (x2 Công Đức)',
            icon: '📜',
            duration: 35,
            meritMult: 2,
            goldenAura: true
          });
          this.world.spawnStressShockwave(this.playerPos);
          this.audio.playBronzeBell(0.95);
          this.ui.showToast(`📜 THỈNH KINH ĐỈNH NÚI VIÊN MÃN! Nhận thêm +${bonus} Công Đức & Buff x2 (35s)!`);
          this.ui.showFloatingVerse('“Lên đỉnh núi cao tâm tĩnh lặng — Chân kinh chiếu sáng khắp mười phương!”');
        }
        this.isSummitMeditation = false;
        this.syncPovVisibility();
      }
    });

    this.teaGame = new TeaGame({
      audio: this.audio,
      gameState: this.gameState,
      ui: this.ui,
      onExit: () => {
        this.activeMinigame = null;
        this.syncPovVisibility();
      }
    });

    this.cloudFlightGame = new CloudFlightGame({
      scene: this.scene,
      audio: this.audio,
      gameState: this.gameState,
      monk: this.monk,
      ui: this.ui,
      onExit: () => {
        this.activeMinigame = null;
        this.syncPovVisibility();
      }
    });

    this.templeEvents = new TempleEvents({
      scene: this.scene,
      audio: this.audio,
      gameState: this.gameState,
      ui: this.ui
    });

    this.sandboxDecor = new SandboxDecorManager({
      scene: this.scene,
      camera: this.camera,
      domElement: this.renderer.domElement,
      world: this.world,
      gameState: this.gameState,
      audio: this.audio,
      ui: this.ui
    });

    this.companions = new CompanionManager({
      scene: this.scene,
      world: this.world,
      gameState: this.gameState,
      sweepingGame: this.sweepingGame,
      templeEvents: this.templeEvents,
      audio: this.audio,
      ui: this.ui
    });

    this.pilgrims = new PilgrimSystem({
      scene: this.scene,
      world: this.world,
      gameState: this.gameState,
      audio: this.audio,
      ui: this.ui
    });

    this.bossBattle = new BossBattle({
      scene: this.scene,
      audio: this.audio,
      gameState: this.gameState,
      monk: this.monk,
      ui: this.ui,
      onStateChange: (active) => {
        if (active) {
          this.ui.closeAnyModal();
          if (this.sandboxDecor.active) this.sandboxDecor.exit();
        }
      }
    });

    this.photoMode = new PhotoMode({
      renderer: this.renderer,
      composer: this.composer,
      scene: this.scene,
      camera: this.camera,
      monk: this.monk,
      world: this.world,
      gameState: this.gameState,
      audio: this.audio,
      ui: this.ui,
      onToggle: (entering) => {
        if (entering) {
          if (this.sandboxDecor.active) this.sandboxDecor.exit();
          this.monk.setFirstPersonHidden(false);
          this.camDistance = Math.min(this.camDistance, 4.4);
          this.camPitch = 0.28;
        } else {
          this.syncPovVisibility();
        }
      }
    });

    this.gameState.subscribe((_, event) => {
      if (
        event &&
        event.type === 'boss_milestone' &&
        !this.activeMinigame &&
        !this.photoMode.active &&
        !this.bossBattle.active
      ) {
        setTimeout(() => {
          if (!this.activeMinigame && !this.photoMode.active && !this.bossBattle.active) {
            this.bossBattle.start(event.rankTitle);
          }
        }, 900);
      }
    });

    this.syncWorldUnlocks();
    this.world.updateLeaderboardStele(this.gameState.getLeaderboard());
    this.cloudSync.fetchOnlineLeaderboard();

    this.ui.onEnterTemple(() => {
      this.hasEnteredTemple = true;
      this.cloudSync.submitScore();
      this.ui.showToast('🙏 A Di Đà Phật! Khám phá Thư Viện Kinh Tế, Sàn Tâm Linh, Cà Phê Deadline & Vườn Thảo Dược!');
    });

    this.audio.onMusicError = () => {
      this.ui.showToast('🎵 Mở game qua link web (Netlify / Vercel / localhost) để YouTube tự phát nhạc nền mượt nhất!');
    };
  }

  toggleFirstPersonPOV() {
    if (!this.hasEnteredTemple || this.activeMinigame || this.photoMode.active) return;
    this.isFirstPerson = !this.isFirstPerson;
    this.ui.syncPovButton(this.isFirstPerson);
    this.syncPovVisibility();
    if (this.isFirstPerson) {
      this.camPitch = 0.04;
      this.ui.showToast('👁️ Đã chuyển sang Góc Nhìn Thứ Nhất! Kéo chuột nhìn quanh, nhấn V để quay lại.');
    } else {
      this.camPitch = 0.42;
      this.ui.showToast('👁️ Đã quay lại Góc Nhìn Thứ Ba.');
    }
  }

  syncPovVisibility() {
    const hideHead = this.isFirstPerson && !this.activeMinigame && !this.photoMode.active;
    this.monk.setFirstPersonHidden(hideHead);
  }

  startCloudFlight() {
    if (!this.hasEnteredTemple || this.activeMinigame || this.photoMode.active || this.bossBattle.active) return;
    this.ui.closeAnyModal();
    if (this.sandboxDecor.active) this.sandboxDecor.exit();
    this.monk.setFirstPersonHidden(false);
    this.activeMinigame = 'cloud';
    this.ui.setInteractionPrompt(null);
    this.cloudFlightGame.start();
  }

  toggleSandboxMode() {
    if (!this.hasEnteredTemple || this.activeMinigame || this.photoMode.active || this.bossBattle.active) return;
    this.ui.closeAnyModal();
    if (this.sandboxDecor.active) this.sandboxDecor.exit();
    else this.sandboxDecor.enter();
  }

  triggerManualBoss() {
    if (!this.hasEnteredTemple || this.activeMinigame || this.photoMode.active) return;
    if (this.bossBattle.active) {
      this.bossBattle.fireLightOrb();
      return;
    }
    if (!this.bossBattle.canStart()) {
      this.ui.showToast(`👹 Tâm Ma vừa rút lui, hãy tĩnh tâm chờ ${Math.ceil(this.bossBattle.cooldown)}s nữa nhé!`);
      return;
    }
    this.bossBattle.start();
  }

  cycleTimeOfDay() {
    const idx = TIME_MODES_ORDER.indexOf(this.world.timeMode);
    const nextMode = TIME_MODES_ORDER[(idx + 1) % TIME_MODES_ORDER.length];
    this.world.setTimeMode(nextMode);
    this.audio.setRainAmbience(nextMode === 'rain');
    this.ui.syncTimeButton(nextMode);
    this.audio.playWindChime(false);
    const desc = {
      sunset: '🌇 Đã chuyển sang Hoàng Hôn ấm áp',
      night: '🌕 Đêm Trăng Rằm! Đèn đá, hoa đăng hồ sen & đom đóm đã tự thắp sáng',
      rain: '🌧️ Mưa Rơi Nhẹ & Trăng Sao! Tiếng mưa êm dịu hòa quyện cùng nhạc thiền & gợn nước Hồ Sen',
      dawn: '🌅 Bình Minh rạng rỡ trên sân chùa Tịnh Tâm Tự',
      auto: '🔄 Bật chu kỳ Ngày / Đêm chuyển đổi tự nhiên'
    };
    this.ui.showToast(desc[nextMode]);
  }

  enterPhotoMode() {
    if (!this.hasEnteredTemple || this.activeMinigame || this.bossBattle.active) return;
    this.ui.closeAnyModal();
    this.photoMode.enter();
  }

  syncWorldUnlocks() {
    if (this.gameState.visitingFriend) {
      this.world.setFriendVisitVisual(this.gameState.visitingFriend, this.gameState.unlockedItems);
    } else {
      this.world.applyUnlocks(this.gameState.unlockedItems);
    }
    this.world.updateFellowMonks(this.gameState.getFarmLevel('fellow_monks'));
    this.world.updateBodhiVisual(this.gameState.bodhiLevel);
    this.world.updateKoiSize(this.gameState.koiGrowthLevel);
    if (this.world.updateHerbGardenVisual) {
      this.world.updateHerbGardenVisual(this.gameState.herbPlots);
    }

    this.monk.setHaloUnlocked(this.gameState.isAccessoryEquipped('monk_halo'));
    this.monk.setCoolSunglasses(this.gameState.isAccessoryEquipped('cool_sunglasses'));
    this.monk.setGoldenBroom(this.gameState.isAccessoryEquipped('golden_broom'));
    this.monk.setTangCrown(this.gameState.isAccessoryEquipped('tang_crown'));
    this.monk.setZenStaff(this.gameState.isAccessoryEquipped('zen_staff'));
    this.monk.setJadeOrbAura(this.gameState.isAccessoryEquipped('jade_rosary_aura'));
    this.monk.setGoldenAbacus(this.gameState.isAccessoryEquipped('golden_abacus'));
    this.monk.setSutraScrollAura(this.gameState.isAccessoryEquipped('sutra_scroll_aura'));
    this.monk.setTempGoldenAura(this.gameState.hasGoldenAuraBuff());
    this.syncPovVisibility();
    this.companions.syncEquipped();
  }

  // === CHUYỂN KHU VỰC 3D LIỀN MẠCH (SÂN CHÙA / ĐƯỜNG LEO NÚI / CHỢ CHAY) ===
  switchZone(zoneId) {
    if (!this.hasEnteredTemple || this.activeMinigame || this.photoMode.active || this.bossBattle.active) return;
    if (this.sandboxDecor.active) this.sandboxDecor.exit();
    this.ui.closeAnyModal();

    // Nếu đang thăm chùa bạn mà chuyển sang khu vực khác thì tự quay về chùa mình trước
    if (this.gameState.visitingFriend && zoneId !== 'courtyard') {
      this.gameState.leaveFriendTemple();
      this.world.setFriendVisitVisual(null, this.gameState.unlockedItems);
    }

    this.world.setActiveZone(zoneId);
    this.gameState.setZone(zoneId);

    const isCourtyard = zoneId === 'courtyard';
    if (this.sweepingGame && this.sweepingGame.group) this.sweepingGame.group.visible = isCourtyard;
    if (this.companions && this.companions.group) this.companions.group.visible = isCourtyard;
    if (this.pilgrims && this.pilgrims.group) this.pilgrims.group.visible = isCourtyard;
    if (this.sandboxDecor && this.sandboxDecor.placedGroup) {
      this.sandboxDecor.placedGroup.visible = isCourtyard && !this.gameState.visitingFriend;
    }

    if (zoneId === 'mountain') {
      const startX = this.world.getMountainPathX(12.2);
      const startY = this.world.getMountainHeight(12.2);
      this.playerPos.set(startX, startY, 12.2);
      this.monk.group.rotation.y = Math.PI;
      this.camYaw = 0.0;
    } else if (zoneId === 'market') {
      this.playerPos.set(0, 0, 7.6);
      this.monk.group.rotation.y = Math.PI;
      this.camYaw = 0.0;
    } else {
      this.playerPos.set(0, 0, 5.8);
      this.monk.group.rotation.y = Math.PI;
    }

    this.world.resolvePosition(this.playerPos);
    this.monk.group.position.copy(this.playerPos);
    this.audio.playWindChime(true);

    const zDef = ZONES.find((z) => z.id === zoneId);
    if (zDef) {
      this.ui.showToast(`${zDef.icon} Đã đến ${zDef.name} — ${zDef.desc}`);
    }
  }

  // === THĂM CHÙA BẠN BÈ ("THĂM CHÙA") ===
  visitFriendTemple(friendObj) {
    if (!friendObj || this.activeMinigame || this.photoMode.active || this.bossBattle.active) return;
    if (this.world.activeZone !== 'courtyard') {
      this.switchZone('courtyard');
    }
    this.gameState.startVisitingFriend(friendObj);
    this.world.setFriendVisitVisual(friendObj, this.gameState.unlockedItems);
    if (this.sandboxDecor && this.sandboxDecor.placedGroup) {
      this.sandboxDecor.placedGroup.visible = false;
    }
    this.playerPos.set(0, 0, 7.6);
    this.world.resolvePosition(this.playerPos);
    this.monk.group.position.copy(this.playerPos);
    this.monk.group.rotation.y = Math.PI;
    this.audio.playWindChime(true);
    this.ui.showToast(`🏡 Đang ghé thăm chùa của ${friendObj.name}! Hãy Thắp Hương Chúc Phúc & Quét Lá Giúp nhé!`);
  }

  leaveFriendTemple() {
    if (!this.gameState.visitingFriend) return;
    this.gameState.leaveFriendTemple();
    this.world.setFriendVisitVisual(null, this.gameState.unlockedItems);
    if (this.sandboxDecor && this.sandboxDecor.placedGroup) {
      this.sandboxDecor.placedGroup.visible = this.world.activeZone === 'courtyard';
    }
    this.audio.playWindChime(false);
    this.ui.showToast('🏠 Đã trở về Tịnh Tâm Tự của bạn!');
  }

  handleFriendVisitAction(actionType) {
    const res = this.gameState.performFriendVisitAction(actionType);
    if (!res.ok) {
      this.ui.showToast('✓ Bạn đã thực hiện việc thiện này tại chùa của bạn bè hôm nay rồi!');
      return;
    }
    if (actionType === 'incense') {
      this.monk.startWorship(2, 2.2);
      this.world.triggerAltarBlessingWave();
      this.audio.playBronzeBell(0.75);
      this.ui.spawnWorldPopup(
        new THREE.Vector3(this.playerPos.x, this.playerPos.y + 2.0, this.playerPos.z),
        `🕯️ Chúc Phúc +${res.gain} 🪷`
      );
    } else {
      this.audio.playBroomSweep();
      this.ui.spawnWorldPopup(
        new THREE.Vector3(this.playerPos.x, this.playerPos.y + 2.0, this.playerPos.z),
        `🧹 Quét Lá Giúp +${res.gain} 🪷`
      );
    }
  }

  // === VÁI LẠY SIÊU NHÂN ĐIỆN QUANG & SPAM VÁI LẠY NHẬN PHÙ HỘ ===
  triggerEconWorship() {
    const st = this.world.stations.econAltar;
    this.monk.group.rotation.y = Math.atan2(
      st.lookTarget.x - this.playerPos.x,
      st.lookTarget.z - this.playerPos.z
    );

    // Nếu đang trong hồi chiêu Buff lớn: vẫn cho spam vái lạy nguyên người ăn Công Đức +25% liên tục!
    if (this.econWorshipCooldown > 0) {
      this.handleQuickChant();
      return;
    }

    this.econWorshipCooldown = 7.5;
    this.playerPos.copy(st.position);
    this.world.resolvePosition(this.playerPos);
    this.monk.group.position.copy(this.playerPos);
    this.monk.group.rotation.y = Math.atan2(
      st.lookTarget.x - this.playerPos.x,
      st.lookTarget.z - this.playerPos.z
    );

    this.monk.startWorship(3, 2.8);
    this.world.triggerAltarBlessingWave();
    this.audio.playBronzeBell(0.88);

    const blessing = ECON_GOD_BLESSINGS[Math.floor(Math.random() * ECON_GOD_BLESSINGS.length)];
    const baseMerit = Math.round(45 * this.gameState.getTotalMultiplier());
    this.gameState.addReward(baseMerit, 25, 'Vái lạy Siêu Nhân Điện Quang');
    if (blessing.instantMerit) {
      const extra = Math.round(blessing.instantMerit * this.gameState.getTotalMultiplier());
      this.gameState.addReward(extra, 20, blessing.name);
    }
    if (blessing.buff) {
      this.gameState.addTempBuff(blessing.buff);
    }
    this.gameState.recordStat('econWorships', 1);

    this.ui.showToast(`🦸 ${blessing.name}: ${blessing.desc} (Spam F hoặc SPACE để vái lạy farm Công Đức liên tục!)`);
    this.ui.showFloatingVerse(`“${blessing.name} — Siêu Nhân bắn tim độ trì qua môn!”`);
    this.ui.spawnWorldPopup(
      new THREE.Vector3(0, 2.5, -5.2),
      `❤️ ${blessing.name} (+${baseMerit} 🪷)`
    );
  }

  // === KỲ NGỘ HÀNH HƯƠNG TRÊN ĐƯỜNG LEO NÚI ===
  triggerPilgrimageEncounter(station) {
    if (this.encounterCooldown > 0) {
      this.ui.showToast(`⛰️ Kỳ ngộ vừa ứng nghiệm, hãy đi dạo hái thảo dược chờ ${Math.ceil(this.encounterCooldown)}s nhé!`);
      return;
    }
    this.encounterCooldown = 14.0;
    const enc = PILGRIMAGE_ENCOUNTERS[Math.floor(Math.random() * PILGRIMAGE_ENCOUNTERS.length)];
    const gain = Math.round(enc.merit * this.gameState.getTotalMultiplier());
    this.gameState.addReward(gain, enc.xp || 30, enc.title);
    if (enc.herbs) {
      this.gameState.herbs += enc.herbs;
      this.gameState.recordStat('herbsCollected', enc.herbs);
    }
    if (enc.buff) {
      this.gameState.addTempBuff(enc.buff);
    }
    this.audio.playSuccessArpeggio();
    this.ui.showToast(`${enc.title}: ${enc.text}`);
    this.ui.spawnWorldPopup(
      new THREE.Vector3(station.position.x, station.position.y + 2.0, station.position.z),
      `✨ +${gain} 🪷 • +${enc.herbs || 0} 🌿`
    );
  }

  // === SỰ KIỆN 15s XẢ STRESS DEADLINE (SÓNG VÀNG & MƯA NGỌC CÔNG ĐỨC) ===
  startDeadlineStressBurst() {
    if (!this.hasEnteredTemple || this.activeMinigame || this.photoMode.active || this.bossBattle.active) return;
    if (this.gameState.deadlineBurstActive) {
      this.handleQuickChant();
      return;
    }
    this.audio.playBronzeBell(0.95);
    this.gameState.startDeadlineBurst15s();
    this.world.spawnStressShockwave(this.playerPos);
  }

  // === PHÓNG SINH CÁ KOI & THẢ HOA ĐĂNG CÓ LỜI NGUYỆN ===
  executeKoiFeedAndLantern(wishText = '') {
    this.koiFeedCooldown = 3.5;
    const isNight = this.world.currentNightFactor > 0.45 || Boolean(wishText);
    const res = this.gameState.feedKoiPond(isNight);
    this.audio.playWaterSplash();
    this.world.tossKoiFoodAndLantern(isNight, res.level, wishText);
    const popupMsg = wishText
      ? `🏮 Hoa Đăng "${wishText.slice(0, 18)}" • +${res.gain} 🪷`
      : isNight
      ? `🏮 Thả Hoa Đăng & Cá Koi (Cấp ${res.level})! +${res.gain} 🪷`
      : `🐟 Cá Koi lớn thêm (Cấp ${res.level}, +1.5/s)! +${res.gain} 🪷`;
    this.ui.spawnWorldPopup(new THREE.Vector3(-7.6, 1.35, 2.6), popupMsg);
  }

  toggleBroom() {
    if (this.activeMinigame || this.photoMode.active) return;
    const next = !this.monk.hasBroomEquipped;
    this.monk.setBroomEquipped(next);
    this.ui.updateBroomButton(next);
    if (next) {
      this.audio.playBroomSweep();
      this.ui.showToast('🧹 Đã rút Chổi Tre! Nhấn SPACE để quét lá vàng (bấm B để cất chổi).');
    } else {
      this.ui.showToast('🙏 Đã cất Chổi Tre — chú tiểu trở lại tư thế chắp tay thanh tịnh.');
    }
  }

  handleQuickChant() {
    if (!this.hasEnteredTemple || this.photoMode.active || this.ui.isModalOpen()) return;
    this.audio.init();

    if (this.bossBattle.active) {
      this.bossBattle.fireLightOrb();
      return;
    }

    // Farm Công Đức bằng cách spam Vái Lạy nguyên người (phím F / nút Vái Lạy Cầu Độ)
    const onVeranda = this.world.activeZone === 'courtyard' && this.playerPos.y >= 0.45 && this.playerPos.z < -3.0;
    const nearEconAltar =
      this.world.activeZone === 'courtyard' &&
      Math.hypot(this.playerPos.x - 0, this.playerPos.z - -4.35) <= 3.1;
    const isBowingOrAtAltar = this.monk.isBowing() || nearEconAltar;

    const gained = this.gameState.performQuickChant(onVeranda, isBowingOrAtAltar);
    if (this.templeEvents && this.templeEvents.isAuditActive()) {
      this.templeEvents.notifyAuditAction('chant', 1);
    }

    this.audio.playWoodenFish(0.95 + Math.random() * 0.14, 'perfect');
    this.monk.triggerQuickBow();

    if (this.gameState.deadlineBurstActive) {
      this.world.spawnStressShockwave(this.playerPos);
      this.world.spawnRainMeritOrb(this.playerPos);
    }

    const jitterX = (Math.random() - 0.5) * 0.7;
    const label = isBowingOrAtAltar
      ? `🙏 Vái Lạy +${gained} 🪷 (+25%)`
      : this.gameState.feverTimer > 0
      ? `🔥 Vái Lạy +${gained} 🪷`
      : `🙏 Vái Lạy +${gained} 🪷`;
    this.ui.spawnWorldPopup(
      new THREE.Vector3(this.playerPos.x + jitterX, this.playerPos.y + 1.95, this.playerPos.z),
      label
    );
  }

  bindControls() {
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.code === 'Enter' && !this.hasEnteredTemple) {
          document.getElementById('btn-enter-temple')?.click();
        }
        return;
      }

      if (!this.hasEnteredTemple) {
        if (e.code === 'Enter' || e.code === 'Space') {
          document.getElementById('btn-enter-temple')?.click();
        }
        return;
      }

      if (e.code === 'Escape') {
        if (this.photoMode.active) { this.photoMode.exit(); return; }
        if (this.sandboxDecor.active) { this.sandboxDecor.exit(); return; }
        if (this.ui.closeAnyModal()) return;
        if (this.activeMinigame === 'rhythm') this.rhythmGame.stop(false);
        if (this.activeMinigame === 'meditate') this.meditationGame.stop(false);
        if (this.activeMinigame === 'tea') this.teaGame.stop(false);
        if (this.activeMinigame === 'cloud') this.cloudFlightGame.stop(false);
        return;
      }

      if (this.photoMode.active) return;

      // Hỗ trợ bấm phím SPACE trong Mini-game Bếp Chay & Bàn Thư Pháp ngay khi modal đang mở
      if (this.ui.isCookingActive() && e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) this.ui.handleCookingStepAction();
        return;
      }
      if (this.ui.isCalligraphyActive() && e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) this.ui.handleCalligraphyStroke();
        return;
      }

      if (this.ui.isModalOpen()) return;

      if (e.code === 'KeyR' && !e.repeat && this.sandboxDecor.active) {
        this.sandboxDecor.rotatePreview();
        return;
      }
      if (e.code === 'KeyV' && !e.repeat && !this.activeMinigame) {
        this.toggleFirstPersonPOV();
        return;
      }
      if (e.code === 'KeyB' && !e.repeat && !this.activeMinigame) {
        this.toggleBroom();
        return;
      }
      if (e.code === 'KeyF' && !e.repeat && this.activeMinigame !== 'cloud') {
        this.handleQuickChant();
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (this.activeMinigame === 'meditate') { this.meditationGame.setHolding(true); return; }
        if (this.activeMinigame === 'tea') { this.teaGame.setFanning(true); return; }
        if (!e.repeat) {
          if (this.activeMinigame === 'rhythm') this.rhythmGame.handleBeatInput();
          else if (this.activeMinigame !== 'cloud') this.handlePrimaryAction();
        }
        return;
      }

      this.keys.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'Space') {
        if (this.activeMinigame === 'meditate') this.meditationGame.setHolding(false);
        if (this.activeMinigame === 'tea') this.teaGame.setFanning(false);
      }
    });

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      this.audio.init();
      if (this.sandboxDecor.active && e.button === 0) return;
      if (this.joystickPointerId !== null && e.pointerId === this.joystickPointerId) return;
      if (this.gameState.deadlineBurstActive && e.button === 0 && !this.ui.isModalOpen()) {
        this.handleQuickChant();
      }
      this.isDraggingCamera = true;
      this.cameraPointerId = e.pointerId;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDraggingCamera || e.pointerId !== this.cameraPointerId) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;

      this.camYaw -= dx * 0.0065;
      const minPitch = this.isFirstPerson ? -0.45 : 0.08;
      const maxPitch = this.isFirstPerson ? 0.55 : 1.14;
      this.camPitch = Math.max(minPitch, Math.min(maxPitch, this.camPitch + dy * 0.0055));
    });

    const stopCameraDrag = (e) => {
      if (this.cameraPointerId === null || e.pointerId === this.cameraPointerId) {
        this.isDraggingCamera = false;
        this.cameraPointerId = null;
      }
    };
    window.addEventListener('pointerup', stopCameraDrag);
    window.addEventListener('pointercancel', stopCameraDrag);

    dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (this.isFirstPerson && !this.photoMode.active) return;
        const minZoom = this.photoMode.active ? 2.2 : 3.4;
        this.camDistance = Math.max(minZoom, Math.min(14.5, this.camDistance + e.deltaY * 0.006));
      },
      { passive: false }
    );

    this.bindMobileControls();
  }

  bindMobileControls() {
    const joyBase = document.getElementById('mobile-joystick-base');
    const joyKnob = document.getElementById('mobile-joystick-knob');
    const btnBow = document.getElementById('btn-mobile-bow');
    const btnInteract = document.getElementById('btn-mobile-interact');
    const btnBroom = document.getElementById('btn-mobile-broom');

    if (joyBase && joyKnob) {
      const maxRadius = 36;
      const updateStick = (clientX, clientY) => {
        const rect = joyBase.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxRadius) {
          dx = (dx / dist) * maxRadius;
          dy = (dy / dist) * maxRadius;
        }
        joyKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        const deadzone = 5;
        this.mobileMove.x = Math.abs(dx) < deadzone ? 0 : dx / maxRadius;
        this.mobileMove.z = Math.abs(dy) < deadzone ? 0 : dy / maxRadius;
      };

      const resetStick = () => {
        this.joystickPointerId = null;
        this.mobileMove.x = 0;
        this.mobileMove.z = 0;
        joyKnob.style.transform = 'translate3d(0, 0, 0)';
      };

      joyBase.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.audio.init();
        this.joystickPointerId = e.pointerId;
        if (joyBase.setPointerCapture) {
          try {
            joyBase.setPointerCapture(e.pointerId);
          } catch (_) {}
        }
        updateStick(e.clientX, e.clientY);
      });

      joyBase.addEventListener('pointermove', (e) => {
        if (e.pointerId !== this.joystickPointerId) return;
        e.preventDefault();
        updateStick(e.clientX, e.clientY);
      });

      joyBase.addEventListener('pointerup', (e) => {
        if (e.pointerId === this.joystickPointerId) resetStick();
      });
      joyBase.addEventListener('pointercancel', (e) => {
        if (e.pointerId === this.joystickPointerId) resetStick();
      });
    }

    if (btnBow) {
      btnBow.addEventListener('click', (e) => {
        e.stopPropagation();
        this.handleQuickChant();
      });
    }
    if (btnInteract) {
      btnInteract.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.promptNeedsBroomEquip) {
          this.toggleBroom();
        } else {
          this.handlePrimaryAction();
        }
      });
    }
    if (btnBroom) {
      btnBroom.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleBroom();
      });
    }
  }

  handlePrimaryAction() {
    if (this.activeMinigame || this.photoMode.active || this.ui.isModalOpen()) return;
    this.audio.init();

    if (this.bossBattle.active) {
      this.bossBattle.fireLightOrb();
      return;
    }

    if (this.gameState.deadlineBurstActive) {
      this.handleQuickChant();
      return;
    }

    if (this.world.activeZone === 'courtyard' && this.templeEvents.isTemptationActive()) {
      this.templeEvents.handlePurifyAction(this.playerPos, this.monk);
      return;
    }

    if (this.templeEvents.isBlessingRainActive()) {
      if (this.templeEvents.collectNearestBlessingOrb(this.playerPos)) {
        this.monk.triggerChantStrike();
        return;
      }
    }

    if (this.world.activeZone === 'courtyard') {
      const pilgrim = this.pilgrims.getNearestWaitingPilgrim(this.playerPos);
      if (pilgrim) {
        this.pilgrims.interactWithPilgrim(pilgrim);
        return;
      }
    }

    // Hái Thảo Dược Núi trên Đường Leo Núi
    if (this.world.activeZone === 'mountain') {
      const herb = this.world.getNearestHerb(this.playerPos);
      if (herb) {
        this.world.collectHerbNode(herb);
        const meritGain = this.gameState.collectHerb(herb.def.value, herb.def.name);
        this.audio.playWindChime(true);
        this.monk.triggerChantStrike();
        this.ui.spawnWorldPopup(
          new THREE.Vector3(herb.position.x, herb.position.y + 1.4, herb.position.z),
          `${herb.def.emoji} +${herb.def.value} ${herb.def.name} • +${meritGain} 🪷`
        );
        return;
      }
    }

    const station = this.world.getNearestStation(this.playerPos);
    if (station) {
      if (station.type === 'zone_portal') {
        this.switchZone(station.targetZone);
        return;
      }
      if (station.type === 'econ_worship') {
        this.triggerEconWorship();
        return;
      }
      if (station.type === 'market_shop') {
        this.ui.openMarket('shop');
        return;
      }
      if (station.type === 'market_cook') {
        this.ui.openMarket('cook');
        return;
      }
      if (station.type === 'pilgrimage_encounter') {
        this.triggerPilgrimageEncounter(station);
        return;
      }
      if (station.type === 'offering') { this.ui.openOfferingModal(); return; }
      if (station.type === 'calligraphy') { this.ui.openCalligraphyModal(); return; }
      if (station.type === 'cloud_flight') { this.startCloudFlight(); return; }
      if (station.type === 'econ_quiz') { this.ui.openQuizModal(); return; }
      if (station.type === 'cafe_boost') { this.ui.openCafeModal(); return; }
      if (station.type === 'stock_market') { this.ui.openStockModal(); return; }
      if (station.type === 'herb_garden') { this.ui.openGardenModal(); return; }

      if (station.type === 'bodhi') {
        if (this.bodhiCooldown > 0) {
          this.ui.showToast(`🌳 Cây Bồ Đề vừa hấp thụ nước tịnh, chờ ${Math.ceil(this.bodhiCooldown)}s nhé!`);
          return;
        }
        this.bodhiCooldown = 6.0;
        const res = this.gameState.waterBodhiTree();
        this.audio.playWatering();
        this.world.triggerBodhiWatering(res.level);
        this.ui.spawnWorldPopup(
          new THREE.Vector3(-9.2, 2.4, 9.2),
          res.leveledUp
            ? `🌳 Bồ Đề Cấp ${res.level}! +3 🪷/s vĩnh viễn!`
            : `🌳 Lá vàng tỏa sáng! +${res.gain} 🪷`
        );
        return;
      }

      if (station.type === 'koi_feed') {
        if (this.koiFeedCooldown > 0) {
          this.ui.showToast(`🐟 Đàn cá Koi đang thưởng thức thức ăn, chờ ${Math.ceil(this.koiFeedCooldown)}s nhé!`);
          return;
        }
        if (this.world.currentNightFactor > 0.45) {
          this.ui.openLanternWishModal();
        } else {
          this.executeKoiFeedAndLantern('');
        }
        return;
      }

      if (station.type === 'tea') {
        this.activeMinigame = 'tea';
        this.monk.setFirstPersonHidden(false);
        this.ui.setInteractionPrompt(null);
        this.teaGame.start();
        return;
      }

      this.playerPos.copy(station.position);
      this.world.resolvePosition(this.playerPos);
      this.monk.group.position.copy(this.playerPos);

      const angleToTarget = Math.atan2(
        station.lookTarget.x - this.playerPos.x,
        station.lookTarget.z - this.playerPos.z
      );
      this.monk.group.rotation.y = angleToTarget;
      this.ui.setInteractionPrompt(null);
      this.monk.setFirstPersonHidden(false);

      if (station.type === 'rhythm_mo' || station.type === 'rhythm_bell') {
        this.activeMinigame = 'rhythm';
        this.rhythmGame.start(station.type);
      } else if (station.type === 'meditate' || station.type === 'mountain_meditate') {
        this.isSummitMeditation = station.type === 'mountain_meditate';
        this.activeMinigame = 'meditate';
        this.meditationGame.start();
      }
      return;
    }

    // CHỈ quét lá khi người chơi đã chủ động cầm chổi (phím B / nút Chổi) — tuyệt đối không tự rút chổi bằng Space!
    if (!this.monk.hasBroomEquipped) {
      return;
    }
    this.monk.triggerSweepSwing();
    if (this.world.activeZone === 'courtyard') {
      const swept = this.sweepingGame.performSweep(this.playerPos, this.monk.group.rotation.y);
      if (swept > 0 && this.templeEvents && this.templeEvents.isAuditActive()) {
        this.templeEvents.notifyAuditAction('sweep', swept);
      }
    } else {
      this.audio.playBroomSweep();
    }
  }

  updateMovementAndPrompt(dt) {
    if (this.bodhiCooldown > 0) this.bodhiCooldown = Math.max(0, this.bodhiCooldown - dt);
    if (this.koiFeedCooldown > 0) this.koiFeedCooldown = Math.max(0, this.koiFeedCooldown - dt);
    if (this.econWorshipCooldown > 0) this.econWorshipCooldown = Math.max(0, this.econWorshipCooldown - dt);
    if (this.encounterCooldown > 0) this.encounterCooldown = Math.max(0, this.encounterCooldown - dt);

    if (!this.hasEnteredTemple || this.activeMinigame || this.photoMode.active) {
      this.monk.update(dt, false, null);
      return;
    }

    let moveX = this.mobileMove.x;
    let moveZ = this.mobileMove.z;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;

    const moveMag = Math.hypot(moveX, moveZ);
    const isMoving = moveMag > 0.08;

    if (isMoving) {
      const inputAngle = Math.atan2(moveX, moveZ);
      const worldMoveAngle = this.camYaw + inputAngle;
      const speed = 4.35 * Math.min(1, moveMag);

      this.playerPos.x += Math.sin(worldMoveAngle) * speed * dt;
      this.playerPos.z += Math.cos(worldMoveAngle) * speed * dt;
      this.world.resolvePosition(this.playerPos);

      this.monk.group.position.copy(this.playerPos);
      this.monk.group.rotation.y = lerpAngle(this.monk.group.rotation.y, worldMoveAngle, Math.min(1, dt * 13));
      this.monk.setState('walk');
    } else {
      if (this.isFirstPerson) {
        this.monk.group.rotation.y = lerpAngle(this.monk.group.rotation.y, this.camYaw + Math.PI, Math.min(1, dt * 10));
      }
      this.monk.setState('idle');
    }

    this.monk.update(dt, isMoving, () => this.audio.playFootstep());
    if (this.world.activeZone === 'courtyard') {
      this.sweepingGame.update(dt, this.playerPos, this.monk);
    }

    this.promptNeedsBroomEquip = false;
    if (this.sandboxDecor.active) { this.ui.setInteractionPrompt(null); return; }
    if (this.bossBattle.active) { this.ui.setInteractionPrompt('✨ Phóng Phật Quang Cảm Hóa Tâm Ma!', 'SPACE'); return; }
    if (this.gameState.deadlineBurstActive) { this.ui.setInteractionPrompt('🔥 Spam SPACE / F phóng sóng vàng Xả Stress!', 'SPACE / F'); return; }
    if (this.world.activeZone === 'courtyard' && this.templeEvents.isTemptationActive()) {
      this.ui.setInteractionPrompt('✨ Tịnh Tâm xua tan Cám Dỗ!', 'SPACE');
      return;
    }
    if (this.templeEvents.isBlessingRainActive()) {
      this.ui.setInteractionPrompt('💎 Gom Ngọc Lộc Thí Chủ Đại Gia!', 'SPACE');
      return;
    }

    if (this.world.activeZone === 'courtyard') {
      const nearPilgrim = this.pilgrims.getNearestWaitingPilgrim(this.playerPos);
      if (nearPilgrim) {
        const teaNote = this.gameState.brewedTeaCount > 0 ? 'Mời Trà Sen & Khuyên' : 'Khuyên nhủ';
        this.ui.setInteractionPrompt(`🍵 ${teaNote} ${nearPilgrim.profile.role}`, 'SPACE');
        return;
      }
    }

    if (this.world.activeZone === 'mountain') {
      const nearHerb = this.world.getNearestHerb(this.playerPos);
      if (nearHerb) {
        this.ui.setInteractionPrompt(`${nearHerb.def.emoji} Hái ${nearHerb.def.name} (+${nearHerb.def.value} 🌿)`, 'SPACE');
        return;
      }
    }

    const station = this.world.getNearestStation(this.playerPos);
    if (station) {
      if (station.type === 'koi_feed') {
        const isNight = this.world.currentNightFactor > 0.45;
        this.ui.setInteractionPrompt(
          isNight ? '🏮 Viết Lời Nguyện Thả Hoa Đăng & Cho Koi Ăn' : '🐟 Phóng Sinh & Cho Cá Koi Ăn (+1.5 🪷/s)',
          'SPACE'
        );
      } else if (station.type === 'bodhi') {
        this.ui.setInteractionPrompt(`🌳 Tưới Nước Cây Bồ Đề (Cấp ${this.gameState.bodhiLevel}/20 • +3 🪷/s)`, 'SPACE');
      } else if (station.type === 'econ_worship') {
        this.ui.setInteractionPrompt('🙏 Vái lạy Phật Ultraman (Spam F nhận +25%)', 'SPACE');
      } else {
        this.ui.setInteractionPrompt(station.label, 'SPACE');
      }
    } else if (this.world.activeZone === 'courtyard') {
      const leafDist = this.sweepingGame.getNearestLeafDistance(this.playerPos);
      if (leafDist <= 2.15) {
        if (this.monk.hasBroomEquipped) {
          this.ui.setInteractionPrompt('🧹 Vung chổi quét lá vàng', 'SPACE');
        } else {
          this.promptNeedsBroomEquip = true;
          this.ui.setInteractionPrompt('🧹 Rút chổi tre để quét lá vàng', 'B');
        }
      } else {
        this.ui.setInteractionPrompt(null);
      }
    } else {
      this.ui.setInteractionPrompt(null);
    }
  }

  updateCamera(dt) {
    let desiredTarget = new THREE.Vector3(this.playerPos.x, this.playerPos.y + 1.25, this.playerPos.z);
    let desiredPos = new THREE.Vector3();

    if (!this.hasEnteredTemple) {
      const showcaseAngle = Math.sin(this.world.time * 0.35) * 0.42;
      desiredTarget.set(0, 1.15, 5.5);
      desiredPos.set(Math.sin(showcaseAngle) * 4.4, 2.15, 5.8 + Math.cos(showcaseAngle) * 4.4);
    } else if (this.activeMinigame === 'cloud') {
      const goal = this.cloudFlightGame.getCameraGoal();
      desiredPos.copy(goal.pos);
      desiredTarget.copy(goal.target);
    } else if (this.activeMinigame === 'meditate') {
      if (this.isSummitMeditation) {
        desiredTarget.set(this.playerPos.x, this.playerPos.y + 1.25, this.playerPos.z - 0.9);
        desiredPos.set(this.playerPos.x + 2.7, this.playerPos.y + 2.25, this.playerPos.z + 3.4);
      } else {
        desiredTarget.set(this.playerPos.x - 1.1, this.playerPos.y + 1.05, this.playerPos.z);
        desiredPos.set(this.playerPos.x + 2.6, this.playerPos.y + 2.05, this.playerPos.z + 3.1);
      }
    } else if (this.activeMinigame === 'tea') {
      desiredTarget.set(9.1, 1.05, 9.2);
      desiredPos.set(4.9, 2.55, 11.4);
    } else if (this.activeMinigame === 'rhythm') {
      if (this.rhythmGame.isBell) {
        desiredTarget.set(7.25, 1.65, 1.2);
        desiredPos.set(4.1, 2.55, 4.4);
      } else {
        desiredTarget.set(1.85, 1.55, -4.65);
        desiredPos.set(0.15, 2.55, -1.55);
      }
    } else if (this.isFirstPerson && !this.photoMode.active) {
      const isMoving =
        this.keys.has('KeyW') || this.keys.has('KeyS') || this.keys.has('KeyA') ||
        this.keys.has('KeyD') || this.keys.has('ArrowUp') || this.keys.has('ArrowDown') ||
        Math.hypot(this.mobileMove.x, this.mobileMove.z) > 0.08;
      const headBob = isMoving ? Math.sin(this.world.time * 10.5) * 0.04 : 0;
      const eyeY = this.playerPos.y + 1.56 + headBob;
      desiredPos.set(this.playerPos.x, eyeY, this.playerPos.z);

      const lookDist = 6.0;
      const forwardYaw = this.camYaw + Math.PI;
      desiredTarget.set(
        this.playerPos.x + Math.sin(forwardYaw) * Math.cos(this.camPitch) * lookDist,
        eyeY - Math.sin(this.camPitch) * lookDist,
        this.playerPos.z + Math.cos(forwardYaw) * Math.cos(this.camPitch) * lookDist
      );
    } else {
      if (this.photoMode.active) desiredTarget.y = this.playerPos.y + 1.12;
      const horizDist = Math.cos(this.camPitch) * this.camDistance;
      const vertDist = Math.sin(this.camPitch) * this.camDistance;
      desiredPos.set(
        desiredTarget.x + Math.sin(this.camYaw) * horizDist,
        Math.max(0.65, desiredTarget.y + vertDist),
        desiredTarget.z + Math.cos(this.camYaw) * horizDist
      );
    }

    const smooth = this.isFirstPerson && !this.activeMinigame && !this.photoMode.active
      ? Math.min(1, dt * 16)
      : Math.min(1, dt * 7.5);
    this.camLookCurrent.lerp(desiredTarget, smooth);
    this.camera.position.lerp(desiredPos, smooth);
    this.camera.lookAt(this.camLookCurrent);
  }

  animate() {
    requestAnimationFrame(this.animate);
    const dt = Math.min(0.05, this.clock.getDelta());

    this.world.update(dt);
    this.audio.updateAmbient(dt);

    if (this.hasEnteredTemple) {
      this.gameState.updatePassiveAndRivals(dt);
      const busy =
        Boolean(this.activeMinigame) ||
        this.photoMode.active ||
        this.sandboxDecor.active ||
        this.ui.isModalOpen() ||
        this.bossBattle.active;

      const inCourtyard = this.world.activeZone === 'courtyard';
      const inMarket = this.world.activeZone === 'market';
      this.templeEvents.update(dt, this.playerPos, !busy && (inCourtyard || inMarket), this.world.activeZone);
      this.pilgrims.update(dt, !busy && inCourtyard);
      if (inCourtyard) {
        this.companions.update(dt, this.playerPos, this.monk.group.rotation.y);
      }
      this.bossBattle.update(dt);

      this.steleRefreshTimer += dt;
      if (this.steleRefreshTimer >= 2.0) {
        this.steleRefreshTimer = 0;
        this.world.updateLeaderboardStele(this.gameState.getLeaderboard());
      }

      if (inCourtyard && this.world.updateHerbGardenVisual) {
        this.gardenVisualTimer += dt;
        if (this.gardenVisualTimer >= 1.0) {
          this.gardenVisualTimer = 0;
          this.world.updateHerbGardenVisual(this.gameState.herbPlots);
        }
      }

      this.cloudSyncTimer += dt;
      if (this.cloudSyncTimer >= 45.0) {
        this.cloudSyncTimer = 0;
        this.cloudSync.submitScore();
        this.cloudSync.fetchOnlineLeaderboard();
      }
    }

    this.updateMovementAndPrompt(dt);

    if (this.activeMinigame === 'rhythm') this.rhythmGame.update(dt);
    else if (this.activeMinigame === 'meditate') this.meditationGame.update(dt);
    else if (this.activeMinigame === 'tea') this.teaGame.update(dt);
    else if (this.activeMinigame === 'cloud') this.cloudFlightGame.update(dt, this.keys);

    this.updateCamera(dt);
    this.composer.render();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__templeGame = new TempleGameApp();
});
