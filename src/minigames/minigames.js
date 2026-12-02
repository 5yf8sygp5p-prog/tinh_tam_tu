// src/minigames/minigames.js
// All interactive mini-games and temple events:
// SweepingGame, RhythmGame, MeditationGame, TeaGame, CloudFlightGame, TempleEvents, FortuneGame.

import * as THREE from 'three';
import {
  CHANT_VERSES,
  DISTRACTING_THOUGHTS,
  TEMPTATION_LABELS,
  FORTUNE_COST,
  FORTUNE_CARDS
} from '../config/gameData.js';
import { createTemptationBubbleTexture } from '../scene/textures.js';

function createBodhiLeafGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.14);
  shape.bezierCurveTo(0.14, -0.12, 0.16, 0.04, 0.04, 0.13);
  shape.lineTo(0, 0.21); // Đuôi nhọn đặc trưng của lá Bồ Đề
  shape.lineTo(-0.04, 0.13);
  shape.bezierCurveTo(-0.16, 0.04, -0.14, -0.12, 0, -0.14);

  const geo = new THREE.ShapeGeometry(shape, 8);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export class SweepingGame {
  constructor({ scene, audio, gameState, ui }) {
    this.scene = scene;
    this.audio = audio;
    this.gameState = gameState;
    this.ui = ui;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.leafGeo = createBodhiLeafGeometry();
    this.leafColors = [0xf2b728, 0xe89c1e, 0xf7cf46, 0xdc7f18, 0xeec138];

    this.leaves = [];
    this.swirlingLeaves = [];
    this.sparkles = [];
    this.piles = [];

    this.clusterCenters = [
      { x: -3.2, z: 4.8 },
      { x: 3.4, z: 4.9 },
      { x: -1.8, z: 8.4 },
      { x: 2.3, z: -0.6 }
    ];

    this.buildNeatLeafPiles();
    this.spawnFreshLeaves(false);
  }

  buildNeatLeafPiles() {
    this.clusterCenters.forEach((c) => {
      const mound = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 14, 10),
        new THREE.MeshStandardMaterial({
          color: 0xe8a325,
          roughness: 0.78
        })
      );
      mound.scale.set(1.25, 0.35, 1.2);
      mound.position.set(c.x, 0.02, c.z);
      mound.visible = false;
      this.group.add(mound);
      this.piles.push({
        x: c.x,
        z: c.z,
        mound,
        collectedCount: 0
      });
    });
  }

  spawnFreshLeaves(playNotice = true) {
    if (this.leaves.length >= 24) {
      if (playNotice) {
        this.ui.showToast('🍂 Sân chùa đang có nhiều lá vàng, hãy nhấn SPACE để quét gọn nhé!');
      }
      return;
    }

    this.piles.forEach((p) => {
      p.mound.visible = false;
      p.collectedCount = 0;
    });

    this.clusterCenters.forEach((center, cIdx) => {
      const countInCluster = 5;
      for (let i = 0; i < countInCluster; i++) {
        const angle = (i / countInCluster) * Math.PI * 2 + Math.random() * 0.7;
        const dist = 0.45 + Math.random() * 1.35;
        const lx = center.x + Math.cos(angle) * dist;
        const lz = center.z + Math.sin(angle) * dist;

        const mat = new THREE.MeshStandardMaterial({
          color: this.leafColors[(cIdx + i) % this.leafColors.length],
          roughness: 0.65,
          side: THREE.DoubleSide
        });

        const mesh = new THREE.Mesh(this.leafGeo, mat);
        const startY = playNotice ? 2.6 + Math.random() * 1.8 : 0.022 + (i % 3) * 0.003;
        mesh.position.set(lx, startY, lz);
        mesh.rotation.y = Math.random() * Math.PI * 2;
        mesh.scale.setScalar(0.88 + Math.random() * 0.35);
        this.group.add(mesh);

        this.leaves.push({
          mesh,
          clusterIndex: cIdx,
          targetY: 0.022 + (i % 3) * 0.003,
          falling: playNotice,
          fallPhase: Math.random() * Math.PI * 2
        });
      }
    });

    if (playNotice) {
      this.audio.playWindChime(false);
      this.ui.showToast('🍂 Cơn gió thu khẽ thổi lá vàng Bồ Đề rơi xuống sân chùa...');
    }
  }

  getNearestLeafDistance(playerPos) {
    let minD = Infinity;
    for (const lf of this.leaves) {
      const d = Math.hypot(playerPos.x - lf.mesh.position.x, playerPos.z - lf.mesh.position.z);
      if (d < minD) minD = d;
    }
    return minD;
  }

  // Thực hiện nhát quét CHỈ KHI người chơi chủ động bấm SPACE / nút quét
  performSweep(playerPos, monkRotationY) {
    this.audio.playBroomSweep();

    const forwardX = Math.sin(monkRotationY);
    const forwardZ = Math.cos(monkRotationY);
    const sweepCenterX = playerPos.x + forwardX * 0.65;
    const sweepCenterZ = playerPos.z + forwardZ * 0.65;
    const sweepRadius = 2.05;

    let sweptNow = 0;
    const touchedClusters = new Set();

    for (let i = this.leaves.length - 1; i >= 0; i--) {
      const lf = this.leaves[i];
      const dx = lf.mesh.position.x - sweepCenterX;
      const dz = lf.mesh.position.z - sweepCenterZ;
      const dist = Math.hypot(dx, dz);

      if (dist <= sweepRadius) {
        sweptNow += 1;
        touchedClusters.add(lf.clusterIndex);

        const pile = this.piles[lf.clusterIndex];
        this.swirlingLeaves.push({
          mesh: lf.mesh,
          startPos: lf.mesh.position.clone(),
          targetPos: new THREE.Vector3(pile.x, 0.12, pile.z),
          pile,
          age: 0,
          duration: 0.52 + Math.random() * 0.16,
          spinOffset: Math.random() * Math.PI * 2
        });

        this.leaves.splice(i, 1);
      }
    }

    if (sweptNow > 0) {
      const mult = this.gameState.getSweepMultiplier();
      const basePerLeaf = 5 + this.gameState.getFarmBonusPerAction();
      const meritEarned = Math.round(sweptNow * basePerLeaf * mult);
      const xpEarned = sweptNow * 3;
      this.gameState.addReward(meritEarned, xpEarned, 'Quét lá sân chùa');
      this.gameState.advanceQuest('sweep_leaves', sweptNow);
      this.gameState.recordStat('totalLeavesSwept', sweptNow);
      this.ui.spawnWorldPopup(
        new THREE.Vector3(sweepCenterX, playerPos.y + 1.35, sweepCenterZ),
        `+${meritEarned} Công Đức 🍂`
      );
      this.spawnSparkleBurst(sweepCenterX, 0.25, sweepCenterZ, sweptNow * 4);

      touchedClusters.forEach((cIdx) => {
        const remainingInCluster = this.leaves.some((l) => l.clusterIndex === cIdx);
        if (!remainingInCluster) {
          const c = this.clusterCenters[cIdx];
          this.audio.playWindChime(true);
          const bonus = Math.round(15 * mult);
          this.gameState.addReward(bonus, 10, 'Gom sạch đống lá vàng');
          this.spawnSparkleBurst(c.x, 0.45, c.z, 16);
          this.ui.spawnWorldPopup(
            new THREE.Vector3(c.x, 0.9, c.z),
            `Sạch tinh tươm! +${bonus} 🪷`
          );
        }
      });

      if (this.leaves.length === 0) {
        this.ui.showToast('✨ Sân chùa đã quang đãng sạch tinh! Gió thu sắp thổi thêm lá mới...');
        setTimeout(() => {
          if (this.leaves.length === 0) {
            this.spawnFreshLeaves(true);
          }
        }, 5500);
      }
    }

    return sweptNow;
  }

  spawnSparkleBurst(x, y, z, count = 10) {
    for (let i = 0; i < count; i++) {
      const sp = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.055, 0),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xffe066 : 0xffb703,
          transparent: true,
          opacity: 1
        })
      );
      sp.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 1.8;
      this.group.add(sp);
      this.sparkles.push({
        mesh: sp,
        vx: Math.cos(ang) * spd,
        vy: 1.4 + Math.random() * 1.8,
        vz: Math.sin(ang) * spd,
        age: 0,
        life: 0.65 + Math.random() * 0.25
      });
    }
  }

  update(dt, playerPos = null, monk = null) {
    // Lá mới rơi lả tả từ tán cây xuống sân (KHÔNG tự động quét thường ngày;
    // chỉ khi có Buff Quẻ Xăm "Gió Thu Gom Lá" tạm thời mới có gió phép tự quét từng chiếc lá)
    if (this.gameState.hasAutoSweepBuff() && this.leaves.length > 0 && playerPos) {
      this.fortuneSweepTimer = (this.fortuneSweepTimer || 0) - dt;
      if (this.fortuneSweepTimer <= 0) {
        this.fortuneSweepTimer = 1.15;
        const lf = this.leaves[0];
        if (lf) {
          this.performSweep(lf.mesh.position, monk ? monk.group.rotation.y : 0);
        }
      }
    }

    for (const lf of this.leaves) {
      if (lf.falling) {
        lf.fallPhase += dt * 4.2;
        lf.mesh.position.y -= dt * 1.35;
        lf.mesh.position.x += Math.sin(lf.fallPhase) * dt * 0.35;
        lf.mesh.rotation.z = Math.sin(lf.fallPhase) * 0.25;
        if (lf.mesh.position.y <= lf.targetY) {
          lf.mesh.position.y = lf.targetY;
          lf.mesh.rotation.z = 0;
          lf.falling = false;
        }
      }
    }

    // Chuyển động lá xoáy tròn gom vào mô lá
    for (let i = this.swirlingLeaves.length - 1; i >= 0; i--) {
      const sw = this.swirlingLeaves[i];
      sw.age += dt;
      const t = Math.min(1, sw.age / sw.duration);

      const swirlRadius = (1 - t) * 0.55;
      const swirlAng = sw.spinOffset + t * Math.PI * 3.5;

      sw.mesh.position.lerpVectors(sw.startPos, sw.targetPos, t);
      sw.mesh.position.x += Math.cos(swirlAng) * swirlRadius;
      sw.mesh.position.z += Math.sin(swirlAng) * swirlRadius;
      sw.mesh.position.y += Math.sin(t * Math.PI) * 0.72;
      sw.mesh.rotation.y += dt * 10;
      sw.mesh.rotation.x = Math.sin(t * Math.PI * 2) * 0.6;
      sw.mesh.scale.setScalar(Math.max(0.2, 1 - t * 0.65));

      if (t >= 1) {
        this.group.remove(sw.mesh);
        sw.mesh.material.dispose();
        if (sw.pile) {
          sw.pile.collectedCount += 1;
          sw.pile.mound.visible = true;
          const s = Math.min(1.45, 0.65 + sw.pile.collectedCount * 0.14);
          sw.pile.mound.scale.set(1.25 * s, 0.36 * s, 1.2 * s);
        }
        this.swirlingLeaves.splice(i, 1);
      }
    }

    // Hạt sáng lấp lánh
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.age += dt;
      const p = sp.age / sp.life;
      if (p >= 1) {
        this.group.remove(sp.mesh);
        sp.mesh.geometry.dispose();
        sp.mesh.material.dispose();
        this.sparkles.splice(i, 1);
      } else {
        sp.vy -= dt * 3.8;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.mesh.rotation.y += dt * 6;
        sp.mesh.material.opacity = 1 - p;
        sp.mesh.scale.setScalar(1 - p * 0.5);
      }
    }
  }
}


export class RhythmGame {
  constructor({ audio, gameState, world, monk, ui, onExit }) {
    this.audio = audio;
    this.gameState = gameState;
    this.world = world;
    this.monk = monk;
    this.ui = ui;
    this.onExit = onExit;

    this.active = false;
    this.mode = 'rhythm_mo'; // 'rhythm_mo' | 'rhythm_bell'
    this.totalBeats = 8;
    this.currentBeat = 0;
    this.combo = 0;
    this.sessionMerit = 0;

    // Tiến trình vòng hội tụ: 0.0 (mới xuất hiện ngoài xa) -> 1.0 (chạm khít vòng chuẩn) -> >1.22 (trễ nhịp)
    this.beatProgress = 0;
    this.beatDuration = 1.45;
    this.hitRegisteredThisBeat = false;
    this.cooldownBetweenBeats = 0.35;

    this.bindDOM();
  }

  bindDOM() {
    this.overlay = document.getElementById('rhythm-overlay');
    this.iconEl = document.getElementById('rhythm-station-icon');
    this.titleEl = document.getElementById('rhythm-title');
    this.centerSymbolEl = document.getElementById('rhythm-center-symbol');
    this.targetRingEl = document.getElementById('rhythm-target-ring');
    this.approachRingEl = document.getElementById('rhythm-approach-ring');
    this.judgeLabelEl = document.getElementById('rhythm-judge-label');
    this.progressEl = document.getElementById('rhythm-progress');
    this.comboEl = document.getElementById('rhythm-combo');
    this.meritEl = document.getElementById('rhythm-merit');
    this.stageEl = document.getElementById('rhythm-stage');
    this.exitBtn = document.getElementById('btn-exit-rhythm');

    this.stageEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.active) this.handleBeatInput();
    });

    this.exitBtn.addEventListener('click', () => {
      if (this.active) this.stop();
    });
  }

  start(mode = 'rhythm_mo') {
    this.active = true;
    this.mode = mode;
    this.isBell = mode === 'rhythm_bell';

    this.totalBeats = this.isBell ? 6 : 8;
    this.beatDuration = this.isBell ? 1.85 : 1.32;
    this.currentBeat = 0;
    this.combo = 0;
    this.sessionMerit = 0;
    this.beatProgress = 0;
    this.hitRegisteredThisBeat = false;
    this.cooldownBetweenBeats = 0.55;

    this.iconEl.textContent = this.isBell ? '🔔' : '🪵';
    this.titleEl.textContent = this.isBell ? 'Thỉnh Đại Hồng Chung' : 'Gõ Mõ Tụng Kinh';
    this.centerSymbolEl.textContent = this.isBell ? '🔔' : '🪷';
    this.judgeLabelEl.textContent = 'Tĩnh tâm đón nhịp...';
    this.judgeLabelEl.style.color = '#8a6855';

    this.monk.setState(this.isBell ? 'bell' : 'chant');
    this.syncStatsUI();
    this.overlay.classList.remove('hidden');
  }

  stop(completedNaturally = false) {
    if (!this.active) return;
    this.active = false;
    this.overlay.classList.add('hidden');
    this.monk.setState('idle');

    if (completedNaturally) {
      this.audio.playSuccessArpeggio();
      this.ui.showToast(
        `🙏 Viên mãn thời khóa ${this.isBell ? 'Thỉnh Chuông' : 'Tụng Kinh'}! (+${this.sessionMerit} Công Đức)`
      );
    }

    if (this.onExit) this.onExit();
  }

  syncStatsUI() {
    this.progressEl.textContent = `${this.currentBeat} / ${this.totalBeats}`;
    this.comboEl.textContent = `x${this.combo}`;
    this.meritEl.textContent = `+${this.sessionMerit}`;
  }

  handleBeatInput() {
    if (!this.active || this.cooldownBetweenBeats > 0 || this.hitRegisteredThisBeat) return;

    const diff = Math.abs(this.beatProgress - 1.0);
    this.hitRegisteredThisBeat = true;
    this.monk.triggerChantStrike();

    let grade = 'miss';
    let meritGain = 0;
    let xpGain = 0;

    if (diff <= 0.19) {
      grade = 'perfect';
      this.combo += 1;
      meritGain = (this.isBell ? 14 : 10) + Math.min(10, this.combo * 2);
      xpGain = this.isBell ? 10 : 8;
      this.judgeLabelEl.textContent = `✨ Tuyệt Diệu! (Combo x${this.combo})`;
      this.judgeLabelEl.style.color = '#2e7d57';
    } else if (diff <= 0.36) {
      grade = 'good';
      this.combo += 1;
      meritGain = this.isBell ? 9 : 6;
      xpGain = 5;
      this.judgeLabelEl.textContent = '🪷 Đúng Nhịp!';
      this.judgeLabelEl.style.color = '#c95b0c';
    } else {
      grade = 'miss';
      this.combo = 0;
      this.judgeLabelEl.textContent = 'Vội nhịp rồi, chậm lại nhé...';
      this.judgeLabelEl.style.color = '#9e473b';
    }

    // Phát âm thanh Mõ hoặc Đại Hồng Chung tương ứng
    if (this.isBell) {
      this.audio.playBronzeBell(grade === 'miss' ? 0.55 : 1.0);
      if (grade !== 'miss') this.world.triggerBellToll();
    } else {
      const pitchShift = 0.97 + ((this.currentBeat % 3) * 0.03);
      this.audio.playWoodenFish(pitchShift, grade);
      this.world.pulseWoodenFish();
    }

    if (grade !== 'miss') {
      const mult = this.gameState.getTotalMultiplier();
      const bonus = this.gameState.getFarmBonusPerAction();
      const finalMerit = Math.round((meritGain + bonus) * mult);

      this.targetRingEl.classList.add('hit-pulse');
      setTimeout(() => this.targetRingEl.classList.remove('hit-pulse'), 160);

      this.sessionMerit += finalMerit;
      this.gameState.addReward(finalMerit, xpGain, this.isBell ? 'Thỉnh chuông' : 'Gõ mõ tụng kinh');
      this.gameState.advanceQuest('chant_rhythm', 1);

      if (this.combo % 2 === 1) {
        const verse = CHANT_VERSES[(this.currentBeat + this.combo) % CHANT_VERSES.length];
        this.ui.showFloatingVerse(verse);
      }
    }

    this.advanceNextBeat();
  }

  advanceNextBeat() {
    this.currentBeat += 1;
    this.syncStatsUI();

    if (this.currentBeat >= this.totalBeats) {
      this.cooldownBetweenBeats = 0.75;
      setTimeout(() => {
        if (this.active) this.stop(true);
      }, 680);
      return;
    }

    this.beatProgress = 0;
    this.hitRegisteredThisBeat = false;
    this.cooldownBetweenBeats = this.isBell ? 0.48 : 0.22;
  }

  update(dt) {
    if (!this.active) return;

    if (this.cooldownBetweenBeats > 0) {
      this.cooldownBetweenBeats -= dt;
      this.approachRingEl.style.opacity = '0.25';
      this.approachRingEl.style.transform = 'scale(2.15)';
      return;
    }

    this.beatProgress += dt / this.beatDuration;

    // Tỷ lệ thu nhỏ từ 2.15 về 1.0 đúng lúc beatProgress === 1.0
    const ringScale = Math.max(0.65, 2.15 - this.beatProgress * 1.15);
    this.approachRingEl.style.opacity = '0.92';
    this.approachRingEl.style.transform = `scale(${ringScale.toFixed(3)})`;

    // Đổi màu viền báo hiệu vùng vàng đúng nhịp
    if (Math.abs(this.beatProgress - 1.0) <= 0.19) {
      this.approachRingEl.style.borderColor = '#3b8c66';
    } else {
      this.approachRingEl.style.borderColor = '#f09c32';
    }

    // Quá nhịp mà chưa gõ
    if (this.beatProgress > 1.25 && !this.hitRegisteredThisBeat) {
      this.combo = 0;
      this.judgeLabelEl.textContent = 'Trôi qua nhịp...';
      this.judgeLabelEl.style.color = '#9e473b';
      this.advanceNextBeat();
    }
  }
}


export class MeditationGame {
  constructor({ audio, gameState, monk, ui, onExit }) {
    this.audio = audio;
    this.gameState = gameState;
    this.monk = monk;
    this.ui = ui;
    this.onExit = onExit;

    this.active = false;
    this.isHoldingBreathKey = false;

    this.cycleTimer = 0;
    this.cycleDuration = 6.8; // 3.4s Hít vào + 3.4s Thở ra êm dịu (Rùa Thần làm chậm thành 9.2s)
    this.playerRadius = 0.0;  // 0..1
    this.guideRadius = 0.0;   // 0..1
    this.catChaseTimer = 3.2;

    this.harmonyScore = 0.85; // 0..1
    this.completedCycles = 0;
    this.targetCycles = 4;
    this.thoughtsCleared = 0;
    this.sessionMerit = 0;
    this.thoughtSpawnTimer = 0.8;
    this.clouds = [];

    this.bindDOM();
  }

  bindDOM() {
    this.overlay = document.getElementById('meditation-overlay');
    this.cloudsLayer = document.getElementById('thought-clouds-layer');
    this.guideRingEl = document.getElementById('breath-guide-ring');
    this.playerCircleEl = document.getElementById('breath-player-circle');
    this.phaseLabelEl = document.getElementById('breath-phase-label');
    this.harmonyLabelEl = document.getElementById('breath-harmony-label');
    this.harmonyPctEl = document.getElementById('meditation-harmony-pct');
    this.harmonyFillEl = document.getElementById('meditation-harmony-fill');
    this.cyclesEl = document.getElementById('meditation-cycles');
    this.thoughtsEl = document.getElementById('meditation-thoughts-cleared');
    this.meritEl = document.getElementById('meditation-merit');
    this.stageEl = document.getElementById('meditation-stage');
    this.exitBtn = document.getElementById('btn-exit-meditation');

    this.stageEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (this.active) this.setHolding(true);
    });
    window.addEventListener('pointerup', () => {
      if (this.active) this.setHolding(false);
    });

    this.exitBtn.addEventListener('click', () => {
      if (this.active) this.stop(false);
    });
  }

  start() {
    this.active = true;
    this.isHoldingBreathKey = false;
    this.cycleTimer = 0;
    // Rùa Thần Hồ Sen giúp làm chậm vòng hơi thở để dễ hòa hợp hơn!
    this.hasTurtle = this.gameState.isCompanionEquipped('companion_turtle');
    this.hasCat = this.gameState.isCompanionEquipped('companion_cat');
    this.cycleDuration = this.hasTurtle ? 9.2 : 6.8;
    this.catChaseTimer = 2.8;
    this.playerRadius = 0.1;
    this.guideRadius = 0.1;
    this.harmonyScore = 0.85;
    this.completedCycles = 0;
    this.thoughtsCleared = 0;
    this.sessionMerit = 0;
    this.thoughtSpawnTimer = 0.5;

    this.clearAllClouds();
    this.spawnThoughtCloud();
    this.spawnThoughtCloud();

    this.monk.setState('meditate');
    this.audio.startMeditationBreathTone();
    this.syncStatsUI();
    this.overlay.classList.remove('hidden');
  }

  stop(completedNaturally = false) {
    if (!this.active) return;
    this.active = false;
    this.isHoldingBreathKey = false;
    this.overlay.classList.add('hidden');
    this.clearAllClouds();
    this.audio.stopMeditationBreathTone();
    this.monk.setState('idle');

    if (completedNaturally) {
      this.audio.playSuccessArpeggio();
      this.ui.showToast(`🪷 Tâm trí sáng trong thanh tịnh! (+${this.sessionMerit} Công Đức)`);
    }

    if (this.onExit) this.onExit(completedNaturally);
  }

  setHolding(holding) {
    this.isHoldingBreathKey = holding;
  }

  clearAllClouds() {
    this.cloudsLayer.innerHTML = '';
    this.clouds = [];
  }

  spawnThoughtCloud() {
    if (!this.active || this.clouds.length >= 4) return;

    const el = document.createElement('div');
    el.className = 'thought-cloud';
    el.textContent = DISTRACTING_THOUGHTS[Math.floor(Math.random() * DISTRACTING_THOUGHTS.length)];

    const fromLeft = Math.random() < 0.5;
    const x = fromLeft ? 6 + Math.random() * 18 : 42 + Math.random() * 16;
    const y = 18 + Math.random() * 58;
    el.style.left = `${x}%`;
    el.style.top = `${y}%`;
    this.cloudsLayer.appendChild(el);

    this.clouds.push({
      el,
      x,
      y,
      vx: (fromLeft ? 1 : -1) * (1.4 + Math.random() * 1.2),
      dissolving: false
    });
  }

  dissolveOneThought(customLabel = '✨ Tâm thanh tịnh...') {
    const candidate = this.clouds.find((c) => !c.dissolving);
    if (!candidate) return;

    candidate.dissolving = true;
    candidate.el.textContent = customLabel;
    candidate.el.classList.add('dissolving');
    this.thoughtsCleared += 1;
    this.audio.playWindChime(false);

    setTimeout(() => {
      if (candidate.el.parentNode) {
        candidate.el.parentNode.removeChild(candidate.el);
      }
      const idx = this.clouds.indexOf(candidate);
      if (idx !== -1) this.clouds.splice(idx, 1);
    }, 520);
  }

  syncStatsUI() {
    this.cyclesEl.textContent = `${this.completedCycles} / ${this.targetCycles}`;
    this.thoughtsEl.textContent = `${this.thoughtsCleared}`;
    this.meritEl.textContent = `+${this.sessionMerit}`;
  }

  update(dt) {
    if (!this.active) return;

    const prevCycleIndex = Math.floor(this.cycleTimer / this.cycleDuration);
    this.cycleTimer += dt;
    const newCycleIndex = Math.floor(this.cycleTimer / this.cycleDuration);

    const phaseTime = (this.cycleTimer % this.cycleDuration) / this.cycleDuration; // 0..1
    const isInhaling = phaseTime < 0.5;

    // Đường cong sin êm ái 0 -> 1 (Hít vào) và 1 -> 0 (Thở ra)
    if (isInhaling) {
      const p = phaseTime / 0.5;
      this.guideRadius = 0.5 - 0.5 * Math.cos(p * Math.PI);
      this.phaseLabelEl.textContent = 'Hít Vào... (Giữ)';
    } else {
      const p = (phaseTime - 0.5) / 0.5;
      this.guideRadius = 0.5 + 0.5 * Math.cos(p * Math.PI);
      this.phaseLabelEl.textContent = 'Thở Ra... (Thả)';
    }

    // Vòng hơi thở của người chơi co giãn theo thao tác giữ/thả SPACE
    const breathRate = 1 / (this.cycleDuration * 0.48);
    if (this.isHoldingBreathKey) {
      this.playerRadius = Math.min(1, this.playerRadius + dt * breathRate);
    } else {
      this.playerRadius = Math.max(0, this.playerRadius - dt * breathRate);
    }

    const diff = Math.abs(this.guideRadius - this.playerRadius);
    const tolerance = this.hasTurtle ? 0.36 : 0.28;
    const inHarmony = diff < tolerance;

    // Mèo Mướp Tam Thể tự động đuổi mây tạp niệm định kỳ trong lúc ngồi thiền!
    if (this.hasCat && this.clouds.some((c) => !c.dissolving)) {
      this.catChaseTimer -= dt;
      if (this.catChaseTimer <= 0) {
        this.catChaseTimer = 3.6;
        this.audio.playCatMeow();
        this.dissolveOneThought('🤖 Doraemon đã dùng bảo bối đuổi tạp niệm!');
        this.syncStatsUI();
      }
    }

    if (inHarmony) {
      this.harmonyScore = Math.min(1, this.harmonyScore + dt * 0.28);
      this.harmonyLabelEl.textContent = '✨ Hơi thở an hòa';
      this.harmonyLabelEl.style.color = '#2e7d57';
    } else {
      this.harmonyScore = Math.max(0.15, this.harmonyScore - dt * 0.22);
      this.harmonyLabelEl.textContent = isInhaling ? 'Hãy giữ SPACE nhẹ nhàng...' : 'Hãy thả SPACE chậm rãi...';
      this.harmonyLabelEl.style.color = '#c95b0c';
    }

    // Cập nhật hình ảnh 2 vòng hơi thở
    const guideScale = 0.68 + this.guideRadius * 0.82;
    const playerScale = 0.68 + this.playerRadius * 0.82;
    this.guideRingEl.style.transform = `scale(${guideScale.toFixed(3)})`;
    this.playerCircleEl.style.transform = `scale(${playerScale.toFixed(3)})`;

    const pct = Math.round(this.harmonyScore * 100);
    this.harmonyPctEl.textContent = `${pct}%`;
    this.harmonyFillEl.style.width = `${pct}%`;

    this.audio.updateMeditationBreathTone(this.playerRadius, inHarmony);

    // Di chuyển các đám mây tạp niệm
    this.thoughtSpawnTimer -= dt;
    if (this.thoughtSpawnTimer <= 0) {
      this.thoughtSpawnTimer = 2.6;
      this.spawnThoughtCloud();
    }

    this.clouds.forEach((c) => {
      if (!c.dissolving) {
        c.x += c.vx * dt;
        c.el.style.left = `${c.x.toFixed(2)}%`;
      }
    });

    // Hoàn tất mỗi chu kỳ Hít Vào - Thở Ra trọn vẹn
    if (newCycleIndex > prevCycleIndex) {
      this.completedCycles += 1;
      const mult = this.gameState.getTotalMultiplier();
      const baseMerit = this.harmonyScore >= 0.6 ? 24 : 14;
      const merit = Math.round((baseMerit + this.gameState.getFarmBonusPerAction() * 2) * mult);
      const xp = this.harmonyScore >= 0.6 ? 18 : 10;

      this.sessionMerit += merit;
      this.gameState.addReward(merit, xp, 'Thiền định bên hồ sen');
      this.gameState.advanceQuest('zen_meditation', 1);
      this.gameState.recordStat('zenMoments', 1);
      this.dissolveOneThought();
      this.syncStatsUI();

      if (this.completedCycles >= this.targetCycles) {
        this.dissolveOneThought();
        setTimeout(() => {
          if (this.active) this.stop(true);
        }, 650);
      }
    }
  }
}


export class TeaGame {
  constructor({ audio, gameState, ui, onExit }) {
    this.audio = audio;
    this.gameState = gameState;
    this.ui = ui;
    this.onExit = onExit;

    this.active = false;
    this.isFanning = false;
    this.temperature = 64; // 50..100 °C
    this.brewProgress = 0; // 0..100 %
    this.fanSfxCooldown = 0;

    this.overlayEl = document.getElementById('tea-overlay');
    this.tempNeedleEl = document.getElementById('tea-temp-needle');
    this.tempValueEl = document.getElementById('tea-temp-value');
    this.statusEl = document.getElementById('tea-status-label');
    this.progressFillEl = document.getElementById('tea-brew-fill');
    this.progressPctEl = document.getElementById('tea-brew-pct');
    this.fanBtn = document.getElementById('btn-tea-fan');
    this.exitBtn = document.getElementById('btn-exit-tea');

    if (this.fanBtn) {
      this.fanBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (this.active) this.setFanning(true);
      });
      window.addEventListener('pointerup', () => {
        if (this.active) this.setFanning(false);
      });
    }

    if (this.exitBtn) {
      this.exitBtn.addEventListener('click', () => {
        if (this.active) this.stop(false);
      });
    }
  }

  start() {
    this.active = true;
    this.isFanning = false;
    this.temperature = 65;
    this.brewProgress = 0;
    this.fanSfxCooldown = 0;
    this.syncUI();
    this.overlayEl.classList.remove('hidden');
  }

  stop(completed = false) {
    if (!this.active) return;
    this.active = false;
    this.isFanning = false;
    this.overlayEl.classList.add('hidden');

    if (completed) {
      this.audio.playTeaPour();
      const gain = Math.round(120 * this.gameState.getTotalMultiplier());
      this.gameState.brewedTeaCount += 1;
      this.gameState.recordStat('teasBrewed', 1);
      this.gameState.addReward(gain, 70, 'Pha ấm Trà Sen thượng hạng');
      this.gameState.addTempBuff({
        id: 'tea_aroma',
        label: 'Hương Trà Sen (+50% Công Đức)',
        icon: '🍵',
        duration: 25,
        meritMult: 1.5
      });
      this.ui.showToast(`🍵 Pha xong Trà Sen thượng hạng! (+${gain} Công Đức, +1 Ấm Trà Sen mời khách)`);
      this.ui.setTickerAnnouncement(`🍵 ${this.gameState.playerName} vừa pha ấm Trà Sen thơm ngát tại Trà Thất!`);
    }

    if (this.onExit) this.onExit();
  }

  setFanning(fanning) {
    this.isFanning = fanning;
    if (fanning && this.fanSfxCooldown <= 0) {
      this.fanSfxCooldown = 0.24;
      this.audio.playFireFan();
    }
  }

  syncUI() {
    const norm = Math.max(0, Math.min(100, ((this.temperature - 50) / 50) * 100));
    if (this.tempNeedleEl) this.tempNeedleEl.style.left = `${norm.toFixed(1)}%`;
    if (this.tempValueEl) this.tempValueEl.textContent = `${Math.round(this.temperature)}°C`;

    const inZone = this.temperature >= 78 && this.temperature <= 92;
    if (this.statusEl) {
      if (inZone) {
        this.statusEl.textContent = '✨ Chuẩn vị Trà Sen! Đang dậy hương...';
        this.statusEl.style.color = '#2e7d57';
      } else if (this.temperature < 78) {
        this.statusEl.textContent = '🔥 Lửa hơi nhỏ — Giữ SPACE quạt lửa!';
        this.statusEl.style.color = '#c95b0c';
      } else {
        this.statusEl.textContent = '♨️ Quá nóng — Thả SPACE cho dịu lửa!';
        this.statusEl.style.color = '#b83227';
      }
    }

    const pct = Math.min(100, Math.round(this.brewProgress));
    if (this.progressFillEl) this.progressFillEl.style.width = `${pct}%`;
    if (this.progressPctEl) this.progressPctEl.textContent = `${pct}%`;
  }

  update(dt) {
    if (!this.active) return;

    if (this.fanSfxCooldown > 0) this.fanSfxCooldown -= dt;

    // Quạt lửa tăng nhiệt + dao động nhẹ tự nhiên của than hồng
    const wobble = Math.sin(performance.now() * 0.0045) * 4.5;
    if (this.isFanning) {
      this.temperature += (24 + wobble * 0.3) * dt;
      if (this.fanSfxCooldown <= 0) {
        this.fanSfxCooldown = 0.32;
        this.audio.playFireFan();
      }
    } else {
      this.temperature -= (14.5 - wobble * 0.25) * dt;
    }

    this.temperature = Math.max(50, Math.min(100, this.temperature));

    if (this.temperature >= 78 && this.temperature <= 92) {
      this.brewProgress += dt * 16.5; // Khoảng ~6 giây giữ chuẩn nhiệt độ là xong ấm trà
    } else if (this.temperature > 95) {
      this.brewProgress = Math.max(0, this.brewProgress - dt * 4);
    }

    this.syncUI();

    if (this.brewProgress >= 100) {
      this.stop(true);
    }
  }
}


export class CloudFlightGame {
  constructor({ scene, audio, gameState, monk, ui, onExit }) {
    this.scene = scene;
    this.audio = audio;
    this.gameState = gameState;
    this.monk = monk;
    this.ui = ui;
    this.onExit = onExit;

    this.active = false;
    this.timeLeft = 30.0;
    this.sutrasCollected = 0;
    this.sessionMerit = 0;
    this.combo = 0;
    this.spawnTimer = 0;
    this.hitShakeTimer = 0;

    // Tọa độ bay lượn trên không phía trên mái Chánh Điện
    this.flightPos = new THREE.Vector3(0, 21.0, 2.0);
    this.targetX = 0;
    this.targetY = 21.0;
    this.mouseActive = false;

    this.savedMonkPos = new THREE.Vector3();
    this.savedMonkRotY = 0;

    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.entities = [];

    this.buildNimbusCloud();
    this.bindDOM();
  }

  buildNimbusCloud() {
    this.nimbusGroup = new THREE.Group();
    this.nimbusGroup.visible = false;
    this.group.add(this.nimbusGroup);

    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffe484,
      emissive: 0xd99b26,
      emissiveIntensity: 0.48,
      roughness: 0.35
    });

    const puffs = [
      [0, -0.22, 0, 0.72],
      [-0.58, -0.28, 0.12, 0.52],
      [0.58, -0.28, -0.08, 0.52],
      [0, -0.26, -0.62, 0.48],
      [-0.36, -0.3, -0.95, 0.36],
      [0.36, -0.3, -0.95, 0.36]
    ];
    puffs.forEach(([x, y, z, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), cloudMat);
      m.scale.set(1.25, 0.65, 1.2);
      m.position.set(x, y, z);
      this.nimbusGroup.add(m);
    });
  }

  bindDOM() {
    this.overlayEl = document.getElementById('cloud-overlay');
    this.timerEl = document.getElementById('cloud-timer');
    this.sutrasEl = document.getElementById('cloud-sutras');
    this.meritEl = document.getElementById('cloud-merit');
    this.comboEl = document.getElementById('cloud-combo');
    this.exitBtn = document.getElementById('btn-exit-cloud');

    if (this.exitBtn) {
      this.exitBtn.addEventListener('click', () => {
        if (this.active) this.stop(false);
      });
    }

    window.addEventListener('pointermove', (e) => {
      if (!this.active) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1; // -1..1
      const ny = -(e.clientY / window.innerHeight) * 2 + 1; // -1..1
      this.targetX = Math.max(-6.2, Math.min(6.2, nx * 6.5));
      this.targetY = Math.max(18.2, Math.min(24.0, 21.0 + ny * 3.0));
      this.mouseActive = true;
    });
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.timeLeft = 30.0;
    this.sutrasCollected = 0;
    this.sessionMerit = 0;
    this.combo = 0;
    this.spawnTimer = 0.4;
    this.hitShakeTimer = 0;
    this.mouseActive = false;

    this.savedMonkPos.copy(this.monk.group.position);
    this.savedMonkRotY = this.monk.group.rotation.y;

    this.flightPos.set(0, 21.0, 2.0);
    this.targetX = 0;
    this.targetY = 21.0;

    this.clearEntities();
    this.nimbusGroup.visible = true;
    this.monk.setState('idle');
    this.monk.group.rotation.y = Math.PI; // Hướng mặt về phía trước (-Z) bay xuyên mây
    this.monk.group.position.copy(this.flightPos);

    this.audio.playWindChime(true);
    this.syncUI();
    if (this.overlayEl) this.overlayEl.classList.remove('hidden');
    this.ui.showToast('☁️ Cưỡi Mây Thỉnh Kinh! Dùng WASD hoặc di chuột thu thập Kinh Sách Vàng & né Mây Giông!');
  }

  stop(completed = false) {
    if (!this.active) return;
    this.active = false;
    this.nimbusGroup.visible = false;
    this.clearEntities();
    if (this.overlayEl) this.overlayEl.classList.add('hidden');

    // Hạ cánh êm ái về sân chùa
    this.monk.group.position.copy(this.savedMonkPos);
    this.monk.group.rotation.y = this.savedMonkRotY;
    this.monk.group.rotation.z = 0;

    if (completed) {
      this.audio.playSuccessArpeggio();
      const finishBonus = Math.round(90 * this.gameState.getTotalMultiplier());
      this.sessionMerit += finishBonus;
      this.gameState.addReward(finishBonus, 75, 'Hoàn thành Cưỡi Mây Thỉnh Kinh');
      this.gameState.recordStat('cloudFlights', 1);
      this.ui.showToast(
        `☁️ Thỉnh kinh viên mãn! Thu thập ${this.sutrasCollected} vật phẩm (+${this.sessionMerit} Công Đức)!`
      );
      this.ui.setTickerAnnouncement(
        `☁️ ${this.gameState.playerName} vừa cưỡi mây thỉnh được ${this.sutrasCollected} bộ Kinh Sách Vàng!`
      );
    }

    if (this.onExit) this.onExit();
  }

  clearEntities() {
    this.entities.forEach((e) => this.group.remove(e.mesh));
    this.entities = [];
  }

  spawnAerialEntity() {
    const roll = Math.random();
    const x = (Math.random() - 0.5) * 12.2;
    const y = 18.4 + Math.random() * 5.4;
    const z = -42;

    if (roll < 0.45) {
      // Kinh Sách Vàng (Golden Sutra Scroll)
      const g = new THREE.Group();
      const scroll = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.92, 14),
        new THREE.MeshStandardMaterial({
          color: 0xffd54f,
          emissive: 0xe69b00,
          emissiveIntensity: 0.75,
          roughness: 0.25,
          metalness: 0.5
        })
      );
      scroll.rotation.z = Math.PI / 2;
      const ribbon = new THREE.Mesh(
        new THREE.TorusGeometry(0.21, 0.04, 8, 18),
        new THREE.MeshBasicMaterial({ color: 0xd62828 })
      );
      ribbon.rotation.y = Math.PI / 2;
      g.add(scroll, ribbon);
      g.position.set(x, y, z);
      this.group.add(g);
      this.entities.push({ type: 'sutra', mesh: g, radius: 1.05, speed: 19 });
    } else if (roll < 0.72) {
      // Cúng Phẩm Chay (Bánh Bao Sen / Đào Tiên)
      const g = new THREE.Group();
      const bun = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 16, 14),
        new THREE.MeshStandardMaterial({
          color: 0xfff5e4,
          emissive: 0xf4a261,
          emissiveIntensity: 0.32,
          roughness: 0.45
        })
      );
      bun.scale.set(1.1, 0.85, 1.1);
      const topDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xf06292 })
      );
      topDot.position.y = 0.3;
      g.add(bun, topDot);
      g.position.set(x, y, z);
      this.group.add(g);
      this.entities.push({ type: 'offering', mesh: g, radius: 1.0, speed: 18 });
    } else if (roll < 0.88) {
      // Mây Giông Đen (Storm Cloud Obstacle)
      const g = new THREE.Group();
      const darkMat = new THREE.MeshStandardMaterial({
        color: 0x2c2a3a,
        emissive: 0x1a1528,
        roughness: 0.85
      });
      [
        [0, 0, 0, 0.72],
        [-0.55, -0.1, 0, 0.54],
        [0.55, -0.1, 0, 0.54]
      ].forEach(([px, py, pz, pr]) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 10), darkMat);
        m.position.set(px, py, pz);
        g.add(m);
      });
      const bolt = new THREE.Mesh(
        new THREE.ConeGeometry(0.16, 0.85, 4),
        new THREE.MeshBasicMaterial({ color: 0xffe066 })
      );
      bolt.rotation.x = Math.PI;
      bolt.position.y = -0.65;
      g.add(bolt);
      g.position.set(x, y, z);
      this.group.add(g);
      this.entities.push({ type: 'storm', mesh: g, radius: 1.12, speed: 21 });
    } else {
      // Quạ Đen Phiền Não (Dark Crow with flapping wings)
      const g = new THREE.Group();
      const crowMat = new THREE.MeshStandardMaterial({ color: 0x1a1820, roughness: 0.7 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), crowMat);
      body.scale.set(0.85, 0.8, 1.4);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.32), crowMat);
      wingL.position.set(-0.42, 0.05, 0);
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.32), crowMat);
      wingR.position.set(0.42, 0.05, 0);
      const beak = new THREE.Mesh(
        new THREE.ConeGeometry(0.08, 0.25, 6),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      beak.rotation.x = Math.PI / 2;
      beak.position.z = 0.45;
      g.add(body, wingL, wingR, beak);
      g.position.set(x, y, z);
      this.group.add(g);
      this.entities.push({ type: 'crow', mesh: g, wingL, wingR, radius: 0.95, speed: 23.5 });
    }
  }

  syncUI() {
    if (this.timerEl) this.timerEl.textContent = `${Math.max(0, this.timeLeft).toFixed(1)}s`;
    if (this.sutrasEl) this.sutrasEl.textContent = `${this.sutrasCollected}`;
    if (this.meritEl) this.meritEl.textContent = `+${this.sessionMerit}`;
    if (this.comboEl) this.comboEl.textContent = `x${this.combo}`;
  }

  getCameraGoal() {
    const shakeX = this.hitShakeTimer > 0 ? (Math.random() - 0.5) * 0.45 : 0;
    const shakeY = this.hitShakeTimer > 0 ? (Math.random() - 0.5) * 0.35 : 0;
    return {
      pos: new THREE.Vector3(this.flightPos.x * 0.65 + shakeX, this.flightPos.y + 1.85 + shakeY, this.flightPos.z + 6.8),
      target: new THREE.Vector3(this.flightPos.x * 0.8, this.flightPos.y + 0.6, this.flightPos.z - 8.0)
    };
  }

  update(dt, keys) {
    if (!this.active) return;

    this.timeLeft -= dt;
    if (this.hitShakeTimer > 0) this.hitShakeTimer = Math.max(0, this.hitShakeTimer - dt);

    // Điều khiển bàn phím WASD / Mũi tên (ưu tiên nếu đang nhấn phím)
    let kx = 0;
    let ky = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) kx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) kx += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) ky += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) ky -= 1;

    if (kx !== 0 || ky !== 0) {
      this.mouseActive = false;
      this.targetX = Math.max(-6.2, Math.min(6.2, this.targetX + kx * 8.5 * dt));
      this.targetY = Math.max(18.2, Math.min(24.0, this.targetY + ky * 6.5 * dt));
    }

    const prevX = this.flightPos.x;
    this.flightPos.x += (this.targetX - this.flightPos.x) * Math.min(1, dt * 7.5);
    this.flightPos.y += (this.targetY - this.flightPos.y) * Math.min(1, dt * 7.5);

    const bank = -(this.flightPos.x - prevX) * 2.4;
    this.monk.group.position.copy(this.flightPos);
    this.monk.group.rotation.z = Math.max(-0.35, Math.min(0.35, bank));
    this.nimbusGroup.position.copy(this.flightPos);
    this.nimbusGroup.rotation.z = this.monk.group.rotation.z * 0.8;

    // Sinh vật phẩm & chướng ngại vật liên tục
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 0.46;
      this.spawnAerialEntity();
    }

    const now = performance.now() * 0.012;
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const e = this.entities[i];
      e.mesh.position.z += e.speed * dt;
      if (e.type === 'sutra' || e.type === 'offering') {
        e.mesh.rotation.y += dt * 2.4;
      } else if (e.type === 'crow') {
        const flap = Math.sin(now + i) * 0.65;
        e.wingL.rotation.z = flap;
        e.wingR.rotation.z = -flap;
      }

      const dist = e.mesh.position.distanceTo(
        new THREE.Vector3(this.flightPos.x, this.flightPos.y + 0.8, this.flightPos.z)
      );
      if (dist < e.radius + 0.62) {
        this.group.remove(e.mesh);
        this.entities.splice(i, 1);

        if (e.type === 'sutra' || e.type === 'offering') {
          this.sutrasCollected += 1;
          this.combo += 1;
          const base = e.type === 'sutra' ? 28 : 18;
          const gain = Math.round((base + Math.min(20, this.combo * 2)) * this.gameState.getTotalMultiplier());
          this.sessionMerit += gain;
          this.gameState.addReward(gain, 6, 'Cưỡi mây thỉnh kinh');
          this.audio.playCoinCollect(this.combo);
          this.ui.spawnWorldPopup(
            this.flightPos.clone().add(new THREE.Vector3(0, 1.8, 0)),
            e.type === 'sutra' ? `📜 +${gain} 🪷` : `🥟 +${gain} 🪷`
          );
        } else {
          this.combo = 0;
          this.hitShakeTimer = 0.35;
          this.audio.playEventAlert(false);
          this.ui.spawnWorldPopup(
            this.flightPos.clone().add(new THREE.Vector3(0, 1.8, 0)),
            e.type === 'storm' ? '⛈️ Mây giông! Mất chuỗi' : '🐦‍⬛ Quạ đen! Mất chuỗi'
          );
        }
        continue;
      }

      if (e.mesh.position.z > 9) {
        this.group.remove(e.mesh);
        this.entities.splice(i, 1);
      }
    }

    this.syncUI();

    if (this.timeLeft <= 0) {
      this.stop(true);
    }
  }
}


export class TempleEvents {
  constructor({ scene, audio, gameState, ui }) {
    this.scene = scene;
    this.audio = audio;
    this.gameState = gameState;
    this.ui = ui;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.activeEvent = null; // null | 'coins' | 'temptations'
    this.eventTimer = 0;
    this.nextEventCountdown = 46 + Math.random() * 14; // 45–60 giây
    this.collectedCount = 0;
    this.totalTargets = 0;
    this.banishedCount = 0;

    this.coins = [];
    this.temptations = [];
    this.bursts = [];

    this.bannerEl = document.getElementById('event-banner');
    this.bannerIconEl = document.getElementById('event-banner-icon');
    this.bannerTitleEl = document.getElementById('event-banner-title');
    this.bannerDescEl = document.getElementById('event-banner-desc');
    this.bannerTimerEl = document.getElementById('event-banner-timer');
  }

  isEventActive() {
    return this.activeEvent !== null;
  }

  isTemptationActive() {
    return this.activeEvent === 'temptations';
  }

  triggerRandomEvent(forcedType = null) {
    if (this.activeEvent) return;
    const type = forcedType || (Math.random() < 0.5 ? 'coins' : 'temptations');
    if (type === 'coins') {
      this.startLotusCoinsEvent();
    } else {
      this.startTemptationsEvent();
    }
  }

  startLotusCoinsEvent() {
    this.clearObjects();
    this.activeEvent = 'coins';
    this.eventTimer = 12.0;
    this.collectedCount = 0;
    this.totalTargets = 10;

    const coinGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.08, 22);
    coinGeo.rotateX(Math.PI / 2);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffcf40,
      emissive: 0xd98a00,
      emissiveIntensity: 0.45,
      metalness: 0.78,
      roughness: 0.22
    });
    const haloGeo = new THREE.RingGeometry(0.36, 0.48, 24);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xffe985,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });

    const spawnPoints = [
      [-3.5, 4.2], [3.5, 4.2], [-2.0, 7.6], [2.0, 7.6],
      [-4.2, 6.8], [4.2, 6.8], [0.0, 3.2], [-2.8, 0.6],
      [2.8, 0.6], [0.0, 9.2]
    ];

    spawnPoints.forEach(([cx, cz], idx) => {
      const wrap = new THREE.Group();
      wrap.position.set(cx, 0.72, cz);

      const coin = new THREE.Mesh(coinGeo, coinMat);
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = -0.64;

      wrap.add(coin, halo);
      this.group.add(wrap);
      this.coins.push({
        group: wrap,
        coin,
        phase: idx * 0.7,
        collected: false
      });
    });

    this.audio.playEventAlert(true);
    this.updateBannerUI();
    if (this.bannerEl) {
      this.bannerEl.className = 'event-banner glass-panel event-good';
      this.bannerEl.classList.remove('hidden');
    }
    this.ui.setTickerAnnouncement('🪙 Cơ Duyên: Khách Thập Phương đang cúng dường đồng tiền hoa sen vàng khắp sân chùa!');
  }

  startTemptationsEvent() {
    this.clearObjects();
    this.activeEvent = 'temptations';
    this.eventTimer = 14.0;
    this.banishedCount = 0;
    this.totalTargets = TEMPTATION_LABELS.length;

    TEMPTATION_LABELS.forEach((label, idx) => {
      const tex = createTemptationBubbleTexture(label);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false
      });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(2.55, 0.74, 1);

      const angle = (idx / TEMPTATION_LABELS.length) * Math.PI * 2;
      const dist = 5.4 + (idx % 2) * 1.4;
      sprite.position.set(Math.cos(angle) * dist, 2.25 + (idx % 3) * 0.35, 3.8 + Math.sin(angle) * dist);
      this.group.add(sprite);

      this.temptations.push({
        sprite,
        label,
        orbitAngle: angle,
        dist,
        speed: 0.45 + (idx % 3) * 0.14,
        bobPhase: idx * 1.3,
        banished: false
      });
    });

    this.audio.playEventAlert(false);
    this.updateBannerUI();
    if (this.bannerEl) {
      this.bannerEl.className = 'event-banner glass-panel event-temptation';
      this.bannerEl.classList.remove('hidden');
    }
    this.ui.setTickerAnnouncement('🧋 Kiếp Nạn: Cám Dỗ Trần Gian đang bủa vây! Bấm SPACE để Tịnh Tâm xua tan nhận x2 Công Đức!');
  }

  // Nhấn SPACE khi Kiếp Nạn "Cám Dỗ Trần Gian" đang diễn ra để phát sóng Tịnh Tâm xua tan!
  handlePurifyAction(playerPos, monk) {
    if (this.activeEvent !== 'temptations') return false;

    this.audio.playPurifyWave();
    monk.triggerPurifyWave();

    // Xua tan bong bóng gần nhất (hoặc tối đa 2 bong bóng trong tầm 6.5m mỗi lần Tịnh Tâm)
    const activeOnes = this.temptations
      .filter((t) => !t.banished)
      .sort(
        (a, b) =>
          a.sprite.position.distanceTo(playerPos) - b.sprite.position.distanceTo(playerPos)
      );

    let clearedNow = 0;
    for (const item of activeOnes) {
      const d = item.sprite.position.distanceTo(playerPos);
      if (clearedNow === 0 || d < 5.5) {
        item.banished = true;
        this.banishedCount += 1;
        clearedNow += 1;

        const gain = Math.round(20 * this.gameState.getTotalMultiplier());
        this.spawnGoldenBurst(item.sprite.position, 14);
        this.ui.spawnWorldPopup(item.sprite.position, `✨ Tịnh Tâm! +${gain} 🪷`);
        this.group.remove(item.sprite);
        if (item.sprite.material.map) item.sprite.material.map.dispose();
        item.sprite.material.dispose();

        this.gameState.addReward(gain, 10, 'Xua tan cám dỗ trần gian');
        this.gameState.recordStat('zenMoments', 1);
        if (clearedNow >= 2) break;
      }
    }

    this.updateBannerUI();

    if (this.banishedCount >= this.totalTargets) {
      this.finishEvent(true);
    }
    return true;
  }

  spawnGoldenBurst(pos, count = 12) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.07, 0),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe066 : 0xff9f1c, transparent: true, opacity: 1 })
      );
      mesh.position.copy(pos);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 2.2;
      this.group.add(mesh);
      this.bursts.push({
        mesh,
        vx: Math.cos(a) * spd,
        vy: 1.5 + Math.random() * 2.0,
        vz: Math.sin(a) * spd,
        age: 0,
        life: 0.65
      });
    }
  }

  finishEvent(completedFully = false) {
    const prevType = this.activeEvent;
    this.activeEvent = null;
    this.clearObjects();
    if (this.bannerEl) this.bannerEl.classList.add('hidden');
    this.nextEventCountdown = 45 + Math.random() * 15; // 45–60 giây tiếp theo

    if (prevType === 'coins') {
      if (completedFully) {
        this.audio.playSuccessArpeggio();
        const bonus = Math.round(60 * this.gameState.getTotalMultiplier());
        this.gameState.addReward(bonus, 30, 'Thu trọn lộc cúng dường');
        this.ui.showToast(`🪙 Tuyệt vời! Bạn đã nhặt đủ ${this.totalTargets} đồng tiền hoa sen! (+${bonus} Công Đức thưởng)`);
      } else {
        this.ui.showToast(`🪙 Khách thập phương đã hồi hướng! Bạn nhặt được ${this.collectedCount}/${this.totalTargets} đồng hoa sen.`);
      }
    } else if (prevType === 'temptations') {
      if (completedFully) {
        this.audio.playSuccessArpeggio();
        this.gameState.addTempBuff({
          id: 'tinh_tam_x2',
          label: 'Tịnh Tâm Xua Cám Dỗ (x2 Công Đức)',
          icon: '✨',
          duration: 25,
          meritMult: 2,
          goldenAura: true
        });
        this.ui.showToast('✨ Vượt qua Kiếp Nạn! Kích hoạt Buff TỊNH TÂM x2 Công Đức trong 25 giây!');
      } else {
        this.ui.showToast('☁️ Cơn cám dỗ trần gian đã trôi qua, hãy giữ vững tâm an nhé!');
      }
    }
  }

  clearObjects() {
    this.coins.forEach((c) => this.group.remove(c.group));
    this.coins = [];
    this.temptations.forEach((t) => {
      this.group.remove(t.sprite);
      if (t.sprite.material.map) t.sprite.material.map.dispose();
      t.sprite.material.dispose();
    });
    this.temptations = [];
  }

  updateBannerUI() {
    if (!this.bannerEl || !this.activeEvent) return;
    if (this.activeEvent === 'coins') {
      this.bannerIconEl.textContent = '🪙';
      this.bannerTitleEl.textContent = 'Cơ Duyên: Khách Thập Phương Cúng Dường!';
      this.bannerDescEl.textContent = `Chạy quanh sân nhặt đồng tiền hoa sen vàng (${this.collectedCount}/${this.totalTargets})`;
    } else if (this.activeEvent === 'temptations') {
      this.bannerIconEl.textContent = '🧋';
      this.bannerTitleEl.textContent = 'Kiếp Nạn: Cám Dỗ Trần Gian!';
      this.bannerDescEl.textContent = `Nhấn SPACE để Tịnh Tâm xua tan cám dỗ (${this.banishedCount}/${this.totalTargets}) → Nhận x2 Công Đức!`;
    }
    this.bannerTimerEl.textContent = `${Math.max(0, this.eventTimer).toFixed(1)}s`;
  }

  update(dt, playerPos, canTriggerNewEvent = true) {
    // Cập nhật hạt nổ lấp lánh
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      const p = b.age / b.life;
      if (p >= 1) {
        this.group.remove(b.mesh);
        b.mesh.geometry.dispose();
        b.mesh.material.dispose();
        this.bursts.splice(i, 1);
      } else {
        b.vy -= dt * 4.2;
        b.mesh.position.x += b.vx * dt;
        b.mesh.position.y += b.vy * dt;
        b.mesh.position.z += b.vz * dt;
        b.mesh.material.opacity = 1 - p;
      }
    }

    if (!this.activeEvent) {
      if (canTriggerNewEvent) {
        this.nextEventCountdown -= dt;
        if (this.nextEventCountdown <= 0) {
          this.triggerRandomEvent();
        }
      }
      return;
    }

    this.eventTimer -= dt;
    this.updateBannerUI();

    if (this.activeEvent === 'coins') {
      for (const c of this.coins) {
        if (c.collected) continue;
        c.phase += dt * 3.2;
        c.coin.rotation.y += dt * 3.8;
        c.coin.position.y = Math.sin(c.phase) * 0.16;

        const d = Math.hypot(playerPos.x - c.group.position.x, playerPos.z - c.group.position.z);
        if (d < 1.35) {
          c.collected = true;
          this.collectedCount += 1;
          this.group.remove(c.group);

          this.audio.playCoinCollect(this.collectedCount);
          const gain = Math.round(25 * this.gameState.getTotalMultiplier());
          this.gameState.addReward(gain, 8, 'Nhặt đồng tiền hoa sen');
          this.spawnGoldenBurst(c.group.position, 10);
          this.ui.spawnWorldPopup(
            new THREE.Vector3(c.group.position.x, 1.35, c.group.position.z),
            `+${gain} Công Đức 🪙`
          );

          if (this.collectedCount >= this.totalTargets) {
            this.finishEvent(true);
            return;
          }
        }
      }
    } else if (this.activeEvent === 'temptations') {
      for (const t of this.temptations) {
        if (t.banished) continue;
        t.bobPhase += dt * 2.6;
        t.orbitAngle += dt * t.speed;
        // Bong bóng cám dỗ trôi xoắn ốc tiến dần lại gần chú tiểu
        t.dist = Math.max(1.5, t.dist - dt * 0.42);
        const tx = playerPos.x + Math.cos(t.orbitAngle) * t.dist;
        const tz = playerPos.z + Math.sin(t.orbitAngle) * t.dist;
        const ty = playerPos.y + 1.85 + Math.sin(t.bobPhase) * 0.25;
        t.sprite.position.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * 3.5));
      }
    }

    if (this.eventTimer <= 0) {
      this.finishEvent(false);
    }
  }
}


export class FortuneGame {
  constructor({ audio, gameState, ui, onSyncVisuals }) {
    this.audio = audio;
    this.gameState = gameState;
    this.ui = ui;
    this.onSyncVisuals = onSyncVisuals;
    this.isShaking = false;

    this.modalEl = document.getElementById('fortune-modal');
    this.closeBtn = document.getElementById('btn-close-fortune');
    this.shakeBtn = document.getElementById('btn-shake-fortune');
    this.tubeVisualEl = document.getElementById('fortune-tube-visual');
    this.balanceEl = document.getElementById('fortune-merit-balance');
    this.resultCardEl = document.getElementById('fortune-result-card');
    this.tierEl = document.getElementById('fortune-tier-badge');
    this.numberEl = document.getElementById('fortune-number-label');
    this.titleEl = document.getElementById('fortune-card-title');
    this.poemEl = document.getElementById('fortune-card-poem');
    this.buffEl = document.getElementById('fortune-card-buff');

    if (this.closeBtn) this.closeBtn.addEventListener('click', () => this.close());
    if (this.modalEl) {
      this.modalEl.addEventListener('click', (e) => {
        if (e.target === this.modalEl) this.close();
      });
    }
    if (this.shakeBtn) {
      this.shakeBtn.addEventListener('click', () => this.shakeAndDraw());
    }
  }

  open() {
    this.syncBalance();
    this.modalEl.classList.remove('hidden');
  }

  close() {
    if (this.isShaking) return;
    this.modalEl.classList.add('hidden');
  }

  isOpen() {
    return this.modalEl && !this.modalEl.classList.contains('hidden');
  }

  syncBalance() {
    if (this.balanceEl) {
      this.balanceEl.textContent = `🪷 ${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    }
    if (this.shakeBtn) {
      this.shakeBtn.disabled = this.isShaking || this.gameState.merit < FORTUNE_COST;
    }
  }

  shakeAndDraw() {
    if (this.isShaking) return;
    if (!this.gameState.spendMerit(FORTUNE_COST)) {
      this.ui.showToast(`Cần ${FORTUNE_COST} Công Đức để Lắc Quẻ Tâm Linh!`);
      return;
    }

    this.isShaking = true;
    this.syncBalance();
    this.resultCardEl.classList.add('hidden');
    this.tubeVisualEl.classList.add('shaking');
    this.audio.playFortuneShake();

    setTimeout(() => {
      this.tubeVisualEl.classList.remove('shaking');
      const card = FORTUNE_CARDS[Math.floor(Math.random() * FORTUNE_CARDS.length)];
      card.apply(this.gameState);
      this.gameState.recordStat('fortunesDrawn', 1);
      if (this.onSyncVisuals) this.onSyncVisuals();

      this.tierEl.textContent = card.tier;
      this.tierEl.className = `fortune-tier-badge ${card.tierClass}`;
      this.numberEl.textContent = card.number;
      this.titleEl.textContent = card.title;
      this.poemEl.textContent = card.poem;
      this.buffEl.textContent = card.buffLabel;
      this.resultCardEl.classList.remove('hidden');

      this.audio.playFortuneReveal(card.tier === 'THƯỢNG THƯỢNG');
      this.ui.setTickerAnnouncement(`🎋 ${this.gameState.playerName} vừa lắc được ${card.tier}: "${card.title}"!`);
      this.isShaking = false;
      this.syncBalance();
    }, 950);
  }
}
