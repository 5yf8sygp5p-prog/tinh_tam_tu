// src/main.js
// Main initialization & 60fps loop for Tịnh Tâm Tự (Vite + Vanilla JS + Three.js).

import './styles/main.css';
import * as THREE from 'three';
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
  TempleEvents,
  FortuneGame
} from './minigames/minigames.js';
import { PhotoMode, UIManager } from './ui/hudController.js';

function lerpAngle(a, b, t) {
  const twoPi = Math.PI * 2;
  let diff = (b - a) % twoPi;
  if (diff > Math.PI) diff -= twoPi;
  if (diff < -Math.PI) diff += twoPi;
  return a + diff * t;
}

const TIME_MODES_ORDER = ['sunset', 'night', 'dawn', 'auto'];

class TempleGameApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.hasEnteredTemple = false;
    this.activeMinigame = null; // null | 'rhythm' | 'meditate' | 'tea' | 'cloud'
    this.isFirstPerson = false;

    this.keys = new Set();
    this.isDraggingCamera = false;
    this.lastPointer = { x: 0, y: 0 };

    this.camYaw = 0.0;
    this.camPitch = 0.42;
    this.camDistance = 6.6;
    this.camLookCurrent = new THREE.Vector3(0, 1.15, 5.5);
    this.steleRefreshTimer = 0;

    this.bodhiCooldown = 0;
    this.koiFeedCooldown = 0;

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
      onToggleBroom: () => this.toggleBroom(),
      onSpawnLeaves: () => this.sweepingGame.spawnFreshLeaves(true),
      onNewDay: () => this.sweepingGame.spawnFreshLeaves(true),
      onTriggerInteract: () => this.handlePrimaryAction(),
      onQuickChant: () => this.handleQuickChant(),
      onUnlockApplied: () => this.syncWorldUnlocks(),
      onCycleTime: () => this.cycleTimeOfDay(),
      onOpenFortune: () => this.fortuneGame.open(),
      onEnterPhotoMode: () => this.enterPhotoMode(),
      onStartBoss: () => this.triggerManualBoss(),
      onTogglePOV: () => this.toggleFirstPersonPOV(),
      onStartCloudFlight: () => this.startCloudFlight(),
      onToggleSandbox: () => this.toggleSandboxMode(),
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
      onExit: () => {
        this.activeMinigame = null;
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

    this.fortuneGame = new FortuneGame({
      audio: this.audio,
      gameState: this.gameState,
      ui: this.ui,
      onSyncVisuals: () => this.syncWorldUnlocks()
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
          this.fortuneGame.close();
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

    this.ui.onEnterTemple(() => {
      this.hasEnteredTemple = true;
      this.ui.showToast('🙏 A Di Đà Phật! Nhấn V đổi góc nhìn thứ nhất, khám phá Cưỡi Mây & Bảng Vàng!');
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
    this.fortuneGame.close();
    if (this.sandboxDecor.active) this.sandboxDecor.exit();
    this.monk.setFirstPersonHidden(false);
    this.activeMinigame = 'cloud';
    this.ui.setInteractionPrompt(null);
    this.cloudFlightGame.start();
  }

  toggleSandboxMode() {
    if (!this.hasEnteredTemple || this.activeMinigame || this.photoMode.active || this.bossBattle.active) return;
    this.ui.closeAnyModal();
    this.fortuneGame.close();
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
    this.ui.syncTimeButton(nextMode);
    this.audio.playWindChime(false);
    const desc = {
      sunset: '🌇 Đã chuyển sang Hoàng Hôn ấm áp',
      night: '🌕 Đêm Trăng Rằm! Đèn đá, hoa đăng hồ sen & đom đóm đã tự thắp sáng',
      dawn: '🌅 Bình Minh rạng rỡ trên sân chùa Tịnh Tâm Tự',
      auto: '🔄 Bật chu kỳ Ngày / Đêm chuyển đổi tự nhiên'
    };
    this.ui.showToast(desc[nextMode]);
  }

  enterPhotoMode() {
    if (!this.hasEnteredTemple || this.activeMinigame || this.bossBattle.active) return;
    this.ui.closeAnyModal();
    this.fortuneGame.close();
    this.photoMode.enter();
  }

  syncWorldUnlocks() {
    this.world.applyUnlocks(this.gameState.unlockedItems);
    this.world.updateFellowMonks(this.gameState.getFarmLevel('fellow_monks'));
    this.world.updateBodhiVisual(this.gameState.bodhiLevel);
    this.world.updateKoiSize(this.gameState.koiGrowthLevel);

    this.monk.setHaloUnlocked(this.gameState.isAccessoryEquipped('monk_halo'));
    this.monk.setCoolSunglasses(this.gameState.isAccessoryEquipped('cool_sunglasses'));
    this.monk.setGoldenBroom(this.gameState.isAccessoryEquipped('golden_broom'));
    this.monk.setTempGoldenAura(this.gameState.hasGoldenAuraBuff());
    this.syncPovVisibility();
    this.companions.syncEquipped();

    if (this.fortuneGame && this.fortuneGame.isOpen()) {
      this.fortuneGame.syncBalance();
    }
  }

  toggleBroom() {
    if (this.activeMinigame || this.photoMode.active) return;
    const next = !this.monk.hasBroomEquipped;
    this.monk.setBroomEquipped(next);
    this.ui.updateBroomButton(next);
    if (next) {
      this.audio.playBroomSweep();
      this.ui.showToast('🧹 Đã cầm Chổi Tre! Tới gần đám lá vàng và nhấn SPACE để quét.');
    }
  }

  handleQuickChant() {
    if (!this.hasEnteredTemple || this.photoMode.active || this.ui.isModalOpen() || this.fortuneGame.isOpen()) return;
    this.audio.init();

    if (this.bossBattle.active) {
      this.bossBattle.fireLightOrb();
      return;
    }

    const onVeranda = this.playerPos.y >= 0.45 && this.playerPos.z < -3.0;
    const gained = this.gameState.performQuickChant(onVeranda);

    this.audio.playWoodenFish(0.95 + Math.random() * 0.12, 'perfect');
    this.monk.triggerChantStrike();

    const jitterX = (Math.random() - 0.5) * 0.7;
    const prefix = this.gameState.feverTimer > 0 ? '🔥 ' : '🪷 ';
    this.ui.spawnWorldPopup(
      new THREE.Vector3(this.playerPos.x + jitterX, this.playerPos.y + 1.95, this.playerPos.z),
      `${prefix}+${gained} Công Đức`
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
        if (this.fortuneGame.isOpen()) { this.fortuneGame.close(); return; }
        if (this.ui.closeAnyModal()) return;
        if (this.activeMinigame === 'rhythm') this.rhythmGame.stop(false);
        if (this.activeMinigame === 'meditate') this.meditationGame.stop(false);
        if (this.activeMinigame === 'tea') this.teaGame.stop(false);
        if (this.activeMinigame === 'cloud') this.cloudFlightGame.stop(false);
        return;
      }

      if (this.photoMode.active || this.ui.isModalOpen() || this.fortuneGame.isOpen()) return;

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
      this.isDraggingCamera = true;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDraggingCamera) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;

      this.camYaw -= dx * 0.0065;
      const minPitch = this.isFirstPerson ? -0.45 : 0.08;
      const maxPitch = this.isFirstPerson ? 0.55 : 1.14;
      this.camPitch = Math.max(minPitch, Math.min(maxPitch, this.camPitch + dy * 0.0055));
    });

    window.addEventListener('pointerup', () => {
      this.isDraggingCamera = false;
    });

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
  }

  handlePrimaryAction() {
    if (this.activeMinigame || this.photoMode.active || this.ui.isModalOpen() || this.fortuneGame.isOpen()) return;
    this.audio.init();

    if (this.bossBattle.active) {
      this.bossBattle.fireLightOrb();
      return;
    }

    if (this.templeEvents.isTemptationActive()) {
      this.templeEvents.handlePurifyAction(this.playerPos, this.monk);
      return;
    }

    const pilgrim = this.pilgrims.getNearestWaitingPilgrim(this.playerPos);
    if (pilgrim) {
      this.pilgrims.interactWithPilgrim(pilgrim);
      return;
    }

    const station = this.world.getNearestStation(this.playerPos);
    if (station) {
      if (station.type === 'fortune') { this.fortuneGame.open(); return; }
      if (station.type === 'cloud_flight') { this.startCloudFlight(); return; }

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
        this.koiFeedCooldown = 3.5;
        const isNight = this.world.currentNightFactor > 0.45;
        const res = this.gameState.feedKoiPond(isNight);
        this.audio.playWaterSplash();
        this.world.tossKoiFoodAndLantern(isNight, res.level);
        this.ui.spawnWorldPopup(
          new THREE.Vector3(-7.6, 1.3, 2.6),
          isNight
            ? `🏮 Thả Hoa Đăng & Cho Koi Ăn! +${res.gain} 🪷`
            : `🐟 Cá Koi lớn thêm (Cấp ${res.level})! +${res.gain} 🪷`
        );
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
      } else if (station.type === 'meditate') {
        this.activeMinigame = 'meditate';
        this.meditationGame.start();
      }
      return;
    }

    if (!this.monk.hasBroomEquipped) {
      this.monk.setBroomEquipped(true);
      this.ui.updateBroomButton(true);
    }
    this.monk.triggerSweepSwing();
    this.sweepingGame.performSweep(this.playerPos, this.monk.group.rotation.y);
  }

  updateMovementAndPrompt(dt) {
    if (this.bodhiCooldown > 0) this.bodhiCooldown = Math.max(0, this.bodhiCooldown - dt);
    if (this.koiFeedCooldown > 0) this.koiFeedCooldown = Math.max(0, this.koiFeedCooldown - dt);

    if (!this.hasEnteredTemple || this.activeMinigame || this.photoMode.active) {
      this.monk.update(dt, false, null);
      return;
    }

    let moveX = 0;
    let moveZ = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;

    const isMoving = moveX !== 0 || moveZ !== 0;

    if (isMoving) {
      const inputAngle = Math.atan2(moveX, moveZ);
      const worldMoveAngle = this.camYaw + inputAngle;
      const speed = 4.35;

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
    this.sweepingGame.update(dt, this.playerPos, this.monk);

    if (this.sandboxDecor.active) { this.ui.setInteractionPrompt(null); return; }
    if (this.bossBattle.active) { this.ui.setInteractionPrompt('✨ Phóng Phật Quang Cảm Hóa Tâm Ma!'); return; }
    if (this.templeEvents.isTemptationActive()) { this.ui.setInteractionPrompt('✨ Tịnh Tâm xua tan Cám Dỗ!'); return; }

    const nearPilgrim = this.pilgrims.getNearestWaitingPilgrim(this.playerPos);
    if (nearPilgrim) {
      const teaNote = this.gameState.brewedTeaCount > 0 ? 'Mời Trà Sen & Khuyên' : 'Khuyên nhủ';
      this.ui.setInteractionPrompt(`🍵 ${teaNote} ${nearPilgrim.profile.role}`);
      return;
    }

    const station = this.world.getNearestStation(this.playerPos);
    if (station) {
      if (station.type === 'koi_feed') {
        const isNight = this.world.currentNightFactor > 0.45;
        this.ui.setInteractionPrompt(isNight ? '🏮 Cho Cá Koi Ăn & Thả Hoa Đăng' : '🐟 Cho Cá Koi Ăn (Cá lớn dần)');
      } else if (station.type === 'bodhi') {
        this.ui.setInteractionPrompt(`🌳 Tưới Nước Cây Bồ Đề (Cấp ${this.gameState.bodhiLevel}/20 • +3 🪷/s)`);
      } else {
        this.ui.setInteractionPrompt(station.label);
      }
    } else {
      const leafDist = this.sweepingGame.getNearestLeafDistance(this.playerPos);
      if (leafDist <= 2.15) this.ui.setInteractionPrompt('🧹 Vung chổi quét lá vàng');
      else this.ui.setInteractionPrompt(null);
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
      desiredTarget.set(this.playerPos.x - 1.1, this.playerPos.y + 1.05, this.playerPos.z);
      desiredPos.set(this.playerPos.x + 2.6, this.playerPos.y + 2.05, this.playerPos.z + 3.1);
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
        this.keys.has('KeyD') || this.keys.has('ArrowUp') || this.keys.has('ArrowDown');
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
        this.fortuneGame.isOpen() ||
        this.bossBattle.active;

      this.templeEvents.update(dt, this.playerPos, !busy);
      this.pilgrims.update(dt, !busy);
      this.companions.update(dt, this.playerPos, this.monk.group.rotation.y);
      this.bossBattle.update(dt);

      this.steleRefreshTimer += dt;
      if (this.steleRefreshTimer >= 2.0) {
        this.steleRefreshTimer = 0;
        this.world.updateLeaderboardStele(this.gameState.getLeaderboard());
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
