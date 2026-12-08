// src/scene/templeWorld.js
// Three.js renderer, EffectComposer + UnrealBloomPass + OutputPass, RoomEnvironment PBR,
// TempleWorld architecture, dynamic Day/Night lighting, and SandboxDecorManager.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SANDBOX_PROPS, WILD_HERB_TYPES } from '../config/gameData.js';
import {
  createCourtyardTileTextures,
  createRoofTileTextures,
  createCarvedWoodTextures,
  createPondWaterTexture,
  createPlaqueTexture,
  createEconFormulaScrollTexture,
  createDynamicSkyDome,
  createUltramanScrollTexture,
  createWishTagTexture,
  createZoneSignTexture,
  createNameplateTexture,
  createPilgrimBubbleTexture
} from './textures.js';

export function createScenePipeline(container) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 260);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  // Giới hạn pixelRatio <= 1.5 giúp tăng mạnh FPS trên màn Retina / Mobile mà vẫn sắc nét
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.52;
  pmrem.dispose();

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  // Hạ độ phân giải UnrealBloomPass xuống nửa màn hình để giảm ~75% tải GPU
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(Math.max(1, Math.floor(window.innerWidth * 0.5)), Math.max(1, Math.floor(window.innerHeight * 0.5))),
    0.24,
    0.44,
    0.92
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloomPass.setSize(Math.max(1, Math.floor(w * 0.5)), Math.max(1, Math.floor(h * 0.5)));
  });

  return { scene, camera, renderer, composer, bloomPass };
}

const TIME_PRESETS = {
  dawn: {
    label: '🌅 Bình Minh',
    top: new THREE.Color(0x6da7d6),
    mid: new THREE.Color(0xf5c8c0),
    horizon: new THREE.Color(0xffe9c2),
    fog: new THREE.Color(0xf8dfc4),
    sunColor: new THREE.Color(0xffe4b5),
    sunIntensity: 1.65,
    sunPos: new THREE.Vector3(22, 16, -18),
    hemiSky: new THREE.Color(0xfff1dc),
    hemiGround: new THREE.Color(0xb68d68),
    hemiIntensity: 0.96,
    fillIntensity: 0.52,
    nightFactor: 0.0
  },
  sunset: {
    label: '🌇 Hoàng Hôn',
    top: new THREE.Color(0x527aa6),
    mid: new THREE.Color(0xf2ad6d),
    horizon: new THREE.Color(0xfcd99c),
    fog: new THREE.Color(0xf5d19e),
    sunColor: new THREE.Color(0xffc978),
    sunIntensity: 1.85,
    sunPos: new THREE.Vector3(-18, 20, 14),
    hemiSky: new THREE.Color(0xffe6bd),
    hemiGround: new THREE.Color(0xb5794d),
    hemiIntensity: 0.9,
    fillIntensity: 0.48,
    nightFactor: 0.18
  },
  night: {
    label: '🌕 Đêm Trăng Rằm',
    top: new THREE.Color(0x0b142c),
    mid: new THREE.Color(0x182b52),
    horizon: new THREE.Color(0x283e69),
    fog: new THREE.Color(0x162442),
    sunColor: new THREE.Color(0x9ec5ff),
    sunIntensity: 0.72,
    sunPos: new THREE.Vector3(16, 26, -24),
    hemiSky: new THREE.Color(0x5c7db8),
    hemiGround: new THREE.Color(0x2d2638),
    hemiIntensity: 0.45,
    fillIntensity: 0.24,
    nightFactor: 1.0
  },
  rain: {
    label: '🌧️ Mưa Nhẹ',
    top: new THREE.Color(0x0d1b36),
    mid: new THREE.Color(0x1d3457),
    horizon: new THREE.Color(0x3b5878),
    fog: new THREE.Color(0x213652),
    sunColor: new THREE.Color(0xa5c8ff),
    sunIntensity: 0.62,
    sunPos: new THREE.Vector3(12, 24, -22),
    hemiSky: new THREE.Color(0x698ec2),
    hemiGround: new THREE.Color(0x2d3247),
    hemiIntensity: 0.54,
    fillIntensity: 0.28,
    nightFactor: 0.86
  }
};

export class TempleWorld {
  constructor(scene) {
    this.scene = scene;
    // Bầu trời & hiệu ứng chung luôn hiện ở mọi khu vực
    this.skyGroup = new THREE.Group();
    this.scene.add(this.skyGroup);

    // Khu vực 1: Sân Chùa Chính (giữ nguyên tên this.group cho tương thích mọi builder)
    this.group = new THREE.Group();
    this.courtyardGroup = this.group;
    this.scene.add(this.courtyardGroup);

    // Khu vực 2: Đường Leo Núi & Khu vực 3: Chợ Chay
    this.mountainGroup = new THREE.Group();
    this.mountainGroup.visible = false;
    this.scene.add(this.mountainGroup);

    this.marketGroup = new THREE.Group();
    this.marketGroup.visible = false;
    this.scene.add(this.marketGroup);

    // Hiệu ứng VFX toàn cục (sóng xung kích Xả Stress, cầu Công Đức rơi)
    this.vfxGroup = new THREE.Group();
    this.scene.add(this.vfxGroup);

    this.activeZone = 'courtyard';
    this.time = 0;
    this.bellSwingTimer = 0;
    this.bellRipples = [];
    this.swayingTrees = [];
    this.koiFishList = [];
    this.koiFoodPellets = [];
    this.koiFoodTarget = null;
    this.koiFoodTimer = 0;
    this.waterRipples = [];
    this.teaSteamPuffs = [];
    this.goldenBodhiNodes = [];
    this.bodhiSplashParticles = [];
    this.smokeParticles = [];
    this.altarSmokeParticles = [];
    this.altarBlessingRings = [];
    this.stressShockwaves = [];
    this.rainMeritOrbs = [];
    this.stoneLanternCores = [];
    this.stoneLanternLights = [];
    this.lotusCandles = [];
    this.cloudGroups = [];
    this.sunbeamMeshes = [];
    this.herbNodes = [];
    this.mountainMistPuffs = [];
    this.marketVendorNpcs = [];
    this.marketShoppers = [];
    this.marketSteamPuffs = [];
    this.portalRings = [];
    this.econLibraryScrollGroup = null;
    this.herbPlotMeshes = [];
    this.zenExchangeCandles = [];
    this.zenExchangeArrow = null;
    this.cafeSteamPuffs = [];
    this.dragonGatePearl = null;
    this.dragonGateCarps = [];
    this.windTimeUniform = { value: 0 };

    // Chu kỳ Ngày / Đêm: 'sunset' | 'dawn' | 'night' | 'auto'
    this.timeMode = 'sunset';
    this.autoCycleClock = 0.35;
    this.currentNightFactor = 0.18;

    this.circleColliders = [];
    this.boxColliders = [];

    // Các trạm tương tác Sân Chùa Chính
    this.stations = {
      econAltar: {
        id: 'econAltar',
        type: 'econ_worship',
        label: '🙏 Vái lạy Siêu Nhân Kinh Tế',
        position: new THREE.Vector3(0, 0.65, -4.35),
        lookTarget: new THREE.Vector3(0, 2.0, -7.2),
        radius: 2.05
      },
      woodenFish: {
        id: 'woodenFish',
        type: 'rhythm_mo',
        label: 'Gõ Mõ Tụng Kinh',
        position: new THREE.Vector3(1.85, 0.65, -4.05),
        lookTarget: new THREE.Vector3(1.85, 1.15, -5.25),
        radius: 1.7
      },
      offeringBox: {
        id: 'offeringBox',
        type: 'offering',
        label: '🪙 Cúng Dường Hòm Công Đức',
        position: new THREE.Vector3(-1.85, 0.65, -4.05),
        lookTarget: new THREE.Vector3(-1.85, 1.15, -5.25),
        radius: 1.75
      },
      bronzeBell: {
        id: 'bronzeBell',
        type: 'rhythm_bell',
        label: 'Thỉnh Đại Hồng Chung',
        position: new THREE.Vector3(6.25, 0.36, 1.2),
        lookTarget: new THREE.Vector3(8.2, 1.85, 1.2),
        radius: 2.1
      },
      calligraphyDesk: {
        id: 'calligraphyDesk',
        type: 'calligraphy',
        label: '🖌️ Viết Thư Pháp Cầu An Bên Hồ Sen',
        position: new THREE.Vector3(-4.45, 0.16, 1.5),
        lookTarget: new THREE.Vector3(-8.2, 0.45, 1.5),
        radius: 1.85
      },
      koiFeeding: {
        id: 'koiFeeding',
        type: 'koi_feed',
        label: 'Phóng Sinh Cá Koi & Thả Hoa Đăng 🐟🏮',
        position: new THREE.Vector3(-5.15, 0.0, 4.75),
        lookTarget: new THREE.Vector3(-8.2, 0.12, 2.2),
        radius: 1.85
      },
      teaPavilion: {
        id: 'teaPavilion',
        type: 'tea',
        label: 'Canh Lửa Pha Trà Đạo 🍵',
        position: new THREE.Vector3(7.1, 0.0, 9.2),
        lookTarget: new THREE.Vector3(9.4, 0.85, 9.2),
        radius: 2.15
      },
      bodhiTree: {
        id: 'bodhiTree',
        type: 'bodhi',
        label: 'Tưới Nước Cây Bồ Đề (+MPS) 🌳',
        position: new THREE.Vector3(-7.05, 0.0, 8.7),
        lookTarget: new THREE.Vector3(-9.2, 1.8, 9.2),
        radius: 2.15
      },
      cloudGate: {
        id: 'cloudGate',
        type: 'cloud_flight',
        label: '☁️ Cưỡi Mây Thỉnh Kinh (30s)',
        position: new THREE.Vector3(-5.6, 0.0, -1.6),
        lookTarget: new THREE.Vector3(-5.6, 1.8, -3.2),
        radius: 1.9
      },
      portalMountain: {
        id: 'portalMountain',
        type: 'zone_portal',
        targetZone: 'mountain',
        label: '⛰️ Lên Đường Leo Núi Hành Hương',
        position: new THREE.Vector3(-20.8, 0.0, -4.6),
        lookTarget: new THREE.Vector3(-22.4, 1.4, -4.6),
        radius: 2.5
      },
      portalMarket: {
        id: 'portalMarket',
        type: 'zone_portal',
        targetZone: 'market',
        label: '🥬 Xuống Chợ Chay Cổng Chùa',
        position: new THREE.Vector3(20.8, 0.0, 4.6),
        lookTarget: new THREE.Vector3(22.4, 1.4, 4.6),
        radius: 2.5
      },
      econLibrary: {
        id: 'econLibrary',
        type: 'econ_quiz',
        label: '📚 Vào Thư Viện Thi Quiz Kinh Tế',
        position: new THREE.Vector3(-13.8, 0, 10.0),
        lookTarget: new THREE.Vector3(-16.5, 1.4, 10.0),
        radius: 2.35
      },
      herbGarden: {
        id: 'herbGarden',
        type: 'herb_garden',
        label: '🌿 Chăm Sóc Vườn Thảo Dược',
        position: new THREE.Vector3(-13.8, 0, 2.5),
        lookTarget: new THREE.Vector3(-16.5, 0.7, 2.5),
        radius: 2.35
      },
      deadlineCafe: {
        id: 'deadlineCafe',
        type: 'cafe_boost',
        label: '☕ Gọi Cà Phê Tỉnh Táo Chạy Deadline',
        position: new THREE.Vector3(13.8, 0, -2.0),
        lookTarget: new THREE.Vector3(16.5, 1.2, -2.0),
        radius: 2.35
      },
      spiritualExchange: {
        id: 'spiritualExchange',
        type: 'stock_market',
        label: '📈 Xem Bảng Điện Sàn Tâm Linh',
        position: new THREE.Vector3(13.8, 0, 11.5),
        lookTarget: new THREE.Vector3(16.5, 1.6, 11.5),
        radius: 2.35
      }
    };

    // Các trạm tương tác riêng cho Đường Leo Núi & Chợ Chay
    this.mountainStations = {};
    this.marketStations = {};

    this.initSharedMaterials();
    this.buildEnvironmentLightingAndSky();
    this.buildGroundAndWalls();
    this.buildMainPagodaHall();
    this.buildBellPavilion();
    this.buildLotusPondAndPier();
    this.buildTeaPavilion();
    this.buildSacredBodhiZone();
    this.buildEconLibraryPavilion();
    this.buildHerbGardenZone();
    this.buildZenExchangePavilion();
    this.buildDeadlineCafeKiosk();
    this.buildCloudFlightGate();
    this.buildTreesBonsaiAndLanterns();
    this.buildTamQuanGate();
    this.buildLeaderboardSteles();
    this.buildFellowMonksGroup();
    this.buildUnlockableDecorations();
    this.buildCourtyardZonePortals();
    this.buildVisitHostAvatar();
    this.buildMountainZone();
    this.buildMarketZone();
    this.buildAmbientParticles();
    this.optimizeSmallPropShadows();

    // Biến tái sử dụng tránh cấp phát bộ nhớ (GC) mỗi khung hình trong update(dt)
    this._unitVec3 = new THREE.Vector3(1, 1, 1);
    this._tmpColorTop = new THREE.Color();
    this._tmpColorMid = new THREE.Color();
    this._tmpColorHor = new THREE.Color();
    this._tmpColorFog = new THREE.Color();
    this._tmpColorSun = new THREE.Color();
    this._tmpColorHemiSky = new THREE.Color();
    this._tmpColorHemiGnd = new THREE.Color();
    this._tmpVecSunPos = new THREE.Vector3();
    this._cloudNightCol = new THREE.Color(0x566c96);
    this._cloudDayCol = new THREE.Color(0xfff4e0);
  }

  // Tắt castShadow cho các vật thể nhỏ (hoa, đèn nhỏ, thảo dược, lá, phụ kiện) để giữ 60fps ổn định
  optimizeSmallPropShadows() {
    const groups = [this.courtyardGroup, this.mountainGroup, this.marketGroup];
    groups.forEach((grp) => {
      if (!grp) return;
      grp.traverse((obj) => {
        if (!obj.isMesh || !obj.castShadow) return;
        if (obj.isInstancedMesh) {
          obj.castShadow = false;
          return;
        }
        if (obj.geometry) {
          if (!obj.geometry.boundingSphere) obj.geometry.computeBoundingSphere();
          const r = obj.geometry.boundingSphere ? obj.geometry.boundingSphere.radius : 1;
          const maxScale = Math.max(obj.scale.x, obj.scale.y, obj.scale.z);
          if (r * maxScale < 0.72) {
            obj.castShadow = false;
          }
        }
      });
    });
  }

  initSharedMaterials() {
    const woodTex = createCarvedWoodTextures();
    const roofTex = createRoofTileTextures();

    this.woodDarkMat = new THREE.MeshStandardMaterial({
      map: woodTex.map,
      bumpMap: woodTex.bumpMap,
      bumpScale: 0.035,
      roughness: 0.62
    });
    this.woodWarmMat = new THREE.MeshStandardMaterial({
      color: 0x865031,
      roughness: 0.58
    });
    this.roofTileMat = new THREE.MeshStandardMaterial({
      map: roofTex.map,
      bumpMap: roofTex.bumpMap,
      bumpScale: 0.055,
      roughness: 0.54
    });
    this.goldMat = new THREE.MeshStandardMaterial({
      color: 0xeab940,
      emissive: 0x704806,
      emissiveIntensity: 0.16,
      roughness: 0.26,
      metalness: 0.7
    });
    this.stoneMat = new THREE.MeshStandardMaterial({
      color: 0x9b958b,
      roughness: 0.82
    });
    this.stoneDarkMat = new THREE.MeshStandardMaterial({
      color: 0x767168,
      roughness: 0.86
    });
    this.wallCreamMat = new THREE.MeshStandardMaterial({
      color: 0xebd19e,
      roughness: 0.78
    });
    this.bronzeMat = new THREE.MeshStandardMaterial({
      color: 0x6f5838,
      roughness: 0.34,
      metalness: 0.72
    });
  }

  // Shader gió nhẹ làm tán lá xào xạc tự nhiên ở 60fps
  applyWindShader(material) {
    const uTime = this.windTimeUniform;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = uTime;
      shader.vertexShader =
        'uniform float uWindTime;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float windSway = sin(uWindTime * 1.9 + position.x * 1.6 + position.z * 1.3) * 0.065;
          transformed.x += windSway * max(0.0, position.y + 0.6);
          transformed.z += cos(uWindTime * 1.5 + position.z * 1.4) * 0.04 * max(0.0, position.y + 0.6);`
        );
    };
    return material;
  }

  buildEnvironmentLightingAndSky() {
    this.scene.fog = new THREE.FogExp2(0xf5d6a7, 0.0068);

    this.skyDome = createDynamicSkyDome();
    this.skyGroup.add(this.skyDome);

    // Mặt trời chiều hoàng hôn / bình minh
    this.sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(6.2, 32),
      new THREE.MeshBasicMaterial({ color: 0xfff1c9, fog: false, transparent: true, opacity: 1 })
    );
    this.sunDisc.position.set(-34, 28, -52);
    this.sunDisc.lookAt(0, 2, 0);
    this.skyGroup.add(this.sunDisc);

    // Vầng Trăng Rằm sáng dịu về đêm
    this.moonGroup = new THREE.Group();
    this.moonGroup.position.set(28, 34, -56);
    const moonDisc = new THREE.Mesh(
      new THREE.CircleGeometry(5.2, 32),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc, fog: false, transparent: true, opacity: 0 })
    );
    const moonHalo = new THREE.Mesh(
      new THREE.RingGeometry(5.2, 9.5, 36),
      new THREE.MeshBasicMaterial({
        color: 0xc9e0ff,
        fog: false,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide
      })
    );
    this.moonGroup.add(moonDisc, moonHalo);
    this.moonGroup.lookAt(0, 2, 0);
    this.moonDiscMat = moonDisc.material;
    this.moonHaloMat = moonHalo.material;
    this.skyGroup.add(this.moonGroup);

    // Bầu trời sao lấp lánh Đêm Trăng Rằm
    const starCount = 260;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 84;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 4;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starsMat = new THREE.PointsMaterial({
      color: 0xfff5d6,
      size: 0.72,
      transparent: true,
      opacity: 0,
      fog: false
    });
    this.starsPoints = new THREE.Points(starGeo, this.starsMat);
    this.skyGroup.add(this.starsPoints);

    // Dãy núi xa mờ sương khói
    this.mountainMat = new THREE.MeshBasicMaterial({
      color: 0xc5a88e,
      transparent: true,
      opacity: 0.55
    });
    const mountainPositions = [
      [-35, -55, 26, 18],
      [-10, -62, 32, 22],
      [22, -58, 28, 19],
      [48, -45, 25, 16],
      [-52, -32, 24, 15]
    ];
    mountainPositions.forEach(([mx, mz, mr, mh]) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 7), this.mountainMat);
      m.position.set(mx, mh * 0.42 - 1, mz);
      this.skyGroup.add(m);
    });

    // Ánh sáng bầu trời + phản xạ sân gạch ấm
    this.hemiLight = new THREE.HemisphereLight(0xffe9c4, 0xb87e52, 0.92);
    this.scene.add(this.hemiLight);

    // Nắng vàng / Ánh trăng đổ bóng mềm mại
    this.sunLight = new THREE.DirectionalLight(0xffcf87, 1.85);
    this.sunLight.position.set(-16, 22, 14);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 65;
    const d = 21;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.03;
    this.sunLight.shadow.radius = 3.5;
    this.scene.add(this.sunLight);

    // Đèn phụ làm dịu vùng tối
    this.fillLight = new THREE.DirectionalLight(0xffeedd, 0.48);
    this.fillLight.position.set(12, 10, 16);
    this.scene.add(this.fillLight);

    // 10 Đám Mây 3D Bồng Bềnh trôi nhẹ trên bầu trời
    this.cloudMat = new THREE.MeshStandardMaterial({
      color: 0xfff5e4,
      roughness: 0.9,
      transparent: true,
      opacity: 0.88
    });
    for (let i = 0; i < 10; i++) {
      const cg = new THREE.Group();
      const puffs = 3 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(1.5 + (p % 2) * 0.65, 12, 10),
          this.cloudMat
        );
        puff.scale.set(1.4, 0.68, 1.0);
        puff.position.set((p - (puffs - 1) / 2) * 1.55, (p % 2) * 0.35, (p % 3 - 1) * 0.4);
        cg.add(puff);
      }
      cg.position.set(
        (Math.random() - 0.5) * 90,
        16 + Math.random() * 12,
        -48 + Math.random() * 68
      );
      cg.userData.speed = 0.45 + Math.random() * 0.55;
      this.skyGroup.add(cg);
      this.cloudGroups.push(cg);
    }
  }

  buildGroundAndWalls() {
    // Thảm cỏ bao quanh ngoài khuôn viên chùa quy mô mở rộng lớn
    const outerGrass = new THREE.Mesh(
      new THREE.CircleGeometry(130, 56),
      new THREE.MeshStandardMaterial({ color: 0x6f8c4f, roughness: 0.92 })
    );
    outerGrass.rotation.x = -Math.PI / 2;
    outerGrass.position.y = -0.05;
    outerGrass.receiveShadow = true;
    this.group.add(outerGrass);

    // Nền sân chùa đại khuôn viên 48x46 lát phiến đá rêu phong cổ kính (Albedo + Bump Map)
    const courtyardTex = createCourtyardTileTextures();
    courtyardTex.map.repeat.set(11, 11);
    courtyardTex.bumpMap.repeat.set(11, 11);
    const courtyard = new THREE.Mesh(
      new THREE.BoxGeometry(48, 0.12, 44),
      new THREE.MeshStandardMaterial({
        map: courtyardTex.map,
        bumpMap: courtyardTex.bumpMap,
        bumpScale: 0.04,
        roughness: 0.78
      })
    );
    courtyard.position.set(0, -0.06, 5.4);
    courtyard.receiveShadow = true;
    this.group.add(courtyard);

    // Đường lát đá xanh dẫn từ Cổng Tam Quan (z=25) thẳng tới Chánh Điện (dùng chung 1 Geometry)
    const mainSlabGeo = new THREE.BoxGeometry(2.5, 0.03, 1.15);
    for (let i = 0; i < 16; i++) {
      const slab = new THREE.Mesh(mainSlabGeo, this.stoneMat);
      slab.position.set(0, 0.012, 24.4 - i * 1.75);
      slab.receiveShadow = true;
      this.group.add(slab);
    }

    // Hai nhánh lối đá mở sang Cánh Tây (lên Đường Leo Núi) và Cánh Đông (xuống Chợ Chay)
    const sideSlabGeo = new THREE.BoxGeometry(1.3, 0.028, 1.7);
    for (let i = 0; i < 6; i++) {
      const wSlab = new THREE.Mesh(sideSlabGeo, this.stoneMat);
      wSlab.position.set(-12.2 - i * 1.65, 0.011, -4.6);
      wSlab.receiveShadow = true;
      this.group.add(wSlab);

      const eSlab = new THREE.Mesh(sideSlabGeo, this.stoneMat);
      eSlab.position.set(12.2 + i * 1.65, 0.011, 4.6);
      eSlab.receiveShadow = true;
      this.group.add(eSlab);
    }

    // Tường vôi vàng bao quanh Đại Khuôn Viên Sân Chùa (48 x 44) nối khít trụ ngoài Cổng Tam Quan (±4.50)
    const wallSegments = [
      { x: 0, z: -16.2, w: 47.6, d: 0.5 },
      { x: -23.6, z: 5.3, w: 0.5, d: 43.2 },
      { x: 23.6, z: 5.3, w: 0.5, d: 43.2 },
      { x: -14.3, z: 26.8, w: 19.0, d: 0.5 },
      { x: 14.3, z: 26.8, w: 19.0, d: 0.5 }
    ];

    wallSegments.forEach((seg) => {
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(seg.w, 2.0, seg.d),
        this.wallCreamMat
      );
      wall.position.set(seg.x, 1.0, seg.z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.group.add(wall);

      const roofCap = new THREE.Mesh(
        new THREE.BoxGeometry(seg.w + 0.24, 0.2, seg.d + 0.24),
        this.roofTileMat
      );
      roofCap.position.set(seg.x, 2.06, seg.z);
      roofCap.castShadow = true;
      this.group.add(roofCap);
    });

    // === MỞ RỘNG CẢNH QUAN SÂN TÂY & SÂN ĐÔNG (CHỪA QUẢNG TRƯỜNG RỘNG ĐỂ THÊM CÔNG TRÌNH SAU) ===
    // 1) Bảo Tháp Trí Tuệ 5 Tầng góc Tây Nam (-18.5, 19.5)
    const pagoda = new THREE.Group();
    pagoda.position.set(-18.5, 0, 19.5);
    const pgBase = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.4, 0.48, 8), this.stoneDarkMat);
    pgBase.position.y = 0.24;
    pgBase.receiveShadow = true;
    pagoda.add(pgBase);
    for (let lv = 0; lv < 5; lv++) {
      const r = 1.45 - lv * 0.2;
      const tierY = 0.48 + lv * 1.15;
      const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.78, 0.92, 8), this.wallCreamMat);
      core.position.y = tierY + 0.46;
      core.castShadow = true;
      const eave = new THREE.Mesh(new THREE.ConeGeometry(r * 1.18, 0.42, 8), this.roofTileMat);
      eave.position.y = tierY + 0.96;
      eave.castShadow = true;
      pagoda.add(core, eave);
    }
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.1, 10), this.goldMat);
    spire.position.y = 6.75;
    pagoda.add(spire);
    this.group.add(pagoda);
    this.circleColliders.push({ x: -18.5, z: 19.5, r: 2.35 });

    // 2) Vườn Đá Thiền & Khóm Trúc góc Đông Nam (18.5, 19.5)
    const zenPark = new THREE.Group();
    zenPark.position.set(18.5, 0, 19.5);
    const sandRing = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.35, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0xe6dec8, roughness: 0.92 })
    );
    sandRing.position.y = 0.07;
    sandRing.receiveShadow = true;
    zenPark.add(sandRing);
    [
      [-0.7, 0.55, -0.4, 0.65],
      [0.65, 0.42, 0.55, 0.5],
      [0.15, 0.35, -0.95, 0.42]
    ].forEach(([rx, ry, rz, rr]) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), this.stoneDarkMat);
      rock.position.set(rx, ry, rz);
      rock.scale.set(1.2, 0.85, 1.0);
      rock.castShadow = true;
      zenPark.add(rock);
    });
    this.group.add(zenPark);
    this.circleColliders.push({ x: 18.5, z: 19.5, r: 1.5 });

    // Đèn đá & khóm trúc rải đều 4 góc đại khuôn viên
    [
      [-17.5, -10.5],
      [17.5, -10.5],
      [-13.4, 14.2],
      [13.4, 15.2],
      [-7.5, 21.5],
      [7.5, 21.5]
    ].forEach(([lx, lz]) => {
      const lan = this.createStoneLantern(true);
      lan.position.set(lx, 0, lz);
      this.group.add(lan);
      this.circleColliders.push({ x: lx, z: lz, r: 0.45 });
    });

    [
      [-21.2, 13.5],
      [21.2, -10.2],
      [21.2, 14.5],
      [-21.2, -12.2]
    ].forEach(([bx, bz]) => {
      const grove = this.createBambooGrove();
      grove.position.set(bx, 0, bz);
      this.group.add(grove);
      this.circleColliders.push({ x: bx, z: bz, r: 0.85 });
    });
  }

  // Hàm tạo mái chùa Việt Nam cong 4 góc (Đầu Đao)
  createCurvedPagodaRoof(width, depth, height, eaveScale = 1.0) {
    const roofGroup = new THREE.Group();

    // Thân mái chóp cụt 4 mặt
    const radius = Math.hypot(width, depth) * 0.54;
    const mainCone = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 4),
      this.roofTileMat
    );
    mainCone.rotation.y = Math.PI / 4;
    mainCone.scale.set(width / (radius * 1.38), 1, depth / (radius * 1.38));
    mainCone.position.y = height * 0.5;
    mainCone.castShadow = true;
    mainCone.receiveShadow = true;
    roofGroup.add(mainCone);

    // Diềm mái dưới mở rộng êm ái
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(width * 1.04, 0.14, depth * 1.04),
      this.roofTileMat
    );
    skirt.position.y = 0.06;
    skirt.castShadow = true;
    roofGroup.add(skirt);

    // 4 Đầu đao uốn cong vút lên ở 4 góc mái (nét đặc trưng chùa cổ Việt Nam)
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ];
    corners.forEach(([cx, cz]) => {
      const angle = Math.atan2(cz, cx);
      const tipGroup = new THREE.Group();
      tipGroup.position.set(cx * width * 0.51, 0.08, cz * depth * 0.51);
      tipGroup.rotation.y = -angle + Math.PI / 2;

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, -0.15),
        new THREE.Vector3(0, 0.12 * eaveScale, 0.28 * eaveScale),
        new THREE.Vector3(0, 0.44 * eaveScale, 0.56 * eaveScale),
        new THREE.Vector3(0, 0.72 * eaveScale, 0.52 * eaveScale)
      ]);
      const horn = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 12, 0.075 * eaveScale, 8, false),
        this.goldMat
      );
      horn.castShadow = true;
      tipGroup.add(horn);
      roofGroup.add(tipGroup);
    });

    return roofGroup;
  }

  buildMainPagodaHall() {
    const hall = new THREE.Group();
    hall.position.set(0, 0, -8.2);
    this.group.add(hall);

    // Nền đá tam cấp Chánh Điện
    const basePlatform = new THREE.Mesh(
      new THREE.BoxGeometry(12.2, 0.65, 6.8),
      this.stoneMat
    );
    basePlatform.position.set(0, 0.325, 0);
    basePlatform.castShadow = true;
    basePlatform.receiveShadow = true;
    hall.add(basePlatform);

    // Bậc thềm đá chính giữa bước lên hiên Chánh Điện
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.21, 0.55),
        this.stoneMat
      );
      step.position.set(0, 0.105 + s * 0.20, 4.45 - s * 0.45);
      step.receiveShadow = true;
      step.castShadow = true;
      hall.add(step);
    }

    // Hậu cung tường gỗ & vôi ấm phía trong (chừa cửa chính mở rộng nhìn thấy tượng Phật)
    const innerChamber = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 3.5, 4.1),
      this.woodDarkMat
    );
    innerChamber.position.set(0, 2.4, -0.85);
    innerChamber.castShadow = true;
    innerChamber.receiveShadow = true;
    hall.add(innerChamber);

    // Hốc cửa Chánh Điện rực ánh đèn vàng ấm
    const sanctuaryGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 2.75),
      new THREE.MeshBasicMaterial({ color: 0x4b2412 })
    );
    sanctuaryGlow.position.set(0, 2.02, 1.22);
    hall.add(sanctuaryGlow);

    // === BÀN THỜ SON VÀNG & TƯỢNG "PHẬT ULTRAMAN TỌA ĐÀI SEN" TRONG CHÍNH ĐIỆN ===
    // Đặt nhô hẳn ra trước tường gỗ innerChamber (z = 1.20) để không bao giờ bị cắt lưng hay xuyên tường!
    const shrineGroup = new THREE.Group();
    shrineGroup.position.set(0, 0.65, 1.76);
    hall.add(shrineGroup);

    const crimsonMat = new THREE.MeshStandardMaterial({
      color: 0xa61b1b,
      roughness: 0.36,
      metalness: 0.12
    });
    const shinyGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      emissive: 0x8f5b06,
      emissiveIntensity: 0.32,
      roughness: 0.2,
      metalness: 0.85
    });

    // Bệ thờ son thếp vàng 2 tầng (mặt sau ở local z = -0.48 -> hall z = 1.28 > tường 1.20)
    const altarBase = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.56, 1.04), crimsonMat);
    altarBase.position.set(0, 0.28, 0.04);
    altarBase.castShadow = true;
    const altarTrim = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.08, 1.12), shinyGoldMat);
    altarTrim.position.set(0, 0.58, 0.04);
    const altarBackPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.76, 0.28, 20), shinyGoldMat);
    altarBackPedestal.position.set(0, 0.74, -0.06);
    shrineGroup.add(altarBase, altarTrim, altarBackPedestal);

    // Khăn phủ bàn thờ chữ đỏ viền vàng
    const altarCloth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.44, 0.04), crimsonMat);
    altarCloth.position.set(0, 0.32, 0.57);
    const altarClothBorder = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.06, 0.05), shinyGoldMat);
    altarClothBorder.position.set(0, 0.11, 0.57);
    shrineGroup.add(altarCloth, altarClothBorder);

    // Bức tượng Vàng Kim 3D "PHẬT ULTRAMAN TỌA ĐÀI SEN — 要永远相信光" đặt trọn vẹn phía trước cuộn tranh & dưới xà mái!
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, 0.84, -0.06);
    heroGroup.scale.setScalar(0.84);
    shrineGroup.add(heroGroup);

    const buddhaGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xffd24d,
      emissive: 0x996006,
      emissiveIntensity: 0.34,
      roughness: 0.22,
      metalness: 0.86,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25
    });
    const buddhaDeepGoldMat = new THREE.MeshStandardMaterial({
      color: 0xe39e1c,
      emissive: 0x6b3e04,
      emissiveIntensity: 0.24,
      roughness: 0.28,
      metalness: 0.82
    });
    const ultraEyeGlowMat = new THREE.MeshBasicMaterial({ color: 0xfffce0 });

    // 1) Tranh Cuộn Vàng "要永远相信光 — AOTEZHIGUANG" dán gọn phía trước tường Chính Điện (hall z = 1.28)
    const scrollTex = createUltramanScrollTexture();
    const scrollPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 2.55),
      new THREE.MeshBasicMaterial({ map: scrollTex })
    );
    scrollPanel.position.set(0, 1.48, -0.49);
    const rollerMat = new THREE.MeshStandardMaterial({ color: 0x26140c, roughness: 0.35 });
    [2.76, 0.2].forEach((ry) => {
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.38, 14), rollerMat);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(0, ry, -0.47);
      shrineGroup.add(roller);
      [-1.22, 1.22].forEach((ex) => {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), buddhaGoldMat);
        cap.position.set(ex, ry, -0.47);
        shrineGroup.add(cap);
      });
    });
    shrineGroup.add(scrollPanel);

    // 2) Đài Sen Vàng 2 tầng cánh sen nở rộ nâng đỡ kim thân
    const lotusCore = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.68, 0.26, 24), buddhaDeepGoldMat);
    lotusCore.position.y = 0.14;
    heroGroup.add(lotusCore);
    for (let layer = 0; layer < 2; layer++) {
      const pCount = layer === 0 ? 14 : 12;
      const rad = layer === 0 ? 0.78 : 0.66;
      const py = layer === 0 ? 0.14 : 0.24;
      for (let i = 0; i < pCount; i++) {
        const a = (i / pCount) * Math.PI * 2 + layer * 0.22;
        const petalGeo = new THREE.SphereGeometry(0.2, 12, 10);
        petalGeo.scale(0.85, 1.15, 0.42);
        const petal = new THREE.Mesh(petalGeo, layer === 0 ? buddhaDeepGoldMat : buddhaGoldMat);
        petal.position.set(Math.cos(a) * rad, py, Math.sin(a) * rad * 0.78);
        petal.rotation.y = -a + Math.PI / 2;
        petal.rotation.x = layer === 0 ? 0.48 : 0.26;
        heroGroup.add(petal);
      }
    }

    // 3) Đôi chân ngồi kiết già vàng óng trên đài sen
    [-1, 1].forEach((side) => {
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), buddhaGoldMat);
      knee.scale.set(1.38, 0.64, 0.96);
      knee.position.set(side * 0.38, 0.44, 0.14);
      knee.rotation.z = side * -0.14;
      heroGroup.add(knee);
    });
    const lapFold = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.24, 20), buddhaDeepGoldMat);
    lapFold.scale.set(1.22, 1, 0.82);
    lapFold.position.set(0, 0.42, 0.04);
    heroGroup.add(lapFold);

    // 4) Thân tượng ngồi thiền khoác y cà sa vàng có nếp gấp ngực mở thanh thoát
    const bodyPts = [
      new THREE.Vector2(0.0, 0.46),
      new THREE.Vector2(0.42, 0.48),
      new THREE.Vector2(0.36, 0.74),
      new THREE.Vector2(0.38, 1.06),
      new THREE.Vector2(0.32, 1.24),
      new THREE.Vector2(0.16, 1.32),
      new THREE.Vector2(0.0, 1.32)
    ];
    const buddhaTorsoGeo = new THREE.LatheGeometry(bodyPts, 32);
    buddhaTorsoGeo.scale(1.12, 1, 0.78);
    const buddhaTorso = new THREE.Mesh(buddhaTorsoGeo, buddhaGoldMat);
    heroGroup.add(buddhaTorso);

    // Nếp y cà sa khoác hai vai & vắt chéo trước bụng (tạo chiều sâu mềm mại như ảnh mẫu)
    [-1, 1].forEach((side) => {
      const drapeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.22, 1.26, 0.12),
        new THREE.Vector3(side * 0.36, 0.98, 0.22),
        new THREE.Vector3(side * 0.34, 0.64, 0.25)
      ]);
      const drapeFold = new THREE.Mesh(
        new THREE.TubeGeometry(drapeCurve, 18, 0.095, 12, false),
        buddhaDeepGoldMat
      );
      heroGroup.add(drapeFold);
    });
    const chestFoldCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.32, 0.86, 0.24),
      new THREE.Vector3(0, 0.72, 0.30),
      new THREE.Vector3(0.32, 0.86, 0.24)
    ]);
    const chestFold = new THREE.Mesh(
      new THREE.TubeGeometry(chestFoldCurve, 16, 0.055, 10, false),
      buddhaDeepGoldMat
    );
    heroGroup.add(chestFold);

    // 5) Tay phải (-X) giơ thủ ấn Vô Úy (Abhaya Mudra) ban ánh sáng, Tay trái (+X) đặt nhẹ lên đầu gối trái!
    const rightArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.38, 1.18, 0.04),
      new THREE.Vector3(-0.48, 0.88, 0.12),
      new THREE.Vector3(-0.36, 0.92, 0.32)
    ]);
    const rightArmB = new THREE.Mesh(new THREE.TubeGeometry(rightArmCurve, 16, 0.088, 12, false), buddhaGoldMat);
    const rightPalm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.045), buddhaGoldMat);
    rightPalm.position.set(-0.36, 1.04, 0.34);
    for (let f = 0; f < 4; f++) {
      const fin = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.065, 6, 8), buddhaGoldMat);
      fin.position.set(-0.405 + f * 0.03, 1.16, 0.34);
      heroGroup.add(fin);
    }
    heroGroup.add(rightArmB, rightPalm);

    const leftArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.38, 1.18, 0.04),
      new THREE.Vector3(0.46, 0.86, 0.12),
      new THREE.Vector3(0.38, 0.56, 0.34)
    ]);
    const leftArmB = new THREE.Mesh(new THREE.TubeGeometry(leftArmCurve, 16, 0.088, 12, false), buddhaGoldMat);
    const leftPalm = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), buddhaGoldMat);
    leftPalm.scale.set(1.05, 0.52, 1.25);
    leftPalm.position.set(0.38, 0.55, 0.40);
    heroGroup.add(leftArmB, leftPalm);

    // 6) Đầu Phật Ultraman Kim Thân: mào nhọn uy nghi, tai góc cạnh & đôi mắt quả hạnh phát sáng rực!
    const bNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.16, 16), buddhaGoldMat);
    bNeck.position.set(0, 1.36, 0.02);

    const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 22), buddhaGoldMat);
    bHead.scale.set(0.92, 1.16, 0.94);
    bHead.position.set(0, 1.66, 0.04);

    // Mào đầu Ultraman vút nhọn ở chính giữa đỉnh đầu giống hệt ảnh mẫu
    const headCrest = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 4), buddhaGoldMat);
    headCrest.position.set(0, 2.02, 0.02);
    headCrest.scale.set(0.55, 1.0, 1.35);

    const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.08), buddhaDeepGoldMat);
    noseBridge.position.set(0, 1.66, 0.28);

    // Đôi tai vát cạnh đặc trưng của Ultraman
    [-1, 1].forEach((side) => {
      const earFin = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 4), buddhaDeepGoldMat);
      earFin.position.set(side * 0.27, 1.72, 0.03);
      earFin.rotation.z = side * -1.1;
      heroGroup.add(earFin);

      // Mắt quả hạnh Ultraman sáng rực ánh sáng từ bi
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 14), ultraEyeGlowMat);
      eye.scale.set(1.22, 0.68, 0.4);
      eye.position.set(side * 0.112, 1.69, 0.255);
      eye.rotation.z = side * 0.36;
      eye.rotation.y = side * -0.26;
      heroGroup.add(eye);
    });
    heroGroup.add(bNeck, bHead, headCrest, noseBridge);

    // Vòng Hào Quang Vàng Xoay Tròn sau đầu Phật Ultraman
    this.econHaloGroup = new THREE.Group();
    this.econHaloGroup.position.set(0, 1.68, -0.28);
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.045, 12, 36),
      new THREE.MeshBasicMaterial({ color: 0xffe57f })
    );
    const haloInner = new THREE.Mesh(
      new THREE.RingGeometry(0.56, 0.72, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffb300,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide
      })
    );
    this.econHaloGroup.add(haloRing, haloInner);
    for (let r = 0; r < 12; r++) {
      const ang = (r / 12) * Math.PI * 2;
      const ray = new THREE.Mesh(
        new THREE.ConeGeometry(0.055, 0.34, 4),
        new THREE.MeshBasicMaterial({ color: 0xfff176 })
      );
      ray.position.set(Math.cos(ang) * 0.92, Math.sin(ang) * 0.92, 0);
      ray.rotation.z = ang - Math.PI / 2;
      this.econHaloGroup.add(ray);
    }
    heroGroup.add(this.econHaloGroup);

    // Đồ cúng trên bàn thờ: Bát hương có khói bay lên, Đĩa ngũ quả, Chồng đồng tiền vàng (đặt gọn mặt trước z = 0.40)
    const altarBurner = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.2, 16), this.bronzeMat);
    altarBurner.position.set(0, 0.72, 0.42);
    shrineGroup.add(altarBurner);
    for (let s = -1; s <= 1; s++) {
      const inc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.32, 6),
        new THREE.MeshStandardMaterial({ color: 0xc62828 })
      );
      inc.position.set(s * 0.05, 0.90, 0.42);
      inc.rotation.z = s * -0.07;
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.015, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xff5722 })
      );
      tip.position.set(s * 0.062, 1.06, 0.42);
      shrineGroup.add(inc, tip);
    }

    // Hạt khói nhang bay lên liên tục từ bát hương Chính Điện
    const altarSmokeMat = new THREE.MeshBasicMaterial({
      color: 0xfff8e7,
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    });
    for (let k = 0; k < 10; k++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), altarSmokeMat.clone());
      sp.position.set(0, 1.1 + k * 0.12, 0.42);
      shrineGroup.add(sp);
      this.altarSmokeParticles.push({ mesh: sp, offset: k * 0.38 });
    }

    // Đĩa trái cây bên trái & Chồng tiền vàng bên phải
    const fruitPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.17, 0.06, 16), shinyGoldMat);
    fruitPlate.position.set(-0.96, 0.66, 0.38);
    shrineGroup.add(fruitPlate);
    [
      [-1.02, 0.75, 0.34, 0xff9800],
      [-0.88, 0.75, 0.36, 0xef5350],
      [-0.96, 0.78, 0.44, 0x8bc34a]
    ].forEach(([fx, fy, fz, col]) => {
      const fr = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 10, 10),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 })
      );
      fr.position.set(fx, fy, fz);
      shrineGroup.add(fr);
    });

    // Chồng đồng xu vàng Kinh Tế lấp lánh
    [
      [0.9, 0.66, 0.34, 5],
      [1.05, 0.66, 0.42, 3],
      [0.78, 0.66, 0.44, 4]
    ].forEach(([cx, cy, cz, count]) => {
      for (let c = 0; c < count; c++) {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.024, 14), shinyGoldMat);
        coin.position.set(cx, cy + c * 0.026, cz);
        shrineGroup.add(coin);
      }
    });

    // Chiếu quỳ vái lạy chính giữa trước bàn thờ Siêu Nhân Kinh Tế
    const worshipMat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.58, 0.055, 24),
      crimsonMat
    );
    worshipMat.position.set(0, 0.68, 3.85);
    hall.add(worshipMat);
    this.shrineWorldPos = new THREE.Vector3(0, 1.9, -6.9);

    this.altarLight = new THREE.PointLight(0xffb84d, 2.8, 12);
    this.altarLight.position.set(0, 2.6, 2.2);
    hall.add(this.altarLight);

    // Đèn hiên Chánh Điện tự bật sáng ấm áp về đêm
    this.verandaNightLight = new THREE.PointLight(0xffad42, 0.4, 15);
    this.verandaNightLight.position.set(0, 3.2, 3.5);
    hall.add(this.verandaNightLight);

    // Hàng cột gỗ lim tiền đường
    const pillarXs = [-5.2, -2.7, 2.7, 5.2];
    pillarXs.forEach((px) => {
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.32, 0.22, 16),
        this.stoneDarkMat
      );
      pedestal.position.set(px, 0.76, 2.65);
      hall.add(pedestal);

      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.22, 3.45, 16),
        this.woodDarkMat
      );
      pillar.position.set(px, 2.48, 2.65);
      pillar.castShadow = true;
      hall.add(pillar);
    });

    // Bức Hoành Phi "TỊNH TÂM TỰ"
    const plaqueTex = createPlaqueTexture('TỊNH TÂM TỰ');
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.95, 0.14),
      new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35 })
    );
    plaque.position.set(0, 3.68, 2.72);
    hall.add(plaque);

    // Mái chùa 2 tầng cổ kính (Chồng Diêm)
    const lowerRoof = this.createCurvedPagodaRoof(13.8, 8.2, 1.75, 1.15);
    lowerRoof.position.y = 4.05;
    hall.add(lowerRoof);

    const upperTierWall = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 1.1, 4.6),
      this.woodDarkMat
    );
    upperTierWall.position.y = 5.15;
    hall.add(upperTierWall);

    const upperRoof = this.createCurvedPagodaRoof(9.8, 5.9, 1.65, 0.95);
    upperRoof.position.y = 5.65;
    hall.add(upperRoof);

    // Bánh xe Pháp Luân vàng rực trên đỉnh nóc Chánh Điện
    const dharmaWheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.055, 12, 28),
      this.goldMat
    );
    dharmaWheel.position.y = 7.65;
    const dharmaCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 14, 14),
      this.goldMat
    );
    dharmaCore.position.y = 7.65;
    hall.add(dharmaWheel, dharmaCore);

    // === TRẠM TƯƠNG TÁC 1: BÀN MÕ TỤNG KINH TRÊN HIÊN CHÁNH ĐIỆN ===
    this.buildWoodenFishStation(hall);
    // === TRẠM TƯƠNG TÁC 4: ỐNG XĂM TÂM LINH BÊN TRÁI HIÊN CHÁNH ĐIỆN ===
    this.buildFortuneTubeStation(hall);

    // Vùng chặn va chạm tường hậu cung Chánh Điện (cho phép đi lên hiên trước z = -5.8 .. -3.5)
    this.boxColliders.push({
      minX: -5.4,
      maxX: 5.4,
      minZ: -11.5,
      maxZ: -5.55
    });
    // Chặn hai bên bậc tam cấp (để người chơi bước lên từ cầu thang giữa x = -2.1 .. 2.1)
    this.boxColliders.push({ minX: -6.3, maxX: -2.05, minZ: -5.6, maxZ: -4.6 });
    this.boxColliders.push({ minX: 2.05, maxX: 6.3, minZ: -5.6, maxZ: -4.6 });
  }

  buildWoodenFishStation(hallGroup) {
    const moStation = new THREE.Group();
    // Hiên bên phải Chánh Điện (x = 1.85, z = 2.95 tương ứng world z = -5.25)
    moStation.position.set(1.85, 0.65, 2.95);
    hallGroup.add(moStation);

    // Bàn kinh gỗ chạm thấp
    const tableTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.1, 0.72),
      this.woodWarmMat
    );
    tableTop.position.y = 0.46;
    tableTop.castShadow = true;
    moStation.add(tableTop);

    [
      [-0.48, -0.26],
      [0.48, -0.26],
      [-0.48, 0.26],
      [0.48, 0.26]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.45, 0.09),
        this.woodDarkMat
      );
      leg.position.set(lx, 0.225, lz);
      moStation.add(leg);
    });

    // Đệm gấm đỏ thêu vàng kê Mõ
    const cushion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.27, 0.09, 18),
      new THREE.MeshStandardMaterial({ color: 0xa82420, roughness: 0.65 })
    );
    cushion.position.set(0, 0.55, 0);
    moStation.add(cushion);

    // Quả Mõ Gỗ tròn bóng ấm áp
    this.woodenFishMesh = new THREE.Group();
    this.woodenFishMesh.position.set(0, 0.74, 0);

    const moBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 24, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0x8f431e,
        roughness: 0.34,
        clearcoat: 0.45
      })
    );
    moBody.scale.set(1.15, 0.88, 1.02);
    moBody.castShadow = true;

    // Khe rãnh miệng cá chép hóa rồng trên thân Mõ
    const moSlot = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.036, 0.16),
      new THREE.MeshBasicMaterial({ color: 0x240e05 })
    );
    moSlot.position.set(0, -0.02, 0.16);
    this.woodenFishMesh.add(moBody, moSlot);
    moStation.add(this.woodenFishMesh);

    // Chiếu quỳ tụng kinh phía trước bàn Mõ
    const kneelMat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.48, 0.05, 24),
      new THREE.MeshStandardMaterial({ color: 0xd99b38, roughness: 0.75 })
    );
    kneelMat.position.set(0, 0.03, 1.15);
    moStation.add(kneelMat);
  }

  buildFortuneTubeStation(hallGroup) {
    // === HÒM CÔNG ĐỨC CÚNG DƯỜNG SƠN SON THẾP VÀNG (THAY THẾ ỐNG XĂM) ===
    const oStation = new THREE.Group();
    oStation.position.set(-1.85, 0.65, 2.95);
    hallGroup.add(oStation);

    const redLacquerMat = new THREE.MeshStandardMaterial({ color: 0x9b1c1c, roughness: 0.36, metalness: 0.12 });
    const boxBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.78, 0.66), redLacquerMat);
    boxBody.position.y = 0.39;
    boxBody.castShadow = true;

    const boxLid = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 0.74), this.goldMat);
    boxLid.position.y = 0.80;

    // Khe thả tiền công đức & ổ khóa đồng
    const coinSlot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.05), new THREE.MeshBasicMaterial({ color: 0x1a0e08 }));
    coinSlot.position.set(0, 0.845, 0);
    const frontCrest = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.024, 10, 22), this.goldMat);
    frontCrest.position.set(0, 0.44, 0.34);

    // Biển chữ "CÚNG DƯỜNG" nhỏ gắn mặt trước hòm
    const signTex = createPlaqueTexture('CÚNG DƯỜNG');
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.24),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    sign.position.set(0, 0.64, 0.338);

    // Chồng xu vàng trang trí cạnh khe bỏ tiền
    for (let c = 0; c < 4; c++) {
      const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), this.goldMat);
      coin.position.set(0.32, 0.85 + c * 0.022, 0.14);
      oStation.add(coin);
    }

    const offerMat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.48, 0.05, 24),
      new THREE.MeshStandardMaterial({ color: 0xb83227, roughness: 0.72 })
    );
    offerMat.position.set(0, 0.03, 1.15);

    oStation.add(boxBody, boxLid, coinSlot, frontCrest, sign, offerMat);
  }

  buildBellPavilion() {
    const pav = new THREE.Group();
    pav.position.set(8.2, 0, 1.2);
    this.group.add(pav);

    // Nền đá Gác Chuông
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.36, 4.6),
      this.stoneMat
    );
    base.position.y = 0.18;
    base.castShadow = true;
    base.receiveShadow = true;
    pav.add(base);

    // Bậc bước lên Gác Chuông hướng về sân (phía Tây -X)
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.18, 2.2),
      this.stoneMat
    );
    step.position.set(-2.55, 0.09, 0);
    step.receiveShadow = true;
    pav.add(step);

    // 4 cột gỗ Gác Chuông
    const pOff = 1.75;
    [
      [-pOff, -pOff],
      [pOff, -pOff],
      [-pOff, pOff],
      [pOff, pOff]
    ].forEach(([px, pz]) => {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.19, 3.5, 14),
        this.woodDarkMat
      );
      col.position.set(px, 2.1, pz);
      col.castShadow = true;
      pav.add(col);
      this.circleColliders.push({ x: 8.2 + px, z: 1.2 + pz, r: 0.42 });
    });

    // Xà ngang treo chuông
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 3.8),
      this.woodDarkMat
    );
    beam.position.set(0, 3.65, 0);
    pav.add(beam);

    // Mái Gác Chuông cong 4 góc
    const bellRoof = this.createCurvedPagodaRoof(5.6, 5.6, 1.85, 0.95);
    bellRoof.position.y = 3.82;
    pav.add(bellRoof);

    // === ĐẠI HỒNG CHUNG (Quả Chuông Đồng Lớn) ===
    this.bellPivot = new THREE.Group();
    this.bellPivot.position.set(0, 3.55, 0);
    pav.add(this.bellPivot);

    // Quai chuông
    const hanger = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.05, 10, 20),
      this.bronzeMat
    );
    hanger.position.y = -0.22;
    this.bellPivot.add(hanger);

    // Thân chuông đồng LatheGeometry chuẩn dáng Đại Hồng Chung
    const bellProfile = [
      new THREE.Vector2(0.58, -1.68),
      new THREE.Vector2(0.63, -1.62),
      new THREE.Vector2(0.53, -1.35),
      new THREE.Vector2(0.47, -0.85),
      new THREE.Vector2(0.41, -0.42),
      new THREE.Vector2(0.24, -0.26),
      new THREE.Vector2(0.0, -0.24)
    ];
    const bellGeo = new THREE.LatheGeometry(bellProfile, 32);
    const bellMesh = new THREE.Mesh(bellGeo, this.bronzeMat);
    bellMesh.castShadow = true;
    this.bellPivot.add(bellMesh);

    // Gờ nổi vàng đồng trang trí thân chuông
    [-0.65, -1.15, -1.52].forEach((by) => {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(by < -1.4 ? 0.56 : 0.49, 0.022, 10, 32),
        this.goldMat
      );
      band.rotation.x = Math.PI / 2;
      band.position.y = by;
      this.bellPivot.add(band);
    });

    // Chày Kình gỗ treo dây thừng bên trái chuông để thỉnh chuông
    this.bellStrikerPivot = new THREE.Group();
    this.bellStrikerPivot.position.set(-1.12, 3.55, 0);
    pav.add(this.bellStrikerPivot);

    [-0.22, 0.22].forEach((rz) => {
      const rope = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 1.45, 8),
        new THREE.MeshStandardMaterial({ color: 0xc29b61 })
      );
      rope.position.set(0, -0.72, rz);
      rope.rotation.x = rz * 0.25;
      this.bellStrikerPivot.add(rope);
    });

    const strikerLog = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 1.05, 14),
      this.woodWarmMat
    );
    strikerLog.rotation.z = Math.PI / 2;
    strikerLog.position.set(0.12, -1.42, 0);
    strikerLog.castShadow = true;
    this.bellStrikerPivot.add(strikerLog);

    // Chặn ngay dưới lòng quả chuông để không đi xuyên qua thân chuông
    this.circleColliders.push({ x: 8.2, z: 1.2, r: 0.85 });
  }

  buildLotusPondAndPier() {
    const pondCenter = new THREE.Vector3(-8.2, 0, 1.5);
    const pondGroup = new THREE.Group();
    pondGroup.position.copy(pondCenter);
    this.group.add(pondGroup);

    // Lòng hồ sâu màu xanh ngọc trầm
    const pondBed = new THREE.Mesh(
      new THREE.CircleGeometry(3.85, 36),
      new THREE.MeshStandardMaterial({ color: 0x214a44, roughness: 0.9 })
    );
    pondBed.rotation.x = -Math.PI / 2;
    pondBed.position.y = 0.015;
    pondGroup.add(pondBed);

    // Mặt nước Hồ Sen trong trẻo ánh ngọc bích với gợn sóng lấp lánh chuyển động
    this.pondWaterTex = createPondWaterTexture();
    this.waterMesh = new THREE.Mesh(
      new THREE.CircleGeometry(3.75, 40),
      new THREE.MeshPhysicalMaterial({
        map: this.pondWaterTex,
        color: 0x4ca69e,
        roughness: 0.12,
        metalness: 0.1,
        transparent: true,
        opacity: 0.86,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08
      })
    );
    this.waterMesh.rotation.x = -Math.PI / 2;
    this.waterMesh.position.y = 0.055;
    this.waterMesh.receiveShadow = true;
    pondGroup.add(this.waterMesh);

    // Kè đá cuội & rêu xanh bao quanh bờ hồ
    const rockCount = 28;
    for (let i = 0; i < rockCount; i++) {
      const ang = (i / rockCount) * Math.PI * 2;
      // Chừa khoảng sàn gỗ thiền ở hướng Đông (ang ~ 0)
      if (Math.abs(Math.sin(ang)) < 0.28 && Math.cos(ang) > 0.6) continue;
      const rx = Math.cos(ang) * (3.72 + (i % 3) * 0.12);
      const rz = Math.sin(ang) * (3.72 + ((i + 1) % 3) * 0.12);
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.36 + (i % 4) * 0.08, 1),
        i % 2 === 0 ? this.stoneMat : this.stoneDarkMat
      );
      rock.scale.set(1.2, 0.65, 1.05);
      rock.position.set(rx, 0.14, rz);
      rock.rotation.y = ang;
      rock.castShadow = true;
      rock.receiveShadow = true;
      pondGroup.add(rock);
    }

    // Hòn non bộ nhỏ góc Tây Bắc hồ sen
    const bigRock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.95, 1),
      this.stoneDarkMat
    );
    bigRock.scale.set(1.0, 1.35, 0.9);
    bigRock.position.set(-2.3, 0.55, -2.1);
    bigRock.castShadow = true;
    pondGroup.add(bigRock);

    // Lá sen xanh và Hoa Sen hồng/trắng nở rộ trên mặt hồ
    const padCoords = [
      [-1.2, -0.8, 0.55, true, 0xf48fb1],
      [-2.1, 0.9, 0.62, true, 0xffcdd2],
      [-0.4, 1.8, 0.50, true, 0xf06292],
      [0.8, -1.6, 0.58, true, 0xfff9c4],
      [1.4, 1.3, 0.46, false, 0],
      [-1.8, -2.0, 0.48, false, 0],
      [0.2, 0.2, 0.65, true, 0xf48fb1],
      [1.9, -0.5, 0.44, false, 0],
      [-0.9, 2.5, 0.52, true, 0xf8bbd0]
    ];

    this.lotusFlowers = [];
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x3e884f,
      roughness: 0.68,
      side: THREE.DoubleSide
    });

    padCoords.forEach(([lx, lz, radius, hasFlower, petalHex], idx) => {
      const pad = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 20, 0.15, Math.PI * 1.88),
        padMat
      );
      pad.rotation.x = -Math.PI / 2;
      pad.rotation.z = idx * 1.1;
      pad.position.set(lx, 0.072, lz);
      pad.receiveShadow = true;
      pondGroup.add(pad);

      if (hasFlower) {
        const flower = this.createLotusFlowerMesh(petalHex);
        flower.position.set(lx + 0.06, 0.09, lz - 0.04);
        pondGroup.add(flower);
        this.lotusFlowers.push(flower);
      }
    });

    // === TRẠM TƯƠNG TÁC 3: SÀN GỖ & BÀN THƯ PHÁP CHÉP KINH BÊN HỒ SEN (KHÔNG TRÙNG NGỒI THIỀN ĐỈNH NÚI) ===
    const pier = new THREE.Group();
    pier.position.set(3.75, 0, 0); // World (-4.45, 0, 1.5)
    pondGroup.add(pier);

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.14, 2.55),
      this.woodWarmMat
    );
    deck.position.set(0, 0.07, 0);
    deck.receiveShadow = true;
    deck.castShadow = true;
    pier.add(deck);

    // Bàn Thư Pháp thấp đặt hướng ra mặt Hồ Sen thanh tịnh
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.08, 1.38), this.woodDarkMat);
    deskTop.position.set(-0.35, 0.56, 0);
    deskTop.castShadow = true;
    [[-0.62, -0.56], [-0.08, -0.56], [-0.62, 0.56], [-0.08, 0.56]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.08), this.woodDarkMat);
      leg.position.set(lx, 0.35, lz);
      pier.add(leg);
    });

    // Tờ giấy đỏ/vàng thư pháp, nghiên mực, ấn triện đỏ & bút lông
    const scrollPaper = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.015, 0.88),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 })
    );
    scrollPaper.position.set(-0.35, 0.61, 0.06);
    const inkstone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.12, 0.04, 14),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 })
    );
    inkstone.position.set(-0.35, 0.62, -0.52);
    const redSeal = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.12, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.38 })
    );
    redSeal.position.set(-0.16, 0.66, -0.45);
    const brushStick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.018, 0.42, 8),
      this.goldMat
    );
    brushStick.rotation.x = Math.PI / 2;
    brushStick.rotation.z = 0.25;
    brushStick.position.set(-0.22, 0.63, 0.12);

    pier.add(deskTop, scrollPaper, inkstone, redSeal, brushStick);

    // Chặn bước xuống lòng nước sâu Hồ Sen (nhưng chừa sàn gỗ thiền ở phía Đông)
    this.circleColliders.push({ x: -8.55, z: 1.5, r: 3.45 });

    // === HOA ĐĂNG THẢ HỒ SEN TỰ THẮP SÁNG VÀO BAN ĐÊM ===
    const candleSpots = [
      [-1.5, -1.7],
      [0.4, -2.2],
      [-2.5, 0.1],
      [-0.7, 1.1],
      [1.2, 0.6],
      [-1.9, 2.2],
      [0.6, 2.4]
    ];
    candleSpots.forEach(([cx, cz], idx) => {
      const candle = new THREE.Group();
      candle.position.set(cx, 0.08, cz);

      const cup = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.11, 8, 1, true),
        new THREE.MeshStandardMaterial({
          color: idx % 2 === 0 ? 0xffb3c6 : 0xffe08a,
          emissive: 0xff9f1c,
          emissiveIntensity: 0.1,
          side: THREE.DoubleSide
        })
      );
      cup.rotation.x = Math.PI;
      cup.position.y = 0.055;

      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffe885, transparent: true, opacity: 0.0 })
      );
      flame.scale.set(0.7, 1.45, 0.7);
      flame.position.y = 0.12;

      const glowSprite = new THREE.Mesh(
        new THREE.CircleGeometry(0.32, 16),
        new THREE.MeshBasicMaterial({
          color: 0xffb703,
          transparent: true,
          opacity: 0.0,
          depthWrite: false
        })
      );
      glowSprite.rotation.x = -Math.PI / 2;
      glowSprite.position.y = 0.015;

      candle.add(cup, flame, glowSprite);
      pondGroup.add(candle);
      this.lotusCandles.push({
        group: candle,
        cupMat: cup.material,
        flameMat: flame.material,
        glowMat: glowSprite.material,
        baseX: cx,
        baseZ: cz,
        phase: idx * 1.15
      });
    });

    this.pondGroup = pondGroup;
    this.pondNightLight = new THREE.PointLight(0xffb547, 0.0, 12);
    this.pondNightLight.position.set(-0.4, 1.2, 0.2);
    pondGroup.add(this.pondNightLight);

    // Biển đá nhỏ & hũ thức ăn cá Koi bên bờ Đông Nam Hồ Sen
    const feedStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.48, 12),
      this.woodWarmMat
    );
    feedStand.position.set(3.2, 0.24, 3.05);
    const feedBowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.16, 0.12, 14),
      new THREE.MeshStandardMaterial({ color: 0xe3b144, roughness: 0.45 })
    );
    feedBowl.position.set(3.2, 0.52, 3.05);
    pondGroup.add(feedStand, feedBowl);
  }

  // === KHU VỰC MỞ RỘNG 1: TRÀ THẤT TỊNH TÂM (PHA TRÀ ĐẠO) ===
  buildTeaPavilion() {
    const tea = new THREE.Group();
    tea.position.set(9.4, 0, 9.2);
    this.group.add(tea);

    // Sàn gỗ ấm áp
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.26, 3.8),
      this.woodWarmMat
    );
    deck.position.y = 0.13;
    deck.castShadow = true;
    deck.receiveShadow = true;
    tea.add(deck);

    // 4 cột gỗ Trà Thất
    [
      [-1.7, -1.5],
      [1.7, -1.5],
      [-1.7, 1.5],
      [1.7, 1.5]
    ].forEach(([px, pz]) => {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.14, 2.75, 12),
        this.woodDarkMat
      );
      col.position.set(px, 1.62, pz);
      col.castShadow = true;
      tea.add(col);
    });

    // Mái ngói cong duyên dáng
    const roof = this.createCurvedPagodaRoof(4.9, 4.4, 1.35, 0.78);
    roof.position.y = 2.98;
    tea.add(roof);

    // Biển gỗ "TRÀ THẤT"
    const teaSignTex = createPlaqueTexture('TRÀ THẤT');
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.46, 0.08),
      new THREE.MeshStandardMaterial({ map: teaSignTex, roughness: 0.4 })
    );
    sign.position.set(-2.05, 2.65, 0);
    sign.rotation.y = -Math.PI / 2;
    tea.add(sign);

    // Bàn trà thấp, Ấm trà đất nung & 3 chén trà sen
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.1, 1.05),
      this.woodDarkMat
    );
    table.position.set(0.15, 0.65, 0);
    table.castShadow = true;
    tea.add(table);

    const potMat = new THREE.MeshStandardMaterial({ color: 0x8f3a24, roughness: 0.38 });
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 14), potMat);
    teapot.scale.set(1.1, 0.85, 1.1);
    teapot.position.set(0.05, 0.82, -0.05);
    tea.add(teapot);

    [-0.36, 0.45, 0.25].forEach((cx, idx) => {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.05, 0.08, 12),
        new THREE.MeshStandardMaterial({ color: 0xd9e8dc, roughness: 0.3 })
      );
      cup.position.set(cx, 0.74, idx === 2 ? 0.26 : -0.18);
      tea.add(cup);
    });

    // Bếp lò than hồng canh lửa pha trà
    const stove = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.34, 14),
      this.stoneDarkMat
    );
    stove.position.set(-0.78, 0.43, 0.58);
    const ember = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.17, 0.05, 12),
      new THREE.MeshBasicMaterial({ color: 0xff5a1f })
    );
    ember.position.set(-0.78, 0.61, 0.58);
    const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), this.bronzeMat);
    kettle.position.set(-0.78, 0.75, 0.58);
    this.teaStoveLight = new THREE.PointLight(0xff7733, 1.1, 6.5);
    this.teaStoveLight.position.set(-0.78, 0.95, 0.58);
    tea.add(stove, ember, kettle, this.teaStoveLight);

    // Khói hơi nước ấm bốc lên từ ấm trà
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false })
      );
      puff.position.set(-0.78, 0.92 + i * 0.14, 0.58);
      tea.add(puff);
      this.teaSteamPuffs.push({ mesh: puff, offset: i * 0.45 });
    }

    // Chặn va chạm lòng Trà Thất (người chơi đứng ở bậc phía Tây x = 7.1, z = 9.2)
    this.boxColliders.push({ minX: 7.45, maxX: 11.6, minZ: 7.2, maxZ: 11.2 });
  }

  // === KHU VỰC MỞ RỘNG 2: CÂY BỒ ĐỀ LINH THIÊNG (TƯỚI NƯỚC NẢY LÁ VÀNG +MPS) ===
  buildSacredBodhiZone() {
    const zone = new THREE.Group();
    zone.position.set(-9.2, 0, 9.2);
    this.group.add(zone);

    // Đài đá bát giác quanh gốc Cây Bồ Đề
    const altar = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.95, 0.34, 8),
      this.stoneMat
    );
    altar.position.y = 0.17;
    altar.receiveShadow = true;
    altar.castShadow = true;
    zone.add(altar);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.45, 0.06, 8),
      this.woodDarkMat
    );
    soil.position.y = 0.34;
    zone.add(soil);

    // Chậu nước tịnh & gáo gỗ tưới cây
    const basin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.3, 0.42, 14),
      this.stoneDarkMat
    );
    basin.position.set(1.65, 0.21, -0.55);
    const basinWater = new THREE.Mesh(
      new THREE.CircleGeometry(0.32, 14),
      new THREE.MeshBasicMaterial({ color: 0x5cc4c0 })
    );
    basinWater.rotation.x = -Math.PI / 2;
    basinWater.position.set(1.65, 0.43, -0.55);
    zone.add(basin, basinWater);

    // Thân Cây Bồ Đề cổ thụ lớn dần theo cấp
    this.sacredBodhiTreeGroup = new THREE.Group();
    this.sacredBodhiTreeGroup.position.y = 0.32;
    zone.add(this.sacredBodhiTreeGroup);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.56, 3.3, 14),
      this.woodWarmMat
    );
    trunk.position.y = 1.65;
    trunk.castShadow = true;
    this.sacredBodhiTreeGroup.add(trunk);

    const canopy = new THREE.Group();
    canopy.position.y = 3.45;
    const baseLeafColors = [0x4c9544, 0x62ab48, 0x7eb84c, 0x589f46];
    const puffCoords = [
      [0, 0.55, 0, 1.55],
      [-1.25, 0.12, 0.35, 1.15],
      [1.25, 0.15, -0.3, 1.18],
      [0.25, 0.22, 1.2, 1.1],
      [-0.35, 0.18, -1.15, 1.12]
    ];
    puffCoords.forEach(([px, py, pz, pr], idx) => {
      const p = new THREE.Mesh(
        new THREE.IcosahedronGeometry(pr, 2),
        new THREE.MeshStandardMaterial({ color: baseLeafColors[idx % baseLeafColors.length], roughness: 0.75 })
      );
      p.scale.set(1.1, 0.82, 1.08);
      p.position.set(px, py, pz);
      p.castShadow = true;
      canopy.add(p);
    });

    // 20 chùm Lá Bồ Đề Vàng nở dần theo cấp tưới nước (bodhiLevel 1..20)
    const goldLeafMat = new THREE.MeshStandardMaterial({
      color: 0xffcf40,
      emissive: 0xd98a00,
      emissiveIntensity: 0.38,
      roughness: 0.32,
      metalness: 0.45
    });
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2 * 2.3;
      const rad = 0.85 + (i % 4) * 0.38;
      const gy = -0.35 + (i % 5) * 0.36;
      const cluster = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), goldLeafMat);
      cluster.position.set(Math.cos(ang) * rad, gy, Math.sin(ang) * rad);
      cluster.visible = false;
      canopy.add(cluster);
      this.goldenBodhiNodes.push(cluster);
    }

    this.sacredBodhiTreeGroup.add(canopy);
    this.sacredBodhiTreeGroup.userData.canopy = canopy;
    this.swayingTrees.push(this.sacredBodhiTreeGroup);

    this.circleColliders.push({ x: -9.2, z: 9.2, r: 1.95 });
  }

  updateBodhiVisual(level) {
    this.goldenBodhiNodes.forEach((node, idx) => {
      node.visible = idx < level;
    });
    if (this.sacredBodhiTreeGroup) {
      const scale = 1.0 + Math.min(20, level) * 0.015;
      this.sacredBodhiTreeGroup.scale.setScalar(scale);
    }
  }

  triggerBodhiWatering(level) {
    this.updateBodhiVisual(level);
    for (let i = 0; i < 20; i++) {
      const drop = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 8, 8),
        new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? 0xffe066 : 0x70e4ef,
          transparent: true,
          opacity: 0.95
        })
      );
      drop.position.set(-8.2, 0.9, 8.8);
      const ang = Math.random() * Math.PI * 2;
      this.group.add(drop);
      this.bodhiSplashParticles.push({
        mesh: drop,
        vx: -0.9 + Math.cos(ang) * 1.1,
        vy: 2.2 + Math.random() * 1.8,
        vz: 0.4 + Math.sin(ang) * 1.1,
        age: 0,
        life: 0.85
      });
    }
  }

  // Cho cá Koi ăn & thả Hoa Đăng (kèm lời nguyện bay trên mặt hồ ban đêm)
  tossKoiFoodAndLantern(isNight, koiGrowthLevel, wishText = '') {
    const dropX = -0.35 + (Math.random() - 0.5) * 1.6;
    const dropZ = 1.1 + (Math.random() - 0.5) * 1.4;
    this.koiFoodTarget = new THREE.Vector3(dropX, 0.04, dropZ);
    this.koiFoodTimer = 4.5;

    // Thả 5 hạt thức ăn vàng nổi trên mặt hồ
    for (let i = 0; i < 5; i++) {
      const pellet = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffd166 })
      );
      pellet.position.set(
        dropX + (Math.random() - 0.5) * 0.45,
        0.08,
        dropZ + (Math.random() - 0.5) * 0.45
      );
      this.pondGroup.add(pellet);
      this.koiFoodPellets.push({ mesh: pellet, age: 0, life: 4.0 });
    }

    // Gợn sóng nước lan tỏa
    const ripple = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 0.24, 28),
      new THREE.MeshBasicMaterial({
        color: 0xdff8f5,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide
      })
    );
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.set(dropX, 0.085, dropZ);
    this.pondGroup.add(ripple);
    this.waterRipples.push({ mesh: ripple, age: 0 });

    this.updateKoiSize(koiGrowthLevel);

    // Ban đêm (hoặc khi người chơi nhập lời nguyện): thả đèn Hoa Đăng phát sáng trôi nhẹ trên Hồ Sen!
    if ((isNight || wishText) && this.lotusCandles.length < 20) {
      const candle = new THREE.Group();
      const cx = 1.2 + (Math.random() - 0.5) * 0.8;
      const cz = 1.5 + (Math.random() - 0.5) * 0.8;
      candle.position.set(cx, 0.08, cz);

      const cupMat = new THREE.MeshStandardMaterial({
        color: 0xffc6d9,
        emissive: 0xff9f1c,
        emissiveIntensity: 1.5,
        side: THREE.DoubleSide
      });
      const cup = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.12, 8, 1, true), cupMat);
      cup.rotation.x = Math.PI;
      cup.position.y = 0.06;

      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffe885, transparent: true, opacity: 1 });
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), flameMat);
      flame.scale.set(0.7, 1.5, 0.7);
      flame.position.y = 0.13;

      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xffb703,
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      });
      const glow = new THREE.Mesh(new THREE.CircleGeometry(0.35, 16), glowMat);
      glow.rotation.x = -Math.PI / 2;
      glow.position.y = 0.015;

      candle.add(cup, flame, glow);

      if (wishText && wishText.trim()) {
        const wishTex = createWishTagTexture(wishText);
        const wishSprite = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: wishTex, transparent: true, depthWrite: false })
        );
        wishSprite.scale.set(1.65, 0.42, 1);
        wishSprite.position.set(0, 0.58, 0);
        candle.add(wishSprite);
      }

      this.pondGroup.add(candle);
      this.lotusCandles.push({
        group: candle,
        cupMat,
        flameMat,
        glowMat,
        baseX: cx - 0.8,
        baseZ: cz - 0.8,
        phase: Math.random() * Math.PI * 2,
        alwaysLit: Boolean(wishText)
      });
    }
  }

  updateKoiSize(growthLevel) {
    const scale = 0.92 + Math.min(12, growthLevel) * 0.095;
    this.koiFishList.forEach((k) => {
      k.mesh.scale.setScalar(scale);
    });
  }

  createLotusFlowerMesh(petalColorHex) {
    const lotus = new THREE.Group();
    const petalMat = new THREE.MeshStandardMaterial({
      color: petalColorHex,
      roughness: 0.45
    });

    const layers = [
      { count: 8, tilt: 0.92, scale: 1.0, y: 0.03 },
      { count: 6, tilt: 0.52, scale: 0.82, y: 0.07 }
    ];

    layers.forEach((layer, lIdx) => {
      for (let i = 0; i < layer.count; i++) {
        const a = (i / layer.count) * Math.PI * 2 + lIdx * 0.4;
        const petalGeo = new THREE.ConeGeometry(0.085 * layer.scale, 0.24 * layer.scale, 8);
        petalGeo.scale(0.85, 1, 0.35);
        const petal = new THREE.Mesh(petalGeo, petalMat);
        petal.position.set(Math.cos(a) * 0.09, layer.y, Math.sin(a) * 0.09);
        petal.rotation.y = -a + Math.PI / 2;
        petal.rotation.x = layer.tilt;
        lotus.add(petal);
      }
    });

    // Nhụy gương sen vàng ở giữa
    const pod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.04, 0.08, 12),
      new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.5 })
    );
    pod.position.y = 0.09;
    lotus.add(pod);
    return lotus;
  }

  // === KHU VỰC SINH VIÊN KINH TẾ 1: THƯ VIỆN KINH TẾ (THI QUIZ KINH TẾ) — SÂN TÂY (-16.5, 10.0) ===
  buildEconLibraryPavilion() {
    const lib = new THREE.Group();
    lib.position.set(-16.5, 0, 10.0);
    this.group.add(lib);

    // Lối phiến đá nhỏ dẫn vào bậc thềm phía Đông Thư Viện
    for (let i = 0; i < 3; i++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.028, 1.35), this.stoneMat);
      slab.position.set(2.85 + i * 0.95, 0.014, 0);
      slab.receiveShadow = true;
      lib.add(slab);
    }

    // Nền sàn đá & gỗ lim cổ kính
    const baseStone = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.22, 4.6), this.stoneMat);
    baseStone.position.y = 0.11;
    baseStone.castShadow = true;
    baseStone.receiveShadow = true;
    lib.add(baseStone);

    const woodFloor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 4.3), this.woodWarmMat);
    woodFloor.position.y = 0.25;
    woodFloor.receiveShadow = true;
    lib.add(woodFloor);

    // Bậc đá phía Đông (+X) hướng về sân chùa
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 1.85), this.stoneDarkMat);
    step.position.set(2.45, 0.07, 0);
    step.receiveShadow = true;
    lib.add(step);

    // 4 Cột trụ gỗ lim khắc hoa văn
    [
      [-1.82, -1.85],
      [1.82, -1.85],
      [-1.82, 1.85],
      [1.82, 1.85]
    ].forEach(([px, pz]) => {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.17, 2.85, 12),
        this.woodDarkMat
      );
      col.position.set(px, 1.68, pz);
      col.castShadow = true;
      lib.add(col);
    });

    // Mái chùa cong 4 góc truyền thống + đỉnh hồ lô vàng
    const roof = this.createCurvedPagodaRoof(5.3, 5.4, 1.52, 0.85);
    roof.position.y = 3.08;
    lib.add(roof);

    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), this.goldMat);
    finial.position.y = 4.72;
    lib.add(finial);

    // Hoành phi "THƯ VIỆN KINH TẾ" treo trang trọng mặt Đông (+X)
    const plaqueTex = createPlaqueTexture('THƯ VIỆN KINH TẾ');
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.56, 0.09),
      new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.36 })
    );
    plaque.position.set(2.12, 2.78, 0);
    plaque.rotation.y = Math.PI / 2;
    lib.add(plaque);

    // 3 Kệ sách gỗ cao xếp hình chữ U bên trong Thư Viện
    const shelfSpecs = [
      { x: -1.42, z: 0, rotY: Math.PI / 2, w: 2.85 },
      { x: -0.25, z: -1.52, rotY: 0, w: 2.15 },
      { x: -0.25, z: 1.52, rotY: 0, w: 2.15 }
    ];
    const bookSlotTransforms = [];
    shelfSpecs.forEach((sp) => {
      const shelfGroup = new THREE.Group();
      shelfGroup.position.set(sp.x, 0.29, sp.z);
      shelfGroup.rotation.y = sp.rotY;

      const backBoard = new THREE.Mesh(
        new THREE.BoxGeometry(sp.w, 1.92, 0.07),
        this.woodDarkMat
      );
      backBoard.position.set(0, 0.96, -0.16);
      backBoard.castShadow = true;
      shelfGroup.add(backBoard);

      [-sp.w * 0.48, sp.w * 0.48].forEach((sx) => {
        const sidePost = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 1.96, 0.38),
          this.woodDarkMat
        );
        sidePost.position.set(sx, 0.98, 0);
        shelfGroup.add(sidePost);
      });

      [0.06, 0.56, 1.06, 1.56, 1.94].forEach((sy, rIdx) => {
        const plank = new THREE.Mesh(
          new THREE.BoxGeometry(sp.w, 0.055, 0.36),
          this.woodWarmMat
        );
        plank.position.set(0, sy, 0);
        shelfGroup.add(plank);

        // Ghi nhận vị trí sách trên 4 tầng kệ (dùng chung 1 InstancedMesh để giữ 60fps!)
        if (rIdx < 4) {
          const countOnRow = Math.floor((sp.w - 0.32) / 0.16);
          for (let b = 0; b < countOnRow; b++) {
            if ((b + rIdx) % 7 === 5) continue; // Chừa khoảng trống tự nhiên
            const localX = -sp.w * 0.42 + b * 0.16 + 0.06;
            const localY = sy + 0.19;
            bookSlotTransforms.push({
              x: sp.x + (sp.rotY !== 0 ? 0 : localX),
              y: 0.29 + localY,
              z: sp.z + (sp.rotY !== 0 ? -localX : 0),
              rotY: sp.rotY,
              tilt: ((b + rIdx) % 5 === 0) ? 0.12 : 0,
              hScale: 0.84 + ((b * 3 + rIdx) % 4) * 0.1
            });
          }
        }
      });

      lib.add(shelfGroup);
    });

    // InstancedMesh 1 draw-call cho toàn bộ sách Kinh Tế Học đa sắc màu
    const bookGeo = new THREE.BoxGeometry(0.11, 0.32, 0.24);
    const bookMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.52 });
    const bookInst = new THREE.InstancedMesh(bookGeo, bookMat, bookSlotTransforms.length);
    const bookColors = [0xdc2626, 0x2563eb, 0x16a34a, 0xd97706, 0x7c3aed, 0x0d9488, 0xe11d48, 0xf59e0b];
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    bookSlotTransforms.forEach((bt, idx) => {
      dummy.position.set(bt.x, bt.y, bt.z);
      dummy.rotation.set(0, bt.rotY, bt.tilt);
      dummy.scale.set(1, bt.hScale, 1);
      dummy.updateMatrix();
      bookInst.setMatrixAt(idx, dummy.matrix);
      tmpCol.setHex(bookColors[idx % bookColors.length]);
      bookInst.setColorAt(idx, tmpCol);
    });
    bookInst.instanceMatrix.needsUpdate = true;
    if (bookInst.instanceColor) bookInst.instanceColor.needsUpdate = true;
    lib.add(bookInst);

    // Bàn đọc sách trung tâm + chồng giáo trình Kinh Tế Lượng
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 1.75), this.woodDarkMat);
    desk.position.set(0.42, 0.82, 0);
    desk.castShadow = true;
    lib.add(desk);

    [
      [-0.04, -0.74],
      [0.88, -0.74],
      [-0.04, 0.74],
      [0.88, 0.74]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.52, 0.09), this.woodDarkMat);
      leg.position.set(lx, 0.55, lz);
      lib.add(leg);
    });

    // Chồng sách mở trên bàn
    const openBook = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.045, 0.58),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 })
    );
    openBook.position.set(0.52, 0.89, -0.36);
    lib.add(openBook);

    // Cuộn Bí Kíp Kinh Tế Lượng (OLS) Vàng Lơ Lửng Phát Sáng trên bàn đọc
    this.econLibraryScrollGroup = new THREE.Group();
    this.econLibraryScrollGroup.position.set(0.45, 1.52, 0.05);
    this.econLibraryScrollGroup.rotation.y = Math.PI / 2;

    const scrollTex = createEconFormulaScrollTexture();
    const scrollSheet = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.96),
      new THREE.MeshStandardMaterial({
        map: scrollTex,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.28,
        roughness: 0.32,
        side: THREE.DoubleSide
      })
    );
    scrollSheet.rotation.x = -0.22;
    this.econLibraryScrollGroup.add(scrollSheet);

    [-0.49, 0.49].forEach((ry) => {
      const roller = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.82, 12),
        this.goldMat
      );
      roller.rotation.z = Math.PI / 2;
      roller.position.set(0, ry * Math.cos(0.22), ry * Math.sin(0.22));
      this.econLibraryScrollGroup.add(roller);
    });

    const scrollHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.022, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.8 })
    );
    this.econLibraryScrollGroup.add(scrollHalo);
    lib.add(this.econLibraryScrollGroup);

    // Đèn lồng lụa vàng ấm áp treo hiên Thư Viện
    const lanternGlobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xffcf66 })
    );
    lanternGlobe.scale.set(0.92, 1.2, 0.92);
    lanternGlobe.position.set(1.35, 2.55, 0);
    const libLight = new THREE.PointLight(0xffb74d, 1.25, 8.5);
    libLight.position.set(0.85, 2.25, 0);
    lib.add(lanternGlobe, libLight);

    // Vòng tương tác vàng dịu dưới bậc thềm Đông
    const libRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.88, 28),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide
      })
    );
    libRing.rotation.x = -Math.PI / 2;
    libRing.position.set(2.65, 0.035, 0);
    lib.add(libRing);
    this.portalRings.push(libRing);

    // Collider chặn lòng Thư Viện (người chơi đứng ở bậc Đông x = -13.8, z = 10.0)
    this.boxColliders.push({ minX: -18.85, maxX: -14.22, minZ: 7.65, maxZ: 12.35 });
  }

  // === KHU VỰC 2: VƯỜN THẢO DƯỢC TỰ TRỒNG — SÂN TÂY (-16.5, 2.5) ===
  buildHerbGardenZone() {
    const garden = new THREE.Group();
    garden.position.set(-16.5, 0, 2.5);
    this.group.add(garden);

    // Lối đá dẫn từ sân Tây vào Vườn Thảo Dược
    for (let i = 0; i < 3; i++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.028, 1.3), this.stoneMat);
      slab.position.set(2.8 + i * 0.92, 0.014, 0);
      slab.receiveShadow = true;
      garden.add(slab);
    }

    // Nền sân vườn lát đá thấp viền gỗ ấm
    const gardenBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 4.4), this.stoneMat);
    gardenBase.position.y = 0.06;
    gardenBase.receiveShadow = true;
    garden.add(gardenBase);

    // Hàng rào gỗ thấp 3 mặt (Bắc, Nam, Tây) mở mặt Đông (+X) cho người chơi nhìn rõ 4 luống
    const fenceRails = [
      { x: -2.14, z: 0, w: 0.1, d: 4.35 },
      { x: 0, z: -2.14, w: 4.35, d: 0.1 },
      { x: 0, z: 2.14, w: 4.35, d: 0.1 }
    ];
    fenceRails.forEach((fr) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(fr.w, 0.36, fr.d), this.woodWarmMat);
      rail.position.set(fr.x, 0.3, fr.z);
      rail.castShadow = true;
      garden.add(rail);
    });

    // Cổng giàn gỗ mộc phía Đông + Hoành phi "VƯỜN THẢO DƯỢC"
    [-1.45, 1.45].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.55, 10), this.woodDarkMat);
      post.position.set(2.08, 1.32, pz);
      post.castShadow = true;
      garden.add(post);
    });
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 3.45), this.woodDarkMat);
    topBeam.position.set(2.08, 2.6, 0);
    topBeam.castShadow = true;
    garden.add(topBeam);

    const miniRoof = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 3.65), this.roofTileMat);
    miniRoof.position.set(2.08, 2.75, 0);
    miniRoof.castShadow = true;
    garden.add(miniRoof);

    const gardenPlaqueTex = createPlaqueTexture('VƯỜN THẢO DƯỢC');
    const gardenPlaque = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.5, 0.08),
      new THREE.MeshStandardMaterial({ map: gardenPlaqueTex, roughness: 0.36 })
    );
    gardenPlaque.position.set(2.22, 2.38, 0);
    gardenPlaque.rotation.y = Math.PI / 2;
    garden.add(gardenPlaque);

    // Đèn lồng xanh ngọc ấm treo cổng vườn
    const gardenLantern = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0x86efac })
    );
    gardenLantern.scale.set(0.92, 1.15, 0.92);
    gardenLantern.position.set(1.85, 2.1, 0);
    const gardenLight = new THREE.PointLight(0x86efac, 1.05, 8.0);
    gardenLight.position.set(0.4, 2.0, 0);
    garden.add(gardenLantern, gardenLight);

    // Thùng gỗ tưới nước nhỏ góc Đông Nam
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.3, 10), this.woodWarmMat);
    bucket.position.set(1.72, 0.27, 1.75);
    bucket.castShadow = true;
    garden.add(bucket);

    // 4 Luống Thảo Dược (Raised Wooden Planter Beds) xếp 2x2
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x4b3121, roughness: 0.94 });
    const sproutStemMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.62 });
    const sproutLeafMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.55 });
    const bushLeafMat = new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      emissive: 0x14532d,
      emissiveIntensity: 0.22,
      roughness: 0.48
    });
    const bloomGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.72,
      roughness: 0.25
    });
    const bloomAccentMats = [
      bloomGoldMat,
      new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xdb2777, emissiveIntensity: 0.55, roughness: 0.28 }),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.28 }),
      bloomGoldMat
    ];

    const slotCoords = [
      [-0.96, -0.96],
      [0.86, -0.96],
      [-0.96, 0.96],
      [0.86, 0.96]
    ];

    this.herbPlotMeshes = [];
    slotCoords.forEach(([bx, bz], idx) => {
      const bedGroup = new THREE.Group();
      bedGroup.position.set(bx, 0.12, bz);
      garden.add(bedGroup);

      // Khung gỗ luống nâng cao
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.36, 1.52), this.woodDarkMat);
      frame.position.y = 0.18;
      frame.castShadow = true;
      frame.receiveShadow = true;
      bedGroup.add(frame);

      const rim = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 1.6), this.woodWarmMat);
      rim.position.y = 0.37;
      bedGroup.add(rim);

      // Luống đất màu mỡ bên trong
      const soilMesh = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 1.36), soilMat);
      soilMesh.position.y = 0.35;
      soilMesh.receiveShadow = true;
      bedGroup.add(soilMesh);

      // Giai đoạn 1: Mầm non đang nảy (Sprout)
      const sproutGroup = new THREE.Group();
      sproutGroup.position.y = 0.41;
      sproutGroup.visible = false;
      [
        [-0.32, -0.24],
        [0.28, -0.18],
        [-0.04, 0.3]
      ].forEach(([sx, sz]) => {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.24, 6), sproutStemMat);
        stem.position.set(sx, 0.12, sz);
        const leafL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), sproutLeafMat);
        leafL.scale.set(1.4, 0.45, 0.85);
        leafL.position.set(sx - 0.08, 0.22, sz);
        leafL.rotation.z = 0.45;
        const leafR = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), sproutLeafMat);
        leafR.scale.set(1.4, 0.45, 0.85);
        leafR.position.set(sx + 0.08, 0.22, sz);
        leafR.rotation.z = -0.45;
        sproutGroup.add(stem, leafL, leafR);
      });
      bedGroup.add(sproutGroup);

      // Giai đoạn 2: Thảo dược trưởng thành nở hoa vàng phát sáng (Ready)
      const bloomGroup = new THREE.Group();
      bloomGroup.position.y = 0.41;
      bloomGroup.visible = false;
      const blossoms = [];
      [
        [-0.34, -0.28, 0.22],
        [0.32, -0.24, 0.2],
        [-0.28, 0.3, 0.21],
        [0.3, 0.28, 0.22],
        [0, 0, 0.27]
      ].forEach(([fx, fz, r], fIdx) => {
        const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), bushLeafMat);
        foliage.position.set(fx, r * 0.85, fz);
        foliage.scale.set(1.15, 0.9, 1.15);
        foliage.castShadow = true;
        bloomGroup.add(foliage);

        const flower = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.11, 0),
          fIdx === 4 ? bloomGoldMat : bloomAccentMats[idx % bloomAccentMats.length]
        );
        const baseFlowerY = r * 1.68 + 0.05;
        flower.position.set(fx, baseFlowerY, fz);
        flower.userData.baseY = baseFlowerY;
        bloomGroup.add(flower);
        blossoms.push(flower);
      });
      bedGroup.add(bloomGroup);

      // Vòng hào quang vàng dịu báo hiệu sẵn sàng thu hoạch
      const readyHalo = new THREE.Mesh(
        new THREE.RingGeometry(0.56, 0.72, 24),
        new THREE.MeshBasicMaterial({
          color: 0xfde047,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide
        })
      );
      readyHalo.rotation.x = -Math.PI / 2;
      readyHalo.position.y = 0.43;
      readyHalo.visible = false;
      bedGroup.add(readyHalo);

      this.herbPlotMeshes.push({
        bedGroup,
        soilMesh,
        sproutGroup,
        bloomGroup,
        readyHalo,
        blossoms,
        phase: idx * 1.15,
        state: 'empty'
      });
    });

    // Vòng tương tác xanh ngọc dưới lối vào Đông (world x = -13.8, z = 2.5)
    const gardenRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.88, 28),
      new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide
      })
    );
    gardenRing.rotation.x = -Math.PI / 2;
    gardenRing.position.set(2.7, 0.035, 0);
    garden.add(gardenRing);
    this.portalRings.push(gardenRing);

    // Chặn va chạm Vườn Thảo Dược (người chơi đứng ở x = -13.8, z = 2.5)
    this.boxColliders.push({ minX: -18.75, maxX: -14.25, minZ: 0.25, maxZ: 4.75 });
  }

  // Cập nhật trạng thái 3D của 4 luống Vườn Thảo Dược (empty / growing / ready)
  updateHerbGardenVisual(plotsArray) {
    if (!Array.isArray(this.herbPlotMeshes) || !Array.isArray(plotsArray)) return;
    const now = Date.now();
    for (let i = 0; i < this.herbPlotMeshes.length; i++) {
      const entry = this.herbPlotMeshes[i];
      const plot = plotsArray[i];
      if (!entry) continue;

      let stage = 'empty';
      let progress = 0;
      if (plot) {
        if (plot.state === 'ready' || plot.state === 'growing' || plot.state === 'empty') {
          stage = plot.state;
          progress = stage === 'ready' ? 1 : stage === 'growing' ? 0.5 : 0;
        } else if (plot.seedId) {
          const growMs = Math.max(1000, (plot.growSec || 30) * 1000);
          const elapsed = Math.max(0, now - (plot.plantedAt || 0));
          progress = Math.min(1, elapsed / growMs);
          stage = progress >= 1 ? 'ready' : 'growing';
        }
      }

      entry.state = stage;
      entry.sproutGroup.visible = stage === 'growing';
      entry.bloomGroup.visible = stage === 'ready';
      if (entry.readyHalo) {
        entry.readyHalo.visible = stage === 'ready';
      }
      if (stage === 'growing') {
        const s = 0.55 + progress * 0.55;
        entry.sproutGroup.scale.setScalar(s);
      }
    }
  }

  // === KHU VỰC SINH VIÊN KINH TẾ 4: SÀN CHỨNG KHOÁN TÂM LINH — SÂN ĐÔNG (16.5, 11.5) ===
  buildZenExchangePavilion() {
    const ex = new THREE.Group();
    ex.position.set(16.5, 0, 11.5);
    this.group.add(ex);

    // Phiến đá dẫn lối từ sân Đông vào Sàn Tâm Linh
    for (let i = 0; i < 3; i++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.028, 1.4), this.stoneMat);
      slab.position.set(-2.9 - i * 0.95, 0.014, 0);
      slab.receiveShadow = true;
      ex.add(slab);
    }

    const crimsonLacquer = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      roughness: 0.36,
      metalness: 0.15
    });

    // Bệ đá hoa cương viền vàng sang trọng
    const platform = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.28, 4.6), this.stoneDarkMat);
    platform.position.y = 0.14;
    platform.castShadow = true;
    platform.receiveShadow = true;
    ex.add(platform);

    const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(4.68, 0.06, 4.68), this.goldMat);
    goldTrim.position.y = 0.27;
    ex.add(goldTrim);

    const step = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.15, 1.95), this.stoneMat);
    step.position.set(-2.52, 0.075, 0);
    step.receiveShadow = true;
    ex.add(step);

    // 4 Cột sơn son thếp vàng
    [
      [-1.88, -1.88],
      [1.88, -1.88],
      [-1.88, 1.88],
      [1.88, 1.88]
    ].forEach(([px, pz]) => {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.18, 2.95, 12),
        crimsonLacquer
      );
      col.position.set(px, 1.75, pz);
      col.castShadow = true;
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.16, 10), this.goldMat);
      foot.position.set(px, 0.36, pz);
      ex.add(col, foot);
    });

    // Mái lầu cong uy nghi
    const roof = this.createCurvedPagodaRoof(5.45, 5.45, 1.58, 0.9);
    roof.position.y = 3.18;
    ex.add(roof);

    // Biển "SÀN TÂM LINH" hướng Tây (-X)
    const signTex = createPlaqueTexture('SÀN TÂM LINH');
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 0.56, 0.09),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
    );
    sign.position.set(-2.18, 2.86, 0);
    sign.rotation.y = -Math.PI / 2;
    ex.add(sign);

    // === BẢNG ĐỒ THỊ NẾN NHẬT 3D HOLOGRAM & KHUNG GỖ CHẠM VÀNG ===
    const boardGroup = new THREE.Group();
    boardGroup.position.set(0.68, 1.72, 0);
    ex.add(boardGroup);

    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.08, 3.35), this.woodDarkMat);
    boardFrame.castShadow = true;
    const boardGoldBorder = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.16, 3.43), this.goldMat);
    boardGoldBorder.position.x = 0.02;

    const holoScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(3.12, 1.86),
      new THREE.MeshStandardMaterial({
        color: 0x07261f,
        emissive: 0x0d3b2e,
        emissiveIntensity: 0.65,
        roughness: 0.22
      })
    );
    holoScreen.rotation.y = -Math.PI / 2;
    holoScreen.position.x = -0.1;
    boardGroup.add(boardGoldBorder, boardFrame, holoScreen);

    // Lưới ngang mạ vàng mảnh trên màn hình nến
    [-0.55, -0.18, 0.18, 0.55].forEach((gy) => {
      const gridLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.015, 0.014, 2.96),
        new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.35 })
      );
      gridLine.position.set(-0.11, gy, 0);
      boardGroup.add(gridLine);
    });

    // 8 Thanh Nến 3D Xanh (Bullish) & Đỏ (Bearish) nổi khối 3D phát sáng
    const greenCandleMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 0.62,
      roughness: 0.25
    });
    const redCandleMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.58,
      roughness: 0.28
    });

    // Dọc theo trục Z từ Bắc (-Z, trái khi nhìn từ sân) sang Nam (+Z, phải khi nhìn từ sân): xu hướng tăng trưởng mạnh!
    const candleSpecs = [
      { z: -1.18, y: -0.46, h: 0.34, green: true },
      { z: -0.84, y: -0.32, h: 0.28, green: false },
      { z: -0.50, y: -0.20, h: 0.42, green: true },
      { z: -0.16, y: -0.05, h: 0.36, green: true },
      { z: 0.18, y: -0.14, h: 0.26, green: false },
      { z: 0.52, y: 0.08, h: 0.46, green: true },
      { z: 0.86, y: 0.28, h: 0.40, green: true },
      { z: 1.20, y: 0.48, h: 0.52, green: true }
    ];
    candleSpecs.forEach((cs, idx) => {
      const cHolder = new THREE.Group();
      cHolder.position.set(-0.17, cs.y, cs.z);

      const mat = cs.green ? greenCandleMat : redCandleMat;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, cs.h, 0.18), mat);
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, cs.h + 0.26, 6), mat);
      cHolder.add(body, wick);
      boardGroup.add(cHolder);

      this.zenExchangeCandles.push({
        group: cHolder,
        baseY: cs.y,
        phase: idx * 0.75
      });
    });

    // Mũi tên Vàng Uptrend phóng vút lên xuyên dọc bảng điện
    this.zenExchangeArrow = new THREE.Group();
    const arrowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.25, -0.62, -1.28),
      new THREE.Vector3(-0.26, -0.18, -0.32),
      new THREE.Vector3(-0.26, 0.18, 0.38),
      new THREE.Vector3(-0.27, 0.68, 1.26)
    ]);
    const arrowShaft = new THREE.Mesh(
      new THREE.TubeGeometry(arrowCurve, 16, 0.036, 8, false),
      this.goldMat
    );
    const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 10), this.goldMat);
    arrowHead.position.set(-0.27, 0.76, 1.34);
    arrowHead.rotation.x = Math.PI / 3;
    this.zenExchangeArrow.add(arrowShaft, arrowHead);
    boardGroup.add(this.zenExchangeArrow);

    // === TƯỢNG KIM NGƯU THỊNH VƯỢNG (GOLDEN BULL) TRÊN BỆ ĐÁ ===
    const bullGroup = new THREE.Group();
    bullGroup.position.set(-0.82, 0.28, -0.78);
    bullGroup.rotation.y = -Math.PI * 0.38;
    ex.add(bullGroup);

    const bullPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.44, 0.68), this.stoneMat);
    bullPedestal.position.y = 0.22;
    bullPedestal.castShadow = true;
    bullGroup.add(bullPedestal);

    const bullGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      emissive: 0x8f5b06,
      emissiveIntensity: 0.3,
      roughness: 0.2,
      metalness: 0.86
    });
    const bullTorso = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), bullGoldMat);
    bullTorso.scale.set(1.45, 0.92, 0.85);
    bullTorso.position.set(0, 0.72, 0);
    bullTorso.castShadow = true;

    const bullShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), bullGoldMat);
    bullShoulder.position.set(0.18, 0.79, 0);

    const bullHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.2), bullGoldMat);
    bullHead.position.set(0.38, 0.84, 0);
    bullHead.rotation.z = -0.18;

    [-0.1, 0.1].forEach((hz) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.22, 8), bullGoldMat);
      horn.position.set(0.42, 0.98, hz);
      horn.rotation.z = -0.45;
      horn.rotation.x = hz * 2.2;
      bullGroup.add(horn);
    });

    [
      [-0.2, -0.11],
      [0.2, -0.11],
      [-0.2, 0.11],
      [0.2, 0.11]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.035, 0.28, 8), bullGoldMat);
      leg.position.set(lx, 0.54, lz);
      bullGroup.add(leg);
    });

    bullGroup.add(bullTorso, bullShoulder, bullHead);

    const exLight = new THREE.PointLight(0x4ade80, 1.15, 8.5);
    exLight.position.set(-0.35, 2.35, 0);
    ex.add(exLight);

    const exRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.88, 28),
      new THREE.MeshBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide
      })
    );
    exRing.rotation.x = -Math.PI / 2;
    exRing.position.set(-2.7, 0.035, 0);
    ex.add(exRing);
    this.portalRings.push(exRing);

    // Chặn va chạm lòng Sàn Tâm Linh (người chơi đứng ở bậc Tây x = 13.8, z = 11.5)
    this.boxColliders.push({ minX: 14.22, maxX: 18.85, minZ: 9.15, maxZ: 13.85 });
  }

  // === KHU VỰC SINH VIÊN KINH TẾ 3: QUÁN CÀ PHÊ DEADLINE — SÂN ĐÔNG (16.5, -2.0) ===
  buildDeadlineCafeKiosk() {
    const cafe = new THREE.Group();
    cafe.position.set(16.5, 0, -2.0);
    this.group.add(cafe);

    // Lối đá ấm cúng nối ra tiền sảnh Nam
    for (let i = 0; i < 3; i++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.028, 1.25), this.stoneMat);
      slab.position.set(-2.45 - i * 0.92, 0.014, 0);
      slab.receiveShadow = true;
      cafe.add(slab);
    }

    // Sàn gỗ thông ấm áp
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.22, 3.6), this.woodWarmMat);
    deck.position.y = 0.11;
    deck.castShadow = true;
    deck.receiveShadow = true;
    cafe.add(deck);

    // 4 Cột ki-ốt gỗ + mái ngói cong thấp ấm cúng
    [
      [-1.58, -1.45],
      [1.58, -1.45],
      [-1.58, 1.45],
      [1.58, 1.45]
    ].forEach(([px, pz]) => {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 2.55, 10),
        this.woodDarkMat
      );
      col.position.set(px, 1.48, pz);
      col.castShadow = true;
      cafe.add(col);
    });

    const roof = this.createCurvedPagodaRoof(4.55, 4.25, 1.26, 0.72);
    roof.position.y = 2.75;
    cafe.add(roof);

    // Biển hiệu "CÀ PHÊ DEADLINE" hướng Tây (-X)
    const cafeSignTex = createPlaqueTexture('CÀ PHÊ DEADLINE');
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.52, 0.08),
      new THREE.MeshStandardMaterial({ map: cafeSignTex, roughness: 0.36 })
    );
    sign.position.set(-1.92, 2.48, 0);
    sign.rotation.y = -Math.PI / 2;
    cafe.add(sign);

    // Quầy pha chế gỗ phía trong ki-ốt + bình ủ trà sữa / cà phê bạc xỉu
    const counter = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.86, 2.55), this.woodDarkMat);
    counter.position.set(0.78, 0.65, 0);
    counter.castShadow = true;
    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.07, 2.68),
      new THREE.MeshStandardMaterial({ color: 0xd6b48a, roughness: 0.45 })
    );
    counterTop.position.set(0.76, 1.11, 0);
    cafe.add(counter, counterTop);

    // Máy pha / ấm đồng & 3 hũ trà - cà phê trên quầy
    const brewer = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.38, 12), this.bronzeMat);
    brewer.position.set(0.78, 1.33, -0.68);
    cafe.add(brewer);

    [0xf59e0b, 0x16a34a, 0x78350f].forEach((jarHex, jIdx) => {
      const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.09, 0.22, 10),
        new THREE.MeshStandardMaterial({ color: jarHex, roughness: 0.38 })
      );
      jar.position.set(0.76, 1.25, -0.05 + jIdx * 0.34);
      cafe.add(jar);
    });

    // 2 Bàn gỗ thấp ngồi bệt ôn thi chạy deadline + đệm ngồi + cốc bốc khói + Laptop/Sổ tay mở
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.28 });
    const steamMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });

    [-0.78, 0.78].forEach((tz, idx) => {
      const lowTable = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.07, 1.05), this.woodDarkMat);
      lowTable.position.set(-0.62, 0.54, tz);
      lowTable.castShadow = true;
      cafe.add(lowTable);

      [[-0.95, tz - 0.4], [-0.28, tz - 0.4], [-0.95, tz + 0.4], [-0.28, tz + 0.4]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.06), this.woodDarkMat);
        leg.position.set(lx, 0.36, lz);
        cafe.add(leg);
      });

      // Đệm cói ngồi học bài
      const cushion = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.31, 0.08, 14),
        new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xc2410c : 0x0f766e, roughness: 0.75 })
      );
      cushion.position.set(-1.26, 0.26, tz);
      cafe.add(cushion);

      // Ly trà / bạc xỉu nóng hổi + làn khói thơm
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.11, 10), cupMat);
      cup.position.set(-0.52, 0.63, tz + 0.28);
      cafe.add(cup);

      for (let s = 0; s < 3; s++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), steamMat.clone());
        puff.position.set(-0.52, 0.74 + s * 0.14, tz + 0.28);
        cafe.add(puff);
        this.cafeSteamPuffs.push({
          mesh: puff,
          baseX: -0.52,
          baseY: 0.74,
          offset: idx * 0.9 + s * 0.55
        });
      }
    });

    // Prop Laptop phát sáng (chạy RStudio / Stata / Slide thuyết trình) trên bàn Bắc
    const laptopBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.02, 0.44),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.3 })
    );
    laptopBase.position.set(-0.62, 0.59, -0.88);
    const laptopLid = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.28, 0.44),
      new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.6, roughness: 0.35 })
    );
    laptopLid.position.set(-0.46, 0.72, -0.88);
    laptopLid.rotation.z = -0.22;
    const laptopScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.39, 0.23),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    laptopScreen.position.set(-0.472, 0.72, -0.88);
    laptopScreen.rotation.y = -Math.PI / 2;
    laptopScreen.rotation.z = -0.22;
    cafe.add(laptopBase, laptopLid, laptopScreen);

    // Prop Sổ tay đề cương & bút dạ quang trên bàn Nam
    const notebook = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.025, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.7 })
    );
    notebook.position.set(-0.64, 0.59, 0.68);
    notebook.rotation.y = 0.18;
    cafe.add(notebook);

    // Đôi đèn lồng cam ấm áp treo dưới hiên quán
    [-0.95, 0.95].forEach((lz, i) => {
      const lGlobe = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 10),
        new THREE.MeshBasicMaterial({ color: i === 0 ? 0xff9f43 : 0xff6b6b })
      );
      lGlobe.scale.set(0.95, 1.15, 0.95);
      lGlobe.position.set(-1.38, 2.25, lz);
      cafe.add(lGlobe);
    });

    const cafeLight = new THREE.PointLight(0xffa94d, 1.35, 8.5);
    cafeLight.position.set(-0.45, 2.15, 0);
    cafe.add(cafeLight);

    const cafeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.84, 28),
      new THREE.MeshBasicMaterial({
        color: 0xfb923c,
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide
      })
    );
    cafeRing.rotation.x = -Math.PI / 2;
    cafeRing.position.set(-2.7, 0.035, 0);
    cafe.add(cafeRing);
    this.portalRings.push(cafeRing);

    // Chặn va chạm lòng ki-ốt (người chơi đứng ở x = 13.8, z = -2.0)
    this.boxColliders.push({ minX: 14.45, maxX: 18.55, minZ: -3.9, maxZ: -0.1 });
  }

  // === ĐÀI CƯỠI MÂY THỈNH KINH (CỔNG MÂY VÀNG 3D) ===
  buildCloudFlightGate() {
    const gate = new THREE.Group();
    gate.position.set(-5.6, 0, -1.6);
    this.group.add(gate);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.1, 0.16, 20),
      this.stoneMat
    );
    pad.position.y = 0.08;
    pad.receiveShadow = true;
    gate.add(pad);

    // Đám mây Cân Đẩu Vân vàng lơ lửng phát sáng nhẹ
    this.cloudGateNimbus = new THREE.Group();
    this.cloudGateNimbus.position.y = 0.65;
    const nimbusMat = new THREE.MeshStandardMaterial({
      color: 0xffe484,
      emissive: 0xd99b26,
      emissiveIntensity: 0.55,
      roughness: 0.35
    });
    [
      [0, 0, 0, 0.42],
      [-0.36, -0.05, 0.05, 0.32],
      [0.36, -0.05, -0.05, 0.32],
      [0, -0.04, 0.3, 0.28]
    ].forEach(([cx, cy, cz, cr]) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(cr, 14, 12), nimbusMat);
      p.scale.set(1.2, 0.72, 1.1);
      p.position.set(cx, cy, cz);
      this.cloudGateNimbus.add(p);
    });

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.032, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0xffe88c })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.15;
    this.cloudGateNimbus.add(ring);

    gate.add(this.cloudGateNimbus);
  }

  buildTreesBonsaiAndLanterns() {
    // 2 Cây Bồ Đề phụ phía Bắc (góc Nam Tây đã dành cho Cây Bồ Đề Linh Thiêng, góc Nam Đông là Trà Thất)
    const bodhiPositions = [
      [-6.2, -3.6, 1.15],
      [6.2, -3.6, 1.1]
    ];

    bodhiPositions.forEach(([tx, tz, scale]) => {
      const tree = this.createStylizedBodhiTree(scale);
      tree.position.set(tx, 0, tz);
      this.group.add(tree);
      this.swayingTrees.push(tree);
      this.circleColliders.push({ x: tx, z: tz, r: 0.72 * scale });
    });

    // 4 Chậu Bonsai Tùng La Hán đặt trang nhã trước thềm & lối đi
    const bonsaiPositions = [
      [-3.1, -3.1],
      [3.1, -3.1],
      [-3.2, 9.8],
      [3.2, 9.8]
    ];
    bonsaiPositions.forEach(([bx, bz]) => {
      const bonsai = this.createBonsaiPot();
      bonsai.position.set(bx, 0, bz);
      this.group.add(bonsai);
      this.circleColliders.push({ x: bx, z: bz, r: 0.55 });
    });

    // 4 Đèn Đá cổ (Thạch Đăng) dọc sân chùa
    const lanternPositions = [
      [-2.4, 2.2],
      [2.4, 2.2],
      [-2.4, 6.8],
      [2.4, 6.8]
    ];
    lanternPositions.forEach(([lx, lz]) => {
      const lantern = this.createStoneLantern(true);
      lantern.position.set(lx, 0, lz);
      this.group.add(lantern);
      this.circleColliders.push({ x: lx, z: lz, r: 0.45 });
    });

    // Khóm trúc xanh rì rào sát tường chùa
    const bambooSpots = [
      [-12.1, -6.5],
      [-12.2, 5.8],
      [12.1, -6.2],
      [12.1, 6.2]
    ];
    bambooSpots.forEach(([kx, kz]) => {
      const grove = this.createBambooGrove();
      grove.position.set(kx, 0, kz);
      this.group.add(grove);
    });
  }

  createStylizedBodhiTree(scale = 1.0) {
    const tree = new THREE.Group();
    tree.scale.setScalar(scale);

    // Bồn đá gốc cây
    const planter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.96, 0.24, 16),
      this.stoneMat
    );
    planter.position.y = 0.12;
    planter.receiveShadow = true;
    tree.add(planter);

    // Thân gỗ uốn lượn ấm áp
    const trunkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.15, 0),
      new THREE.Vector3(0.12, 1.1, 0.06),
      new THREE.Vector3(-0.08, 2.15, -0.05),
      new THREE.Vector3(0.04, 2.95, 0)
    ]);
    const trunk = new THREE.Mesh(
      new THREE.TubeGeometry(trunkCurve, 14, 0.28, 12, false),
      this.woodWarmMat
    );
    trunk.castShadow = true;
    tree.add(trunk);

    // Tán lá tròn xốp nhiều sắc độ xanh non & vàng thu chibi
    const canopyGroup = new THREE.Group();
    canopyGroup.position.y = 3.15;
    const leafColors = [0x5e9c49, 0x7ab34b, 0x9ec24c, 0xd8b144, 0x6ea64c];
    const puffs = [
      [0, 0.45, 0, 1.25],
      [-0.95, 0.05, 0.35, 0.95],
      [0.95, 0.1, -0.25, 0.98],
      [0.25, 0.15, 0.92, 0.9],
      [-0.35, 0.12, -0.88, 0.92],
      [0.65, -0.22, 0.65, 0.78],
      [-0.72, -0.18, -0.55, 0.8]
    ];

    puffs.forEach(([px, py, pz, pr], idx) => {
      const puffMat = this.applyWindShader(
        new THREE.MeshStandardMaterial({
          color: leafColors[idx % leafColors.length],
          roughness: 0.76
        })
      );
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(pr, 2), puffMat);
      puff.scale.set(1.08, 0.82, 1.05);
      puff.position.set(px, py, pz);
      puff.castShadow = true;
      puff.receiveShadow = true;
      canopyGroup.add(puff);
    });

    tree.add(canopyGroup);
    tree.userData.canopy = canopyGroup;
    return tree;
  }

  createBonsaiPot() {
    const g = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.3, 0.34, 14),
      new THREE.MeshStandardMaterial({ color: 0x4f7770, roughness: 0.45 })
    );
    pot.position.y = 0.17;
    pot.castShadow = true;
    g.add(pot);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.39, 0.39, 0.05, 14),
      this.woodDarkMat
    );
    soil.position.y = 0.33;
    g.add(soil);

    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.32, 0),
      new THREE.Vector3(0.16, 0.62, 0.04),
      new THREE.Vector3(-0.12, 0.92, -0.03),
      new THREE.Vector3(0.06, 1.15, 0)
    ]);
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 12, 0.065, 8, false),
      this.woodWarmMat
    );
    stem.castShadow = true;
    g.add(stem);

    const bonsaiMat = new THREE.MeshStandardMaterial({ color: 0x3f7a49, roughness: 0.75 });
    [
      [0.22, 0.78, 0.04, 0.28],
      [-0.18, 0.98, -0.03, 0.3],
      [0.08, 1.24, 0, 0.34]
    ].forEach(([cx, cy, cz, cr]) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(cr, 14, 12), bonsaiMat);
      pad.scale.set(1.3, 0.52, 1.15);
      pad.position.set(cx, cy, cz);
      pad.castShadow = true;
      g.add(pad);
    });

    return g;
  }

  createStoneLantern(glowing = true) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.34, 0.2, 6),
      this.stoneMat
    );
    base.position.y = 0.1;
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.15, 0.68, 8),
      this.stoneMat
    );
    post.position.y = 0.54;
    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.2, 0.12, 6),
      this.stoneDarkMat
    );
    platform.position.y = 0.92;

    const coreMat = new THREE.MeshStandardMaterial({
      color: glowing ? 0xffd275 : 0xd8cfc2,
      emissive: new THREE.Color(0xff9e2c),
      emissiveIntensity: 0.35
    });
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.24), coreMat);
    core.position.y = 1.1;
    this.stoneLanternCores.push(coreMat);

    const lPoint = new THREE.PointLight(0xffa93a, 0.0, 8.5);
    lPoint.position.y = 1.12;
    g.add(lPoint);
    this.stoneLanternLights.push(lPoint);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.28, 6),
      this.stoneDarkMat
    );
    roof.position.y = 1.35;
    roof.castShadow = true;

    const finial = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 10),
      this.stoneMat
    );
    finial.position.y = 1.52;

    g.add(base, post, platform, core, roof, finial);
    return g;
  }

  createBambooGrove() {
    const g = new THREE.Group();
    const stalkMat = new THREE.MeshStandardMaterial({ color: 0x6ba34d, roughness: 0.52 });
    const offsets = [
      [0, 0, 4.2],
      [0.32, 0.25, 3.6],
      [-0.28, 0.35, 4.6],
      [0.18, -0.32, 3.9],
      [-0.35, -0.22, 3.4]
    ];
    offsets.forEach(([bx, bz, bh], i) => {
      const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.07, bh, 8),
        stalkMat
      );
      stalk.position.set(bx, bh * 0.5, bz);
      stalk.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.04;
      stalk.castShadow = true;
      g.add(stalk);
    });
    return g;
  }

  buildTamQuanGate() {
    // === CỔNG TAM QUAN CHÍNH (1 CỔNG DUY NHẤT TẠI z=26.8 — KHI MỞ KHÓA VŨ MÔN SẼ NÂNG CẤP THAY THẾ TRỰC TIẾP TẠI ĐÂY) ===
    const gate = new THREE.Group();
    gate.position.set(0, 0, 26.8);
    this.group.add(gate);
    this.tamQuanGateGroup = gate;

    const plinthGeo = new THREE.BoxGeometry(0.72, 0.34, 0.72);
    const mainPillarGeo = new THREE.BoxGeometry(0.5, 4.1, 0.5);
    const sidePillarGeo = new THREE.BoxGeometry(0.48, 2.92, 0.48);
    const capGeo = new THREE.BoxGeometry(0.64, 0.14, 0.64);
    const pillarXs = [-4.55, -2.15, 2.15, 4.55];

    pillarXs.forEach((px, idx) => {
      const isMain = idx === 1 || idx === 2;
      const h = isMain ? 4.1 : 2.92;

      const plinth = new THREE.Mesh(plinthGeo, this.stoneDarkMat);
      plinth.position.set(px, 0.17, 0);
      plinth.receiveShadow = true;

      const p = new THREE.Mesh(isMain ? mainPillarGeo : sidePillarGeo, this.wallCreamMat);
      p.position.set(px, 0.34 + h * 0.5, 0);
      p.castShadow = true;
      p.receiveShadow = true;

      const cap = new THREE.Mesh(capGeo, this.woodDarkMat);
      cap.position.set(px, 0.34 + h + 0.07, 0);

      gate.add(plinth, p, cap);
      // Collider gọn chặt đúng chân cột (lối giữa rộng 4.3m đi qua cực thoáng không bao giờ kẹt!)
      this.circleColliders.push({ x: px, z: 26.8, r: 0.42 });
    });

    // Xà ngang đặt khít đỉnh cột (đỉnh mainBeam = 4.58, đỉnh sideBeam = 3.40) đỡ mái tuyệt đối không hở
    const mainBeam = new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.32, 0.46), this.woodDarkMat);
    mainBeam.position.set(0, 4.42, 0);
    gate.add(mainBeam);

    const sideBeamGeo = new THREE.BoxGeometry(2.4, 0.26, 0.38);
    [-3.35, 3.35].forEach((sx) => {
      const sb = new THREE.Mesh(sideBeamGeo, this.woodDarkMat);
      sb.position.set(sx, 3.27, 0);
      gate.add(sb);
    });

    // Mái chính (y=4.58) & 2 mái phụ (x=±3.52, y=3.40) đặt sát mặt xà ngang, tách hẳn cột chính (2.44 > 2.40)
    const mainRoof = this.createCurvedPagodaRoof(5.4, 2.25, 1.35, 0.78);
    mainRoof.position.set(0, 4.58, 0);
    gate.add(mainRoof);

    [-3.52, 3.52].forEach((sx) => {
      const sideRoof = this.createCurvedPagodaRoof(2.16, 1.68, 0.86, 0.48);
      sideRoof.position.set(sx, 3.4, 0);
      gate.add(sideRoof);
    });

    // Hoành phi "TỊNH TÂM TỰ" hai mặt kèm 2 thanh treo nối lên xà ngang (không lơ lửng, không z-fighting)
    const gatePlaqueTex = createPlaqueTexture('TỊNH TÂM TỰ');
    const gatePlaqueMat = new THREE.MeshStandardMaterial({
      map: gatePlaqueTex,
      roughness: 0.35
    });
    const plaqueGeo = new THREE.BoxGeometry(2.85, 0.72, 0.1);
    const frontPlaque = new THREE.Mesh(plaqueGeo, gatePlaqueMat);
    frontPlaque.position.set(0, 3.86, -0.29);
    frontPlaque.rotation.y = Math.PI;
    const outerPlaque = new THREE.Mesh(plaqueGeo, gatePlaqueMat);
    outerPlaque.position.set(0, 3.86, 0.29);
    gate.add(frontPlaque, outerPlaque);

    const hangerGeo = new THREE.BoxGeometry(0.1, 0.36, 0.56);
    [-1.05, 1.05].forEach((hx) => {
      const hanger = new THREE.Mesh(hangerGeo, this.woodDarkMat);
      hanger.position.set(hx, 4.24, 0);
      gate.add(hanger);
    });

    // 3 bậc đá phát sáng ấm gắn trực tiếp lên sân chùa tại z=26.8 (dùng chung cho cả Cổng Tam Quan & Đại Cổng Vũ Môn)
    const stepStoneGeo = new THREE.BoxGeometry(2.6, 0.036, 1.05);
    const stepGlowMat = new THREE.MeshStandardMaterial({
      color: 0xd6cfc2,
      emissive: 0xd99b26,
      emissiveIntensity: 0.18,
      roughness: 0.72
    });
    [-1.4, 0, 1.4].forEach((sz) => {
      const st = new THREE.Mesh(stepStoneGeo, stepGlowMat);
      st.position.set(0, 0.018, 26.8 + sz);
      st.receiveShadow = true;
      this.group.add(st);
    });
  }

  // === HAI BIA BẢNG VÀNG CÔNG ĐỨC 3D ĐẶT HAI BÊN CHÁNH ĐIỆN ===
  buildLeaderboardSteles() {
    this.steleCanvas = document.createElement('canvas');
    this.steleCanvas.width = 512;
    this.steleCanvas.height = 640;
    this.steleCtx = this.steleCanvas.getContext('2d');
    this.steleTex = new THREE.CanvasTexture(this.steleCanvas);
    this.steleTex.colorSpace = THREE.SRGBColorSpace;

    // Bia Bảng Vàng bên trái Chánh Điện
    const leftStele = this.createSteleMonument(this.steleTex);
    leftStele.position.set(-4.35, 0, -3.55);
    leftStele.rotation.y = 0.25;
    this.group.add(leftStele);
    this.circleColliders.push({ x: -4.35, z: -3.55, r: 0.65 });

    // Bia Công Đức bên phải Chánh Điện
    const rightCanvas = document.createElement('canvas');
    rightCanvas.width = 512;
    rightCanvas.height = 640;
    const rCtx = rightCanvas.getContext('2d');
    rCtx.fillStyle = '#2d160c';
    rCtx.fillRect(0, 0, 512, 640);
    rCtx.strokeStyle = '#eab848';
    rCtx.lineWidth = 14;
    rCtx.strokeRect(18, 18, 476, 604);
    rCtx.fillStyle = '#ffe082';
    rCtx.font = 'bold 42px "Noto Serif", Georgia, serif';
    rCtx.textAlign = 'center';
    rCtx.fillText('BIA CÔNG ĐỨC', 256, 86);
    rCtx.fillStyle = '#f5dfb8';
    rCtx.font = '600 28px "Be Vietnam Pro", sans-serif';
    const lines = [
      'Tịnh Tâm Tự',
      '',
      '• Quét Lá Sân Chùa',
      '• Gõ Mõ Tụng Kinh',
      '• Thỉnh Đại Hồng Chung',
      '• Viết Thư Pháp Hồ Sen',
      '• Cúng Dường Tam Bảo',
      '',
      'Công Đức Vô Lượng'
    ];
    lines.forEach((ln, i) => rCtx.fillText(ln, 256, 165 + i * 46));
    const rightTex = new THREE.CanvasTexture(rightCanvas);
    rightTex.colorSpace = THREE.SRGBColorSpace;

    const rightStele = this.createSteleMonument(rightTex);
    rightStele.position.set(4.35, 0, -3.55);
    rightStele.rotation.y = -0.25;
    this.group.add(rightStele);
    this.circleColliders.push({ x: 4.35, z: -3.55, r: 0.65 });
  }

  createSteleMonument(boardTex) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.32, 0.72),
      this.stoneDarkMat
    );
    base.position.y = 0.16;
    base.castShadow = true;

    const stoneBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 1.88, 0.24),
      this.stoneMat
    );
    stoneBody.position.y = 1.26;
    stoneBody.castShadow = true;

    // Mái che bia đá cong cổ kính đặt gọn PHÍA TRÊN đỉnh bia — tuyệt đối không che mặt chữ Bảng Vàng!
    const steleCap = this.createCurvedPagodaRoof(1.72, 0.66, 0.44, 0.28);
    steleCap.position.set(0, 2.22, 0);

    const frontFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 1.62),
      new THREE.MeshBasicMaterial({ map: boardTex })
    );
    frontFace.position.set(0, 1.26, 0.132);

    g.add(base, stoneBody, steleCap, frontFace);
    return g;
  }

  updateLeaderboardStele(boardEntries) {
    if (!this.steleCtx || !this.steleTex) return;
    const ctx = this.steleCtx;
    ctx.fillStyle = '#2d160c';
    ctx.fillRect(0, 0, 512, 640);
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, 476, 604);

    ctx.fillStyle = '#ffe082';
    ctx.font = 'bold 40px "Noto Serif", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 BẢNG VÀNG', 256, 82);

    ctx.strokeStyle = 'rgba(242, 193, 78, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(46, 108);
    ctx.lineTo(466, 108);
    ctx.stroke();

    const top5 = boardEntries.slice(0, 6);
    top5.forEach((entry, idx) => {
      const y = 165 + idx * 74;
      if (entry.isPlayer) {
        ctx.fillStyle = 'rgba(230, 126, 34, 0.38)';
        ctx.fillRect(36, y - 34, 440, 54);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = idx === 0 ? '#ffd54f' : entry.isPlayer ? '#fff2b2' : '#f7e6c4';
      ctx.font = 'bold 26px "Be Vietnam Pro", sans-serif';
      const shortName = entry.name.length > 15 ? `${entry.name.slice(0, 14)}…` : entry.name;
      ctx.fillText(`#${entry.position} ${shortName}`, 52, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffca64';
      ctx.fillText(`${entry.score.toLocaleString('vi-VN')} 🪷`, 460, y);
    });

    this.steleTex.needsUpdate = true;
  }

  // === ĐỒNG TU CHIBI 3D NGỒI TỤNG KINH TRƯỚC SÂN CHÁNH ĐIỆN ===
  buildFellowMonksGroup() {
    this.fellowMonksGroup = new THREE.Group();
    this.group.add(this.fellowMonksGroup);
    this.fellowMonks = [];

    const spots = [
      { x: -1.95, z: -2.05, robeColor: 0x527392 }, // Áo lam truyền thống
      { x: 1.95, z: -2.05, robeColor: 0x8f6242 },  // Áo nâu sồng
      { x: -3.25, z: -1.05, robeColor: 0xd9822b }, // Áo vàng nghệ
      { x: 3.25, z: -1.05, robeColor: 0x527392 },
      { x: -1.95, z: -0.25, robeColor: 0x8f6242 },
      { x: 1.95, z: -0.25, robeColor: 0x628099 }
    ];

    spots.forEach((sp, idx) => {
      const npc = this.createFellowMonkNPC(sp.robeColor);
      npc.position.set(sp.x, 0, sp.z);
      npc.rotation.y = Math.PI; // Quay mặt thành kính về phía Chánh Điện
      npc.visible = false;
      this.fellowMonksGroup.add(npc);
      this.fellowMonks.push({ mesh: npc, phase: idx * 1.1 });
    });
  }

  createFellowMonkNPC(robeHex) {
    const g = new THREE.Group();

    // Chiếu lễ viền vàng
    const matBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.04, 0.92),
      new THREE.MeshStandardMaterial({ color: 0x8f2d24, roughness: 0.78 })
    );
    matBase.position.y = 0.02;
    const cushion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.09, 18),
      new THREE.MeshStandardMaterial({ color: 0xd8a84a, roughness: 0.75 })
    );
    cushion.position.y = 0.08;
    g.add(matBase, cushion);

    const bodyWrap = new THREE.Group();
    bodyWrap.position.y = 0.12;
    g.add(bodyWrap);

    const robeMat = new THREE.MeshStandardMaterial({ color: robeHex, roughness: 0.62 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c7ac, roughness: 0.52 });

    // Thân ngồi thiền + chuỗi tràng hạt cổ
    const torso = new THREE.Mesh(new THREE.ConeGeometry(0.31, 0.56, 18), robeMat);
    torso.position.y = 0.28;
    torso.castShadow = true;

    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 10, 22), this.goldMat);
    sash.position.set(0.02, 0.38, 0);
    sash.rotation.z = -0.58;
    sash.rotation.x = 0.25;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 20), skinMat);
    head.position.y = 0.78;
    head.castShadow = true;

    // Vầng hào quang nhẹ sau lưng đồng tu
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.016, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.7 })
    );
    halo.position.set(0, 0.78, -0.2);

    bodyWrap.add(torso, sash, head, halo);
    g.userData.bodyWrap = bodyWrap;
    return g;
  }

  updateFellowMonks(count) {
    this.fellowMonks.forEach((fm, idx) => {
      fm.mesh.visible = idx < count;
    });
  }

  // === CÁC VẬT PHẨM MỞ KHÓA TỪ CÔNG ĐỨC ĐƯỜNG (SHOP DECORATIONS) ===
  buildUnlockableDecorations() {
    // 1. Đàn Cá Koi Ngũ Sắc trong Hồ Sen (4 chú bơi sẵn để cho ăn ngay; mở khóa Shop lên đủ 9 chú hoàng gia!)
    this.koiGroup = new THREE.Group();
    this.koiGroup.visible = true;
    this.koiGroup.position.set(-8.2, 0.04, 1.5);
    this.group.add(this.koiGroup);

    const koiColors = [0xf25c3b, 0xffb833, 0xffffff, 0xe84a27, 0xffd166, 0xf77f00, 0xfff3e0, 0xff595e, 0xffca3a];
    for (let i = 0; i < 9; i++) {
      const fish = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: koiColors[i % koiColors.length],
        roughness: 0.25
      });
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.34, 10), bodyMat);
      body.rotation.x = Math.PI / 2;
      body.scale.set(0.85, 1, 0.6);

      const tail = new THREE.Mesh(
        new THREE.ConeGeometry(0.075, 0.15, 6),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
      );
      tail.rotation.x = -Math.PI / 2;
      tail.position.z = -0.20;

      fish.add(body, tail);
      fish.visible = i < 4;
      this.koiGroup.add(fish);
      this.koiFishList.push({
        mesh: fish,
        tail,
        radius: 0.95 + (i % 4) * 0.56,
        speed: 0.42 + (i % 3) * 0.14,
        phase: (i / 9) * Math.PI * 2,
        pos: new THREE.Vector3(Math.cos(i) * 1.2, 0.01, Math.sin(i) * 1.2)
      });
    }

    // 2. Đèn Lồng Hội An & Đèn Đá Phát Sáng
    this.lanternUpgradeGroup = new THREE.Group();
    this.lanternUpgradeGroup.visible = false;
    this.group.add(this.lanternUpgradeGroup);

    const silkColors = [0xe63946, 0xf4a261, 0xffbe0b, 0xe76f51];
    const hangSpots = [
      [-4.8, 3.65, -5.2],
      [-2.3, 3.65, -5.2],
      [2.3, 3.65, -5.2],
      [4.8, 3.65, -5.2],
      [6.2, 3.45, -0.8],
      [6.2, 3.45, 3.2],
      [-1.55, 3.3, 13.8],
      [1.55, 3.3, 13.8]
    ];
    hangSpots.forEach(([hx, hy, hz], idx) => {
      const lantern = new THREE.Group();
      lantern.position.set(hx, hy, hz);
      const cord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.01, 0.38, 6),
        this.woodDarkMat
      );
      cord.position.y = 0.19;
      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.21, 16, 14),
        new THREE.MeshBasicMaterial({ color: silkColors[idx % silkColors.length] })
      );
      globe.scale.set(0.92, 1.18, 0.92);
      const tassel = new THREE.Mesh(
        new THREE.ConeGeometry(0.04, 0.22, 8),
        this.goldMat
      );
      tassel.position.y = -0.28;
      tassel.rotation.x = Math.PI;
      lantern.add(cord, globe, tassel);
      this.lanternUpgradeGroup.add(lantern);
    });

    const warmCourtyardLight = new THREE.PointLight(0xffae42, 1.8, 16);
    warmCourtyardLight.position.set(0, 3.4, -3.8);
    this.lanternUpgradeGroup.add(warmCourtyardLight);

    // 3. Lư Hương Đồng Cửu Long giữa sân chùa
    this.incenseUpgradeGroup = new THREE.Group();
    this.incenseUpgradeGroup.visible = false;
    this.incenseUpgradeGroup.position.set(0, 0, -1.35);
    this.group.add(this.incenseUpgradeGroup);

    const burnerPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.78, 0.22, 18),
      this.stoneMat
    );
    burnerPedestal.position.y = 0.11;
    const cauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 22, 18),
      this.bronzeMat
    );
    cauldron.scale.set(1.1, 0.82, 1.1);
    cauldron.position.y = 0.68;
    cauldron.castShadow = true;

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.055, 12, 24),
      this.goldMat
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.96;

    this.incenseUpgradeGroup.add(burnerPedestal, cauldron, rim);

    // 3 Chân đỉnh đồng & 3 nén hương đỏ rực
    for (let l = 0; l < 3; l++) {
      const a = (l / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.045, 0.48, 10),
        this.bronzeMat
      );
      leg.position.set(Math.cos(a) * 0.34, 0.34, Math.sin(a) * 0.34);
      this.incenseUpgradeGroup.add(leg);

      const stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.52, 6),
        new THREE.MeshStandardMaterial({ color: 0xb83227 })
      );
      stick.position.set((l - 1) * 0.08, 1.18, 0);
      stick.rotation.z = (l - 1) * -0.08;

      const ember = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff5722 })
      );
      ember.position.set((l - 1) * 0.10, 1.44, 0);
      this.incenseUpgradeGroup.add(stick, ember);
    }

    // Hạt khói trầm bay lên từ Lư Hương
    const smokeMat = new THREE.MeshBasicMaterial({
      color: 0xfff5e6,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    });
    for (let s = 0; s < 14; s++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), smokeMat.clone());
      puff.position.set(0, 1.5 + s * 0.16, 0);
      this.incenseUpgradeGroup.add(puff);
      this.smokeParticles.push({
        mesh: puff,
        offset: s * 0.45
      });
    }

    // 4. Dải Lụa Cầu An & Đom Đóm Thiền quanh cây Bồ Đề và Hồ Sen
    this.sacredTreeUpgradeGroup = new THREE.Group();
    this.sacredTreeUpgradeGroup.visible = false;
    this.group.add(this.sacredTreeUpgradeGroup);

    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0xd62828,
      roughness: 0.5,
      side: THREE.DoubleSide
    });
    const ribbonSpots = [
      [-6.5, 2.5, -3.2],
      [-5.1, 2.6, -3.9],
      [6.5, 2.5, -3.2],
      [5.1, 2.6, -3.9],
      [-9.6, 2.3, 8.0],
      [9.6, 2.3, 8.0]
    ];
    this.prayerRibbons = [];
    ribbonSpots.forEach(([rx, ry, rz], idx) => {
      const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.72), ribbonMat);
      ribbon.position.set(rx, ry, rz);
      this.sacredTreeUpgradeGroup.add(ribbon);
      this.prayerRibbons.push({ mesh: ribbon, phase: idx * 0.9 });
    });

    const fireflyCount = 42;
    const ffGeo = new THREE.BufferGeometry();
    const ffPos = new Float32Array(fireflyCount * 3);
    for (let i = 0; i < fireflyCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 2 + Math.random() * 9.5;
      ffPos[i * 3] = Math.cos(a) * r - 2.0;
      ffPos[i * 3 + 1] = 0.6 + Math.random() * 3.0;
      ffPos[i * 3 + 2] = Math.sin(a) * r + 0.5;
    }
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    this.firefliesPoints = new THREE.Points(
      ffGeo,
      new THREE.PointsMaterial({
        color: 0xffe66d,
        size: 0.16,
        transparent: true,
        opacity: 0.9
      })
    );
    this.sacredTreeUpgradeGroup.add(this.firefliesPoints);

    // 5. Đôi Kỳ Lân Đá Trấn Cổng Chánh Điện (Mở khóa trong Cửa Hàng)
    this.stoneLionsUpgradeGroup = new THREE.Group();
    this.stoneLionsUpgradeGroup.visible = false;
    this.group.add(this.stoneLionsUpgradeGroup);
    [-2.55, 2.55].forEach((lx) => {
      const lion = new THREE.Group();
      lion.position.set(lx, 0, -2.75);
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.58, 0.88), this.stoneDarkMat);
      ped.position.y = 0.29;
      ped.castShadow = true;
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), this.stoneMat);
      body.scale.set(0.92, 1.15, 1.05);
      body.position.set(0, 0.88, 0);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), this.stoneMat);
      head.position.set(0, 1.32, 0.12);
      const mane = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.085, 8, 16), this.goldMat);
      mane.position.set(0, 1.32, 0.04);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), this.goldMat);
      pearl.position.set(0, 0.72, 0.34);
      lion.add(ped, body, head, mane, pearl);
      this.stoneLionsUpgradeGroup.add(lion);
    });

    // 6. Đài Hoa Sen Phun Nước Vàng giữa sân chùa
    this.fountainUpgradeGroup = new THREE.Group();
    this.fountainUpgradeGroup.visible = false;
    this.fountainUpgradeGroup.position.set(3.8, 0, 5.4);
    this.group.add(this.fountainUpgradeGroup);
    const fBasin = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.92, 0.38, 20), this.stoneMat);
    fBasin.position.y = 0.19;
    const fWater = new THREE.Mesh(
      new THREE.CircleGeometry(1.02, 20),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    fWater.rotation.x = -Math.PI / 2;
    fWater.position.y = 0.39;
    const fLotus = this.createLotusFlowerMesh(0xffd54f);
    fLotus.position.y = 0.42;
    fLotus.scale.setScalar(2.2);
    const fJet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.18, 0.95, 12),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.78 })
    );
    fJet.position.y = 0.9;
    this.fountainUpgradeGroup.add(fBasin, fWater, fLotus, fJet);

    // 7. Đôi Cây Hoa Anh Đào Sân Chùa nở hồng rực rỡ
    this.cherryBlossomUpgradeGroup = new THREE.Group();
    this.cherryBlossomUpgradeGroup.visible = false;
    this.group.add(this.cherryBlossomUpgradeGroup);
    const pinkLeafMats = [
      new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.7 })
    ];
    [[-10.4, -1.6], [10.4, -2.4]].forEach(([cx, cz]) => {
      const cTree = new THREE.Group();
      cTree.position.set(cx, 0, cz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 2.9, 12), this.woodDarkMat);
      trunk.position.y = 1.45;
      trunk.castShadow = true;
      cTree.add(trunk);
      [[0, 3.2, 0, 1.35], [-0.95, 2.75, 0.3, 0.95], [0.95, 2.8, -0.25, 1.0], [0.2, 2.85, 0.9, 0.9]].forEach(([px, py, pz, pr], pi) => {
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(pr, 2), pinkLeafMats[pi % pinkLeafMats.length]);
        puff.scale.set(1.12, 0.8, 1.08);
        puff.position.set(px, py, pz);
        puff.castShadow = true;
        cTree.add(puff);
      });
      this.cherryBlossomUpgradeGroup.add(cTree);
    });

    // 8. Hào Quang Hoàng Kim Đại Pháp Luân trên đỉnh nóc Chánh Điện
    this.roofHaloUpgradeGroup = new THREE.Group();
    this.roofHaloUpgradeGroup.visible = false;
    this.roofHaloUpgradeGroup.position.set(0, 7.65, -8.2);
    this.group.add(this.roofHaloUpgradeGroup);
    const bigHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.08, 12, 48),
      new THREE.MeshBasicMaterial({ color: 0xffe066 })
    );
    const bigHaloInner = new THREE.Mesh(
      new THREE.RingGeometry(1.35, 1.8, 40),
      new THREE.MeshBasicMaterial({ color: 0xffb300, transparent: true, opacity: 0.3, side: THREE.DoubleSide })
    );
    this.roofHaloUpgradeGroup.add(bigHalo, bigHaloInner);

    // 9. Đại Cổng Vũ Môn Cá Chép Hóa Rồng (dragon_gate) — Nâng cấp THAY THẾ trực tiếp Cổng Tam Quan tại z = 26.8 (chỉ 1 cổng duy nhất!)
    this.dragonGateUpgradeGroup = new THREE.Group();
    this.dragonGateUpgradeGroup.visible = false;
    this.dragonGateUpgradeGroup.position.set(0, 0, 26.8);
    this.group.add(this.dragonGateUpgradeGroup);

    const gateCrimsonMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.34,
      metalness: 0.16
    });
    const gateBrightGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffd54f,
      emissive: 0x925406,
      emissiveIntensity: 0.34,
      roughness: 0.2,
      metalness: 0.85
    });

    // 4 Trụ lớn sơn son thếp vàng khớp khít tường bao Nam (±4.55) và lối giữa rộng 4.9m
    const gatePillars = [
      { x: -4.55, h: 2.96 },
      { x: -2.45, h: 4.06 },
      { x: 2.45, h: 4.06 },
      { x: 4.55, h: 2.96 }
    ];
    gatePillars.forEach((gp) => {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.34, 8), this.stoneDarkMat);
      ped.position.set(gp.x, 0.17, 0);
      ped.castShadow = true;

      const lotusRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 16), gateBrightGoldMat);
      lotusRing.rotation.x = Math.PI / 2;
      lotusRing.position.set(gp.x, 0.36, 0);

      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, gp.h, 14), gateCrimsonMat);
      pillar.position.set(gp.x, 0.34 + gp.h * 0.5, 0);
      pillar.castShadow = true;

      const topBand = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 14), gateBrightGoldMat);
      topBand.position.set(gp.x, 0.34 + gp.h - 0.08, 0);

      this.dragonGateUpgradeGroup.add(ped, lotusRing, pillar, topBand);
    });

    // Xà ngang đại tự sơn son thếp vàng khớp khít đỉnh cột chính (top = 4.54) & cánh bên (top = 3.30)
    const mainArchBeam = new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.32, 0.44), gateCrimsonMat);
    mainArchBeam.position.set(0, 4.24, 0);
    const upperGoldBeam = new THREE.Mesh(new THREE.BoxGeometry(5.75, 0.14, 0.5), gateBrightGoldMat);
    upperGoldBeam.position.set(0, 4.47, 0);
    this.dragonGateUpgradeGroup.add(mainArchBeam, upperGoldBeam);

    [-3.45, 3.45].forEach((sx, idx) => {
      const wingBeam = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.26, 0.36), gateCrimsonMat);
      wingBeam.position.set(sx, 3.17, 0);
      const wingRoof = this.createCurvedPagodaRoof(2.22, 1.75, 0.92, 0.54);
      wingRoof.position.set(idx === 0 ? -3.66 : 3.66, 3.3, 0);
      this.dragonGateUpgradeGroup.add(wingBeam, wingRoof);
    });

    // Mái lầu Vũ Môn 2 tầng đặt sát mặt xà ngang (không hở khe, không đâm xuyên cột)
    const centerLowerRoof = this.createCurvedPagodaRoof(6.1, 2.35, 1.28, 0.85);
    centerLowerRoof.position.set(0, 4.54, 0);
    const centerUpperNeck = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.56, 1.25), gateCrimsonMat);
    centerUpperNeck.position.set(0, 5.45, 0);
    const centerUpperRoof = this.createCurvedPagodaRoof(4.35, 1.95, 1.08, 0.74);
    centerUpperRoof.position.set(0, 5.73, 0);
    this.dragonGateUpgradeGroup.add(centerLowerRoof, centerUpperNeck, centerUpperRoof);

    // Hoành phi "VŨ MÔN HÓA RỒNG" gắn cả mặt Nam (+Z) và mặt Bắc (-Z)
    const vuMonTex = createPlaqueTexture('VŨ MÔN HÓA RỒNG');
    const vuMonMat = new THREE.MeshStandardMaterial({ map: vuMonTex, roughness: 0.32 });
    [0.24, -0.24].forEach((pz, idx) => {
      const board = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.64, 0.08), vuMonMat);
      board.position.set(0, 4.15, pz);
      if (idx === 1) board.rotation.y = Math.PI;
      this.dragonGateUpgradeGroup.add(board);
    });

    // Đôi Cá Chép Vàng Vượt Vũ Môn uốn mình bay lên 2 bên trụ chính
    this.dragonGateCarps = [];
    [-2.02, 2.02].forEach((kx, idx) => {
      const carp = new THREE.Group();
      carp.position.set(kx, 2.35, 0.32);
      carp.rotation.z = idx === 0 ? -0.22 : 0.22;

      const cBody = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.72, 12), gateBrightGoldMat);
      cBody.scale.set(1.0, 1.0, 0.68);
      const cHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), gateBrightGoldMat);
      cHead.position.y = 0.28;
      const cTail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.32, 6), gateCrimsonMat);
      cTail.position.y = -0.44;
      const whiskerL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.006, 0.28, 6), gateBrightGoldMat);
      whiskerL.position.set(-0.14, 0.38, 0.08);
      whiskerL.rotation.z = 0.55;
      const whiskerR = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.006, 0.28, 6), gateBrightGoldMat);
      whiskerR.position.set(0.14, 0.38, 0.08);
      whiskerR.rotation.z = -0.55;

      carp.add(cBody, cHead, cTail, whiskerL, whiskerR);
      this.dragonGateUpgradeGroup.add(carp);
      this.dragonGateCarps.push({ group: carp, baseY: 2.35, phase: idx * Math.PI });
    });

    // Long Châu Hỏa Diệm & Song Long Chầu Nguyệt trên đỉnh Vũ Môn
    this.dragonGatePearl = new THREE.Group();
    this.dragonGatePearl.position.set(0, 7.12, 0);
    const pearlCore = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), gateBrightGoldMat);
    const pearlRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.036, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0xffe066 })
    );
    this.dragonGatePearl.add(pearlCore, pearlRing);
    this.dragonGateUpgradeGroup.add(this.dragonGatePearl);

    // Đèn lồng đỏ thếp vàng treo dưới mái cổng Vũ Môn
    [-1.65, 1.65, -3.32, 3.32].forEach((lx, idx) => {
      const ly = idx < 2 ? 3.72 : 2.86;
      const lantern = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 12, 10),
        new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xef4444 : 0xfbbf24 })
      );
      lantern.scale.set(0.92, 1.22, 0.92);
      lantern.position.set(lx, ly, 0);
      this.dragonGateUpgradeGroup.add(lantern);
    });

    const gateGlowLight = new THREE.PointLight(0xffbe3b, 1.35, 11);
    gateGlowLight.position.set(0, 3.85, 0);
    this.dragonGateUpgradeGroup.add(gateGlowLight);
  }

  // === CỔNG DỊCH CHUYỂN KHU VỰC & BẢNG CHỈ DẪN (RỘNG 3.3M, KHÔNG ĐÈ MÁI, CÓ BẬC ĐÁ PHÁT SÁNG) ===
  createZonePortalGate(title, subtitle, accentColor, ringHex) {
    const gate = new THREE.Group();

    const plinthGeo = new THREE.BoxGeometry(0.46, 0.24, 0.46);
    const pillarGeo = new THREE.CylinderGeometry(0.14, 0.17, 3.06, 12);
    [-1.65, 1.65].forEach((px) => {
      const plinth = new THREE.Mesh(plinthGeo, this.stoneDarkMat);
      plinth.position.set(px, 0.12, 0);
      plinth.receiveShadow = true;
      const p = new THREE.Mesh(pillarGeo, this.woodDarkMat);
      p.position.set(px, 0.24 + 1.53, 0);
      p.castShadow = true;
      gate.add(plinth, p);
    });

    const beam = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.24, 0.34), this.woodDarkMat);
    beam.position.set(0, 3.3, 0);
    gate.add(beam);

    const roof = this.createCurvedPagodaRoof(4.35, 1.65, 0.92, 0.55);
    roof.position.set(0, 3.42, 0);
    gate.add(roof);

    const signTex = createZoneSignTexture(title, subtitle, accentColor);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.82, 0.1),
      new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.35 })
    );
    sign.position.set(0, 2.74, 0.2);
    gate.add(sign);

    const signHangerGeo = new THREE.BoxGeometry(0.08, 0.32, 0.24);
    [-0.95, 0.95].forEach((hx) => {
      const sh = new THREE.Mesh(signHangerGeo, this.woodDarkMat);
      sh.position.set(hx, 3.12, 0.12);
      gate.add(sh);
    });

    // Đá bước chân phát sáng dịu dẫn vào cổng chuyển khu vực
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.28, 0.04, 24),
      new THREE.MeshStandardMaterial({
        color: 0xd9d2c5,
        emissive: ringHex,
        emissiveIntensity: 0.22,
        roughness: 0.72
      })
    );
    pad.position.set(0, 0.02, 0.65);
    pad.receiveShadow = true;
    gate.add(pad);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.02, 1.28, 32),
      new THREE.MeshBasicMaterial({
        color: ringHex,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.055, 0.65);
    gate.add(ring);
    this.portalRings.push(ring);

    return gate;
  }

  buildCourtyardZonePortals() {
    // Cổng Tây Bắc -> Đường Leo Núi Hành Hương
    const mtnGate = this.createZonePortalGate('⛰️ ĐƯỜNG LEO NÚI', 'Hái Thảo Dược • Thiền Đỉnh Núi', '#7ae582', 0x52b788);
    mtnGate.position.set(-22.1, 0, -4.6);
    mtnGate.rotation.y = Math.PI / 2;
    this.group.add(mtnGate);

    // Cổng Đông Nam -> Chợ Chay Cổng Chùa
    const mktGate = this.createZonePortalGate('🥬 CHỢ CHAY', 'Món Chay • Bếp Nấu Chay', '#ffd166', 0xf4a261);
    mktGate.position.set(22.1, 0, 4.6);
    mktGate.rotation.y = -Math.PI / 2;
    this.group.add(mktGate);
  }

  // === SƯ HUYNH CHỦ CHÙA (HIỆN RA KHI ĐANG THĂM CHÙA BẠN BÈ) ===
  buildVisitHostAvatar() {
    this.visitHostGroup = new THREE.Group();
    this.visitHostGroup.position.set(0, 0, 3.6);
    this.visitHostGroup.visible = false;
    this.group.add(this.visitHostGroup);

    const hostNpc = this.createFellowMonkNPC(0xd9822b);
    hostNpc.scale.setScalar(1.22);
    this.visitHostGroup.add(hostNpc);

    this.visitHostNameplate = null;
  }

  setFriendVisitVisual(friendObj, ownUnlockedSet) {
    if (friendObj) {
      this.visitHostGroup.visible = true;
      if (this.visitHostNameplate) {
        this.visitHostGroup.remove(this.visitHostNameplate);
        if (this.visitHostNameplate.material.map) this.visitHostNameplate.material.map.dispose();
        this.visitHostNameplate.material.dispose();
      }
      const tex = createNameplateTexture(`🏡 Chùa của ${friendObj.name}`);
      this.visitHostNameplate = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })
      );
      this.visitHostNameplate.scale.set(2.35, 0.52, 1);
      this.visitHostNameplate.position.set(0, 2.05, 0);
      this.visitHostGroup.add(this.visitHostNameplate);

      const friendDecor = new Set(friendObj.decor || ['koi_fish', 'lanterns']);
      this.applyUnlocks(friendDecor);
    } else {
      this.visitHostGroup.visible = false;
      if (ownUnlockedSet) {
        this.applyUnlocks(ownUnlockedSet);
      }
    }
  }

  // Hàm tính tọa độ X uốn lượn & độ cao Y của Đường Leo Núi Hành Hương
  getMountainPathX(z) {
    return Math.sin((14 - z) * 0.19) * 3.1;
  }

  getMountainHeight(z) {
    const t = Math.max(0, Math.min(1, (14 - z) / 30));
    return t * 6.6;
  }

  // === KHU VỰC 2: ĐƯỜNG LEO NÚI HÀNH HƯƠNG (DÙNG INSTANCEDMESH GIỮ 60FPS) ===
  buildMountainZone() {
    const mGroup = this.mountainGroup;

    // Nền sườn núi xanh rêu nghiêng lên đỉnh
    const slopeGeo = new THREE.PlaneGeometry(42, 46, 20, 28);
    slopeGeo.rotateX(-Math.PI / 2);
    const pos = slopeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const pathX = this.getMountainPathX(vz);
      const distFromPath = Math.abs(vx - pathX);
      const baseH = this.getMountainHeight(vz);
      const ridgeLift = Math.max(0, distFromPath - 2.6) * 0.45 + Math.sin(vx * 0.4 + vz * 0.3) * 0.25;
      pos.setY(i, baseH - 0.22 + (distFromPath > 2.4 ? ridgeLift : 0));
    }
    slopeGeo.computeVertexNormals();
    const slopeMesh = new THREE.Mesh(
      slopeGeo,
      new THREE.MeshStandardMaterial({ color: 0x4c7848, roughness: 0.92 })
    );
    slopeMesh.receiveShadow = true;
    mGroup.add(slopeMesh);

    const dummy = new THREE.Object3D();

    // 1) 72 Bậc thang đá cổ leo núi (InstancedMesh)
    const stepCount = 72;
    const stepInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(3.4, 0.22, 0.56),
      this.stoneMat,
      stepCount
    );
    stepInst.receiveShadow = true;
    stepInst.castShadow = true;
    for (let i = 0; i < stepCount; i++) {
      const z = 14.0 - (i / (stepCount - 1)) * 30.0;
      const x = this.getMountainPathX(z);
      const y = this.getMountainHeight(z) - 0.08;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, Math.cos((14 - z) * 0.19) * 0.28, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      stepInst.setMatrixAt(i, dummy.matrix);
    }
    stepInst.instanceMatrix.needsUpdate = true;
    mGroup.add(stepInst);

    // 2) 90 Cây Trúc Rừng xanh rì hai bên đường núi (InstancedMesh)
    const bambooCount = 90;
    const bambooInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.06, 0.085, 4.4, 7),
      new THREE.MeshStandardMaterial({ color: 0x5c9e47, roughness: 0.58 }),
      bambooCount
    );
    bambooInst.castShadow = true;
    for (let i = 0; i < bambooCount; i++) {
      const z = 13.5 - ((i * 1.37) % 30);
      const side = i % 2 === 0 ? -1 : 1;
      const offset = 2.9 + ((i * 0.73) % 5.5);
      const x = this.getMountainPathX(z) + side * offset;
      const y = this.getMountainHeight(z) + Math.max(0, offset - 2.6) * 0.35 + 2.0;
      dummy.position.set(x, y, z);
      dummy.rotation.set(((i % 5) - 2) * 0.03, i * 0.6, side * -0.05);
      dummy.scale.set(1, 0.8 + (i % 4) * 0.16, 1);
      dummy.updateMatrix();
      bambooInst.setMatrixAt(i, dummy.matrix);
    }
    bambooInst.instanceMatrix.needsUpdate = true;
    mGroup.add(bambooInst);

    // 3) 34 Cây Thông Núi (InstancedMesh thân + tán)
    const pineCount = 34;
    const pineTrunkInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.14, 0.22, 2.8, 8),
      this.woodDarkMat,
      pineCount
    );
    const pineCrownInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(1.45, 3.4, 7),
      new THREE.MeshStandardMaterial({ color: 0x2f6339, roughness: 0.82 }),
      pineCount
    );
    pineCrownInst.castShadow = true;
    for (let i = 0; i < pineCount; i++) {
      const z = 12 - (i / pineCount) * 32;
      const side = i % 2 === 0 ? -1 : 1;
      const offset = 5.4 + (i % 5) * 1.65;
      const x = this.getMountainPathX(z) + side * offset;
      const y = this.getMountainHeight(z) + (offset - 2.6) * 0.4;
      const sc = 0.85 + (i % 3) * 0.22;
      dummy.position.set(x, y + 1.3 * sc, z);
      dummy.rotation.set(0, i * 0.9, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      pineTrunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 3.4 * sc, z);
      dummy.updateMatrix();
      pineCrownInst.setMatrixAt(i, dummy.matrix);
    }
    pineTrunkInst.instanceMatrix.needsUpdate = true;
    pineCrownInst.instanceMatrix.needsUpdate = true;
    mGroup.add(pineTrunkInst, pineCrownInst);

    // 4) 30 Cờ Phướn Cầu An sặc sỡ dọc lối leo núi (InstancedMesh)
    const flagCount = 30;
    const flagGeo = new THREE.PlaneGeometry(0.46, 0.56);
    const flagMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.65,
      side: THREE.DoubleSide
    });
    const flagInst = new THREE.InstancedMesh(flagGeo, flagMat, flagCount);
    const flagPalette = [0xe63946, 0xf4a261, 0x2a9d8f, 0x457b9d, 0xffbe0b];
    const tmpColor = new THREE.Color();
    for (let i = 0; i < flagCount; i++) {
      const z = 11.5 - (i / flagCount) * 26;
      const side = i % 2 === 0 ? -1 : 1;
      const x = this.getMountainPathX(z) + side * 2.05;
      const y = this.getMountainHeight(z) + 1.85;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0.08, side * 0.3, 0.12);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      flagInst.setMatrixAt(i, dummy.matrix);
      tmpColor.setHex(flagPalette[i % flagPalette.length]);
      flagInst.setColorAt(i, tmpColor);
    }
    flagInst.instanceMatrix.needsUpdate = true;
    if (flagInst.instanceColor) flagInst.instanceColor.needsUpdate = true;
    mGroup.add(flagInst);

    // Tảng đá phủ rêu hai bên đường núi
    const boulderMat = new THREE.MeshStandardMaterial({ color: 0x6f7a68, roughness: 0.9 });
    for (let b = 0; b < 16; b++) {
      const z = 12 - b * 1.85;
      const side = b % 2 === 0 ? 1 : -1;
      const x = this.getMountainPathX(z) + side * (2.5 + (b % 3) * 0.7);
      const y = this.getMountainHeight(z) + 0.25;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 + (b % 3) * 0.22, 1), boulderMat);
      rock.scale.set(1.25, 0.72, 1.05);
      rock.position.set(x, y, z);
      rock.castShadow = true;
      mGroup.add(rock);
    }

    // Sân đá & Bảo Tháp Đỉnh Núi (z = -17.5, y = 6.6)
    const summitX = this.getMountainPathX(-16.5);
    const summitY = this.getMountainHeight(-16.5);
    const summitDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.8, 0.45, 16),
      this.stoneMat
    );
    summitDeck.position.set(summitX, summitY - 0.2, -16.8);
    summitDeck.receiveShadow = true;
    mGroup.add(summitDeck);

    // Bảo Tháp 3 tầng trên đỉnh núi
    const pagoda = new THREE.Group();
    pagoda.position.set(summitX, summitY, -18.2);
    for (let t = 0; t < 3; t++) {
      const sz = 1.9 - t * 0.42;
      const body = new THREE.Mesh(new THREE.BoxGeometry(sz, 1.05, sz), this.stoneDarkMat);
      body.position.y = 0.55 + t * 1.35;
      body.castShadow = true;
      const roof = this.createCurvedPagodaRoof(sz + 0.85, sz + 0.85, 0.55, 0.45);
      roof.position.y = 1.08 + t * 1.35;
      pagoda.add(body, roof);
    }
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.9, 10), this.goldMat);
    spire.position.y = 4.95;
    pagoda.add(spire);
    mGroup.add(pagoda);

    // Sương mù núi bồng bềnh
    for (let m = 0; m < 12; m++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(1.6 + (m % 3) * 0.5, 10, 8),
        new THREE.MeshBasicMaterial({
          color: 0xf4f8ff,
          transparent: true,
          opacity: 0.22,
          depthWrite: false
        })
      );
      puff.scale.set(2.2, 0.42, 1.5);
      const z = 9 - m * 2.4;
      const y = this.getMountainHeight(z) + 0.7;
      puff.position.set((m % 2 === 0 ? -1 : 1) * 4.5, y, z);
      mGroup.add(puff);
      this.mountainMistPuffs.push({ mesh: puff, baseX: puff.position.x, phase: m * 0.85 });
    }

    // 8 Khóm Thảo Dược Núi phát sáng có thể thu hái dọc đường leo núi
    const herbZs = [9.5, 5.8, 2.2, -1.2, -4.6, -7.8, -11.2, -14.0];
    herbZs.forEach((hz, idx) => {
      const def = WILD_HERB_TYPES[idx % WILD_HERB_TYPES.length];
      const side = idx % 2 === 0 ? -1.45 : 1.45;
      const hx = this.getMountainPathX(hz) + side;
      const hy = this.getMountainHeight(hz);

      const herbGroup = new THREE.Group();
      herbGroup.position.set(hx, hy, hz);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.06, 0.42, 8),
        new THREE.MeshStandardMaterial({ color: 0x3b8f48, roughness: 0.6 })
      );
      stem.position.y = 0.21;
      const blossom = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 1),
        new THREE.MeshStandardMaterial({
          color: def.color,
          emissive: def.color,
          emissiveIntensity: 0.55,
          roughness: 0.25
        })
      );
      blossom.position.y = 0.52;
      const aura = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.48, 20),
        new THREE.MeshBasicMaterial({
          color: def.color,
          transparent: true,
          opacity: 0.65,
          side: THREE.DoubleSide
        })
      );
      aura.rotation.x = -Math.PI / 2;
      aura.position.y = 0.05;
      herbGroup.add(stem, blossom, aura);
      mGroup.add(herbGroup);

      this.herbNodes.push({
        id: `herb_${idx}`,
        def,
        group: herbGroup,
        blossom,
        position: new THREE.Vector3(hx, hy, hz),
        collected: false,
        respawnTimer: 0
      });
    });

    // Miếu Kỳ Ngộ dọc đường leo núi & Đỉnh Tháp Kỳ Ngộ
    const shrine1Z = -2.8;
    const shrine1X = this.getMountainPathX(shrine1Z) - 1.85;
    const shrine1Y = this.getMountainHeight(shrine1Z);
    const miniShrine = this.createStoneLantern(true);
    miniShrine.scale.setScalar(1.35);
    miniShrine.position.set(shrine1X, shrine1Y, shrine1Z);
    mGroup.add(miniShrine);

    // Đài Ngồi Thiền & Thỉnh Kinh Vàng trên Đỉnh Núi (ngay trước Bảo Tháp)
    const summitAltarGroup = new THREE.Group();
    summitAltarGroup.position.set(summitX, summitY, -15.3);
    const sMatBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0xd8b46c, roughness: 0.8 })
    );
    sMatBase.position.y = 0.04;
    const sCushion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.62, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.62 })
    );
    sCushion.position.y = 0.13;
    const sAuraRing = new THREE.Mesh(
      new THREE.RingGeometry(1.05, 1.24, 32),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
    );
    sAuraRing.rotation.x = -Math.PI / 2;
    sAuraRing.position.y = 0.05;
    this.portalRings.push(sAuraRing);

    // Cuộn Kinh Sách Vàng lơ lửng phát sáng trên đỉnh núi
    this.summitSutraGroup = new THREE.Group();
    this.summitSutraGroup.position.set(0, 1.55, -1.2);
    const sutraRoll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.88, 16),
      new THREE.MeshStandardMaterial({
        color: 0xffd54f,
        emissive: 0xd98a00,
        emissiveIntensity: 0.65,
        roughness: 0.25,
        metalness: 0.75
      })
    );
    sutraRoll.rotation.z = Math.PI / 2;
    const sutraHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.028, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0xfff176 })
    );
    this.summitSutraGroup.add(sutraRoll, sutraHalo);

    // Đôi đèn đá đỉnh núi
    [-1.65, 1.65].forEach((lx) => {
      const sl = this.createStoneLantern(true);
      sl.position.set(lx, 0, -0.75);
      summitAltarGroup.add(sl);
    });
    summitAltarGroup.add(sMatBase, sCushion, sAuraRing, this.summitSutraGroup);
    mGroup.add(summitAltarGroup);

    // Cổng trở về Sân Chùa Chính dưới chân núi
    const returnGate = this.createZonePortalGate('🏯 VỀ SÂN CHÙA', 'Quay lại Tịnh Tâm Tự', '#ffd166', 0xf6c453);
    returnGate.position.set(this.getMountainPathX(14.2), 0, 14.8);
    mGroup.add(returnGate);

    this.mountainStations = {
      mountainReturn: {
        id: 'mountainReturn',
        type: 'zone_portal',
        targetZone: 'courtyard',
        label: '🏯 Quay về Sân Chùa Chính',
        position: new THREE.Vector3(this.getMountainPathX(13.6), 0, 13.6),
        lookTarget: new THREE.Vector3(0, 1.4, 15.2),
        radius: 2.3
      },
      encounterMid: {
        id: 'encounterMid',
        type: 'pilgrimage_encounter',
        label: '✨ Hành Hương Kỳ Ngộ (Bia Đá Cổ)',
        position: new THREE.Vector3(shrine1X + 1.1, shrine1Y, shrine1Z),
        lookTarget: new THREE.Vector3(shrine1X, shrine1Y + 1.1, shrine1Z),
        radius: 2.2
      },
      summitMeditate: {
        id: 'summitMeditate',
        type: 'mountain_meditate',
        label: '🪷 Ngồi Thiền Thỉnh Kinh Đỉnh Núi (x2 Thưởng!)',
        position: new THREE.Vector3(summitX, summitY, -15.3),
        lookTarget: new THREE.Vector3(summitX, summitY + 1.8, -18.2),
        radius: 2.4
      },
      encounterSummit: {
        id: 'encounterSummit',
        type: 'pilgrimage_encounter',
        label: '🏔️ Chiêm Bái Bảo Tháp Đỉnh Núi',
        position: new THREE.Vector3(summitX + 1.9, summitY, -16.8),
        lookTarget: new THREE.Vector3(summitX, summitY + 2.2, -18.2),
        radius: 2.0
      }
    };
  }

  // === KHU VỰC 3: CHỢ CHAY CỔNG CHÙA (DÙNG INSTANCEDMESH GIỮ 60FPS) ===
  buildMarketZone() {
    const mk = this.marketGroup;

    // Nền sân gạch chợ chay ấm cúng
    const plazaTex = createCourtyardTileTextures();
    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(26, 0.14, 24),
      new THREE.MeshStandardMaterial({
        map: plazaTex.map,
        bumpMap: plazaTex.bumpMap,
        bumpScale: 0.035,
        color: 0xe6c8a2,
        roughness: 0.8
      })
    );
    plaza.position.set(0, -0.07, 0);
    plaza.receiveShadow = true;
    mk.add(plaza);

    // Thảm cỏ bao quanh chợ
    const marketGrass = new THREE.Mesh(
      new THREE.CircleGeometry(72, 40),
      new THREE.MeshStandardMaterial({ color: 0x6f8c4f, roughness: 0.92 })
    );
    marketGrass.rotation.x = -Math.PI / 2;
    marketGrass.position.y = -0.1;
    mk.add(marketGrass);

    const dummy = new THREE.Object3D();

    // 4 Gian hàng Chợ Chay gỗ mái ngói rực rỡ bao quanh quảng trường
    const stalls = [
      { x: -6.2, z: -5.2, rotY: 0.35, roofColor: 0xc93a2b, title: 'CƠM CHAY & BÁNH BAO' },
      { x: 6.2, z: -5.2, rotY: -0.35, roofColor: 0xd9822b, title: 'THẢO DƯỢC & TRÀ SEN' },
      { x: -6.5, z: 3.4, rotY: Math.PI * 0.42, roofColor: 0x2f855a, title: 'RAU CỦ CỬA THIỀN' },
      { x: 6.5, z: 3.4, rotY: -Math.PI * 0.42, roofColor: 0x9b2c2c, title: 'XÁ LỢI & PHÁP KHÍ' }
    ];

    const postPositions = [];
    const lanternPositions = [];
    const basketPositions = [];

    stalls.forEach((st, idx) => {
      const sg = new THREE.Group();
      sg.position.set(st.x, 0, st.z);
      sg.rotation.y = st.rotY;

      // Quầy gỗ
      const counter = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.95, 1.4), this.woodWarmMat);
      counter.position.set(0, 0.48, 0.35);
      counter.castShadow = true;
      counter.receiveShadow = true;
      sg.add(counter);

      // Mái bạt & ngói truyền thống
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 0.22, 2.8),
        new THREE.MeshStandardMaterial({ color: st.roofColor, roughness: 0.65 })
      );
      awning.position.set(0, 2.75, 0.15);
      awning.rotation.x = 0.16;
      awning.castShadow = true;
      sg.add(awning);

      // Biển hiệu gian hàng
      const stTex = createZoneSignTexture(st.title, 'Chợ Chay Tịnh Tâm', '#ffe082');
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.65, 0.08),
        new THREE.MeshStandardMaterial({ map: stTex, roughness: 0.4 })
      );
      sign.position.set(0, 2.25, 1.05);
      sg.add(sign);

      // Tiểu thương chibi vui tính đứng bán hàng
      const vendor = this.createFellowMonkNPC([0x6b9080, 0xc97b42, 0x5c7fa3, 0xb5534c][idx]);
      vendor.position.set(0, 0.35, -0.52);
      sg.add(vendor);
      this.marketVendorNpcs.push({ mesh: vendor, phase: idx * 1.3 });

      // === BÀY TRÍ MÓN ĂN & HÀNG HÓA 3D BẮT MẮT TRÊN TỪNG QUẦY CHỢ CHAY ===
      const displayGroup = new THREE.Group();
      displayGroup.position.set(0, 0.96, 0.38);
      if (idx === 0) {
        // Quầy 1: Xửng hấp Bánh Bao Chay, 2 Tô Phở Chay nấm & Đĩa Chả Giò Chay vàng giòn
        const steamerMat = new THREE.MeshStandardMaterial({ color: 0xd9a760, roughness: 0.72 });
        const bunMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.48 });
        [-1.35, -0.55].forEach((bx) => {
          const steamer = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.14, 16), steamerMat);
          steamer.position.set(bx, 0.07, 0);
          displayGroup.add(steamer);
          [[-0.1, 0.06], [0.1, 0.06], [0, -0.1]].forEach(([ox, oz]) => {
            const bun = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), bunMat);
            bun.scale.set(1, 0.78, 1);
            bun.position.set(bx + ox, 0.16, oz);
            displayGroup.add(bun);
          });
        });
        // 2 Tô Phở Chay nóng hổi (nước dùng vàng + bánh phở + hành xanh + nấm đông cô)
        [0.42, 1.25].forEach((px) => {
          const bowl = new THREE.Mesh(
            new THREE.CylinderGeometry(0.26, 0.16, 0.16, 16),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
          );
          bowl.position.set(px, 0.08, 0.05);
          const broth = new THREE.Mesh(
            new THREE.CircleGeometry(0.23, 14),
            new THREE.MeshBasicMaterial({ color: 0xf6b93b })
          );
          broth.rotation.x = -Math.PI / 2;
          broth.position.set(px, 0.155, 0.05);
          const mush = new THREE.Mesh(
            new THREE.SphereGeometry(0.065, 10, 8),
            new THREE.MeshStandardMaterial({ color: 0x6b3e26 })
          );
          mush.scale.set(1.1, 0.5, 1.1);
          mush.position.set(px - 0.06, 0.17, 0.02);
          const herbLeaf = new THREE.Mesh(
            new THREE.BoxGeometry(0.11, 0.02, 0.05),
            new THREE.MeshStandardMaterial({ color: 0x22c55e })
          );
          herbLeaf.position.set(px + 0.07, 0.17, 0.08);
          displayGroup.add(bowl, broth, mush, herbLeaf);
        });
      } else if (idx === 1) {
        // Quầy 2: Lọ Thảo Dược Linh Chi/Sâm/Hoa Cúc & Ấm Trà Sen đất nung
        [
          [-1.3, 0xef4444],
          [-0.65, 0x22c55e],
          [0.0, 0xfacc15]
        ].forEach(([jx, col]) => {
          const jar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.18, 0.36, 14),
            new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.1 })
          );
          jar.position.set(jx, 0.18, 0);
          const fill = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.14, 0.24, 12),
            new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.22 })
          );
          fill.position.set(jx, 0.13, 0);
          const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 14), this.woodDarkMat);
          lid.position.set(jx, 0.38, 0);
          displayGroup.add(jar, fill, lid);
        });
        // Bộ ấm chén trà sen
        const pot = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 14, 12),
          new THREE.MeshStandardMaterial({ color: 0x9c4221, roughness: 0.38 })
        );
        pot.position.set(0.85, 0.16, 0);
        displayGroup.add(pot);
        [1.25, 1.48].forEach((cx) => {
          const cup = new THREE.Mesh(
            new THREE.CylinderGeometry(0.07, 0.055, 0.09, 10),
            new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.3 })
          );
          cup.position.set(cx, 0.05, 0.1);
          displayGroup.add(cup);
        });
      } else if (idx === 2) {
        // Quầy 3: Mẹt rau củ tươi rực rỡ (Cà rốt cam, Cà chua đỏ, Cà tím, Cải xanh, Ngô vàng)
        const vegGroups = [
          { x: -1.35, color: 0xf97316, type: 'cone' },
          { x: -0.45, color: 0xef4444, type: 'sphere' },
          { x: 0.45, color: 0x7e22ce, type: 'capsule' },
          { x: 1.35, color: 0x22c55e, type: 'sphere' }
        ];
        vegGroups.forEach((vg) => {
          const tray = new THREE.Mesh(
            new THREE.CylinderGeometry(0.36, 0.28, 0.08, 14),
            new THREE.MeshStandardMaterial({ color: 0xc28e50, roughness: 0.8 })
          );
          tray.position.set(vg.x, 0.04, 0);
          displayGroup.add(tray);
          const vMat = new THREE.MeshStandardMaterial({ color: vg.color, roughness: 0.45 });
          for (let v = 0; v < 4; v++) {
            const a = (v / 4) * Math.PI * 2;
            const geo =
              vg.type === 'cone'
                ? new THREE.ConeGeometry(0.06, 0.22, 8)
                : vg.type === 'capsule'
                ? new THREE.CapsuleGeometry(0.06, 0.12, 6, 8)
                : new THREE.SphereGeometry(0.09, 10, 10);
            const item = new THREE.Mesh(geo, vMat);
            item.position.set(vg.x + Math.cos(a) * 0.12, 0.13, Math.sin(a) * 0.12);
            item.rotation.z = vg.type === 'cone' ? 1.1 : 0.3;
            displayGroup.add(item);
          }
        });
      } else {
        // Quầy 4: Pháp khí & Xá Lợi phát sáng (Mõ mini vàng, Chuỗi tràng hạt, Ngọc Xá Lợi)
        const padMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.65 });
        [-1.15, 0, 1.15].forEach((px, pIdx) => {
          const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.56), padMat);
          cushion.position.set(px, 0.04, 0);
          displayGroup.add(cushion);
          if (pIdx === 0) {
            const miniMo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), this.goldMat);
            miniMo.scale.set(1.15, 0.85, 1);
            miniMo.position.set(px, 0.2, 0);
            displayGroup.add(miniMo);
          } else if (pIdx === 1) {
            const sarira = new THREE.Mesh(
              new THREE.OctahedronGeometry(0.18, 1),
              new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
            );
            sarira.position.set(px, 0.28, 0);
            displayGroup.add(sarira);
          } else {
            const beads = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 18), this.goldMat);
            beads.rotation.x = Math.PI / 2;
            beads.position.set(px, 0.13, 0);
            displayGroup.add(beads);
          }
        });
      }
      sg.add(displayGroup);

      mk.add(sg);

      // Thu thập tọa độ cột gỗ, đèn lồng, rổ rau củ để gom thành InstancedMesh
      const cosR = Math.cos(st.rotY);
      const sinR = Math.sin(st.rotY);
      const toWorld = (lx, ly, lz) => new THREE.Vector3(
        st.x + lx * cosR + lz * sinR,
        ly,
        st.z - lx * sinR + lz * cosR
      );
      [[-2.0, -0.8], [2.0, -0.8], [-2.0, 1.0], [2.0, 1.0]].forEach(([px, pz]) => {
        postPositions.push(toWorld(px, 1.38, pz));
      });
      [-1.6, 0, 1.6].forEach((lx) => {
        lanternPositions.push(toWorld(lx, 2.25, 1.25));
      });
      [-1.4, -0.5, 0.5, 1.4].forEach((bx) => {
        basketPositions.push(toWorld(bx, 1.08, 0.45));
      });
    });

    // Thêm dây đèn lồng treo ngang giữa quảng trường chợ
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      lanternPositions.push(new THREE.Vector3(Math.cos(a) * 3.8, 3.2, Math.sin(a) * 3.8 - 0.8));
    }

    // InstancedMesh 1: Cột gỗ gian hàng
    const postInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.09, 0.11, 2.75, 8),
      this.woodDarkMat,
      postPositions.length
    );
    postPositions.forEach((p, i) => {
      dummy.position.copy(p);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postInst.setMatrixAt(i, dummy.matrix);
    });
    postInst.instanceMatrix.needsUpdate = true;
    mk.add(postInst);

    // InstancedMesh 2: Đèn lồng Hội An sáng rực khắp Chợ Chay
    const lanternInst = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.22, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      lanternPositions.length
    );
    const lColors = [0xff595e, 0xffca3a, 0xff924c, 0x8ac926];
    const tmpCol = new THREE.Color();
    lanternPositions.forEach((p, i) => {
      dummy.position.copy(p);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.95, 1.2, 0.95);
      dummy.updateMatrix();
      lanternInst.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(lColors[i % lColors.length]);
      lanternInst.setColorAt(i, tmpCol);
    });
    lanternInst.instanceMatrix.needsUpdate = true;
    if (lanternInst.instanceColor) lanternInst.instanceColor.needsUpdate = true;
    mk.add(lanternInst);

    // InstancedMesh 3: Mẹt bánh chay, hoa quả & thảo dược trên quầy
    const basketInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.18, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }),
      basketPositions.length
    );
    const bColors = [0x80b918, 0xf4a261, 0xe76f51, 0xffd166, 0x52b788];
    basketPositions.forEach((p, i) => {
      dummy.position.copy(p);
      dummy.rotation.set(0, i * 0.5, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      basketInst.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(bColors[i % bColors.length]);
      basketInst.setColorAt(i, tmpCol);
    });
    basketInst.instanceMatrix.needsUpdate = true;
    if (basketInst.instanceColor) basketInst.instanceColor.needsUpdate = true;
    mk.add(basketInst);

    // Sạp Trung Tâm "Chợ Chay Thập Phương" để mở Shop Chợ Chay
    const centerBooth = new THREE.Group();
    centerBooth.position.set(0, 0, -1.6);
    const centerTable = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.72, 12), this.stoneMat);
    centerTable.position.y = 0.36;
    const centerUmbrellaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 10), this.woodDarkMat);
    centerUmbrellaPole.position.y = 1.6;
    const centerUmbrella = new THREE.Mesh(
      new THREE.ConeGeometry(2.4, 0.9, 10),
      new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.55 })
    );
    centerUmbrella.position.y = 3.25;
    const marketGlowLight = new THREE.PointLight(0xffb74d, 2.2, 18);
    marketGlowLight.position.set(0, 2.6, 0);
    centerBooth.add(centerTable, centerUmbrellaPole, centerUmbrella, marketGlowLight);
    mk.add(centerBooth);

    // Bếp Chay Lửa Hồng (Khu Nấu Ăn Mini-game ngay bên trái quảng trường Chợ Chay!)
    const kitchenBooth = new THREE.Group();
    kitchenBooth.position.set(-3.9, 0, -0.5);

    const hearthBase = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.88, 1.35),
      new THREE.MeshStandardMaterial({ color: 0x8f4d36, roughness: 0.85 })
    );
    hearthBase.position.y = 0.44;
    hearthBase.castShadow = true;
    hearthBase.receiveShadow = true;

    const fireGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.34, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xff6b1a })
    );
    fireGlow.position.set(-0.35, 0.32, 0.69);

    // Chảo gang lớn đảo rau củ & Nồi nước dùng nấm nghi ngút khói
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x2a2d34, roughness: 0.42, metalness: 0.72 });
    const wok = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 14, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), ironMat);
    wok.position.set(-0.42, 1.15, 0);
    const wokVeggies = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.28, 0.12, 14),
      new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.65 })
    );
    wokVeggies.position.set(-0.42, 0.96, 0);

    const soupPot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.42, 16), this.bronzeMat);
    soupPot.position.set(0.54, 1.08, 0);
    const broth = new THREE.Mesh(
      new THREE.CircleGeometry(0.32, 16),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    broth.rotation.x = -Math.PI / 2;
    broth.position.set(0.54, 1.295, 0);

    // Biển hiệu "BẾP CHAY TỊNH TÂM" trên mái nhỏ
    const kSignTex = createZoneSignTexture('🍳 BẾP CHAY', 'Vào Bếp Nấu Món Chay!', '#86efac');
    const kSign = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.58, 0.08),
      new THREE.MeshStandardMaterial({ map: kSignTex, roughness: 0.38 })
    );
    kSign.position.set(0, 2.35, 0.35);
    [-1.0, 1.0].forEach((px) => {
      const kp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.4, 8), this.woodDarkMat);
      kp.position.set(px, 1.2, -0.5);
      kitchenBooth.add(kp);
    });

    this.kitchenFireLight = new THREE.PointLight(0xff7b29, 1.8, 9);
    this.kitchenFireLight.position.set(-0.35, 1.15, 0.6);

    // Hạt hơi nước & khói thơm nghi ngút bốc lên từ chảo & nồi nước dùng
    for (let s = 0; s < 10; s++) {
      const sp = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfffbeb, transparent: true, opacity: 0.32, depthWrite: false })
      );
      const sx = s % 2 === 0 ? -0.42 : 0.54;
      sp.position.set(sx, 1.3 + s * 0.14, 0);
      kitchenBooth.add(sp);
      this.marketSteamPuffs.push({ mesh: sp, baseX: sx, offset: s * 0.35 });
    }

    kitchenBooth.add(hearthBase, fireGlow, wok, wokVeggies, soupPot, broth, kSign, this.kitchenFireLight);
    mk.add(kitchenBooth);

    // === 2 BÀN ĂN GỖ NGOÀI TRỜI CÓ KHÁCH NGỒI THƯỞNG THỨC PHỞ CHAY & BÁNH BAO ===
    [
      { x: 4.1, z: -0.6 },
      { x: 4.2, z: 5.1 }
    ].forEach((tbl, tIdx) => {
      const tg = new THREE.Group();
      tg.position.set(tbl.x, 0, tbl.z);
      const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 18), this.woodWarmMat);
      tTop.position.y = 0.68;
      tTop.castShadow = true;
      const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.66, 12), this.woodDarkMat);
      tLeg.position.y = 0.33;
      tg.add(tTop, tLeg);

      // 2 Tô phở chay + 1 đĩa bánh bao ngay trên bàn ăn
      [[-0.36, 0.12], [0.36, -0.14]].forEach(([bx, bz]) => {
        const bowl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.12, 0.11, 12),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
        );
        bowl.position.set(bx, 0.77, bz);
        const soup = new THREE.Mesh(new THREE.CircleGeometry(0.15, 10), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
        soup.rotation.x = -Math.PI / 2;
        soup.position.set(bx, 0.83, bz);
        tg.add(bowl, soup);
      });

      // 2 ghế đẩu & 1 thực khách chibi đang gật gù thưởng thức món chay
      [-1.15, 1.15].forEach((sx, sIdx) => {
        const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.42, 12), this.woodDarkMat);
        stool.position.set(sx, 0.21, 0);
        tg.add(stool);
        if (sIdx === tIdx % 2) {
          const diner = this.createFellowMonkNPC(tIdx === 0 ? 0xe11d48 : 0x0284c7);
          diner.position.set(sx, 0.34, 0);
          diner.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
          tg.add(diner);
          this.marketVendorNpcs.push({ mesh: diner, phase: 2.5 + tIdx });
        }
      });
      mk.add(tg);
    });

    // === DÂY CỜ LỄ HỘI CHÉO QUẢNG TRƯỜNG CHỢ CHAY (INSTANCEDMESH) ===
    const buntingCount = 36;
    const buntingInst = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.18, 0.34, 3),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
      buntingCount
    );
    const buntColors = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0xff924c];
    for (let i = 0; i < buntingCount; i++) {
      const half = i < 18 ? 0 : 1;
      const frac = (i % 18) / 17;
      const x = half === 0 ? -7.0 + frac * 14.0 : -7.0 + frac * 14.0;
      const z = half === 0 ? -5.0 + frac * 8.8 : 3.8 - frac * 8.8;
      const sag = Math.sin(frac * Math.PI) * 0.65;
      dummy.position.set(x, 3.85 - sag, z);
      dummy.rotation.set(Math.PI, frac * 0.8, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      buntingInst.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(buntColors[i % buntColors.length]);
      buntingInst.setColorAt(i, tmpCol);
    }
    buntingInst.instanceMatrix.needsUpdate = true;
    if (buntingInst.instanceColor) buntingInst.instanceColor.needsUpdate = true;
    mk.add(buntingInst);

    // === 7 KHÁCH ĐI CHỢ 3D SINH ĐỘNG DẠO QUANH CÁC GIAN HÀNG & TRÒ CHUYỆN ===
    const shopperConfigs = [
      { name: 'Cô Ba Chợ Chay', shirt: 0xec4899, line: '🍜 Phở chay thơm nức mũi!', wp: [[-4.2, -2.5], [2.4, -3.2], [2.8, 2.2], [-3.8, 3.0]] },
      { name: 'Bác Tư Trồng Rau', shirt: 0x16a34a, line: '🥬 Rau núi hôm nay tươi quá!', wp: [[-4.5, 4.2], [-4.2, -1.8], [0.5, 3.8]] },
      { name: 'Bạn Minh Sinh Viên', shirt: 0x3b82f6, line: '🥟 Cho 2 bánh bao nóng nhé!', wp: [[-3.4, -3.5], [0.4, 2.6], [-2.8, 5.4]] },
      { name: 'Chị Lan Trà Đạo', shirt: 0xd97706, line: '🍵 Trà sen ở đây chuẩn vị!', wp: [[4.0, -3.4], [1.8, 1.4], [5.2, 2.8]] },
      { name: 'Chú Hùng Hành Hương', shirt: 0x7c3aed, line: '📿 Xá lợi phát sáng đẹp ghê!', wp: [[4.6, 3.8], [3.5, -2.2], [-1.2, 4.8]] },
      { name: 'Bé Na Đi Chợ', shirt: 0xf43f5e, line: '🍲 Mùi lẩu nấm thơm quá đi!', wp: [[-2.4, 2.2], [-4.6, 1.2], [1.6, 5.2]] },
      { name: 'Anh Tuấn IT', shirt: 0x0ea5e9, line: '🙏 Ăn chay cho hết bug!', wp: [[2.6, 4.4], [-1.8, 2.6], [3.6, -2.8]] }
    ];
    shopperConfigs.forEach((cfg, idx) => {
      const npc = new THREE.Group();
      const bodyWrap = new THREE.Group();
      npc.add(bodyWrap);

      const shirtMat = new THREE.MeshStandardMaterial({ color: cfg.shirt, roughness: 0.6 });
      const pantsMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c7ac, roughness: 0.52 });

      const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.36, 12), pantsMat);
      legs.position.y = 0.18;
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.46, 14), shirtMat);
      torso.position.y = 0.56;
      torso.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), skinMat);
      head.position.y = 1.04;
      head.castShadow = true;
      const hat = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.22, 14),
        new THREE.MeshStandardMaterial({ color: idx % 2 === 0 ? 0xe9c46a : 0x3d271d, roughness: 0.7 })
      );
      hat.position.y = 1.32;
      bodyWrap.add(legs, torso, head, hat);

      // Bong bóng trò chuyện sinh động trên đầu một nửa số khách đi chợ
      if (idx < 4) {
        const bTex = createPilgrimBubbleTexture(cfg.name, cfg.line);
        const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: bTex, transparent: true, depthWrite: false }));
        spr.scale.set(2.15, 0.65, 1);
        spr.position.set(0, 1.98, 0);
        npc.add(spr);
      }

      npc.position.set(cfg.wp[0][0], 0, cfg.wp[0][1]);
      mk.add(npc);
      this.marketShoppers.push({
        mesh: npc,
        bodyWrap,
        waypoints: cfg.wp,
        wpIndex: 1 % cfg.wp.length,
        waitTimer: idx * 0.6,
        speed: 1.35 + (idx % 3) * 0.25,
        phase: idx * 1.1
      });
    });

    // Cổng trở về Sân Chùa Chính
    const returnGate = this.createZonePortalGate('🏯 VỀ SÂN CHÙA', 'Quay lại Tịnh Tâm Tự', '#ffd166', 0xf6c453);
    returnGate.position.set(0, 0, 10.2);
    mk.add(returnGate);

    this.marketStations = {
      marketCounter: {
        id: 'marketCounter',
        type: 'market_shop',
        label: '🥬 Mở Sạp Chợ Chay (Đổi Công Đức & Thảo Dược)',
        position: new THREE.Vector3(0, 0, 0.85),
        lookTarget: new THREE.Vector3(0, 1.2, -1.6),
        radius: 2.55
      },
      marketKitchen: {
        id: 'marketKitchen',
        type: 'market_cook',
        label: '🍳 Vào Bếp Nấu Món Chay (Mini-game)',
        position: new THREE.Vector3(-3.9, 0, 1.25),
        lookTarget: new THREE.Vector3(-3.9, 1.1, -0.5),
        radius: 2.35
      },
      marketReturn: {
        id: 'marketReturn',
        type: 'zone_portal',
        targetZone: 'courtyard',
        label: '🏯 Quay về Sân Chùa Chính',
        position: new THREE.Vector3(0, 0, 8.8),
        lookTarget: new THREE.Vector3(0, 1.4, 10.4),
        radius: 2.4
      }
    };
  }

  setActiveZone(zoneId) {
    this.activeZone = zoneId;
    this.courtyardGroup.visible = zoneId === 'courtyard';
    this.mountainGroup.visible = zoneId === 'mountain';
    this.marketGroup.visible = zoneId === 'market';
  }

  getNearestHerb(playerPos) {
    if (this.activeZone !== 'mountain') return null;
    let best = null;
    let bestDist = Infinity;
    for (const h of this.herbNodes) {
      if (h.collected) continue;
      const d = Math.hypot(playerPos.x - h.position.x, playerPos.z - h.position.z);
      if (d <= 2.1 && d < bestDist) {
        best = h;
        bestDist = d;
      }
    }
    return best;
  }

  collectHerbNode(herbNode) {
    if (!herbNode || herbNode.collected) return;
    herbNode.collected = true;
    herbNode.respawnTimer = 18.0;
    herbNode.group.visible = false;
  }

  // Hiệu ứng vòng hào quang & khói nhang khi Vái Lạy Siêu Nhân Kinh Tế
  triggerAltarBlessingWave() {
    const center = this.shrineWorldPos || new THREE.Vector3(0, 1.8, -6.9);
    for (let i = 0; i < 2; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.45, 0.72, 36),
        new THREE.MeshBasicMaterial({
          color: i === 0 ? 0xffe57f : 0x6bff95,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(center.x, 0.85 + i * 0.35, -4.4);
      this.vfxGroup.add(ring);
      this.altarBlessingRings.push({ mesh: ring, age: 0, delay: i * 0.18 });
    }
  }

  // Hiệu ứng Sóng Xung Kích Vàng & Mưa Quả Cầu Công Đức cho sự kiện Xả Stress Deadline 15s
  spawnStressShockwave(pos) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.82, 40),
      new THREE.MeshBasicMaterial({
        color: 0xffe066,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, pos.y + 0.14, pos.z);
    this.vfxGroup.add(ring);
    this.stressShockwaves.push({ mesh: ring, age: 0 });
  }

  spawnRainMeritOrb(aroundPos) {
    const orb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 1),
      new THREE.MeshBasicMaterial({ color: 0xffd54f, transparent: true, opacity: 0.96 })
    );
    const ox = aroundPos.x + (Math.random() - 0.5) * 9.5;
    const oz = aroundPos.z + (Math.random() - 0.5) * 9.5;
    const groundY = this.getGroundHeight(ox, oz);
    orb.position.set(ox, groundY + 6.5 + Math.random() * 2.5, oz);
    this.vfxGroup.add(orb);
    this.rainMeritOrbs.push({
      mesh: orb,
      groundY,
      vy: -(5.2 + Math.random() * 2.6),
      age: 0,
      landed: false
    });
  }

  buildAmbientParticles() {
    // Hạt bụi nắng vàng lơ lửng trong không gian sân chùa
    const count = 90;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = 0.4 + Math.random() * 5.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 24 + 1.5;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xffe8a3,
      size: 0.09,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.skyGroup.add(this.dustPoints);

    // Đom Đóm Đêm Trăng Rằm tự động phát sáng khi trời tối
    const ffCount = 65;
    const nGeo = new THREE.BufferGeometry();
    const nPos = new Float32Array(ffCount * 3);
    for (let i = 0; i < ffCount; i++) {
      nPos[i * 3] = (Math.random() - 0.5) * 24 - 1.5;
      nPos[i * 3 + 1] = 0.45 + Math.random() * 3.4;
      nPos[i * 3 + 2] = (Math.random() - 0.5) * 20 + 1.0;
    }
    nGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
    this.nightFirefliesMat = new THREE.PointsMaterial({
      color: 0xffe97d,
      size: 0.19,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    this.nightFireflies = new THREE.Points(nGeo, this.nightFirefliesMat);
    this.skyGroup.add(this.nightFireflies);

    // Mưa Rơi Nhẹ 3D (320 tia mưa mảnh rơi chéo êm dịu trong chế độ Mưa Nhẹ & Trăng Sao)
    const rainCount = 320;
    const rainPositions = new Float32Array(rainCount * 6);
    this.rainSpeeds = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      const rx = (Math.random() - 0.5) * 44;
      const ry = Math.random() * 18;
      const rz = (Math.random() - 0.5) * 42 + 4;
      const len = 0.45 + Math.random() * 0.35;
      rainPositions[i * 6] = rx;
      rainPositions[i * 6 + 1] = ry;
      rainPositions[i * 6 + 2] = rz;
      rainPositions[i * 6 + 3] = rx - 0.08;
      rainPositions[i * 6 + 4] = ry - len;
      rainPositions[i * 6 + 5] = rz + 0.04;
      this.rainSpeeds[i] = 11 + Math.random() * 5;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    this.rainMat = new THREE.LineBasicMaterial({
      color: 0xcbe3ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    this.rainStreaks = new THREE.LineSegments(rainGeo, this.rainMat);
    this.rainStreaks.visible = false;
    this.rainRippleTimer = 0;
    this.skyGroup.add(this.rainStreaks);
  }

  setTimeMode(mode) {
    this.timeMode = mode; // 'dawn' | 'sunset' | 'night' | 'rain' | 'auto'
  }

  getTimeLabel() {
    if (this.timeMode === 'auto') return '🔄 Chu Kỳ';
    return TIME_PRESETS[this.timeMode]?.label || '🌇 Hoàng Hôn';
  }

  updateDayNightCycle(dt) {
    let targetTop, targetMid, targetHor, targetFog, targetSunCol, targetSunPos, targetHemiSky, targetHemiGnd;
    let targetSunInt, targetHemiInt, targetFillInt, targetNight;

    if (this.timeMode === 'auto') {
      // Chu kỳ liên tục 90 giây qua Bình Minh -> Hoàng Hôn -> Đêm Trăng Rằm
      this.autoCycleClock = (this.autoCycleClock + dt / 90) % 1;
      const c = this.autoCycleClock;
      let a, b, t;
      if (c < 0.333) {
        a = TIME_PRESETS.dawn;
        b = TIME_PRESETS.sunset;
        t = c / 0.333;
      } else if (c < 0.666) {
        a = TIME_PRESETS.sunset;
        b = TIME_PRESETS.night;
        t = (c - 0.333) / 0.333;
      } else {
        a = TIME_PRESETS.night;
        b = TIME_PRESETS.dawn;
        t = (c - 0.666) / 0.334;
      }
      targetTop = this._tmpColorTop.copy(a.top).lerp(b.top, t);
      targetMid = this._tmpColorMid.copy(a.mid).lerp(b.mid, t);
      targetHor = this._tmpColorHor.copy(a.horizon).lerp(b.horizon, t);
      targetFog = this._tmpColorFog.copy(a.fog).lerp(b.fog, t);
      targetSunCol = this._tmpColorSun.copy(a.sunColor).lerp(b.sunColor, t);
      targetSunPos = this._tmpVecSunPos.copy(a.sunPos).lerp(b.sunPos, t);
      targetHemiSky = this._tmpColorHemiSky.copy(a.hemiSky).lerp(b.hemiSky, t);
      targetHemiGnd = this._tmpColorHemiGnd.copy(a.hemiGround).lerp(b.hemiGround, t);
      targetSunInt = a.sunIntensity + (b.sunIntensity - a.sunIntensity) * t;
      targetHemiInt = a.hemiIntensity + (b.hemiIntensity - a.hemiIntensity) * t;
      targetFillInt = a.fillIntensity + (b.fillIntensity - a.fillIntensity) * t;
      targetNight = a.nightFactor + (b.nightFactor - a.nightFactor) * t;
    } else {
      const p = TIME_PRESETS[this.timeMode] || TIME_PRESETS.sunset;
      targetTop = p.top;
      targetMid = p.mid;
      targetHor = p.horizon;
      targetFog = p.fog;
      targetSunCol = p.sunColor;
      targetSunPos = p.sunPos;
      targetHemiSky = p.hemiSky;
      targetHemiGnd = p.hemiGround;
      targetSunInt = p.sunIntensity;
      targetHemiInt = p.hemiIntensity;
      targetFillInt = p.fillIntensity;
      targetNight = p.nightFactor;
    }

    const s = Math.min(1, dt * 2.4);
    this.skyDome.material.uniforms.uTopColor.value.lerp(targetTop, s);
    this.skyDome.material.uniforms.uMidColor.value.lerp(targetMid, s);
    this.skyDome.material.uniforms.uHorizonColor.value.lerp(targetHor, s);
    this.scene.fog.color.lerp(targetFog, s);
    this.sunLight.color.lerp(targetSunCol, s);
    this.sunLight.position.lerp(targetSunPos, s);
    this.sunLight.intensity += (targetSunInt - this.sunLight.intensity) * s;
    this.hemiLight.color.lerp(targetHemiSky, s);
    this.hemiLight.groundColor.lerp(targetHemiGnd, s);
    this.hemiLight.intensity += (targetHemiInt - this.hemiLight.intensity) * s;
    this.fillLight.intensity += (targetFillInt - this.fillLight.intensity) * s;
    this.currentNightFactor += (targetNight - this.currentNightFactor) * s;

    const nf = this.currentNightFactor;
    // Mặt trời lặn, Trăng Rằm & Sao sáng lên mượt mà
    this.sunDisc.material.opacity = Math.max(0, 1 - nf * 1.45);
    this.moonDiscMat.opacity = Math.max(0, (nf - 0.35) / 0.65);
    this.moonHaloMat.opacity = Math.max(0, (nf - 0.35) / 0.65) * 0.32;
    this.starsMat.opacity = Math.max(0, (nf - 0.4) / 0.6) * (0.78 + Math.sin(this.time * 2.4) * 0.18);
    if (this.mountainMat) {
      this.mountainMat.color.setHex(nf > 0.55 ? 0x263554 : 0xc5a88e);
    }

    // Tự động thắp sáng Đèn Đá, Chánh Điện, Hoa Đăng Hồ Sen & Đom Đóm khi vào đêm
    const flicker = 0.92 + Math.sin(this.time * 7.5) * 0.08;
    this.stoneLanternCores.forEach((mat) => {
      mat.emissiveIntensity = 0.3 + nf * 2.1 * flicker;
    });
    this.stoneLanternLights.forEach((light) => {
      light.intensity = nf * 1.85 * flicker;
    });
    if (this.altarLight) this.altarLight.intensity = 2.0 + nf * 2.2;
    if (this.verandaNightLight) this.verandaNightLight.intensity = 0.3 + nf * 2.3;
    if (this.pondNightLight) this.pondNightLight.intensity = nf * 2.1 * flicker;

    this.lotusCandles.forEach((c) => {
      c.group.position.x = c.baseX + Math.sin(this.time * 0.55 + c.phase) * 0.14;
      c.group.position.z = c.baseZ + Math.cos(this.time * 0.48 + c.phase) * 0.12;
      c.group.position.y = 0.075 + Math.sin(this.time * 2.1 + c.phase) * 0.012;
      const lit = c.alwaysLit ? Math.max(0.75, nf) : nf;
      c.cupMat.emissiveIntensity = 0.12 + lit * 1.45;
      c.flameMat.opacity = Math.min(1, lit * 1.35);
      c.glowMat.opacity = lit * 0.42 * flicker;
    });

    if (this.nightFireflies && this.nightFirefliesMat) {
      this.nightFireflies.rotation.y = this.time * 0.09;
      this.nightFireflies.position.y = Math.sin(this.time * 1.2) * 0.22;
      this.nightFirefliesMat.opacity = Math.max(0, (nf - 0.3) / 0.7) * (0.72 + Math.sin(this.time * 3.6) * 0.25);
    }

    // Đám mây 3D trôi nhẹ & đổi màu theo buổi (tái sử dụng Color không tạo rác bộ nhớ)
    if (this.cloudMat) {
      const cloudCol = nf > 0.55 ? this._cloudNightCol : this._cloudDayCol;
      this.cloudMat.color.lerp(cloudCol, s);
    }
    this.cloudGroups.forEach((cg) => {
      cg.position.x += cg.userData.speed * dt;
      if (cg.position.x > 52) cg.position.x = -52;
    });

    // Cập nhật hiệu ứng Mưa Rơi Nhẹ & gợn nước Hồ Sen
    if (this.rainStreaks && this.rainMat) {
      const isRain = this.timeMode === 'rain';
      const targetRainOp = isRain ? 0.52 : 0.0;
      this.rainMat.opacity += (targetRainOp - this.rainMat.opacity) * Math.min(1, dt * 3.5);
      this.rainStreaks.visible = this.rainMat.opacity > 0.015;

      if (this.rainStreaks.visible) {
        const attr = this.rainStreaks.geometry.attributes.position;
        const arr = attr.array;
        const count = this.rainSpeeds.length;
        for (let i = 0; i < count; i++) {
          const drop = this.rainSpeeds[i] * dt;
          const idx = i * 6;
          arr[idx + 1] -= drop;
          arr[idx + 4] -= drop;
          arr[idx] -= drop * 0.06;
          arr[idx + 3] -= drop * 0.06;
          if (arr[idx + 1] < 0.2) {
            const rx = (Math.random() - 0.5) * 44;
            const ry = 14 + Math.random() * 6;
            const rz = (Math.random() - 0.5) * 42 + 4;
            const len = 0.45 + Math.random() * 0.35;
            arr[idx] = rx;
            arr[idx + 1] = ry;
            arr[idx + 2] = rz;
            arr[idx + 3] = rx - 0.08;
            arr[idx + 4] = ry - len;
            arr[idx + 5] = rz + 0.04;
          }
        }
        attr.needsUpdate = true;

        // Thả gợn nước mưa li ti trên mặt Hồ Sen
        this.rainRippleTimer -= dt;
        if (this.rainRippleTimer <= 0 && this.pondGroup && this.activeZone === 'courtyard') {
          this.rainRippleTimer = 0.28 + Math.random() * 0.25;
          const ang = Math.random() * Math.PI * 2;
          const rad = Math.random() * 3.1;
          const rip = new THREE.Mesh(
            new THREE.RingGeometry(0.08, 0.14, 20),
            new THREE.MeshBasicMaterial({
              color: 0xdff2ff,
              transparent: true,
              opacity: 0.55,
              side: THREE.DoubleSide
            })
          );
          rip.rotation.x = -Math.PI / 2;
          rip.position.set(Math.cos(ang) * rad, 0.088, Math.sin(ang) * rad);
          this.pondGroup.add(rip);
          this.waterRipples.push({ mesh: rip, age: 0.35 });
        }
      }
    }
  }

  applyUnlocks(unlockedSet) {
    const hasRoyalKoi = unlockedSet.has('koi_fish');
    this.koiFishList.forEach((k, idx) => {
      k.mesh.visible = hasRoyalKoi || idx < 4;
    });
    this.lanternUpgradeGroup.visible = unlockedSet.has('lanterns');

    const hasBurner = unlockedSet.has('incense_burner');
    this.incenseUpgradeGroup.visible = hasBurner;

    this.sacredTreeUpgradeGroup.visible = unlockedSet.has('sacred_tree');
    if (this.stoneLionsUpgradeGroup) this.stoneLionsUpgradeGroup.visible = unlockedSet.has('stone_lions');
    if (this.fountainUpgradeGroup) this.fountainUpgradeGroup.visible = unlockedSet.has('golden_lotus_fountain');
    if (this.cherryBlossomUpgradeGroup) this.cherryBlossomUpgradeGroup.visible = unlockedSet.has('cherry_blossoms');
    if (this.roofHaloUpgradeGroup) this.roofHaloUpgradeGroup.visible = unlockedSet.has('jade_bell_tower');
    const hasDragonGate = unlockedSet.has('dragon_gate');
    if (this.dragonGateUpgradeGroup) this.dragonGateUpgradeGroup.visible = hasDragonGate;
    if (this.tamQuanGateGroup) this.tamQuanGateGroup.visible = !hasDragonGate;
  }

  // Hiệu ứng rung Mõ khi gõ
  pulseWoodenFish() {
    if (!this.woodenFishMesh) return;
    this.woodenFishMesh.scale.set(1.16, 0.88, 1.16);
  }

  // Hiệu ứng vung Chày Kình và sóng âm vàng khi thỉnh Đại Hồng Chung
  triggerBellToll() {
    this.bellSwingTimer = 0.95;

    const ringGeo = new THREE.RingGeometry(0.55, 0.72, 40);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffd56b,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(8.2, 1.65, 1.2);
    this.group.add(ring);
    this.bellRipples.push({ mesh: ring, age: 0 });
  }

  // Tính độ cao mặt đất mượt mà theo từng khu vực (Sân Chùa / Đường Leo Núi / Chợ Chay)
  getGroundHeight(x, z) {
    if (this.activeZone === 'mountain') {
      return this.getMountainHeight(z);
    }
    if (this.activeZone === 'market') {
      return 0;
    }

    // Hiên Chánh Điện (z: -11 .. -4.8, x: -6.0 .. 6.0) + cầu thang dẫn lên (z: -4.8 .. -3.5)
    if (x > -6.0 && x < 6.0 && z < -4.75 && z > -11.4) {
      return 0.65;
    }
    if (x > -2.1 && x < 2.1 && z >= -4.75 && z <= -3.45) {
      const t = (z - -3.45) / (-4.75 - -3.45); // 0 ở chân thang -> 1 ở hiên
      return Math.max(0, Math.min(0.65, t * 0.65));
    }

    // Nền Gác Chuông (x: 5.8 .. 10.5, z: -1.1 .. 3.5)
    if (x >= 5.9 && x <= 10.5 && z >= -1.1 && z <= 3.5) {
      return 0.36;
    }
    if (x >= 5.3 && x < 5.9 && z >= 0.1 && z <= 2.3) {
      const t = (x - 5.3) / 0.6;
      return t * 0.36;
    }

    // Sàn gỗ Ngồi Thiền bên Hồ Sen
    if (x >= -5.65 && x <= -3.25 && z >= 0.2 && z <= 2.8) {
      return 0.14;
    }

    return 0;
  }

  // Giữ nhân vật di chuyển mượt trong từng khu vực, không xuyên tường/hồ/vật cản
  resolvePosition(pos) {
    if (this.activeZone === 'mountain') {
      pos.z = Math.max(-17.4, Math.min(14.2, pos.z));
      const pathX = this.getMountainPathX(pos.z);
      const halfWidth = pos.z < -14.8 ? 3.5 : 2.15;
      pos.x = Math.max(pathX - halfWidth, Math.min(pathX + halfWidth, pos.x));
      pos.y = this.getMountainHeight(pos.z);
      return pos;
    }

    if (this.activeZone === 'market') {
      pos.x = Math.max(-10.8, Math.min(10.8, pos.x));
      pos.z = Math.max(-9.2, Math.min(9.6, pos.z));
      // Tránh đi xuyên qua bệ sạp trung tâm
      const dx = pos.x;
      const dz = pos.z - -1.6;
      const dist = Math.hypot(dx, dz);
      if (dist < 1.85 && dist > 0.0001) {
        pos.x = (dx / dist) * 1.85;
        pos.z = -1.6 + (dz / dist) * 1.85;
      }
      pos.y = 0;
      return pos;
    }

    // Giới hạn tường bao đại khuôn viên sân chùa mở rộng (48 x 44)
    pos.x = Math.max(-22.5, Math.min(22.5, pos.x));
    pos.z = Math.max(-15.0, Math.min(25.5, pos.z));

    // Nếu Lư Hương Đồng đã mở khóa thì tránh đi xuyên qua giữa lư hương
    if (this.incenseUpgradeGroup && this.incenseUpgradeGroup.visible) {
      const dx = pos.x - 0;
      const dz = pos.z - -1.35;
      const dist = Math.hypot(dx, dz);
      const minR = 0.92;
      if (dist < minR && dist > 0.0001) {
        pos.x = (dx / dist) * minR;
        pos.z = -1.35 + (dz / dist) * minR;
      }
    }

    // Nếu Đại Cổng Vũ Môn đã mở khóa thì chặn đi xuyên 4 trụ cổng (giữ rộng lối giữa)
    if (this.dragonGateUpgradeGroup && this.dragonGateUpgradeGroup.visible) {
      const gatePillarXs = [-4.2, -2.45, 2.45, 4.2];
      const minR = 0.62;
      for (const gx of gatePillarXs) {
        const dx = pos.x - gx;
        const dz = pos.z - 19.5;
        const dist = Math.hypot(dx, dz);
        if (dist < minR && dist > 0.0001) {
          pos.x = gx + (dx / dist) * minR;
          pos.z = 19.5 + (dz / dist) * minR;
        }
      }
    }

    // Va chạm tròn (gốc cây, đèn đá, lòng hồ sen, cột chuông)
    for (const c of this.circleColliders) {
      const dx = pos.x - c.x;
      const dz = pos.z - c.z;
      const dist = Math.hypot(dx, dz);
      if (dist < c.r && dist > 0.0001) {
        pos.x = c.x + (dx / dist) * c.r;
        pos.z = c.z + (dz / dist) * c.r;
      }
    }

    // Va chạm hộp (tường hậu cung Chánh Điện)
    for (const b of this.boxColliders) {
      if (pos.x > b.minX && pos.x < b.maxX && pos.z > b.minZ && pos.z < b.maxZ) {
        const dLeft = Math.abs(pos.x - b.minX);
        const dRight = Math.abs(b.maxX - pos.x);
        const dFront = Math.abs(b.maxZ - pos.z);
        const dBack = Math.abs(pos.z - b.minZ);
        const minD = Math.min(dLeft, dRight, dFront, dBack);
        if (minD === dFront) pos.z = b.maxZ;
        else if (minD === dBack) pos.z = b.minZ;
        else if (minD === dLeft) pos.x = b.minX;
        else pos.x = b.maxX;
      }
    }

    pos.y = this.getGroundHeight(pos.x, pos.z);
    return pos;
  }

  getNearestStation(playerPos) {
    const pool =
      this.activeZone === 'mountain'
        ? this.mountainStations
        : this.activeZone === 'market'
        ? this.marketStations
        : this.stations;
    let best = null;
    let bestDist = Infinity;
    Object.values(pool).forEach((st) => {
      const d = Math.hypot(playerPos.x - st.position.x, playerPos.z - st.position.z);
      if (d <= st.radius && d < bestDist) {
        best = st;
        bestDist = d;
      }
    });
    return best;
  }

  update(dt) {
    this.time += dt;
    this.windTimeUniform.value = this.time;
    this.updateDayNightCycle(dt);

    // Bụi nắng lơ lửng chậm rãi (global skyGroup)
    if (this.dustPoints) {
      this.dustPoints.rotation.y = this.time * 0.03;
      this.dustPoints.position.y = Math.sin(this.time * 0.6) * 0.15;
    }

    // Zone Culling: Chỉ chạy animation Sân Chùa Chính khi đang ở khu vực 'courtyard'
    if (this.activeZone === 'courtyard') {
      if (this.pondWaterTex) {
        this.pondWaterTex.offset.x = (this.time * 0.025) % 1;
        this.pondWaterTex.offset.y = (this.time * 0.018) % 1;
      }
      if (this.cloudGateNimbus) {
        this.cloudGateNimbus.position.y = 0.65 + Math.sin(this.time * 2.4) * 0.12;
        this.cloudGateNimbus.rotation.y += dt * 0.75;
      }

      // Tán cây Bồ Đề đung đưa nhẹ trong gió chiều
      this.swayingTrees.forEach((tree, idx) => {
        if (tree.userData.canopy) {
          tree.userData.canopy.rotation.z = Math.sin(this.time * 1.1 + idx) * 0.025;
          tree.userData.canopy.rotation.x = Math.cos(this.time * 0.85 + idx) * 0.02;
        }
      });

      // Hoa sen dập dềnh nhẹ trên mặt nước
      this.lotusFlowers.forEach((fl, idx) => {
        fl.position.y = 0.09 + Math.sin(this.time * 1.8 + idx * 0.9) * 0.012;
      });

      // Hồi phục độ nảy quả Mõ (tái sử dụng _unitVec3 không cấp phát Vector3 mới)
      if (this.woodenFishMesh) {
        this.woodenFishMesh.scale.lerp(this._unitVec3, Math.min(1, dt * 12));
      }

    // Chuyển động Chày Kình & Đại Hồng Chung khi ngân vang
    if (this.bellSwingTimer > 0) {
      this.bellSwingTimer = Math.max(0, this.bellSwingTimer - dt);
      const t = 1 - this.bellSwingTimer / 0.95;
      if (t < 0.22) {
        // Vung chày chạm vào thành chuông
        const hitP = Math.sin((t / 0.22) * (Math.PI / 2));
        this.bellStrikerPivot.rotation.z = hitP * 0.36;
      } else {
        const rebound = Math.cos(((t - 0.22) / 0.78) * Math.PI * 2.5) * (1 - t);
        this.bellStrikerPivot.rotation.z = rebound * 0.18;
      }
      this.bellPivot.rotation.z = Math.sin(t * Math.PI * 4) * (1 - t) * 0.055;
    } else {
      this.bellStrikerPivot.rotation.z = Math.sin(this.time * 1.2) * 0.015;
      this.bellPivot.rotation.z = 0;
    }

    // Sóng âm vàng lan tỏa từ Đại Hồng Chung
    for (let i = this.bellRipples.length - 1; i >= 0; i--) {
      const rp = this.bellRipples[i];
      rp.age += dt;
      const p = rp.age / 1.6;
      if (p >= 1) {
        this.group.remove(rp.mesh);
        rp.mesh.geometry.dispose();
        rp.mesh.material.dispose();
        this.bellRipples.splice(i, 1);
      } else {
        const sc = 1 + p * 8.5;
        rp.mesh.scale.setScalar(sc);
        rp.mesh.material.opacity = (1 - p) * 0.75;
      }
    }

    // Cá Koi bơi lội uyển chuyển — khi thả thức ăn sẽ quay đầu bơi tụ về phía thức ăn!
    if (this.koiFoodTimer > 0) {
      this.koiFoodTimer = Math.max(0, this.koiFoodTimer - dt);
      if (this.koiFoodTimer === 0) this.koiFoodTarget = null;
    }

    this.koiFishList.forEach((k) => {
      if (!k.mesh.visible) return;
      let targetX, targetZ;
      if (this.koiFoodTarget) {
        const orbit = this.time * 1.8 + k.phase;
        targetX = this.koiFoodTarget.x + Math.cos(orbit) * 0.45;
        targetZ = this.koiFoodTarget.z + Math.sin(orbit) * 0.45;
      } else {
        const a = this.time * k.speed + k.phase;
        targetX = Math.cos(a) * k.radius;
        targetZ = Math.sin(a) * (k.radius * 0.88);
      }

      const prevX = k.pos.x;
      const prevZ = k.pos.z;
      const lerpSpd = this.koiFoodTarget ? Math.min(1, dt * 3.2) : Math.min(1, dt * 2.2);
      k.pos.x += (targetX - k.pos.x) * lerpSpd;
      k.pos.z += (targetZ - k.pos.z) * lerpSpd;

      const dx = k.pos.x - prevX;
      const dz = k.pos.z - prevZ;
      k.mesh.position.set(k.pos.x, 0.015, k.pos.z);
      if (Math.hypot(dx, dz) > 0.0005) {
        k.mesh.rotation.y = Math.atan2(dx, dz);
      }
      k.tail.rotation.y = Math.sin(this.time * (this.koiFoodTarget ? 14 : 9.5) + k.phase) * 0.4;
    });

    // Hạt thức ăn cá Koi tan dần khi cá ăn
    for (let i = this.koiFoodPellets.length - 1; i >= 0; i--) {
      const pel = this.koiFoodPellets[i];
      pel.age += dt;
      if (pel.age >= pel.life) {
        this.pondGroup.remove(pel.mesh);
        pel.mesh.geometry.dispose();
        pel.mesh.material.dispose();
        this.koiFoodPellets.splice(i, 1);
      } else {
        pel.mesh.scale.setScalar(Math.max(0.2, 1 - pel.age / pel.life));
      }
    }

    // Gợn sóng mặt nước Hồ Sen
    for (let i = this.waterRipples.length - 1; i >= 0; i--) {
      const r = this.waterRipples[i];
      r.age += dt;
      const p = r.age / 1.3;
      if (p >= 1) {
        this.pondGroup.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mesh.material.dispose();
        this.waterRipples.splice(i, 1);
      } else {
        r.mesh.scale.setScalar(1 + p * 6.5);
        r.mesh.material.opacity = (1 - p) * 0.7;
      }
    }

    // Hơi nước ấm bốc lên tại Trà Thất
    this.teaSteamPuffs.forEach((p) => {
      const cyc = (this.time * 0.7 + p.offset) % 1.8;
      const norm = cyc / 1.8;
      p.mesh.position.y = 0.92 + norm * 0.95;
      p.mesh.position.x = -0.78 + Math.sin(this.time * 2.5 + p.offset) * 0.08;
      p.mesh.scale.setScalar(0.6 + norm * 1.4);
      p.mesh.material.opacity = Math.sin(norm * Math.PI) * 0.3;
    });

    // Hạt nước tưới Cây Bồ Đề
    for (let i = this.bodhiSplashParticles.length - 1; i >= 0; i--) {
      const sp = this.bodhiSplashParticles[i];
      sp.age += dt;
      const p = sp.age / sp.life;
      if (p >= 1) {
        this.group.remove(sp.mesh);
        sp.mesh.geometry.dispose();
        sp.mesh.material.dispose();
        this.bodhiSplashParticles.splice(i, 1);
      } else {
        sp.vy -= dt * 5.2;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.mesh.material.opacity = 1 - p;
      }
    }

    // Khói trầm hương uốn lượn bay lên từ Lư Hương Đồng
    if (this.incenseUpgradeGroup.visible) {
      this.smokeParticles.forEach((sp) => {
        const cycle = (this.time * 0.55 + sp.offset) % 2.4;
        const norm = cycle / 2.4;
        sp.mesh.position.y = 1.48 + norm * 2.1;
        sp.mesh.position.x = Math.sin(this.time * 1.8 + sp.offset * 2) * (0.06 + norm * 0.22);
        sp.mesh.position.z = Math.cos(this.time * 1.5 + sp.offset * 2) * (0.06 + norm * 0.18);
        sp.mesh.scale.setScalar(0.7 + norm * 2.1);
        sp.mesh.material.opacity = Math.sin(norm * Math.PI) * 0.32;
      });
    }

    // Dải lụa cầu an & đom đóm thiền
    if (this.sacredTreeUpgradeGroup.visible) {
      this.prayerRibbons.forEach((pr) => {
        pr.mesh.rotation.z = Math.sin(this.time * 2.2 + pr.phase) * 0.18;
        pr.mesh.rotation.x = Math.cos(this.time * 1.7 + pr.phase) * 0.1;
      });
      this.firefliesPoints.rotation.y = this.time * 0.08;
      this.firefliesPoints.material.opacity = 0.65 + Math.sin(this.time * 3.2) * 0.28;
    }

      // Đồng tu 3D cúi lạy / tụng kinh nhịp nhàng
      this.fellowMonks.forEach((fm) => {
        if (fm.mesh.visible && fm.mesh.userData.bodyWrap) {
          const wave = Math.sin(this.time * 2.4 + fm.phase);
          fm.mesh.userData.bodyWrap.rotation.x = Math.max(0, wave) * 0.16;
          fm.mesh.userData.bodyWrap.position.y = 0.12 + Math.abs(wave) * 0.02;
        }
      });

      // Vòng hào quang xoay & khói nhang bàn thờ Siêu Nhân Kinh Tế
      if (this.econHaloGroup) {
        this.econHaloGroup.rotation.z += dt * 0.45;
        const hs = 1 + Math.sin(this.time * 2.4) * 0.04;
        this.econHaloGroup.scale.setScalar(hs);
      }
      if (this.roofHaloUpgradeGroup && this.roofHaloUpgradeGroup.visible) {
        this.roofHaloUpgradeGroup.rotation.z -= dt * 0.38;
      }
      this.altarSmokeParticles.forEach((sp) => {
        const cycle = (this.time * 0.62 + sp.offset) % 2.1;
        const norm = cycle / 2.1;
        sp.mesh.position.y = 1.18 + norm * 1.45;
        sp.mesh.position.x = Math.sin(this.time * 2.2 + sp.offset * 2) * (0.04 + norm * 0.14);
        sp.mesh.scale.setScalar(0.55 + norm * 1.65);
        sp.mesh.material.opacity = Math.sin(norm * Math.PI) * 0.34;
      });
    } // end courtyard culling block

    // Vòng sóng cầu độ từ bàn thờ Siêu Nhân Kinh Tế
    for (let i = this.altarBlessingRings.length - 1; i >= 0; i--) {
      const br = this.altarBlessingRings[i];
      br.age += dt;
      const eff = br.age - br.delay;
      if (eff < 0) continue;
      const p = eff / 1.15;
      if (p >= 1) {
        this.vfxGroup.remove(br.mesh);
        br.mesh.geometry.dispose();
        br.mesh.material.dispose();
        this.altarBlessingRings.splice(i, 1);
      } else {
        br.mesh.scale.setScalar(1 + p * 6.5);
        br.mesh.material.opacity = (1 - p) * 0.88;
      }
    }

    // Vòng cổng dịch chuyển khu vực nhấp nháy nhẹ
    this.portalRings.forEach((ring, idx) => {
      ring.rotation.z = this.time * 0.9 + idx;
      const s = 1 + Math.sin(this.time * 3 + idx) * 0.06;
      ring.scale.setScalar(s);
    });

    // Hiệu ứng động 4 công trình Cánh Đông & Cánh Tây (Thư Viện, Vườn Thảo Dược, Cà Phê, Sàn Tâm Linh)
    if (this.activeZone === 'courtyard') {
      if (this.econLibraryScrollGroup) {
        this.econLibraryScrollGroup.position.y = 1.52 + Math.sin(this.time * 2.1) * 0.09;
        this.econLibraryScrollGroup.rotation.y = Math.PI / 2 + Math.sin(this.time * 1.1) * 0.16;
      }
      this.zenExchangeCandles.forEach((c) => {
        const wave = Math.sin(this.time * 2.4 + c.phase);
        c.group.position.y = c.baseY + wave * 0.055;
        c.group.scale.y = 1 + wave * 0.12;
      });
      if (this.zenExchangeArrow) {
        this.zenExchangeArrow.position.y = Math.sin(this.time * 2.0) * 0.04;
      }
      this.cafeSteamPuffs.forEach((p) => {
        const cyc = (this.time * 0.78 + p.offset) % 1.6;
        const norm = cyc / 1.6;
        p.mesh.position.y = p.baseY + norm * 0.72;
        p.mesh.position.x = p.baseX + Math.sin(this.time * 2.6 + p.offset) * 0.05;
        p.mesh.scale.setScalar(0.6 + norm * 1.3);
        p.mesh.material.opacity = Math.sin(norm * Math.PI) * 0.34;
      });
      this.herbPlotMeshes.forEach((hp) => {
        if (hp.state === 'growing') {
          hp.sproutGroup.rotation.z = Math.sin(this.time * 2.2 + hp.phase) * 0.05;
        } else if (hp.state === 'ready') {
          hp.blossoms.forEach((fl, fi) => {
            fl.rotation.y += dt * 1.4;
            fl.position.y = fl.userData.baseY + Math.sin(this.time * 3.2 + hp.phase + fi) * 0.03;
          });
          if (hp.readyHalo) {
            hp.readyHalo.rotation.z = this.time * 0.9 + hp.phase;
            const hs = 1 + Math.sin(this.time * 3.0 + hp.phase) * 0.08;
            hp.readyHalo.scale.setScalar(hs);
          }
        }
      });
      if (this.dragonGateUpgradeGroup && this.dragonGateUpgradeGroup.visible) {
        this.dragonGateCarps.forEach((c) => {
          c.group.position.y = c.baseY + Math.sin(this.time * 2.2 + c.phase) * 0.14;
        });
        if (this.dragonGatePearl) {
          this.dragonGatePearl.rotation.y += dt * 1.1;
          this.dragonGatePearl.position.y = 7.12 + Math.sin(this.time * 2.6) * 0.08;
        }
      }
    }

    // Thảo dược Đường Leo Núi xoay lấp lánh & tự mọc lại sau 18s
    this.herbNodes.forEach((h, idx) => {
      if (h.collected) {
        h.respawnTimer -= dt;
        if (h.respawnTimer <= 0) {
          h.collected = false;
          h.group.visible = true;
        }
      } else if (this.activeZone === 'mountain') {
        h.blossom.rotation.y += dt * 1.8;
        h.blossom.position.y = 0.52 + Math.sin(this.time * 3 + idx) * 0.07;
      }
    });

    // Sương mù trôi nhẹ & Cuộn Kinh Sách Vàng quay trên đỉnh Đường Leo Núi
    if (this.activeZone === 'mountain') {
      this.mountainMistPuffs.forEach((mp) => {
        mp.mesh.position.x = mp.baseX + Math.sin(this.time * 0.35 + mp.phase) * 1.4;
      });
      if (this.summitSutraGroup) {
        this.summitSutraGroup.position.y = 1.55 + Math.sin(this.time * 2.1) * 0.14;
        this.summitSutraGroup.rotation.y += dt * 0.9;
      }
    }

    // Tiểu thương Chợ Chay, khách đi chợ 3D đi lại trò chuyện & khói thơm Bếp Chay nghi ngút
    if (this.activeZone === 'market') {
      this.marketVendorNpcs.forEach((vn) => {
        if (vn.mesh.userData.bodyWrap) {
          vn.mesh.userData.bodyWrap.rotation.y = Math.sin(this.time * 1.8 + vn.phase) * 0.22;
        }
      });
      this.marketShoppers.forEach((sh) => {
        if (sh.waitTimer > 0) {
          sh.waitTimer -= dt;
          sh.bodyWrap.position.y = Math.sin(this.time * 2.4 + sh.phase) * 0.015;
          return;
        }
        const [tx, tz] = sh.waypoints[sh.wpIndex];
        const dx = tx - sh.mesh.position.x;
        const dz = tz - sh.mesh.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.25) {
          const step = Math.min(dist, sh.speed * dt);
          sh.mesh.position.x += (dx / dist) * step;
          sh.mesh.position.z += (dz / dist) * step;
          sh.mesh.rotation.y = Math.atan2(dx, dz);
          sh.bodyWrap.position.y = Math.abs(Math.sin(this.time * 8.5 + sh.phase)) * 0.06;
        } else {
          sh.wpIndex = (sh.wpIndex + 1) % sh.waypoints.length;
          sh.waitTimer = 1.6 + Math.random() * 2.4;
          sh.bodyWrap.position.y = 0;
        }
      });
      this.marketSteamPuffs.forEach((sp) => {
        const cyc = (this.time * 0.8 + sp.offset) % 1.9;
        const norm = cyc / 1.9;
        sp.mesh.position.y = 1.28 + norm * 1.25;
        sp.mesh.position.x = sp.baseX + Math.sin(this.time * 2.4 + sp.offset) * 0.1;
        sp.mesh.scale.setScalar(0.65 + norm * 1.6);
        sp.mesh.material.opacity = Math.sin(norm * Math.PI) * 0.34;
      });
      if (this.kitchenFireLight) {
        this.kitchenFireLight.intensity = 1.5 + Math.sin(this.time * 9.5) * 0.35;
      }
    }

    // Sóng xung kích Xả Stress Deadline 15s
    for (let i = this.stressShockwaves.length - 1; i >= 0; i--) {
      const sw = this.stressShockwaves[i];
      sw.age += dt;
      const p = sw.age / 0.72;
      if (p >= 1) {
        this.vfxGroup.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        sw.mesh.material.dispose();
        this.stressShockwaves.splice(i, 1);
      } else {
        sw.mesh.scale.setScalar(1 + p * 11.5);
        sw.mesh.material.opacity = (1 - p) * 0.85;
      }
    }

    // Mưa Quả Cầu Công Đức rơi xuống sân chùa trong 15s Xả Stress
    for (let i = this.rainMeritOrbs.length - 1; i >= 0; i--) {
      const ro = this.rainMeritOrbs[i];
      ro.age += dt;
      ro.mesh.rotation.y += dt * 4;
      ro.mesh.rotation.x += dt * 2.5;
      if (!ro.landed) {
        ro.mesh.position.y += ro.vy * dt;
        if (ro.mesh.position.y <= ro.groundY + 0.26) {
          ro.mesh.position.y = ro.groundY + 0.26;
          ro.landed = true;
          ro.age = 0;
        }
      } else {
        const fp = ro.age / 0.45;
        ro.mesh.scale.setScalar(1 + fp * 1.4);
        ro.mesh.material.opacity = Math.max(0, 1 - fp);
        if (fp >= 1) {
          this.vfxGroup.remove(ro.mesh);
          ro.mesh.geometry.dispose();
          ro.mesh.material.dispose();
          this.rainMeritOrbs.splice(i, 1);
        }
      }
    }
  }
}


export class SandboxDecorManager {
  constructor({ scene, camera, domElement, world, gameState, audio, ui }) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;
    this.world = world;
    this.gameState = gameState;
    this.audio = audio;
    this.ui = ui;

    this.active = false;
    this.selectedPropId = 'bonsai';
    this.currentRotY = 0;
    this.validSpot = true;
    this.hoverPoint = new THREE.Vector3(0, 0, 5);

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    this.placedGroup = new THREE.Group();
    this.scene.add(this.placedGroup);
    this.placedEntries = [];

    this.ghostRoot = new THREE.Group();
    this.ghostRoot.visible = false;
    this.scene.add(this.ghostRoot);

    this.ghostRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.72, 24),
      new THREE.MeshBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide
      })
    );
    this.ghostRing.rotation.x = -Math.PI / 2;
    this.ghostRing.position.y = 0.04;
    this.ghostRoot.add(this.ghostRing);
    this.ghostPropMesh = null;

    this.barEl = document.getElementById('sandbox-bar');
    this.propBtns = document.querySelectorAll('.sandbox-prop-btn');
    this.rotateBtn = document.getElementById('btn-sandbox-rotate');
    this.undoBtn = document.getElementById('btn-sandbox-undo');
    this.clearBtn = document.getElementById('btn-sandbox-clear');
    this.exitBtn = document.getElementById('btn-sandbox-exit');

    this.bindEvents();
    this.restoreSavedDecorations();
  }

  createPropMesh(propId) {
    if (propId === 'bonsai') return this.world.createBonsaiPot();
    if (propId === 'lantern') return this.world.createStoneLantern(true);
    if (propId === 'bamboo') return this.world.createBambooGrove();

    // Vườn Đá Thiền Mini (Zen Rock Garden — khay cát cào vân & đá thiền)
    const g = new THREE.Group();
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.14, 1.35),
      this.world.woodDarkMat
    );
    frame.position.y = 0.07;
    frame.castShadow = true;

    const sand = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 0.06, 1.16),
      new THREE.MeshStandardMaterial({ color: 0xe8dec8, roughness: 0.92 })
    );
    sand.position.y = 0.13;
    sand.receiveShadow = true;
    g.add(frame, sand);

    // 3 viên đá thiền xếp hài hòa
    [
      [-0.36, 0.24, -0.14, 0.26],
      [0.34, 0.21, 0.18, 0.2],
      [0.05, 0.19, -0.25, 0.15]
    ].forEach(([rx, ry, rz, rr]) => {
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(rr, 1),
        this.world.stoneDarkMat
      );
      rock.scale.set(1.15, 0.8, 0.95);
      rock.position.set(rx, ry, rz);
      rock.castShadow = true;
      g.add(rock);
    });
    return g;
  }

  rebuildGhostMesh() {
    if (this.ghostPropMesh) {
      this.ghostRoot.remove(this.ghostPropMesh);
    }
    this.ghostPropMesh = this.createPropMesh(this.selectedPropId);
    this.ghostPropMesh.traverse((c) => {
      if (c.isMesh && c.material) {
        c.material = c.material.clone();
        c.material.transparent = true;
        c.material.opacity = 0.58;
      }
    });
    this.ghostRoot.add(this.ghostPropMesh);
  }

  bindEvents() {
    this.propBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectedPropId = btn.dataset.prop;
        this.propBtns.forEach((b) => b.classList.toggle('active', b === btn));
        this.rebuildGhostMesh();
      });
    });

    if (this.rotateBtn) this.rotateBtn.addEventListener('click', () => this.rotatePreview());
    if (this.undoBtn) this.undoBtn.addEventListener('click', () => this.undoLast());
    if (this.clearBtn) this.clearBtn.addEventListener('click', () => this.clearAll());
    if (this.exitBtn) this.exitBtn.addEventListener('click', () => this.exit());

    this.domElement.addEventListener('pointermove', (e) => {
      if (!this.active) return;
      this.updateHoverFromPointer(e);
    });

    this.domElement.addEventListener('click', (e) => {
      if (!this.active) return;
      this.updateHoverFromPointer(e);
      this.tryPlaceAtHover();
    });
  }

  updateHoverFromPointer(e) {
    const rect = this.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hit = this.raycaster.ray.intersectPlane(this.groundPlane, this.hoverPoint);
    if (!hit) return;

    this.hoverPoint.x = Math.max(-13.0, Math.min(13.0, this.hoverPoint.x));
    this.hoverPoint.z = Math.max(-3.2, Math.min(14.2, this.hoverPoint.z));
    const groundY = this.world.getGroundHeight(this.hoverPoint.x, this.hoverPoint.z);

    // Không cho đặt đè lên lòng Hồ Sen
    const pondDist = Math.hypot(this.hoverPoint.x - -8.2, this.hoverPoint.z - 1.5);
    this.validSpot = pondDist > 3.9 && groundY < 0.3;

    this.ghostRoot.position.set(this.hoverPoint.x, groundY, this.hoverPoint.z);
    this.ghostRoot.rotation.y = this.currentRotY;
    this.ghostRing.material.color.setHex(this.validSpot ? 0x4ade80 : 0xf87171);
  }

  rotatePreview() {
    this.currentRotY += Math.PI / 4;
    this.ghostRoot.rotation.y = this.currentRotY;
  }

  tryPlaceAtHover() {
    if (!this.validSpot) {
      this.ui.showToast('⚠️ Hãy chọn vị trí thoáng trên sân gạch để đặt tiểu cảnh!');
      return;
    }
    const def = SANDBOX_PROPS.find((p) => p.id === this.selectedPropId);
    if (!def) return;
    if (!this.gameState.spendMerit(def.cost)) {
      this.ui.showToast(`Cần ${def.cost} Công Đức để bài trí ${def.name}!`);
      return;
    }

    const record = {
      type: def.id,
      x: Number(this.hoverPoint.x.toFixed(2)),
      z: Number(this.hoverPoint.z.toFixed(2)),
      rotY: Number(this.currentRotY.toFixed(2))
    };

    this.spawnPlacedRecord(record);
    this.gameState.placedDecorations.push(record);
    this.gameState.recordStat('decorPlaced', 1);
    this.gameState.save();

    this.audio.playWindChime(true);
    this.ui.spawnWorldPopup(
      new THREE.Vector3(record.x, 1.3, record.z),
      `${def.emoji} Đã đặt ${def.name}!`
    );
  }

  spawnPlacedRecord(record) {
    const mesh = this.createPropMesh(record.type);
    mesh.position.set(record.x, 0, record.z);
    mesh.rotation.y = record.rotY || 0;
    this.placedGroup.add(mesh);
    this.placedEntries.push({ mesh, record });
  }

  restoreSavedDecorations() {
    this.placedGroup.clear();
    this.placedEntries = [];
    (this.gameState.placedDecorations || []).forEach((rec) => {
      this.spawnPlacedRecord(rec);
    });
  }

  undoLast() {
    if (this.placedEntries.length === 0) return;
    const last = this.placedEntries.pop();
    this.placedGroup.remove(last.mesh);
    this.gameState.placedDecorations.pop();
    this.gameState.save();
    this.ui.showToast('↩️ Đã thu lại tiểu cảnh vừa đặt.');
  }

  clearAll() {
    if (this.placedEntries.length === 0) return;
    this.placedGroup.clear();
    this.placedEntries = [];
    this.gameState.placedDecorations = [];
    this.gameState.save();
    this.ui.showToast('🗑️ Đã dọn gọn toàn bộ tiểu cảnh tự bài trí.');
  }

  enter() {
    if (this.active) return;
    this.active = true;
    this.rebuildGhostMesh();
    this.ghostRoot.visible = true;
    if (this.barEl) this.barEl.classList.remove('hidden');
    this.ui.showToast('🪴 Chế độ Bài Trí Sân Chùa: Di chuột chọn chỗ, bấm R để xoay, nhấp chuột trái để đặt!');
  }

  exit() {
    if (!this.active) return;
    this.active = false;
    this.ghostRoot.visible = false;
    if (this.barEl) this.barEl.classList.add('hidden');
  }
}
