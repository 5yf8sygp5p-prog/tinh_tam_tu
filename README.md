# 🪷 Tịnh Tâm Tự — 3D Buddhist Temple & Economics-Student Zen Simulator

> A cozy, humorous 3D web game built with **Vite + Vanilla JavaScript + Three.js** (with an optional **Cloudflare Workers + KV** backend for online leaderboards and cross-device cloud saves). Play as a **Chibi Novice Monk** in a traditional crimson-and-gold robe, cultivate Merit Points (*Công Đức*), explore an expanded multi-zone temple complex, trade on the Spiritual Stock Exchange, grow herbs, ace Economics quizzes, and pray to the **Golden Ultraman Buddha** for clean regression models and A+ grades.

🌐 **Live Demo:** [https://tinh-tam-tu.netlify.app](https://tinh-tam-tu.netlify.app)

---

## ✨ Key Features

### 🏯 1. Seamless Multi-Zone 3D World (60fps with `InstancedMesh`)
- **🏯 Grand Main Temple Courtyard (`48 × 44` Expanded Complex):**
  - **Main Pagoda Hall (*Chánh Điện*):** Enshrines the golden seated **Ultraman Buddha** backed by a golden scroll (*"LUÔN TIN VÀO ÁNH SÁNG"*), incense altar, wooden fish (*Mõ*), and crimson-gold **Offering Box (*Hòm Công Đức*)**.
  - **4 Interactive East & West Wing Landmarks:**
    - **📚 Economics Library (*Thư Viện Kinh Tế*):** Curved-roof wooden pavilion in the West wing with instanced bookshelves, reading desk, and an animated floating golden OLS scroll.
    - **🌿 Self-Grown Herb Garden (*Vườn Thảo Dược Tự Trồng*):** 4 raised wooden planter beds in the West wing whose 3D soil, sprouts, and glowing golden blossoms dynamically reflect your real-time crop stages (`empty` → `growing` → `ready`).
    - **☕ Deadline Cafe (*Quán Cà Phê Deadline*):** Lantern-lit wooden temple kiosk in the East wing with coffee counter and animated rising steam puffs.
    - **📈 Spiritual Stock Exchange (*Sàn Chứng Khoán Tâm Linh*):** Open East-wing pavilion featuring an animated 3D green/red candlestick board, upward trend arrow, and Golden Bull statue.
  - **Scenic Temple Grounds:** Lotus Koi Pond & **Calligraphy Desk**, Great Bronze Bell Pavilion, Lotus Tea Pavilion, Sacred Bodhi Tree, Cloud Flight Gate, 5-tier **Wisdom Pagoda (*Bảo Tháp Trí Tuệ*)**, Zen Stone Garden, twin Stele Boards (*Bảng Vàng* & *Bia Công Đức*), and Tam Quan Gate.
  - **Dynamic Weather & Day/Night Cycle:** Cycle freely between *Sunset*, *Full Moon Night* (glowing stone lanterns, floating wish lanterns & fireflies), *Light Rain & Starlight*, *Dawn*, and *Auto Cycle* with `UnrealBloomPass` + `RoomEnvironment` PBR lighting.
- **⛰️ Mountain Pilgrimage Trail (*Đường Leo Núi*):**
  - Winding stone staircase ascending a misty ridge lined with instanced bamboo groves, pines, and prayer flags.
  - Harvest **Wild Mountain Herbs** (*Ginseng, Lingzhi, Snow Lotus, Ancient Tea Leaves*), trigger random **Pilgrimage Encounters**, and reach the summit shrine for **Summit Meditation & Sutra Enlightenment**.
- **🥬 Vegetarian Market & Cooking Plaza (*Chợ Chay*):**
  - Bustling lantern-lit wooden market with animated vendors, shoppers, and steaming food stalls.
  - Exchange Merit Points or harvested Herbs for delicacies, buffs, and permanent relics (`+MPS`), or step into the **Vegetarian Kitchen** to cook dishes yourself.

### 🎮 2. Economics & Zen Mini-Games
- **📚 Economics Library Quiz (`#quiz-modal`):** Test your knowledge across 15 curated questions covering Microeconomics, Macroeconomics (IS-LM, Real vs. Nominal GDP), Econometrics (OLS, Multicollinearity/VIF, Heteroskedasticity, p-values), Corporate Finance (NPV, IRR, WACC), Accounting (Balance Sheet, Sunk Cost), and Game Theory (Nash Equilibrium) to build streaks and earn Merit + Zen XP.
- **📈 Spiritual Stock Exchange (`#stock-modal`):** Buy low and sell high across 4 temple tickers (`KTL` *Kinh Tế Lượng Corp*, `SEN` *Hoa Sen Holdings*, `MOX` *Gõ Mõ Capital*, `TRA` *Trà Sữa 0 Đường JSC*). Prices fluctuate smoothly every 4 seconds with click-safe in-place DOM updates.
- **☕ Deadline Cafe (`#cafe-modal`):** Order *Iced Milk Coffee*, *23:59 Cold Brew*, or *Lotus Matcha Latte* for instant chanting, Merit, XP, and `+MPS` buffs.
- **🌿 Self-Grown Herb Garden (`#garden-modal`):** Plant *Lotus Tea Seeds*, *Red Lingzhi Spores*, or *Ancient Ginseng Seeds* across 4 plots, watch them sprout in the 3D courtyard, and harvest herbs + Merit when ready.
- **🙏 Worship & Bow-Spamming (`F` / `Space`):** Bow before the Golden Ultraman Buddha altar for randomized **Economics Blessings** and spam `F` anywhere to farm Merit (`+25%` bonus at the altar) and charge **3× Fever Mode**.
- **🪙 Temple Offering Box, 🖌️ Calligraphy Desk & 🍳 Vegetarian Cooking:** Donate Merit for permanent `+MPS`, brush 4-character Economics calligraphy scrolls, and stir-fry 3-star vegetarian feasts.
- **🧹 Leaf Sweeping, 🔔 Rhythm Chanting, ⛰️ Meditation, 🍵 Tea Brewing, 🐟 Koi Wish Lanterns, ☁️ Cloud Flight (30s), 🔥 15s Deadline Stress Burst & 👹 Boss Battle.**

### 📜 3. Story Progression, 3D Shop & Cloud Sync
- **📜 5 Economics-Student Story Chapters & JSON Backup:** Complete chapters from *Microeconomics 101* to *Valedictorian Enlightenment* for permanent Merit multipliers (`+10%` to `+25%`), and copy/download/import `.json` save backups anytime inside the Leaderboard modal.
- **☁️ Online Leaderboard & Cross-Device Cloud Save:** Every player receives a unique 6-character **Cloud Sync Code** (`#cloud-sync-code`) to push/pull saves across devices and compete on the live global leaderboard via Cloudflare Workers + KV (gracefully falls back to `localStorage` when offline or self-hosted statically).
- **🏪 3D Shop (19 Unlockables):**
  - **Companions:** *Conical-Hat Junior Monk* (AI leaf sweeper) & *Golden Baby Dragon*.
  - **3D Monk Accessories:** *Zen Sunglasses, Golden Broom, Golden Halo, Tang Monk Crown, Nine-Ring Staff, Orbiting Jade Orbs, Floating Golden Abacus (`golden_abacus`), Orbiting Sutra Scrolls (`sutra_scroll_aura`)*.
  - **3D Temple Architecture:** *Royal Koi School, Lanterns, Nine-Dragon Incense Burner, Wish Ribbons, Twin Stone Lions, Golden Lotus Fountain, Twin Cherry Blossom Trees, Roof Dharma Wheel Halo, Dragon Carp Gate (`dragon_gate`)*.
- **🏡 Friend Temple Visits & 💎 Prestige (*Bế Quan Độ Kiếp*):** Visit friends' temples for daily rewards and ascend at *Thiền Sư Viên Minh* rank to crystallize permanent **Sarira Relics (`💎`)**.

---

## 📱 Mobile Touch & Desktop Controls

Mobile touch controls appear automatically on touch devices and viewports `<= 900px`, and can also be toggled anytime on desktop via the **`📱`** button in the top bar:

| Input / Control | Action |
| :--- | :--- |
| `W A S D` / `Arrow Keys` / **Virtual Thumb Joystick** | Move the monk smoothly relative to camera yaw |
| `Mouse Drag` / **1-Finger Touch Drag** (outside joystick) | Orbit camera 360° |
| `Mouse Wheel` | Zoom camera in / out |
| `F` / **`🙏 Vái F` Touch Button** | Spam full-body bow to farm Merit Points |
| `Space` / **`✨ Tương tác` Touch Button** | Interact with buildings, shrines, herbs & mini-games (or sweep when broom is equipped) |
| `B` / **`🧹 Chổi` Touch Button** | Equip / unequip bamboo broom |
| `V` | Toggle Third-Person / First-Person view |
| `ESC` | Close active modal or exit mini-game |

---

## 📁 Project Structure

```text
tinh-tam-tu-vite/
├── public/
│   └── monk-portrait.jpg      # 3D Chibi monk portrait asset
├── src/
│   ├── audio/
│   │   └── soundEngine.js     # YouTube ambient BGM + Web Audio procedural SFX (incl. Quiz/Cafe/Stock/Garden)
│   ├── config/
│   │   └── gameData.js        # Ranks, Shop, Story Chapters, Quiz, Stocks, Cafe Drinks, Herb Seeds & NPCs
│   ├── minigames/
│   │   └── minigames.js       # Sweeping, Rhythm, Meditation, Tea, Cloud Flight & Temple Events
│   ├── scene/
│   │   ├── character.js       # ChibiMonk, 3D Accessories, Junior Monk AI, Golden Dragon, Pilgrims & Boss
│   │   ├── templeWorld.js     # Three.js PBR + Bloom pipeline, 4 New Courtyard Wings, Mountain & Market zones
│   │   └── textures.js        # Procedural CanvasTextures (Kasaya brocade, Plaques, Scrolls, Pond, Sky)
│   ├── services/
│   │   └── cloudSync.js       # Offline-safe client for /api/leaderboard & /api/save
│   ├── state/
│   │   └── gameState.js       # Reactive state store, Herb Garden, Stock Exchange, Story & Save/Cloud sync
│   ├── styles/
│   │   └── main.css           # Glassmorphism HUD, click-safe modals & mobile virtual joystick layout
│   ├── ui/
│   │   └── hudController.js   # Event-delegated HUD, Quiz/Stock/Cafe/Garden modals, Story & Cloud Sync UI
│   └── main.js                # App bootstrap, multi-touch joystick/camera controls & 60fps loop
├── worker/
│   └── index.js               # Cloudflare Worker API (/api/leaderboard, /api/save) + static ASSETS handler
├── index.html
├── package.json
├── vite.config.js
└── wrangler.jsonc             # Cloudflare Workers + Assets + TEMPLE_KV configuration
```

---

## 🚀 Local Development & Deployment

### 1. Local Vite Development
```bash
npm install
npm run dev      # Start Vite dev server at http://localhost:5173
npm run build    # Build production static bundle into dist/
```
*(When running locally with `vite` without the Worker API, `CloudSyncService` automatically detects offline/404 responses and keeps gameplay 100% smooth using `localStorage`.)*

### 2. Deploy Full-Stack with Cloudflare Workers + KV (Online Leaderboard & Cloud Save)
`worker/index.js` serves both the static Vite `./dist` bundle (via `env.ASSETS`) and the JSON endpoints `GET/POST /api/leaderboard` and `GET/POST /api/save` (via `env.TEMPLE_KV`, with an automatic in-memory `Map` fallback before KV is bound).

1. **Create a Cloudflare KV namespace:**
   ```bash
   npx wrangler kv namespace create TEMPLE_KV
   ```
2. **Bind `TEMPLE_KV` in `wrangler.jsonc`:**
   Uncomment the `kv_namespaces` block in `wrangler.jsonc` and paste the generated `id`:
   ```jsonc
   "kv_namespaces": [
     {
       "binding": "TEMPLE_KV",
       "id": "<YOUR_KV_NAMESPACE_ID>"
     }
   ]
   ```
3. **Build & deploy to Cloudflare Workers:**
   ```bash
   npm run build
   npx wrangler deploy
   ```
   *(To preview the Worker + static assets locally: `npm run build && npx wrangler dev`.)*

### 3. Static-Only Deploy (Netlify / Vercel / Cloudflare Pages)
- **Build command:** `npm run build`
- **Publish directory:** `dist`
