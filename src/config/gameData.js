// src/config/gameData.js
// Cấu hình tập trung: Pháp Vị, Cửa Hàng (Linh Thú, Phụ Kiện, Cảnh Chùa), Nâng Cấp Farm,
// Danh Hiệu Thành Tựu, Quẻ Xăm Tâm Linh, Bài Trí Sân Chùa, Khách Thập Phương & Bảng Vàng NPC.

export const ZEN_RANKS = [
  { title: 'Tiểu Sa Di', minXp: 0 },
  { title: 'Sa Di Tinh Tấn', minXp: 120 },
  { title: 'Hành Giả Ngàn Lạy', minXp: 300 },
  { title: 'Tỳ Kheo Thanh Tịnh', minXp: 600 },
  { title: 'Đại Đức An Nhiên', minXp: 1100 },
  { title: 'Thượng Tọa Giác Ngộ', minXp: 1800 },
  { title: 'Thiền Sư Viên Minh', minXp: 2800 }
];

export const SHOP_ITEMS = [
  {
    id: 'companion_cat',
    category: 'companion',
    name: 'Mèo Mướp Tam Thể (3D)',
    emoji: '🐱',
    cost: 140,
    desc: 'Chạy theo chú tiểu khắp sân chùa! Tự động xua mây tạp niệm & tăng +30% Công Đức khi quét lá.'
  },
  {
    id: 'companion_turtle',
    category: 'companion',
    name: 'Rùa Thần Hồ Sen (3D)',
    emoji: '🐢',
    cost: 180,
    desc: 'Linh thú mang hoa sen trên mai! Tăng +50% Công Đức tự động/giây & làm chậm vòng hơi thở khi ngồi thiền.'
  },
  {
    id: 'companion_junior',
    category: 'companion',
    name: 'Tiểu Sư Đệ Chăm Chỉ (AI 3D)',
    emoji: '🧹',
    cost: 240,
    desc: 'Chú tiểu sư đệ tự động dạo quanh sân chùa cầm chổi quét sạch lá vàng rơi mỗi vài giây!'
  },
  {
    id: 'cool_sunglasses',
    category: 'accessory',
    name: 'Kính Râm Thiền Sư (3D)',
    emoji: '🕶️',
    cost: 110,
    desc: 'Cặp kính mát viền vàng siêu ngầu cho chú tiểu — cực chất khi chụp ảnh check-in sân chùa!'
  },
  {
    id: 'golden_broom',
    category: 'accessory',
    name: 'Chổi Tre Hoàng Kim (3D)',
    emoji: '✨',
    cost: 160,
    desc: 'Chổi tre mạ vàng lấp lánh, cộng thêm +30% Công Đức mỗi khi quét lá vàng sân chùa.'
  },
  {
    id: 'monk_halo',
    category: 'accessory',
    name: 'Vòng Hào Quang Hoàng Kim (3D)',
    emoji: '☸️',
    cost: 220,
    desc: 'Tỏa vầng hào quang pháp luân sen vàng xoay nhẹ rực rỡ sau lưng chú tiểu.'
  },
  {
    id: 'koi_fish',
    category: 'temple',
    name: 'Đàn Cá Koi Ngũ Sắc Hoàng Gia',
    emoji: '🐟',
    cost: 60,
    desc: 'Thả thêm đàn cá Koi ngũ sắc rực rỡ tung tăng dưới Hồ Liên Hoa (cho ăn để cá lớn dần!).'
  },
  {
    id: 'lanterns',
    category: 'temple',
    name: 'Đèn Lồng Hội An & Đèn Đá',
    emoji: '🏮',
    cost: 90,
    desc: 'Thắp sáng hiên Chánh Điện, Gác Chuông và lối đi bằng đèn lồng lụa rực rỡ về đêm.'
  },
  {
    id: 'incense_burner',
    category: 'temple',
    name: 'Lư Hương Đồng Cửu Long',
    emoji: '⚱️',
    cost: 120,
    desc: 'Đặt đại lư hương đồng chạm khắc giữa sân chùa với làn khói trầm bay lên thanh tịnh.'
  },
  {
    id: 'sacred_tree',
    category: 'temple',
    name: 'Dải Lụa Cầu An & Đom Đóm',
    emoji: '🎇',
    cost: 150,
    desc: 'Treo dải lụa đỏ cầu bình an trên cành Bồ Đề và gọi thêm đom đóm lung linh quanh sân.'
  }
];

export const FARM_UPGRADES = [
  {
    id: 'rosary',
    name: 'Chuỗi Tràng Hạt 108 Hạt',
    emoji: '📿',
    baseCost: 40,
    costScale: 1.55,
    maxLevel: 15,
    perTapBonus: 2,
    perSecBonus: 0,
    desc: 'Tăng +2 Công Đức mỗi lần Niệm Phật, Gõ Mõ hoặc Quét Lá.'
  },
  {
    id: 'flower_offering',
    name: 'Lẵng Hoa Sen Dâng Phật',
    emoji: '🌸',
    baseCost: 75,
    costScale: 1.6,
    maxLevel: 12,
    perTapBonus: 0,
    perSecBonus: 4,
    desc: 'Dâng hoa sen lên Chánh Điện, tự động tích lũy +4 Công Đức/giây & vinh danh toàn chùa.'
  },
  {
    id: 'oil_lamp',
    name: 'Đèn Dầu Trường Minh',
    emoji: '🕯️',
    baseCost: 140,
    costScale: 1.65,
    maxLevel: 10,
    perTapBonus: 1,
    perSecBonus: 10,
    desc: 'Thắp đèn trí tuệ không tắt: +10 Công Đức/giây & +1 mỗi lần niệm.'
  },
  {
    id: 'fellow_monks',
    name: 'Mời Đồng Tu Về Chùa (3D)',
    emoji: '🙏',
    baseCost: 220,
    costScale: 1.75,
    maxLevel: 6,
    perTapBonus: 0,
    perSecBonus: 22,
    desc: 'Thỉnh thêm 1 vị Đồng Tu Chibi 3D ngồi tụng kinh trước sân Chánh Điện (+22 Công Đức/giây).'
  }
];

export const ACHIEVEMENTS = [
  {
    id: 'chien_than_go_mo',
    title: 'Chiến Thần Gõ Mõ',
    icon: '🥁',
    desc: 'Lần tràng hạt / gõ mõ niệm Phật tổng cộng 30 lần.',
    statKey: 'totalChants',
    target: 30,
    rewardMerit: 60,
    permBonusPct: 5
  },
  {
    id: 'thanh_quet_la',
    title: 'Thánh Quét Lá',
    icon: '🧹',
    desc: 'Quét sạch 25 chiếc lá vàng Bồ Đề trên sân chùa.',
    statKey: 'totalLeavesSwept',
    target: 25,
    rewardMerit: 70,
    permBonusPct: 5
  },
  {
    id: 'tam_bat_bien',
    title: 'Tâm Bất Biến',
    icon: '🧘',
    desc: 'Hoàn thành 3 chu kỳ Ngồi Thiền hoặc xua tan 5 Cám Dỗ Trần Gian.',
    statKey: 'zenMoments',
    target: 3,
    rewardMerit: 80,
    permBonusPct: 5
  },
  {
    id: 'dai_gia_cung_duong',
    title: 'Đại Gia Cúng Dường',
    icon: '💸',
    desc: 'Tích lũy tổng cộng 1,000 điểm Công Đức trọn đời.',
    statKey: 'totalMeritCheck',
    target: 1000,
    rewardMerit: 120,
    permBonusPct: 8
  },
  {
    id: 'ton_ngo_khong',
    title: 'Tôn Ngộ Không Tái Thế',
    icon: '☁️',
    desc: 'Hoàn thành 1 chuyến bay Cưỡi Mây Thỉnh Kinh 30 giây.',
    statKey: 'cloudFlights',
    target: 1,
    rewardMerit: 90,
    permBonusPct: 5
  },
  {
    id: 'nghe_nhan_tra_dao',
    title: 'Nghệ Nhân Trà Đạo',
    icon: '🍵',
    desc: 'Pha thành công 1 ấm Trà Sen chuẩn vị tại Trà Thất.',
    statKey: 'teasBrewed',
    target: 1,
    rewardMerit: 75,
    permBonusPct: 5
  },
  {
    id: 'kien_truc_su',
    title: 'Kiến Trúc Sư Sân Chùa',
    icon: '🪴',
    desc: 'Tự tay Bài Trí 3 tiểu cảnh (Bonsai, Đèn Đá, Vườn Thiền...) vào sân chùa.',
    statKey: 'decorPlaced',
    target: 3,
    rewardMerit: 75,
    permBonusPct: 5
  },
  {
    id: 'thay_boi_xem_voi',
    title: 'Thầy Bói Xem Quẻ',
    icon: '🎋',
    desc: 'Lắc Quẻ Tâm Linh tổng cộng 3 lần tại Ống Xăm.',
    statKey: 'fortunesDrawn',
    target: 3,
    rewardMerit: 70,
    permBonusPct: 5
  },
  {
    id: 'khac_tinh_tam_ma',
    title: 'Khắc Tinh Tâm Ma',
    icon: '👹',
    desc: 'Cảm hóa thành công Tâm Ma Phiền Não giữa sân chùa.',
    statKey: 'bossesDefeated',
    target: 1,
    rewardMerit: 140,
    permBonusPct: 10
  },
  {
    id: 'check_in_san_chua',
    title: 'Idol Sân Chùa',
    icon: '📸',
    desc: 'Chụp 1 bức ảnh Check-in đóng Ấn Triện Đỏ "Tịnh Tâm Tự".',
    statKey: 'photosTaken',
    target: 1,
    rewardMerit: 55,
    permBonusPct: 5
  }
];

export const NPC_ACTIVITIES = [
  '🟢 Đang gõ mõ',
  '🟢 Đang ngồi thiền',
  '🟢 Đang pha trà sen',
  '🟢 Đang quét lá',
  '🟢 Đang cưỡi mây',
  '🟢 Đang thỉnh chuông',
  '🟢 Đang tưới Bồ Đề',
  '🟢 Đang thả hoa đăng'
];

export const DEFAULT_RIVALS = [
  { id: 'r1', name: 'Bổn Ngộ Liêm', score: 180, rate: 1.2, rankTitle: 'Sa Di Tinh Tấn', status: '🟢 Đang quét lá' },
  { id: 'r2', name: 'Chân Hằng Hoan', score: 420, rate: 2.1, rankTitle: 'Hành Giả Ngàn Lạy', status: '🟢 Đang gõ mõ' },
  { id: 'r3', name: 'Thích An Nhiên', score: 690, rate: 2.6, rankTitle: 'Hành Giả Ngàn Lạy', status: '🟢 Đang ngồi thiền' },
  { id: 'r4', name: 'Nghiêm Nguyệt Tịnh Đoan', score: 980, rate: 3.0, rankTitle: 'Tỳ Kheo Thanh Tịnh', status: '🟢 Đang pha trà sen' },
  { id: 'r5', name: 'Quảng Đức Sa Di', score: 1320, rate: 3.4, rankTitle: 'Tỳ Kheo Thanh Tịnh', status: '🟢 Đang tưới Bồ Đề' },
  { id: 'r6', name: 'Cung Vạn Diệm Nghi', score: 1750, rate: 4.1, rankTitle: 'Đại Đức An Nhiên', status: '🟢 Đang thỉnh chuông' },
  { id: 'r7', name: 'Diệu Âm Liên Hoa', score: 2280, rate: 4.6, rankTitle: 'Đại Đức An Nhiên', status: '🟢 Đang thả hoa đăng' },
  { id: 'r8', name: 'Tịnh Tâm Cư Sĩ', score: 2940, rate: 5.2, rankTitle: 'Thượng Tọa Giác Ngộ', status: '🟢 Đang cưỡi mây' },
  { id: 'r9', name: 'Thích Thanh Tịnh', score: 3680, rate: 5.8, rankTitle: 'Thượng Tọa Giác Ngộ', status: '🟢 Đang gõ mõ' },
  { id: 'r10', name: 'Minh Nguyệt Thiền Sư', score: 4520, rate: 6.4, rankTitle: 'Thiền Sư Viên Minh', status: '🟢 Đang ngồi thiền' },
  { id: 'r11', name: 'Huệ Đăng Pháp Sư', score: 5600, rate: 7.2, rankTitle: 'Thiền Sư Viên Minh', status: '🟢 Đang pha trà sen' },
  { id: 'r12', name: 'Trí Hải Thiền Giả', score: 6850, rate: 8.0, rankTitle: 'Thiền Sư Viên Minh • 💎1', status: '🟢 Đang cưỡi mây' },
  { id: 'r13', name: 'Thích Đạo Hạnh', score: 8200, rate: 8.8, rankTitle: 'Thiền Sư Viên Minh • 💎1', status: '🟢 Đang thỉnh chuông' },
  { id: 'r14', name: 'Tâm An Bất Biến', score: 9750, rate: 9.5, rankTitle: 'Thiền Sư Viên Minh • 💎1', status: '🟢 Đang gõ mõ' },
  { id: 'r15', name: 'Viên Giác Cư Sĩ', score: 11400, rate: 10.4, rankTitle: 'Thiền Sư Viên Minh • 💎2', status: '🟢 Đang ngồi thiền' },
  { id: 'r16', name: 'Như Lai Bảo Châu', score: 13600, rate: 11.2, rankTitle: 'Thiền Sư Viên Minh • 💎2', status: '🟢 Đang tưới Bồ Đề' },
  { id: 'r17', name: 'Liên Trì Hải Hội', score: 15900, rate: 12.0, rankTitle: 'Thiền Sư Viên Minh • 💎2', status: '🟢 Đang thả hoa đăng' },
  { id: 'r18', name: 'Thích Minh Tuệ', score: 18400, rate: 12.8, rankTitle: 'Thiền Sư Viên Minh • 💎3', status: '🟢 Đang cưỡi mây' },
  { id: 'r19', name: 'Phúc Lộc Thọ Tăng', score: 21200, rate: 13.5, rankTitle: 'Thiền Sư Viên Minh • 💎3', status: '🟢 Đang gõ mõ' },
  { id: 'r20', name: 'Ngộ Không Hành Giả', score: 24600, rate: 14.5, rankTitle: 'Thiền Sư Viên Minh • 💎4', status: '🟢 Đang cưỡi mây' },
  { id: 'r21', name: 'Đại Bi Vô Lượng', score: 28500, rate: 15.8, rankTitle: 'Thiền Sư Viên Minh • 💎5', status: '🟢 Đang ngồi thiền' },
  { id: 'r22', name: 'Chùa Trấn Hồ Sư Tổ', score: 33800, rate: 17.0, rankTitle: 'Thiền Sư Viên Minh • 💎6', status: '🟢 Đang thỉnh chuông' }
];

export const FORTUNE_COST = 35;

export const FORTUNE_CARDS = [
  {
    number: 'Quẻ #01',
    tier: 'THƯỢNG THƯỢNG',
    tierClass: 'tier-legend',
    title: 'Tâm Tĩnh Tiền Về, Deadline Tự Tan',
    poem: '“Lòng an giữa phố thị đông,\nChưa kịp gõ mõ đã thông vạn đường.”',
    buffLabel: '✨ Hào Quang Hoàng Kim & x2.5 Công Đức (30s)',
    apply: (state) => {
      state.addTempBuff({
        id: 'fortune_aura',
        label: 'Hào Quang Thượng Thượng (x2.5)',
        icon: '🌟',
        duration: 30,
        meritMult: 2.5,
        goldenAura: true
      });
    }
  },
  {
    number: 'Quẻ #08',
    tier: 'THƯỢNG THƯỢNG',
    tierClass: 'tier-legend',
    title: 'Gió Thu Dọn Lá, Thảnh Thơi Uống Trà',
    poem: '“Không cần cầm chổi vẫn yên,\nGió thu tự quét sân thiền sạch tinh.”',
    buffLabel: '🍃 Gió Thu Tự Động Quét Sạch Lá Vàng (35s)',
    apply: (state) => {
      state.addTempBuff({
        id: 'fortune_autosweep',
        label: 'Gió Thu Tự Quét Lá',
        icon: '🍃',
        duration: 35,
        autoSweep: true,
        goldenAura: true
      });
    }
  },
  {
    number: 'Quẻ #16',
    tier: 'ĐẠI CÁT',
    tierClass: 'tier-great',
    title: 'Tay Nhanh Hơn Não, Gõ Mõ Xuất Thần',
    poem: '“Nhất tâm gõ nhịp đều tay,\nCông đức tăng gấp hai lần phút giây.”',
    buffLabel: '⚡ x2 Tốc Độ & Thưởng Niệm Phật Phím F (35s)',
    apply: (state) => {
      state.addTempBuff({
        id: 'fortune_chant2x',
        label: 'Xuất Thần Niệm Phật (x2)',
        icon: '⚡',
        duration: 35,
        chantMult: 2
      });
    }
  },
  {
    number: 'Quẻ #24',
    tier: 'ĐẠI CÁT',
    tierClass: 'tier-great',
    title: 'Tránh Xa Trà Sữa, Vòng Eo Thanh Tịnh',
    poem: '“Bỏ qua trà sữa full trân châu,\nNhẹ lòng thanh thản phước lành theo sau.”',
    buffLabel: '🪷 x2 Công Đức Toàn Bộ Hoạt Động (25s)',
    apply: (state) => {
      state.addTempBuff({
        id: 'fortune_merit2x',
        label: 'Phước Lành Đại Cát (x2)',
        icon: '🏮',
        duration: 25,
        meritMult: 2
      });
    }
  },
  {
    number: 'Quẻ #33',
    tier: 'ĐẠI CÁT',
    tierClass: 'tier-great',
    title: 'Lộc Rơi Đầy Sân, Không Cày Cũng Có',
    poem: '“Hữu duyên thiên lý năng tương ngộ,\nBỗng dưng công đức tự đổ đầy rương.”',
    buffLabel: '💰 Tặng ngay +90 Công Đức & Hào Quang Vàng (20s)',
    apply: (state) => {
      state.addReward(90, 25, 'Lộc Quẻ Xăm Đại Cát');
      state.addTempBuff({
        id: 'fortune_luck',
        label: 'Hào Quang Hữu Duyên',
        icon: '✨',
        duration: 20,
        goldenAura: true
      });
    }
  },
  {
    number: 'Quẻ #49',
    tier: 'TRUNG CÁT',
    tierClass: 'tier-good',
    title: 'Đừng Chốt Đơn 0đ, Giữ Ví Bình An',
    poem: '“Nửa đêm chớ mở app săn sale,\nTịnh tâm hít thở ví tiền bình yên.”',
    buffLabel: '✨ x1.5 Công Đức (35s) + Tặng +40 Công Đức',
    apply: (state) => {
      state.addReward(40, 15, 'Quẻ Xăm Trung Cát');
      state.addTempBuff({
        id: 'fortune_calm',
        label: 'Bình An Trung Cát (x1.5)',
        icon: '🌸',
        duration: 35,
        meritMult: 1.5
      });
    }
  },
  {
    number: 'Quẻ #68',
    tier: 'TRUNG CÁT',
    tierClass: 'tier-good',
    title: 'Ngủ Sớm Một Hôm, Trời Quang Mây Tạnh',
    poem: '“Cà phê bớt uống về khuya,\nSáng mai thức dậy sân chùa nở hoa.”',
    buffLabel: '🍃 Gió Thu Quét Lá (22s) + +35 Công Đức',
    apply: (state) => {
      state.addReward(35, 15, 'Quẻ Xăm Trung Cát');
      state.addTempBuff({
        id: 'fortune_autosweep',
        label: 'Gió Thu Tự Quét Lá',
        icon: '🍃',
        duration: 22,
        autoSweep: true
      });
    }
  },
  {
    number: 'Quẻ #88',
    tier: 'THƯỢNG THƯỢNG',
    tierClass: 'tier-legend',
    title: 'Công Đức Vô Lượng, Top 1 Không Xa',
    poem: '“Chuông ngân vang vọng khắp phương,\nBảng Vàng khắc chữ sáng ngời tên ta.”',
    buffLabel: '☸️ Siêu Hào Quang Hoàng Kim & x3 Công Đức (22s)',
    apply: (state) => {
      state.addTempBuff({
        id: 'fortune_supreme',
        label: 'Siêu Hào Quang Thượng Thượng (x3)',
        icon: '☸️',
        duration: 22,
        meritMult: 3,
        goldenAura: true
      });
    }
  }
];

export const SANDBOX_PROPS = [
  { id: 'bonsai', name: 'Chậu Bonsai', emoji: '🪴', cost: 25 },
  { id: 'lantern', name: 'Đèn Đá Cổ', emoji: '🏮', cost: 30 },
  { id: 'zen_garden', name: 'Vườn Đá Thiền', emoji: '🪨', cost: 45 },
  { id: 'bamboo', name: 'Khóm Trúc Xanh', emoji: '🎋', cost: 35 }
];

export const TEMPTATION_LABELS = [
  '🧋 Trà sữa full topping',
  '🛒 Chốt đơn 0đ Flash Sale',
  '📱 Lướt TikTok 5 phút nữa',
  '🍗 Gà rán giòn cay nửa đêm',
  '🎮 Thêm 1 ván rồi ngủ'
];

export const PILGRIM_PROFILES = [
  {
    role: 'Sinh Viên Mùa Thi',
    shirtColor: 0x3b82f6,
    speech: '📚 Cầu qua môn giải tích ạ!',
    advice: '“Uống chén trà sen đi thí chủ, ôn chắc đề cương ắt qua môn điểm A!”'
  },
  {
    role: 'Dân Văn Phòng Chạy Deadline',
    shirtColor: 0x475569,
    speech: '💼 Sếp dí 5 việc lúc 5h chiều...',
    advice: '“Hít thở sâu một hơi, từng việc một sẽ xong êm đẹp thôi thí chủ!”'
  },
  {
    role: 'Thanh Niên Thất Tình',
    shirtColor: 0xec4899,
    speech: '💔 Bao giờ mới có người yêu ạ?',
    advice: '“Hoa nở hữu duyên, tâm an sáng rạng tự khắc duyên lành tìm tới!”'
  },
  {
    role: 'Nhà Đầu Tư Bất Ổn',
    shirtColor: 0x0f766e,
    speech: '📉 Thị trường đỏ rực, xin tịnh tâm!',
    advice: '“Tâm bất biến giữa bảng điện vạn biến, giữ tiền mặt giữ bình an!”'
  },
  {
    role: 'Cú Đêm Trà Sữa',
    shirtColor: 0xd97706,
    speech: '🧋 3h sáng vẫn thèm trà sữa...',
    advice: '“Bớt topping một chút, ngủ sớm một canh, thân tâm nhẹ nhàng!”'
  }
];

export const CHANT_VERSES = [
  '“Tâm bất biến giữa dòng đời vạn biến...”',
  '“Hơi thở vào tâm tĩnh lặng, hơi thở ra miệng mỉm cười...”',
  '“Nam Mô Bổn Sư Thích Ca Mâu Ni Phật...”',
  '“Mỗi tiếng chuông ngân, phiền não nhẹ tan...”',
  '“Đi trong chánh niệm, lòng sáng như trăng rằm...”',
  '“Từ bi hỷ xả, an lạc hiện tiền...”'
];

export const DISTRACTING_THOUGHTS = [
  '☁️ Deadline chưa xong...',
  '☁️ Lát nữa ăn món gì nhỉ...',
  '☁️ Điện thoại vừa rung kìa...',
  '☁️ Lo nghĩ chuyện ngày mai...',
  '☁️ Sao hôm nay ồn ào thế...',
  '☁️ Hơn thua được mất...',
  '☁️ Tin nhắn chưa trả lời...'
];

export function createDailyQuests() {
  return [
    {
      id: 'sweep_leaves',
      title: 'Quét lá vàng sân chùa',
      icon: '🧹',
      progress: 0,
      target: 12,
      rewardMerit: 60,
      rewardXp: 40,
      completed: false
    },
    {
      id: 'chant_rhythm',
      title: 'Gõ mõ / Thỉnh chuông định tâm',
      icon: '🔔',
      progress: 0,
      target: 8,
      rewardMerit: 75,
      rewardXp: 50,
      completed: false
    },
    {
      id: 'zen_meditation',
      title: 'Ngồi thiền điều hòa hơi thở',
      icon: '🪷',
      progress: 0,
      target: 3,
      rewardMerit: 90,
      rewardXp: 65,
      completed: false
    },
    {
      id: 'farm_chant',
      title: 'Lần tràng hạt niệm Phật',
      icon: '📿',
      progress: 0,
      target: 30,
      rewardMerit: 80,
      rewardXp: 55,
      completed: false
    }
  ];
}
