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
    id: 'companion_cat',
    category: 'companion',
    name: 'Mèo Máy Doraemon (3D)',
    emoji: '🤖',
    cost: 140,
    desc: 'Bay chong chóng tre cực cute theo chú tiểu! Tự động xua mây tạp niệm & tăng +30% Công Đức khi quét lá.'
  },
  {
    id: 'companion_turtle',
    category: 'companion',
    name: 'Ninja Rùa Thiền Môn (3D)',
    emoji: '🥷',
    cost: 180,
    desc: 'Băng đô đỏ tung bay & song kiếm tre đeo mai! Tăng +50% Công Đức tự động/giây & hỗ trợ ngồi thiền.'
  },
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
  { title: 'Tâm Tịnh Qua Môn', chars: ['TÂM', 'TỊNH', 'QUA', 'MÔN'], meaning: 'Giữ lòng an định, bài khó đến mấy cũng vượt qua nhẹ nhàng!' },
  { title: 'Đại Cát Đại Lợi', chars: ['ĐẠI', 'CÁT', 'ĐẠI', 'LỢI'], meaning: 'Phước lành viên mãn, vạn sự hanh thông tốt đẹp!' },
  { title: 'An Nhiên Tự Tại', chars: ['AN', 'NHIÊN', 'TỰ', 'TẠI'], meaning: 'Bình thản trước sóng gió, niềm vui khởi sinh từ nội tâm!' },
  { title: 'Từ Bi Hỷ Xả', chars: ['TỪ', 'BI', 'HỶ', 'XẢ'], meaning: 'Sống bao dung nhẹ nhõm, gieo nhân lành gặt quả ngọt!' }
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
  '🧋 Trà sữa full topping',
  '🛒 Chốt đơn 0đ Flash Sale',
  '📱 Lướt TikTok 5 phút nữa',
  '🍗 Gà rán giòn cay nửa đêm',
  '📉 FOMO bắt đáy chứng khoán'
];

export const PILGRIM_PROFILES = [
  {
    role: 'Sinh Viên Mùa Thi',
    shirtColor: 0x3b82f6,
    speech: '📚 Cầu qua môn Kinh Tế Lượng ạ!',
    advices: [
      '“Mô hình hồi quy không bị đa cộng tuyến là phước đức ba đời — ôn kỹ đề ắt qua môn!”',
      '“P-value nhỏ hơn 0.05 là duyên lành, ngủ đủ giấc trước ngày thi mới không quên công thức!”',
      '“Luôn tin vào ánh sáng Ultraman, nhưng nhớ mang máy tính bấm pin đầy vào phòng thi nhé!”'
    ]
  },
  {
    role: 'Dân Văn Phòng Chạy Deadline',
    shirtColor: 0x475569,
    speech: '💼 Sếp dí 5 việc lúc 5h chiều...',
    advices: [
      '“Hít thở sâu một hơi, giữ tâm cân bằng Nash thì deadline tự khắc tan biến!”',
      '“Việc hôm nay làm từng gạch đầu dòng một, tâm rối càng gõ càng sai chính tả đấy thí chủ!”',
      '“Uống ngụm trà sen cho mát gan, 5h chiều sếp giao việc thì 5h01 mình mỉm cười an nhiên!”'
    ]
  },
  {
    role: 'Thanh Niên Thất Tình',
    shirtColor: 0xec4899,
    speech: '💔 Bao giờ mới có người yêu ạ?',
    advices: [
      '“Hoa nở hữu duyên, đường cầu dịch phải tự khắc người thương tìm tới!”',
      '“Đừng nhìn tin nhắn cũ nữa thí chủ, buông bỏ quá khứ thì duyên mới có chỗ bước vào!”',
      '“Yêu bản thân trước một bậc, người hợp tần số sẽ tự xuất hiện lúc tâm an nhất!”'
    ]
  },
  {
    role: 'Nhà Đầu Tư Bất Ổn',
    shirtColor: 0x0f766e,
    speech: '📉 Thị trường đỏ rực, xin tịnh tâm!',
    advices: [
      '“Tâm bất biến giữa bảng điện vạn biến — tắt app đi dạo một vòng cho nhẹ đầu!”',
      '“Tham lam khi người ta FOMO là gốc khổ, giữ kỷ luật mới giữ được giấc ngủ ngon!”',
      '“Nến xanh nến đỏ đều là vô thường, chỉ có sức khỏe và cơm chay nóng là thật!”'
    ]
  },
  {
    role: 'Cú Đêm Trà Sữa',
    shirtColor: 0xd97706,
    speech: '🧋 3h sáng vẫn thèm trà sữa...',
    advices: [
      '“Bớt 50% đường, giảm topping một chút, ngủ sớm một canh, thân tâm nhẹ nhàng!”',
      '“Cơn thèm lúc 2h sáng chỉ là ảo ảnh của dạ dày — uống ly nước ấm rồi đi ngủ nha!”',
      '“Thay trân châu đường đen bằng chén trà sen chùa, sáng mai dậy da đẹp tâm sáng!”'
    ]
  },
  {
    role: 'Lập Trình Viên Fix Bug 2h Sáng',
    shirtColor: 0x1d4ed8,
    speech: '💻 Code chạy ở máy con mà lên server lỗi...',
    advices: [
      '“Đừng sửa bug lúc mắt đã díu lại — ngủ một giấc sáng mai nhìn ra dấu chấm phẩy liền!”',
      '“Tâm tĩnh thì đọc log thấy gốc rễ, tâm nóng chỉ tạo thêm 3 bug mới mà thôi!”',
      '“Nhớ commit trước khi refactor, đó là giới luật đầu tiên của thiền môn IT!”'
    ]
  },
  {
    role: 'Tín Đồ Săn Sale 0h',
    shirtColor: 0xe11d48,
    speech: '🛒 Giỏ hàng 49 món mà ví còn 50k...',
    advices: [
      '“Món gì giảm 50% nhưng không cần dùng vẫn là tốn 100% tiền đấy thí chủ ơi!”',
      '“Đóng app mua sắm 24 giờ: nếu mai vẫn nhớ tên món đó thì hãy mua!”',
      '“Thiểu dục tri túc — ít đơn hàng lại, tiền trong tài khoản tự khắc bình an!”'
    ]
  },
  {
    role: 'Sinh Viên Làm Khóa Luận',
    shirtColor: 0x7c3aed,
    speech: '📝 Thầy hướng dẫn vừa thả 68 comment đỏ...',
    advices: [
      '“Mỗi comment đỏ là một bậc thang đưa thí chủ tới lễ tốt nghiệp rực rỡ!”',
      '“Đừng cố viết hoàn hảo từ câu đầu — viết nháp xong rồi gọt dần sẽ nhẹ đầu gấp mười!”',
      '“Nhớ sao lưu file lên Drive hai nơi, mất file lúc 3h sáng là đại kiếp nạn đấy!”'
    ]
  },
  {
    role: 'Freelancer Chờ Chuyển Khoản',
    shirtColor: 0x059669,
    speech: '💸 Khách bảo “chút nữa anh chuyển” từ tuần trước...',
    advices: [
      '“Từ bi nhưng phải có hợp đồng và cọc 50%, đó là trí tuệ của người hành nghề tự do!”',
      '“Nhắn nhắc nhẹ nhàng kèm nụ cười thân thiện, tâm an thì tiền tự chảy về túi!”',
      '“Khách khó giúp ta rèn nhẫn nại, khách sộp là phước báu — giữ tâm vui vẻ nhé!”'
    ]
  },
  {
    role: 'Game Thủ Đứt Chuỗi Thắng',
    shirtColor: 0x9333ea,
    speech: '🎮 Thua 7 trận liên tiếp, cay quá sư phụ!',
    advices: [
      '“Thua 2 trận liên tiếp là lúc nên tắt máy uống nước — càng gỡ lúc nóng càng tụt hạng!”',
      '“Đồng đội chỉ là ngoại cảnh vô thường, giữ tâm vui chơi giải trí mới là cao thủ thật sự!”',
      '“Quét vài chiếc lá vàng sân chùa cho hạ hỏa, lát nữa vào trận auto MVP!”'
    ]
  },
  {
    role: 'Người Tập Gym Bỏ Buổi',
    shirtColor: 0xd97706,
    speech: '🏋️ Đóng thẻ 1 năm mới đi được 2 buổi...',
    advices: [
      '“Hành trình vạn dặm bắt đầu từ việc xỏ giày bước ra khỏi cửa hôm nay!”',
      '“Đừng đặt mục tiêu 2 tiếng rồi nản — chỉ cần tập đều 15 phút mỗi ngày là thắng!”',
      '“Thân khỏe thì tâm mới vững, leo vài bậc đá Đường Leo Núi cùng tiểu sư phụ đi nào!”'
    ]
  },
  {
    role: 'Chủ Quán Cà Phê Mất Ngủ',
    shirtColor: 0x78350f,
    speech: '☕ Uống thử 4 ly espresso giờ mắt thao láo...',
    advices: [
      '“Chiều muộn đừng nếm thêm cà phê nữa, tối về ngồi thiền 4 nhịp thở là ngủ êm ru!”',
      '“Tắt điện thoại trước giờ ngủ 30 phút, tâm lặng như mặt Hồ Sen thì giấc mộng sẽ lành!”',
      '“Mời thí chủ ly Trà Sen chùa Tịnh Tâm, an thần mát dạ dễ ngủ cực kỳ!”'
    ]
  }
];

export const CHANT_VERSES = [
  '“Tâm bất biến giữa dòng đời vạn biến...”',
  '“Mô hình hồi quy không bị đa cộng tuyến là phước đức ba đời...”',
  '“Tâm tịnh thì tự khắc qua môn...”',
  '“Hàm hữu dụng đạt cực đại khi lòng an nhiên...”',
  '“Mỗi tiếng chuông ngân, phiền não nhẹ tan...”',
  '“Từ bi hỷ xả, an lạc hiện tiền...”'
];

export const DISTRACTING_THOUGHTS = [
  '☁️ Deadline kinh tế lượng tối nay...',
  '☁️ Mô hình bị đa cộng tuyến rồi...',
  '☁️ Điện thoại vừa rung kìa...',
  '☁️ Trà sữa full topping ít đá...',
  '☁️ P-value > 0.05 làm sao đây...',
  '☁️ Hơn thua được mất...',
  '☁️ Lát nữa ăn gì nhỉ...'
];

export const TICKER_MESSAGES = [
  '🦸 Vào Chánh Điện spam F hoặc SPACE vái lạy Phật Ultraman Kim Thân nhận Buff Phù Hộ!',
  '🪙 Ghé Hòm Công Đức bên trái Chánh Điện để Cúng Dường nhận Tâm Tĩnh & tăng Công Đức/giây vĩnh viễn!',
  '🖌️ Tới Bàn Thư Pháp bên Hồ Sen chép kinh cầu an — Lên đỉnh Đường Leo Núi để Ngồi Thiền Thỉnh Kinh!',
  '🍳 Khám phá Chợ Chay nhộn nhịp & tự tay vào Bếp Chay nấu Phở, Bánh Bao, Lẩu Nấm!',
  '👻 Triệu hồi Tâm Ma Vô Diện Uống Trà Sữa giữa sân chùa để bắn Phật Quang cảm hóa nhận thưởng khủng!',
  '🐾 Vào Cửa Hàng rước Doraemon, Ninja Rùa, Rồng Con Hoàng Kim, Mão Đường Tăng & Cây Hoa Anh Đào!'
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
