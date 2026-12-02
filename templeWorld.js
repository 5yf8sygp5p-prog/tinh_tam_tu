// src/scene/templeWorld.js
// Three.js renderer, EffectComposer + UnrealBloomPass + OutputPass, RoomEnvironment PBR,
// TempleWorld architecture, dynamic Day/Night lighting, and SandboxDecorManager.

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SANDBOX_PROPS } from '../config/gameData.js';
import {
  createCourtyardTileTextures,
  createRoofTileTextures,
  createCarvedWoodTextures,
  createPondWaterTexture,
  createPlaqueTexture,
  createDynamicSkyDome
} from './textures.js';

export function createScenePipeline(container) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 200);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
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
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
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
    bloomPass.setSize(w, h);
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
  }
};

export class TempleWorld {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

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
    this.stoneLanternCores = [];
    this.stoneLanternLights = [];
    this.lotusCandles = [];
    this.cloudGroups = [];
    this.sunbeamMeshes = [];
    this.windTimeUniform = { value: 0 };

    // Chu kỳ Ngày / Đêm: 'sunset' | 'dawn' | 'night' | 'auto'
    this.timeMode = 'sunset';
    this.autoCycleClock = 0.35;
    this.currentNightFactor = 0.18;

    this.circleColliders = [];
    this.boxColliders = [];

    // Các trạm tương tác chính khắp sân chùa mở rộng
    this.stations = {
      woodenFish: {
        id: 'woodenFish',
        type: 'rhythm_mo',
        label: 'Gõ Mõ Tụng Kinh',
        position: new THREE.Vector3(1.85, 0.65, -4.05),
        lookTarget: new THREE.Vector3(1.85, 1.15, -5.25),
        radius: 1.85
      },
      fortuneTube: {
        id: 'fortuneTube',
        type: 'fortune',
        label: 'Lắc Quẻ Tâm Linh (Ống Xăm)',
        position: new THREE.Vector3(-1.85, 0.65, -4.05),
        lookTarget: new THREE.Vector3(-1.85, 1.15, -5.25),
        radius: 1.85
      },
      bronzeBell: {
        id: 'bronzeBell',
        type: 'rhythm_bell',
        label: 'Thỉnh Đại Hồng Chung',
        position: new THREE.Vector3(6.25, 0.36, 1.2),
        lookTarget: new THREE.Vector3(8.2, 1.85, 1.2),
        radius: 2.1
      },
      meditationMat: {
        id: 'meditationMat',
        type: 'meditate',
        label: 'Ngồi Thiền Bên Hồ Sen',
        position: new THREE.Vector3(-4.45, 0.16, 1.5),
        lookTarget: new THREE.Vector3(-8.2, 0.45, 1.5),
        radius: 1.7
      },
      koiFeeding: {
        id: 'koiFeeding',
        type: 'koi_feed',
        label: 'Cho Cá Koi Ăn 🐟',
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
      }
    };

    this.initSharedMaterials();
    this.buildEnvironmentLightingAndSky();
    this.buildGroundAndWalls();
    this.buildMainPagodaHall();
    this.buildBellPavilion();
    this.buildLotusPondAndPier();
    this.buildTeaPavilion();
    this.buildSacredBodhiZone();
    this.buildCloudFlightGate();
    this.buildTreesBonsaiAndLanterns();
    this.buildTamQuanGate();
    this.buildLeaderboardSteles();
    this.buildFellowMonksGroup();
    this.buildUnlockableDecorations();
    this.buildAmbientParticles();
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
    this.group.add(this.skyDome);

    // Mặt trời chiều hoàng hôn / bình minh
    this.sunDisc = new THREE.Mesh(
      new THREE.CircleGeometry(6.2, 32),
      new THREE.MeshBasicMaterial({ color: 0xfff1c9, fog: false, transparent: true, opacity: 1 })
    );
    this.sunDisc.position.set(-34, 28, -52);
    this.sunDisc.lookAt(0, 2, 0);
    this.group.add(this.sunDisc);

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
    this.group.add(this.moonGroup);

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
    this.group.add(this.starsPoints);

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
      this.group.add(m);
    });

    // Ánh sáng bầu trời + phản xạ sân gạch ấm
    this.hemiLight = new THREE.HemisphereLight(0xffe9c4, 0xb87e52, 0.92);
    this.scene.add(this.hemiLight);

    // Nắng vàng / Ánh trăng đổ bóng mềm mại
    this.sunLight = new THREE.DirectionalLight(0xffcf87, 1.85);
    this.sunLight.position.set(-16, 22, 14);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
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
      this.group.add(cg);
      this.cloudGroups.push(cg);
    }
  }

  buildGroundAndWalls() {
    // Thảm cỏ bao quanh ngoài khuôn viên chùa
    const outerGrass = new THREE.Mesh(
      new THREE.CircleGeometry(88, 48),
      new THREE.MeshStandardMaterial({ color: 0x6f8c4f, roughness: 0.92 })
    );
    outerGrass.rotation.x = -Math.PI / 2;
    outerGrass.position.y = -0.05;
    outerGrass.receiveShadow = true;
    this.group.add(outerGrass);

    // Nền sân chùa lát phiến đá rêu phong cổ kính (Albedo + Bump Map)
    const courtyardTex = createCourtyardTileTextures();
    const courtyard = new THREE.Mesh(
      new THREE.BoxGeometry(30, 0.12, 29),
      new THREE.MeshStandardMaterial({
        map: courtyardTex.map,
        bumpMap: courtyardTex.bumpMap,
        bumpScale: 0.04,
        roughness: 0.78
      })
    );
    courtyard.position.set(0, -0.06, 2.2);
    courtyard.receiveShadow = true;
    this.group.add(courtyard);

    // Đường lát đá xanh dẫn từ Cổng Tam Quan tới Chánh Điện
    for (let i = 0; i < 9; i++) {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(2.3, 0.03, 1.15),
        this.stoneMat
      );
      slab.position.set(0, 0.012, 12.2 - i * 1.75);
      slab.receiveShadow = true;
      this.group.add(slab);
    }

    // Tường vôi vàng bao quanh sân chùa mở rộng
    const wallSegments = [
      { x: -10.5, z: -11.5, w: 9.0, d: 0.45 },
      { x: 10.5, z: -11.5, w: 9.0, d: 0.45 },
      { x: -14.8, z: 2.2, w: 0.45, d: 28.0 },
      { x: 14.8, z: 2.2, w: 0.45, d: 28.0 },
      { x: -9.3, z: 16.0, w: 11.4, d: 0.45 },
      { x: 9.3, z: 16.0, w: 11.4, d: 0.45 }
    ];

    wallSegments.forEach((seg) => {
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(seg.w, 1.85, seg.d),
        this.wallCreamMat
      );
      wall.position.set(seg.x, 0.92, seg.z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.group.add(wall);

      const roofCap = new THREE.Mesh(
        new THREE.BoxGeometry(seg.w + 0.22, 0.18, seg.d + 0.22),
        this.roofTileMat
      );
      roofCap.position.set(seg.x, 1.9, seg.z);
      roofCap.castShadow = true;
      this.group.add(roofCap);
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

    // Tượng Phật Kim Thân tọa đài sen bên trong Chánh Điện
    const buddhaGroup = new THREE.Group();
    buddhaGroup.position.set(0, 0.95, 0.55);

    const lotusBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.9, 0.38, 20),
      this.goldMat
    );
    const buddhaBody = new THREE.Mesh(
      new THREE.ConeGeometry(0.58, 1.15, 18),
      this.goldMat
    );
    buddhaBody.position.y = 0.72;
    const buddhaHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 20, 18),
      this.goldMat
    );
    buddhaHead.position.y = 1.46;
    const ushnisha = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 14, 14),
      this.goldMat
    );
    ushnisha.position.y = 1.76;
    const buddhaHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.52, 0.74, 32),
      new THREE.MeshBasicMaterial({ color: 0xffe28a, side: THREE.DoubleSide })
    );
    buddhaHalo.position.set(0, 1.45, -0.22);
    buddhaGroup.add(lotusBase, buddhaBody, buddhaHead, ushnisha, buddhaHalo);
    hall.add(buddhaGroup);

    this.altarLight = new THREE.PointLight(0xffb84d, 2.2, 11);
    this.altarLight.position.set(0, 2.5, 1.6);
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
    const fStation = new THREE.Group();
    // Đối xứng bên trái hiên Chánh Điện (x = -1.85, world z = -5.25)
    fStation.position.set(-1.85, 0.65, 2.95);
    hallGroup.add(fStation);

    const standTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.1, 0.72),
      this.woodWarmMat
    );
    standTop.position.y = 0.48;
    standTop.castShadow = true;
    fStation.add(standTop);

    [
      [-0.38, -0.26],
      [0.38, -0.26],
      [-0.38, 0.26],
      [0.38, 0.26]
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), this.woodDarkMat);
      leg.position.set(lx, 0.23, lz);
      fStation.add(leg);
    });

    // Ống Xăm sơn son thếp vàng chứa thẻ tre
    this.fortuneTubeMesh = new THREE.Group();
    this.fortuneTubeMesh.position.set(0, 0.78, 0);

    const tubeBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.135, 0.48, 20),
      new THREE.MeshStandardMaterial({ color: 0xa8201a, roughness: 0.38 })
    );
    tubeBody.castShadow = true;
    const goldRimTop = new THREE.Mesh(
      new THREE.TorusGeometry(0.152, 0.018, 10, 24),
      this.goldMat
    );
    goldRimTop.rotation.x = Math.PI / 2;
    goldRimTop.position.y = 0.23;

    const goldRimBot = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.016, 10, 24),
      this.goldMat
    );
    goldRimBot.rotation.x = Math.PI / 2;
    goldRimBot.position.y = -0.18;

    this.fortuneTubeMesh.add(tubeBody, goldRimTop, goldRimBot);

    // Các thẻ xăm tre nhô ra khỏi miệng ống
    const stickMat = new THREE.MeshStandardMaterial({ color: 0xe6be7a, roughness: 0.6 });
    const redTipMat = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.5 });
    for (let s = 0; s < 11; s++) {
      const a = (s / 11) * Math.PI * 2;
      const r = 0.04 + (s % 3) * 0.025;
      const stick = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.36, 0.008), stickMat);
      stick.position.set(Math.cos(a) * r, 0.24 + (s % 2) * 0.03, Math.sin(a) * r);
      stick.rotation.z = (Math.cos(a) * 0.18);
      stick.rotation.x = (Math.sin(a) * 0.18);
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.023, 0.05, 0.01), redTipMat);
      tip.position.y = 0.16;
      stick.add(tip);
      this.fortuneTubeMesh.add(stick);
    }

    fStation.add(this.fortuneTubeMesh);

    const fortuneMat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.48, 0.05, 24),
      new THREE.MeshStandardMaterial({ color: 0xb83227, roughness: 0.72 })
    );
    fortuneMat.position.set(0, 0.03, 1.15);
    fStation.add(fortuneMat);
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

    // === TRẠM TƯƠNG TÁC 3: SÀN GỖ & CHIẾU BỒ ĐOÀN NGỒI THIỀN CẠNH HỒ SEN ===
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

    // Chiếu cói & đệm Bồ Đoàn tròn thêu hoa sen
    const matBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.72, 0.04, 28),
      new THREE.MeshStandardMaterial({ color: 0xd8b46c, roughness: 0.85 })
    );
    matBase.position.set(0, 0.15, 0);
    pier.add(matBase);

    this.meditationCushion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.52, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0xd97224, roughness: 0.65 })
    );
    this.meditationCushion.position.set(0, 0.21, 0);
    this.meditationCushion.castShadow = true;
    pier.add(this.meditationCushion);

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

  // Cho cá Koi ăn & thả Hoa Đăng vào ban đêm
  tossKoiFoodAndLantern(isNight, koiGrowthLevel) {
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

    // Ban đêm: thả thêm 1 đèn Hoa Đăng phát sáng trôi nhẹ trên Hồ Sen!
    if (isNight && this.lotusCandles.length < 18) {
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
      this.pondGroup.add(candle);
      this.lotusCandles.push({
        group: candle,
        cupMat,
        flameMat,
        glowMat,
        baseX: cx - 0.8,
        baseZ: cz - 0.8,
        phase: Math.random() * Math.PI * 2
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
    const gate = new THREE.Group();
    gate.position.set(0, 0, 16.0);
    this.group.add(gate);

    const pillarXs = [-3.4, -1.55, 1.55, 3.4];
    pillarXs.forEach((px, idx) => {
      const h = idx === 1 || idx === 2 ? 3.8 : 2.9;
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, h, 0.48),
        this.wallCreamMat
      );
      p.position.set(px, h * 0.5, 0);
      p.castShadow = true;
      gate.add(p);
      this.circleColliders.push({ x: px, z: 16.0, r: 0.48 });
    });

    const mainRoof = this.createCurvedPagodaRoof(4.2, 1.9, 1.15, 0.72);
    mainRoof.position.set(0, 3.75, 0);
    gate.add(mainRoof);

    [-2.5, 2.5].forEach((sx) => {
      const sideRoof = this.createCurvedPagodaRoof(2.2, 1.5, 0.85, 0.55);
      sideRoof.position.set(sx, 2.85, 0);
      gate.add(sideRoof);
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
      '• Ngồi Thiền Hồ Sen',
      '• Niệm Phật Cúng Dường',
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
      new THREE.BoxGeometry(1.32, 1.85, 0.24),
      this.stoneMat
    );
    stoneBody.position.y = 1.24;
    stoneBody.castShadow = true;

    const archTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.66, 0.66, 0.24, 24, 1, false, 0, Math.PI),
      this.stoneMat
    );
    archTop.rotation.x = Math.PI / 2;
    archTop.rotation.z = Math.PI / 2;
    archTop.position.y = 2.16;

    const frontFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.16, 1.56),
      new THREE.MeshBasicMaterial({ map: boardTex })
    );
    frontFace.position.set(0, 1.25, 0.125);

    g.add(base, stoneBody, archTop, frontFace);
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
    this.group.add(this.dustPoints);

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
    this.group.add(this.nightFireflies);
  }

  setTimeMode(mode) {
    this.timeMode = mode; // 'dawn' | 'sunset' | 'night' | 'auto'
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
      targetTop = a.top.clone().lerp(b.top, t);
      targetMid = a.mid.clone().lerp(b.mid, t);
      targetHor = a.horizon.clone().lerp(b.horizon, t);
      targetFog = a.fog.clone().lerp(b.fog, t);
      targetSunCol = a.sunColor.clone().lerp(b.sunColor, t);
      targetSunPos = a.sunPos.clone().lerp(b.sunPos, t);
      targetHemiSky = a.hemiSky.clone().lerp(b.hemiSky, t);
      targetHemiGnd = a.hemiGround.clone().lerp(b.hemiGround, t);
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
      c.cupMat.emissiveIntensity = 0.12 + nf * 1.45;
      c.flameMat.opacity = Math.min(1, nf * 1.35);
      c.glowMat.opacity = nf * 0.42 * flicker;
    });

    if (this.nightFireflies && this.nightFirefliesMat) {
      this.nightFireflies.rotation.y = this.time * 0.09;
      this.nightFireflies.position.y = Math.sin(this.time * 1.2) * 0.22;
      this.nightFirefliesMat.opacity = Math.max(0, (nf - 0.3) / 0.7) * (0.72 + Math.sin(this.time * 3.6) * 0.25);
    }

    // Đám mây 3D trôi nhẹ & đổi màu theo buổi (đã bỏ cột tia nắng để cảnh chùa trong trẻo sắc nét)
    if (this.cloudMat) {
      const cloudCol = nf > 0.55 ? new THREE.Color(0x566c96) : new THREE.Color(0xfff4e0);
      this.cloudMat.color.lerp(cloudCol, s);
    }
    this.cloudGroups.forEach((cg) => {
      cg.position.x += cg.userData.speed * dt;
      if (cg.position.x > 52) cg.position.x = -52;
    });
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

  // Tính độ cao mặt đất mượt mà khi bước lên bậc thềm Chánh Điện, Gác Chuông hoặc Sàn Hồ Sen
  getGroundHeight(x, z) {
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

  // Giữ nhân vật di chuyển mượt trong khuôn viên sân chùa, không xuyên tường/hồ/vật cản
  resolvePosition(pos) {
    // Giới hạn tường bao sân chùa mở rộng
    pos.x = Math.max(-13.8, Math.min(13.8, pos.x));
    pos.z = Math.max(-10.6, Math.min(14.8, pos.z));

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
    let best = null;
    let bestDist = Infinity;
    Object.values(this.stations).forEach((st) => {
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
    if (this.pondWaterTex) {
      this.pondWaterTex.offset.x = (this.time * 0.025) % 1;
      this.pondWaterTex.offset.y = (this.time * 0.018) % 1;
    }
    if (this.cloudGateNimbus) {
      this.cloudGateNimbus.position.y = 0.65 + Math.sin(this.time * 2.4) * 0.12;
      this.cloudGateNimbus.rotation.y += dt * 0.75;
    }
    this.updateDayNightCycle(dt);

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

    // Hồi phục độ nảy quả Mõ
    if (this.woodenFishMesh) {
      this.woodenFishMesh.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 12));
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

    // Bụi nắng lơ lửng chậm rãi
    if (this.dustPoints) {
      this.dustPoints.rotation.y = this.time * 0.03;
      this.dustPoints.position.y = Math.sin(this.time * 0.6) * 0.15;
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
