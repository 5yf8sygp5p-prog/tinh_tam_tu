// src/ui/hudController.js
// HUD bindings, modals (Leaderboard, Shop, Fortune, Achievements, Photo Check-in Mode), and popups.

import {
  SHOP_ITEMS,
  COLLECTION_SETS,
  FARM_UPGRADES,
  MARKET_ITEMS,
  VEG_RECIPES,
  OFFERING_PACKAGES,
  CALLIGRAPHY_SETS,
  TICKER_MESSAGES,
  ECON_QUIZ_QUESTIONS,
  SPIRITUAL_STOCKS,
  CAFE_DRINKS,
  HERB_SEEDS,
  STORY_CHAPTERS
} from '../config/gameData.js';

export class PhotoMode {
  constructor({ renderer, composer, scene, camera, monk, world, gameState, audio, ui, onToggle }) {
    this.renderer = renderer;
    this.composer = composer || null;
    this.scene = scene;
    this.camera = camera;
    this.monk = monk;
    this.world = world;
    this.gameState = gameState;
    this.audio = audio;
    this.ui = ui;
    this.onToggle = onToggle;

    this.active = false;
    this.prevMonkState = 'idle';
    this.prevBroomState = false;
    this.lastCaptureDataUrl = null;

    this.hudRoot = document.getElementById('hud-root');
    this.photoOverlayEl = document.getElementById('photo-mode-overlay');
    this.captureBtn = document.getElementById('btn-photo-capture');
    this.exitBtn = document.getElementById('btn-photo-exit');
    this.poseBtns = document.querySelectorAll('.photo-pose-btn');
    this.timeBtns = document.querySelectorAll('.photo-time-btn');

    this.previewModalEl = document.getElementById('photo-preview-modal');
    this.previewImgEl = document.getElementById('photo-preview-img');
    this.downloadBtn = document.getElementById('btn-photo-download');
    this.closePreviewBtn = document.getElementById('btn-close-photo-preview');

    this.bindEvents();
  }

  bindEvents() {
    if (this.captureBtn) {
      this.captureBtn.addEventListener('click', () => this.captureStampedScreenshot());
    }
    if (this.exitBtn) {
      this.exitBtn.addEventListener('click', () => this.exit());
    }
    if (this.closePreviewBtn) {
      this.closePreviewBtn.addEventListener('click', () => this.previewModalEl.classList.add('hidden'));
    }
    if (this.previewModalEl) {
      this.previewModalEl.addEventListener('click', (e) => {
        if (e.target === this.previewModalEl) this.previewModalEl.classList.add('hidden');
      });
    }
    if (this.downloadBtn) {
      this.downloadBtn.addEventListener('click', () => this.triggerDownload());
    }

    this.poseBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const pose = btn.dataset.pose;
        this.applyPose(pose);
        this.poseBtns.forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    this.timeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.time;
        this.world.setTimeMode(mode);
        if (this.audio && this.audio.setRainAmbience) {
          this.audio.setRainAmbience(mode === 'rain');
        }
        this.timeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        if (this.ui && this.ui.syncTimeButton) this.ui.syncTimeButton(mode);
      });
    });
  }

  enter() {
    if (this.active) return;
    this.active = true;
    this.prevMonkState = this.monk.state;
    this.prevBroomState = this.monk.hasBroomEquipped;

    this.hudRoot.classList.add('hidden');
    this.photoOverlayEl.classList.remove('hidden');

    // Đồng bộ nút thời gian hiện tại
    this.timeBtns.forEach((b) => b.classList.toggle('active', b.dataset.time === this.world.timeMode));

    if (this.onToggle) this.onToggle(true);
  }

  exit() {
    if (!this.active) return;
    this.active = false;
    this.photoOverlayEl.classList.add('hidden');
    this.previewModalEl.classList.add('hidden');
    this.hudRoot.classList.remove('hidden');

    this.monk.setState(this.prevMonkState === 'walk' ? 'idle' : this.prevMonkState);
    this.monk.setBroomEquipped(this.prevBroomState);

    if (this.onToggle) this.onToggle(false);
  }

  applyPose(pose) {
    if (pose === 'idle') {
      this.monk.setBroomEquipped(false);
      this.monk.setState('idle');
    } else if (pose === 'meditate') {
      this.monk.setBroomEquipped(false);
      this.monk.setState('meditate');
    } else if (pose === 'broom') {
      this.monk.setState('idle');
      this.monk.setBroomEquipped(true);
    } else if (pose === 'bow') {
      this.monk.setBroomEquipped(false);
      this.monk.setState('bell');
      this.monk.triggerChantStrike();
    }
  }

  drawTraditionalRedSeal(ctx, cx, cy, size) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.045);

    const half = size / 2;
    // Khung ấn triện đỏ son cổ kính hơi bo góc
    ctx.fillStyle = 'rgba(182, 34, 28, 0.92)';
    ctx.strokeStyle = '#9e1b16';
    ctx.lineWidth = Math.max(4, size * 0.045);

    ctx.beginPath();
    const r = size * 0.1;
    ctx.moveTo(-half + r, -half);
    ctx.lineTo(half - r, -half);
    ctx.quadraticCurveTo(half, -half, half, -half + r);
    ctx.lineTo(half, half - r);
    ctx.quadraticCurveTo(half, half, half - r, half);
    ctx.lineTo(-half + r, half);
    ctx.quadraticCurveTo(-half, half, -half, half - r);
    ctx.lineTo(-half, -half + r);
    ctx.quadraticCurveTo(-half, -half, -half + r, -half);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Viền trắng khắc âm trong ấn triện
    const inset = size * 0.095;
    ctx.strokeStyle = 'rgba(255, 242, 224, 0.92)';
    ctx.lineWidth = Math.max(2, size * 0.024);
    ctx.strokeRect(-half + inset, -half + inset, size - inset * 2, size - inset * 2);

    // Chữ triện truyền thống: TỊNH / TÂM TỰ + hoa sen nhỏ
    ctx.fillStyle = '#fff5e4';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(size * 0.21)}px "Noto Serif", Georgia, serif`;
    ctx.fillText('TỊNH', 0, -size * 0.21);
    ctx.fillText('TÂM', 0, size * 0.03);
    ctx.fillText('TỰ', 0, size * 0.26);

    ctx.restore();
  }

  captureStampedScreenshot() {
    this.audio.playCameraShutter();

    // Render ngay một khung hình 3D (kèm UnrealBloom) sắc nét nhất trước khi chụp
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    const glCanvas = this.renderer.domElement;
    const w = glCanvas.width;
    const h = glCanvas.height;

    const outCanvas = document.createElement('canvas');
    outCanvas.width = w;
    outCanvas.height = h;
    const ctx = outCanvas.getContext('2d');

    // 1. Vẽ khung hình 3D gốc
    ctx.drawImage(glCanvas, 0, 0, w, h);

    // 2. Viền ảnh thanh lịch nhẹ nhàng
    const pad = Math.round(Math.min(w, h) * 0.028);
    ctx.strokeStyle = 'rgba(255, 244, 218, 0.55)';
    ctx.lineWidth = Math.max(2, Math.round(pad * 0.14));
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    // 3. Thẻ thông tin Check-in góc dưới bên trái (Pháp Danh, Pháp Vị, Công Đức)
    const rankInfo = this.gameState.getCurrentRankInfo();
    const totalMeritStr = Math.floor(this.gameState.totalMerit).toLocaleString('vi-VN');
    const cardW = Math.min(w * 0.54, Math.max(330, w * 0.34));
    const cardH = Math.max(102, h * 0.135);
    const cardX = pad * 1.65;
    const cardY = h - cardH - pad * 1.65;

    ctx.fillStyle = 'rgba(42, 23, 14, 0.74)';
    ctx.strokeStyle = 'rgba(245, 206, 122, 0.72)';
    ctx.lineWidth = Math.max(2, w * 0.002);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(cardX, cardY, cardW, cardH, 16);
    } else {
      ctx.rect(cardX, cardY, cardW, cardH);
    }
    ctx.fill();
    ctx.stroke();

    const fsTitle = Math.max(18, Math.round(cardH * 0.25));
    const fsSub = Math.max(13, Math.round(cardH * 0.175));
    ctx.fillStyle = '#fff5dc';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `700 ${fsTitle}px "Noto Serif", Georgia, serif`;
    ctx.fillText(`🪷 ${this.gameState.playerName}`, cardX + 20, cardY + cardH * 0.16);

    const xaLoiBadge = this.gameState.xaLoiCount > 0 ? `  •  💎 Xá Lợi ${this.gameState.xaLoiCount}` : '';
    ctx.fillStyle = '#ffd984';
    ctx.font = `700 ${fsSub}px "Be Vietnam Pro", system-ui, sans-serif`;
    ctx.fillText(
      `Pháp vị: ${rankInfo.title}  •  Công Đức: ${totalMeritStr} 🪷${xaLoiBadge}`,
      cardX + 20,
      cardY + cardH * 0.52
    );

    ctx.fillStyle = 'rgba(255, 238, 206, 0.8)';
    ctx.font = `500 ${Math.max(11, Math.round(fsSub * 0.85))}px "Be Vietnam Pro", system-ui, sans-serif`;
    const dateStr = new Date().toLocaleDateString('vi-VN');
    ctx.fillText(`Check-in Chùa Tịnh Tâm Tự  •  ${dateStr}`, cardX + 20, cardY + cardH * 0.76);

    // 4. Ấn Triện Đỏ Truyền Thống "Tịnh Tâm Tự" góc dưới bên phải
    const sealSize = Math.max(88, Math.min(148, Math.round(Math.min(w, h) * 0.15)));
    this.drawTraditionalRedSeal(
      ctx,
      w - pad * 1.8 - sealSize * 0.52,
      h - pad * 1.8 - sealSize * 0.52,
      sealSize
    );

    this.lastCaptureDataUrl = outCanvas.toDataURL('image/png');
    this.gameState.recordStat('photosTaken', 1);
    if (this.previewImgEl) this.previewImgEl.src = this.lastCaptureDataUrl;
    if (this.previewModalEl) this.previewModalEl.classList.remove('hidden');

    // Tự động tải ảnh xuống luôn cho mượt
    this.triggerDownload();
  }

  triggerDownload() {
    if (!this.lastCaptureDataUrl) return;
    const a = document.createElement('a');
    a.href = this.lastCaptureDataUrl;
    const safeName = (this.gameState.playerName || 'tinh-tam-tu')
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-');
    a.download = `checkin-tinh-tam-tu-${safeName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
}


export class UIManager {
  constructor({
    gameState,
    audio,
    camera,
    cloudSync,
    onToggleBroom,
    onSpawnLeaves,
    onNewDay,
    onTriggerInteract,
    onQuickChant,
    onUnlockApplied,
    onNameChanged,
    onCycleTime,
    onEnterPhotoMode,
    onStartBoss,
    onTogglePOV,
    onStartCloudFlight,
    onToggleSandbox,
    onSwitchZone,
    onVisitFriend,
    onLeaveFriend,
    onVisitAction,
    onStartDeadlineBurst,
    onConfirmLanternWish
  }) {
    this.gameState = gameState;
    this.audio = audio;
    this.camera = camera;
    this.cloudSync = cloudSync || null;
    this.onToggleBroom = onToggleBroom;
    this.onSpawnLeaves = onSpawnLeaves;
    this.onNewDay = onNewDay;
    this.onTriggerInteract = onTriggerInteract;
    this.onQuickChant = onQuickChant;
    this.onUnlockApplied = onUnlockApplied;
    this.onNameChanged = onNameChanged;
    this.onCycleTime = onCycleTime;
    this.onEnterPhotoMode = onEnterPhotoMode;
    this.onStartBoss = onStartBoss;
    this.onTogglePOV = onTogglePOV;
    this.onStartCloudFlight = onStartCloudFlight;
    this.onToggleSandbox = onToggleSandbox;
    this.onSwitchZone = onSwitchZone;
    this.onVisitFriend = onVisitFriend;
    this.onLeaveFriend = onLeaveFriend;
    this.onVisitAction = onVisitAction;
    this.onStartDeadlineBurst = onStartDeadlineBurst;
    this.onConfirmLanternWish = onConfirmLanternWish;

    this.toastTimeout = null;
    this.verseTimeout = null;
    this.questsCollapsed = false;
    this.activeBoardTab = 'board';
    this.activeShopTab = 'companion';
    this.tickerIdx = 0;

    // State for new expansion modals
    this.quizIndex = Math.floor(Math.random() * ECON_QUIZ_QUESTIONS.length);
    this.quizAnswered = false;
    this.quizStreak = 0;
    this.selectedSeedId = HERB_SEEDS[0] ? HERB_SEEDS[0].id : null;
    this.gardenPrevStates = ['', '', '', ''];
    this._uiCache = new Map();

    this.cacheElements();
    this.bindEvents();
    this.initChallengerPreview();
    this.renderAll();

    // Đổi thông báo thanh Ticker tự nhiên mỗi 9 giây
    setInterval(() => {
      this.tickerIdx = (this.tickerIdx + 1) % TICKER_MESSAGES.length;
      if (this.tickerTextEl) {
        this.tickerTextEl.textContent = TICKER_MESSAGES[this.tickerIdx];
      }
    }, 9000);

    this.gameState.subscribe((_, event) => {
      if (event && event.type === 'tick') {
        this.renderLiveTimers();
        return;
      }
      if (event && event.type === 'stock_tick') {
        this.updateStockPricesInPlace();
        return;
      }
      if (event && event.type === 'passive_update') {
        this.renderPassiveNumbers();
        return;
      }
      const skipModalRebuild = Boolean(
        event &&
          (event.type === 'reward' ||
            event.type === 'quest_progress' ||
            event.type === 'quiz_answer' ||
            event.type === 'leaderboard_online_sync')
      );
      this.renderAll(skipModalRebuild);
      this.handleStateEvent(event);
    });
  }

  cacheElements() {
    this.splashEl = document.getElementById('splash-screen');
    this.enterBtn = document.getElementById('btn-enter-temple');
    this.nameInputEl = document.getElementById('input-player-name');
    this.friendChallengeBannerEl = document.getElementById('friend-challenge-banner');
    this.hudRoot = document.getElementById('hud-root');

    this.tickerTextEl = document.getElementById('temple-ticker-text');
    this.tickerFarmBtn = document.getElementById('btn-ticker-farm');

    this.hudPlayerNameEl = document.getElementById('hud-player-name');
    this.rankTitleEl = document.getElementById('zen-rank-title');
    this.hudRankPosEl = document.getElementById('hud-rank-pos');
    this.hudXaLoiBadgeEl = document.getElementById('hud-xaloi-badge');
    this.xpFillEl = document.getElementById('zen-xp-fill');
    this.xpTextEl = document.getElementById('zen-xp-text');
    this.hudMpsEl = document.getElementById('hud-mps');
    this.hudTeaCountEl = document.getElementById('hud-tea-count');
    this.hudHerbCountEl = document.getElementById('hud-herb-count');
    this.meritEl = document.getElementById('merit-points');

    // Zone Switcher, Friend Visit, Market, Lantern Wish & Deadline Stress Burst
    this.zoneBtns = document.querySelectorAll('.zone-pill[data-zone]');
    this.openVisitBtn = document.getElementById('btn-open-visit');
    this.visitBannerEl = document.getElementById('visit-banner');
    this.visitBannerTitleEl = document.getElementById('visit-banner-title');
    this.visitBannerMetaEl = document.getElementById('visit-banner-meta');
    this.visitIncenseBtn = document.getElementById('btn-visit-incense');
    this.visitSweepBtn = document.getElementById('btn-visit-sweep');
    this.visitLeaveBtn = document.getElementById('btn-visit-leave');

    this.deadlineBannerEl = document.getElementById('deadline-banner');
    this.deadlineTimeEl = document.getElementById('deadline-time-left');
    this.deadlineHitsEl = document.getElementById('deadline-hits');
    this.deadlineMeritEl = document.getElementById('deadline-merit');
    this.startDeadlineBtn = document.getElementById('btn-start-deadline');

    this.marketModalEl = document.getElementById('market-modal');
    this.closeMarketBtn = document.getElementById('btn-close-market');
    this.marketTabShopBtn = document.getElementById('market-tab-shop');
    this.marketTabCookBtn = document.getElementById('market-tab-cook');
    this.marketPanelShopEl = document.getElementById('market-panel-shop');
    this.marketPanelCookEl = document.getElementById('market-panel-cook');
    this.marketMeritEl = document.getElementById('market-merit-balance');
    this.marketHerbEl = document.getElementById('market-herb-balance');
    this.marketGridEl = document.getElementById('market-items-grid');

    // Chợ Chay Cooking Mini-game DOM
    this.cookRecipeGridEl = document.getElementById('cook-recipe-grid');
    this.cookStageBoxEl = document.getElementById('cook-stage-box');
    this.cookDishEmojiEl = document.getElementById('cook-dish-emoji');
    this.cookDishNameEl = document.getElementById('cook-dish-name');
    this.cookPhaseHintEl = document.getElementById('cook-phase-hint');
    this.cookCancelBtn = document.getElementById('btn-cook-cancel');
    this.cookPotIngredientsEl = document.getElementById('cook-pot-ingredients');
    this.cookFlameWrapEl = document.getElementById('cook-flame-wrap');
    this.cookFlameNeedleEl = document.getElementById('cook-flame-needle');
    this.cookStirStatusEl = document.getElementById('cook-stir-status');
    this.cookActionBtn = document.getElementById('btn-cook-action');
    this.cookResultBoxEl = document.getElementById('cook-result-box');
    this.cookStarsLabelEl = document.getElementById('cook-stars-label');
    this.cookResultDescEl = document.getElementById('cook-result-desc');
    this.cookEatBtn = document.getElementById('btn-cook-eat');
    this.cookOfferBtn = document.getElementById('btn-cook-offer');

    this.activeMarketTab = 'shop';
    this.cookState = null; // { recipe, phase: 'ingredients'|'flame'|'done', ingIndex, stirCount, perfectHits, needlePos, needleDir, rafId, lastTs }

    this.visitModalEl = document.getElementById('visit-modal');
    this.closeVisitBtn = document.getElementById('btn-close-visit');
    this.visitCodeInputEl = document.getElementById('visit-code-input');
    this.visitByCodeBtn = document.getElementById('btn-visit-by-code');
    this.visitFriendsListEl = document.getElementById('visit-friends-list');
    this.visitLogListEl = document.getElementById('visit-log-list');

    this.lanternWishModalEl = document.getElementById('lantern-wish-modal');
    this.closeLanternWishBtn = document.getElementById('btn-close-lantern-wish');
    this.lanternWishInputEl = document.getElementById('lantern-wish-input');
    this.wishChipBtns = document.querySelectorAll('.wish-chip');
    this.confirmLanternWishBtn = document.getElementById('btn-confirm-lantern-wish');
    this.feedKoiOnlyBtn = document.getElementById('btn-feed-koi-only');

    this.openLeaderboardBtn = document.getElementById('btn-open-leaderboard');
    this.cycleTimeBtn = document.getElementById('btn-cycle-time');
    this.timeBtnLabelEl = document.getElementById('time-btn-label');
    this.openOfferingBtn = document.getElementById('btn-open-offering');
    this.offeringModalEl = document.getElementById('offering-modal');
    this.closeOfferingBtn = document.getElementById('btn-close-offering');
    this.offeringMeritEl = document.getElementById('offering-merit-balance');
    this.offeringXpEl = document.getElementById('offering-xp-balance');
    this.offeringGridEl = document.getElementById('offering-packages-grid');

    this.calligraphyModalEl = document.getElementById('calligraphy-modal');
    this.closeCalligraphyBtn = document.getElementById('btn-close-calligraphy');
    this.calligraphyTitleEl = document.getElementById('calligraphy-set-title');
    this.calligraphyCharsEl = document.getElementById('calligraphy-chars-row');
    this.calligraphyMeaningEl = document.getElementById('calligraphy-meaning');
    this.calligraphyStrokeBtn = document.getElementById('btn-calligraphy-stroke');
    this.calligraphyState = null;

    this.photoModeBtn = document.getElementById('btn-photo-mode');
    this.togglePovBtn = document.getElementById('btn-toggle-pov');
    this.povBtnLabelEl = document.getElementById('pov-btn-label');
    this.startCloudBtn = document.getElementById('btn-start-cloud');
    this.toggleSandboxBtn = document.getElementById('btn-toggle-sandbox');
    this.activeBuffsBarEl = document.getElementById('active-buffs-bar');
    this.farmBadgeEl = document.getElementById('farm-badge');
    this.broomBtn = document.getElementById('btn-toggle-broom');
    this.broomLabelEl = document.getElementById('broom-btn-label');
    this.shopBtn = document.getElementById('btn-open-shop');
    this.shopBadgeEl = document.getElementById('shop-badge');
    this.musicBtn = document.getElementById('btn-toggle-music');
    this.musicLabelEl = document.getElementById('music-btn-label');
    this.audioBtn = document.getElementById('btn-toggle-audio');
    this.audioIconEl = document.getElementById('audio-icon');
    this.helpBtn = document.getElementById('btn-help');

    this.challengeBannerEl = document.getElementById('challenge-banner');
    this.challengeTimeEl = document.getElementById('challenge-time-left');
    this.challengeScoreEl = document.getElementById('challenge-current-score');

    this.questCollapseBtn = document.getElementById('btn-collapse-quests');
    this.questListBody = document.getElementById('quest-list-body');
    this.questListEl = document.getElementById('quest-list');
    this.dayLabelEl = document.getElementById('day-counter-label');
    this.spawnLeavesBtn = document.getElementById('btn-spawn-leaves');
    this.newDayBtn = document.getElementById('btn-new-day');

    this.feverLabelEl = document.getElementById('fever-label');
    this.feverStatusEl = document.getElementById('fever-status-val');
    this.feverFillEl = document.getElementById('fever-bar-fill');
    this.quickChantBtn = document.getElementById('btn-quick-chant');
    this.chantGainHintEl = document.getElementById('chant-gain-hint');
    this.startChallengeBtn = document.getElementById('btn-start-challenge');
    this.startBossBtn = document.getElementById('btn-start-boss');
    this.shareChallengeBtn = document.getElementById('btn-share-challenge');

    this.interactPromptEl = document.getElementById('interaction-prompt');
    this.interactKeyEl = document.getElementById('interaction-key');
    this.interactTextEl = document.getElementById('interaction-text');
    this.floatingVerseEl = document.getElementById('floating-verse');
    this.popupLayerEl = document.getElementById('popup-layer');
    this.toastBannerEl = document.getElementById('toast-banner');

    // Leaderboard, Farm & Prestige Modal
    this.leaderboardModalEl = document.getElementById('leaderboard-modal');
    this.closeLeaderboardBtn = document.getElementById('btn-close-leaderboard');
    this.tabBtnBoard = document.getElementById('tab-btn-board');
    this.tabBtnFarm = document.getElementById('tab-btn-farm');
    this.tabBtnPrestige = document.getElementById('tab-btn-prestige');
    this.tabBtnStory = document.getElementById('tab-btn-story');
    this.tabPanelBoard = document.getElementById('tab-panel-board');
    this.tabPanelFarm = document.getElementById('tab-panel-farm');
    this.tabPanelPrestige = document.getElementById('tab-panel-prestige');
    this.tabPanelStory = document.getElementById('tab-panel-story');
    this.storyProgressPillEl = document.getElementById('story-progress-pill');
    this.storyChaptersGridEl = document.getElementById('story-chapters-grid');
    this.copySaveBtn = document.getElementById('btn-copy-save');
    this.downloadSaveBtn = document.getElementById('btn-download-save');
    this.inputFileSaveEl = document.getElementById('input-file-save');
    this.textareaSaveJsonEl = document.getElementById('textarea-save-json');
    this.importSaveBtn = document.getElementById('btn-import-save');
    this.prestigeXaLoiEl = document.getElementById('prestige-xaloi-count');
    this.prestigeMultEl = document.getElementById('prestige-mult-text');
    this.prestigeBossEl = document.getElementById('prestige-boss-count');
    this.prestigeReqNoteEl = document.getElementById('prestige-req-note');
    this.doPrestigeBtn = document.getElementById('btn-do-prestige');

    this.renameInputEl = document.getElementById('rename-player-input');
    this.saveNameBtn = document.getElementById('btn-save-name');
    this.boardTotalMeritEl = document.getElementById('board-total-merit');
    this.boardBest30El = document.getElementById('board-best-30s');
    this.statChantsEl = document.getElementById('stat-chants');
    this.statLeavesEl = document.getElementById('stat-leaves');
    this.statDishesEl = document.getElementById('stat-dishes');
    this.statAuditsEl = document.getElementById('stat-audits');
    this.onlineCountBadgeEl = document.getElementById('online-count-badge');
    this.modalShareBtn = document.getElementById('btn-modal-share');
    this.leaderboardListEl = document.getElementById('leaderboard-list');
    this.farmBalanceEl = document.getElementById('farm-merit-balance');
    this.farmMpsSummaryEl = document.getElementById('farm-mps-summary');
    this.farmUpgradesGridEl = document.getElementById('farm-upgrades-grid');

    // Shop Tabs & Help Modals
    this.shopModalEl = document.getElementById('shop-modal');
    this.closeShopBtn = document.getElementById('btn-close-shop');
    this.shopTabCompanion = document.getElementById('shop-tab-companion');
    this.shopTabAccessory = document.getElementById('shop-tab-accessory');
    this.shopTabTemple = document.getElementById('shop-tab-temple');
    this.shopTabCollection = document.getElementById('shop-tab-collection');
    this.shopBalanceEl = document.getElementById('shop-merit-balance');
    this.shopGridEl = document.getElementById('shop-items-grid');

    this.helpModalEl = document.getElementById('help-modal');
    this.closeHelpBtn = document.getElementById('btn-close-help');

    // Mobile Controls Toggle Button
    this.toggleMobileBtn = document.getElementById('btn-toggle-mobile');
    this.mobileBroomBtn = document.getElementById('btn-mobile-broom');
    this.mobileBroomLabelEl = document.getElementById('mobile-broom-label');

    // Cloud Save & Online Sync Strip inside Leaderboard Modal
    this.cloudSyncCodeEl = document.getElementById('cloud-sync-code');
    this.cloudSaveBtn = document.getElementById('btn-cloud-save');
    this.cloudLoadInputEl = document.getElementById('cloud-load-input');
    this.cloudLoadBtn = document.getElementById('btn-cloud-load');
    this.cloudSyncStatusEl = document.getElementById('cloud-sync-status');

    // 1. Economics Library Quiz Modal
    this.quizModalEl = document.getElementById('quiz-modal');
    this.closeQuizBtn = document.getElementById('btn-close-quiz');
    this.quizScoreCountEl = document.getElementById('quiz-score-count');
    this.quizStreakCountEl = document.getElementById('quiz-streak-count');
    this.quizQuestionTextEl = document.getElementById('quiz-question-text');
    this.quizOptionsGridEl = document.getElementById('quiz-options-grid');
    this.quizExplainBoxEl = document.getElementById('quiz-explain-box');
    this.quizNextBtn = document.getElementById('btn-quiz-next');

    // 2. Spiritual Stock Market Modal
    this.stockModalEl = document.getElementById('stock-modal');
    this.closeStockBtn = document.getElementById('btn-close-stock');
    this.stockMeritEl = document.getElementById('stock-merit-balance');
    this.stockPortfolioEl = document.getElementById('stock-portfolio-value');
    this.stockBoardListEl = document.getElementById('stock-board-list');

    // 3. Deadline Cafe Modal
    this.cafeModalEl = document.getElementById('cafe-modal');
    this.closeCafeBtn = document.getElementById('btn-close-cafe');
    this.cafeMeritEl = document.getElementById('cafe-merit-balance');
    this.cafeOrdersCountEl = document.getElementById('cafe-orders-count');
    this.cafeDrinksGridEl = document.getElementById('cafe-drinks-grid');

    // 4. Herb Garden Modal
    this.gardenModalEl = document.getElementById('garden-modal');
    this.closeGardenBtn = document.getElementById('btn-close-garden');
    this.gardenMeritEl = document.getElementById('garden-merit-balance');
    this.gardenHerbEl = document.getElementById('garden-herb-balance');
    this.gardenSeedPickerEl = document.getElementById('garden-seed-picker');
    this.gardenPlotsGridEl = document.getElementById('garden-plots-grid');
  }

  initChallengerPreview() {
    if (this.nameInputEl && this.gameState.playerName !== 'Tiểu Sa Di') {
      this.nameInputEl.value = this.gameState.playerName;
    }
    if (this.gameState.friendChallenger && this.friendChallengeBannerEl) {
      const f = this.gameState.friendChallenger;
      this.friendChallengeBannerEl.textContent = `⚔️ ${f.name} đang thách đấu bạn với ${f.score.toLocaleString('vi-VN')} Công Đức! Hãy vượt mặt ngay trên Bảng Vàng!`;
      this.friendChallengeBannerEl.classList.remove('hidden');
    }
  }

  bindEvents() {
    this.broomBtn.addEventListener('click', () => this.onToggleBroom && this.onToggleBroom());

    if (this.cycleTimeBtn) {
      this.cycleTimeBtn.addEventListener('click', () => this.onCycleTime && this.onCycleTime());
    }
    if (this.openOfferingBtn) {
      this.openOfferingBtn.addEventListener('click', () => this.openOfferingModal());
    }
    if (this.closeOfferingBtn) {
      this.closeOfferingBtn.addEventListener('click', () => this.offeringModalEl.classList.add('hidden'));
    }
    if (this.offeringModalEl) {
      this.offeringModalEl.addEventListener('click', (e) => {
        if (e.target === this.offeringModalEl) this.offeringModalEl.classList.add('hidden');
      });
    }
    if (this.closeCalligraphyBtn) {
      this.closeCalligraphyBtn.addEventListener('click', () => this.calligraphyModalEl.classList.add('hidden'));
    }
    if (this.calligraphyModalEl) {
      this.calligraphyModalEl.addEventListener('click', (e) => {
        if (e.target === this.calligraphyModalEl) this.calligraphyModalEl.classList.add('hidden');
      });
    }
    if (this.calligraphyStrokeBtn) {
      this.calligraphyStrokeBtn.addEventListener('click', () => this.handleCalligraphyStroke());
    }
    if (this.photoModeBtn) {
      this.photoModeBtn.addEventListener('click', () => this.onEnterPhotoMode && this.onEnterPhotoMode());
    }
    if (this.togglePovBtn) {
      this.togglePovBtn.addEventListener('click', () => this.onTogglePOV && this.onTogglePOV());
    }
    if (this.startCloudBtn) {
      this.startCloudBtn.addEventListener('click', () => this.onStartCloudFlight && this.onStartCloudFlight());
    }
    if (this.toggleSandboxBtn) {
      this.toggleSandboxBtn.addEventListener('click', () => this.onToggleSandbox && this.onToggleSandbox());
    }

    this.openLeaderboardBtn.addEventListener('click', () => this.openLeaderboard('board'));
    this.tickerFarmBtn.addEventListener('click', () => this.openLeaderboard('farm'));
    this.closeLeaderboardBtn.addEventListener('click', () => this.closeLeaderboard());
    this.leaderboardModalEl.addEventListener('click', (e) => {
      if (e.target === this.leaderboardModalEl) this.closeLeaderboard();
    });

    this.tabBtnBoard.addEventListener('click', () => this.switchBoardTab('board'));
    this.tabBtnFarm.addEventListener('click', () => this.switchBoardTab('farm'));
    if (this.tabBtnPrestige) {
      this.tabBtnPrestige.addEventListener('click', () => this.switchBoardTab('prestige'));
    }
    if (this.tabBtnStory) {
      this.tabBtnStory.addEventListener('click', () => this.switchBoardTab('story'));
    }
    if (this.storyChaptersGridEl) {
      this.storyChaptersGridEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-story-id]');
        if (!btn) return;
        const ok = this.gameState.claimStoryChapter(btn.dataset.storyId);
        if (!ok) {
          this.showToast('⚠️ Bạn chưa đủ điều kiện hoặc đã nhận thưởng chương này rồi!');
        }
      });
    }
    if (this.copySaveBtn) {
      this.copySaveBtn.addEventListener('click', () => {
        const json = this.gameState.exportSaveJSON();
        if (this.textareaSaveJsonEl) this.textareaSaveJsonEl.value = json;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(json).then(
            () => this.showToast('📋 Đã copy mã Save JSON vào bộ nhớ tạm!'),
            () => this.showToast('📋 Mã Save đã hiển thị trong ô bên dưới — hãy copy thủ công nhé!')
          );
        } else {
          this.showToast('📋 Mã Save đã hiển thị trong ô bên dưới — hãy copy thủ công nhé!');
        }
      });
    }
    if (this.downloadSaveBtn) {
      this.downloadSaveBtn.addEventListener('click', () => {
        const json = this.gameState.exportSaveJSON();
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tinh-tam-tu-save-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        this.showToast('⬇️ Đã tải file Save (.json) về máy!');
      });
    }
    if (this.importSaveBtn) {
      this.importSaveBtn.addEventListener('click', () => {
        const raw = this.textareaSaveJsonEl ? this.textareaSaveJsonEl.value.trim() : '';
        if (raw) {
          const res = this.gameState.importSaveJSON(raw);
          if (!res.ok) {
            this.showToast(`❌ ${res.message || 'Mã Save không hợp lệ!'}`);
          }
        } else if (this.inputFileSaveEl) {
          this.inputFileSaveEl.click();
        }
      });
    }
    if (this.inputFileSaveEl) {
      this.inputFileSaveEl.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const text = String(reader.result || '');
          if (this.textareaSaveJsonEl) this.textareaSaveJsonEl.value = text;
          const res = this.gameState.importSaveJSON(text);
          if (!res.ok) {
            this.showToast(`❌ ${res.message || 'File Save không hợp lệ!'}`);
          }
        };
        reader.readAsText(file);
        this.inputFileSaveEl.value = '';
      });
    }
    if (this.doPrestigeBtn) {
      this.doPrestigeBtn.addEventListener('click', () => {
        if (this.gameState.performPrestige()) {
          this.audio.playBossPurify();
          this.closeLeaderboard();
        }
      });
    }

    if (this.shopTabCompanion) {
      this.shopTabCompanion.addEventListener('click', () => this.switchShopTab('companion'));
      this.shopTabAccessory.addEventListener('click', () => this.switchShopTab('accessory'));
      this.shopTabTemple.addEventListener('click', () => this.switchShopTab('temple'));
      if (this.shopTabCollection) {
        this.shopTabCollection.addEventListener('click', () => this.switchShopTab('collection'));
      }
    }

    // Event delegation ổn định cho toàn bộ 4 lưới mua/nâng cấp/cúng dường/chợ chay (không bao giờ mất click khi re-render!)
    if (this.shopGridEl) {
      this.shopGridEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-shop-id]');
        if (!btn) return;
        const itemId = btn.dataset.shopId;
        const item = SHOP_ITEMS.find((it) => it.id === itemId);
        if (!item) return;
        if (!this.gameState.isUnlocked(itemId)) {
          const ok = this.gameState.purchaseItem(itemId);
          if (!ok) {
            this.showToast(`⚠️ Cần ${item.cost.toLocaleString('vi-VN')} 🪷 Công Đức để thỉnh "${item.name}"!`);
          }
        } else if (item.category === 'accessory') {
          const eq = this.gameState.toggleAccessoryEquip(itemId);
          this.showToast(eq ? `✨ Đã đeo "${item.name}" lên chú tiểu!` : `🙏 Đã tháo "${item.name}".`);
        } else if (item.category === 'companion') {
          const eq = this.gameState.toggleCompanionEquip(itemId);
          this.showToast(eq ? `🐉 Đã gọi "${item.name}" ra sân chùa!` : `🙏 Đã cho "${item.name}" nghỉ ngơi.`);
        }
      });
    }

    if (this.offeringGridEl) {
      this.offeringGridEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-offer-id]');
        if (!btn) return;
        const pkgId = btn.dataset.offerId;
        const pkg = OFFERING_PACKAGES.find((p) => p.id === pkgId);
        if (!pkg) return;
        const res = this.gameState.makeOffering(pkgId);
        if (!res) {
          this.showToast(`⚠️ Cần ${pkg.cost.toLocaleString('vi-VN')} 🪷 Công Đức để cúng dường "${pkg.name}"!`);
        }
      });
    }

    if (this.farmUpgradesGridEl) {
      this.farmUpgradesGridEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-farm-id]');
        if (!btn) return;
        const upgId = btn.dataset.farmId;
        const def = FARM_UPGRADES.find((u) => u.id === upgId);
        if (!def) return;
        const ok = this.gameState.purchaseFarmUpgrade(upgId);
        if (!ok) {
          const cost = this.gameState.getFarmUpgradeCost(def);
          this.showToast(`⚠️ Cần ${cost.toLocaleString('vi-VN')} 🪷 Công Đức để nâng cấp "${def.name}"!`);
        }
      });
    }

    if (this.marketGridEl) {
      this.marketGridEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-market-id]');
        if (!btn) return;
        const itemId = btn.dataset.marketId;
        const payWithHerbs = btn.dataset.pay === 'herb';
        const item = MARKET_ITEMS.find((it) => it.id === itemId);
        if (!item) return;
        const ok = this.gameState.purchaseMarketItem(itemId, payWithHerbs);
        if (!ok) {
          this.showToast(
            payWithHerbs
              ? `⚠️ Cần ${item.herbCost} 🌿 Thảo Dược Núi để đổi "${item.name}"!`
              : `⚠️ Cần ${item.meritCost.toLocaleString('vi-VN')} 🪷 Công Đức để mua "${item.name}"!`
          );
        }
      });
    }

    if (this.startBossBtn) {
      this.startBossBtn.addEventListener('click', () => this.onStartBoss && this.onStartBoss());
    }

    this.saveNameBtn.addEventListener('click', () => {
      this.gameState.setPlayerName(this.renameInputEl.value);
      this.showToast(`🪷 Đã cập nhật pháp danh: ${this.gameState.playerName}`);
      if (this.onNameChanged) this.onNameChanged(this.gameState.playerName);
    });

    this.quickChantBtn.addEventListener('click', () => {
      if (this.onQuickChant) this.onQuickChant();
    });

    this.startChallengeBtn.addEventListener('click', () => {
      if (this.gameState.challengeActive) return;
      this.audio.playBronzeBell(0.9);
      this.gameState.startChallenge30s();
    });

    const doShare = () => this.copyChallengeLink();
    this.shareChallengeBtn.addEventListener('click', doShare);
    this.modalShareBtn.addEventListener('click', doShare);

    this.shopBtn.addEventListener('click', () => this.openShop());
    this.closeShopBtn.addEventListener('click', () => this.closeShop());
    this.shopModalEl.addEventListener('click', (e) => {
      if (e.target === this.shopModalEl) this.closeShop();
    });

    this.helpBtn.addEventListener('click', () => this.helpModalEl.classList.remove('hidden'));
    this.closeHelpBtn.addEventListener('click', () => this.helpModalEl.classList.add('hidden'));
    this.helpModalEl.addEventListener('click', (e) => {
      if (e.target === this.helpModalEl) this.helpModalEl.classList.add('hidden');
    });

    this.musicBtn.addEventListener('click', () => {
      const on = this.audio.toggleMusic();
      this.musicBtn.classList.toggle('active-tool', on);
      this.musicLabelEl.textContent = on ? '🎵' : '🔕';
      this.showToast(on ? '🎵 Đang phát Nhạc Thiền Tịnh Tâm không lời' : '🔕 Đã tạm dừng nhạc thiền');
    });

    this.audioBtn.addEventListener('click', () => {
      const muted = this.audio.toggleMute();
      this.audioIconEl.textContent = muted ? '🔇' : '🔊';
      this.showToast(muted ? 'Đã tắt toàn bộ âm thanh' : 'Đã bật âm thanh thiền môn 🔊');
    });

    this.questCollapseBtn.addEventListener('click', () => {
      this.questsCollapsed = !this.questsCollapsed;
      this.questListBody.classList.toggle('hidden', this.questsCollapsed);
      this.questCollapseBtn.textContent = this.questsCollapsed ? '+' : '−';
    });

    this.spawnLeavesBtn.addEventListener('click', () => this.onSpawnLeaves && this.onSpawnLeaves());
    this.newDayBtn.addEventListener('click', () => {
      this.gameState.startNewDay();
      this.audio.playSuccessArpeggio();
      if (this.onNewDay) this.onNewDay();
    });

    this.interactPromptEl.addEventListener('click', () => this.onTriggerInteract && this.onTriggerInteract());

    // Multi-Zone Switcher
    this.zoneBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const zone = btn.dataset.zone;
        if (this.onSwitchZone) this.onSwitchZone(zone);
      });
    });

    // Friend Temple Visit
    if (this.openVisitBtn) {
      this.openVisitBtn.addEventListener('click', () => this.openVisitModal());
    }
    if (this.closeVisitBtn) {
      this.closeVisitBtn.addEventListener('click', () => this.visitModalEl.classList.add('hidden'));
    }
    if (this.visitModalEl) {
      this.visitModalEl.addEventListener('click', (e) => {
        if (e.target === this.visitModalEl) this.visitModalEl.classList.add('hidden');
      });
    }
    if (this.visitByCodeBtn) {
      this.visitByCodeBtn.addEventListener('click', () => {
        const raw = this.visitCodeInputEl ? this.visitCodeInputEl.value.trim() : '';
        if (!raw) {
          this.showToast('⚠️ Hãy nhập tên hoặc mã chùa của bạn bè nhé!');
          return;
        }
        const friend = this.gameState.getFriendTempleByCode(raw);
        if (friend && this.onVisitFriend) {
          this.visitModalEl.classList.add('hidden');
          this.onVisitFriend(friend);
        }
      });
    }
    if (this.visitIncenseBtn) {
      this.visitIncenseBtn.addEventListener('click', () => this.onVisitAction && this.onVisitAction('incense'));
    }
    if (this.visitSweepBtn) {
      this.visitSweepBtn.addEventListener('click', () => this.onVisitAction && this.onVisitAction('sweep'));
    }
    if (this.visitLeaveBtn) {
      this.visitLeaveBtn.addEventListener('click', () => this.onLeaveFriend && this.onLeaveFriend());
    }

    // Chợ Chay Market & Bếp Chay Modal
    if (this.closeMarketBtn) {
      this.closeMarketBtn.addEventListener('click', () => this.closeMarket());
    }
    if (this.marketModalEl) {
      this.marketModalEl.addEventListener('click', (e) => {
        if (e.target === this.marketModalEl) this.closeMarket();
      });
    }
    if (this.marketTabShopBtn) {
      this.marketTabShopBtn.addEventListener('click', () => this.switchMarketTab('shop'));
    }
    if (this.marketTabCookBtn) {
      this.marketTabCookBtn.addEventListener('click', () => this.switchMarketTab('cook'));
    }
    if (this.cookCancelBtn) {
      this.cookCancelBtn.addEventListener('click', () => this.resetCookingStage());
    }
    if (this.cookActionBtn) {
      this.cookActionBtn.addEventListener('click', () => this.handleCookingStepAction());
    }
    if (this.cookEatBtn) {
      this.cookEatBtn.addEventListener('click', () => this.finishCookingClaim(false));
    }
    if (this.cookOfferBtn) {
      this.cookOfferBtn.addEventListener('click', () => this.finishCookingClaim(true));
    }

    // 15s Deadline Stress Burst Button
    if (this.startDeadlineBtn) {
      this.startDeadlineBtn.addEventListener('click', () => {
        if (this.onStartDeadlineBurst) this.onStartDeadlineBurst();
      });
    }

    // Night Lotus Lantern Wish Modal
    if (this.closeLanternWishBtn) {
      this.closeLanternWishBtn.addEventListener('click', () => this.lanternWishModalEl.classList.add('hidden'));
    }
    if (this.lanternWishModalEl) {
      this.lanternWishModalEl.addEventListener('click', (e) => {
        if (e.target === this.lanternWishModalEl) this.lanternWishModalEl.classList.add('hidden');
      });
    }
    this.wishChipBtns.forEach((chip) => {
      chip.addEventListener('click', () => {
        if (this.lanternWishInputEl) this.lanternWishInputEl.value = chip.dataset.wish || '';
      });
    });
    if (this.confirmLanternWishBtn) {
      this.confirmLanternWishBtn.addEventListener('click', () => {
        const wish = (this.lanternWishInputEl ? this.lanternWishInputEl.value.trim() : '') || 'Tâm an vạn sự lành 🏮';
        this.lanternWishModalEl.classList.add('hidden');
        if (this.onConfirmLanternWish) this.onConfirmLanternWish(wish);
      });
    }
    if (this.feedKoiOnlyBtn) {
      this.feedKoiOnlyBtn.addEventListener('click', () => {
        this.lanternWishModalEl.classList.add('hidden');
        if (this.onConfirmLanternWish) this.onConfirmLanternWish('');
      });
    }

    // Mobile Virtual Controls Toggle
    if (this.toggleMobileBtn) {
      this.toggleMobileBtn.addEventListener('click', () => {
        const isCoarseOrSmall = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
        if (isCoarseOrSmall) {
          const turningOff = !document.body.classList.contains('mobile-ui-forced-off');
          document.body.classList.toggle('mobile-ui-forced-off', turningOff);
          document.body.classList.toggle('mobile-ui-forced-on', !turningOff);
          this.toggleMobileBtn.classList.toggle('active-tool', !turningOff);
          this.showToast(turningOff ? '📱 Đã ẩn phím ảo cảm ứng' : '📱 Đã bật phím ảo cảm ứng');
        } else {
          const turningOn = !document.body.classList.contains('mobile-ui-forced-on');
          document.body.classList.toggle('mobile-ui-forced-on', turningOn);
          document.body.classList.toggle('mobile-ui-forced-off', !turningOn);
          this.toggleMobileBtn.classList.toggle('active-tool', turningOn);
          this.showToast(turningOn ? '📱 Đã bật Joystick & phím ảo cảm ứng' : '📱 Đã tắt phím ảo cảm ứng');
        }
      });
    }

    // Cloud Save & Load Handlers
    if (this.cloudSaveBtn) {
      this.cloudSaveBtn.addEventListener('click', async () => {
        if (!this.cloudSync) return;
        this.cloudSaveBtn.disabled = true;
        if (this.cloudSyncStatusEl) this.cloudSyncStatusEl.textContent = '⏳ Đang lưu tiến trình lên Cloud...';
        const [saveRes, scoreRes] = await Promise.all([
          this.cloudSync.saveToCloud(),
          this.cloudSync.submitScore()
        ]);
        this.cloudSaveBtn.disabled = false;
        if (saveRes.ok) {
          const code = saveRes.code || this.gameState.cloudSyncCode;
          if (this.cloudSyncCodeEl) this.cloudSyncCodeEl.textContent = code;
          if (this.cloudSyncStatusEl) {
            this.cloudSyncStatusEl.textContent = `✅ Đã lưu Cloud thành công (Mã: ${code})${scoreRes.ok ? ' • Đã cập nhật Bảng Vàng Online!' : ''}`;
          }
          this.showToast(`☁️ Đã lưu Cloud thành công! Mã đồng bộ của bạn: ${code}`);
        } else {
          if (this.cloudSyncStatusEl) {
            this.cloudSyncStatusEl.textContent = `⚠️ Chế độ Offline/Local (${saveRes.reason || 'chưa kết nối Worker'}) — tiến trình vẫn lưu an toàn trên máy.`;
          }
          this.showToast('⚠️ Chưa kết nối Cloudflare Worker — game vẫn tự lưu an toàn vào trình duyệt!');
        }
      });
    }

    if (this.cloudLoadBtn) {
      this.cloudLoadBtn.addEventListener('click', async () => {
        if (!this.cloudSync) return;
        const code = (this.cloudLoadInputEl ? this.cloudLoadInputEl.value : '').trim().toUpperCase();
        if (!code || code.length < 4) {
          this.showToast('⚠️ Vui lòng nhập mã đồng bộ Cloud (6 ký tự)!');
          return;
        }
        this.cloudLoadBtn.disabled = true;
        if (this.cloudSyncStatusEl) this.cloudSyncStatusEl.textContent = `⏳ Đang tải bản lưu ${code} từ Cloud...`;
        const res = await this.cloudSync.loadFromCloud(code);
        this.cloudLoadBtn.disabled = false;
        if (res.ok) {
          if (this.cloudSyncStatusEl) {
            this.cloudSyncStatusEl.textContent = `✅ Đã khôi phục bản lưu từ mã ${res.code}!`;
          }
          this.audio.playSuccessArpeggio();
          if (this.onUnlockApplied) this.onUnlockApplied();
          this.renderAll();
          this.showToast(`☁️ Đã tải thành công tiến trình từ mã ${res.code}!`);
        } else {
          if (this.cloudSyncStatusEl) {
            this.cloudSyncStatusEl.textContent = `❌ Không tải được mã ${code} (${res.reason || 'không tìm thấy'}).`;
          }
          this.showToast(`❌ Không tìm thấy bản lưu Cloud cho mã ${code}!`);
        }
      });
    }

    // 1. Quiz Modal Bindings (Event Delegation)
    if (this.closeQuizBtn) {
      this.closeQuizBtn.addEventListener('click', () => this.quizModalEl.classList.add('hidden'));
    }
    if (this.quizModalEl) {
      this.quizModalEl.addEventListener('click', (e) => {
        if (e.target === this.quizModalEl) this.quizModalEl.classList.add('hidden');
      });
    }
    if (this.quizOptionsGridEl) {
      this.quizOptionsGridEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-quiz-opt]');
        if (!btn || this.quizAnswered) return;
        this.handleQuizOptionClick(Number(btn.dataset.quizOpt));
      });
    }
    if (this.quizNextBtn) {
      this.quizNextBtn.addEventListener('click', () => this.loadNextQuizQuestion());
    }

    // 2. Spiritual Stock Market Modal Bindings (Event Delegation)
    if (this.closeStockBtn) {
      this.closeStockBtn.addEventListener('click', () => this.stockModalEl.classList.add('hidden'));
    }
    if (this.stockModalEl) {
      this.stockModalEl.addEventListener('click', (e) => {
        if (e.target === this.stockModalEl) this.stockModalEl.classList.add('hidden');
      });
    }
    if (this.stockBoardListEl) {
      this.stockBoardListEl.addEventListener('click', (e) => {
        const buyBtn = e.target.closest('button[data-stock-buy]');
        if (buyBtn) {
          const ticker = buyBtn.dataset.stockBuy;
          const qty = Number(buyBtn.dataset.qty || 1);
          const ok = this.gameState.buySpiritualStock(ticker, qty);
          if (!ok) {
            const price = this.gameState.stockPrices[ticker] || 0;
            this.showToast(`⚠️ Cần ${(price * qty).toLocaleString('vi-VN')} 🪷 Công Đức để mua ${qty} CP ${ticker}!`);
          }
          return;
        }
        const sellBtn = e.target.closest('button[data-stock-sell]');
        if (sellBtn) {
          const ticker = sellBtn.dataset.stockSell;
          const qty = Number(sellBtn.dataset.qty || 1);
          const ok = this.gameState.sellSpiritualStock(ticker, qty);
          if (!ok) {
            this.showToast(`⚠️ Bạn chưa nắm giữ đủ cổ phiếu ${ticker} để bán!`);
          }
        }
      });
    }

    // 3. Deadline Cafe Modal Bindings (Event Delegation)
    if (this.closeCafeBtn) {
      this.closeCafeBtn.addEventListener('click', () => this.cafeModalEl.classList.add('hidden'));
    }
    if (this.cafeModalEl) {
      this.cafeModalEl.addEventListener('click', (e) => {
        if (e.target === this.cafeModalEl) this.cafeModalEl.classList.add('hidden');
      });
    }
    if (this.cafeDrinksGridEl) {
      this.cafeDrinksGridEl.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-cafe-id]');
        if (!btn) return;
        const drinkId = btn.dataset.cafeId;
        const drink = CAFE_DRINKS.find((d) => d.id === drinkId);
        if (!drink) return;
        const ordered = this.gameState.orderCafeDrink(drinkId);
        if (!ordered) {
          this.showToast(`⚠️ Cần ${drink.cost.toLocaleString('vi-VN')} 🪷 Công Đức để gọi "${drink.name}"!`);
        }
      });
    }

    // 4. Herb Garden Modal Bindings (Event Delegation)
    if (this.closeGardenBtn) {
      this.closeGardenBtn.addEventListener('click', () => this.gardenModalEl.classList.add('hidden'));
    }
    if (this.gardenModalEl) {
      this.gardenModalEl.addEventListener('click', (e) => {
        if (e.target === this.gardenModalEl) this.gardenModalEl.classList.add('hidden');
      });
    }
    if (this.gardenSeedPickerEl) {
      this.gardenSeedPickerEl.addEventListener('click', (e) => {
        const chip = e.target.closest('button[data-seed-id]');
        if (!chip) return;
        this.selectedSeedId = chip.dataset.seedId;
        this.renderGardenModal();
      });
    }
    if (this.gardenPlotsGridEl) {
      this.gardenPlotsGridEl.addEventListener('click', (e) => {
        const plantBtn = e.target.closest('button[data-garden-plant]');
        if (plantBtn) {
          const slotIdx = Number(plantBtn.dataset.gardenPlant);
          const seed = HERB_SEEDS.find((s) => s.id === this.selectedSeedId) || HERB_SEEDS[0];
          if (!seed) return;
          const ok = this.gameState.plantHerbSeed(slotIdx, seed.id);
          if (!ok) {
            this.showToast(`⚠️ Cần ${seed.cost.toLocaleString('vi-VN')} 🪷 Công Đức để gieo "${seed.name}"!`);
          }
          return;
        }
        const harvestBtn = e.target.closest('button[data-garden-harvest]');
        if (harvestBtn) {
          const slotIdx = Number(harvestBtn.dataset.gardenHarvest);
          const res = this.gameState.harvestHerbPlot(slotIdx);
          if (!res || !res.ok) {
            this.showToast('⏳ Thảo dược vẫn đang lớn, hãy chờ thêm chút nữa nhé!');
          }
        }
      });
    }
  }

  onEnterTemple(callback) {
    this.enterBtn.addEventListener('click', () => {
      const typedName = this.nameInputEl ? this.nameInputEl.value.trim() : '';
      if (typedName) {
        this.gameState.setPlayerName(typedName);
      }
      if (this.onNameChanged) this.onNameChanged(this.gameState.playerName);

      this.audio.init();
      this.audio.playBronzeBell(0.75);
      this.splashEl.style.opacity = '0';
      setTimeout(() => {
        this.splashEl.classList.add('hidden');
        this.hudRoot.classList.remove('hidden');
        if (callback) callback();
      }, 400);
    });
  }

  setTickerAnnouncement(msg) {
    if (this.tickerTextEl) {
      this.tickerTextEl.textContent = msg;
    }
  }

  copyChallengeLink() {
    const shareText = this.gameState.buildChallengeShareText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareText).then(
        () => this.showToast('📋 Đã copy Thư Thách Đấu + Link! Dán ngay vào Zalo gửi bạn bè nhé!'),
        () => window.prompt('Copy đoạn thách đấu dưới đây gửi bạn bè:', shareText)
      );
    } else {
      window.prompt('Copy đoạn thách đấu dưới đây gửi bạn bè:', shareText);
    }
  }

  handleStateEvent(event) {
    if (!event) return;
    if (event.type === 'quest_complete') {
      this.audio.playSuccessArpeggio();
      this.showToast(`🎉 Hoàn thành "${event.quest.title}"! +${event.quest.rewardMerit} Công Đức`);
    } else if (event.type === 'rank_up') {
      this.audio.playBronzeBell(0.95);
      this.showToast(`☸️ Thăng tiến Pháp Vị: ${event.rankTitle}!`);
      this.setTickerAnnouncement(`${this.gameState.playerName} vừa thăng tiến Pháp Vị ${event.rankTitle}!`);
    } else if (event.type === 'leaderboard_up') {
      this.audio.playWindChime(true);
      this.showToast(`🏆 Chúc mừng! Bạn vừa vượt lên Hạng #${event.newPos} trên Bảng Vàng Công Đức!`);
      this.setTickerAnnouncement(`🏆 ${this.gameState.playerName} vừa bứt phá lên Hạng #${event.newPos} Bảng Vàng!`);
    } else if (event.type === 'fever_start') {
      this.audio.playSuccessArpeggio();
      this.showToast(`🔥 NHẤT TÂM BẤT LOẠN! Nhận x3 Công Đức trong ${Math.round(event.duration)} giây!`);
    } else if (event.type === 'farm_upgrade') {
      this.audio.playSuccessArpeggio();
      this.showToast(`${event.upgrade.emoji} Nâng cấp "${event.upgrade.name}" lên Cấp ${event.newLevel}!`);
      this.setTickerAnnouncement(`${this.gameState.playerName} vừa cúng dường ${event.upgrade.name} (Cấp ${event.newLevel})!`);
      if (this.onUnlockApplied) this.onUnlockApplied();
    } else if (event.type === 'challenge_start') {
      this.showToast('⚡ ĐẠI LỄ PHÁP HỘI 30 GIÂY BẮT ĐẦU! Bấm F liên tục hoặc quét lá / gõ mõ để nhận x2 Công Đức!');
    } else if (event.type === 'challenge_end') {
      this.audio.playBronzeBell(1.0);
      const bestMsg = event.isNewBest ? ' (🏆 KỶ LỤC MỚI!)' : '';
      this.showToast(`⚡ Kết thúc Pháp Hội 30s: Cày được ${event.score} Công Đức${bestMsg}`);
      this.openLeaderboard('board');
    } else if (event.type === 'shop_unlock') {
      this.audio.playSuccessArpeggio();
      this.showToast(`${event.item.emoji} Đã mở khóa "${event.item.name}"!`);
      if (this.onUnlockApplied) this.onUnlockApplied();
    } else if (event.type === 'accessory_toggle' || event.type === 'companion_toggle') {
      this.audio.playWindChime(false);
      if (this.onUnlockApplied) this.onUnlockApplied();
    } else if (event.type === 'prestige') {
      this.showToast(
        `💎 BẾ QUAN ĐỘ KIẾP THÀNH CÔNG! Nhận Xá Lợi Cấp ${event.xaLoiCount} (Hệ số vĩnh viễn x${event.mult.toFixed(1)})!`
      );
      this.setTickerAnnouncement(
        `💎 ${this.gameState.playerName} vừa Bế Quan Độ Kiếp đạt ${event.xaLoiCount} viên Xá Lợi!`
      );
      if (this.onUnlockApplied) this.onUnlockApplied();
    } else if (event.type === 'buff_change' || event.type === 'bodhi_grow') {
      if (this.onUnlockApplied) this.onUnlockApplied();
    } else if (event.type === 'new_day') {
      this.showToast(`🌅 Sang Ngày tu tập thứ ${event.day}! (+${event.bonusMerit} Công Đức)`);
    } else if (event.type === 'market_buy') {
      this.audio.playSuccessArpeggio();
      this.showToast(`${event.item.emoji} Đã đổi "${event.item.name}" tại Chợ Chay!`);
      if (this.onUnlockApplied) this.onUnlockApplied();
    } else if (event.type === 'dish_cooked') {
      this.audio.playSuccessArpeggio();
      const verb = event.offerToUltraman ? 'Cúng dường Phật Ultraman' : 'Thưởng thức';
      this.showToast(`${event.recipe.emoji} ${verb} "${event.recipe.name}" (${event.stars}⭐)! Nhận +${event.gain} Công Đức!`);
      if (this.onUnlockApplied) this.onUnlockApplied();
    } else if (event.type === 'deadline_burst_start') {
      this.showToast('🔥 XẢ STRESS DEADLINE 15s! Spam SPACE / F / Click để phóng sóng vàng & mưa Công Đức!');
    } else if (event.type === 'deadline_burst_end') {
      this.audio.playBronzeBell(0.95);
      this.showToast(`🔥 Kết thúc Xả Stress! Đạt ${event.hits} sóng Phật Quang, nhận thưởng +${Math.floor(event.bonus)} Công Đức!`);
    } else if (event.type === 'visit_action') {
      this.audio.playSuccessArpeggio();
      const label = event.actionType === 'incense' ? 'Thắp Hương Chúc Phúc' : 'Quét Lá Giúp';
      const fName = event.friend ? event.friend.name : 'bạn bè';
      this.showToast(`🏡 Đã ${label} tại chùa của ${fName}! Nhận +${event.gain} Công Đức!`);
    } else if (event.type === 'offering_done') {
      this.audio.playBronzeBell(0.9);
      this.showToast(`${event.pkg.emoji} Đã cúng dường "${event.pkg.name}"! Nhận +${event.pkg.xpGain} Tâm Tĩnh${event.pkg.mpsBonus ? ` & +${event.pkg.mpsBonus} 🪷/s` : ''}!`);
      this.setTickerAnnouncement(`🪙 ${this.gameState.playerName} vừa gieo duyên "${event.pkg.name}" tại Hòm Công Đức!`);
      if (this.onUnlockApplied) this.onUnlockApplied();
    } else if (event.type === 'calligraphy_done') {
      this.audio.playSuccessArpeggio();
      this.showToast(`🖌️ Hoàn thành bức thư pháp "${event.setTitle}"! Nhận +${event.gain} Công Đức & Buff Bút Pháp!`);
      this.showFloatingVerse(`“${event.setTitle} — Nét bút thanh tịnh lưu truyền chốn thiền môn!”`);
    } else if (event.type === 'quiz_answer') {
      if (this.audio.playQuizResult) this.audio.playQuizResult(event.isCorrect);
      if (event.isCorrect) {
        this.showToast(`📚 Chính xác! Nhận +${event.merit} Công Đức & +${event.xp} Tâm Tĩnh!`);
      } else {
        this.showToast(`📖 Chưa chính xác lắm! Nhận +${event.merit} Công Đức khuyến khích đọc thêm nhé.`);
      }
    } else if (event.type === 'cafe_order') {
      if (this.audio.playCoffeePour) this.audio.playCoffeePour();
      this.showToast(`${event.drink.emoji} Đã gọi "${event.drink.name}"! Nhận Buff chạy Deadline cực mượt!`);
      if (this.onUnlockApplied) this.onUnlockApplied();
    } else if (event.type === 'stock_trade') {
      if (this.audio.playStockTrade) this.audio.playStockTrade(event.action === 'buy');
      if (event.action === 'buy') {
        this.showToast(`📈 Đã mua ${event.qty} CP ${event.ticker} với giá ${event.price} 🪷/CP!`);
      } else {
        this.showToast(`💰 Đã bán ${event.qty} CP ${event.ticker}, thu về +${event.totalProceeds.toLocaleString('vi-VN')} 🪷!`);
      }
    } else if (event.type === 'garden_change') {
      if (event.action === 'harvest') {
        if (this.audio.playHerbHarvest) this.audio.playHerbHarvest();
        this.showToast(`🌿 Thu hoạch "${event.seed.name}" thành công! +${event.herbs} 🌿 Thảo Dược & +${event.merit} 🪷 Công Đức!`);
      } else if (event.action === 'plant') {
        this.audio.playWatering();
        this.showToast(`🌱 Đã gieo "${event.seed.name}" vào Luống #${event.slotIdx + 1}!`);
      }
      if (this.onUnlockApplied) this.onUnlockApplied();
    } else if (event.type === 'leaderboard_online_sync') {
      if (this.cloudSyncStatusEl) {
        this.cloudSyncStatusEl.textContent = `🟢 Đã đồng bộ Bảng Vàng Online (${event.count} đồng tu trực tuyến)`;
      }
      if (!this.leaderboardModalEl.classList.contains('hidden') && this.activeBoardTab === 'board') {
        this.renderLeaderboardAndFarm();
      }
    } else if (event.type === 'story_claim') {
      this.audio.playSuccessArpeggio();
      const ch = event.chapter;
      if (ch) {
        this.showToast(`📜 Hoàn thành ${ch.chapter}: "${ch.title}"! +${ch.rewardMerit} 🪷 & +${ch.permMultPct}% hệ số vĩnh viễn!`);
      }
      if (this.onUnlockApplied) this.onUnlockApplied();
    } else if (event.type === 'save_imported') {
      this.audio.playSuccessArpeggio();
      this.showToast('📂 Đã khôi phục dữ liệu tu tập thành công!');
      if (this.onUnlockApplied) this.onUnlockApplied();
      this.renderAll();
    }
  }

  setText(el, key, value) {
    if (!el) return;
    const str = String(value);
    if (this._uiCache.get(key) === str) return;
    this._uiCache.set(key, str);
    el.textContent = str;
  }

  setWidth(el, key, value) {
    if (!el) return;
    if (this._uiCache.get(key) === value) return;
    this._uiCache.set(key, value);
    el.style.width = value;
  }

  setToggleClass(el, key, className, force) {
    if (!el) return;
    const boolVal = Boolean(force);
    if (this._uiCache.get(key) === boolVal) return;
    this._uiCache.set(key, boolVal);
    el.classList.toggle(className, boolVal);
  }

  renderLiveTimers() {
    if (this.gameState.feverTimer > 0) {
      const pct = Math.min(100, (this.gameState.feverTimer / 15) * 100);
      this.setText(this.feverLabelEl, 'feverLabel', '🔥 NHẤT TÂM x3 CÔNG ĐỨC!');
      this.setText(this.feverStatusEl, 'feverStatus', `${this.gameState.feverTimer.toFixed(1)}s`);
      this.setWidth(this.feverFillEl, 'feverWidth', `${pct.toFixed(1)}%`);
      this.setToggleClass(this.feverFillEl, 'feverActive', 'fever-active', true);
    } else {
      this.setText(this.feverLabelEl, 'feverLabel', '🔥 Thanh Nhất Tâm (x3)');
      this.setText(this.feverStatusEl, 'feverStatus', `${Math.round(this.gameState.feverCharge)}%`);
      this.setWidth(this.feverFillEl, 'feverWidth', `${Math.round(this.gameState.feverCharge)}%`);
      this.setToggleClass(this.feverFillEl, 'feverActive', 'fever-active', false);
    }

    const perTap = Math.round((2 + this.gameState.getFarmBonusPerAction()) * this.gameState.getTotalMultiplier());
    this.setText(this.chantGainHintEl, 'chantGainHint', `+${perTap} Công Đức • Spam phím F`);

    this.setToggleClass(this.challengeBannerEl, 'challengeHidden', 'hidden', !this.gameState.challengeActive);
    if (this.gameState.challengeActive) {
      this.setText(this.challengeTimeEl, 'challengeTime', `${Math.max(0, this.gameState.challengeTimer).toFixed(1)}s`);
      this.setText(
        this.challengeScoreEl,
        'challengeScore',
        `${Math.floor(this.gameState.challengeScore).toLocaleString('vi-VN')}`
      );
    }

    if (this.deadlineBannerEl) {
      this.setToggleClass(this.deadlineBannerEl, 'deadlineHidden', 'hidden', !this.gameState.deadlineBurstActive);
      if (this.gameState.deadlineBurstActive) {
        this.setText(
          this.deadlineTimeEl,
          'deadlineTime',
          `${Math.max(0, this.gameState.deadlineBurstTimer).toFixed(1)}s`
        );
        this.setText(this.deadlineHitsEl, 'deadlineHits', `${this.gameState.deadlineBurstHits}`);
        const estBonus = Math.round((45 + this.gameState.deadlineBurstHits * 4) * this.gameState.getTotalMultiplier());
        this.setText(this.deadlineMeritEl, 'deadlineMerit', `+${estBonus}`);
      }
    }

    // Hiển thị các Buff tạm thời đang kích hoạt từ Quẻ Xăm & Kiếp Nạn (chỉ ghi DOM khi danh sách hoặc giây thực sự đổi)
    if (this.activeBuffsBarEl) {
      const buffs = this.gameState.activeBuffs;
      this.setToggleClass(this.activeBuffsBarEl, 'buffsHidden', 'hidden', buffs.length === 0);
      if (buffs.length > 0) {
        const buffsKey = buffs.map((b) => `${b.id}:${Math.ceil(b.remaining)}`).join('|');
        if (this._uiCache.get('buffsHtmlKey') !== buffsKey) {
          this._uiCache.set('buffsHtmlKey', buffsKey);
          this.activeBuffsBarEl.innerHTML = buffs
            .map(
              (b) =>
                `<div class="buff-pill"><span>${b.icon} ${b.label}</span><strong>${Math.ceil(
                  b.remaining
                )}s</strong></div>`
            )
            .join('');
        }
      } else {
        this._uiCache.set('buffsHtmlKey', '');
      }
    }

    // Cập nhật bộ đếm thời gian Vườn Thảo Dược trực tiếp tại chỗ (không xóa DOM)
    this.updateGardenTimersInPlace();
  }

  syncTimeButton(mode) {
    if (!this.timeBtnLabelEl) return;
    const labels = {
      dawn: '🌅 Bình Minh',
      sunset: '🌇 Hoàng Hôn',
      night: '🌕 Đêm Trăng',
      rain: '🌧️ Mưa Nhẹ',
      auto: '🔄 Chu Kỳ'
    };
    this.timeBtnLabelEl.textContent = labels[mode] || '🌇 Hoàng Hôn';
  }

  // Cập nhật nhanh các con số Công Đức / Tâm Tĩnh / MPS khi chạy tự động — TUYỆT ĐỐI KHÔNG xóa DOM modal đang mở để bấm nút Cửa Hàng & Cúng Dường luôn mượt 100%!
  renderPassiveNumbers() {
    const rank = this.gameState.getCurrentRankInfo();
    const pos = this.gameState.getPlayerLeaderboardRank();
    const mps = Math.round(this.gameState.getMeritPerSecond() * this.gameState.getTotalMultiplier());
    const meritStr = `${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    const xpStr = `${Math.floor(this.gameState.zenXp).toLocaleString('vi-VN')}`;

    this.setText(this.rankTitleEl, 'rankTitle', rank.title);
    this.setText(this.hudRankPosEl, 'hudRankPos', `Hạng #${pos}`);
    this.setWidth(this.xpFillEl, 'xpWidth', `${rank.progressPct.toFixed(1)}%`);
    this.setText(
      this.xpTextEl,
      'xpText',
      rank.nextTitle
        ? `${Math.floor(this.gameState.zenXp)} / ${rank.nextMinXp}`
        : `${Math.floor(this.gameState.zenXp)} (Viên Mãn)`
    );
    this.setText(this.hudMpsEl, 'hudMps', `+${mps}`);
    this.setText(this.meritEl, 'merit', meritStr);

    this.setToggleClass(this.shopBadgeEl, 'shopBadgeHidden', 'hidden', !this.gameState.canAffordAnyShopItem());
    this.setToggleClass(this.farmBadgeEl, 'farmBadgeHidden', 'hidden', !this.gameState.canAffordAnyFarmUpgrade());

    if (this.shopBalanceEl && !this.shopModalEl.classList.contains('hidden')) {
      this.shopBalanceEl.textContent = `🪷 ${meritStr}`;
      this.shopGridEl.querySelectorAll('button[data-shop-cost]').forEach((btn) => {
        const cost = Number(btn.dataset.shopCost || 0);
        btn.disabled = this.gameState.merit < cost;
      });
    }
    if (this.offeringModalEl && !this.offeringModalEl.classList.contains('hidden')) {
      if (this.offeringMeritEl) this.offeringMeritEl.textContent = `🪷 ${meritStr}`;
      if (this.offeringXpEl) this.offeringXpEl.textContent = xpStr;
      this.offeringGridEl.querySelectorAll('button[data-offer-cost]').forEach((btn) => {
        const cost = Number(btn.dataset.offerCost || 0);
        btn.disabled = this.gameState.merit < cost;
      });
    }
    if (this.marketModalEl && !this.marketModalEl.classList.contains('hidden')) {
      if (this.marketMeritEl) this.marketMeritEl.textContent = `🪷 ${meritStr}`;
      if (this.marketHerbEl) this.marketHerbEl.textContent = `🌿 ${this.gameState.herbs || 0}`;
      this.marketGridEl.querySelectorAll('button[data-market-merit-cost]').forEach((btn) => {
        btn.disabled = this.gameState.merit < Number(btn.dataset.marketMeritCost || 0);
      });
      this.marketGridEl.querySelectorAll('button[data-market-herb-cost]').forEach((btn) => {
        btn.disabled = (this.gameState.herbs || 0) < Number(btn.dataset.marketHerbCost || 0);
      });
    }
    if (!this.leaderboardModalEl.classList.contains('hidden')) {
      if (this.boardTotalMeritEl) {
        this.boardTotalMeritEl.textContent = Math.floor(this.gameState.totalMerit).toLocaleString('vi-VN');
      }
      if (this.statChantsEl) this.statChantsEl.textContent = `${(this.gameState.stats.totalChants || 0).toLocaleString('vi-VN')}`;
      if (this.statLeavesEl) this.statLeavesEl.textContent = `${(this.gameState.stats.totalLeavesSwept || 0).toLocaleString('vi-VN')}`;
      if (this.statDishesEl) this.statDishesEl.textContent = `${(this.gameState.stats.dishesCooked || 0).toLocaleString('vi-VN')}`;
      if (this.statAuditsEl) this.statAuditsEl.textContent = `${(this.gameState.stats.auditsPassed || 0).toLocaleString('vi-VN')}`;
      if (this.farmBalanceEl) this.farmBalanceEl.textContent = `🪷 ${meritStr}`;
      if (this.farmMpsSummaryEl) this.farmMpsSummaryEl.textContent = `+${mps} 🪷/giây`;
      this.farmUpgradesGridEl.querySelectorAll('button[data-farm-cost]').forEach((btn) => {
        btn.disabled = this.gameState.merit < Number(btn.dataset.farmCost || 0);
      });
    }
    if (this.cafeModalEl && !this.cafeModalEl.classList.contains('hidden')) {
      if (this.cafeMeritEl) this.cafeMeritEl.textContent = `🪷 ${meritStr}`;
      this.cafeDrinksGridEl.querySelectorAll('button[data-cafe-cost]').forEach((btn) => {
        btn.disabled = this.gameState.merit < Number(btn.dataset.cafeCost || 0);
      });
    }
    if (this.stockModalEl && !this.stockModalEl.classList.contains('hidden')) {
      this.updateStockPricesInPlace();
    }
    if (this.gardenModalEl && !this.gardenModalEl.classList.contains('hidden')) {
      if (this.gardenMeritEl) this.gardenMeritEl.textContent = `🪷 ${meritStr}`;
      if (this.gardenHerbEl) this.gardenHerbEl.textContent = `🌿 ${this.gameState.herbs || 0}`;
    }

    this.renderLiveTimers();
  }

  renderAll(skipModalRebuild = false) {
    const rank = this.gameState.getCurrentRankInfo();
    const pos = this.gameState.getPlayerLeaderboardRank();
    const mps = Math.round(this.gameState.getMeritPerSecond() * this.gameState.getTotalMultiplier());

    this.hudPlayerNameEl.textContent = this.gameState.playerName;
    this.rankTitleEl.textContent = rank.title;
    this.hudRankPosEl.textContent = `Hạng #${pos}`;
    if (this.hudXaLoiBadgeEl) {
      const xl = this.gameState.xaLoiCount;
      this.hudXaLoiBadgeEl.classList.toggle('hidden', xl <= 0);
      this.hudXaLoiBadgeEl.textContent = `💎 ${xl} (x${this.gameState.getPrestigeMultiplier().toFixed(1)})`;
    }
    this.xpFillEl.style.width = `${rank.progressPct.toFixed(1)}%`;
    this.xpTextEl.textContent = rank.nextTitle
      ? `${Math.floor(this.gameState.zenXp)} / ${rank.nextMinXp}`
      : `${Math.floor(this.gameState.zenXp)} (Viên Mãn)`;
    this.hudMpsEl.textContent = `+${mps}`;
    if (this.hudTeaCountEl) this.hudTeaCountEl.textContent = `${this.gameState.brewedTeaCount}`;
    if (this.hudHerbCountEl) this.hudHerbCountEl.textContent = `${this.gameState.herbs || 0}`;
    this.meritEl.textContent = `${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    this.dayLabelEl.textContent = `Ngày tu tập thứ ${this.gameState.day}`;

    this.syncZoneButtons(this.gameState.currentZone || 'courtyard');
    this.renderVisitBanner();
    this.renderLiveTimers();

    // Quests
    this.questListEl.innerHTML = '';
    this.gameState.quests.forEach((q) => {
      const li = document.createElement('li');
      li.className = `quest-item${q.completed ? ' completed' : ''}`;
      const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
      li.innerHTML = `
        <div class="quest-top">
          <span>${q.completed ? '✅' : q.icon} ${q.title} (${q.progress}/${q.target})</span>
          <span class="quest-reward">${q.completed ? 'Viên mãn' : `+${q.rewardMerit} 🪷`}</span>
        </div>
        <div class="quest-prog-bar">
          <div class="quest-prog-fill" style="width: ${pct}%"></div>
        </div>
      `;
      this.questListEl.appendChild(li);
    });

    this.newDayBtn.classList.toggle('hidden', !this.gameState.areAllQuestsCompleted());
    this.shopBadgeEl.classList.toggle('hidden', !this.gameState.canAffordAnyShopItem());
    this.farmBadgeEl.classList.toggle('hidden', !this.gameState.canAffordAnyFarmUpgrade());

    if (skipModalRebuild) {
      this.renderPassiveNumbers();
      return;
    }

    if (!this.shopModalEl.classList.contains('hidden')) {
      this.renderShopItems();
    }
    if (!this.leaderboardModalEl.classList.contains('hidden')) {
      this.renderLeaderboardAndFarm();
    }
    if (this.marketModalEl && !this.marketModalEl.classList.contains('hidden')) {
      this.renderMarketItems();
    }
    if (this.visitModalEl && !this.visitModalEl.classList.contains('hidden')) {
      this.renderVisitModal();
    }
    if (this.offeringModalEl && !this.offeringModalEl.classList.contains('hidden')) {
      this.renderOfferingPackages();
    }
    if (this.stockModalEl && !this.stockModalEl.classList.contains('hidden')) {
      this.renderStockModal();
    }
    if (this.cafeModalEl && !this.cafeModalEl.classList.contains('hidden')) {
      this.renderCafeModal();
    }
    if (this.gardenModalEl && !this.gardenModalEl.classList.contains('hidden')) {
      this.renderGardenModal();
    }
  }

  openLeaderboard(tab = 'board') {
    this.switchBoardTab(tab);
    this.renameInputEl.value = this.gameState.playerName;
    this.renderLeaderboardAndFarm();
    this.leaderboardModalEl.classList.remove('hidden');
  }

  closeLeaderboard() {
    this.leaderboardModalEl.classList.add('hidden');
  }

  switchBoardTab(tab) {
    this.activeBoardTab = tab;
    this.tabBtnBoard.classList.toggle('active', tab === 'board');
    this.tabBtnFarm.classList.toggle('active', tab === 'farm');
    if (this.tabBtnPrestige) this.tabBtnPrestige.classList.toggle('active', tab === 'prestige');
    if (this.tabBtnStory) this.tabBtnStory.classList.toggle('active', tab === 'story');
    this.tabPanelBoard.classList.toggle('hidden', tab !== 'board');
    this.tabPanelFarm.classList.toggle('hidden', tab !== 'farm');
    if (this.tabPanelPrestige) this.tabPanelPrestige.classList.toggle('hidden', tab !== 'prestige');
    if (this.tabPanelStory) this.tabPanelStory.classList.toggle('hidden', tab !== 'story');
    if (tab === 'story') this.renderStoryChapters();
  }

  switchShopTab(tab) {
    this.activeShopTab = tab;
    if (this.shopTabCompanion) this.shopTabCompanion.classList.toggle('active', tab === 'companion');
    if (this.shopTabAccessory) this.shopTabAccessory.classList.toggle('active', tab === 'accessory');
    if (this.shopTabTemple) this.shopTabTemple.classList.toggle('active', tab === 'temple');
    if (this.shopTabCollection) this.shopTabCollection.classList.toggle('active', tab === 'collection');
    this.renderShopItems();
  }

  renderLeaderboardAndFarm() {
    this.boardTotalMeritEl.textContent = Math.floor(this.gameState.totalMerit).toLocaleString('vi-VN');
    this.boardBest30El.textContent = Math.floor(this.gameState.bestChallengeScore).toLocaleString('vi-VN');
    if (this.statChantsEl) this.statChantsEl.textContent = `${(this.gameState.stats.totalChants || 0).toLocaleString('vi-VN')}`;
    if (this.statLeavesEl) this.statLeavesEl.textContent = `${(this.gameState.stats.totalLeavesSwept || 0).toLocaleString('vi-VN')}`;
    if (this.statDishesEl) this.statDishesEl.textContent = `${(this.gameState.stats.dishesCooked || 0).toLocaleString('vi-VN')}`;
    if (this.statAuditsEl) this.statAuditsEl.textContent = `${(this.gameState.stats.auditsPassed || 0).toLocaleString('vi-VN')}`;
    if (this.cloudSyncCodeEl && this.gameState.cloudSyncCode) {
      this.cloudSyncCodeEl.textContent = this.gameState.cloudSyncCode;
    }

    const entries = this.gameState.getLeaderboard();
    if (this.onlineCountBadgeEl) {
      const onlineCount = entries.length + 5 + (Math.floor(Date.now() / 15000) % 7);
      this.onlineCountBadgeEl.textContent = `🟢 ${onlineCount} đang online`;
    }

    this.leaderboardListEl.innerHTML = '';
    entries.forEach((e) => {
      const row = document.createElement('div');
      row.className = `board-row${e.isPlayer ? ' is-player' : ''}${e.isFriend ? ' is-friend' : ''}`;
      const badgeClass = e.position <= 3 ? ` top-${e.position}` : '';
      const medal = e.position === 1 ? '🥇' : e.position === 2 ? '🥈' : e.position === 3 ? '🥉' : `#${e.position}`;
      const liveTag = e.isPlayer
        ? '<span class="npc-live-status">🟢 Đang tu tập</span>'
        : e.status
        ? `<span class="npc-live-status">${e.status}</span>`
        : '';
      const visitBtnHtml = e.isPlayer
        ? ''
        : `<button type="button" class="btn-board-visit" data-visit-name="${e.name.replace(/"/g, '&quot;')}">🏡 Thăm</button>`;
      row.innerHTML = `
        <div class="board-left">
          <div class="board-rank-badge${badgeClass}">${medal}</div>
          <div>
            <div class="board-name">${e.name} ${e.isPlayer ? '(Bạn)' : ''}${liveTag}</div>
            <div class="board-sub">${e.rankTitle}</div>
          </div>
        </div>
        <div class="board-score">${e.score.toLocaleString('vi-VN')} 🪷${visitBtnHtml}</div>
      `;
      const vBtn = row.querySelector('.btn-board-visit');
      if (vBtn) {
        vBtn.addEventListener('click', () => {
          const friend = this.gameState.getFriendTempleByCode(e.name);
          if (friend && this.onVisitFriend) {
            this.closeLeaderboard();
            this.onVisitFriend(friend);
          }
        });
      }
      this.leaderboardListEl.appendChild(row);
    });

    // Farm Upgrades Grid
    this.farmBalanceEl.textContent = `🪷 ${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    this.farmMpsSummaryEl.textContent = `+${Math.round(this.gameState.getMeritPerSecond())} 🪷/giây`;
    this.farmUpgradesGridEl.innerHTML = '';

    // Prestige Tab Summary
    if (this.prestigeXaLoiEl) {
      this.prestigeXaLoiEl.textContent = `💎 ${this.gameState.xaLoiCount}`;
      this.prestigeMultEl.textContent = `x${this.gameState.getPrestigeMultiplier().toFixed(1)}`;
      this.prestigeBossEl.textContent = `${this.gameState.bossesDefeated}`;
      const ready = this.gameState.canPrestige();
      this.doPrestigeBtn.disabled = !ready;
      this.prestigeReqNoteEl.textContent = ready
        ? '✨ Bạn đã đủ Pháp Vị Thiền Sư Viên Minh — Sẵn sàng Bế Quan Độ Kiếp!'
        : `Cần đạt Pháp vị Thiền Sư Viên Minh (2,800 Tâm Tĩnh • Hiện có ${Math.floor(this.gameState.zenXp)}).`;
    }

    FARM_UPGRADES.forEach((u) => {
      const lv = this.gameState.getFarmLevel(u.id);
      const isMax = lv >= u.maxLevel;
      const cost = this.gameState.getFarmUpgradeCost(u);
      const canAfford = this.gameState.merit >= cost;

      const card = document.createElement('div');
      card.className = `shop-card${isMax ? ' unlocked' : ''}`;
      card.innerHTML = `
        <div class="shop-card-top">
          <div class="shop-emoji">${u.emoji}</div>
          <div>
            <div class="shop-name">${u.name}</div>
            <div class="shop-level-tag">Cấp ${lv} / ${u.maxLevel}</div>
            <div class="shop-desc">${u.desc}</div>
          </div>
        </div>
        <button type="button" class="btn-buy-upgrade" ${!isMax ? `data-farm-id="${u.id}" data-farm-cost="${cost}"` : ''} ${isMax || !canAfford ? 'disabled' : ''}>
          ${isMax ? '✓ Đã Đạt Tối Đa' : `Nâng Cấp • 🪷 ${cost.toLocaleString('vi-VN')} Công Đức`}
        </button>
      `;
      this.farmUpgradesGridEl.appendChild(card);
    });

    this.renderStoryChapters();
  }

  renderStoryChapters() {
    if (!this.storyChaptersGridEl || !STORY_CHAPTERS) return;
    const claimedSet = this.gameState.claimedStoryChapters || new Set();
    if (this.storyProgressPillEl) {
      this.storyProgressPillEl.textContent = `Đã nhận: ${claimedSet.size} / ${STORY_CHAPTERS.length}`;
    }

    this.storyChaptersGridEl.innerHTML = '';
    STORY_CHAPTERS.forEach((ch) => {
      const claimed = claimedSet.has(ch.id);
      const ready = !claimed && ch.check(this.gameState);
      const card = document.createElement('div');
      card.className = `story-card${claimed ? ' story-claimed' : ready ? ' story-ready' : ''}`;
      card.innerHTML = `
        <div class="story-card-header">
          <div class="story-card-title-wrap">
            <span class="story-emoji">${ch.emoji}</span>
            <div>
              <div class="story-chapter-kicker">${ch.chapter}</div>
              <div class="story-title">${ch.title}</div>
            </div>
          </div>
          <span class="story-perk-badge">+${ch.permMultPct}% Hệ Số Vĩnh Viễn</span>
        </div>
        <p class="story-lore">${ch.story}</p>
        <div class="story-card-footer">
          <span class="story-req-text">${claimed ? '✅ Đã hoàn thành' : `🎯 ${ch.reqDesc}`}</span>
          <button type="button" class="btn-buy-upgrade story-claim-btn" ${ready ? `data-story-id="${ch.id}"` : ''} ${!ready ? 'disabled' : ''}>
            ${claimed ? '✓ Đã Nhận Thưởng' : ready ? `🎁 Nhận +${ch.rewardMerit} 🪷 & +${ch.rewardXp} XP` : '🔒 Chưa Đủ Điều Kiện'}
          </button>
        </div>
      `;
      this.storyChaptersGridEl.appendChild(card);
    });
  }

  updateBroomButton(equipped) {
    this.broomBtn.classList.toggle('active-tool', equipped);
    this.broomLabelEl.textContent = equipped ? 'Đang Cầm Chổi' : 'Chổi';
    if (this.mobileBroomBtn) {
      this.mobileBroomBtn.classList.toggle('active-tool', equipped);
    }
    if (this.mobileBroomLabelEl) {
      this.mobileBroomLabelEl.textContent = equipped ? 'Cất' : 'Chổi';
    }
  }

  setInteractionPrompt(labelText = null, keyLabel = 'SPACE') {
    if (!labelText) {
      this.interactPromptEl.classList.add('hidden');
      return;
    }
    if (this.interactKeyEl) this.interactKeyEl.textContent = keyLabel;
    this.interactTextEl.textContent = labelText;
    this.interactPromptEl.classList.remove('hidden');
  }

  syncZoneButtons(zoneId) {
    this.zoneBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.zone === zoneId);
    });
  }

  openMarket(tab = 'shop') {
    this.switchMarketTab(tab);
    this.renderMarketItems();
    this.renderCookRecipes();
    if (this.marketModalEl) this.marketModalEl.classList.remove('hidden');
  }

  closeMarket() {
    this.stopCookingLoop();
    if (this.marketModalEl) this.marketModalEl.classList.add('hidden');
  }

  switchMarketTab(tab) {
    this.activeMarketTab = tab;
    if (this.marketTabShopBtn) this.marketTabShopBtn.classList.toggle('active', tab === 'shop');
    if (this.marketTabCookBtn) this.marketTabCookBtn.classList.toggle('active', tab === 'cook');
    if (this.marketPanelShopEl) this.marketPanelShopEl.classList.toggle('hidden', tab !== 'shop');
    if (this.marketPanelCookEl) this.marketPanelCookEl.classList.toggle('hidden', tab !== 'cook');
    if (tab === 'cook') {
      this.renderCookRecipes();
    } else {
      this.stopCookingLoop();
    }
  }

  isCookingActive() {
    return Boolean(
      this.marketModalEl &&
        !this.marketModalEl.classList.contains('hidden') &&
        this.activeMarketTab === 'cook' &&
        this.cookState &&
        this.cookState.phase !== 'done'
    );
  }

  stopCookingLoop() {
    if (this.cookState && this.cookState.rafId) {
      cancelAnimationFrame(this.cookState.rafId);
      this.cookState.rafId = null;
    }
  }

  resetCookingStage() {
    this.stopCookingLoop();
    this.cookState = null;
    if (this.cookStageBoxEl) this.cookStageBoxEl.classList.add('hidden');
    if (this.cookRecipeGridEl) this.cookRecipeGridEl.classList.remove('hidden');
    this.renderCookRecipes();
  }

  renderCookRecipes() {
    if (!this.cookRecipeGridEl) return;
    if (this.marketMeritEl) {
      this.marketMeritEl.textContent = `🪷 ${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    }
    if (this.marketHerbEl) {
      this.marketHerbEl.textContent = `🌿 ${this.gameState.herbs || 0}`;
    }
    this.cookRecipeGridEl.innerHTML = '';
    VEG_RECIPES.forEach((rec) => {
      const canCook = (this.gameState.herbs || 0) >= rec.herbCost;
      const card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML = `
        <div class="shop-card-top">
          <div class="shop-emoji">${rec.emoji}</div>
          <div>
            <div class="shop-name">${rec.name}</div>
            <div class="shop-level-tag">${rec.herbCost > 0 ? `Cần ${rec.herbCost} 🌿 Thảo Dược` : '✨ Miễn phí tập nấu'}</div>
            <div class="shop-desc">${rec.desc}</div>
          </div>
        </div>
        <button class="btn-buy-upgrade ${rec.herbCost > 0 ? 'btn-buy-herb' : ''}" ${!canCook ? 'disabled' : ''}>
          ${canCook ? '🔥 Vào Bếp Nấu Món Này' : `Thiếu Thảo Dược (Cần ${rec.herbCost} 🌿)`}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (canCook) this.startCookingRecipe(rec);
      });
      this.cookRecipeGridEl.appendChild(card);
    });
  }

  startCookingRecipe(recipe) {
    this.stopCookingLoop();
    this.cookState = {
      recipe,
      phase: 'ingredients',
      ingIndex: 0,
      stirCount: 0,
      perfectHits: 0,
      needlePos: 15,
      needleDir: 1,
      rafId: null,
      lastTs: performance.now()
    };

    if (this.cookRecipeGridEl) this.cookRecipeGridEl.classList.add('hidden');
    if (this.cookStageBoxEl) this.cookStageBoxEl.classList.remove('hidden');
    if (this.cookDishEmojiEl) this.cookDishEmojiEl.textContent = recipe.emoji;
    if (this.cookDishNameEl) this.cookDishNameEl.textContent = recipe.name;
    if (this.cookPhaseHintEl) {
      this.cookPhaseHintEl.textContent = `Bước 1/2: Nhấn nút hoặc phím SPACE để thả 4 nguyên liệu vào chảo!`;
    }
    if (this.cookPotIngredientsEl) this.cookPotIngredientsEl.innerHTML = '';
    if (this.cookFlameWrapEl) this.cookFlameWrapEl.classList.add('hidden');
    if (this.cookResultBoxEl) this.cookResultBoxEl.classList.add('hidden');
    if (this.cookActionBtn) {
      this.cookActionBtn.classList.remove('hidden');
      this.cookActionBtn.textContent = `🥕 Thả ${recipe.ingredients[0]} (0 / ${recipe.ingredients.length})`;
    }
  }

  startFlameNeedleLoop() {
    const tick = (now) => {
      if (!this.cookState || this.cookState.phase !== 'flame') return;
      const dt = Math.min(0.05, (now - this.cookState.lastTs) / 1000);
      this.cookState.lastTs = now;
      const speed = 115 + this.cookState.stirCount * 22;
      this.cookState.needlePos += this.cookState.needleDir * speed * dt;
      if (this.cookState.needlePos >= 96) {
        this.cookState.needlePos = 96;
        this.cookState.needleDir = -1;
      } else if (this.cookState.needlePos <= 4) {
        this.cookState.needlePos = 4;
        this.cookState.needleDir = 1;
      }
      if (this.cookFlameNeedleEl) {
        this.cookFlameNeedleEl.style.left = `${this.cookState.needlePos.toFixed(1)}%`;
      }
      this.cookState.rafId = requestAnimationFrame(tick);
    };
    this.cookState.lastTs = performance.now();
    this.cookState.rafId = requestAnimationFrame(tick);
  }

  handleCookingStepAction() {
    if (!this.cookState) return;
    const st = this.cookState;

    if (st.phase === 'ingredients') {
      const ing = st.recipe.ingredients[st.ingIndex];
      st.ingIndex += 1;
      this.audio.playWindChime(false);
      if (this.cookPotIngredientsEl) {
        const chip = document.createElement('span');
        chip.className = 'cook-ing-chip';
        chip.textContent = `✓ ${ing}`;
        this.cookPotIngredientsEl.appendChild(chip);
      }
      if (st.ingIndex < st.recipe.ingredients.length) {
        this.cookActionBtn.textContent = `🥕 Thả ${st.recipe.ingredients[st.ingIndex]} (${st.ingIndex} / ${st.recipe.ingredients.length})`;
      } else {
        // Sang Bước 2: Đảo chảo canh lửa 3 nhịp!
        st.phase = 'flame';
        if (this.cookPhaseHintEl) {
          this.cookPhaseHintEl.textContent = 'Bước 2/2: Bấm SPACE hoặc Đảo Chảo đúng lúc kim vào VÙNG XANH chuẩn vị (3 nhịp)!';
        }
        if (this.cookFlameWrapEl) this.cookFlameWrapEl.classList.remove('hidden');
        if (this.cookStirStatusEl) this.cookStirStatusEl.textContent = '🔥 Đảo chảo đúng vùng xanh: 0 / 3';
        this.cookActionBtn.textContent = '🔥 Đảo Chảo Chuẩn Lửa! (SPACE)';
        this.startFlameNeedleLoop();
      }
      return;
    }

    if (st.phase === 'flame') {
      const inSweet = st.needlePos >= 34 && st.needlePos <= 66;
      st.stirCount += 1;
      if (inSweet) {
        st.perfectHits += 1;
        this.audio.playWoodenFish(1.15, 'perfect');
      } else {
        this.audio.playWoodenFish(0.75, 'miss');
      }
      if (this.cookStirStatusEl) {
        this.cookStirStatusEl.textContent = `${inSweet ? '✨ Chuẩn vị!' : '💨 Hơi lệch lửa!'} • Đã đảo ${st.stirCount}/3 (Trúng ${st.perfectHits}⭐)`;
      }

      if (st.stirCount >= 3) {
        this.stopCookingLoop();
        st.phase = 'done';
        const stars = Math.max(1, st.perfectHits);
        st.stars = stars;
        this.audio.playSuccessArpeggio();
        if (this.cookActionBtn) this.cookActionBtn.classList.add('hidden');
        if (this.cookResultBoxEl) this.cookResultBoxEl.classList.remove('hidden');
        if (this.cookStarsLabelEl) {
          const title = stars === 3 ? '⭐⭐⭐ TUYỆT PHẨM CHAY!' : stars === 2 ? '⭐⭐ THƠM NGON HẤP DẪN!' : '⭐ ĐẠM BẠC THANH TỊNH!';
          this.cookStarsLabelEl.textContent = title;
        }
        if (this.cookResultDescEl) {
          this.cookResultDescEl.textContent = `Món "${st.recipe.name}" đã ra lò nóng hổi! Chọn Thưởng Thức Ngay hoặc Cúng Dường Phật Ultraman nhận thêm +30% Công Đức!`;
        }
      }
    }
  }

  finishCookingClaim(offerToUltraman = false) {
    if (!this.cookState || this.cookState.phase !== 'done') return;
    const { recipe, stars } = this.cookState;
    this.gameState.completeVegCooking(recipe.id, stars || 2, offerToUltraman);
    this.resetCookingStage();
    this.renderMarketItems();
  }

  renderMarketItems() {
    if (!this.marketGridEl) return;
    if (this.marketMeritEl) {
      this.marketMeritEl.textContent = `🪷 ${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    }
    if (this.marketHerbEl) {
      this.marketHerbEl.textContent = `🌿 ${this.gameState.herbs || 0}`;
    }

    this.marketGridEl.innerHTML = '';
    MARKET_ITEMS.forEach((item) => {
      const owned = item.oneTime && this.gameState.unlockedItems.has(item.id);
      const canMerit = !owned && this.gameState.merit >= item.meritCost;
      const canHerb = !owned && item.herbCost > 0 && (this.gameState.herbs || 0) >= item.herbCost;

      const card = document.createElement('div');
      card.className = `shop-card${owned ? ' unlocked' : ''}`;
      const herbBtnHtml =
        item.herbCost > 0 && !owned
          ? `<button type="button" class="btn-buy-upgrade btn-buy-herb" data-market-id="${item.id}" data-pay="herb" data-market-herb-cost="${item.herbCost}" ${!canHerb ? 'disabled' : ''}>🌿 ${item.herbCost} Thảo Dược</button>`
          : '';
      card.innerHTML = `
        <div class="shop-card-top">
          <div class="shop-emoji">${item.emoji}</div>
          <div>
            <div class="shop-name">${owned ? '✅ ' : ''}${item.name}</div>
            <div class="shop-desc">${item.desc}</div>
          </div>
        </div>
        <div class="market-buy-row">
          <button type="button" class="btn-buy-upgrade" ${!owned ? `data-market-id="${item.id}" data-pay="merit" data-market-merit-cost="${item.meritCost}"` : ''} ${owned || !canMerit ? 'disabled' : ''}>
            ${owned ? '✓ Đã Sở Hữu' : `🪷 ${item.meritCost} Công Đức`}
          </button>
          ${herbBtnHtml}
        </div>
      `;
      this.marketGridEl.appendChild(card);
    });
  }

  openVisitModal() {
    this.renderVisitModal();
    if (this.visitModalEl) this.visitModalEl.classList.remove('hidden');
  }

  renderVisitModal() {
    if (!this.visitFriendsListEl) return;
    const entries = this.gameState.getLeaderboard().filter((e) => !e.isPlayer);
    this.visitFriendsListEl.innerHTML = '';

    entries.slice(0, 12).forEach((e) => {
      const friend = this.gameState.getFriendTempleByCode(e.name);
      const status = this.gameState.getFriendVisitStatus(friend.id);
      const row = document.createElement('div');
      row.className = `board-row${e.isFriend ? ' is-friend' : ''}`;
      const statusText =
        status.incense && status.sweep
          ? '✓ Đã chúc phúc hôm nay'
          : '🕯️ Có thể thắp hương & quét lá giúp';
      row.innerHTML = `
        <div class="board-left">
          <div class="board-rank-badge">#${e.position}</div>
          <div>
            <div class="board-name">${e.name}</div>
            <div class="board-sub">${e.rankTitle} • ${e.score.toLocaleString('vi-VN')} 🪷 • ${statusText}</div>
          </div>
        </div>
        <button type="button" class="btn-board-visit">🏡 Thăm Chùa</button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        this.visitModalEl.classList.add('hidden');
        if (this.onVisitFriend) this.onVisitFriend(friend);
      });
      this.visitFriendsListEl.appendChild(row);
    });

    if (this.visitLogListEl) {
      const logs = this.gameState.visitLog || [];
      this.visitLogListEl.innerHTML = logs.length
        ? logs
            .slice(0, 6)
            .map((ln) => `<li>• [${ln.time}] ${ln.action} tại chùa ${ln.friendName} (+${ln.merit} 🪷)</li>`)
            .join('')
        : '<li>Chưa có nhật ký thăm chùa — hãy sang thăm một đồng tu nhé!</li>';
    }
  }

  renderVisitBanner() {
    if (!this.visitBannerEl) return;
    const visiting = this.gameState.visitingFriend;
    this.visitBannerEl.classList.toggle('hidden', !visiting);
    if (!visiting) return;

    if (this.visitBannerTitleEl) {
      this.visitBannerTitleEl.textContent = `🏡 Đang Thăm Chùa Của ${visiting.name}`;
    }
    if (this.visitBannerMetaEl) {
      this.visitBannerMetaEl.textContent = `${visiting.rankTitle || 'Đồng Tu'} • ${(visiting.score || 0).toLocaleString('vi-VN')} 🪷`;
    }
    const status = this.gameState.getFriendVisitStatus(visiting.id);
    if (this.visitIncenseBtn) {
      this.visitIncenseBtn.disabled = Boolean(status.incense);
      this.visitIncenseBtn.textContent = status.incense ? '✓ Đã Thắp Hương' : '🕯️ Thắp Hương Chúc Phúc';
    }
    if (this.visitSweepBtn) {
      this.visitSweepBtn.disabled = Boolean(status.sweep);
      this.visitSweepBtn.textContent = status.sweep ? '✓ Đã Quét Lá Giúp' : '🧹 Quét Lá Giúp';
    }
  }

  openLanternWishModal() {
    if (!this.lanternWishModalEl) return;
    if (this.lanternWishInputEl) this.lanternWishInputEl.value = '';
    this.lanternWishModalEl.classList.remove('hidden');
    if (this.lanternWishInputEl) {
      setTimeout(() => this.lanternWishInputEl.focus(), 60);
    }
  }

  openOfferingModal() {
    this.renderOfferingPackages();
    if (this.offeringModalEl) this.offeringModalEl.classList.remove('hidden');
  }

  renderOfferingPackages() {
    if (!this.offeringGridEl) return;
    if (this.offeringMeritEl) {
      this.offeringMeritEl.textContent = `🪷 ${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    }
    if (this.offeringXpEl) {
      this.offeringXpEl.textContent = `${Math.floor(this.gameState.zenXp).toLocaleString('vi-VN')}`;
    }

    this.offeringGridEl.innerHTML = '';
    OFFERING_PACKAGES.forEach((pkg) => {
      const canAfford = this.gameState.merit >= pkg.cost;
      const card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML = `
        <div class="shop-card-top">
          <div class="shop-emoji">${pkg.emoji}</div>
          <div>
            <div class="shop-name">${pkg.name}</div>
            <div class="shop-level-tag">+${pkg.xpGain} Tâm Tĩnh${pkg.mpsBonus > 0 ? ` • +${pkg.mpsBonus} 🪷/s vĩnh viễn` : ''}</div>
            <div class="shop-desc">${pkg.desc}</div>
          </div>
        </div>
        <button type="button" class="btn-buy-upgrade" data-offer-id="${pkg.id}" data-offer-cost="${pkg.cost}" ${!canAfford ? 'disabled' : ''}>
          🪙 Cúng Dường • ${pkg.cost.toLocaleString('vi-VN')} 🪷
        </button>
      `;
      this.offeringGridEl.appendChild(card);
    });
  }

  openCalligraphyModal() {
    if (!this.calligraphyModalEl) return;
    const set = CALLIGRAPHY_SETS[Math.floor(Math.random() * CALLIGRAPHY_SETS.length)];
    this.calligraphyState = { set, index: 0, done: false };

    if (this.calligraphyTitleEl) this.calligraphyTitleEl.textContent = `📜 "${set.title}"`;
    if (this.calligraphyMeaningEl) this.calligraphyMeaningEl.textContent = 'Hạ từng nét bút vàng thanh tịnh để hoàn thiện bức liễn cầu an...';
    if (this.calligraphyCharsEl) {
      this.calligraphyCharsEl.innerHTML = set.chars
        .map((ch, idx) => `<div class="calligraphy-char-cell" data-cidx="${idx}">${ch}</div>`)
        .join('');
    }
    if (this.calligraphyStrokeBtn) {
      this.calligraphyStrokeBtn.textContent = `🖌️ Hạ Bút Chữ "${set.chars[0]}" (SPACE)`;
    }
    this.calligraphyModalEl.classList.remove('hidden');
  }

  isCalligraphyActive() {
    return Boolean(this.calligraphyModalEl && !this.calligraphyModalEl.classList.contains('hidden'));
  }

  handleCalligraphyStroke() {
    if (!this.calligraphyState) return;
    if (this.calligraphyState.done) {
      this.openCalligraphyModal();
      return;
    }

    const { set, index } = this.calligraphyState;
    const cell = this.calligraphyCharsEl && this.calligraphyCharsEl.querySelector(`[data-cidx="${index}"]`);
    if (cell) cell.classList.add('painted');
    this.audio.playWindChime(index === set.chars.length - 1);

    this.calligraphyState.index += 1;
    if (this.calligraphyState.index < set.chars.length) {
      const nextChar = set.chars[this.calligraphyState.index];
      if (this.calligraphyStrokeBtn) {
        this.calligraphyStrokeBtn.textContent = `🖌️ Hạ Bút Chữ "${nextChar}" (SPACE)`;
      }
    } else {
      this.calligraphyState.done = true;
      this.gameState.completeCalligraphy(set.title);
      if (this.calligraphyMeaningEl) {
        this.calligraphyMeaningEl.textContent = `✨ "${set.title}": ${set.meaning}`;
      }
      if (this.calligraphyStrokeBtn) {
        this.calligraphyStrokeBtn.textContent = '🖌️ Viết Bức Liễn Mới (SPACE)';
      }
    }
  }

  openShop() {
    this.renderShopItems();
    this.shopModalEl.classList.remove('hidden');
  }

  closeShop() {
    this.shopModalEl.classList.add('hidden');
  }

  syncPovButton(isFirstPerson) {
    if (this.povBtnLabelEl) {
      this.povBtnLabelEl.textContent = isFirstPerson ? '👁️ Thứ 1' : '👁️ Thứ 3';
    }
    if (this.togglePovBtn) {
      this.togglePovBtn.classList.toggle('active-tool', isFirstPerson);
    }
  }

  closeAnyModal() {
    let closed = false;
    if (this.marketModalEl && !this.marketModalEl.classList.contains('hidden')) {
      this.closeMarket();
      closed = true;
    }
    if (this.visitModalEl && !this.visitModalEl.classList.contains('hidden')) {
      this.visitModalEl.classList.add('hidden');
      closed = true;
    }
    if (this.lanternWishModalEl && !this.lanternWishModalEl.classList.contains('hidden')) {
      this.lanternWishModalEl.classList.add('hidden');
      closed = true;
    }
    if (this.offeringModalEl && !this.offeringModalEl.classList.contains('hidden')) {
      this.offeringModalEl.classList.add('hidden');
      closed = true;
    }
    if (this.calligraphyModalEl && !this.calligraphyModalEl.classList.contains('hidden')) {
      this.calligraphyModalEl.classList.add('hidden');
      closed = true;
    }
    if (!this.leaderboardModalEl.classList.contains('hidden')) {
      this.closeLeaderboard();
      closed = true;
    }
    if (!this.shopModalEl.classList.contains('hidden')) {
      this.closeShop();
      closed = true;
    }
    if (!this.helpModalEl.classList.contains('hidden')) {
      this.helpModalEl.classList.add('hidden');
      closed = true;
    }
    if (this.quizModalEl && !this.quizModalEl.classList.contains('hidden')) {
      this.quizModalEl.classList.add('hidden');
      closed = true;
    }
    if (this.stockModalEl && !this.stockModalEl.classList.contains('hidden')) {
      this.stockModalEl.classList.add('hidden');
      closed = true;
    }
    if (this.cafeModalEl && !this.cafeModalEl.classList.contains('hidden')) {
      this.cafeModalEl.classList.add('hidden');
      closed = true;
    }
    if (this.gardenModalEl && !this.gardenModalEl.classList.contains('hidden')) {
      this.gardenModalEl.classList.add('hidden');
      closed = true;
    }
    return closed;
  }

  isModalOpen() {
    return (
      !this.leaderboardModalEl.classList.contains('hidden') ||
      !this.shopModalEl.classList.contains('hidden') ||
      !this.helpModalEl.classList.contains('hidden') ||
      (this.marketModalEl && !this.marketModalEl.classList.contains('hidden')) ||
      (this.visitModalEl && !this.visitModalEl.classList.contains('hidden')) ||
      (this.lanternWishModalEl && !this.lanternWishModalEl.classList.contains('hidden')) ||
      (this.offeringModalEl && !this.offeringModalEl.classList.contains('hidden')) ||
      (this.calligraphyModalEl && !this.calligraphyModalEl.classList.contains('hidden')) ||
      (this.quizModalEl && !this.quizModalEl.classList.contains('hidden')) ||
      (this.stockModalEl && !this.stockModalEl.classList.contains('hidden')) ||
      (this.cafeModalEl && !this.cafeModalEl.classList.contains('hidden')) ||
      (this.gardenModalEl && !this.gardenModalEl.classList.contains('hidden'))
    );
  }

  // === 1. THƯ VIỆN QUIZ KINH TẾ ===
  openQuizModal() {
    if (!this.quizModalEl) return;
    this.loadNextQuizQuestion();
    this.quizModalEl.classList.remove('hidden');
  }

  loadNextQuizQuestion() {
    if (!ECON_QUIZ_QUESTIONS || ECON_QUIZ_QUESTIONS.length === 0) return;
    this.quizIndex = (this.quizIndex + 1) % ECON_QUIZ_QUESTIONS.length;
    this.quizAnswered = false;
    const item = ECON_QUIZ_QUESTIONS[this.quizIndex];

    if (this.quizScoreCountEl) {
      this.quizScoreCountEl.textContent = `${this.gameState.stats.quizzesPassed || 0}`;
    }
    if (this.quizStreakCountEl) {
      this.quizStreakCountEl.textContent = `🔥 ${this.quizStreak}`;
    }
    if (this.quizQuestionTextEl) {
      const topicPrefix = item.topic ? `[${item.topic}] ` : '';
      this.quizQuestionTextEl.textContent = `Q${this.quizIndex + 1}/${ECON_QUIZ_QUESTIONS.length} · ${topicPrefix}${item.q}`;
    }
    if (this.quizExplainBoxEl) {
      this.quizExplainBoxEl.classList.add('hidden');
      this.quizExplainBoxEl.textContent = '';
    }
    if (this.quizNextBtn) {
      this.quizNextBtn.classList.add('hidden');
    }
    if (this.quizOptionsGridEl) {
      const letters = ['A', 'B', 'C', 'D'];
      this.quizOptionsGridEl.innerHTML = item.options
        .map(
          (opt, idx) =>
            `<button type="button" class="quiz-option-btn" data-quiz-opt="${idx}"><strong>${letters[idx]}.</strong> ${opt}</button>`
        )
        .join('');
    }
  }

  handleQuizOptionClick(selectedIdx) {
    if (this.quizAnswered) return;
    const item = ECON_QUIZ_QUESTIONS[this.quizIndex];
    if (!item) return;
    this.quizAnswered = true;

    const isCorrect = selectedIdx === item.answer;
    this.quizStreak = isCorrect ? this.quizStreak + 1 : 0;
    this.gameState.recordQuizAnswer(isCorrect);

    if (this.quizScoreCountEl) {
      this.quizScoreCountEl.textContent = `${this.gameState.stats.quizzesPassed || 0}`;
    }
    if (this.quizStreakCountEl) {
      this.quizStreakCountEl.textContent = `🔥 ${this.quizStreak}`;
    }

    if (this.quizOptionsGridEl) {
      this.quizOptionsGridEl.querySelectorAll('button[data-quiz-opt]').forEach((btn) => {
        const idx = Number(btn.dataset.quizOpt);
        btn.disabled = true;
        if (idx === item.answer) btn.classList.add('is-correct');
        else if (idx === selectedIdx && !isCorrect) btn.classList.add('is-wrong');
      });
    }
    if (this.quizExplainBoxEl) {
      const letters = ['A', 'B', 'C', 'D'];
      const ansLetter = letters[item.answer] || '';
      this.quizExplainBoxEl.textContent = `${
        isCorrect ? '✅ Correct!' : `💡 Not quite — Answer: ${ansLetter}.`
      } ${item.explain}`;
      this.quizExplainBoxEl.classList.remove('hidden');
    }
    if (this.quizNextBtn) {
      this.quizNextBtn.classList.remove('hidden');
    }
  }

  // === 2. SÀN CHỨNG KHOÁN TÂM LINH (Click-Safe, In-Place Price Updates) ===
  openStockModal() {
    if (!this.stockModalEl) return;
    this.renderStockModal();
    this.stockModalEl.classList.remove('hidden');
  }

  renderStockModal() {
    if (!this.stockBoardListEl) return;
    if (this.stockMeritEl) {
      this.stockMeritEl.textContent = `🪷 ${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    }
    if (this.stockPortfolioEl) {
      this.stockPortfolioEl.textContent = `🪷 ${Math.floor(this.gameState.getPortfolioValue()).toLocaleString('vi-VN')}`;
    }

    this.stockBoardListEl.innerHTML = '';
    SPIRITUAL_STOCKS.forEach((st) => {
      const price = this.gameState.stockPrices[st.id] || st.basePrice;
      const prev = this.gameState.stockPrevPrices[st.id] || price;
      const diff = price - prev;
      const pct = prev > 0 ? ((diff / prev) * 100).toFixed(1) : '0.0';
      const owned = (this.gameState.spiritualPortfolio && this.gameState.spiritualPortfolio[st.id]) || 0;
      const deltaClass = diff > 0 ? 'price-up' : diff < 0 ? 'price-down' : 'price-flat';
      const deltaText = diff > 0 ? `▲ +${pct}%` : diff < 0 ? `▼ ${pct}%` : '• 0.0%';

      const row = document.createElement('div');
      row.className = 'stock-row';
      row.innerHTML = `
        <div class="stock-left">
          <div class="stock-emoji">${st.emoji}</div>
          <div>
            <div class="stock-ticker-line">
              <span class="stock-ticker-badge">${st.id}</span>
              <span class="stock-name">${st.name}</span>
            </div>
            <div class="stock-owned-sub">Đang nắm giữ: <strong data-stock-owned-for="${st.id}">${owned}</strong> CP</div>
          </div>
        </div>
        <div class="stock-price-col">
          <div class="stock-price-val" data-stock-price-for="${st.id}">${price.toLocaleString('vi-VN')} 🪷</div>
          <span class="stock-delta-pill ${deltaClass}" data-stock-delta-for="${st.id}">${deltaText}</span>
        </div>
        <div class="stock-actions">
          <button type="button" class="btn-stock-buy" data-stock-buy="${st.id}" data-qty="1" ${this.gameState.merit < price ? 'disabled' : ''}>Mua 1</button>
          <button type="button" class="btn-stock-buy" data-stock-buy="${st.id}" data-qty="5" ${this.gameState.merit < price * 5 ? 'disabled' : ''}>Mua 5</button>
          <button type="button" class="btn-stock-sell" data-stock-sell="${st.id}" data-qty="1" ${owned < 1 ? 'disabled' : ''}>Bán 1</button>
          <button type="button" class="btn-stock-sell" data-stock-sell="${st.id}" data-qty="5" ${owned < 5 ? 'disabled' : ''}>Bán 5</button>
        </div>
      `;
      this.stockBoardListEl.appendChild(row);
    });
  }

  // Cập nhật giá cổ phiếu tại chỗ trên DOM hiện có — KHÔNG BAO GIỜ xóa nút khi đang bấm!
  updateStockPricesInPlace() {
    if (!this.stockModalEl || this.stockModalEl.classList.contains('hidden')) return;
    if (this.stockMeritEl) {
      this.stockMeritEl.textContent = `🪷 ${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    }
    if (this.stockPortfolioEl) {
      this.stockPortfolioEl.textContent = `🪷 ${Math.floor(this.gameState.getPortfolioValue()).toLocaleString('vi-VN')}`;
    }

    SPIRITUAL_STOCKS.forEach((st) => {
      const price = this.gameState.stockPrices[st.id] || st.basePrice;
      const prev = this.gameState.stockPrevPrices[st.id] || price;
      const diff = price - prev;
      const pct = prev > 0 ? ((diff / prev) * 100).toFixed(1) : '0.0';
      const owned = (this.gameState.spiritualPortfolio && this.gameState.spiritualPortfolio[st.id]) || 0;

      const priceEl = this.stockBoardListEl.querySelector(`[data-stock-price-for="${st.id}"]`);
      if (priceEl) priceEl.textContent = `${price.toLocaleString('vi-VN')} 🪷`;

      const ownedEl = this.stockBoardListEl.querySelector(`[data-stock-owned-for="${st.id}"]`);
      if (ownedEl) ownedEl.textContent = `${owned}`;

      const deltaEl = this.stockBoardListEl.querySelector(`[data-stock-delta-for="${st.id}"]`);
      if (deltaEl) {
        deltaEl.className = `stock-delta-pill ${diff > 0 ? 'price-up' : diff < 0 ? 'price-down' : 'price-flat'}`;
        deltaEl.textContent = diff > 0 ? `▲ +${pct}%` : diff < 0 ? `▼ ${pct}%` : '• 0.0%';
      }

      this.stockBoardListEl.querySelectorAll(`button[data-stock-buy="${st.id}"]`).forEach((btn) => {
        const qty = Number(btn.dataset.qty || 1);
        btn.disabled = this.gameState.merit < price * qty;
      });
      this.stockBoardListEl.querySelectorAll(`button[data-stock-sell="${st.id}"]`).forEach((btn) => {
        const qty = Number(btn.dataset.qty || 1);
        btn.disabled = owned < qty;
      });
    });
  }

  // === 3. QUÁN CÀ PHÊ DEADLINE ===
  openCafeModal() {
    if (!this.cafeModalEl) return;
    this.renderCafeModal();
    this.cafeModalEl.classList.remove('hidden');
  }

  renderCafeModal() {
    if (!this.cafeDrinksGridEl) return;
    if (this.cafeMeritEl) {
      this.cafeMeritEl.textContent = `🪷 ${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    }
    if (this.cafeOrdersCountEl) {
      this.cafeOrdersCountEl.textContent = `${this.gameState.stats.cafesOrdered || 0} ly`;
    }

    this.cafeDrinksGridEl.innerHTML = '';
    CAFE_DRINKS.forEach((drink) => {
      const canAfford = this.gameState.merit >= drink.cost;
      const card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML = `
        <div class="shop-card-top">
          <div class="shop-emoji">${drink.emoji}</div>
          <div>
            <div class="shop-name">${drink.name}</div>
            <div class="shop-level-tag">${drink.buff ? `${drink.buff.icon} ${drink.buff.label} (${drink.buff.duration}s)` : 'Buff tỉnh táo'}</div>
            <div class="shop-desc">${drink.desc}</div>
          </div>
        </div>
        <button type="button" class="btn-buy-upgrade" data-cafe-id="${drink.id}" data-cafe-cost="${drink.cost}" ${!canAfford ? 'disabled' : ''}>
          ☕ Gọi Ly Này • ${drink.cost.toLocaleString('vi-VN')} 🪷
        </button>
      `;
      this.cafeDrinksGridEl.appendChild(card);
    });
  }

  // === 4. VƯỜN THẢO DƯỢC TỰ TRỒNG ===
  openGardenModal() {
    if (!this.gardenModalEl) return;
    this.renderGardenModal();
    this.gardenModalEl.classList.remove('hidden');
  }

  renderGardenSeedPicker() {
    if (!this.gardenSeedPickerEl) return;
    this.gardenSeedPickerEl.innerHTML = '';
    HERB_SEEDS.forEach((seed) => {
      const isSelected = seed.id === this.selectedSeedId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `garden-seed-chip${isSelected ? ' active' : ''}`;
      btn.dataset.seedId = seed.id;
      btn.innerHTML = `
        <strong>${seed.emoji} ${seed.name}</strong>
        <small>Giá: ${seed.cost} 🪷 • ${seed.growSec}s • +${seed.yieldHerbs} 🌿 &amp; +${seed.meritReward} 🪷</small>
      `;
      this.gardenSeedPickerEl.appendChild(btn);
    });
  }

  renderGardenModal() {
    if (!this.gardenPlotsGridEl) return;
    if (this.gardenMeritEl) {
      this.gardenMeritEl.textContent = `🪷 ${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    }
    if (this.gardenHerbEl) {
      this.gardenHerbEl.textContent = `🌿 ${this.gameState.herbs || 0}`;
    }
    this.renderGardenSeedPicker();

    const selectedSeed = HERB_SEEDS.find((s) => s.id === this.selectedSeedId) || HERB_SEEDS[0];
    this.gardenPlotsGridEl.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const info = this.gameState.getHerbPlotInfo(i);
      this.gardenPrevStates[i] = info.state;
      const card = document.createElement('div');
      card.className = `garden-plot-card${info.state === 'ready' ? ' plot-ready' : ''}`;

      if (info.state === 'empty') {
        const canAfford = selectedSeed && this.gameState.merit >= selectedSeed.cost;
        card.innerHTML = `
          <div class="garden-plot-head">
            <span class="garden-plot-title">🪴 Luống Đất #${i + 1}</span>
            <span class="garden-plot-status">Đất trống</span>
          </div>
          <button type="button" class="btn-buy-upgrade" data-garden-plant="${i}" ${!canAfford ? 'disabled' : ''}>
            🌱 Gieo ${selectedSeed ? selectedSeed.name : 'Hạt'} (${selectedSeed ? selectedSeed.cost : 0} 🪷)
          </button>
        `;
      } else if (info.state === 'growing') {
        card.innerHTML = `
          <div class="garden-plot-head">
            <span class="garden-plot-title">${info.seed ? info.seed.emoji : '🌱'} ${info.seed ? info.seed.name : 'Đang lớn'}</span>
            <span class="garden-plot-status" data-garden-timer-for="${i}">⏳ Còn ${Math.ceil(info.remainingSec)}s</span>
          </div>
          <button type="button" class="btn-buy-upgrade" disabled>🌿 Đang nảy mầm...</button>
        `;
      } else {
        card.innerHTML = `
          <div class="garden-plot-head">
            <span class="garden-plot-title">✨ ${info.seed ? info.seed.emoji : '🌿'} ${info.seed ? info.seed.name : 'Thảo Dược'}</span>
            <span class="garden-plot-status">Sẵn sàng thu hoạch!</span>
          </div>
          <button type="button" class="btn-buy-upgrade btn-buy-herb" data-garden-harvest="${i}">
            🧺 Thu Hoạch (+${info.seed ? info.seed.yieldHerbs : 1} 🌿)
          </button>
        `;
      }
      this.gardenPlotsGridEl.appendChild(card);
    }
  }

  updateGardenTimersInPlace() {
    if (!this.gardenModalEl || this.gardenModalEl.classList.contains('hidden')) return;
    let stateTransitioned = false;
    for (let i = 0; i < 4; i++) {
      const info = this.gameState.getHerbPlotInfo(i);
      if (info.state !== this.gardenPrevStates[i]) {
        stateTransitioned = true;
      } else if (info.state === 'growing') {
        const el = this.gardenPlotsGridEl && this.gardenPlotsGridEl.querySelector(`[data-garden-timer-for="${i}"]`);
        if (el) el.textContent = `⏳ Còn ${Math.ceil(info.remainingSec)}s`;
      }
    }
    if (stateTransitioned) {
      this.renderGardenModal();
    }
  }

  renderShopItems() {
    this.shopBalanceEl.textContent = `🪷 ${Math.floor(this.gameState.merit).toLocaleString('vi-VN')}`;
    this.shopGridEl.innerHTML = '';

    // Tab 4: Tủ Pháp Khí & Công Thức Bí Truyền (Collection & Combo Set Perks)
    if (this.activeShopTab === 'collection') {
      const compAll = SHOP_ITEMS.filter((i) => i.category === 'companion');
      const accAll = SHOP_ITEMS.filter((i) => i.category === 'accessory');
      const tmpAll = SHOP_ITEMS.filter((i) => i.category === 'temple');
      const compOwn = compAll.filter((i) => this.gameState.isUnlocked(i.id)).length;
      const accOwn = accAll.filter((i) => this.gameState.isUnlocked(i.id)).length;
      const tmpOwn = tmpAll.filter((i) => this.gameState.isUnlocked(i.id)).length;
      const mktOwn = (this.gameState.collectedMarketItems?.size || 0) + (this.gameState.cookedRecipes?.size || 0);
      const mktAll = MARKET_ITEMS.length + VEG_RECIPES.length;

      const summary = document.createElement('div');
      summary.className = 'collection-summary-row';
      summary.innerHTML = `
        <div class="stat-pill"><span>🐉 Đệ Tử &amp; Long</span><strong>${compOwn} / ${compAll.length}</strong></div>
        <div class="stat-pill"><span>✨ Phụ Kiện 3D</span><strong>${accOwn} / ${accAll.length}</strong></div>
        <div class="stat-pill"><span>🏯 Cảnh Chùa</span><strong>${tmpOwn} / ${tmpAll.length}</strong></div>
        <div class="stat-pill"><span>🥬 Chợ &amp; Bếp Chay</span><strong>${mktOwn} / ${mktAll}</strong></div>
      `;
      this.shopGridEl.appendChild(summary);

      COLLECTION_SETS.forEach((setDef) => {
        const active = setDef.check(this.gameState);
        const card = document.createElement('div');
        card.className = `shop-card${active ? ' unlocked' : ''}`;
        card.innerHTML = `
          <div class="shop-card-top">
            <div class="shop-emoji">${setDef.emoji}</div>
            <div>
              <div class="shop-name">${active ? '✅ ' : '🔒 '}${setDef.name}</div>
              <div class="shop-desc">${setDef.desc}</div>
              <span class="collection-perk-tag">${active ? '✨ ĐANG KÍCH HOẠT: ' : '🎁 Hiệu ứng bộ: '}${setDef.perkLabel}</span>
            </div>
          </div>
        `;
        this.shopGridEl.appendChild(card);
      });
      return;
    }

    const items = SHOP_ITEMS.filter((it) => it.category === this.activeShopTab);
    items.forEach((item) => {
      const unlocked = this.gameState.isUnlocked(item.id);
      const canAfford = this.gameState.merit >= item.cost;
      const isAccessory = item.category === 'accessory';
      const isCompanion = item.category === 'companion';
      const equipped =
        (isAccessory && this.gameState.isAccessoryEquipped(item.id)) ||
        (isCompanion && this.gameState.isCompanionEquipped(item.id));

      const card = document.createElement('div');
      card.className = `shop-card${unlocked ? ' unlocked' : ''}`;

      let btnText = `Thỉnh về • 🪷 ${item.cost} Công Đức`;
      let btnClass = 'btn-buy-upgrade';
      let disabledAttr = !canAfford ? 'disabled' : '';

      if (unlocked) {
        if (isAccessory || isCompanion) {
          btnText = equipped
            ? isCompanion
              ? '✓ Đang Đồng Hành (Bấm để nghỉ)'
              : '✓ Đang Đeo (Bấm để tháo)'
            : isCompanion
            ? 'Gọi Linh Thú Ra Sân'
            : 'Đeo Phụ Kiện Lên';
          btnClass = equipped ? 'btn-buy-upgrade' : 'btn-buy-upgrade btn-unequip';
          disabledAttr = '';
        } else {
          btnText = '✓ Đã Trang Hoàng';
          disabledAttr = 'disabled';
        }
      }

      card.innerHTML = `
        <div class="shop-card-top">
          <div class="shop-emoji">${item.emoji}</div>
          <div>
            <div class="shop-name">${item.name}</div>
            <div class="shop-desc">${item.desc}</div>
          </div>
        </div>
        <button type="button" class="${btnClass}" data-shop-id="${item.id}" ${!unlocked ? `data-shop-cost="${item.cost}"` : ''} ${disabledAttr}>${btnText}</button>
      `;
      this.shopGridEl.appendChild(card);
    });
  }

  showToast(message) {
    this.toastBannerEl.textContent = message;
    this.toastBannerEl.classList.remove('hidden');
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastBannerEl.classList.add('hidden');
    }, 3200);
  }

  showFloatingVerse(verseText) {
    this.floatingVerseEl.textContent = verseText;
    this.floatingVerseEl.classList.remove('hidden');
    this.floatingVerseEl.style.animation = 'none';
    void this.floatingVerseEl.offsetWidth;
    this.floatingVerseEl.style.animation = '';

    if (this.verseTimeout) clearTimeout(this.verseTimeout);
    this.verseTimeout = setTimeout(() => {
      this.floatingVerseEl.classList.add('hidden');
    }, 5200);
  }

  spawnWorldPopup(worldPos, text) {
    if (!this.camera) return;
    const projected = worldPos.clone().project(this.camera);
    if (projected.z > 1) return;

    const x = (projected.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-projected.y * 0.5 + 0.5) * window.innerHeight;

    const el = document.createElement('div');
    el.className = 'merit-popup';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    this.popupLayerEl.appendChild(el);

    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 1250);
  }
}
