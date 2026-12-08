// src/config/gameData.js
// Cấu hình tập trung: Pháp Vị, Cửa Hàng, Nâng Cấp Farm, Thành Tựu, Quẻ Xăm,
// Phù Hộ Siêu Nhân Kinh Tế, Chợ Chay, Thảo Dược Núi, Kỳ Ngộ Leo Núi & Thăm Chùa Bạn Bè.

export const ZEN_RANKS = [
  { title: 'Tiểu Sa Di', minXp: 0 },
  { title: 'Sa Di Tinh Tấn', minXp: 120 },
  { title: 'Hành Giả Ngàn Lạy', minXp: 300 },
  { title: 'Tỳ Kheo Thanh Tịnh', minXp: 600 },
  { title: 'Đại Đức An Nhiên', minXp: 1100 },
  { title: 'Thượng Tọa Giác Ngộ', minXp: 1800 },
  { title: 'Thiền Sư Viên Minh', minXp: 2800 }
];

export const ZONES = [
  { id: 'courtyard', name: 'Sân Chùa Chính', icon: '🏯', desc: 'Chánh Điện thờ Siêu Nhân Kinh Tế, Hồ Sen, Trà Thất & Cây Bồ Đề' },
  { id: 'mountain', name: 'Đường Leo Núi', icon: '⛰️', desc: 'Bậc đá hành hương hái Thảo Dược Núi & gặp Kỳ Ngộ' },
  { id: 'market', name: 'Chợ Chay', icon: '🥬', desc: 'Quảng trường Chợ Chay đổi Thảo Dược lấy Món Chay & Pháp Khí' }
];

export const SHOP_ITEMS = [
  {
    id: 'companion_junior',
    category: 'companion',
    name: 'Tiểu Sư Đệ Nón Lá (AI 3D)',
    emoji: '🧹',
    cost: 240,
    desc: 'Chú tiểu đội nón lá áo lam siêu năng nổ, tự động chạy lon ton khắp sân chùa vung chổi quét sạch lá vàng!'
  },
  {
    id: 'companion_dragon',
    category: 'companion',
    name: 'Rồng Con Hoàng Kim (3D)',
    emoji: '🐉',
    cost: 420,
    desc: 'Linh long vàng kim bay uốn lượn quanh chú tiểu! Tăng +40% Công Đức Vái Lạy & tự động +20 Công Đức/giây.'
  },
  {
    id: 'cool_sunglasses',
    category: 'accessory',
    name: 'Kính Râm Thiền Sư (3D)',
    emoji: '🕶️',
    cost: 110,
    desc: 'Cặp kính mát viền vàng siêu ngầu cho chú tiểu — tăng +10% Công Đức toàn chùa!'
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
    desc: 'Tỏa vầng hào quang pháp luân sen vàng xoay nhẹ rực rỡ sau lưng chú tiểu (+15% Công Đức).'
  },
  {
    id: 'tang_crown',
    category: 'accessory',
    name: 'Mão Tỳ Lô Đường Tăng (3D)',
    emoji: '👑',
    cost: 340,
    desc: 'Chiếc mão ngũ phật đỏ-vàng rực rỡ kèm 2 dải lụa vàng chuẩn Đường Tăng (+25% toàn bộ Công Đức!).'
  },
  {
    id: 'zen_staff',
    category: 'accessory',
    name: 'Tích Trượng Cửu Hoàn (3D)',
    emoji: '🔱',
    cost: 390,
    desc: 'Pháp bảo tích trượng bạc-vàng hộ thân bên cạnh chú tiểu: +15 Công Đức/giây & +20% Công Đức!'
  },
  {
    id: 'jade_rosary_aura',
    category: 'accessory',
    name: 'Vòng Ngọc Bích Hộ Thân (3D)',
    emoji: '🧿',
    cost: 480,
    desc: '8 viên ngọc bích phát sáng xoay quanh chú tiểu — tăng +35% Công Đức mỗi cú spam Vái Lạy!'
  },
  {
    id: 'golden_abacus',
    category: 'accessory',
    name: 'Bàn Tính Vàng Kinh Tế (3D)',
    emoji: '🧮',
    cost: 560,
    desc: 'Pháp bảo kế toán - tài chính lơ lửng bên người: +25 Công Đức/giây & +25% Công Đức!'
  },
  {
    id: 'sutra_scroll_aura',
    category: 'accessory',
    name: 'Cuộn Chân Kinh Học Thần (3D)',
    emoji: '📜',
    cost: 680,
    desc: '3 cuộn chân kinh vàng xoay quanh chú tiểu: +30% toàn bộ Công Đức & +20% Tâm Tĩnh XP!'
  },
  {
    id: 'koi_fish',
    category: 'temple',
    name: 'Đàn Cá Koi Ngũ Sắc Hoàng Gia',
    emoji: '🐟',
    cost: 60,
    desc: 'Thả thêm đàn cá Koi ngũ sắc rực rỡ tung tăng dưới Hồ Liên Hoa (+5 Công Đức/giây).'
  },
  {
    id: 'lanterns',
    category: 'temple',
    name: 'Đèn Lồng Hội An & Đèn Đá',
    emoji: '🏮',
    cost: 90,
    desc: 'Thắp sáng hiên Chánh Điện, Gác Chuông và lối đi bằng đèn lồng lụa rực rỡ (+8 Công Đức/giây).'
  },
  {
    id: 'incense_burner',
    category: 'temple',
    name: 'Lư Hương Đồng Cửu Long',
    emoji: '⚱️',
    cost: 120,
    desc: 'Đặt đại lư hương đồng chạm khắc giữa sân chùa với khói trầm thanh tịnh (+12 Công Đức/giây).'
  },
  {
    id: 'sacred_tree',
    category: 'temple',
    name: 'Dải Lụa Cầu An & Đom Đóm',
    emoji: '🎇',
    cost: 150,
    desc: 'Treo dải lụa đỏ cầu bình an trên cành Bồ Đề và gọi thêm đom đóm lung linh (+15 Công Đức/giây).'
  },
  {
    id: 'stone_lions',
    category: 'temple',
    name: 'Đôi Kỳ Lân Đá Trấn Cổng (3D)',
    emoji: '🦁',
    cost: 280,
    desc: 'Đặt cặp Kỳ Lân đá oai nghiêm chầu hai bên bậc thềm Chánh Điện (+25 Công Đức/giây vĩnh viễn).'
  },
  {
    id: 'golden_lotus_fountain',
    category: 'temple',
    name: 'Đài Hoa Sen Phun Nước Vàng (3D)',
    emoji: '⛲',
    cost: 450,
    desc: 'Đài sen vàng phun nước trong mát giữa sân chùa, tăng +40 Công Đức/giây vĩnh viễn!'
  },
  {
    id: 'cherry_blossoms',
    category: 'temple',
    name: 'Đôi Cây Hoa Anh Đào Sân Chùa (3D)',
    emoji: '🌸',
    cost: 620,
    desc: 'Trồng 2 cây hoa anh đào nở rộ sắc hồng cực đẹp hai bên sân chùa (+50 Công Đức/giây).'
  },
  {
    id: 'jade_bell_tower',
    category: 'temple',
    name: 'Hào Quang Đại Pháp Luân Nóc Chùa (3D)',
    emoji: '💎',
    cost: 950,
    desc: 'Kết tụ đại vòng hào quang xoay rực rỡ trên nóc Chánh Điện: +80 Công Đức/giây & +20% hệ số!'
  },
  {
    id: 'dragon_gate',
    category: 'temple',
    name: 'Cổng Vũ Môn Hóa Rồng (3D)',
    emoji: '⛩️',
    cost: 1200,
    desc: 'Dựng đại cổng Vũ Môn vàng son trên trục thần đạo sân chùa: +110 Công Đức/giây & +25% hệ số!'
  }
];

export const STORY_CHAPTERS = [
  {
    id: 'ch1_micro',
    chapter: 'Chương 1',
    title: 'Nhập Môn Kinh Tế Vi Mô',
    emoji: '📘',
    story:
      'Ngày đầu khoác áo lam bước vào giảng đường Kinh tế kiêm sân chùa Tịnh Tâm Tự: thấu hiểu Chi phí cơ hội, tập gõ mõ đều tay và quét sạch phiền não đầu kỳ.',
    reqDesc: 'Đạt 350 Tổng Công Đức & Vái lạy / Niệm Phật ít nhất 15 lần',
    check: (state) => state.totalMerit >= 350 && (state.stats?.totalChants || 0) >= 15,
    rewardMerit: 180,
    rewardXp: 85,
    permMultPct: 10
  },
  {
    id: 'ch2_econometrics',
    chapter: 'Chương 2',
    title: 'Vượt Kiếp Kinh Tế Lượng',
    emoji: '📊',
    story:
      'Đêm khuya nơi Thư Viện Kinh Tế, chú tiểu bình tâm loại bỏ biến Đa Cộng Tuyến (VIF < 2), bật Robust SE dập tắt phương sai sai số thay đổi và đưa mô hình OLS chạm chuẩn A+!',
    reqDesc: 'Chiến thắng ít nhất 1 Mini-game Kinh Tế & Đạt 1,200 Tổng Công Đức',
    check: (state) => (state.stats?.econMinigamesWon || 0) >= 1 && state.totalMerit >= 1200,
    rewardMerit: 380,
    rewardXp: 160,
    permMultPct: 12
  },
  {
    id: 'ch3_zen_market',
    chapter: 'Chương 3',
    title: 'Chiến Thần Sàn Tâm Linh',
    emoji: '📈',
    story:
      'Giữa bảng điện xanh đỏ vạn biến, hành giả giữ tâm bất biến né bẫy FOMO cổ phiếu rác, nương theo Bàn Tay Vô Hình và tích sản giá trị nội tại bền vững.',
    reqDesc: 'Thắng 3 Mini-game Kinh Tế, mở khóa ít nhất 2 Vật Phẩm Cửa Hàng & Đạt 3,200 Tổng Công Đức',
    check: (state) =>
      (state.stats?.econMinigamesWon || 0) >= 3 &&
      (state.unlockedItems?.size || 0) >= 2 &&
      state.totalMerit >= 3200,
    rewardMerit: 720,
    rewardXp: 280,
    permMultPct: 15
  },
  {
    id: 'ch4_thesis_defense',
    chapter: 'Chương 4',
    title: 'Bảo Vệ Khóa Luận Xuất Sắc',
    emoji: '🎓',
    story:
      'Đối diện Hội Đồng Bảo Vệ cùng những Tâm Ma Deadline 23:59 hung hãn nhất mùa thi, chú tiểu kết hợp chánh niệm và số liệu chuẩn xác để bảo vệ khóa luận xuất sắc!',
    reqDesc: 'Cảm hóa ít nhất 1 Tâm Ma Mùa Thi & Đạt từ 600 Tâm Tĩnh XP trở lên (hoặc đã Độ Kiếp)',
    check: (state) => state.bossesDefeated >= 1 && (state.zenXp >= 600 || state.xaLoiCount >= 1),
    rewardMerit: 1250,
    rewardXp: 450,
    permMultPct: 18
  },
  {
    id: 'ch5_valedictorian',
    chapter: 'Chương 5',
    title: 'Thủ Khoa Kinh Tế Viên Mãn',
    emoji: '🐉',
    story:
      'GPA 4.0 tỏa sáng rực rỡ dưới Cổng Vũ Môn Hóa Rồng! Lãi kép của tri thức, kỷ luật và từ bi đã kết tinh thành quả ngọt Thủ Khoa Kinh Tế viên mãn vô lượng.',
    reqDesc: 'Đạt 9,000 Tổng Công Đức & Thắng ít nhất 5 Mini-game Kinh Tế (hoặc đã Độ Kiếp Xá Lợi)',
    check: (state) =>
      state.xaLoiCount >= 1 ||
      (state.totalMerit >= 9000 && (state.stats?.econMinigamesWon || 0) >= 5),
    rewardMerit: 2400,
    rewardXp: 800,
    permMultPct: 25
  }
];

export const COLLECTION_SETS = [
  {
    id: 'set_duong_tang',
    name: 'Bộ Pháp Bảo Đường Tăng',
    emoji: '👑',
    desc: 'Sở hữu Mão Tỳ Lô Đường Tăng + Tích Trượng Cửu Hoàn',
    perkLabel: '+15% Công Đức toàn chùa',
    meritPct: 0.15,
    mpsBonus: 0,
    check: (st) => st.isUnlocked('tang_crown') && st.isUnlocked('zen_staff')
  },
  {
    id: 'set_linh_long_ho_than',
    name: 'Long Thần Hộ Pháp',
    emoji: '🐉',
    desc: 'Sở hữu Rồng Con Hoàng Kim + ít nhất 1 Phụ Kiện 3D bất kỳ',
    perkLabel: '+20% Công Đức & +15 🪷/giây',
    meritPct: 0.2,
    mpsBonus: 15,
    check: (st) =>
      st.isUnlocked('companion_dragon') &&
      [
        'cool_sunglasses',
        'golden_broom',
        'monk_halo',
        'tang_crown',
        'zen_staff',
        'jade_rosary_aura',
        'golden_abacus',
        'sutra_scroll_aura'
      ].some((id) => st.isUnlocked(id))
  },
  {
    id: 'set_dai_co_tu',
    name: 'Đại Cổ Tự Khang Trang',
    emoji: '🏯',
    desc: 'Mở khóa từ 4 công trình Cảnh Chùa 3D trở lên',
    perkLabel: '+25% MPS toàn chùa',
    meritPct: 0,
    mpsPct: 0.25,
    mpsBonus: 0,
    check: (st) =>
      [
        'koi_fish',
        'lanterns',
        'incense_burner',
        'sacred_tree',
        'stone_lions',
        'golden_lotus_fountain',
        'cherry_blossoms',
        'jade_bell_tower',
        'dragon_gate'
      ].filter((id) => st.isUnlocked(id)).length >= 4
  },
  {
    id: 'set_am_thuc_chay',
    name: 'Bậc Thầy Chợ Chay & Bếp Chay',
    emoji: '🍳',
    desc: 'Mua ít nhất 2 vật phẩm Chợ Chay & nấu ít nhất 1 món chay',
    perkLabel: '+15% Công Đức & +10 🪷/giây',
    meritPct: 0.15,
    mpsBonus: 10,
    check: (st) => (st.collectedMarketItems?.size || 0) >= 2 && (st.cookedRecipes?.size || 0) >= 1
  }
];

export const OFFERING_PACKAGES = [
  {
    id: 'offer_flowers',
    name: 'Dâng Hoa Sen Tươi',
    emoji: '💐',
    cost: 50,
    xpGain: 45,
    mpsBonus: 0,
    desc: 'Gieo duyên thanh tịnh: nhận ngay +45 Tâm Tĩnh & Buff +50% Công Đức trong 25 giây!',
    buff: { id: 'offer_flower_buff', label: 'Hương Sen Cúng Phật (+50%)', icon: '💐', duration: 25, meritMult: 1.5 }
  },
  {
    id: 'offer_lamps',
    name: 'Thắp Đèn Cúng Phật Ultraman',
    emoji: '🕯️',
    cost: 160,
    xpGain: 140,
    mpsBonus: 4,
    desc: 'Ánh sáng trí tuệ chiếu rọi: +140 Tâm Tĩnh & tăng vĩnh viễn +4 Công Đức/giây (MPS)!',
    buff: { id: 'offer_lamp_buff', label: 'Ánh Sáng Siêu Nhân (x2 Vái Lạy)', icon: '🕯️', duration: 30, chantMult: 2, goldenAura: true }
  },
  {
    id: 'offer_feast',
    name: 'Cúng Dường Trai Tăng',
    emoji: '🍲',
    cost: 360,
    xpGain: 340,
    mpsBonus: 8,
    desc: 'Đãi cơm chay khắp thiền môn: +340 Tâm Tĩnh, +8 Công Đức/giây & Buff x2.5 Công Đức (30s)!',
    buff: { id: 'offer_feast_buff', label: 'Phước Đức Trai Tăng (x2.5)', icon: '🍲', duration: 30, meritMult: 2.5, goldenAura: true }
  },
  {
    id: 'offer_temple',
    name: 'Đại Công Đức Trùng Tu Chùa',
    emoji: '🏯',
    cost: 850,
    xpGain: 900,
    mpsBonus: 18,
    desc: 'Công đức vô lượng! Nhận +900 Tâm Tĩnh, +18 Công Đức/giây vĩnh viễn & Buff x3 Công Đức (25s)!',
    buff: { id: 'offer_grand_buff', label: 'Đại Công Đức Xây Chùa (x3)', icon: '🏯', duration: 25, meritMult: 3, goldenAura: true }
  }
];

export const CALLIGRAPHY_SETS = [
  {
    title: 'Tâm Tịnh Qua Môn',
    chars: ['TÂM', 'TỊNH', 'QUA', 'MÔN'],
    meaning: 'Giữ lòng an định trước mùa thi, từ Vi Mô tới Kinh Tế Lượng đều qua nhẹ nhàng!'
  },
  {
    title: 'Bất Đa Cộng Tuyến',
    chars: ['BẤT', 'ĐA', 'CỘNG', 'TUYẾN'],
    meaning: 'Chạy hồi quy OLS một phát ăn ngay: VIF nhỏ đẹp, không phương sai sai số thay đổi, p-value < 0.01!'
  },
  {
    title: 'Nợ Có Bằng Nhau',
    chars: ['NỢ', 'CÓ', 'BẰNG', 'NHAU'],
    meaning: 'Phước báu lớn nhất đời sinh viên Kinh tế: lập Bảng Cân Đối Kế Toán khớp từng đồng ngay lần đầu!'
  },
  {
    title: 'Cung Cầu Cân Bằng',
    chars: ['CUNG', 'CẦU', 'CÂN', 'BẰNG'],
    meaning: 'Thị trường hài hòa, năng lực đi đôi cơ hội — tâm an định giữa mọi biến động kinh tế!'
  },
  {
    title: 'Dòng Tiền Dương Mãi',
    chars: ['DÒNG', 'TIỀN', 'DƯƠNG', 'MÃI'],
    meaning: 'NPV lớn hơn 0, IRR vượt xa WACC — ví sinh viên cuối tháng vẫn rủng rỉnh bình an!'
  },
  {
    title: 'Cân Bằng Nash Đạt',
    chars: ['CÂN', 'BẰNG', 'NASH', 'ĐẠT'],
    meaning: 'Thấu hiểu Lý Thuyết Trò Chơi: làm việc nhóm ăn ý, không ai phải gánh slide một mình lúc 2h sáng!'
  },
  {
    title: 'Học Bổng Toàn Phần',
    chars: ['HỌC', 'BỔNG', 'TOÀN', 'PHẦN'],
    meaning: 'GPA chạm đỉnh 3.8+, điểm A+ đều tay, chi phí cơ hội của những đêm ôn bài nở hoa rực rỡ!'
  },
  {
    title: 'Lãi Kép Tri Thức',
    chars: ['LÃI', 'KÉP', 'TRI', 'THỨC'],
    meaning: 'Mỗi ngày tiến bộ 1%, sức mạnh lãi kép của kiến thức kinh tế sẽ tạo nên kỳ tích đường dài!'
  },
  {
    title: 'Tăng Trưởng Bền Vững',
    chars: ['TĂNG', 'TRƯỞNG', 'BỀN', 'VỮNG'],
    meaning: 'GDP bản thân tăng trưởng ổn định, lạm phát áp lực giảm dần, hạnh phúc nội tâm đạt đỉnh!'
  },
  {
    title: 'Định Giá Chuẩn Xác',
    chars: ['ĐỊNH', 'GIÁ', 'CHUẨN', 'XÁC'],
    meaning: 'Nhìn thấu giá trị nội tại của mình và thị trường — không FOMO, không hoảng loạn, đầu tư sáng suốt!'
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

export const MARKET_ITEMS = [
  {
    id: 'veg_bao',
    name: 'Bánh Bao Chay Nấm Hương',
    emoji: '🥟',
    meritCost: 45,
    herbCost: 2,
    desc: 'Bánh bao nóng hổi thơm lừng: tặng ngay +95 Công Đức & +45 Tâm Tĩnh!'
  },
  {
    id: 'lingzhi_pho',
    name: 'Phở Chay Nấm Linh Chi',
    emoji: '🍜',
    meritCost: 75,
    herbCost: 3,
    desc: 'Nạp năng lượng chạy deadline: kích hoạt Buff x2 Công Đức trong 35 giây!'
  },
  {
    id: 'mountain_tea_pack',
    name: 'Hộp Trà Tuyết Shan Cổ Thụ',
    emoji: '🍵',
    meritCost: 65,
    herbCost: 2,
    desc: 'Nhận ngay +2 Ấm Trà Sen & Buff x2 Tốc Độ Niệm Phật trong 30 giây!'
  },
  {
    id: 'agarwood_relic',
    name: 'Pháp Khí Chuỗi Trầm Hương',
    emoji: '📿',
    meritCost: 190,
    herbCost: 5,
    desc: 'Pháp khí quý hiếm: tăng vĩnh viễn +6 Công Đức/giây (MPS) cộng dồn!'
  },
  {
    id: 'ancient_sarira_shard',
    name: 'Mảnh Xá Lợi Cổ Tự',
    emoji: '💎',
    meritCost: 320,
    herbCost: 8,
    desc: 'Bảo vật Chợ Chay: tặng +220 Tâm Tĩnh & tăng vĩnh viễn +10% hệ số Công Đức!'
  },
  {
    id: 'tofu_sichuan_box',
    name: 'Đậu Hũ Tứ Xuyên Chay Cay Nhẹ',
    emoji: '🍲',
    meritCost: 55,
    herbCost: 2,
    desc: 'Ăn là tỉnh táo học bài: nhận ngay +120 Công Đức & nạp đầy 50% Thanh Nhất Tâm!'
  },
  {
    id: 'soy_sauce_elixir',
    name: 'Tương Đậu Nành Gia Truyền',
    emoji: '🍶',
    meritCost: 95,
    herbCost: 3,
    desc: 'Bí kíp đầu bếp chùa: tăng x2 Công Đức khi Vái Lạy & Nấu Chay trong 40 giây!'
  },
  {
    id: 'iron_wok_relic',
    name: 'Chảo Gang Thiền Sư (Pháp Khí Bếp)',
    emoji: '🍳',
    meritCost: 240,
    herbCost: 6,
    desc: 'Pháp khí trù phòng: tự động tăng vĩnh viễn +8 Công Đức/giây (MPS) cộng dồn!'
  }
];

export const VEG_RECIPES = [
  {
    id: 'pho_chay',
    name: 'Phở Chay Nấm Đông Cô',
    emoji: '🍜',
    herbCost: 0,
    ingredients: ['🍄 Nấm Đông Cô', '🥬 Rau Cải Ngọt', '🍜 Bánh Phở', '🌿 Ngò Gai'],
    baseMerit: 80,
    baseXp: 30,
    desc: 'Miễn phí nguyên liệu! Nước dùng thanh ngọt từ củ quả, thưởng Công Đức + Buff x1.5 (20s).',
    buff: { id: 'cook_pho', label: 'Hương Phở Chay (x1.5 Công Đức)', icon: '🍜', duration: 20, meritMult: 1.5 }
  },
  {
    id: 'banh_bao_chay',
    name: 'Bánh Bao Chay Nhân Nấm',
    emoji: '🥟',
    herbCost: 1,
    ingredients: ['🌾 Bột Mì Trắng', '🍄 Nấm Mèo', '🥕 Cà Rốt Hạt Lựu', '🌿 Thảo Dược Núi'],
    baseMerit: 145,
    baseXp: 45,
    teaBonus: 2,
    desc: 'Cần 1 🌿 Thảo Dược: Hấp nóng thơm lừng, thưởng +2 Ấm Trà Sen & +145 Công Đức!',
    buff: { id: 'cook_bao', label: 'No Bụng Tinh Tấn (x2 Vái Lạy)', icon: '🥟', duration: 25, chantMult: 2 }
  },
  {
    id: 'lau_nam_linh_chi',
    name: 'Lẩu Nấm Linh Chi Tuyết Liên',
    emoji: '🥘',
    herbCost: 2,
    ingredients: ['🍄 Linh Chi Đỏ', '🪷 Tuyết Liên Hoa', '🧈 Đậu Hũ Non', '🥬 Cải Thảo'],
    baseMerit: 240,
    baseXp: 75,
    desc: 'Cần 2 🌿 Thảo Dược: Nồi lẩu thượng hạng giúp kích hoạt Buff x2 Công Đức trong 35 giây!',
    buff: { id: 'cook_lau', label: 'Lẩu Nấm Bồi Bổ (x2 Công Đức)', icon: '🥘', duration: 35, meritMult: 2, goldenAura: true }
  },
  {
    id: 'mam_co_hoang_kim',
    name: 'Mâm Cỗ Chay Cúng Dường Hoàng Kim',
    emoji: '🍱',
    herbCost: 3,
    ingredients: ['🌿 Nhân Sâm Núi', '🍄 Nấm Truffle Chay', '🪷 Hạt Sen Vàng', '🍶 Tương Cổ Truyền'],
    baseMerit: 420,
    baseXp: 130,
    desc: 'Cần 3 🌿 Thảo Dược: Tuyệt phẩm trù phòng! Thưởng cực khủng + Buff x2.5 Công Đức (35s)!',
    buff: { id: 'cook_feast', label: 'Phước Lộc Mâm Cỗ Chay (x2.5)', icon: '🍱', duration: 35, meritMult: 2.5, goldenAura: true }
  }
];

export const WILD_HERB_TYPES = [
  { id: 'ginseng', name: 'Nhân Sâm Núi', emoji: '🌿', color: 0x4ade80, value: 1 },
  { id: 'lingzhi', name: 'Nấm Linh Chi Đỏ', emoji: '🍄', color: 0xf97316, value: 2 },
  { id: 'snow_lotus', name: 'Tuyết Liên Hoa', emoji: '🪷', color: 0x93c5fd, value: 2 },
  { id: 'ancient_tea', name: 'Lá Trà Cổ Thụ', emoji: '🍃', color: 0xfacc15, value: 1 }
];

export const PILGRIMAGE_ENCOUNTERS = [
  {
    title: '👴 Lão Ẩn Sĩ Đỉnh Núi',
    text: '“Thí chủ leo bậc đá không thở dốc, tặng 3 bó Thảo Dược & +85 Công Đức!”',
    herbs: 3,
    merit: 85,
    xp: 35
  },
  {
    title: '🦌 Hươu Sao Nghe Kinh',
    text: '“Chú hươu rừng dừng chân nghe niệm Phật, rơi lại vầng phước lành +110 Công Đức!”',
    herbs: 1,
    merit: 110,
    xp: 45
  },
  {
    title: '📜 Bia Đá Cổ Kinh Tế Học',
    text: '“Khắc câu: Quy luật cung cầu không thắng nổi lòng từ bi! Nhận Buff x2 Công Đức (25s)!”',
    herbs: 2,
    merit: 65,
    xp: 30,
    buff: { id: 'mountain_insight', label: 'Ngộ Đạo Đỉnh Núi (x2)', icon: '⛰️', duration: 25, meritMult: 2 }
  }
];

export const ECON_GOD_BLESSINGS = [
  {
    id: 'invisible_hand',
    name: '🤲 Bàn Tay Vô Hình Độ Trì',
    desc: '+50% Công Đức toàn chùa trong 30 giây!',
    buff: { id: 'econ_invisible_hand', label: 'Bàn Tay Vô Hình (+50%)', icon: '🤲', duration: 30, meritMult: 1.5, goldenAura: true }
  },
  {
    id: 'demand_shift_right',
    name: '📈 Đường Cầu Dịch Phải',
    desc: 'x2 Tốc Độ & Thưởng Gõ Mõ Niệm Phật trong 30 giây!',
    buff: { id: 'econ_demand_right', label: 'Đường Cầu Dịch Phải (x2 Mõ)', icon: '📈', duration: 30, chantMult: 2, goldenAura: true }
  },
  {
    id: 'nash_equilibrium',
    name: '⚖️ Cân Bằng Nash Sân Chùa',
    desc: 'Gió thu tự động quét sạch lá vàng trong 30 giây!',
    buff: { id: 'econ_nash', label: 'Cân Bằng Nash (Tự Quét Lá)', icon: '⚖️', duration: 30, autoSweep: true, goldenAura: true }
  },
  {
    id: 'econometrics_pass',
    name: '📊 Vượt Kiếp Kinh Tế Lượng',
    desc: 'Mô hình R² = 0.99! Tặng ngay +100 Công Đức & Hào Quang Vàng (20s)!',
    instantMerit: 100,
    buff: { id: 'econ_pass', label: 'Vượt Kiếp Kinh Tế Lượng', icon: '📊', duration: 20, goldenAura: true }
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
    id: 'de_tu_kinh_te',
    title: 'Đệ Tử Siêu Nhân Kinh Tế',
    icon: '🦸',
    desc: 'Vái lạy cầu độ trước bàn thờ Siêu Nhân Kinh Tế 3 lần.',
    statKey: 'econWorships',
    target: 3,
    rewardMerit: 95,
    permBonusPct: 6
  },
  {
    id: 'thay_boi_xem_voi',
    title: 'Đại Thí Chủ Cúng Dường',
    icon: '🪙',
    desc: 'Cúng dường tại Hòm Công Đức tổng cộng 3 lần.',
    statKey: 'fortunesDrawn',
    target: 3,
    rewardMerit: 90,
    permBonusPct: 6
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
    id: 'hanh_huong_thap_phuong',
    title: 'Hành Giả Thập Phương',
    icon: '⛰️',
    desc: 'Hái 5 bó Thảo Dược trên Đường Leo Núi hoặc đi Thăm Chùa Bạn Bè.',
    statKey: 'herbsCollected',
    target: 5,
    rewardMerit: 85,
    permBonusPct: 6
  }
];

export const NPC_ACTIVITIES = [
  '🟢 Đang gõ mõ',
  '🟢 Đang ngồi thiền',
  '🟢 Đang pha trà sen',
  '🟢 Đang quét lá',
  '🟢 Đang cưỡi mây',
  '🟢 Đang vái Siêu Nhân Kinh Tế',
  '🟢 Đang leo núi hái thảo dược',
  '🟢 Đang đi Chợ Chay'
];

export const DEFAULT_RIVALS = [
  { id: 'r1', name: 'Bổn Ngộ Liêm', score: 180, rate: 1.2, rankTitle: 'Sa Di Tinh Tấn', status: '🟢 Đang quét lá', decor: ['koi_fish'] },
  { id: 'r2', name: 'Chân Hằng Hoan', score: 420, rate: 2.1, rankTitle: 'Hành Giả Ngàn Lạy', status: '🟢 Đang gõ mõ', decor: ['koi_fish', 'lanterns'] },
  { id: 'r3', name: 'Thích An Nhiên', score: 690, rate: 2.6, rankTitle: 'Hành Giả Ngàn Lạy', status: '🟢 Đang ngồi thiền', decor: ['lanterns'] },
  { id: 'r4', name: 'Nghiêm Nguyệt Tịnh Đoan', score: 980, rate: 3.0, rankTitle: 'Tỳ Kheo Thanh Tịnh', status: '🟢 Đang pha trà sen', decor: ['koi_fish', 'incense_burner'] },
  { id: 'r5', name: 'Quảng Đức Sa Di', score: 1320, rate: 3.4, rankTitle: 'Tỳ Kheo Thanh Tịnh', status: '🟢 Đang leo núi hái thảo dược', decor: ['lanterns', 'incense_burner'] },
  { id: 'r6', name: 'Cung Vạn Diệm Nghi', score: 1750, rate: 4.1, rankTitle: 'Đại Đức An Nhiên', status: '🟢 Đang vái Siêu Nhân Kinh Tế', decor: ['koi_fish', 'lanterns', 'incense_burner'] },
  { id: 'r7', name: 'Diệu Âm Liên Hoa', score: 2280, rate: 4.6, rankTitle: 'Đại Đức An Nhiên', status: '🟢 Đang đi Chợ Chay', decor: ['koi_fish', 'sacred_tree'] },
  { id: 'r8', name: 'Tịnh Tâm Cư Sĩ', score: 2940, rate: 5.2, rankTitle: 'Thượng Tọa Giác Ngộ', status: '🟢 Đang cưỡi mây', decor: ['koi_fish', 'lanterns', 'sacred_tree'] },
  { id: 'r9', name: 'Thích Thanh Tịnh', score: 3680, rate: 5.8, rankTitle: 'Thượng Tọa Giác Ngộ', status: '🟢 Đang gõ mõ', decor: ['lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r10', name: 'Minh Nguyệt Thiền Sư', score: 4520, rate: 6.4, rankTitle: 'Thiền Sư Viên Minh', status: '🟢 Đang ngồi thiền', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r11', name: 'Huệ Đăng Pháp Sư', score: 5600, rate: 7.2, rankTitle: 'Thiền Sư Viên Minh', status: '🟢 Đang pha trà sen', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r12', name: 'Trí Hải Thiền Giả', score: 6850, rate: 8.0, rankTitle: 'Thiền Sư Viên Minh • 💎1', status: '🟢 Đang cưỡi mây', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r13', name: 'Thích Đạo Hạnh', score: 8200, rate: 8.8, rankTitle: 'Thiền Sư Viên Minh • 💎1', status: '🟢 Đang vái Siêu Nhân Kinh Tế', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r14', name: 'Tâm An Bất Biến', score: 9750, rate: 9.5, rankTitle: 'Thiền Sư Viên Minh • 💎1', status: '🟢 Đang gõ mõ', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r15', name: 'Viên Giác Cư Sĩ', score: 11400, rate: 10.4, rankTitle: 'Thiền Sư Viên Minh • 💎2', status: '🟢 Đang ngồi thiền', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r16', name: 'Như Lai Bảo Châu', score: 13600, rate: 11.2, rankTitle: 'Thiền Sư Viên Minh • 💎2', status: '🟢 Đang leo núi hái thảo dược', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r17', name: 'Liên Trì Hải Hội', score: 15900, rate: 12.0, rankTitle: 'Thiền Sư Viên Minh • 💎2', status: '🟢 Đang đi Chợ Chay', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r18', name: 'Thích Minh Tuệ', score: 18400, rate: 12.8, rankTitle: 'Thiền Sư Viên Minh • 💎3', status: '🟢 Đang cưỡi mây', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r19', name: 'Phúc Lộc Thọ Tăng', score: 21200, rate: 13.5, rankTitle: 'Thiền Sư Viên Minh • 💎3', status: '🟢 Đang gõ mõ', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r20', name: 'Ngộ Không Hành Giả', score: 24600, rate: 14.5, rankTitle: 'Thiền Sư Viên Minh • 💎4', status: '🟢 Đang cưỡi mây', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r21', name: 'Đại Bi Vô Lượng', score: 28500, rate: 15.8, rankTitle: 'Thiền Sư Viên Minh • 💎5', status: '🟢 Đang ngồi thiền', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] },
  { id: 'r22', name: 'Chùa Trấn Hồ Sư Tổ', score: 33800, rate: 17.0, rankTitle: 'Thiền Sư Viên Minh • 💎6', status: '🟢 Đang vái Siêu Nhân Kinh Tế', decor: ['koi_fish', 'lanterns', 'incense_burner', 'sacred_tree'] }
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
    title: 'Mô Hình Hồi Quy Không Đa Cộng Tuyến',
    poem: '“R-squared cao vút tận mây xanh,\nKinh tế lượng qua môn thật ngon lành.”',
    buffLabel: '💰 Tặng ngay +95 Công Đức & Hào Quang Vàng (20s)',
    apply: (state) => {
      state.addReward(95, 25, 'Lộc Quẻ Xăm Đại Cát');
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
  '🧋 Trà sữa full topping quên chạy Stata',
  '🛒 Chốt đơn 0đ vượt ngân sách tiêu dùng',
  '📱 Lướt TikTok 5 phút (chi phí cơ hội 2 tiếng)',
  '📉 FOMO bắt đáy chứng khoán không phân tích',
  '😴 Bỏ tiết Kinh Tế Lượng 7h sáng'
];

export const PILGRIM_PROFILES = [
  {
    role: 'Sinh Viên Kinh Tế Lượng',
    shirtColor: 0x3b82f6,
    speech: '📊 Chạy Stata ra p-value = 0.89, cứu con!',
    advices: [
      '“Mô hình hồi quy không bị đa cộng tuyến là phước đức ba đời — kiểm tra lại biến trễ & cỡ mẫu nhé thí chủ!”',
      '“P-value lớn không phải trời sập, có khi lý thuyết kinh tế đang bảo thí chủ xem lại biến kiểm soát đấy!”',
      '“R-squared cao quá cũng chớ vội mừng kẻo hồi quy giả mạo — tâm tĩnh đọc kỹ kiểm định Durbin-Watson nha!”',
      '“Đừng chỉ thuộc lòng công thức OLS, hiểu ý nghĩa kinh tế của từng hệ số β thì vào phòng thi auto A+!”'
    ]
  },
  {
    role: 'Sinh Viên Kế Toán - Kiểm Toán',
    shirtColor: 0x0ea5e9,
    speech: '🧾 Bảng cân đối lệch 100 đồng từ tối qua...',
    advices: [
      '“Nợ phải bằng Có cũng như Tâm phải cân bằng với Cảnh — nghỉ 5 phút uống trà rồi dò lại bút toán kết chuyển!”',
      '“Lệch số chia hết cho 9 thường là do gõ đảo ngược hai chữ số đấy thí chủ, soi nhẹ một lượt là ra ngay!”',
      '“Chi phí chìm đã qua thì buông bỏ, đừng tiếc nuối như khoản lỗ không thể thu hồi trong sổ sách!”'
    ]
  },
  {
    role: 'Sinh Viên Tài Chính Doanh Nghiệp',
    shirtColor: 0x0f766e,
    speech: '💰 Tính NPV hoài mà chiết khấu toàn âm...',
    advices: [
      '“Đầu tư vào tri thức và sức khỏe luôn có NPV dương vô cực và tỷ suất sinh lời nội bộ IRR cao nhất đời người!”',
      '“Lãi kép là kỳ quan thứ 8 của thế giới: mỗi ngày đọc thêm 15 trang sách kinh tế, 4 năm sau khác biệt một trời!”',
      '“Đừng bỏ hết trứng vào một giỏ — học chuyên ngành thật sâu nhưng nhớ rèn thêm tiếng Anh & Excel/Python nữa nha!”'
    ]
  },
  {
    role: 'Sinh Viên Kinh Tế Vi Mô',
    shirtColor: 0x6366f1,
    speech: '📈 Đường bàng quan với đường ngân sách loạn quá!',
    advices: [
      '“Mọi lựa chọn đều có chi phí cơ hội: ngủ nướng thêm 1 tiếng có thể đổi bằng 1 buổi học mất gốc đấy thí chủ!”',
      '“Lợi ích cận biên giảm dần: cày 8 tiếng liên tục không hiệu quả bằng học sâu 2 tiếng rồi nghỉ ngơi có kỷ luật!”',
      '“Tối đa hóa hàm hữu dụng không nằm ở việc mua thật nhiều, mà ở việc biết đủ và chọn đúng thứ mình cần!”'
    ]
  },
  {
    role: 'Sinh Viên Kinh Tế Vĩ Mô',
    shirtColor: 0x2563eb,
    speech: '🏛️ Đường IS-LM dịch trái hay dịch phải ạ?',
    advices: [
      '“Chính sách tài khóa đẩy IS, chính sách tiền tệ đẩy LM — vẽ ra giấy nháp 3 lần là nhớ cả đời không quên!”',
      '“Lạm phát tri thức không bao giờ xảy ra, chỉ có lạm phát lo âu mới làm giảm GDP hạnh phúc của sinh viên thôi!”',
      '“Đọc thêm bản tin vĩ mô, lãi suất và tỷ giá mỗi sáng: lý thuyết trong giáo trình sẽ sống dậy cực kỳ dễ hiểu!”'
    ]
  },
  {
    role: 'Sinh Viên Marketing & Kinh Doanh',
    shirtColor: 0xec4899,
    speech: '📣 2h sáng vẫn sửa slide thuyết trình nhóm...',
    advices: [
      '“Định vị bản thân rõ ràng như thương hiệu lớn: biết điểm mạnh của mình thì ra trường nhà tuyển dụng tự tìm tới!”',
      '“Làm bài nhóm nhớ áp dụng Lý thuyết trò chơi: phân chia KPI rõ ràng ngay từ ngày đầu để đạt Cân bằng Nash!”',
      '“Insight sâu sắc nhất luôn đến từ sự lắng nghe chân thành — tắt điện thoại 10 phút rồi viết lại brief sẽ cực mượt!”'
    ]
  },
  {
    role: 'Sinh Viên Làm Khóa Luận Kinh Tế',
    shirtColor: 0x7c3aed,
    speech: '📝 Thầy hướng dẫn vừa thả 68 comment đỏ...',
    advices: [
      '“Mỗi comment đỏ là một lần kiểm định giúp khóa luận của thí chủ vững chắc trước hội đồng bảo vệ!”',
      '“Chạy dữ liệu bảng (Panel Data) nhớ kiểm tra Hausman Test để chọn FEM hay REM, và luôn sao lưu file lên Drive!”',
      '“Đừng chờ hoàn hảo mới gõ phím — cứ viết hết phần tổng quan nghiên cứu trước rồi gọt giũa sau sẽ nhẹ đầu gấp mười!”'
    ]
  },
  {
    role: 'Nhà Đầu Tư Sinh Viên F0',
    shirtColor: 0x059669,
    speech: '📉 Thị trường đỏ rực, xin sư phụ độ trì!',
    advices: [
      '“Tâm bất biến giữa bảng điện vạn biến — đầu tư bằng tiền nhàn rỗi và kiến thức, tuyệt đối không all-in theo tin đồn!”',
      '“Biên an toàn (Margin of Safety) trong đầu tư cũng giống sự điềm tĩnh trong tâm: giữ vững kỷ luật mới ngủ ngon!”',
      '“Nến xanh nến đỏ đều là vô thường, chỉ có GPA đẹp và năng lực tạo dòng tiền của bản thân mới là tài sản thật!”'
    ]
  },
  {
    role: 'Sinh Viên Săn Thực Tập',
    shirtColor: 0xd97706,
    speech: '💼 Rải 20 chiếc CV mà chưa thấy mail phỏng vấn...',
    advices: [
      '“Mỗi lần chỉnh CV là một bước tăng năng suất biên — nhớ lượng hóa thành tích bằng con số cụ thể nhé thí chủ!”',
      '“Từ chối không có nghĩa là mình kém, chỉ là chưa gặp điểm cân bằng cung – cầu lao động phù hợp mà thôi!”',
      '“Tự tin trình bày tư duy giải quyết vấn đề khi phỏng vấn, nhà tuyển dụng thích sinh viên ham học và chân thành!”'
    ]
  },
  {
    role: 'Cú Đêm Ôn Thi Cuối Kỳ',
    shirtColor: 0x475569,
    speech: '☕ Uống 3 ly cà phê ôn Nguyên Lý Kinh Tế...',
    advices: [
      '“Thức trắng đêm khiến năng suất cận biên về âm — ngủ đủ 6–7 tiếng não mới lưu được đồ thị cung cầu vào trí nhớ dài hạn!”',
      '“Ôn thi theo quy luật Pareto 80/20: nắm chắc 20% chương trọng tâm chiếm 80% điểm số trước khi lan man!”',
      '“Mời thí chủ chén Trà Sen Tịnh Tâm: hít sâu thở đều, tâm sáng thì đọc đề câu nào cũng thấy quen!”'
    ]
  }
];

export const CHANT_VERSES = [
  '“Tâm bất biến giữa bảng điện vạn biến, GPA vững vàng giữa mùa thi bão giông...”',
  '“Mô hình hồi quy không bị đa cộng tuyến là phước đức ba đời...”',
  '“Chi phí cơ hội lớn nhất của tuổi trẻ là để âu lo đánh cắp sự tập trung hôm nay...”',
  '“Hàm hữu dụng đạt cực đại khi lòng an nhiên và tri thức mỗi ngày một đầy...”',
  '“Nợ và Có cân bằng trong sổ sách, Tâm và Trí cân bằng trong cuộc đời...”',
  '“Lãi kép của kỷ luật nhỏ mỗi ngày tạo nên sự giàu có bền vững mai sau...”',
  '“Biết đủ là giàu có nhất, ham học là tài sản sinh lời cao nhất...”',
  '“Áp dụng quy luật 80/20: bỏ bớt phiền não thừa, giữ lại điều thật sự giá trị...”',
  '“Tâm tịnh thì tự khắc qua môn, chăm chỉ đều tay tự khắc hái học bổng...”',
  '“Đừng để chi phí chìm quá khứ níu chân quyết định sáng suốt ở hiện tại...”'
];

export const DISTRACTING_THOUGHTS = [
  '☁️ Deadline Kinh Tế Lượng tối nay...',
  '☁️ Mô hình hồi quy bị đa cộng tuyến rồi...',
  '☁️ P-value > 0.05 làm sao đây...',
  '☁️ Bảng Cân Đối Kế Toán lệch 100 đồng...',
  '☁️ Đường IS-LM dịch sang đâu nhỉ...',
  '☁️ Nhóm trưởng hỏi đã làm slide chưa...',
  '☁️ Cuối tháng dòng tiền hơi âm...',
  '☁️ Hôm nay thị trường xanh hay đỏ...'
];

export const TICKER_MESSAGES = [
  '📈 Châm ngôn SV Kinh Tế: “Chi phí cơ hội lớn nhất của sự trì hoãn là phiên bản xuất sắc hơn của chính mình!”',
  '📊 Kinh Tế Lượng độ trì: “Chúc mô hình OLS sạch đa cộng tuyến, VIF < 2, R² đẹp và p-value < 0.05!”',
  '💰 Tài Chính & Đời Sống: “Đầu tư vào tri thức & sức khỏe luôn là dự án có NPV dương vĩnh viễn!”',
  '🧾 Triết lý Kế Toán: “Sunk cost (chi phí chìm) đã qua thì buông bỏ — tập trung tối ưu hóa hiện tại!”',
  '🖌️ Ghé Bàn Thư Pháp bên Hồ Sen viết liễn Sinh Viên Kinh Tế & lên đỉnh núi Ngồi Thiền Thỉnh Kinh!',
  '🏯 Khuôn viên Tịnh Tâm Tự vừa mở rộng đại quy mô! Khám phá Bảo Tháp Trí Tuệ, Vườn Đá Thiền, Chợ Chay & Hòm Công Đức!'
];

export function createDailyQuests() {
  return [
    {
      id: 'sweep_leaves',
      title: 'Quét lá vàng sân chùa',
      icon: '🧹',
      progress: 0,
      target: 12,
      rewardMerit: 70,
      rewardXp: 45,
      completed: false
    },
    {
      id: 'farm_chant',
      title: 'Vái lạy cầu độ tích công đức',
      icon: '🙏',
      progress: 0,
      target: 25,
      rewardMerit: 85,
      rewardXp: 55,
      completed: false
    },
    {
      id: 'offering_or_cook',
      title: 'Cúng dường hoặc Nấu món chay',
      icon: '🪙',
      progress: 0,
      target: 2,
      rewardMerit: 110,
      rewardXp: 70,
      completed: false
    },
    {
      id: 'mountain_zen',
      title: 'Viết thư pháp / Leo núi hái thuốc & Thiền',
      icon: '🖌️',
      progress: 0,
      target: 3,
      rewardMerit: 120,
      rewardXp: 80,
      completed: false
    }
  ];
}

// === DATA MINING THEORY DRILL: 100 ENGLISH QUESTIONS ===
export const ECON_QUIZ_QUESTIONS = [
  {
    "topic": "kNN",
    "q": "kNN is often called a 'lazy learner'. Why?",
    "options": [
      "It stores the training data and does the work only when a prediction is needed",
      "It always predicts the majority class",
      "It needs very few training observations",
      "It never uses the training labels"
    ],
    "answer": 0,
    "explain": "fit() only stores the data; distances are computed at prediction time, so prediction is slow on big data."
  },
  {
    "topic": "kNN",
    "q": "How does kNN classify a new observation?",
    "options": [
      "By the nearest cluster centroid",
      "By the class with the highest prior probability",
      "By fitting a regression line through the k points",
      "By the majority class among its k closest training points"
    ],
    "answer": 3,
    "explain": "Find the k nearest neighbours (usually Euclidean distance) and vote."
  },
  {
    "topic": "kNN",
    "q": "What is the main risk of k = 1?",
    "options": [
      "All points get the same class",
      "Underfitting: the boundary is too smooth",
      "The model cannot make predictions",
      "Overfitting: the prediction follows a single, possibly noisy, neighbour"
    ],
    "answer": 3,
    "explain": "Small k = high variance. Very large k = high bias: the largest class dominates."
  },
  {
    "topic": "kNN",
    "q": "What happens when k equals the number of training points?",
    "options": [
      "Distances are no longer needed but accuracy improves",
      "Every new point is assigned the majority class of the whole training set",
      "The model becomes perfect on test data",
      "kNN becomes identical to Naïve Bayes"
    ],
    "answer": 1,
    "explain": "All points vote, so local information is lost: extreme underfitting."
  },
  {
    "topic": "kNN",
    "q": "Why is an odd k often recommended in binary classification?",
    "options": [
      "It guarantees the best accuracy",
      "It removes the need for scaling",
      "It avoids ties in the vote",
      "It makes the algorithm faster"
    ],
    "answer": 2,
    "explain": "With two classes and odd k, one class always has the majority."
  },
  {
    "topic": "kNN",
    "q": "Which is the best way to choose k?",
    "options": [
      "Always use k = 5",
      "Use k equal to the number of features",
      "Cross-validation: try several k and keep the one with the best validation score",
      "Choose the k with the highest training accuracy"
    ],
    "answer": 2,
    "explain": "Training accuracy is optimistic (k = 1 gives 100%); choose k on validation data."
  },
  {
    "topic": "kNN",
    "q": "Features: GDP per capita (USD, thousands) and inflation (%). Without scaling, kNN distances are…",
    "options": [
      "equally influenced by both",
      "dominated by inflation",
      "dominated by GDP per capita",
      "unaffected because kNN rescales automatically"
    ],
    "answer": 2,
    "explain": "Differences of hundreds of USD dwarf differences of a few percentage points. Standardise first."
  },
  {
    "topic": "kNN",
    "q": "What does weights='distance' do in KNeighborsClassifier?",
    "options": [
      "It changes the distance from Euclidean to Manhattan",
      "It weights classes by their size",
      "It ignores neighbours that are too far",
      "Closer neighbours get a larger vote (weight 1/d)"
    ],
    "answer": 3,
    "explain": "A very close neighbour can then outvote several distant ones."
  },
  {
    "topic": "kNN",
    "q": "Why should a categorical variable like Region (North/Central/South) be one-hot encoded for kNN instead of coded 1/2/3?",
    "options": [
      "1/2/3 codes cause missing values",
      "Codes 1/2/3 create a false order and false distances between regions",
      "One-hot encoding reduces the number of columns",
      "kNN cannot read numbers"
    ],
    "answer": 1,
    "explain": "With 1/2/3, North–South would be 'twice as far' as North–Central, which has no meaning."
  },
  {
    "topic": "kNN",
    "q": "What is 'data leakage' when scaling for kNN?",
    "options": [
      "Using more than two features",
      "Scaling only the training set and not the test set",
      "Using StandardScaler instead of MinMaxScaler",
      "Fitting the scaler on all the data, including the test set"
    ],
    "answer": 3,
    "explain": "Fit the scaler on the training data only, then transform the test data with those parameters."
  },
  {
    "topic": "kNN",
    "q": "kNN can also be used to predict a numeric target such as GDP growth. How?",
    "options": [
      "By averaging the target values of the k nearest neighbours",
      "By computing a centroid for each class",
      "By voting on the most frequent value",
      "It cannot: kNN is only for classification"
    ],
    "answer": 0,
    "explain": "KNeighborsRegressor averages (or distance-weights) the neighbours' values."
  },
  {
    "topic": "kNN",
    "q": "Why does kNN perform worse when there are many irrelevant features?",
    "options": [
      "kNN cannot store many columns",
      "Irrelevant features add noise to the distances (curse of dimensionality)",
      "Many features always cause ties",
      "Irrelevant features change the labels"
    ],
    "answer": 1,
    "explain": "Distances become less meaningful in high dimensions; select or reduce features."
  },
  {
    "topic": "Naïve Bayes",
    "q": "Bayes' rule used by Naïve Bayes states that P(y | x) is proportional to…",
    "options": [
      "P(y) × P(x | y)",
      "P(y | x) × P(x)",
      "P(x | y) / P(y)",
      "P(x) × P(y)"
    ],
    "answer": 0,
    "explain": "Posterior ∝ prior × likelihood; dividing by the sum over classes gives a probability."
  },
  {
    "topic": "Naïve Bayes",
    "q": "Why is Naïve Bayes called 'naïve'?",
    "options": [
      "It only works with two classes",
      "It assumes all features are normally distributed",
      "It assumes features are conditionally independent given the class",
      "It ignores class priors"
    ],
    "answer": 2,
    "explain": "P(x | y) is computed as a product of P(xᵢ | y), as if features were independent within each class."
  },
  {
    "topic": "Naïve Bayes",
    "q": "How is the prior P(y) usually estimated?",
    "options": [
      "By the share of training observations in each class",
      "By cross-validation",
      "By the mean of each feature",
      "As 1 divided by the number of classes, always"
    ],
    "answer": 0,
    "explain": "E.g. 4 poor households out of 10 → P(Poor) = 0.4 (it can also be set from official statistics)."
  },
  {
    "topic": "Naïve Bayes",
    "q": "Which Naïve Bayes variant fits continuous features such as income?",
    "options": [
      "CategoricalNB",
      "MultinomialNB",
      "BernoulliNB",
      "GaussianNB"
    ],
    "answer": 3,
    "explain": "GaussianNB uses a normal density per feature and class (mean and variance)."
  },
  {
    "topic": "Naïve Bayes",
    "q": "Which variant fits word counts in policy documents?",
    "options": [
      "KNeighborsClassifier",
      "MultinomialNB",
      "GaussianNB",
      "BernoulliNB"
    ],
    "answer": 1,
    "explain": "MultinomialNB models counts (term frequencies)."
  },
  {
    "topic": "Naïve Bayes",
    "q": "Which variant fits yes/no features (has a bank account, owns land)?",
    "options": [
      "MultinomialNB",
      "Linear regression",
      "BernoulliNB",
      "GaussianNB"
    ],
    "answer": 2,
    "explain": "BernoulliNB models binary 0/1 features; CategoricalNB handles more than two categories."
  },
  {
    "topic": "Naïve Bayes",
    "q": "Score(Poor) = 0.06 and Score(Not poor) = 0.02. What is P(Poor | x)?",
    "options": [
      "0.03",
      "0.06",
      "0.25",
      "0.75"
    ],
    "answer": 3,
    "explain": "0.06 / (0.06 + 0.02) = 0.75."
  },
  {
    "topic": "Naïve Bayes",
    "q": "What does predict_proba return for a Naïve Bayes model?",
    "options": [
      "The likelihood of each feature",
      "The posterior probability of each class",
      "The predicted class labels",
      "The priors only"
    ],
    "answer": 1,
    "explain": "One column per class, in the order of model.classes_."
  },
  {
    "topic": "Naïve Bayes",
    "q": "Including both 'income' and 'income in USD' (the same information) in Naïve Bayes will…",
    "options": [
      "cause an error",
      "have no effect",
      "double-count the evidence and make probabilities over-confident",
      "improve accuracy a lot"
    ],
    "answer": 2,
    "explain": "Strongly correlated features violate the independence assumption."
  },
  {
    "topic": "Naïve Bayes",
    "q": "Which is a strength of Naïve Bayes?",
    "options": [
      "Never needs any assumption",
      "Captures every interaction between features",
      "Always gives well-calibrated probabilities",
      "Fast and works reasonably with small training sets"
    ],
    "answer": 3,
    "explain": "Few parameters to estimate; a good baseline, though probabilities can be extreme."
  },
  {
    "topic": "Naïve Bayes",
    "q": "GaussianNB estimates, for each class and feature,…",
    "options": [
      "a median and an IQR",
      "a centroid and a radius",
      "a mean and a variance",
      "support and confidence"
    ],
    "answer": 2,
    "explain": "Stored in theta_ (means) and var_ (variances)."
  },
  {
    "topic": "Naïve Bayes",
    "q": "Does Naïve Bayes need feature scaling?",
    "options": [
      "Only for categorical features",
      "Yes: always standardise",
      "No: it does not use distances",
      "Only min-max scaling works"
    ],
    "answer": 2,
    "explain": "Probabilities are computed per feature, so units do not matter (unlike kNN or K-means)."
  },
  {
    "topic": "NB + Laplace",
    "q": "What is the zero-frequency problem in Naïve Bayes?",
    "options": [
      "Features with value 0 are ignored",
      "The prior of the smallest class becomes 0",
      "Classes with zero observations are removed",
      "A value never seen with a class gives P = 0 and wipes out the whole product"
    ],
    "answer": 3,
    "explain": "One zero factor makes the class score zero, whatever the other evidence."
  },
  {
    "topic": "NB + Laplace",
    "q": "Laplace smoothing computes P(value | class) as…",
    "options": [
      "count / n",
      "(count + 1) / (n + 1)",
      "(count + 1) / (n + k)",
      "(count + k) / (n + k)"
    ],
    "answer": 2,
    "explain": "k = number of possible values of the feature, so the probabilities still sum to 1."
  },
  {
    "topic": "NB + Laplace",
    "q": "For a feature Size with values Small/Medium/Large, k in the Laplace formula is…",
    "options": [
      "2",
      "3",
      "the number of rows",
      "1"
    ],
    "answer": 1,
    "explain": "k = number of categories of that feature."
  },
  {
    "topic": "NB + Laplace",
    "q": "Class Default = Yes has 4 firms, none of them Large (Size has 3 values). With Laplace, P(Large | Yes) =",
    "options": [
      "1/7 ≈ 0.143",
      "1/5 = 0.2",
      "0",
      "1/4 = 0.25"
    ],
    "answer": 0,
    "explain": "(0 + 1) / (4 + 3) = 1/7."
  },
  {
    "topic": "NB + Laplace",
    "q": "Policy consequence of NOT smoothing in a poverty-targeting model?",
    "options": [
      "The model becomes slower",
      "No consequence: zeros are rare",
      "All households become eligible",
      "Some truly poor households get probability 0 and are excluded (exclusion error)"
    ],
    "answer": 3,
    "explain": "An attribute never seen among the poor in the sample rules them out completely."
  },
  {
    "topic": "NB + Laplace",
    "q": "In scikit-learn, Laplace smoothing in CategoricalNB is set by…",
    "options": [
      "laplace = 1",
      "smoothing = True",
      "var_smoothing = 1",
      "alpha = 1.0"
    ],
    "answer": 3,
    "explain": "alpha is the additive smoothing parameter (1 = Laplace)."
  },
  {
    "topic": "NB + Laplace",
    "q": "What happens as alpha becomes very large?",
    "options": [
      "Probabilities become exactly 0 or 1",
      "The prior is ignored",
      "All conditional probabilities move towards equal values",
      "The model becomes kNN"
    ],
    "answer": 2,
    "explain": "Too much smoothing washes out the information in the data."
  },
  {
    "topic": "NB + Laplace",
    "q": "In multinomial Naïve Bayes for text, the Laplace denominator is N_c + |V|. What is |V|?",
    "options": [
      "The length of the new document",
      "The number of classes",
      "The number of documents",
      "The vocabulary size (number of distinct words)"
    ],
    "answer": 3,
    "explain": "Each word in the vocabulary gets +1, so |V| is added in total."
  },
  {
    "topic": "NB + Laplace",
    "q": "A good way to spot zero cells before modelling is…",
    "options": [
      "df.describe()",
      "pd.crosstab(feature, target)",
      "a boxplot",
      "df.corr()"
    ],
    "answer": 1,
    "explain": "A crosstab shows category × class counts, including zeros."
  },
  {
    "topic": "NB + Laplace",
    "q": "Does Laplace smoothing change the class priors P(y) in the standard formula?",
    "options": [
      "Yes, it adds 1 to every class count",
      "No, it is applied to the conditional probabilities P(xᵢ | y)",
      "It removes the priors",
      "It sets all priors equal"
    ],
    "answer": 1,
    "explain": "Smoothing targets the likelihood counts (priors may be smoothed separately, but not by the standard Laplace step)."
  },
  {
    "topic": "Preprocessing",
    "q": "Min-max normalisation transforms x into…",
    "options": [
      "log(x)",
      "x / max",
      "(x − mean) / sd",
      "(x − min) / (max − min)"
    ],
    "answer": 3,
    "explain": "The result lies in [0, 1] for the training data."
  },
  {
    "topic": "Preprocessing",
    "q": "Z-score standardisation transforms x into…",
    "options": [
      "(x − median) / MAD",
      "(x − mean) / sd",
      "(x − min) / (max − min)",
      "x − mean"
    ],
    "answer": 1,
    "explain": "Mean 0, standard deviation 1 (StandardScaler)."
  },
  {
    "topic": "Preprocessing",
    "q": "Why is the median often preferred to the mean to fill missing income values?",
    "options": [
      "It is always larger",
      "It uses more data",
      "It keeps the variance unchanged",
      "It is not pulled by extreme incomes"
    ],
    "answer": 3,
    "explain": "Income is skewed; one very rich household moves the mean a lot."
  },
  {
    "topic": "Preprocessing",
    "q": "FDI of provinces: 85, 95, 110, 120, 150, 2,400 (USD m). Before scaling, a useful step is…",
    "options": [
      "rounding to integers",
      "one-hot encoding FDI",
      "deleting the largest province",
      "a log transform to reduce skewness"
    ],
    "answer": 3,
    "explain": "Otherwise min-max squeezes the five ordinary provinces close to 0."
  },
  {
    "topic": "Preprocessing",
    "q": "Which order is correct?",
    "options": [
      "Split train/test → fit scaler on train → transform train and test",
      "Fit scaler on all data → split → train",
      "Scale test only → split → train",
      "Train model → scale → split"
    ],
    "answer": 0,
    "explain": "Fitting on all data leaks test information into training."
  },
  {
    "topic": "Preprocessing",
    "q": "Duplicate rows in the training data mainly…",
    "options": [
      "only affect the test set",
      "give some observations extra weight and can bias the model",
      "improve accuracy",
      "are removed automatically by kNN"
    ],
    "answer": 1,
    "explain": "Remove exact duplicates (e.g. drop_duplicates()) before modelling."
  },
  {
    "topic": "Preprocessing",
    "q": "Equal-width discretisation of GDP per capita from 1,500 to 4,200 into 3 bins gives a bin width of…",
    "options": [
      "2,700",
      "1,400",
      "1,350",
      "900"
    ],
    "answer": 3,
    "explain": "(4,200 − 1,500) / 3 = 900."
  },
  {
    "topic": "Preprocessing",
    "q": "Evaluating a model on the training set gives…",
    "options": [
      "an over-optimistic estimate of performance",
      "the same result as cross-validation",
      "an unbiased estimate",
      "a pessimistic estimate"
    ],
    "answer": 0,
    "explain": "Use a test set or cross-validation."
  },
  {
    "topic": "K-means",
    "q": "K-means minimises…",
    "options": [
      "the number of clusters",
      "the number of noise points",
      "the distance between centroids",
      "the within-cluster sum of squared distances to the centroids (inertia)"
    ],
    "answer": 3,
    "explain": "Inertia (SSE) is the objective; it always decreases as K increases."
  },
  {
    "topic": "K-means",
    "q": "The two alternating steps of K-means are…",
    "options": [
      "count neighbours, then label core points",
      "compute priors, then likelihoods",
      "split the data, then scale it",
      "assign each point to the nearest centroid, then move each centroid to the mean of its points"
    ],
    "answer": 3,
    "explain": "Repeat until assignments no longer change."
  },
  {
    "topic": "K-means",
    "q": "K-means stops when…",
    "options": [
      "no point changes cluster (or centroids barely move)",
      "inertia reaches 0",
      "all points are core points",
      "every cluster has the same size"
    ],
    "answer": 0,
    "explain": "Convergence is guaranteed, but only to a local optimum."
  },
  {
    "topic": "K-means",
    "q": "Which is NOT a weakness of K-means?",
    "options": [
      "It is sensitive to the initial centroids",
      "K must be chosen in advance",
      "It can only handle categorical variables",
      "It is sensitive to outliers"
    ],
    "answer": 2,
    "explain": "K-means needs numeric variables (it averages them)."
  },
  {
    "topic": "K-means",
    "q": "Why does an extreme value (e.g. 900% inflation) distort K-means?",
    "options": [
      "It changes the value of K",
      "K-means uses medians",
      "Centroids are means, so the outlier pulls a centroid or takes a cluster for itself",
      "K-means labels it as noise"
    ],
    "answer": 2,
    "explain": "Remedies: transform or cap the variable, K-medoids, or DBSCAN."
  },
  {
    "topic": "K-means",
    "q": "Why must features be scaled before K-means?",
    "options": [
      "Scaling reduces K",
      "Scaling guarantees a global optimum",
      "K-means cannot read decimals",
      "The variable with the largest range dominates the Euclidean distance"
    ],
    "answer": 3,
    "explain": "E.g. debt/GDP (0–250%) would dominate GDP growth (a few %)."
  },
  {
    "topic": "K-means",
    "q": "In the elbow method you plot…",
    "options": [
      "support against confidence",
      "silhouette against eps",
      "accuracy against k neighbours",
      "inertia against K and look for the bend"
    ],
    "answer": 3,
    "explain": "After the elbow, adding clusters reduces inertia only a little."
  },
  {
    "topic": "K-means",
    "q": "A silhouette value close to 1 for a point means…",
    "options": [
      "it is probably in the wrong cluster",
      "it is noise",
      "it lies between two clusters",
      "it is well inside its own cluster and far from others"
    ],
    "answer": 3,
    "explain": "Near 0: on a boundary; negative: probably misassigned."
  },
  {
    "topic": "K-means",
    "q": "K-means tends to find clusters that are…",
    "options": [
      "nested inside each other",
      "of very different densities",
      "long and chain-shaped",
      "compact, roughly spherical and of similar size"
    ],
    "answer": 3,
    "explain": "It struggles with elongated or irregular shapes."
  },
  {
    "topic": "K-means",
    "q": "What does km.predict(new_point) do for a fitted K-means model?",
    "options": [
      "Assigns the new point to the nearest existing centroid",
      "Returns the inertia",
      "Re-fits the model with the new point",
      "Creates a new cluster"
    ],
    "answer": 0,
    "explain": "Centroids do not move."
  },
  {
    "topic": "K-means",
    "q": "Centroid of points (1, 2), (3, 2), (2, 5) is…",
    "options": [
      "(6, 9)",
      "(3, 5)",
      "(2, 3)",
      "(2, 2)"
    ],
    "answer": 2,
    "explain": "Mean of x: 6/3 = 2; mean of y: 9/3 = 3."
  },
  {
    "topic": "K-means",
    "q": "Two runs of K-means on the same data give different clusters. The most likely reason is…",
    "options": [
      "the elbow method failed",
      "K-means is supervised",
      "different random initial centroids leading to different local optima",
      "the data changed"
    ],
    "answer": 2,
    "explain": "Fix random_state, use k-means++ and n_init > 1."
  },
  {
    "topic": "K-means",
    "q": "After clustering provinces, how do you give clusters an economic meaning?",
    "options": [
      "Use the inertia only",
      "Compute the accuracy",
      "Look at the cluster numbers 0, 1, 2",
      "Compare the average of each feature by cluster (groupby mean)"
    ],
    "answer": 3,
    "explain": "E.g. cluster 2 = high industrialisation, high openness."
  },
  {
    "topic": "K-means++",
    "q": "What does K-means++ change compared with standard K-means?",
    "options": [
      "The assignment step",
      "The update step",
      "Only how the initial centroids are chosen",
      "It removes the need to choose K"
    ],
    "answer": 2,
    "explain": "After seeding, ordinary K-means runs."
  },
  {
    "topic": "K-means++",
    "q": "How is the first centroid chosen in K-means++?",
    "options": [
      "The mean of the data",
      "Uniformly at random among the data points",
      "The point with the smallest value",
      "The point farthest from the mean"
    ],
    "answer": 1,
    "explain": "Only the following centroids use the D² rule."
  },
  {
    "topic": "K-means++",
    "q": "Each next centroid is chosen with probability proportional to…",
    "options": [
      "the point's cluster size",
      "D², the squared distance to the nearest already-chosen centroid",
      "1/D",
      "the inertia"
    ],
    "answer": 1,
    "explain": "Far-away points are more likely to be picked."
  },
  {
    "topic": "K-means++",
    "q": "A point that is already a centroid has selection probability…",
    "options": [
      "0",
      "1/n",
      "0.5",
      "1"
    ],
    "answer": 0,
    "explain": "Its D² = 0."
  },
  {
    "topic": "K-means++",
    "q": "D² values: 0, 1, 1, 41, 61, 128 (sum 232). The probability of the last point is…",
    "options": [
      "≈ 0.552",
      "≈ 0.128",
      "1/6",
      "≈ 0.263"
    ],
    "answer": 0,
    "explain": "128 / 232 = 0.552."
  },
  {
    "topic": "K-means++",
    "q": "Cumulative probabilities: 0, 0.004, 0.009, 0.185, 0.448, 1. With u = 0.40 the chosen point is…",
    "options": [
      "the 3rd",
      "the 4th",
      "the 5th",
      "the 6th"
    ],
    "answer": 2,
    "explain": "0.185 < 0.40 ≤ 0.448 → 5th point."
  },
  {
    "topic": "K-means++",
    "q": "Why does K-means++ usually give lower inertia than random initialisation?",
    "options": [
      "It runs more iterations",
      "Starting centroids are spread out, so each group tends to get one",
      "It ignores outliers",
      "It uses medians"
    ],
    "answer": 1,
    "explain": "Random starts may put two centroids in the same group → poor local optimum."
  },
  {
    "topic": "K-means++",
    "q": "Is K-means++ deterministic?",
    "options": [
      "Only for 1-D data",
      "Yes, always",
      "Only when K = 2",
      "No, it is still random; fix random_state for reproducibility"
    ],
    "answer": 3,
    "explain": "The D² rule is a probability, not a fixed choice."
  },
  {
    "topic": "K-means++",
    "q": "In scikit-learn, n_init = 10 means…",
    "options": [
      "K-means runs 10 times and keeps the run with the lowest inertia",
      "10 clusters",
      "10 initial centroids",
      "10 iterations per run"
    ],
    "answer": 0,
    "explain": "Several runs further protect against bad starts."
  },
  {
    "topic": "DBSCAN",
    "q": "DBSCAN defines clusters as…",
    "options": [
      "regions with the same class label",
      "dense regions separated by sparse regions",
      "groups around K centroids",
      "groups of frequent items"
    ],
    "answer": 1,
    "explain": "Density-Based Spatial Clustering of Applications with Noise."
  },
  {
    "topic": "DBSCAN",
    "q": "The two parameters of DBSCAN are…",
    "options": [
      "K and n_init",
      "support and confidence",
      "k and weights",
      "eps (radius) and MinPts (minimum points)"
    ],
    "answer": 3,
    "explain": "In scikit-learn: eps and min_samples."
  },
  {
    "topic": "DBSCAN",
    "q": "A core point is a point that…",
    "options": [
      "has no neighbours",
      "has at least MinPts points (itself included) within eps",
      "is the centroid of a cluster",
      "lies on the edge of a cluster"
    ],
    "answer": 1,
    "explain": "Core points can start and expand clusters."
  },
  {
    "topic": "DBSCAN",
    "q": "A border point is…",
    "options": [
      "a point in two clusters",
      "a core point at the edge",
      "a point with no neighbours",
      "not core, but within eps of a core point"
    ],
    "answer": 3,
    "explain": "It joins the cluster but does not expand it."
  },
  {
    "topic": "DBSCAN",
    "q": "A noise point is…",
    "options": [
      "a point with exactly MinPts neighbours",
      "any point far from the mean",
      "neither core nor within eps of any core point",
      "the first point visited"
    ],
    "answer": 2,
    "explain": "Labelled −1 in scikit-learn."
  },
  {
    "topic": "DBSCAN",
    "q": "What label does scikit-learn give to noise points?",
    "options": [
      "NaN",
      "−1",
      "0",
      "the largest cluster number"
    ],
    "answer": 1,
    "explain": "db.labels_ == -1."
  },
  {
    "topic": "DBSCAN",
    "q": "Which is an advantage of DBSCAN over K-means?",
    "options": [
      "No need to choose the number of clusters, and outliers are flagged",
      "It is insensitive to its parameters",
      "It always finds spherical clusters",
      "It works best when densities differ"
    ],
    "answer": 0,
    "explain": "It can also find clusters of any shape."
  },
  {
    "topic": "DBSCAN",
    "q": "Which is a weakness of DBSCAN?",
    "options": [
      "It only works with categorical data",
      "Results are sensitive to eps and MinPts, and it struggles with clusters of different density",
      "It cannot find noise",
      "It needs K in advance"
    ],
    "answer": 1,
    "explain": "One eps rarely fits both dense and sparse clusters."
  },
  {
    "topic": "DBSCAN",
    "q": "A common way to choose eps is…",
    "options": [
      "the elbow of inertia",
      "the k-distance plot: sorted distance to the k-th nearest neighbour, look for the knee",
      "the median of the data",
      "always eps = 1"
    ],
    "answer": 1,
    "explain": "Use k = MinPts (or MinPts − 1)."
  },
  {
    "topic": "DBSCAN",
    "q": "If eps is too small…",
    "options": [
      "K increases automatically",
      "nothing changes",
      "everything merges into one cluster",
      "most points become noise"
    ],
    "answer": 3,
    "explain": "If eps is too large, separate clusters merge."
  },
  {
    "topic": "DBSCAN",
    "q": "Why should features be scaled before DBSCAN?",
    "options": [
      "Scaling removes noise",
      "DBSCAN cannot read negative values",
      "Scaling sets MinPts",
      "eps is a distance, so it only makes sense when features share a scale"
    ],
    "answer": 3,
    "explain": "Same reason as kNN and K-means."
  },
  {
    "topic": "DBSCAN",
    "q": "Can a border point change cluster depending on the order of processing?",
    "options": [
      "Only noise points can change",
      "Yes, if it is within eps of core points from two different clusters",
      "No, never",
      "Only core points can change"
    ],
    "answer": 1,
    "explain": "Core points and noise are deterministic; ambiguous border points may depend on order."
  },
  {
    "topic": "Apriori",
    "q": "Support of an itemset is…",
    "options": [
      "confidence divided by lift",
      "the share of rules that use it",
      "the number of items in it",
      "the share of transactions that contain all its items"
    ],
    "answer": 3,
    "explain": "support({A, B}) = transactions with A and B / all transactions."
  },
  {
    "topic": "Apriori",
    "q": "Confidence of the rule A → B is…",
    "options": [
      "support(A ∪ B) / support(B)",
      "support(A) × support(B)",
      "support(B) / support(A)",
      "support(A ∪ B) / support(A)"
    ],
    "answer": 3,
    "explain": "The share of transactions with A that also contain B."
  },
  {
    "topic": "Apriori",
    "q": "Lift of A → B is…",
    "options": [
      "confidence × support(A)",
      "confidence(A → B) / support(B)",
      "support(A) / support(B)",
      "support(A ∪ B) − support(B)"
    ],
    "answer": 1,
    "explain": "Lift compares the rule with B's base rate."
  },
  {
    "topic": "Apriori",
    "q": "Lift = 1 means…",
    "options": [
      "the rule is strong",
      "B never occurs with A",
      "A always implies B",
      "A and B occur together as often as expected if independent"
    ],
    "answer": 3,
    "explain": "> 1 positive association, < 1 negative association."
  },
  {
    "topic": "Apriori",
    "q": "The Apriori principle states that…",
    "options": [
      "every subset of a frequent itemset is frequent",
      "only pairs can be frequent",
      "every superset of a frequent itemset is frequent",
      "high support implies high confidence"
    ],
    "answer": 0,
    "explain": "Equivalently: every superset of an infrequent itemset is infrequent."
  },
  {
    "topic": "Apriori",
    "q": "Min support 30%; {X, Y} has support 20%. Then {X, Y, Z}…",
    "options": [
      "has support at least 30%",
      "is certainly infrequent and is pruned without counting",
      "has support 20%",
      "must be counted"
    ],
    "answer": 1,
    "explain": "Adding an item can only keep or lower support."
  },
  {
    "topic": "Apriori",
    "q": "Candidate {T, C, S} is pruned if…",
    "options": [
      "its lift is below 1",
      "any of its 2-subsets is infrequent",
      "it appears in fewer than 2 rules",
      "T is the most frequent item"
    ],
    "answer": 1,
    "explain": "E.g. {T, S} infrequent → prune."
  },
  {
    "topic": "Apriori",
    "q": "A rule with confidence 0.75 and lift 0.9 is…",
    "options": [
      "frequent but negatively associated: B is simply very common",
      "always causal",
      "impossible",
      "strong and positively associated"
    ],
    "answer": 0,
    "explain": "B's base rate (0.75 / 0.9 ≈ 0.83) is higher than the rule's confidence."
  },
  {
    "topic": "Apriori",
    "q": "The rule {Credit support} → {Infrastructure} has high lift. This proves that…",
    "options": [
      "credit support causes infrastructure",
      "the two policies are effective",
      "infrastructure causes credit support",
      "nothing causal: it only shows co-occurrence"
    ],
    "answer": 3,
    "explain": "Association ≠ causation."
  },
  {
    "topic": "Apriori",
    "q": "Raising the minimum support threshold will…",
    "options": [
      "reduce the number of frequent itemsets",
      "increase the number of rules",
      "not change anything",
      "increase the lift of every rule"
    ],
    "answer": 0,
    "explain": "Fewer itemsets pass; rare but interesting patterns may be lost."
  },
  {
    "topic": "Apriori",
    "q": "Before running apriori() in mlxtend, the transaction lists must be…",
    "options": [
      "converted to a one-hot (True/False) table, e.g. with TransactionEncoder",
      "sorted by support",
      "standardised",
      "clustered"
    ],
    "answer": 0,
    "explain": "Each column is one item, each row one transaction."
  },
  {
    "topic": "Apriori",
    "q": "Apriori is computationally expensive mainly because…",
    "options": [
      "it computes distances",
      "it generates many candidates and scans the data once per itemset size",
      "it fits a model per item",
      "it needs labels"
    ],
    "answer": 1,
    "explain": "Pruning reduces, but does not remove, this cost."
  },
  {
    "topic": "Anomaly detection",
    "q": "The z-score of a value is…",
    "options": [
      "(x − median) / MAD",
      "(x − mean) / sd",
      "(x − Q1) / IQR",
      "x / sd"
    ],
    "answer": 1,
    "explain": "Usual flag: |z| > 3."
  },
  {
    "topic": "Anomaly detection",
    "q": "Why can the z-score miss a large outlier in a small sample?",
    "options": [
      "Small samples have no standard deviation",
      "z-scores need categorical data",
      "The outlier inflates the mean and especially the sd (masking)",
      "z-scores ignore large values"
    ],
    "answer": 2,
    "explain": "Use robust statistics (median, MAD, IQR)."
  },
  {
    "topic": "Anomaly detection",
    "q": "The modified z-score uses…",
    "options": [
      "the median and the MAD",
      "the mean and the sd",
      "Q1 and Q3",
      "the nearest neighbours"
    ],
    "answer": 0,
    "explain": "M = 0.6745 (x − median) / MAD; flag |M| > 3.5."
  },
  {
    "topic": "Anomaly detection",
    "q": "Usual threshold for the modified z-score is…",
    "options": [
      "1.96",
      "3.5",
      "1.5",
      "10"
    ],
    "answer": 1,
    "explain": "Recommended by Iglewicz and Hoaglin."
  },
  {
    "topic": "Anomaly detection",
    "q": "MAD is…",
    "options": [
      "max − min",
      "the mean absolute deviation from the mean",
      "Q3 − Q1",
      "the median of the absolute deviations from the median"
    ],
    "answer": 3,
    "explain": "Robust: one extreme value barely changes it."
  },
  {
    "topic": "Anomaly detection",
    "q": "With the IQR rule, a value is an outlier if it is…",
    "options": [
      "outside [Q1, Q3]",
      "below Q1 − 1.5·IQR or above Q3 + 1.5·IQR",
      "above the median",
      "outside mean ± 1.5·sd"
    ],
    "answer": 1,
    "explain": "The boxplot whisker rule."
  },
  {
    "topic": "Anomaly detection",
    "q": "A value that is normal in general but unusual for its context (e.g. normal revenue in a month that is always high) is a…",
    "options": [
      "contextual anomaly",
      "noise point",
      "collective anomaly",
      "point anomaly"
    ],
    "answer": 0,
    "explain": "Context: season, holiday, location."
  },
  {
    "topic": "Anomaly detection",
    "q": "Revenue 30% below normal for five consecutive months is best described as a…",
    "options": [
      "data entry error",
      "point anomaly",
      "contextual anomaly",
      "collective anomaly"
    ],
    "answer": 3,
    "explain": "The sequence, not each value, is abnormal."
  },
  {
    "topic": "Anomaly detection",
    "q": "Local Outlier Factor (LOF) flags a point when…",
    "options": [
      "it is far from the global mean",
      "it is a border point",
      "its z-score exceeds 3",
      "its local density is much lower than that of its neighbours"
    ],
    "answer": 3,
    "explain": "fit_predict returns −1 for anomalies."
  },
  {
    "topic": "Anomaly detection",
    "q": "In IsolationForest, the parameter contamination is…",
    "options": [
      "the expected share of anomalies in the data",
      "the number of neighbours",
      "the number of trees",
      "the distance threshold"
    ],
    "answer": 0,
    "explain": "It sets the cut-off on the anomaly score."
  },
  {
    "topic": "Anomaly detection",
    "q": "A detected anomaly in tax revenue should first be…",
    "options": [
      "deleted from the data",
      "ignored",
      "investigated: it may be a data error, a one-off event or real fraud",
      "replaced by the mean"
    ],
    "answer": 2,
    "explain": "Anomalies are signals to check, not automatic errors."
  },
  {
    "topic": "Anomaly detection",
    "q": "Which method uses several variables jointly rather than one at a time?",
    "options": [
      "The IQR rule on inflation",
      "Distance to the k-th nearest neighbour",
      "The z-score of GDP growth",
      "The modified z-score of exports"
    ],
    "answer": 1,
    "explain": "A combination can be unusual even when each variable looks normal."
  }
];

// === SÀN CHỨNG KHOÁN TÂM LINH ===
export const SPIRITUAL_STOCKS = [
  { id: 'KTL', name: 'Kinh Tế Lượng Corp', emoji: '📊', basePrice: 40, volatility: 0.14 },
  { id: 'SEN', name: 'Hoa Sen Holdings', emoji: '🪷', basePrice: 65, volatility: 0.1 },
  { id: 'MOX', name: 'Gõ Mõ Capital', emoji: '🪵', basePrice: 95, volatility: 0.18 },
  { id: 'TRA', name: 'Trà Sữa 0 Đường JSC', emoji: '🧋', basePrice: 50, volatility: 0.15 }
];

// === QUÁN CÀ PHÊ DEADLINE ===
export const CAFE_DRINKS = [
  {
    id: 'cafe_sua_da',
    name: 'Cà Phê Sữa Đá Tỉnh Táo',
    emoji: '☕',
    cost: 45,
    desc: 'Đánh thức tinh thần chạy deadline: x2 Công Đức mỗi cú Vái Lạy / Gõ Mõ trong 35 giây!',
    buff: {
      id: 'cafe_sua_da_buff',
      label: 'Cà Phê Sữa Đá (x2 Vái Lạy)',
      icon: '☕',
      duration: 35,
      chantMult: 2
    }
  },
  {
    id: 'cold_brew_deadline',
    name: 'Cold Brew Xuyên Đêm 23:59',
    emoji: '🧊',
    cost: 85,
    desc: 'Tập trung cực đại: kích hoạt Buff x2 toàn bộ Công Đức & Hào Quang Vàng trong 35 giây!',
    buff: {
      id: 'cafe_cold_brew_buff',
      label: 'Cold Brew Deadline (x2 Công Đức)',
      icon: '🧊',
      duration: 35,
      meritMult: 2,
      goldenAura: true
    }
  },
  {
    id: 'matcha_sen_latte',
    name: 'Matcha Sen Tịnh Tâm Latte',
    emoji: '🍵',
    cost: 120,
    desc: 'Vừa tỉnh táo vừa thanh tịnh: +50% Công Đức, +50% Tâm Tĩnh XP & +30% MPS trong 40 giây!',
    buff: {
      id: 'cafe_matcha_sen_buff',
      label: 'Matcha Sen (+50% Công Đức & XP)',
      icon: '🍵',
      duration: 40,
      meritMult: 1.5,
      xpMult: 1.5,
      mpsBonusPct: 0.3,
      goldenAura: true
    }
  }
];

// === VƯỜN THẢO DƯỢC TỰ TRỒNG ===
export const HERB_SEEDS = [
  {
    id: 'seed_lotus_tea',
    name: 'Hạt Trà Sen Tịnh Tâm',
    emoji: '🌱',
    cost: 25,
    growSec: 20,
    yieldHerbs: 2,
    meritReward: 50,
    desc: 'Nảy mầm nhanh sau 20 giây — thu hoạch 2 🌿 Thảo Dược & +50 Công Đức.'
  },
  {
    id: 'seed_red_lingzhi',
    name: 'Bào Tử Nấm Linh Chi Đỏ',
    emoji: '🍄',
    cost: 60,
    growSec: 40,
    yieldHerbs: 4,
    meritReward: 115,
    desc: 'Nuôi dưỡng trong 40 giây — thu hoạch 4 🌿 Thảo Dược & +115 Công Đức.'
  },
  {
    id: 'seed_golden_ginseng',
    name: 'Hạt Nhân Sâm Cổ Tự',
    emoji: '🌿',
    cost: 110,
    growSec: 65,
    yieldHerbs: 7,
    meritReward: 230,
    desc: 'Dược liệu thượng hạng (65 giây) — thu hoạch 7 🌿 Thảo Dược & +230 Công Đức!'
  }
];
