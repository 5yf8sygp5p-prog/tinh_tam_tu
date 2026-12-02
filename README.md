# 🪷 Tịnh Tâm Tự — Game Tu Chùa 3D & Đua Công Đức

**Tịnh Tâm Tự** là tựa game mô phỏng tu tập & giải trí 3D phong cách Stylized Cozy xây dựng bằng **Vite + Vanilla JS + Three.js**, nơi nhân vật chú tiểu chibi mang gương mặt ghép chân dung thật cùng nhau quét lá, gõ mõ, ngồi thiền, pha trà, cưỡi mây thỉnh kinh và đua điểm Công Đức cùng bạn bè[cite: 3, 4, 5, 6].

- **Kho mã nguồn (GitHub):** [https://github.com/5yf8sygp5p-prog/tinh_tam_tu](https://github.com/5yf8sygp5p-prog/tinh_tam_tu)[cite: 11]
- **Bản chơi trực tuyến (Live Demo):** *(Cập nhật link Netlify/Vercel của bạn tại đây sau khi deploy)*

---

## ✨ Tính năng nổi bật

- **Nhân vật Chibi 3D & Phụ kiện:** Chú tiểu 3D với biểu cảm linh hoạt, chuyển động đàn hồi, hỗ trợ mở khóa phụ kiện/trang phục và đồng hành cùng Linh Thú 3D[cite: 4, 5, 6].
- **Chuỗi Mini-game & Hoạt động tu tập:**
  - **Quét sân chùa** & **Gõ mõ / Thỉnh chuông** theo nhịp (kèm thanh Fever & Thử thách 30 giây)[cite: 3, 4].
  - **Ngồi thiền** điều hòa hơi thở & xua tan tạp niệm[cite: 3, 4].
  - **Pha trà đạo** (canh nhiệt độ) & **Cưỡi mây thỉnh kinh** trên bầu trời 3D[cite: 4, 5].
- **Sự kiện ngẫu nhiên & Lắc quẻ tâm linh:** Gặp cơ duyên hoặc kiếp nạn cám dỗ trần gian, lắc ống xăm rút quẻ nhận buff tạm thời và đối đầu **Tâm Ma**[cite: 4, 5, 6].
- **Cửa hàng, Bài trí sân chùa & Độ kiếp:** Nâng cấp cảnh quan, tự do sắp đặt tiểu cảnh, mở khóa danh hiệu thành tựu và chuyển sinh **Bế Quan Độ Kiếp** tích lũy Xá Lợi[cite: 4, 5, 6].
- **Chụp ảnh Check-in & Đua top bạn bè:** Ẩn giao diện chụp ảnh đóng dấu triện *Tịnh Tâm Tự*, chia sẻ link khiêu chiến đối thủ và xem Bảng Vàng Công Đức[cite: 4, 5, 6].

---

## 🎮 Điều khiển cơ bản

- `W A S D` hoặc `Phím mũi tên`: Di chuyển nhân vật
- `Kéo chuột`: Xoay góc nhìn camera / `Cuộn chuột`: Thu phóng
- `Space` hoặc `Click`: Tương tác / gõ mõ / thiền / kích hoạt hành động
- `V`: Chuyển đổi góc nhìn (tùy phiên bản)

---

## 📁 Cấu trúc dự án

```text
tinh_tam_tu/
├── public/
│   └── monk-portrait.jpg      # Ảnh chân dung nhân vật
├── src/
│   ├── audio/
│   │   └── soundEngine.js     # Tổng hợp âm thanh Web Audio API & nhạc nền
│   ├── config/
│   │   └── gameData.js        # Dữ liệu cảnh giới, nhiệm vụ, shop, quẻ xăm, thành tựu
│   ├── minigames/
│   │   └── minigames.js       # Logic các mini-game & sự kiện
│   ├── scene/
│   │   ├── character.js       # Nhân vật 3D, linh thú, NPC & boss
│   │   ├── templeWorld.js     # Không gian chùa 3D, ánh sáng, hậu kỳ & trang trí
│   │   └── textures.js        # Texture sinh tự động bằng Canvas
│   ├── state/
│   │   └── gameState.js       # Trạng thái game, lưu trữ & liên kết khiêu chiến
│   ├── styles/
│   │   └── main.css           # Giao diện HUD, modal & hiệu ứng
│   ├── ui/
│   │   └── hudController.js   # Điều khiển giao diện người dùng
│   └── main.js                # Vòng lặp chính & khởi tạo game
├── index.html
├── package.json
└── vite.config.js
