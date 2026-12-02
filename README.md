# 🪷 Tịnh Tâm Tự — Game Tu Chùa 3D (Vite + Vanilla JS + Three.js)

Phiên bản modular chuẩn Vite, tối ưu để mở rộng và deploy trực tiếp lên **Netlify** hoặc **Vercel**.

## 📁 Cấu trúc thư mục

```text
tinh-tam-tu-vite/
├── public/
│   └── monk-portrait.jpg      # Ảnh chân dung chú tiểu 3D (tách từ base64)
├── src/
│   ├── audio/
│   │   └── soundEngine.js     # Nhạc nền YouTube (XruAFFeOwY8) + Web Audio SFX
│   ├── config/
│   │   └── gameData.js        # Dữ liệu Pháp Vị, Shop, Farm, Thành Tựu, Quẻ Xăm, 22 NPC
│   ├── minigames/
│   │   └── minigames.js       # Quét Lá, Gõ Mõ/Chuông, Ngồi Thiền, Pha Trà, Cưỡi Mây, Sự Kiện, Lắc Quẻ
│   ├── scene/
│   │   ├── character.js       # ChibiMonk, Linh Thú 3D (Mèo/Rùa/Sư Đệ), Khách Thập Phương, Tâm Ma Boss
│   │   ├── templeWorld.js     # EffectComposer + UnrealBloomPass, RoomEnvironment PBR, Sân Chùa & Sandbox
│   │   └── textures.js        # Canvas textures (Ngói âm dương, Gỗ chạm khắc, Đá rêu, Hồ sen, Sky dome)
│   ├── state/
│   │   └── gameState.js       # Reactive store + localStorage + URL rival + Supabase cloud-sync hooks
│   ├── styles/
│   │   └── main.css           # Glassmorphic UI styles & animations
│   ├── ui/
│   │   └── hudController.js   # HUD, Modals (Bảng Vàng, Cửa Hàng, Quẻ Xăm, Thành Tựu) & PhotoMode
│   └── main.js                # Entry point & vòng lặp 60fps
├── index.html
├── package.json
└── vite.config.js
```

## 🚀 Chạy Local & Build Production

```bash
npm install
npm run dev      # Chạy dev server tại http://localhost:5173
npm run build    # Đóng gói bản production vào thư mục dist/
```

## 🌐 Deploy lên Netlify / Vercel
- **Build command:** `npm run build`
- **Publish / Output directory:** `dist`
- Hoặc kết nối Git repo trực tiếp với Netlify / Vercel, hệ thống sẽ tự nhận diện Vite project.
