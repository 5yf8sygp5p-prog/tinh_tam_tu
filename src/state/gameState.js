// src/state/gameState.js
// Centralized reactive state store with localStorage persistence, URL rival parsing,
// Multi-Zone tracking, Wild Herbs, Chợ Chay Relics, Koi MPS boost, Friend Temple Visits,
// Deadline Stress Burst, and Supabase-ready cloud sync hooks.

import {
  ZEN_RANKS,
  SHOP_ITEMS,
  COLLECTION_SETS,
  FARM_UPGRADES,
  MARKET_ITEMS,
  VEG_RECIPES,
  OFFERING_PACKAGES,
  ACHIEVEMENTS,
  NPC_ACTIVITIES,
  DEFAULT_RIVALS,
  createDailyQuests
} from '../config/gameData.js';

const STORAGE_KEY = 'tinh_tam_tu_save_v6';

export class GameState {
  constructor() {
    this.playerName = 'Tiểu Sa Di';
    this.merit = 85;
    this.totalMerit = 85;
    this.zenXp = 0;
    this.day = 1;
    this.bestChallengeScore = 0;

    // Multi-Zone & New Economy State
    this.currentZone = 'courtyard'; // 'courtyard' | 'mountain' | 'market'
    this.herbs = 2;                 // Thảo Dược Núi hái trên Đường Leo Núi
    this.relicMpsBonus = 0;         // MPS vĩnh viễn từ Pháp Khí Chợ Chay
    this.relicPctBonus = 0;         // % Công Đức vĩnh viễn từ Mảnh Xá Lợi Chợ Chay

    // Friend Temple Visit State
    this.visitingFriend = null;     // null | { id, name, score, rankTitle, decor, incenseDone, sweepDone }
    this.visitLog = [];             // [{ friendName, action, time }]
    this.dailyVisitedActions = {};  // { friendId: { incense: bool, sweep: bool } }

    this.xaLoiCount = 0;
    this.bossesDefeated = 0;
    this.triggeredBossMilestones = new Set();

    this.bodhiLevel = 0;
    this.koiGrowthLevel = 0;
    this.brewedTeaCount = 1;

    this.stats = {
      totalChants: 0,
      totalLeavesSwept: 0,
      zenMoments: 0,
      cloudFlights: 0,
      teasBrewed: 0,
      dishesCooked: 0,
      auditsPassed: 0,
      offeringsMade: 0,
      calligraphyDone: 0,
      blessingOrbsCollected: 0,
      decorPlaced: 0,
      fortunesDrawn: 0,
      photosTaken: 0,
      econWorships: 0,
      herbsCollected: 0
    };
    this.collectedMarketItems = new Set();
    this.cookedRecipes = new Set();
    this.unlockedAchievements = new Set();
    this.placedDecorations = [];

    this.unlockedItems = new Set();
    this.equippedAccessories = {
      monk_halo: false,
      cool_sunglasses: false,
      golden_broom: false,
      tang_crown: false,
      zen_staff: false,
      jade_rosary_aura: false
    };
    this.equippedCompanions = {
      companion_junior: false,
      companion_dragon: false
    };

    this.farmLevels = {
      rosary: 0,
      flower_offering: 0,
      oil_lamp: 0,
      fellow_monks: 0
    };
    this.quests = createDailyQuests();
    this.rivals = DEFAULT_RIVALS.map((r) => ({ ...r }));

    this.feverCharge = 0;
    this.feverTimer = 0;
    this.activeBuffs = [];

    // 30s Challenge & 15s Deadline Stress Burst
    this.challengeActive = false;
    this.challengeTimer = 0;
    this.challengeScore = 0;

    this.deadlineBurstActive = false;
    this.deadlineBurstTimer = 0;
    this.deadlineBurstHits = 0;

    this.friendChallenger = null;
    this.passiveAccum = 0;
    this.rivalTickAccum = 0;
    this.uiTickAccum = 0;
    this.lastRankPosition = null;

    this.listeners = new Set();
    this.cloudSyncAdapter = null;

    this.load();
    this.parseChallengerFromURL();
    this.lastRankPosition = this.getPlayerLeaderboardRank();
  }

  setCloudSyncAdapter(adapter) {
    this.cloudSyncAdapter = adapter;
  }

  exportCloudSnapshot() {
    return {
      playerName: this.playerName,
      merit: Math.floor(this.merit),
      totalMerit: Math.floor(this.totalMerit),
      zenXp: Math.floor(this.zenXp),
      day: this.day,
      bestChallengeScore: Math.floor(this.bestChallengeScore),
      herbs: this.herbs,
      relicMpsBonus: this.relicMpsBonus,
      relicPctBonus: this.relicPctBonus,
      visitLog: this.visitLog.slice(0, 12),
      dailyVisitedActions: this.dailyVisitedActions,
      xaLoiCount: this.xaLoiCount,
      bossesDefeated: this.bossesDefeated,
      bodhiLevel: this.bodhiLevel,
      koiGrowthLevel: this.koiGrowthLevel,
      brewedTeaCount: this.brewedTeaCount,
      stats: { ...this.stats },
      collectedMarketItems: Array.from(this.collectedMarketItems),
      cookedRecipes: Array.from(this.cookedRecipes),
      unlockedAchievements: Array.from(this.unlockedAchievements),
      placedDecorations: [...this.placedDecorations],
      triggeredBossMilestones: Array.from(this.triggeredBossMilestones),
      unlockedItems: Array.from(this.unlockedItems),
      equippedAccessories: { ...this.equippedAccessories },
      equippedCompanions: { ...this.equippedCompanions },
      farmLevels: { ...this.farmLevels },
      quests: this.quests,
      updatedAt: new Date().toISOString()
    };
  }

  importCloudSnapshot(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return;
    this.applySavedPayload(snapshot);
    this.save(false);
    this.emit({ type: 'cloud_sync' });
  }

  parseChallengerFromURL() {
    try {
      const params = new URLSearchParams(window.location.search);
      const rivalName = params.get('rival');
      const rivalScore = parseInt(params.get('score') || '0', 10);
      const rivalBest30 = parseInt(params.get('best30') || '0', 10);
      if (rivalName && rivalScore > 0) {
        this.friendChallenger = {
          id: 'friend_challenger',
          name: rivalName.slice(0, 22),
          score: rivalScore,
          best30: rivalBest30,
          rate: 0,
          isFriend: true,
          rankTitle: '⚔️ Bạn Thách Đấu',
          decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree']
        };
      }
    } catch (_) {}
  }

  applySavedPayload(p) {
    if (typeof p.playerName === 'string' && p.playerName.trim()) {
      this.playerName = p.playerName.trim().slice(0, 22);
    }
    if (typeof p.merit === 'number') this.merit = p.merit;
    if (typeof p.totalMerit === 'number') this.totalMerit = Math.max(p.merit || 0, p.totalMerit);
    if (typeof p.zenXp === 'number') this.zenXp = p.zenXp;
    if (typeof p.day === 'number') this.day = p.day;
    if (typeof p.bestChallengeScore === 'number') this.bestChallengeScore = p.bestChallengeScore;
    if (typeof p.herbs === 'number') this.herbs = p.herbs;
    if (typeof p.relicMpsBonus === 'number') this.relicMpsBonus = p.relicMpsBonus;
    if (typeof p.relicPctBonus === 'number') this.relicPctBonus = p.relicPctBonus;
    if (Array.isArray(p.visitLog)) this.visitLog = p.visitLog;
    if (p.dailyVisitedActions && typeof p.dailyVisitedActions === 'object') {
      this.dailyVisitedActions = p.dailyVisitedActions;
    }
    if (typeof p.xaLoiCount === 'number') this.xaLoiCount = p.xaLoiCount;
    if (typeof p.bossesDefeated === 'number') this.bossesDefeated = p.bossesDefeated;
    if (typeof p.bodhiLevel === 'number') this.bodhiLevel = p.bodhiLevel;
    if (typeof p.koiGrowthLevel === 'number') this.koiGrowthLevel = p.koiGrowthLevel;
    if (typeof p.brewedTeaCount === 'number') this.brewedTeaCount = p.brewedTeaCount;
    if (p.stats && typeof p.stats === 'object') this.stats = { ...this.stats, ...p.stats };
    if (Array.isArray(p.collectedMarketItems)) this.collectedMarketItems = new Set(p.collectedMarketItems);
    if (Array.isArray(p.cookedRecipes)) this.cookedRecipes = new Set(p.cookedRecipes);
    if (Array.isArray(p.unlockedAchievements)) this.unlockedAchievements = new Set(p.unlockedAchievements);
    if (Array.isArray(p.placedDecorations)) this.placedDecorations = p.placedDecorations;
    if (Array.isArray(p.triggeredBossMilestones)) {
      this.triggeredBossMilestones = new Set(p.triggeredBossMilestones);
    }
    if (Array.isArray(p.unlockedItems)) {
      this.unlockedItems = new Set(
        p.unlockedItems.filter((id) => id !== 'companion_cat' && id !== 'companion_turtle')
      );
    }
    if (p.equippedAccessories && typeof p.equippedAccessories === 'object') {
      this.equippedAccessories = { ...this.equippedAccessories, ...p.equippedAccessories };
    }
    if (p.equippedCompanions && typeof p.equippedCompanions === 'object') {
      const cleaned = { ...this.equippedCompanions, ...p.equippedCompanions };
      delete cleaned.companion_cat;
      delete cleaned.companion_turtle;
      this.equippedCompanions = cleaned;
    }
    if (p.farmLevels && typeof p.farmLevels === 'object') {
      this.farmLevels = { ...this.farmLevels, ...p.farmLevels };
    }
    if (Array.isArray(p.quests) && p.quests.length === 4 && p.quests.some((q) => q.id === 'offering_or_cook')) {
      this.quests = p.quests;
    } else {
      this.quests = createDailyQuests();
    }
    if (Array.isArray(p.rivals) && p.rivals.length > 0) {
      const savedById = new Map(p.rivals.map((r) => [r.id, r]));
      this.rivals = DEFAULT_RIVALS.map((def) => {
        const old = savedById.get(def.id);
        return old ? { ...def, score: Math.max(def.score, old.score || 0) } : { ...def };
      });
    }
  }

  load() {
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem('tinh_tam_tu_save_v5') ||
        localStorage.getItem('tinh_tam_tu_save_v4') ||
        localStorage.getItem('tinh_tam_tu_save_v3');
      if (!raw) return;
      this.applySavedPayload(JSON.parse(raw));
    } catch (_) {}
  }

  save(triggerCloud = true) {
    try {
      const payload = { ...this.exportCloudSnapshot(), rivals: this.rivals };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      if (triggerCloud && this.cloudSyncAdapter && typeof this.cloudSyncAdapter.push === 'function') {
        this.cloudSyncAdapter.push(payload);
      }
    } catch (_) {}
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(event = { type: 'update' }) {
    if (event.type !== 'tick') this.save();
    for (const fn of this.listeners) fn(this, event);
  }

  setPlayerName(name) {
    const clean = (name || '').trim().slice(0, 22);
    this.playerName = clean || 'Tiểu Sa Di';
    this.emit({ type: 'name_change', name: this.playerName });
  }

  // === ZONE & HERBS & CHỢ CHAY ===
  setZone(zoneId) {
    if (this.currentZone === zoneId) return;
    this.currentZone = zoneId;
    this.emit({ type: 'zone_change', zone: zoneId });
  }

  collectHerb(amount = 1, label = 'Thảo Dược Núi') {
    this.herbs += amount;
    const meritGain = Math.round(18 * amount * this.getTotalMultiplier());
    this.addReward(meritGain, 10 * amount, `Hái ${label}`);
    this.advanceQuest('mountain_zen', 1);
    this.recordStat('herbsCollected', amount);
    return meritGain;
  }

  purchaseMarketItem(itemId, payWithHerbs = false) {
    const item = MARKET_ITEMS.find((it) => it.id === itemId);
    if (!item) return false;

    if (payWithHerbs) {
      if (this.herbs < item.herbCost) return false;
      this.herbs -= item.herbCost;
    } else {
      if (this.merit < item.meritCost) return false;
      this.merit -= item.meritCost;
    }

    if (item.id === 'veg_bao') {
      const gain = Math.round(95 * this.getTotalMultiplier());
      this.addReward(gain, 45, 'Thưởng thức Bánh Bao Chay');
    } else if (item.id === 'lingzhi_pho') {
      this.addTempBuff({
        id: 'market_pho',
        label: 'Phở Chay Linh Chi (x2 Công Đức)',
        icon: '🍜',
        duration: 35,
        meritMult: 2,
        goldenAura: true
      });
    } else if (item.id === 'mountain_tea_pack') {
      this.brewedTeaCount += 2;
      this.addTempBuff({
        id: 'market_tea',
        label: 'Trà Tuyết Shan (x2 Niệm Phật)',
        icon: '🍵',
        duration: 30,
        chantMult: 2
      });
    } else if (item.id === 'agarwood_relic') {
      this.relicMpsBonus += 6;
    } else if (item.id === 'ancient_sarira_shard') {
      this.relicPctBonus += 10;
      this.addReward(50, 220, 'Thỉnh Mảnh Xá Lợi Cổ Tự');
    } else if (item.id === 'tofu_sichuan_box') {
      const gain = Math.round(120 * this.getTotalMultiplier());
      this.feverCharge = Math.min(100, this.feverCharge + 50);
      this.addReward(gain, 40, 'Thưởng thức Đậu Hũ Tứ Xuyên Chay');
    } else if (item.id === 'soy_sauce_elixir') {
      this.addTempBuff({
        id: 'market_soy',
        label: 'Tương Cổ Truyền (x2 Vái Lạy)',
        icon: '🍶',
        duration: 40,
        chantMult: 2,
        meritMult: 1.35
      });
    } else if (item.id === 'iron_wok_relic') {
      this.relicMpsBonus += 8;
    }

    this.collectedMarketItems.add(item.id);
    this.emit({ type: 'market_buy', item, payWithHerbs });
    return true;
  }

  completeVegCooking(recipeId, stars = 3, offerToUltraman = false) {
    const recipe = VEG_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return null;
    if (recipe.herbCost > 0) {
      if (this.herbs < recipe.herbCost) return null;
      this.herbs -= recipe.herbCost;
    }

    const starMult = stars >= 3 ? 1.45 : stars === 2 ? 1.15 : 0.9;
    const offerMult = offerToUltraman ? 1.3 : 1.0;
    const gain = Math.round(recipe.baseMerit * starMult * offerMult * this.getTotalMultiplier());
    const xpGain = Math.round(recipe.baseXp * starMult);

    this.addReward(
      gain,
      xpGain,
      offerToUltraman ? `Cúng dường ${recipe.name}` : `Nấu ${recipe.name} (${stars}⭐)`
    );
    if (recipe.teaBonus) {
      this.brewedTeaCount += recipe.teaBonus;
    }
    if (recipe.buff) {
      this.addTempBuff(recipe.buff);
    }
    this.cookedRecipes.add(recipe.id);
    this.recordStat('teasBrewed', 1);
    this.recordStat('dishesCooked', 1);
    this.advanceQuest('offering_or_cook', 1);
    this.emit({ type: 'dish_cooked', recipe, gain, stars, offerToUltraman });
    return { recipe, gain, stars, offerToUltraman };
  }

  // === CÚNG DƯỜNG HÒM CÔNG ĐỨC (THAY THẾ LẮC QUẺ) ===
  makeOffering(pkgId) {
    const pkg = OFFERING_PACKAGES.find((p) => p.id === pkgId);
    if (!pkg || this.merit < pkg.cost) return null;
    this.merit -= pkg.cost;
    this.zenXp += pkg.xpGain * this.getPrestigeMultiplier() * this.getXpBuffMultiplier();
    if (pkg.mpsBonus > 0) this.relicMpsBonus += pkg.mpsBonus;
    if (pkg.buff) this.addTempBuff(pkg.buff);
    this.recordStat('offeringsMade', 1);
    this.advanceQuest('offering_or_cook', 1);
    this.emit({ type: 'offering_done', pkg });
    return pkg;
  }

  // === VIẾT THƯ PHÁP CẦU AN BÊN HỒ SEN ===
  completeCalligraphy(setTitle) {
    const gain = Math.round(115 * this.getTotalMultiplier());
    this.addReward(gain, 55, `Viết thư pháp "${setTitle}"`);
    this.addTempBuff({
      id: 'calligraphy_zen',
      label: 'Bút Pháp Thanh Tịnh (x1.5 Công Đức)',
      icon: '🖌️',
      duration: 28,
      meritMult: 1.5
    });
    this.advanceQuest('mountain_zen', 1);
    this.recordStat('zenMoments', 1);
    this.recordStat('calligraphyDone', 1);
    this.emit({ type: 'calligraphy_done', setTitle, gain });
    return gain;
  }

  // === FRIEND TEMPLE VISIT ("THĂM CHÙA BẠN BÈ") ===
  getFriendTempleByCode(rawCode) {
    const clean = (rawCode || '').trim();
    if (!clean) return null;

    // Nếu trùng tên rival có sẵn hoặc bạn thách đấu
    const board = this.getLeaderboard().filter((e) => !e.isPlayer);
    const match = board.find(
      (e) => e.name.toLowerCase() === clean.toLowerCase() || e.id.toLowerCase() === clean.toLowerCase()
    );
    if (match) {
      return {
        id: match.id,
        name: match.name,
        score: match.score,
        rankTitle: match.rankTitle,
        decor: match.decor || ['koi_fish', 'lanterns', 'incense_burner']
      };
    }

    // Hoặc tạo ngay ngôi chùa từ mã/tên bạn bè nhập tay
    let hash = 0;
    for (let i = 0; i < clean.length; i++) hash = (hash * 31 + clean.charCodeAt(i)) % 10000;
    const score = 450 + (hash % 8500);
    const rankIdx = Math.min(ZEN_RANKS.length - 1, Math.floor(score / 1200));
    return {
      id: `friend_${clean.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      name: clean.slice(0, 22),
      score,
      rankTitle: ZEN_RANKS[rankIdx].title,
      decor: ['koi_fish', 'lanterns', ...(hash % 2 === 0 ? ['incense_burner', 'sacred_tree'] : [])]
    };
  }

  startVisitingFriend(friendObj) {
    if (!friendObj) return;
    if (!this.dailyVisitedActions[friendObj.id]) {
      this.dailyVisitedActions[friendObj.id] = { incense: false, sweep: false };
    }
    this.visitingFriend = { ...friendObj };
    this.currentZone = 'courtyard';
    this.recordStat('herbsCollected', 1); // Tính vào tiến độ Hành Giả Thập Phương
    this.emit({ type: 'visit_start', friend: this.visitingFriend });
  }

  leaveFriendTemple() {
    if (!this.visitingFriend) return;
    const prev = this.visitingFriend;
    this.visitingFriend = null;
    this.emit({ type: 'visit_end', friend: prev });
  }

  performFriendVisitAction(actionType) {
    if (!this.visitingFriend) return { ok: false, reason: 'not_visiting' };
    const fid = this.visitingFriend.id;
    const rec = this.dailyVisitedActions[fid] || { incense: false, sweep: false };
    this.dailyVisitedActions[fid] = rec;

    if (rec[actionType]) return { ok: false, reason: 'already_done' };
    rec[actionType] = true;

    const isIncense = actionType === 'incense';
    const baseMerit = isIncense ? 55 : 48;
    const gain = Math.round(baseMerit * this.getTotalMultiplier());
    this.addReward(gain, isIncense ? 25 : 20, isIncense ? 'Thắp hương chúc phúc bạn bè' : 'Quét lá giúp chùa bạn');

    this.visitLog.unshift({
      friendName: this.visitingFriend.name,
      action: isIncense ? '🕯️ Thắp hương chúc phúc' : '🧹 Quét lá giúp sân chùa',
      merit: gain,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    });
    if (this.visitLog.length > 10) this.visitLog.pop();

    this.emit({ type: 'visit_action', actionType, gain, friend: this.visitingFriend });
    return { ok: true, gain };
  }

  getFriendVisitStatus(friendId) {
    return this.dailyVisitedActions[friendId] || { incense: false, sweep: false };
  }

  // === MULTIPLIERS, PRESTIGE & ACHIEVEMENTS ===
  getPrestigeMultiplier() {
    return 1 + this.xaLoiCount * 0.5;
  }

  canPrestige() {
    return this.getCurrentRankInfo().index >= ZEN_RANKS.length - 1;
  }

  performPrestige() {
    if (!this.canPrestige()) return false;
    this.xaLoiCount += 1;
    this.merit = 100 * this.xaLoiCount;
    this.zenXp = 0;
    this.day = 1;
    this.farmLevels = { rosary: 0, flower_offering: 0, oil_lamp: 0, fellow_monks: 0 };
    this.quests = createDailyQuests();
    this.triggeredBossMilestones.clear();
    this.emit({ type: 'prestige', xaLoiCount: this.xaLoiCount, mult: this.getPrestigeMultiplier() });
    return true;
  }

  addTempBuff(buffConfig) {
    const idx = this.activeBuffs.findIndex((b) => b.id === buffConfig.id);
    const entry = {
      id: buffConfig.id,
      label: buffConfig.label,
      icon: buffConfig.icon || '✨',
      remaining: buffConfig.duration || 25,
      meritMult: buffConfig.meritMult || 1,
      chantMult: buffConfig.chantMult || 1,
      mpsBonusPct: buffConfig.mpsBonusPct || 0,
      xpMult: typeof buffConfig.xpMult === 'number' ? buffConfig.xpMult : 1,
      autoSweep: Boolean(buffConfig.autoSweep),
      goldenAura: Boolean(buffConfig.goldenAura)
    };
    if (idx >= 0) this.activeBuffs[idx] = entry;
    else this.activeBuffs.push(entry);
    this.emit({ type: 'buff_change', buff: entry });
  }

  getXpBuffMultiplier() {
    let m = 1;
    this.activeBuffs.forEach((b) => {
      if (b.remaining > 0 && typeof b.xpMult === 'number' && b.xpMult !== 1) m *= b.xpMult;
    });
    return m;
  }

  hasAutoSweepBuff() {
    return this.activeBuffs.some((b) => b.autoSweep && b.remaining > 0);
  }

  hasGoldenAuraBuff() {
    return this.activeBuffs.some((b) => b.goldenAura && b.remaining > 0);
  }

  getChantExtraMultiplier() {
    let m = 1;
    this.activeBuffs.forEach((b) => {
      if (b.remaining > 0 && b.chantMult > 1) m *= b.chantMult;
    });
    return m;
  }

  getAchievementBonusPct() {
    return this.relicPctBonus;
  }

  getAchievementBonusMultiplier() {
    return 1 + this.getAchievementBonusPct() / 100;
  }

  getStatValue(statKey) {
    if (statKey === 'totalMeritCheck') return Math.floor(this.totalMerit);
    if (statKey === 'bossesDefeated') return this.bossesDefeated;
    return this.stats[statKey] || 0;
  }

  recordStat(statKey, delta = 1) {
    if (Object.prototype.hasOwnProperty.call(this.stats, statKey)) {
      this.stats[statKey] += delta;
    }
  }

  checkAchievements() {
    // Hệ thống Thành Tựu đã được gỡ bỏ theo yêu cầu.
  }

  getActiveCollectionSets() {
    return COLLECTION_SETS.filter((setDef) => setDef.check(this));
  }

  getCollectionBonuses() {
    let meritPct = 0;
    let mpsPct = 0;
    let mpsBonus = 0;
    this.getActiveCollectionSets().forEach((s) => {
      meritPct += s.meritPct || 0;
      mpsPct += s.mpsPct || 0;
      mpsBonus += s.mpsBonus || 0;
    });
    return { meritPct, mpsPct, mpsBonus };
  }

  getTotalMultiplier() {
    const colBonus = this.getCollectionBonuses();
    let mult = this.getPrestigeMultiplier() * this.getAchievementBonusMultiplier() * (1 + colBonus.meritPct);
    if (this.isAccessoryEquipped('cool_sunglasses')) mult *= 1.1;
    if (this.isAccessoryEquipped('monk_halo')) mult *= 1.15;
    if (this.isAccessoryEquipped('tang_crown')) mult *= 1.25;
    if (this.isAccessoryEquipped('zen_staff')) mult *= 1.2;
    if (this.isUnlocked('jade_bell_tower')) mult *= 1.2;
    if (this.feverTimer > 0) mult *= 3;
    if (this.challengeActive) mult *= 2;
    if (this.deadlineBurstActive) mult *= 2;
    this.activeBuffs.forEach((b) => {
      if (b.remaining > 0 && b.meritMult > 1) mult *= b.meritMult;
    });
    return mult;
  }

  getSweepMultiplier() {
    let bonus = 1.0;
    if (this.isAccessoryEquipped('golden_broom')) bonus += 0.3;
    return this.getTotalMultiplier() * bonus;
  }

  getMeritPerSecond() {
    // Cây Bồ Đề (+3/cấp) + Cá Koi lớn (+1.5/cấp) + Pháp Khí Chợ Chay/Cúng Dường + Bộ Tủ Pháp Khí + Cảnh Chùa 3D + Farm Upgrades
    const colBonus = this.getCollectionBonuses();
    let baseRate = this.bodhiLevel * 3 + this.koiGrowthLevel * 1.5 + this.relicMpsBonus + colBonus.mpsBonus;
    if (this.isCompanionEquipped('companion_dragon')) baseRate += 20;
    if (this.isAccessoryEquipped('zen_staff')) baseRate += 15;
    if (this.isUnlocked('koi_fish')) baseRate += 5;
    if (this.isUnlocked('lanterns')) baseRate += 8;
    if (this.isUnlocked('incense_burner')) baseRate += 12;
    if (this.isUnlocked('sacred_tree')) baseRate += 15;
    if (this.isUnlocked('stone_lions')) baseRate += 25;
    if (this.isUnlocked('golden_lotus_fountain')) baseRate += 40;
    if (this.isUnlocked('cherry_blossoms')) baseRate += 50;
    if (this.isUnlocked('jade_bell_tower')) baseRate += 80;
    FARM_UPGRADES.forEach((u) => {
      baseRate += (this.farmLevels[u.id] || 0) * u.perSecBonus;
    });
    let mpsPctBonus = colBonus.mpsPct;
    this.activeBuffs.forEach((b) => {
      if (b.remaining > 0 && b.mpsBonusPct > 0) mpsPctBonus += b.mpsBonusPct;
    });
    return baseRate * (1 + mpsPctBonus);
  }

  getFarmLevel(id) {
    return this.farmLevels[id] || 0;
  }

  getFarmUpgradeCost(upgradeDef) {
    return Math.round(upgradeDef.baseCost * Math.pow(upgradeDef.costScale, this.getFarmLevel(upgradeDef.id)));
  }

  getFarmBonusPerAction() {
    let bonus = 0;
    FARM_UPGRADES.forEach((u) => {
      bonus += (this.farmLevels[u.id] || 0) * u.perTapBonus;
    });
    return bonus;
  }

  getCurrentRankInfo() {
    let currentIndex = 0;
    for (let i = 0; i < ZEN_RANKS.length; i++) {
      if (this.zenXp >= ZEN_RANKS[i].minXp) currentIndex = i;
    }
    const current = ZEN_RANKS[currentIndex];
    const next = ZEN_RANKS[currentIndex + 1] || null;
    let progressPct = 100;
    if (next) {
      const span = next.minXp - current.minXp;
      progressPct = Math.min(100, Math.max(0, ((this.zenXp - current.minXp) / span) * 100));
    }
    return {
      index: currentIndex,
      title: current.title,
      nextTitle: next ? next.title : null,
      nextMinXp: next ? next.minXp : current.minXp,
      progressPct
    };
  }

  getLeaderboard() {
    const entries = this.rivals.map((r) => ({ ...r, score: Math.floor(r.score), isPlayer: false }));
    if (this.friendChallenger) entries.push({ ...this.friendChallenger, isPlayer: false });

    const xaLoiSuffix = this.xaLoiCount > 0 ? ` • 💎${this.xaLoiCount}` : '';
    entries.push({
      id: 'player',
      name: this.playerName,
      score: Math.floor(this.totalMerit),
      rankTitle: `${this.getCurrentRankInfo().title}${xaLoiSuffix}`,
      isPlayer: true
    });

    entries.sort((a, b) => b.score - a.score);
    return entries.map((item, idx) => ({ ...item, position: idx + 1 }));
  }

  getPlayerLeaderboardRank() {
    const board = this.getLeaderboard();
    const me = board.find((e) => e.isPlayer);
    return me ? me.position : board.length;
  }

  checkLeaderboardOvertake() {
    const newPos = this.getPlayerLeaderboardRank();
    if (this.lastRankPosition !== null && newPos < this.lastRankPosition) {
      this.emit({ type: 'leaderboard_up', newPos });
    }
    this.lastRankPosition = newPos;
  }

  spendMerit(amount) {
    if (this.merit < amount) return false;
    this.merit -= amount;
    this.emit({ type: 'spend', amount });
    return true;
  }

  addReward(meritDelta = 0, xpDelta = 0, reason = '', silent = false) {
    const prevRank = this.getCurrentRankInfo().index;
    const xpScaled = xpDelta * this.getPrestigeMultiplier() * this.getXpBuffMultiplier();
    this.merit += meritDelta;
    this.totalMerit += meritDelta;
    this.zenXp += xpScaled;

    if (this.challengeActive && meritDelta > 0) this.challengeScore += meritDelta;

    const newRankInfo = this.getCurrentRankInfo();
    if (!silent) this.emit({ type: 'reward', meritDelta, xpDelta: xpScaled, reason });

    if (newRankInfo.index > prevRank) {
      this.emit({ type: 'rank_up', rankTitle: newRankInfo.title, rankIndex: newRankInfo.index });
      if (
        (newRankInfo.index === 2 || newRankInfo.index === 4 || newRankInfo.index === 6) &&
        !this.triggeredBossMilestones.has(newRankInfo.index)
      ) {
        this.triggeredBossMilestones.add(newRankInfo.index);
        this.emit({ type: 'boss_milestone', rankTitle: newRankInfo.title });
      }
    }

    this.checkLeaderboardOvertake();
    this.checkAchievements();
  }

  waterBodhiTree() {
    if (this.bodhiLevel >= 20) {
      const gain = Math.round(35 * this.getTotalMultiplier());
      this.addReward(gain, 15, 'Chăm sóc Cây Bồ Đề đại thụ');
      return { leveledUp: false, level: this.bodhiLevel, gain };
    }
    this.bodhiLevel += 1;
    const gain = Math.round(20 * this.getTotalMultiplier());
    this.addReward(gain, 18, 'Tưới nước Cây Bồ Đề');
    this.emit({ type: 'bodhi_grow', level: this.bodhiLevel });
    return { leveledUp: true, level: this.bodhiLevel, gain };
  }

  feedKoiPond(isNight = false) {
    const grew = this.koiGrowthLevel < 12;
    if (grew) this.koiGrowthLevel += 1;
    const base = isNight ? 32 : 20;
    const gain = Math.round(base * this.getTotalMultiplier());
    this.addReward(gain, 12, isNight ? 'Thả hoa đăng & phóng sinh cá Koi' : 'Cho cá Koi ăn');
    this.emit({ type: 'koi_fed', level: this.koiGrowthLevel, isNight });
    return { grew, level: this.koiGrowthLevel, gain };
  }

  // Hỗ trợ spam F ngay cả khi đang vái lạy (+25% Thành Tâm Cầu Độ + bonus Rồng Con & Vòng Ngọc Bích!)
  performQuickChant(atSanctuaryBonus = false, isBowingAtAltar = false) {
    const base = (atSanctuaryBonus ? 4 : 2) + this.getFarmBonusPerAction();
    const altarWorshipMult = isBowingAtAltar ? 1.25 : 1.0;
    const dragonMult = this.isCompanionEquipped('companion_dragon') ? 1.4 : 1.0;
    const jadeMult = this.isAccessoryEquipped('jade_rosary_aura') ? 1.35 : 1.0;
    const mult = this.getTotalMultiplier() * this.getChantExtraMultiplier() * altarWorshipMult * dragonMult * jadeMult;
    const gained = Math.round(base * mult);

    if (this.feverTimer <= 0) {
      const chargeStep = (atSanctuaryBonus || isBowingAtAltar ? 7 : 5) * this.getChantExtraMultiplier();
      this.feverCharge = Math.min(100, this.feverCharge + chargeStep);
      if (this.feverCharge >= 100) {
        this.feverCharge = 0;
        this.feverTimer = 15 + this.getFarmLevel('oil_lamp') * 1.5;
        this.emit({ type: 'fever_start', duration: this.feverTimer });
      }
    }

    if (this.deadlineBurstActive) {
      this.deadlineBurstHits += 1;
    }

    this.addReward(gained, 1, isBowingAtAltar ? 'Thành Tâm Cầu Độ' : 'Niệm Phật tích công đức');
    this.advanceQuest('farm_chant', 1);
    this.recordStat('totalChants', 1);
    return gained;
  }

  startDeadlineBurst15s() {
    if (this.deadlineBurstActive) return;
    this.deadlineBurstActive = true;
    this.deadlineBurstTimer = 15.0;
    this.deadlineBurstHits = 0;
    this.emit({ type: 'deadline_burst_start' });
  }

  purchaseFarmUpgrade(upgradeId) {
    const def = FARM_UPGRADES.find((u) => u.id === upgradeId);
    if (!def) return false;
    const lv = this.getFarmLevel(upgradeId);
    if (lv >= def.maxLevel) return false;
    const cost = this.getFarmUpgradeCost(def);
    if (this.merit < cost) return false;

    this.merit -= cost;
    this.farmLevels[upgradeId] = lv + 1;
    this.emit({ type: 'farm_upgrade', upgrade: def, newLevel: lv + 1 });
    return true;
  }

  startChallenge30s() {
    if (this.challengeActive) return;
    this.challengeActive = true;
    this.challengeTimer = 30.0;
    this.challengeScore = 0;
    this.emit({ type: 'challenge_start' });
  }

  updatePassiveAndRivals(dt) {
    let timerChanged = false;
    let dataChanged = false;

    if (this.feverTimer > 0) {
      this.feverTimer = Math.max(0, this.feverTimer - dt);
      timerChanged = true;
    }

    if (this.activeBuffs.length > 0) {
      let expired = false;
      for (let i = this.activeBuffs.length - 1; i >= 0; i--) {
        this.activeBuffs[i].remaining -= dt;
        timerChanged = true;
        if (this.activeBuffs[i].remaining <= 0) {
          this.activeBuffs.splice(i, 1);
          expired = true;
        }
      }
      if (expired) this.emit({ type: 'buff_change' });
    }

    if (this.challengeActive) {
      this.challengeTimer -= dt;
      timerChanged = true;
      if (this.challengeTimer <= 0) {
        this.challengeActive = false;
        this.challengeTimer = 0;
        const score = Math.floor(this.challengeScore);
        const isNewBest = score > this.bestChallengeScore;
        if (isNewBest) this.bestChallengeScore = score;
        this.emit({ type: 'challenge_end', score, isNewBest });
      }
    }

    if (this.deadlineBurstActive) {
      this.deadlineBurstTimer -= dt;
      timerChanged = true;
      if (this.deadlineBurstTimer <= 0) {
        this.deadlineBurstActive = false;
        this.deadlineBurstTimer = 0;
        const hits = this.deadlineBurstHits;
        const bonus = Math.round((45 + hits * 4) * this.getTotalMultiplier());
        this.addReward(bonus, 40, 'Hoàn thành Xả Stress Deadline');
        this.emit({ type: 'deadline_burst_end', hits, bonus });
      }
    }

    const rate = this.getMeritPerSecond() * this.getTotalMultiplier();
    if (rate > 0) {
      this.passiveAccum += rate * dt;
      if (this.passiveAccum >= 1) {
        const whole = Math.floor(this.passiveAccum);
        this.passiveAccum -= whole;
        this.addReward(whole, whole * 0.15, 'Tự động tu tập', true);
        dataChanged = true;
      }
    }

    this.rivalTickAccum += dt;
    if (this.rivalTickAccum >= 2.5) {
      const elapsed = this.rivalTickAccum;
      this.rivalTickAccum = 0;
      this.rivals.forEach((r) => {
        r.score += r.rate * elapsed * (0.45 + Math.random() * 0.45);
        if (Math.random() < 0.08) {
          r.status = NPC_ACTIVITIES[Math.floor(Math.random() * NPC_ACTIVITIES.length)];
        }
      });
      this.lastRankPosition = this.getPlayerLeaderboardRank();
      dataChanged = true;
      this.save(false);
    }

    if (dataChanged) {
      this.passiveEmitAccum = (this.passiveEmitAccum || 0) + dt;
      if (this.passiveEmitAccum >= 0.25) {
        this.passiveEmitAccum = 0;
        this.emit({ type: 'passive_update' });
      }
    } else if (timerChanged) {
      this.uiTickAccum += dt;
      if (this.uiTickAccum >= 0.12) {
        this.uiTickAccum = 0;
        this.emit({ type: 'tick' });
      }
    }
  }

  advanceQuest(questId, amount = 1) {
    const quest = this.quests.find((q) => q.id === questId);
    if (!quest || quest.completed) return false;

    quest.progress = Math.min(quest.target, quest.progress + amount);
    if (quest.progress >= quest.target && !quest.completed) {
      quest.completed = true;
      const meritReward = Math.round(quest.rewardMerit * this.getPrestigeMultiplier());
      this.merit += meritReward;
      this.totalMerit += meritReward;
      const prevRank = this.getCurrentRankInfo().index;
      this.zenXp += quest.rewardXp * this.getPrestigeMultiplier();
      const newRank = this.getCurrentRankInfo();

      this.emit({ type: 'quest_complete', quest: { ...quest, rewardMerit: meritReward } });
      if (newRank.index > prevRank) {
        this.emit({ type: 'rank_up', rankTitle: newRank.title, rankIndex: newRank.index });
      }
      this.checkLeaderboardOvertake();
      return true;
    }

    this.emit({ type: 'quest_progress', quest });
    return false;
  }

  areAllQuestsCompleted() {
    return this.quests.every((q) => q.completed);
  }

  startNewDay() {
    this.day += 1;
    this.dailyVisitedActions = {};
    const bonusMerit = Math.round(80 * this.getPrestigeMultiplier());
    this.quests = createDailyQuests();
    this.addReward(bonusMerit, 45, 'Viên mãn công phu ngày mới');
    this.emit({ type: 'new_day', day: this.day, bonusMerit });
  }

  canAffordAnyShopItem() {
    return SHOP_ITEMS.some((item) => !this.unlockedItems.has(item.id) && this.merit >= item.cost);
  }

  canAffordAnyFarmUpgrade() {
    return FARM_UPGRADES.some(
      (u) => this.getFarmLevel(u.id) < u.maxLevel && this.merit >= this.getFarmUpgradeCost(u)
    );
  }

  isUnlocked(itemId) {
    return this.unlockedItems.has(itemId);
  }

  isAccessoryEquipped(itemId) {
    return this.unlockedItems.has(itemId) && Boolean(this.equippedAccessories[itemId]);
  }

  isCompanionEquipped(itemId) {
    return this.unlockedItems.has(itemId) && Boolean(this.equippedCompanions[itemId]);
  }

  toggleAccessoryEquip(itemId) {
    if (!this.unlockedItems.has(itemId)) return false;
    this.equippedAccessories[itemId] = !this.equippedAccessories[itemId];
    this.emit({ type: 'accessory_toggle', itemId, equipped: this.equippedAccessories[itemId] });
    return this.equippedAccessories[itemId];
  }

  toggleCompanionEquip(itemId) {
    if (!this.unlockedItems.has(itemId)) return false;
    this.equippedCompanions[itemId] = !this.equippedCompanions[itemId];
    this.emit({ type: 'companion_toggle', itemId, equipped: this.equippedCompanions[itemId] });
    return this.equippedCompanions[itemId];
  }

  purchaseItem(itemId) {
    const item = SHOP_ITEMS.find((it) => it.id === itemId);
    if (!item || this.unlockedItems.has(itemId)) return false;
    if (this.merit < item.cost) return false;

    this.merit -= item.cost;
    this.unlockedItems.add(itemId);
    if (item.category === 'accessory') this.equippedAccessories[itemId] = true;
    else if (item.category === 'companion') this.equippedCompanions[itemId] = true;
    this.emit({ type: 'shop_unlock', item });
    return true;
  }

  buildChallengeShareText() {
    const rankPos = this.getPlayerLeaderboardRank();
    const rankTitle = this.getCurrentRankInfo().title;
    const baseUrl =
      window.location.origin && window.location.origin.startsWith('http')
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://tinh-tam-tu.netlify.app/';
    const url = `${baseUrl}?rival=${encodeURIComponent(this.playerName)}&score=${Math.floor(
      this.totalMerit
    )}&best30=${Math.floor(this.bestChallengeScore)}`;
    const xaLoiStr = this.xaLoiCount > 0 ? ` • 💎 ${this.xaLoiCount} Xá Lợi` : '';
    return `🪷 Tịnh Tâm Tự — Đua Công Đức Tu Chùa 3D!\n🙏 Pháp danh: ${this.playerName} (${rankTitle}${xaLoiStr})\n🏆 Hạng #${rankPos} Bảng Vàng • Tổng Công Đức: ${Math.floor(
      this.totalMerit
    ).toLocaleString('vi-VN')} 🪷\n⚡ Kỷ lục Pháp Hội 30s: ${Math.floor(
      this.bestChallengeScore
    )} Công Đức\n⚔️ Vào chùa vượt mặt tôi ngay: ${url}`;
  }
}
