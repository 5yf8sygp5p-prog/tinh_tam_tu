# 🪷 Tịnh Tâm Tự — 3D Buddhist Temple & Economics-Student Zen Simulator

> A cozy, humorous 3D web game built with **Vite + Vanilla JavaScript + Three.js** where you play as a **Chibi Novice Monk** in a traditional crimson-and-gold robe, cultivate Merit Points (*Công Đức*), explore an expanded multi-zone temple complex, cook vegetarian dishes, write Economics-themed calligraphy, and pray to the **Golden Ultraman Buddha** for clean regression models and A+ grades.

🌐 **Live Demo:**[ [https://tinh-tam-tu.netlify.app](https://tinh-tam-tu.netlify.app)](https://tinh-tam-tu.5yf8sygp5p.workers.dev/)

---

## ✨ Key Features

### 🏯 1. Seamless Multi-Zone 3D World (60fps with `InstancedMesh`)
- **🏯 Grand Main Temple Courtyard (`48 × 44` Expanded Complex):**
  - **Main Pagoda Hall (*Chánh Điện*):** Enshrines the golden seated **Ultraman Buddha** backed by a pure-Vietnamese golden scroll (*"LUÔN TIN VÀO ÁNH SÁNG"*), incense altar, wooden fish (*Mõ*), and crimson-gold **Offering Box (*Hòm Công Đức*)**.
  - **Expanded Scenic Grounds:** Lotus Koi Pond & **Calligraphy Desk**, Great Bronze Bell Pavilion, Lotus Tea Pavilion, Sacred Bodhi Tree, Cloud Flight Gate, 5-tier **Wisdom Pagoda (*Bảo Tháp Trí Tuệ*)**, Zen Stone Garden, twin Stele Boards (*Bảng Vàng* & *Bia Công Đức*), and Tam Quan Gate.
  - **Dynamic Day/Night Lighting:** Switch freely between *Sunset*, *Full Moon Night* (glowing stone lanterns, floating wish lanterns & fireflies), *Dawn*, and *Auto Cycle* with `UnrealBloomPass` + `RoomEnvironment` PBR lighting.
- **⛰️ Mountain Pilgrimage Trail (*Đường Leo Núi*):**
  - Winding stone staircase ascending a misty ridge lined with instanced bamboo groves, pines, and prayer flags.
  - Harvest **Wild Mountain Herbs** (*Ginseng, Lingzhi, Snow Lotus, Ancient Tea Leaves*), trigger random **Pilgrimage Encounters**, and reach the summit shrine for **Summit Meditation & Sutra Enlightenment**.
- **🥬 Vegetarian Market & Cooking Plaza (*Chợ Chay*):**
  - Bustling lantern-lit wooden market with animated vendors, shoppers, and steaming food stalls.
  - Spend Merit Points or harvested Mountain Herbs on delicacies, buffs, and permanent relics (`+MPS`), or step into the **Vegetarian Kitchen** to cook dishes yourself.

### 🎮 2. Activities & Mini-Games
- **🙏 Worship & Bow-Spamming (`F` / `Space`):** Perform smooth full-body bows before the Golden Ultraman Buddha altar to earn randomized **Economics Blessings** (*Invisible Hand*, *Rightward Demand Shift*, *Nash Equilibrium*, *Econometrics Survival*) and spam `F` to farm Merit (`+25%` bonus while bowing at the altar).
- **🪙 Temple Offering Box (*Cúng Dường*):** Donate Merit across 4 offering tiers (*Fresh Lotus Flowers*, *Wisdom Oil Lamps*, *Monastic Vegetarian Feast*, *Grand Temple Restoration*) for instant Zen XP, strong buffs, and permanent Merit/second (`+MPS`).
- **🖌️ Economics-Student Calligraphy Desk (*Bàn Thư Pháp Bên Hồ Sen*):** Paint 10 four-word Vietnamese Economics scrolls (*Tâm Tịnh Qua Môn*, *Bất Đa Cộng Tuyến*, *Nợ Có Bằng Nhau*, *Cung Cầu Cân Bằng*, *Dòng Tiền Dương Mãi*, *Cân Bằng Nash Đạt*, *Học Bổng Toàn Phần*, *Lãi Kép Tri Thức*, *Tăng Trưởng Bền Vững*, *Định Giá Chuẩn Xác*).
- **🍳 Vegetarian Cooking Mini-Game (2 Stages):** Pick a recipe (*Mushroom Pho, Steamed Bun, Lingzhi Hotpot, Golden Feast*) → add ingredients → time 3 wok-stir hits in the green heat zone → **Enjoy Now** or **Offer to Ultraman Buddha (`+30%` Merit)**.
- **🧹 Manual Leaf Sweeping (`B` + `Space`):** Equip/unequip the bamboo broom with `B`, swing with `Space` to sweep fallen Bodhi leaves into clean golden sparkles.
- **🔔 Rhythm Chanting & Bell Ringing:** Time `Space` or clicks to the converging light ring at the Wooden Fish or Great Bronze Bell.
- **⛰️ Summit Zen Meditation:** Synchronize inhale/exhale breathing on the mountain peak to dissolve Economics-student intrusive thoughts.
- **🍵 Lotus Tea Brewing:** Control stove heat within the `78°C – 92°C` sweet spot to brew fragrant Lotus Tea for visiting pilgrims.
- **🐟 Koi Pond Feeding & Floating Wish Lanterns:** Feed Koi to grow them (`+MPS`) and release glowing lanterns carrying custom wishes at night.
- **☁️ Cloud Flight (30s):** Ride a golden Nimbus cloud collecting sutras while dodging storm clouds and crows.
- **🔥 15s Deadline Stress Burst & 👻 Boss Battle (*Vô Diện Uống Trà Sữa*):** Unleash golden shockwaves and purify the cute-spooky boba-drinking No-Face Inner Demon with radiant light orbs.

### 🏡 3. Social Visits, Economics Pilgrims & Progression
- **🏡 Friend Temple Visits (*Thăm Chùa Bạn Bè*):** Visit any rival on the leaderboard or enter a friend's name/code to light blessing incense or help sweep their courtyard for daily Merit rewards.
- **🎓 Economics-Student Pilgrims & Wisdom:** Counsel 10 relatable Economics-student archetypes (*Econometrics/Stata, Accounting Balance Sheet, Corporate Finance NPV/IRR, Microeconomics Opportunity Cost, Macroeconomics IS-LM, Marketing KPI/Nash Team, Thesis Panel Data, F0 Investor, Internship Hunter, Pareto 80/20 Exam Crammer*).
- **🏪 3D Shop (16 Unlockables):**
  - **Companions & Helpers:** *Conical-Hat Junior Monk* (AI auto-sweeper) and *Golden Baby Dragon* (`+40%` bow Merit & `+20 MPS`).
  - **3D Monk Accessories:** *Zen Sunglasses, Golden Broom, Golden Halo, Tang Monk Crown, Nine-Ring Staff, Orbiting Jade Orbs*.
  - **3D Temple Architecture:** *Royal Koi School, Lanterns, Bronze Incense Burner, Wish Ribbons, Twin Stone Lions, Golden Lotus Fountain, Twin Cherry Blossom Trees, Roof Dharma Wheel Halo*.
- **💎 Prestige (*Bế Quan Độ Kiếp*) & 🏆 Live Leaderboard:** Reach *Thiền Sư Viên Minh* rank to crystallize permanent **Sarira Relics (`💎`)** for lifetime multipliers and copy shareable friend-challenge links.

---

## ⌨️ Controls

| Key / Input | Action |
| :--- | :--- |
| `W A S D` / `Arrow Keys` | Move the monk |
| `Mouse Drag` / `Scroll` | Orbit camera & zoom in/out |
| `F` | Spam full-body bow to farm Merit Points |
| `B` | Equip / unequip bamboo broom |
| `Space` | Sweep leaves (when broom equipped) / interact with shrines, herbs, NPCs & mini-games |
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
│   │   └── soundEngine.js     # YouTube ambient BGM + Web Audio procedural SFX
│   ├── config/
│   │   └── gameData.js        # Ranks, Shop, Offerings, Calligraphy, Recipes, Economics NPCs & quotes
│   ├── minigames/
│   │   └── minigames.js       # Sweeping, Rhythm, Meditation, Tea, Cloud Flight & Temptation Events
│   ├── scene/
│   │   ├── character.js       # ChibiMonk, 3D Accessories, Junior Monk AI, Golden Dragon, Pilgrims & Boss
│   │   ├── templeWorld.js     # Three.js PBR + Bloom pipeline, Expanded Courtyard, Mountain & Market zones
│   │   └── textures.js        # Procedural CanvasTextures (Kasaya brocade, Ultraman scroll, Pond, Sky)
│   ├── state/
│   │   └── gameState.js       # Reactive state, localStorage persistence, URL rivals & Friend Visits
│   ├── styles/
│   │   └── main.css           # Glassmorphism HUD, modals, cooking/calligraphy UI & responsive layout
│   ├── ui/
│   │   └── hudController.js   # HUD bindings, Leaderboard, Shop, Offerings, Calligraphy, Market & Visits
│   └── main.js                # App bootstrap, input bindings & 60fps animation loop
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Local Development & Deployment

```bash
npm install
npm run dev      # Start Vite dev server at http://localhost:5173
npm run build    # Build production bundle into dist/
```

### Deploy on Netlify / Vercel
- **Build command:** `npm run build`
- **Publish directory:** `dist`
