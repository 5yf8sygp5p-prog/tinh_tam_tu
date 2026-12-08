// src/scene/character.js
// Stylized 3D Chibi Monk, 3D Companions (Cat, Turtle, Junior Monk), Wandering Pilgrim NPCs, and Tâm Ma Boss Entity.

import * as THREE from 'three';
import { PILGRIM_PROFILES } from '../config/gameData.js';
import {
  createSoftBlushTexture,
  createNameplateTexture,
  createPilgrimBubbleTexture,
  createKasayaPatchworkTexture
} from './textures.js';

function createRoundedFrameShape(w, h, r, thickness) {
  const outer = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  outer.moveTo(-hw + r, -hh);
  outer.lineTo(hw - r, -hh);
  outer.quadraticCurveTo(hw, -hh, hw, -hh + r);
  outer.lineTo(hw, hh - r);
  outer.quadraticCurveTo(hw, hh, hw - r, hh);
  outer.lineTo(-hw + r, hh);
  outer.quadraticCurveTo(-hw, hh, -hw, hh - r);
  outer.lineTo(-hw, -hh + r);
  outer.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const hole = new THREE.Path();
  const ihw = hw - thickness;
  const ihh = hh - thickness;
  const ir = Math.max(0.015, r - thickness * 0.65);
  hole.moveTo(-ihw + ir, -ihh);
  hole.lineTo(ihw - ir, -ihh);
  hole.quadraticCurveTo(ihw, -ihh, ihw, -ihh + ir);
  hole.lineTo(ihw, ihh - ir);
  hole.quadraticCurveTo(ihw, ihh, ihw - ir, ihh);
  hole.lineTo(-ihw + ir, ihh);
  hole.quadraticCurveTo(-ihw, ihh, -ihw, ihh - ir);
  hole.lineTo(-ihw, -ihh + ir);
  hole.quadraticCurveTo(-ihw, -ihh, -ihw + ir, -ihh);

  outer.holes.push(hole);
  return outer;
}

export class ChibiMonk {
  constructor() {
    this.group = new THREE.Group();
    this.bodyRoot = new THREE.Group();
    this.group.add(this.bodyRoot);

    this.state = 'idle'; // 'idle' | 'walk' | 'sweep' | 'chant' | 'bell' | 'meditate'
    this.animTime = 0;
    this.blinkTimer = 2.8;
    this.blinkDuration = 0;
    this.sweepActionTimer = 0;
    this.strikeActionTimer = 0;
    this.footstepAccum = 0;
    this.hasBroomEquipped = false;
    this.hasHaloUnlocked = false;
    this.hasGoldenBroom = false;
    this.hasCoolSunglasses = false;
    this.hasGoldenAbacus = false;
    this.hasSutraScrollAura = false;
    this.hasTempGoldenAura = false;
    this.purifyPulseTimer = 0;
    this.squashTimer = 0;
    this.worshipTimer = 0;
    this.worshipDuration = 2.8;
    this.worshipBows = 3;
    this.quickBowTimer = 0;
    this.quickBowDuration = 0.34;
    this.isFirstPersonHidden = false;

    this.initMaterials();
    this.buildBodyAndRobe();
    this.buildHeadAndFace();
    this.buildArmsAndHands();
    this.buildSandals();
    this.buildLotusPoseLegs();
    this.buildProps();
    this.buildContactShadow();

    this.enableShadows();
  }

  setNameplate(nameText) {
    if (this.nameplate) {
      this.bodyRoot.remove(this.nameplate);
      if (this.nameplate.material.map) this.nameplate.material.map.dispose();
      this.nameplate.material.dispose();
      this.nameplate = null;
    }
    if (!nameText || !nameText.trim()) return;
    const tex = createNameplateTexture(nameText.trim());
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthWrite: false
    });
    this.nameplate = new THREE.Sprite(mat);
    this.nameplate.scale.set(1.42, 0.31, 1);
    this.nameplate.position.set(0, 2.22, 0);
    this.bodyRoot.add(this.nameplate);
  }

  initMaterials() {
    // Chất liệu Vinyl / Clay Toy mịn màng
    this.skinMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6cbb0,
      roughness: 0.52,
      metalness: 0.0,
      clearcoat: 0.16,
      clearcoatRoughness: 0.58,
      sheen: 0.28,
      sheenColor: new THREE.Color(0xffe6d6)
    });

    this.earInnerMat = new THREE.MeshStandardMaterial({
      color: 0xe59c84,
      roughness: 0.6
    });

    this.noseMat = new THREE.MeshPhysicalMaterial({
      color: 0xefb296,
      roughness: 0.48,
      clearcoat: 0.18
    });

    // Áo tràng trong màu vàng hoàng kim rực rỡ (kiểu Đường Tăng ảnh mẫu)
    this.robeMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5c431,
      roughness: 0.52,
      metalness: 0.02,
      clearcoat: 0.12,
      clearcoatRoughness: 0.65,
      sheen: 0.38,
      sheenColor: new THREE.Color(0xffe999)
    });

    this.robeDeepMat = new THREE.MeshPhysicalMaterial({
      color: 0xd99e1a,
      roughness: 0.58,
      sheen: 0.3,
      sheenColor: new THREE.Color(0xffd97d)
    });

    this.robeTrimMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7cf4c,
      roughness: 0.52,
      sheen: 0.32
    });

    // Áo Cà Sa Đỏ chần ô chỉ kim tuyến vàng (Phúc Điền Y kiểu Đường Tăng)
    const kasayaTex = createKasayaPatchworkTexture();
    this.kasayaRedMat = new THREE.MeshPhysicalMaterial({
      map: kasayaTex,
      roughness: 0.48,
      metalness: 0.06,
      clearcoat: 0.16,
      clearcoatRoughness: 0.6,
      sheen: 0.42,
      sheenColor: new THREE.Color(0xffb5a7)
    });

    this.collarDarkMat = new THREE.MeshStandardMaterial({
      color: 0x261812,
      roughness: 0.55
    });

    this.beadBlackMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e1512,
      roughness: 0.22,
      metalness: 0.15,
      clearcoat: 0.85
    });

    this.glassesFrameMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a2425,
      roughness: 0.28,
      metalness: 0.15,
      clearcoat: 0.55
    });

    this.glassesLensMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.15,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0
    });

    this.browMat = new THREE.MeshStandardMaterial({
      color: 0x3b2a23,
      roughness: 0.55
    });

    this.scleraMat = new THREE.MeshStandardMaterial({
      color: 0xfffaf4,
      roughness: 0.25
    });

    this.irisMat = new THREE.MeshPhysicalMaterial({
      color: 0x452718,
      roughness: 0.12,
      clearcoat: 1.0
    });

    this.pupilMat = new THREE.MeshBasicMaterial({ color: 0x160c07 });
    this.highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    this.mouthMat = new THREE.MeshStandardMaterial({
      color: 0xc27058,
      roughness: 0.5
    });

    this.sandalSoleMat = new THREE.MeshStandardMaterial({
      color: 0x9c6744,
      roughness: 0.72
    });

    this.sandalStrapMat = new THREE.MeshStandardMaterial({
      color: 0x5c3620,
      roughness: 0.62
    });
  }

  buildBodyAndRobe() {
    this.torsoGroup = new THREE.Group();
    this.bodyRoot.add(this.torsoGroup);

    // Mọi lớp thân đều dùng chung hệ số dẹt (1.04, 1, 0.88) để các bề mặt khớp nhau, không z-fighting
    const SX = 1.04;
    const SZ = 0.88;

    // 1) Cổ tròn xinh
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.122, 0.142, 0.16, 20),
      this.skinMat
    );
    neck.position.set(0, 0.88, 0);
    this.torsoGroup.add(neck);

    // 2) Áo tràng trong màu vàng hoàng kim kín vai, thân chuông bầu chibi mượt mà
    const tunicPts = [
      new THREE.Vector2(0.0, 0.10),
      new THREE.Vector2(0.285, 0.10),
      new THREE.Vector2(0.312, 0.14),
      new THREE.Vector2(0.305, 0.30),
      new THREE.Vector2(0.272, 0.48),
      new THREE.Vector2(0.238, 0.64),
      new THREE.Vector2(0.224, 0.74),
      new THREE.Vector2(0.194, 0.82),
      new THREE.Vector2(0.136, 0.865),
      new THREE.Vector2(0.0, 0.865)
    ];
    const tunicGeo = new THREE.LatheGeometry(tunicPts, 40);
    tunicGeo.scale(SX, 1, SZ);
    this.robeMesh = new THREE.Mesh(tunicGeo, this.robeMat);
    this.torsoGroup.add(this.robeMesh);

    // Viền cổ áo chữ V màu nâu đen truyền thống (như áo tràng vàng Đường Tăng trong ảnh mẫu)
    [-1, 1].forEach((side) => {
      const collarCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.125, 0.855, 0.04),
        new THREE.Vector3(side * 0.085, 0.79, 0.175),
        new THREE.Vector3(0, 0.69, 0.215)
      ]);
      const collarTrim = new THREE.Mesh(
        new THREE.TubeGeometry(collarCurve, 14, 0.016, 8, false),
        this.collarDarkMat
      );
      this.torsoGroup.add(collarTrim);
    });

    // Gấu áo tràng vàng viền đậm
    const hem = new THREE.Mesh(new THREE.TorusGeometry(0.302, 0.015, 10, 40), this.robeDeepMat);
    hem.rotation.x = Math.PI / 2;
    hem.scale.set(SX, SZ, 1);
    hem.position.y = 0.118;
    this.torsoGroup.add(hem);

    // 3) Áo Cà Sa Đỏ chần ô chỉ vàng (Phúc Điền Y) khoác kín nửa thân trái & vắt chéo qua ngực
    const kasayaShellPts = [
      new THREE.Vector2(0.326, 0.135),
      new THREE.Vector2(0.322, 0.30),
      new THREE.Vector2(0.292, 0.48),
      new THREE.Vector2(0.258, 0.64),
      new THREE.Vector2(0.244, 0.74),
      new THREE.Vector2(0.212, 0.825),
      new THREE.Vector2(0.155, 0.868)
    ];
    // Phủ toàn bộ phía vai trái (+X) ra trước ngực & vòng ra sau lưng (offset rõ +0.02 ngoài áo vàng, 0 z-fighting!)
    const kasayaShellGeo = new THREE.LatheGeometry(kasayaShellPts, 32, -Math.PI * 0.12, Math.PI * 1.18);
    kasayaShellGeo.scale(SX, 1, SZ);
    const kasayaShellMat = this.kasayaRedMat.clone();
    kasayaShellMat.side = THREE.DoubleSide;
    const kasayaShell = new THREE.Mesh(kasayaShellGeo, kasayaShellMat);
    this.torsoGroup.add(kasayaShell);

    // 4) Vạt chéo cà sa đỏ chần chỉ vàng quấn dày từ vai trái (+X) chéo ngực xuống hông phải (-X) rồi vòng ra sau lưng
    const bodyRadiusAt = (y) => {
      const prof = [
        [0.42, 0.288],
        [0.50, 0.272],
        [0.60, 0.246],
        [0.67, 0.232],
        [0.74, 0.222],
        [0.82, 0.198]
      ];
      if (y <= prof[0][0]) return prof[0][1];
      for (let i = 0; i < prof.length - 1; i++) {
        const [y0, r0] = prof[i];
        const [y1, r1] = prof[i + 1];
        if (y >= y0 && y <= y1) {
          return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0);
        }
      }
      return prof[prof.length - 1][1];
    };
    const sashPoints = [];
    const SASH_STEPS = 36;
    for (let i = 0; i < SASH_STEPS; i++) {
      const t = (i / SASH_STEPS) * Math.PI * 2;
      const phi = Math.PI * 0.5 - t;
      const y = 0.64 + Math.cos(t) * 0.19;
      const rr = bodyRadiusAt(y) + 0.036;
      sashPoints.push(new THREE.Vector3(rr * SX * Math.sin(phi), y, rr * SZ * Math.cos(phi)));
    }
    const sashCurve = new THREE.CatmullRomCurve3(sashPoints, true);
    const sashGeo = new THREE.TubeGeometry(sashCurve, 64, 0.056, 14, true);
    const sash = new THREE.Mesh(sashGeo, this.kasayaRedMat);
    this.torsoGroup.add(sash);

    // Nếp vải cà sa đỏ chần vàng phủ bả vai trái (+X)
    const leftShoulderCapGeo = new THREE.SphereGeometry(0.15, 24, 18);
    leftShoulderCapGeo.scale(1.06, 0.88, 1.05);
    const leftShoulderCap = new THREE.Mesh(leftShoulderCapGeo, this.kasayaRedMat);
    leftShoulderCap.position.set(0.218, 0.78, 0.0);
    this.torsoGroup.add(leftShoulderCap);

    // 5) Tấm vạt cà sa đỏ chần chỉ vàng rủ mềm bên trái trước bụng (đúng dáng áo Đường Tăng!)
    const drapeShape = new THREE.Shape();
    drapeShape.moveTo(-0.08, 0.25);
    drapeShape.lineTo(0.15, 0.28);
    drapeShape.lineTo(0.18, -0.25);
    drapeShape.quadraticCurveTo(0.05, -0.28, -0.10, -0.24);
    drapeShape.closePath();
    const drapeGeo = new THREE.ExtrudeGeometry(drapeShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2
    });
    const frontDrape = new THREE.Mesh(drapeGeo, this.kasayaRedMat);
    frontDrape.position.set(0.08, 0.39, 0.268);
    frontDrape.rotation.x = -0.20;
    frontDrape.rotation.y = 0.24;
    this.torsoGroup.add(frontDrape);

    // 6) Chuỗi Tràng Hạt Gỗ Đen đeo cổ rủ xuống ngực phải (giống ảnh Đường Tăng!)
    const beadCount = 22;
    for (let b = 0; b < beadCount; b++) {
      const a = (b / beadCount) * Math.PI * 2;
      const bx = -0.05 + Math.sin(a) * 0.105;
      const by = 0.67 + Math.cos(a) * 0.175;
      const bz = 0.165 + Math.max(0, -Math.cos(a)) * 0.125 + Math.cos(a) * 0.04;
      // Chỉ đặt nửa trước & cổ để không chìm vào lưng
      if (by > 0.78 || bz > 0.18) {
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), this.beadBlackMat);
        bead.position.set(bx, by, bz);
        this.torsoGroup.add(bead);
      }
    }
  }

  buildHeadAndFace() {
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 1.43, 0.01);
    this.bodyRoot.add(this.headGroup);

    // Đầu trọc chibi tròn đầy, má phúng phính nhẹ phần dưới
    const headGeo = new THREE.SphereGeometry(0.55, 48, 40);
    const posAttr = headGeo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < posAttr.count; i++) {
      v.fromBufferAttribute(posAttr, i);
      const ny = v.y / 0.55; // -1 .. 1
      // Làm bầu hai má dưới và thon vòm trán trên giống ảnh mẫu
      let cheekFactor = 1.0;
      if (ny < 0.08 && ny > -0.78) {
        cheekFactor = 1.0 + Math.sin(((0.08 - ny) / 0.86) * Math.PI) * 0.075;
      } else if (ny >= 0.08) {
        cheekFactor = 1.0 - Math.pow((ny - 0.08) / 0.92, 1.6) * 0.045;
      }
      v.x *= cheekFactor * 1.03;
      v.y *= 1.02;
      v.z *= 0.95 * (ny < 0 ? 1.02 : 0.99);
      posAttr.setXYZ(i, v.x, v.y, v.z);
    }
    headGeo.computeVertexNormals();

    const headMesh = new THREE.Mesh(headGeo, this.skinMat);
    this.headGroup.add(headMesh);

    // Đôi tai tròn to đáng yêu hai bên
    [-1, 1].forEach((side) => {
      const earGroup = new THREE.Group();
      earGroup.position.set(side * 0.555, -0.08, -0.02);
      earGroup.rotation.y = side * -0.22;
      earGroup.rotation.z = side * -0.12;

      const outerEar = new THREE.Mesh(
        new THREE.SphereGeometry(0.135, 22, 20),
        this.skinMat
      );
      outerEar.scale.set(0.68, 1.12, 0.55);
      earGroup.add(outerEar);

      const innerEar = new THREE.Mesh(
        new THREE.SphereGeometry(0.082, 16, 16),
        this.earInnerMat
      );
      innerEar.scale.set(0.62, 1.05, 0.42);
      innerEar.position.set(side * -0.01, -0.005, 0.036);
      earGroup.add(innerEar);

      this.headGroup.add(earGroup);
    });

    // Đôi lông mày cong điềm đạm trên gọng kính
    this.brows = [];
    [-1, 1].forEach((side) => {
      const browCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.095, 0.145, 0.505),
        new THREE.Vector3(side * 0.195, 0.178, 0.488),
        new THREE.Vector3(side * 0.305, 0.145, 0.442)
      ]);
      const browGeo = new THREE.TubeGeometry(browCurve, 16, 0.022, 10, false);
      const brow = new THREE.Mesh(browGeo, this.browMat);
      // Bo tròn hai đầu chân mày
      const cap1 = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), this.browMat);
      cap1.position.set(side * 0.095, 0.145, 0.505);
      const cap2 = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), this.browMat);
      cap2.position.set(side * 0.305, 0.145, 0.442);

      const browWrap = new THREE.Group();
      browWrap.add(brow, cap1, cap2);
      this.headGroup.add(browWrap);
      this.brows.push(browWrap);
    });

    // Đôi mắt 3D long lanh + mí mắt nhắm thiền định
    this.openEyesGroup = new THREE.Group();
    this.closedEyesGroup = new THREE.Group();
    this.closedEyesGroup.visible = false;
    this.headGroup.add(this.openEyesGroup, this.closedEyesGroup);

    [-1, 1].forEach((side) => {
      const eyeSocket = new THREE.Group();
      eyeSocket.position.set(side * 0.195, -0.015, 0.478);
      eyeSocket.rotation.y = side * 0.18;

      // Lòng trắng dịu nhẹ
      const sclera = new THREE.Mesh(
        new THREE.SphereGeometry(0.088, 22, 20),
        this.scleraMat
      );
      sclera.scale.set(1.08, 0.96, 0.42);
      eyeSocket.add(sclera);

      // Con ngươi nâu ấm lớn kiểu chibi
      const iris = new THREE.Mesh(
        new THREE.SphereGeometry(0.064, 22, 20),
        this.irisMat
      );
      iris.scale.set(0.98, 1.02, 0.45);
      iris.position.set(side * -0.006, -0.002, 0.018);
      eyeSocket.add(iris);

      // Đồng tử sâu
      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 16, 16),
        this.pupilMat
      );
      pupil.scale.set(1, 1, 0.4);
      pupil.position.set(side * -0.006, -0.002, 0.036);
      eyeSocket.add(pupil);

      // Đốm sáng mắt (Catchlights)
      const glintBig = new THREE.Mesh(
        new THREE.SphereGeometry(0.017, 12, 12),
        this.highlightMat
      );
      glintBig.position.set(side * -0.024, 0.022, 0.05);
      eyeSocket.add(glintBig);

      const glintSmall = new THREE.Mesh(
        new THREE.SphereGeometry(0.008, 10, 10),
        this.highlightMat
      );
      glintSmall.position.set(side * 0.018, -0.02, 0.048);
      eyeSocket.add(glintSmall);

      this.openEyesGroup.add(eyeSocket);

      // Mắt nhắm hiền từ khi chớp mắt hoặc Ngồi Thiền
      const closedCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.125, -0.022, 0.502),
        new THREE.Vector3(side * 0.195, -0.002, 0.512),
        new THREE.Vector3(side * 0.268, -0.026, 0.482)
      ]);
      const closedArc = new THREE.Mesh(
        new THREE.TubeGeometry(closedCurve, 14, 0.011, 8, false),
        this.browMat
      );
      this.closedEyesGroup.add(closedArc);
    });

    // Nốt ruồi duyên nhỏ dưới mắt phải (-X là bên phải của nhân vật, trùng khớp ảnh mẫu!)
    const beautyMark = new THREE.Mesh(
      new THREE.SphereGeometry(0.011, 10, 10),
      this.browMat
    );
    beautyMark.scale.set(1, 1, 0.45);
    beautyMark.position.set(-0.248, -0.086, 0.502);
    this.headGroup.add(beautyMark);

    // Chiếc mũi tròn xinh xắn
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(0.058, 20, 18),
      this.noseMat
    );
    nose.scale.set(1.18, 0.88, 0.82);
    nose.position.set(0, -0.075, 0.535);
    this.headGroup.add(nose);

    // Đôi má ửng hồng nhẹ bằng decal bán trong suốt mềm
    const blushTex = createSoftBlushTexture();
    const blushMat = new THREE.MeshBasicMaterial({
      map: blushTex,
      transparent: true,
      depthWrite: false
    });
    [-1, 1].forEach((side) => {
      const blushPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.15), blushMat);
      blushPlane.position.set(side * 0.315, -0.145, 0.458);
      blushPlane.rotation.y = side * 0.42;
      blushPlane.rotation.x = 0.12;
      this.headGroup.add(blushPlane);
    });

    // Nụ cười hiền từ khép môi đặc trưng
    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.118, -0.188, 0.498),
      new THREE.Vector3(-0.055, -0.212, 0.515),
      new THREE.Vector3(0.0, -0.218, 0.520),
      new THREE.Vector3(0.055, -0.212, 0.515),
      new THREE.Vector3(0.118, -0.188, 0.498)
    ]);
    const smileMesh = new THREE.Mesh(
      new THREE.TubeGeometry(smileCurve, 20, 0.0105, 8, false),
      this.mouthMat
    );
    this.headGroup.add(smileMesh);

    // Kính gọng chữ nhật bo nhẹ đặc trưng (gọng trên dày hơn nhẹ kiểu browline hiện đại)
    this.buildGlasses();
  }

  buildGlasses() {
    this.glassesGroup = new THREE.Group();
    this.glassesGroup.position.set(0, -0.008, 0.528);
    this.headGroup.add(this.glassesGroup);

    const frameW = 0.285;
    const frameH = 0.195;
    const frameR = 0.048;
    const frameShape = createRoundedFrameShape(frameW, frameH, frameR, 0.022);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 3
    });

    [-1, 1].forEach((side) => {
      const rimGroup = new THREE.Group();
      rimGroup.position.set(side * 0.205, 0, 0);
      rimGroup.rotation.y = side * -0.14;

      const rimMesh = new THREE.Mesh(frameGeo, this.glassesFrameMat);
      rimMesh.position.z = -0.009;
      rimGroup.add(rimMesh);

      // Thanh mày gọng trên dày đặc trưng (Browline bar)
      const topBrowBar = new THREE.Mesh(
        new THREE.BoxGeometry(frameW + 0.018, 0.028, 0.026),
        this.glassesFrameMat
      );
      topBrowBar.position.set(0, frameH / 2 - 0.006, 0.002);
      rimGroup.add(topBrowBar);

      // Tròng kính trong suốt phản chiếu nhẹ
      const lens = new THREE.Mesh(
        new THREE.PlaneGeometry(frameW - 0.036, frameH - 0.036),
        this.glassesLensMat
      );
      lens.position.z = 0.003;
      rimGroup.add(lens);

      // Chốt bản lề kim loại nhỏ ngoài rìa kính
      const pin = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, 0.012, 0.028),
        new THREE.MeshStandardMaterial({ color: 0xc2b59b, metalness: 0.6, roughness: 0.3 })
      );
      pin.position.set(side * (frameW / 2 + 0.004), frameH / 2 - 0.022, 0);
      rimGroup.add(pin);

      this.glassesGroup.add(rimGroup);

      // Gọng kính kéo ra sau tai
      const templeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.345, 0.072, -0.018),
        new THREE.Vector3(side * 0.485, 0.058, -0.24),
        new THREE.Vector3(side * 0.525, 0.018, -0.49),
        new THREE.Vector3(side * 0.515, -0.045, -0.55)
      ]);
      const templeArm = new THREE.Mesh(
        new THREE.TubeGeometry(templeCurve, 14, 0.011, 8, false),
        this.glassesFrameMat
      );
      this.glassesGroup.add(templeArm);
    });

    // Cầu kính nối qua sống mũi
    const bridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.068, 0.048, 0.012),
      new THREE.Vector3(0, 0.062, 0.024),
      new THREE.Vector3(0.068, 0.048, 0.012)
    ]);
    const bridge = new THREE.Mesh(
      new THREE.TubeGeometry(bridgeCurve, 10, 0.013, 8, false),
      this.glassesFrameMat
    );
    this.glassesGroup.add(bridge);

    // Kính Râm Thiền Sư (Cool Sunglasses 3D mở khóa trong Shop)
    this.buildCoolSunglasses();
  }

  buildCoolSunglasses() {
    this.sunglassesGroup = new THREE.Group();
    this.sunglassesGroup.position.set(0, -0.006, 0.538);
    this.sunglassesGroup.visible = false;
    this.headGroup.add(this.sunglassesGroup);

    const goldRimMat = new THREE.MeshStandardMaterial({
      color: 0xf4c44e,
      roughness: 0.18,
      metalness: 0.88
    });
    const darkLensMat = new THREE.MeshPhysicalMaterial({
      color: 0x101828,
      roughness: 0.05,
      metalness: 0.45,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0
    });

    const lensW = 0.275;
    const lensH = 0.175;
    const rimShape = createRoundedFrameShape(lensW + 0.028, lensH + 0.028, 0.055, 0.016);
    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 3
    });

    // Tròng kính bo tròn mượt mà khớp khít gọng vàng
    const lensShape = new THREE.Shape();
    const hw = lensW / 2;
    const hh = lensH / 2;
    const r = 0.046;
    lensShape.moveTo(-hw + r, -hh);
    lensShape.lineTo(hw - r, -hh);
    lensShape.quadraticCurveTo(hw, -hh, hw, -hh + r);
    lensShape.lineTo(hw, hh - r);
    lensShape.quadraticCurveTo(hw, hh, hw - r, hh);
    lensShape.lineTo(-hw + r, hh);
    lensShape.quadraticCurveTo(-hw, hh, -hw, hh - r);
    lensShape.lineTo(-hw, -hh + r);
    lensShape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    const lensGeo = new THREE.ExtrudeGeometry(lensShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.002,
      bevelSegments: 2
    });

    [-1, 1].forEach((side) => {
      const unit = new THREE.Group();
      unit.position.set(side * 0.205, 0, 0);
      unit.rotation.y = side * -0.15;

      const rim = new THREE.Mesh(rimGeo, goldRimMat);
      rim.position.z = -0.009;
      const darkLens = new THREE.Mesh(lensGeo, darkLensMat);
      darkLens.position.z = -0.006;

      // Vệt sáng phản chiếu chéo mềm mại trên tròng kính mát
      const shine = new THREE.Mesh(
        new THREE.PlaneGeometry(0.032, lensH * 0.72),
        new THREE.MeshBasicMaterial({ color: 0xfff8e7, transparent: true, opacity: 0.22 })
      );
      shine.position.set(-0.045, 0.005, 0.012);
      shine.rotation.z = -0.38;

      unit.add(rim, darkLens, shine);
      this.sunglassesGroup.add(unit);
    });

    // Cầu kính đôi kiểu Aviator mạ vàng sang trọng
    const bridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.068, 0.052, 0.008),
      new THREE.Vector3(0, 0.064, 0.018),
      new THREE.Vector3(0.068, 0.052, 0.008)
    ]);
    const bridge = new THREE.Mesh(
      new THREE.TubeGeometry(bridgeCurve, 10, 0.01, 8, false),
      goldRimMat
    );
    this.sunglassesGroup.add(bridge);
  }

  buildArmsAndHands() {
    // Tay phải (-X): Mặc ống tay áo tràng vàng rộng kiểu Đường Tăng, bàn tay tròn chắp phía trước
    this.rightArmPivot = new THREE.Group();
    this.rightArmPivot.position.set(-0.238, 0.75, 0.025);
    this.torsoGroup.add(this.rightArmPivot);

    const rightArmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.058, -0.11, 0.095),
      new THREE.Vector3(0.025, -0.21, 0.225),
      new THREE.Vector3(0.145, -0.238, 0.285)
    ]);
    const rightArmMesh = new THREE.Mesh(
      new THREE.TubeGeometry(rightArmCurve, 20, 0.072, 16, false),
      this.robeMat
    );
    const rightShoulderCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.084, 16, 16),
      this.robeMat
    );
    const rightCuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.076, 0.014, 10, 22),
      this.robeDeepMat
    );
    rightCuff.position.set(0.145, -0.238, 0.285);
    rightCuff.rotation.y = -0.85;
    this.rightArmPivot.add(rightShoulderCap, rightArmMesh, rightCuff);

    // Bàn tay phải tròn xinh
    this.rightHand = new THREE.Group();
    this.rightHand.position.set(0.198, -0.244, 0.308);
    const rPalm = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 16), this.skinMat);
    rPalm.scale.set(1.12, 0.88, 0.78);
    this.rightHand.add(rPalm);
    for (let f = 0; f < 3; f++) {
      const finger = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.013, 0.028, 6, 8),
        this.skinMat
      );
      finger.position.set(0.042, 0.018 - f * 0.02, 0.018);
      finger.rotation.z = Math.PI / 2 - 0.15;
      this.rightHand.add(finger);
    }
    this.rightArmPivot.add(this.rightHand);

    // Tay trái (+X): Phủ tay áo cà sa đỏ chần chỉ vàng rộng, bàn tay lồng vào tay phải
    this.leftArmPivot = new THREE.Group();
    this.leftArmPivot.position.set(0.238, 0.75, 0.025);
    this.torsoGroup.add(this.leftArmPivot);

    const leftSleeveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.058, -0.10, 0.095),
      new THREE.Vector3(-0.012, -0.19, 0.215),
      new THREE.Vector3(-0.118, -0.228, 0.282)
    ]);
    const leftSleeveMesh = new THREE.Mesh(
      new THREE.TubeGeometry(leftSleeveCurve, 20, 0.078, 16, false),
      this.kasayaRedMat
    );
    // Viền cổ tay áo cà sa viền vàng kim
    const sleeveCuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.082, 0.015, 12, 24),
      this.robeTrimMat
    );
    sleeveCuff.position.set(-0.118, -0.228, 0.282);
    sleeveCuff.rotation.y = 0.85;

    this.leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.054, 16, 16), this.skinMat);
    this.leftHand.scale.set(1.08, 0.85, 0.75);
    this.leftHand.position.set(-0.178, -0.244, 0.300);

    this.leftArmPivot.add(leftSleeveMesh, sleeveCuff, this.leftHand);
  }

  buildSandals() {
    this.feetGroup = new THREE.Group();
    this.bodyRoot.add(this.feetGroup);

    this.leftFoot = this.createSingleSandalFoot(1);
    this.leftFoot.position.set(0.115, 0.0, 0.03);

    this.rightFoot = this.createSingleSandalFoot(-1);
    this.rightFoot.position.set(-0.115, 0.0, 0.03);

    this.feetGroup.add(this.leftFoot, this.rightFoot);
  }

  createSingleSandalFoot(side) {
    const footWrap = new THREE.Group();

    // Đế dép nâu bo tròn
    const soleGeo = new THREE.CylinderGeometry(0.088, 0.092, 0.028, 20);
    soleGeo.scale(0.92, 1.0, 1.32);
    const sole = new THREE.Mesh(soleGeo, this.sandalSoleMat);
    sole.position.y = 0.015;
    footWrap.add(sole);

    // Bàn chân mũm mĩm trên đế dép
    const footGeo = new THREE.SphereGeometry(0.074, 18, 16);
    footGeo.scale(0.95, 0.68, 1.25);
    const foot = new THREE.Mesh(footGeo, this.skinMat);
    foot.position.set(0, 0.055, 0.005);
    footWrap.add(foot);

    // Quai dép kẹp chữ V màu nâu đậm
    [-1, 1].forEach((s) => {
      const strapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.058, 0.085),
        new THREE.Vector3(s * 0.045, 0.078, 0.03),
        new THREE.Vector3(s * 0.072, 0.026, -0.025)
      ]);
      const strap = new THREE.Mesh(
        new THREE.TubeGeometry(strapCurve, 10, 0.011, 8, false),
        this.sandalStrapMat
      );
      footWrap.add(strap);
    });

    // Cổ chân nhỏ
    const ankle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.054, 0.08, 14),
      this.skinMat
    );
    ankle.position.set(side * -0.005, 0.10, -0.015);
    footWrap.add(ankle);

    return footWrap;
  }

  buildLotusPoseLegs() {
    // Đôi chân xếp bằng Kiết Già khi Ngồi Thiền
    this.lotusLegsGroup = new THREE.Group();
    this.lotusLegsGroup.visible = false;
    this.bodyRoot.add(this.lotusLegsGroup);

    [-1, 1].forEach((side) => {
      const kneeGeo = new THREE.SphereGeometry(0.19, 20, 16);
      kneeGeo.scale(1.25, 0.62, 0.95);
      const knee = new THREE.Mesh(kneeGeo, this.robeMat);
      knee.position.set(side * 0.21, 0.14, 0.08);
      knee.rotation.z = side * -0.15;
      this.lotusLegsGroup.add(knee);
    });

    // Bàn chân nhỏ lấp ló trong thế hoa sen
    const lotusSole = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 14, 14),
      this.skinMat
    );
    lotusSole.scale.set(1.2, 0.65, 0.85);
    lotusSole.position.set(0.07, 0.19, 0.24);
    this.lotusLegsGroup.add(lotusSole);
  }

  buildProps() {
    // 1. Chổi Tre Quét Sân Chùa (Bamboo Broom)
    this.broomGroup = new THREE.Group();
    this.broomGroup.visible = false;

    this.broomPoleMat = new THREE.MeshStandardMaterial({
      color: 0xa87c3e,
      roughness: 0.55,
      metalness: 0.05
    });
    this.broomBristleMat = new THREE.MeshStandardMaterial({
      color: 0xd6a84f,
      roughness: 0.82
    });

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.025, 1.05, 12),
      this.broomPoleMat
    );
    pole.position.y = 0.22;
    this.broomGroup.add(pole);

    // Đốt tre
    [-0.12, 0.14, 0.42, 0.66].forEach((py) => {
      const node = new THREE.Mesh(
        new THREE.TorusGeometry(0.025, 0.005, 8, 16),
        this.broomPoleMat
      );
      node.rotation.x = Math.PI / 2;
      node.position.y = py;
      this.broomGroup.add(node);
    });

    // Đầu chổi rơm/tre xòe quạt
    const broomHead = new THREE.Mesh(
      new THREE.ConeGeometry(0.19, 0.44, 16),
      this.broomBristleMat
    );
    broomHead.scale.set(1.15, 1.0, 0.52);
    broomHead.position.y = -0.36;
    this.broomGroup.add(broomHead);

    // Dây mây buộc cổ chổi
    const binding = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.068, 0.07, 14),
      new THREE.MeshStandardMaterial({ color: 0x7c3f1d, roughness: 0.7 })
    );
    binding.position.y = -0.21;
    this.broomGroup.add(binding);

    this.broomGroup.position.set(0.0, 0.46, 0.36);
    this.broomGroup.rotation.z = 0.22;
    this.broomGroup.rotation.x = 0.16;
    this.torsoGroup.add(this.broomGroup);

    // 2. Dùi Gõ Mõ (Wooden Mallet)
    this.malletGroup = new THREE.Group();
    this.malletGroup.visible = false;
    const malletStick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.015, 0.28, 10),
      new THREE.MeshStandardMaterial({ color: 0x6b3f24, roughness: 0.5 })
    );
    malletStick.rotation.x = Math.PI / 2;
    malletStick.position.z = 0.11;
    const malletTip = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0x9b5328, roughness: 0.45 })
    );
    malletTip.position.z = 0.25;
    this.malletGroup.add(malletStick, malletTip);
    this.malletGroup.position.set(-0.04, 0.52, 0.30);
    this.torsoGroup.add(this.malletGroup);

    // 3. Vòng Hào Quang Tâm Tĩnh (Mở khóa trong Công Đức Đường)
    this.haloGroup = new THREE.Group();
    this.haloGroup.visible = false;
    this.haloGroup.position.set(0, 1.48, -0.32);

    const haloOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.66, 0.022, 14, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffe28a,
        transparent: true,
        opacity: 0.85
      })
    );
    const haloGlow = new THREE.Mesh(
      new THREE.RingGeometry(0.54, 0.72, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffc857,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide
      })
    );
    this.haloGroup.add(haloOuter, haloGlow);
    this.bodyRoot.add(this.haloGroup);

    // 4. Vòng Sóng Tịnh Tâm & Hào Quang Quẻ Xăm tạm thời quanh chân chú tiểu
    this.tempAuraRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.88, 36),
      new THREE.MeshBasicMaterial({
        color: 0xffd54f,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide
      })
    );
    this.tempAuraRing.rotation.x = -Math.PI / 2;
    this.tempAuraRing.position.y = 0.04;
    this.tempAuraRing.visible = false;
    this.group.add(this.tempAuraRing);

    this.purifyWaveRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.8, 40),
      new THREE.MeshBasicMaterial({
        color: 0xffe082,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide
      })
    );
    this.purifyWaveRing.rotation.x = -Math.PI / 2;
    this.purifyWaveRing.position.y = 0.85;
    this.purifyWaveRing.visible = false;
    this.group.add(this.purifyWaveRing);

    // 5. Vệt ánh sáng vàng uốn cong khi vung chổi quét lá (Golden Broom Swoosh Trail)
    const trailGeo = new THREE.RingGeometry(0.48, 0.96, 24, 1, -0.75, 1.5);
    trailGeo.rotateX(-Math.PI / 2);
    this.sweepTrailMesh = new THREE.Mesh(
      trailGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffe47a,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    this.sweepTrailMesh.position.set(0, 0.24, 0.42);
    this.sweepTrailMesh.visible = false;
    this.group.add(this.sweepTrailMesh);

    // 6. Mão Tỳ Lô Đường Tăng (3D Shop Accessory)
    this.tangCrownGroup = new THREE.Group();
    this.tangCrownGroup.position.set(0, 0.44, 0.02);
    this.tangCrownGroup.visible = false;
    const crownRedMat = new THREE.MeshStandardMaterial({ color: 0xc92020, roughness: 0.42 });
    const crownGoldMat = new THREE.MeshStandardMaterial({ color: 0xffd54f, roughness: 0.24, metalness: 0.78 });
    const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.24, 24), crownRedMat);
    const crownRim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.032, 10, 28), crownGoldMat);
    crownRim.rotation.x = Math.PI / 2;
    crownRim.position.y = -0.1;
    this.tangCrownGroup.add(crownBand, crownRim);
    for (let p = 0; p < 5; p++) {
      const a = -0.95 + (p / 4) * 1.9;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 4), p % 2 === 0 ? crownGoldMat : crownRedMat);
      petal.position.set(Math.sin(a) * 0.43, 0.14, Math.cos(a) * 0.43);
      petal.rotation.y = a;
      this.tangCrownGroup.add(petal);
    }
    const crownFlame = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 8), crownGoldMat);
    crownFlame.position.set(0, 0.24, 0);
    this.tangCrownGroup.add(crownFlame);
    // Hai dải lụa vàng rủ hai bên mão kiểu Đường Tăng
    [-1, 1].forEach((side) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.02), crownGoldMat);
      strap.position.set(side * 0.45, -0.34, 0.08);
      this.tangCrownGroup.add(strap);
    });
    this.headGroup.add(this.tangCrownGroup);

    // 7. Tích Trượng Cửu Hoàn Đường Tăng (3D Shop Accessory)
    this.zenStaffGroup = new THREE.Group();
    this.zenStaffGroup.position.set(-0.56, 1.05, 0.06);
    this.zenStaffGroup.visible = false;
    const staffMetalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.88 });
    const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 2.05, 12), staffMetalMat);
    const staffCrown = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 10, 20), crownGoldMat);
    staffCrown.position.y = 1.08;
    const staffCrown2 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 10, 20), crownGoldMat);
    staffCrown2.rotation.y = Math.PI / 2;
    staffCrown2.position.y = 1.08;
    const staffTip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 8), crownGoldMat);
    staffTip.position.y = 1.32;
    this.zenStaffGroup.add(staffShaft, staffCrown, staffCrown2, staffTip);
    this.bodyRoot.add(this.zenStaffGroup);

    // 8. Vòng Tràng Hạt Ngọc Bích Bay Quanh Người (3D Shop Accessory)
    this.jadeOrbGroup = new THREE.Group();
    this.jadeOrbGroup.position.set(0, 0.95, 0);
    this.jadeOrbGroup.visible = false;
    const jadeMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.65,
      roughness: 0.18,
      metalness: 0.3
    });
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * Math.PI * 2;
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), jadeMat);
      orb.position.set(Math.cos(a) * 0.82, Math.sin(a * 2) * 0.12, Math.sin(a) * 0.82);
      this.jadeOrbGroup.add(orb);
    }
    this.bodyRoot.add(this.jadeOrbGroup);

    // 9. Bàn Tính Vàng Kinh Tế (3D Shop Accessory — lơ lửng bên vai chú tiểu)
    this.goldenAbacusGroup = new THREE.Group();
    this.goldenAbacusGroup.position.set(0.56, 1.18, 0.08);
    this.goldenAbacusGroup.rotation.set(0.06, -0.28, -0.08);
    this.goldenAbacusGroup.visible = false;

    const abacusFrameMat = new THREE.MeshStandardMaterial({
      color: 0xffcf40,
      emissive: 0xb45309,
      emissiveIntensity: 0.3,
      roughness: 0.2,
      metalness: 0.86
    });
    const abacusRodMat = new THREE.MeshStandardMaterial({
      color: 0xfff0b3,
      roughness: 0.22,
      metalness: 0.9
    });
    const abacusBeadMat = new THREE.MeshPhysicalMaterial({
      color: 0xffe066,
      emissive: 0xd97706,
      emissiveIntensity: 0.42,
      roughness: 0.16,
      metalness: 0.78,
      clearcoat: 0.65
    });
    const abacusJadeBeadMat = new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.35,
      clearcoat: 0.6
    });

    const abW = 0.34;
    const abH = 0.24;
    const barThick = 0.024;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(abW, barThick, 0.032), abacusFrameMat);
    topBar.position.y = abH / 2;
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(abW, barThick, 0.032), abacusFrameMat);
    botBar.position.y = -abH / 2;
    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, abH + barThick, 0.032), abacusFrameMat);
    leftBar.position.x = -abW / 2;
    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, abH + barThick, 0.032), abacusFrameMat);
    rightBar.position.x = abW / 2;
    const dividerBeam = new THREE.Mesh(new THREE.BoxGeometry(abW - barThick, 0.016, 0.034), abacusFrameMat);
    dividerBeam.position.y = 0.044;
    this.goldenAbacusGroup.add(topBar, botBar, leftBar, rightBar, dividerBeam);

    this.abacusFloatingBeads = [];
    const rodCount = 5;
    const beadGeo = new THREE.SphereGeometry(0.021, 10, 8);
    beadGeo.scale(1.12, 0.64, 1.12);
    const rodGeo = new THREE.CylinderGeometry(0.0055, 0.0055, abH - barThick * 0.6, 8);

    for (let r = 0; r < rodCount; r++) {
      const rx = ((r - (rodCount - 1) / 2) / (rodCount - 1)) * (abW - 0.09);
      const rod = new THREE.Mesh(rodGeo, abacusRodMat);
      rod.position.x = rx;
      this.goldenAbacusGroup.add(rod);

      // Hạt Thiên Châu phía trên thanh ngang
      const heavenBead = new THREE.Mesh(beadGeo, r === 2 ? abacusJadeBeadMat : abacusBeadMat);
      const baseHeavenY = r % 2 === 0 ? 0.072 : 0.092;
      heavenBead.position.set(rx, baseHeavenY, 0);
      this.goldenAbacusGroup.add(heavenBead);
      this.abacusFloatingBeads.push({ mesh: heavenBead, baseY: baseHeavenY, phase: r * 1.1, amp: 0.009 });

      // 3 Hạt Địa Châu phía dưới thanh ngang
      for (let b = 0; b < 3; b++) {
        const pushedUp = (r + b) % 2 === 0;
        const by = -0.082 + b * 0.032 + (pushedUp ? 0.018 : 0);
        const earthBead = new THREE.Mesh(beadGeo, abacusBeadMat);
        earthBead.position.set(rx, by, 0);
        this.goldenAbacusGroup.add(earthBead);
      }
    }

    const abacusHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.19, 0.24, 28),
      new THREE.MeshBasicMaterial({
        color: 0xffe082,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    abacusHalo.position.z = -0.018;
    this.goldenAbacusGroup.add(abacusHalo);
    this.bodyRoot.add(this.goldenAbacusGroup);

    // 10. Cuộn Chân Kinh Học Thần (3D Shop Accessory — 3 cuộn kinh vàng buộc nơ lụa đỏ xoay quanh người)
    this.sutraScrollAuraGroup = new THREE.Group();
    this.sutraScrollAuraGroup.position.set(0, 1.15, 0);
    this.sutraScrollAuraGroup.visible = false;
    this.sutraScrollItems = [];

    const scrollPaperMat = new THREE.MeshStandardMaterial({
      color: 0xffe082,
      emissive: 0xd97706,
      emissiveIntensity: 0.52,
      roughness: 0.26,
      metalness: 0.42
    });
    const scrollCapMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      roughness: 0.35,
      metalness: 0.25
    });
    const scrollRibbonMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x991b1b,
      emissiveIntensity: 0.35,
      roughness: 0.38
    });

    const scrollBodyGeo = new THREE.CylinderGeometry(0.046, 0.046, 0.34, 14);
    const scrollEndCapGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.03, 14);
    const scrollSpindleGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.075, 10);
    const ribbonBandGeo = new THREE.TorusGeometry(0.05, 0.012, 8, 18);
    const ribbonTailGeo = new THREE.BoxGeometry(0.024, 0.14, 0.008);

    for (let s = 0; s < 3; s++) {
      const ang = (s / 3) * Math.PI * 2;
      const scrollUnit = new THREE.Group();
      scrollUnit.position.set(Math.cos(ang) * 0.92, 0, Math.sin(ang) * 0.92);
      scrollUnit.rotation.y = -ang + Math.PI / 2;

      const tiltWrap = new THREE.Group();
      tiltWrap.rotation.z = 0.22;

      const body = new THREE.Mesh(scrollBodyGeo, scrollPaperMat);
      tiltWrap.add(body);

      [-1, 1].forEach((dir) => {
        const cap = new THREE.Mesh(scrollEndCapGeo, scrollCapMat);
        cap.position.y = dir * 0.175;
        const spindle = new THREE.Mesh(scrollSpindleGeo, crownGoldMat);
        spindle.position.y = dir * 0.205;
        tiltWrap.add(cap, spindle);
      });

      const ribbonBand = new THREE.Mesh(ribbonBandGeo, scrollRibbonMat);
      ribbonBand.rotation.x = Math.PI / 2;
      tiltWrap.add(ribbonBand);

      [-1, 1].forEach((side) => {
        const tail = new THREE.Mesh(ribbonTailGeo, scrollRibbonMat);
        tail.position.set(side * 0.032, -0.068, 0.052);
        tail.rotation.z = side * -0.32;
        tail.rotation.x = 0.18;
        tiltWrap.add(tail);
      });

      const scrollGlow = new THREE.Mesh(
        new THREE.RingGeometry(0.075, 0.135, 18),
        new THREE.MeshBasicMaterial({
          color: 0xffe47a,
          transparent: true,
          opacity: 0.36,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      tiltWrap.add(scrollGlow);

      scrollUnit.add(tiltWrap);
      this.sutraScrollAuraGroup.add(scrollUnit);
      this.sutraScrollItems.push({ group: scrollUnit, tiltWrap, phase: ang });
    }
    this.bodyRoot.add(this.sutraScrollAuraGroup);
  }

  buildContactShadow() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
    grad.addColorStop(0, 'rgba(38, 22, 10, 0.42)');
    grad.addColorStop(0.65, 'rgba(38, 22, 10, 0.16)');
    grad.addColorStop(1, 'rgba(38, 22, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    const shadowTex = new THREE.CanvasTexture(canvas);
    this.shadowBlob = new THREE.Mesh(
      new THREE.PlaneGeometry(0.98, 0.98),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false
      })
    );
    this.shadowBlob.rotation.x = -Math.PI / 2;
    this.shadowBlob.position.y = 0.012;
    this.group.add(this.shadowBlob);
  }

  enableShadows() {
    this.bodyRoot.traverse((child) => {
      if (child.isMesh && child.material && !child.material.transparent) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }

  setBroomEquipped(equipped) {
    this.hasBroomEquipped = equipped;
    this.updatePropsVisibility();
  }

  setHaloUnlocked(unlocked) {
    this.hasHaloUnlocked = unlocked;
    this.updateHaloVisibility();
  }

  setTempGoldenAura(active) {
    this.hasTempGoldenAura = active;
    this.tempAuraRing.visible = active;
    this.updateHaloVisibility();
  }

  updateHaloVisibility() {
    this.haloGroup.visible = this.hasHaloUnlocked || this.hasTempGoldenAura;
  }

  setCoolSunglasses(equipped) {
    this.hasCoolSunglasses = equipped;
    if (this.sunglassesGroup) this.sunglassesGroup.visible = equipped;
    if (this.glassesGroup) this.glassesGroup.visible = !equipped;
  }

  setTangCrown(equipped) {
    if (this.tangCrownGroup) this.tangCrownGroup.visible = equipped;
  }

  setZenStaff(equipped) {
    if (this.zenStaffGroup) this.zenStaffGroup.visible = equipped;
  }

  setJadeOrbAura(equipped) {
    if (this.jadeOrbGroup) this.jadeOrbGroup.visible = Boolean(equipped);
  }

  setGoldenAbacus(equipped) {
    this.hasGoldenAbacus = Boolean(equipped);
    if (this.goldenAbacusGroup) {
      this.goldenAbacusGroup.visible = this.hasGoldenAbacus && !this.isFirstPersonHidden;
    }
  }

  setSutraScrollAura(equipped) {
    this.hasSutraScrollAura = Boolean(equipped);
    if (this.sutraScrollAuraGroup) {
      this.sutraScrollAuraGroup.visible = this.hasSutraScrollAura && !this.isFirstPersonHidden;
    }
  }

  setGoldenBroom(equipped) {
    this.hasGoldenBroom = equipped;
    if (equipped) {
      this.broomPoleMat.color.setHex(0xf2c14e);
      this.broomPoleMat.metalness = 0.65;
      this.broomPoleMat.roughness = 0.24;
      this.broomBristleMat.color.setHex(0xffe169);
    } else {
      this.broomPoleMat.color.setHex(0xa87c3e);
      this.broomPoleMat.metalness = 0.05;
      this.broomPoleMat.roughness = 0.55;
      this.broomBristleMat.color.setHex(0xd6a84f);
    }
  }

  triggerPurifyWave() {
    this.purifyPulseTimer = 0.65;
    this.purifyWaveRing.visible = true;
    this.strikeActionTimer = 0.32;
  }

  triggerSweepSwing() {
    this.sweepActionTimer = 0.46;
    this.squashTimer = 0.22;
    if (this.sweepTrailMesh) {
      this.sweepTrailMesh.visible = true;
      this.sweepTrailMesh.material.color.setHex(this.hasGoldenBroom ? 0xfff08a : 0xffd269);
    }
  }

  triggerChantStrike() {
    this.strikeActionTimer = 0.28;
    this.squashTimer = 0.2;
  }

  // Nhịp cúi lạy nguyên người mượt mà mỗi lần spam phím F / nút Vái Lạy Farm Công Đức
  triggerQuickBow() {
    this.quickBowTimer = this.quickBowDuration;
    this.strikeActionTimer = 0.24;
    this.squashTimer = 0.16;
  }

  // Vái lạy 3 lần nguyên người trước bàn thờ Siêu Nhân
  startWorship(bows = 3, duration = 2.8) {
    this.worshipBows = bows;
    this.worshipDuration = duration;
    this.worshipTimer = duration;
    this.updatePropsVisibility();
  }

  isWorshipping() {
    return this.worshipTimer > 0;
  }

  isBowing() {
    return this.worshipTimer > 0;
  }

  setFirstPersonHidden(hidden) {
    this.isFirstPersonHidden = hidden;
    if (this.headGroup) this.headGroup.visible = !hidden;
    if (this.haloGroup) this.haloGroup.visible = !hidden && (this.hasHaloUnlocked || this.hasTempGoldenAura);
    if (this.nameplate) this.nameplate.visible = !hidden;
    if (this.goldenAbacusGroup) this.goldenAbacusGroup.visible = !hidden && this.hasGoldenAbacus;
    if (this.sutraScrollAuraGroup) this.sutraScrollAuraGroup.visible = !hidden && this.hasSutraScrollAura;
  }

  setState(newState) {
    if (this.state === newState) return;
    this.state = newState;

    const isMeditating = newState === 'meditate';
    this.feetGroup.visible = !isMeditating;
    this.lotusLegsGroup.visible = isMeditating;

    this.updatePropsVisibility();
  }

  updatePropsVisibility() {
    // Chỉ hiển thị chổi khi người chơi chủ động rút chổi (phím B hoặc nút HUD), không tự hiện khi bấm Space
    const showBroom =
      this.hasBroomEquipped &&
      !this.isWorshipping() &&
      this.state !== 'meditate' &&
      this.state !== 'chant' &&
      this.state !== 'bell';
    this.broomGroup.visible = showBroom;
    this.malletGroup.visible = this.state === 'chant';
  }

  update(dt, isMoving = false, onFootstep = null) {
    this.animTime += dt;

    // Chớp mắt tự nhiên (hoặc nhắm mắt an định khi ngồi thiền)
    if (this.state === 'meditate') {
      this.openEyesGroup.visible = false;
      this.closedEyesGroup.visible = true;
    } else {
      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        this.blinkDuration = 0.13;
        this.blinkTimer = 2.6 + Math.random() * 3.4;
      }
      if (this.blinkDuration > 0) {
        this.blinkDuration -= dt;
        this.openEyesGroup.visible = false;
        this.closedEyesGroup.visible = true;
      } else {
        this.openEyesGroup.visible = true;
        this.closedEyesGroup.visible = false;
      }
    }

    // Xoay nhẹ hào quang & vòng ngọc bích / tích trượng nếu đã mở khóa
    if (this.haloGroup.visible) {
      this.haloGroup.rotation.z += dt * 0.55;
      const pulse = 1 + Math.sin(this.animTime * 2.5) * 0.045;
      this.haloGroup.scale.setScalar(pulse);
    }
    if (this.jadeOrbGroup && this.jadeOrbGroup.visible) {
      this.jadeOrbGroup.rotation.y += dt * 1.35;
      this.jadeOrbGroup.position.y = 0.95 + Math.sin(this.animTime * 2.6) * 0.08;
    }
    if (this.zenStaffGroup && this.zenStaffGroup.visible) {
      this.zenStaffGroup.position.y = 1.05 + Math.sin(this.animTime * 2.4) * 0.05;
      this.zenStaffGroup.rotation.z = Math.sin(this.animTime * 1.6) * 0.04;
    }
    if (this.goldenAbacusGroup && this.goldenAbacusGroup.visible) {
      this.goldenAbacusGroup.position.y = 1.18 + Math.sin(this.animTime * 2.7) * 0.055;
      this.goldenAbacusGroup.rotation.y = -0.28 + Math.sin(this.animTime * 1.8) * 0.16;
      this.goldenAbacusGroup.rotation.z = -0.08 + Math.cos(this.animTime * 2.1) * 0.045;
      if (this.abacusFloatingBeads) {
        this.abacusFloatingBeads.forEach((b) => {
          b.mesh.position.y = b.baseY + Math.sin(this.animTime * 4.2 + b.phase) * b.amp;
        });
      }
    }
    if (this.sutraScrollAuraGroup && this.sutraScrollAuraGroup.visible) {
      this.sutraScrollAuraGroup.rotation.y += dt * 1.15;
      this.sutraScrollAuraGroup.position.y = 1.15 + Math.sin(this.animTime * 2.2) * 0.05;
      if (this.sutraScrollItems) {
        this.sutraScrollItems.forEach((item) => {
          item.group.position.y = Math.sin(this.animTime * 3.1 + item.phase) * 0.065;
          item.tiltWrap.rotation.y += dt * 1.4;
        });
      }
    }

    if (this.tempAuraRing && this.tempAuraRing.visible) {
      this.tempAuraRing.rotation.z -= dt * 1.4;
      const s = 1 + Math.sin(this.animTime * 3.8) * 0.08;
      this.tempAuraRing.scale.setScalar(s);
    }

    if (this.purifyPulseTimer > 0) {
      this.purifyPulseTimer = Math.max(0, this.purifyPulseTimer - dt);
      const p = 1 - this.purifyPulseTimer / 0.65;
      this.purifyWaveRing.scale.setScalar(1 + p * 6.5);
      this.purifyWaveRing.material.opacity = (1 - p) * 0.85;
      if (this.purifyPulseTimer === 0) this.purifyWaveRing.visible = false;
    }

    // Đếm ngược động tác quét lá & gõ mõ
    if (this.sweepActionTimer > 0) {
      this.sweepActionTimer = Math.max(0, this.sweepActionTimer - dt);
      this.updatePropsVisibility();
    }
    if (this.strikeActionTimer > 0) {
      this.strikeActionTimer = Math.max(0, this.strikeActionTimer - dt);
    }

    // Reset tư thế chuẩn trước khi áp hiệu ứng từng trạng thái
    this.bodyRoot.position.set(0, 0, 0);
    this.bodyRoot.rotation.set(0, 0, 0);
    this.bodyRoot.scale.set(1, 1, 1);
    this.torsoGroup.position.set(0, 0, 0);
    this.torsoGroup.rotation.set(0, 0, 0);
    this.headGroup.position.set(0, 1.43, 0.01);
    this.headGroup.rotation.set(0, 0, 0);
    this.rightArmPivot.rotation.set(0, 0, 0);
    this.leftArmPivot.rotation.set(0, 0, 0);

    // Squash-and-stretch đàn hồi dễ thương khi hành động
    if (this.squashTimer > 0) {
      this.squashTimer = Math.max(0, this.squashTimer - dt);
      const sq = Math.sin((this.squashTimer / 0.22) * Math.PI) * 0.075;
      this.bodyRoot.scale.set(1 + sq, 1 - sq * 1.15, 1 + sq);
    }

    // Biểu cảm chân mày sinh động theo trạng thái
    if (this.brows && this.brows.length === 2) {
      const browLift =
        this.state === 'meditate'
          ? -0.012
          : this.strikeActionTimer > 0
          ? 0.018
          : Math.sin(this.animTime * 1.8) * 0.004;
      this.brows.forEach((b) => {
        b.position.y = browLift;
      });
    }

    // Vệt ánh sáng vàng quét chổi (Golden Broom Swoosh Trail)
    if (this.sweepTrailMesh) {
      if (this.sweepActionTimer > 0) {
        const p = 1 - this.sweepActionTimer / 0.46;
        this.sweepTrailMesh.visible = true;
        this.sweepTrailMesh.rotation.y = (p - 0.5) * 1.9;
        this.sweepTrailMesh.scale.setScalar(0.85 + p * 0.45);
        this.sweepTrailMesh.material.opacity = Math.sin(p * Math.PI) * (this.hasGoldenBroom ? 0.85 : 0.55);
      } else {
        this.sweepTrailMesh.visible = false;
        this.sweepTrailMesh.material.opacity = 0;
      }
    }

    if (this.state === 'meditate') {
      // Ngồi thiền lơ lửng êm ái trên chiếu Bồ Đoàn
      const breathWave = (Math.sin(this.animTime * 1.6) + 1) * 0.5;
      this.bodyRoot.position.y = 0.08 + breathWave * 0.045;
      this.torsoGroup.scale.set(1 + breathWave * 0.025, 1 + breathWave * 0.02, 1 + breathWave * 0.025);
      this.headGroup.rotation.x = 0.06 - breathWave * 0.04;
      this.rightArmPivot.rotation.x = 0.16;
      this.leftArmPivot.rotation.x = 0.16;
      return;
    } else {
      this.torsoGroup.scale.set(1, 1, 1);
    }

    if (isMoving && (this.state === 'walk' || this.state === 'idle')) {
      // Dáng đi lạch bạch dễ thương + nhún đàn hồi squash-and-stretch
      const w = this.animTime * 10.5;
      const bounce = Math.abs(Math.sin(w)) * 0.058;
      const sway = Math.sin(w) * 0.065;
      const stretch = Math.sin(w * 2) * 0.028;

      this.bodyRoot.position.y = bounce;
      if (this.squashTimer <= 0) {
        this.bodyRoot.scale.set(1 - stretch * 0.5, 1 + stretch, 1 - stretch * 0.5);
      }
      this.torsoGroup.rotation.z = sway * 0.75;
      this.torsoGroup.rotation.x = 0.06;

      this.headGroup.position.y = 1.43 + bounce * 0.35;
      this.headGroup.rotation.z = -sway * 0.55;
      this.headGroup.rotation.y = Math.cos(w) * 0.045;

      // Bước chân sandal nhịp nhàng
      this.leftFoot.position.z = 0.03 + Math.sin(w) * 0.11;
      this.leftFoot.position.y = Math.max(0, Math.cos(w)) * 0.055;
      this.leftFoot.rotation.x = -Math.sin(w) * 0.25;

      this.rightFoot.position.z = 0.03 - Math.sin(w) * 0.11;
      this.rightFoot.position.y = Math.max(0, -Math.cos(w)) * 0.055;
      this.rightFoot.rotation.x = Math.sin(w) * 0.25;

      this.footstepAccum += dt;
      if (this.footstepAccum >= 0.30) {
        this.footstepAccum = 0;
        if (onFootstep) onFootstep();
      }
    } else {
      // Hơi thở tĩnh tại (Idle Breathing)
      const idleWave = Math.sin(this.animTime * 2.1);
      this.torsoGroup.position.y = idleWave * 0.014;
      this.headGroup.position.y = 1.43 + idleWave * 0.02;
      this.headGroup.rotation.z = Math.sin(this.animTime * 1.05) * 0.022;

      this.leftFoot.position.set(0.115, 0, 0.03);
      this.leftFoot.rotation.set(0, 0, 0);
      this.rightFoot.position.set(-0.115, 0, 0.03);
      this.rightFoot.rotation.set(0, 0, 0);
    }

    // Vái lạy nguyên người (xoay cả bodyRoot để đầu, kính, thân, tay & hào quang cúi liền mạch không tách rời!)
    const wasWorshipping = this.worshipTimer > 0;
    let totalBowAngle = 0;
    if (this.worshipTimer > 0) {
      this.worshipTimer = Math.max(0, this.worshipTimer - dt);
      const prog = 1 - this.worshipTimer / this.worshipDuration;
      const frac = (prog * this.worshipBows) % 1;
      const bow = Math.sin(Math.min(1, frac / 0.88) * Math.PI);
      totalBowAngle = Math.max(totalBowAngle, bow * 0.68);
      if (this.worshipTimer === 0 && wasWorshipping) {
        this.updatePropsVisibility();
      }
    }

    // Nhịp spam vái lạy nhanh (mỗi cú bấm F cúi nguyên người mượt rồi bật lên)
    if (this.quickBowTimer > 0) {
      this.quickBowTimer = Math.max(0, this.quickBowTimer - dt);
      const qp = 1 - this.quickBowTimer / this.quickBowDuration;
      const qBow = Math.sin(qp * Math.PI);
      totalBowAngle = Math.min(0.78, Math.max(totalBowAngle, qBow * 0.56) + (this.worshipTimer > 0 ? qBow * 0.14 : 0));
    }

    if (totalBowAngle > 0.001) {
      this.bodyRoot.rotation.x = totalBowAngle;
      this.bodyRoot.position.y -= totalBowAngle * 0.07;
      this.headGroup.rotation.x += totalBowAngle * 0.14;
      this.rightArmPivot.rotation.x -= totalBowAngle * 0.22;
      this.leftArmPivot.rotation.x -= totalBowAngle * 0.22;
    }

    // Hiệu ứng đưa chổi quét lá qua lại mượt mà (chỉ khi đang cầm chổi)
    if (this.sweepActionTimer > 0 && this.hasBroomEquipped && !this.isWorshipping()) {
      const p = 1 - this.sweepActionTimer / 0.46; // 0 -> 1
      const swing = Math.sin(p * Math.PI * 2) * 0.68;
      this.torsoGroup.rotation.y = swing * 0.35;
      this.torsoGroup.rotation.x = 0.12;
      this.headGroup.rotation.x = 0.14;
      this.rightArmPivot.rotation.z = swing * 0.3;
      this.leftArmPivot.rotation.z = swing * 0.3;
      this.broomGroup.rotation.z = 0.22 + swing * 0.85;
      this.broomGroup.position.x = swing * 0.18;
    } else {
      this.broomGroup.rotation.z = 0.22 + (isMoving ? Math.sin(this.animTime * 10.5) * 0.12 : 0);
      this.broomGroup.position.x = 0;
    }

    // Hiệu ứng gõ mõ / cúi lễ thỉnh chuông
    if (this.strikeActionTimer > 0) {
      const sp = Math.sin((1 - this.strikeActionTimer / 0.28) * Math.PI);
      if (this.state === 'chant') {
        this.rightArmPivot.rotation.x = sp * 0.38;
        this.malletGroup.rotation.x = sp * 0.52;
        this.headGroup.rotation.x = sp * 0.12;
      } else if (this.state === 'bell') {
        // Chắp tay cúi nguyên người thành kính khi thỉnh Đại Hồng Chung
        this.bodyRoot.rotation.x = Math.max(this.bodyRoot.rotation.x, sp * 0.28);
        this.headGroup.rotation.x += sp * 0.12;
      }
    } else {
      this.malletGroup.rotation.x = 0;
    }
  }
}


export class CompanionManager {
  constructor({ scene, world, gameState, sweepingGame, templeEvents, audio, ui }) {
    this.scene = scene;
    this.world = world;
    this.gameState = gameState;
    this.sweepingGame = sweepingGame;
    this.templeEvents = templeEvents;
    this.audio = audio;
    this.ui = ui;

    this.time = 0;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.juniorPos = new THREE.Vector3(2.2, 0, 5.2);
    this.dragonPos = new THREE.Vector3(0.0, 1.5, 4.8);

    this.juniorSweepCooldown = 3.5;
    this.juniorSwingTimer = 0;

    this.buildJuniorMonk();
    this.buildGoldenDragon();
  }

  buildJuniorMonk() {
    // === TIỂU SƯ ĐỆ QUÉT LÁ (ĐỘI NÓN LÁ VIỆT NAM, ÁO LAM THẮT ĐAI, MẮT LONG LANH MÁ HỒNG, 2 TAY VUNG CHỔI!) ===
    this.juniorGroup = new THREE.Group();
    this.juniorGroup.visible = false;
    this.group.add(this.juniorGroup);

    const robeMat = new THREE.MeshPhysicalMaterial({ color: 0x4b779e, roughness: 0.52, clearcoat: 0.12 });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
    const beltMat = new THREE.MeshStandardMaterial({ color: 0x5c3620, roughness: 0.65 });
    const skinMat = new THREE.MeshPhysicalMaterial({ color: 0xf6cbb0, roughness: 0.48, clearcoat: 0.15 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xe6c27a, roughness: 0.72, side: THREE.DoubleSide });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xf48fb1, transparent: true, opacity: 0.55 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1c120d });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    this.juniorBody = new THREE.Group();
    this.juniorBody.scale.setScalar(0.8);
    this.juniorGroup.add(this.juniorBody);

    // Áo tràng lam + cổ áo trắng + đai thắt lưng nâu + đôi chân bước lon ton
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.31, 0.68, 22), robeMat);
    robe.position.y = 0.42;
    robe.castShadow = true;

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.025, 8, 20), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.74;

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.028, 8, 22), beltMat);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.48;

    this.juniorFeet = [];
    [-0.12, 0.12].forEach((fx) => {
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), beltMat);
      foot.scale.set(0.95, 0.55, 1.35);
      foot.position.set(fx, 0.06, 0.04);
      this.juniorBody.add(foot);
      this.juniorFeet.push(foot);
    });

    // Đầu chibi tròn xoe có tai, mắt long lanh catchlight, má hồng, miệng cười tươi & Nón Lá Việt Nam!
    const headGroup = new THREE.Group();
    headGroup.position.y = 1.08;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.41, 24, 20), skinMat);
    head.castShadow = true;
    headGroup.add(head);

    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), skinMat);
      ear.scale.set(0.65, 1.05, 0.55);
      ear.position.set(side * 0.4, -0.04, 0);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), eyeMat);
      eye.position.set(side * 0.145, 0.01, 0.375);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), whiteMat);
      glint.position.set(side * 0.13, 0.028, 0.418);
      const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.065, 12), blushMat);
      cheek.position.set(side * 0.23, -0.09, 0.355);
      cheek.rotation.y = side * 0.45;
      headGroup.add(ear, eye, glint, cheek);
    });

    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, -0.13, 0.385),
      new THREE.Vector3(0, -0.16, 0.405),
      new THREE.Vector3(0.08, -0.13, 0.385)
    ]);
    const smile = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 10, 0.012, 6, false), beltMat);
    headGroup.add(smile);

    // Nón Lá Việt Nam nghiêng duyên dáng kèm 1 chiếc lá xanh gắn trên chóp!
    const nonLa = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.32, 24, 1, true), hatMat);
    nonLa.position.set(0, 0.42, -0.02);
    nonLa.rotation.x = -0.12;
    const hatRim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.016, 8, 28), beltMat);
    hatRim.rotation.x = Math.PI / 2 - 0.12;
    hatRim.position.set(0, 0.26, -0.04);
    const hatLeaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x4ade80 })
    );
    hatLeaf.scale.set(1.4, 0.35, 0.8);
    hatLeaf.position.set(0.18, 0.44, 0.15);
    headGroup.add(nonLa, hatRim, hatLeaf);

    // Hai cánh tay áo lam cầm chặt chổi tre phía trước!
    this.juniorArms = new THREE.Group();
    this.juniorArms.position.set(0, 0.64, 0.06);
    [-1, 1].forEach((side) => {
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.22, 0.02, 0),
        new THREE.Vector3(side * 0.24, -0.1, 0.14),
        new THREE.Vector3(side * 0.06, -0.18, 0.28)
      ]);
      const sleeve = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.062, 10, false), robeMat);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), skinMat);
      hand.position.set(side * 0.06, -0.18, 0.29);
      this.juniorArms.add(sleeve, hand);
    });

    // Chổi tre xòe quạt gắn vào tay Tiểu Sư Đệ
    this.juniorBroom = new THREE.Group();
    this.juniorBroom.position.set(0, -0.18, 0.3);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.026, 1.08, 10),
      new THREE.MeshStandardMaterial({ color: 0xa87c3e, roughness: 0.55 })
    );
    pole.position.y = 0.05;
    const bristles = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.38, 14),
      new THREE.MeshStandardMaterial({ color: 0xe6b84f, roughness: 0.78 })
    );
    bristles.scale.set(1.15, 1, 0.55);
    bristles.position.y = -0.44;
    this.juniorBroom.add(pole, bristles);
    this.juniorArms.add(this.juniorBroom);

    this.juniorBody.add(robe, collar, belt, headGroup, this.juniorArms);
  }

  buildGoldenDragon() {
    // === LINH THÚ 4 (MỚI): RỒNG CON HOÀNG KIM 3D BAY LƯỢN QUANH CHÚ TIỂU! ===
    this.dragonGroup = new THREE.Group();
    this.dragonGroup.visible = false;
    this.group.add(this.dragonGroup);

    const goldDragonMat = new THREE.MeshPhysicalMaterial({
      color: 0xffcf40,
      emissive: 0xb45309,
      emissiveIntensity: 0.38,
      roughness: 0.24,
      metalness: 0.72,
      clearcoat: 0.5
    });
    const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1c1410 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    this.dragonBody = new THREE.Group();
    this.dragonGroup.add(this.dragonBody);

    // Thân rồng uốn lượn mềm mại bằng chuỗi đốt tròn
    this.dragonSegs = [];
    for (let i = 0; i < 6; i++) {
      const r = 0.145 - i * 0.016;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), goldDragonMat);
      seg.position.set(0, 0, -i * 0.16);
      this.dragonBody.add(seg);
      this.dragonSegs.push(seg);
    }

    // Đầu rồng chibi có sừng vàng, bờm đỏ & mắt to đáng yêu
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 16), goldDragonMat);
    head.scale.set(1.05, 0.92, 1.18);
    head.position.set(0, 0.04, 0.16);
    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), goldDragonMat);
    snout.position.set(0, 0.0, 0.31);
    const mane = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.042, 8, 16), crimsonMat);
    mane.position.set(0, 0.04, 0.06);
    this.dragonBody.add(head, snout, mane);

    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.16, 6), crimsonMat);
      horn.position.set(side * 0.09, 0.22, 0.1);
      horn.rotation.z = side * -0.35;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 10), eyeMat);
      eye.position.set(side * 0.1, 0.08, 0.31);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), whiteMat);
      glint.position.set(side * 0.095, 0.092, 0.34);
      this.dragonBody.add(horn, eye, glint);
    });

    // Đôi cánh rồng vỗ nhẹ
    this.dragonWings = [];
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.18), crimsonMat);
      wing.position.set(side * 0.22, 0.08, -0.08);
      this.dragonBody.add(wing);
      this.dragonWings.push(wing);
    });
  }

  syncEquipped() {
    this.juniorGroup.visible = this.gameState.isCompanionEquipped('companion_junior');
    if (this.dragonGroup) {
      this.dragonGroup.visible = this.gameState.isCompanionEquipped('companion_dragon');
    }
  }

  update(dt, playerPos, playerRotY) {
    this.time += dt;
    this.syncEquipped();

    // 1. Tiểu Sư Đệ (AI Helper) tự động tìm lá vàng và quét sạch hộ mỗi vài giây!
    if (this.juniorGroup.visible) {
      if (this.juniorSweepCooldown > 0) this.juniorSweepCooldown -= dt;
      if (this.juniorSwingTimer > 0) {
        this.juniorSwingTimer = Math.max(0, this.juniorSwingTimer - dt);
        const sw = Math.sin((1 - this.juniorSwingTimer / 0.5) * Math.PI * 2);
        this.juniorBroom.rotation.z = sw * 0.72;
        if (this.juniorArms) this.juniorArms.rotation.y = sw * 0.38;
      } else {
        this.juniorBroom.rotation.z = 0.16;
        if (this.juniorArms) this.juniorArms.rotation.y = 0;
      }
      if (this.juniorFeet && this.juniorFeet.length === 2) {
        const fw = Math.sin(this.time * 11) * 0.08;
        this.juniorFeet[0].position.z = 0.04 + fw;
        this.juniorFeet[1].position.z = 0.04 - fw;
      }

      const targetLeaf = this.sweepingGame && this.sweepingGame.leaves.length > 0
        ? this.sweepingGame.leaves[0]
        : null;

      let goalX, goalZ;
      if (targetLeaf) {
        goalX = targetLeaf.mesh.position.x;
        goalZ = targetLeaf.mesh.position.z;
      } else {
        goalX = playerPos.x + 1.8;
        goalZ = playerPos.z + 0.6;
      }

      const dx = goalX - this.juniorPos.x;
      const dz = goalZ - this.juniorPos.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.75) {
        const move = Math.min(dist, dt * 3.1);
        this.juniorPos.x += (dx / dist) * move;
        this.juniorPos.z += (dz / dist) * move;
        this.juniorGroup.rotation.y = Math.atan2(dx, dz);
        this.juniorBody.position.y = Math.abs(Math.sin(this.time * 10)) * 0.05;
      } else {
        this.juniorBody.position.y = 0;
        if (targetLeaf && this.juniorSweepCooldown <= 0) {
          this.juniorSweepCooldown = 4.2;
          this.juniorSwingTimer = 0.5;
          this.sweepingGame.performSweep(this.juniorPos, this.juniorGroup.rotation.y);
        }
      }

      this.juniorPos.y = this.world.getGroundHeight(this.juniorPos.x, this.juniorPos.z);
      this.juniorGroup.position.copy(this.juniorPos);
    }

    // 4. Rồng Con Hoàng Kim bay lượn uốn khúc quanh chú tiểu!
    if (this.dragonGroup && this.dragonGroup.visible) {
      const ang = this.time * 1.45;
      const goalX = playerPos.x + Math.cos(ang) * 1.55;
      const goalZ = playerPos.z + Math.sin(ang) * 1.55;
      const goalY = playerPos.y + 1.55 + Math.sin(this.time * 3.1) * 0.25;
      const dx = goalX - this.dragonPos.x;
      const dz = goalZ - this.dragonPos.z;
      this.dragonPos.x += dx * Math.min(1, dt * 4.5);
      this.dragonPos.y += (goalY - this.dragonPos.y) * Math.min(1, dt * 4.5);
      this.dragonPos.z += dz * Math.min(1, dt * 4.5);
      this.dragonGroup.position.copy(this.dragonPos);
      if (Math.hypot(dx, dz) > 0.005) {
        this.dragonGroup.rotation.y = Math.atan2(dx, dz);
      }
      if (this.dragonSegs) {
        this.dragonSegs.forEach((seg, idx) => {
          seg.position.x = Math.sin(this.time * 7.5 - idx * 0.7) * 0.05 * idx;
          seg.position.y = Math.cos(this.time * 6.0 - idx * 0.6) * 0.03 * idx;
        });
      }
      if (this.dragonWings && this.dragonWings.length === 2) {
        const flap = Math.sin(this.time * 12) * 0.45;
        this.dragonWings[0].rotation.z = flap;
        this.dragonWings[1].rotation.z = -flap;
      }
    }
  }
}


export class PilgrimSystem {
  constructor({ scene, world, gameState, audio, ui }) {
    this.scene = scene;
    this.world = world;
    this.gameState = gameState;
    this.audio = audio;
    this.ui = ui;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.pilgrims = [];
    this.spawnTimer = 8.0; // Khách đầu tiên vào chùa sớm sau 8 giây để người chơi trải nghiệm ngay!
    this.time = 0;
  }

  spawnPilgrim() {
    if (this.pilgrims.length >= 2) return;
    const profile = PILGRIM_PROFILES[Math.floor(Math.random() * PILGRIM_PROFILES.length)];

    const npc = new THREE.Group();
    const startX = (Math.random() - 0.5) * 2.2;
    npc.position.set(startX, 0, 15.2);

    const bodyWrap = new THREE.Group();
    npc.add(bodyWrap);

    const shirtMat = new THREE.MeshPhysicalMaterial({ color: profile.shirtColor, roughness: 0.55 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const skinMat = new THREE.MeshPhysicalMaterial({ color: 0xf7ceb4, roughness: 0.5 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x261c17, roughness: 0.65 });

    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.34, 14), pantsMat);
    legs.position.y = 0.17;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.46, 16), shirtMat);
    torso.position.y = 0.54;
    torso.castShadow = true;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 18), skinMat);
    head.position.y = 1.08;
    head.castShadow = true;

    // Mái tóc chibi phân biệt với chú tiểu
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.375, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      hairMat
    );
    hair.position.set(0, 1.12, -0.02);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a120e });
    [-0.12, 0.12].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), eyeMat);
      eye.position.set(ex, 1.08, 0.33);
      bodyWrap.add(eye);
    });

    bodyWrap.add(legs, torso, head, hair);

    // Bong bóng lời thoại phía trên đầu khách thập phương
    const bubbleTex = createPilgrimBubbleTexture(profile.role, profile.speech);
    const bubbleSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: bubbleTex, transparent: true, depthWrite: false })
    );
    bubbleSprite.scale.set(2.55, 0.78, 1);
    bubbleSprite.position.set(0, 2.02, 0);
    npc.add(bubbleSprite);

    this.group.add(npc);

    // Chọn vị trí dừng chân đẹp giữa sân chùa
    const stopX = (Math.random() < 0.5 ? -1 : 1) * (1.8 + Math.random() * 2.5);
    const stopZ = 3.2 + Math.random() * 5.2;

    this.pilgrims.push({
      mesh: npc,
      bodyWrap,
      bubbleSprite,
      profile,
      state: 'entering', // 'entering' | 'waiting' | 'leaving'
      targetPos: new THREE.Vector3(stopX, 0, stopZ),
      waitTimer: 32.0
    });

    this.ui.setTickerAnnouncement(`🚶 ${profile.role} vừa bước qua Cổng Tam Quan ghé thăm chùa!`);
  }

  getNearestWaitingPilgrim(playerPos) {
    let best = null;
    let bestDist = Infinity;
    for (const p of this.pilgrims) {
      if (p.state === 'leaving') continue;
      const d = Math.hypot(playerPos.x - p.mesh.position.x, playerPos.z - p.mesh.position.z);
      if (d <= 2.35 && d < bestDist) {
        best = p;
        bestDist = d;
      }
    }
    return best;
  }

  interactWithPilgrim(pilgrim) {
    if (!pilgrim || pilgrim.state === 'leaving') return false;

    const usedTea = this.gameState.brewedTeaCount > 0;
    if (usedTea) this.gameState.brewedTeaCount -= 1;

    const baseMerit = usedTea ? 110 : 55;
    const gain = Math.round(baseMerit * this.gameState.getTotalMultiplier());
    this.gameState.addReward(gain, usedTea ? 45 : 25, `Tiếp đón ${pilgrim.profile.role}`);

    // Ban tặng Buff ngẫu nhiên từ phước duyên giúp người!
    this.gameState.addTempBuff({
      id: 'pilgrim_blessing',
      label: usedTea ? 'Phước Duyên Trà Đạo (x2 Công Đức)' : 'Lời Khuyên An Lành (x1.5)',
      icon: usedTea ? '🍵' : '🙏',
      duration: 22,
      meritMult: usedTea ? 2 : 1.5,
      goldenAura: usedTea
    });

    this.audio.playPilgrimBless();
    const advicePool = Array.isArray(pilgrim.profile.advices) && pilgrim.profile.advices.length
      ? pilgrim.profile.advices
      : [pilgrim.profile.advice];
    const chosenAdvice = advicePool[Math.floor(Math.random() * advicePool.length)];
    this.ui.showFloatingVerse(`💬 ${pilgrim.profile.role}: ${chosenAdvice}`);
    this.ui.spawnWorldPopup(
      new THREE.Vector3(pilgrim.mesh.position.x, 2.2, pilgrim.mesh.position.z),
      usedTea ? `🍵 Mời Trà Sen! +${gain} 🪷` : `🙏 Khuyên nhủ! +${gain} 🪷`
    );

    // Đổi bong bóng thoại sang lời cảm ơn ngẫu nhiên và cho khách vui vẻ rời đi
    const thanksLines = [
      '🙏 Đa tạ tiểu sư phụ! Nhẹ lòng quá!',
      '✨ Nghe xong sáng mắt sáng lòng liền!',
      '🪷 Đúng chân lý! Về áp dụng ngay ạ!',
      '💛 Cảm ơn sư phụ độ trì, con đi đây!'
    ];
    const thankLine = thanksLines[Math.floor(Math.random() * thanksLines.length)];
    if (pilgrim.bubbleSprite.material.map) pilgrim.bubbleSprite.material.map.dispose();
    pilgrim.bubbleSprite.material.map = createPilgrimBubbleTexture(
      pilgrim.profile.role,
      thankLine
    );
    pilgrim.bubbleSprite.material.needsUpdate = true;
    pilgrim.state = 'leaving';
    pilgrim.targetPos.set(0, 0, 15.8);
    return true;
  }

  update(dt, canSpawn = true) {
    this.time += dt;

    if (canSpawn) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnTimer = 26 + Math.random() * 14;
        this.spawnPilgrim();
      }
    }

    for (let i = this.pilgrims.length - 1; i >= 0; i--) {
      const p = this.pilgrims[i];
      if (p.state === 'entering' || p.state === 'leaving') {
        const dx = p.targetPos.x - p.mesh.position.x;
        const dz = p.targetPos.z - p.mesh.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.25) {
          const step = Math.min(dist, dt * 2.1);
          p.mesh.position.x += (dx / dist) * step;
          p.mesh.position.z += (dz / dist) * step;
          p.mesh.rotation.y = Math.atan2(dx, dz);
          p.bodyWrap.position.y = Math.abs(Math.sin(this.time * 8 + i)) * 0.05;
        } else {
          p.bodyWrap.position.y = 0;
          if (p.state === 'entering') {
            p.state = 'waiting';
            p.mesh.rotation.y = Math.PI; // Quay nhìn về phía Chánh Điện
          } else {
            this.group.remove(p.mesh);
            if (p.bubbleSprite.material.map) p.bubbleSprite.material.map.dispose();
            p.bubbleSprite.material.dispose();
            this.pilgrims.splice(i, 1);
          }
        }
      } else if (p.state === 'waiting') {
        p.bodyWrap.position.y = Math.sin(this.time * 2.2 + i) * 0.015;
        p.waitTimer -= dt;
        if (p.waitTimer <= 0) {
          p.state = 'leaving';
          p.targetPos.set(0, 0, 15.8);
        }
      }
    }
  }
}


export class BossBattle {
  constructor({ scene, audio, gameState, monk, ui, onStateChange }) {
    this.scene = scene;
    this.audio = audio;
    this.gameState = gameState;
    this.monk = monk;
    this.ui = ui;
    this.onStateChange = onStateChange;

    this.active = false;
    this.timeLeft = 20.0;
    this.maxHp = 35;
    this.hp = 35;
    this.cooldown = 0;
    this.hitFlash = 0;
    this.animTime = 0;

    this.bossPos = new THREE.Vector3(0, 0, 2.2);
    this.orbs = [];
    this.particles = [];

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.buildShadowBossMesh();
    this.bindDOM();
  }

  buildShadowBossMesh() {
    // === TÂM MA VÔ DIỆN UỐNG TRÀ SỮA FULL TRÂN CHÂU (3D — VỪA NGẦU VỪA DỄ THƯƠNG GIỐNG ẢNH MẪU!) ===
    this.bossRoot = new THREE.Group();
    this.bossRoot.position.copy(this.bossPos);
    this.bossRoot.visible = false;
    this.group.add(this.bossRoot);

    this.cloakMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b1921,
      emissive: 0x2b1240,
      emissiveIntensity: 0.45,
      roughness: 0.48,
      clearcoat: 0.18
    });

    // Vòng xoáy bóng tối 2 tầng dưới mặt sân (đỏ máu + tím hắc ám)
    this.vortexRing = new THREE.Mesh(
      new THREE.RingGeometry(1.25, 1.95, 32),
      new THREE.MeshBasicMaterial({
        color: 0x6a041d,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide
      })
    );
    this.vortexRing.rotation.x = -Math.PI / 2;
    this.vortexRing.position.y = 0.055;
    this.bossRoot.add(this.vortexRing);

    this.vortexInnerRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 1.05, 24),
      new THREE.MeshBasicMaterial({
        color: 0x1a0426,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide
      })
    );
    this.vortexInnerRing.rotation.x = -Math.PI / 2;
    this.vortexInnerRing.position.y = 0.065;
    this.bossRoot.add(this.vortexInnerRing);

    // Thân Ma Vô Diện cao gầy rờn rợn, áo choàng đen tuyền rách tả tơi lơ lửng
    this.bossBodyWrap = new THREE.Group();
    this.bossBodyWrap.position.y = 1.82;
    this.bossRoot.add(this.bossBodyWrap);

    this.cloakMat.color.setHex(0x09060d);
    this.cloakMat.emissive.setHex(0x2a061c);
    this.cloakMat.roughness = 0.85;

    const nfPts = [
      new THREE.Vector2(0.0, -1.25),
      new THREE.Vector2(1.12, -1.22),
      new THREE.Vector2(0.84, -0.65),
      new THREE.Vector2(0.66, 0.15),
      new THREE.Vector2(0.62, 0.92),
      new THREE.Vector2(0.48, 1.48),
      new THREE.Vector2(0.28, 1.72),
      new THREE.Vector2(0.0, 1.8)
    ];
    const cloak = new THREE.Mesh(new THREE.LatheGeometry(nfPts, 28), this.cloakMat);
    cloak.castShadow = true;
    this.bossBodyWrap.add(cloak);

    // 6 Xúc tu bóng tối ngoằn ngoèo vươn ra từ gấu áo
    this.shadowTendrils = [];
    const tendrilMat = new THREE.MeshStandardMaterial({
      color: 0x07040a,
      emissive: 0x3b071e,
      emissiveIntensity: 0.45,
      roughness: 0.8
    });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const tGroup = new THREE.Group();
      tGroup.position.set(Math.cos(ang) * 0.72, -1.05, Math.sin(ang) * 0.72);
      tGroup.rotation.y = -ang;
      const tCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.1, 0),
        new THREE.Vector3(0.32, -0.18, 0.12),
        new THREE.Vector3(0.68, -0.35, -0.14),
        new THREE.Vector3(1.05, -0.1, 0.08)
      ]);
      const tMesh = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 10, 0.065, 6, false), tendrilMat);
      tGroup.add(tMesh);
      this.bossBodyWrap.add(tGroup);
      this.shadowTendrils.push({ group: tGroup, baseRotY: -ang, phase: i * 1.15 });
    }

    // Mặt nạ Vô Diện trắng bệch nứt rợn (nhóm riêng để giật cổ / nghiêng đầu kinh dị!)
    this.maskGroup = new THREE.Group();
    this.maskGroup.position.set(0, 1.05, 0.46);
    this.bossBodyWrap.add(this.maskGroup);

    const maskMat = new THREE.MeshStandardMaterial({
      color: 0xe6e1d6,
      emissive: 0x1a0812,
      emissiveIntensity: 0.25,
      roughness: 0.55
    });
    const tearStreakMat = new THREE.MeshBasicMaterial({ color: 0x5c0a24 });
    const voidBlackMat = new THREE.MeshBasicMaterial({ color: 0x050308 });
    this.pupilMat = new THREE.MeshBasicMaterial({ color: 0xff1e42 });
    const toothMat = new THREE.MeshBasicMaterial({ color: 0xf4efe6 });
    this.throatMat = new THREE.MeshBasicMaterial({ color: 0x9b001d });

    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.5, 22, 18), maskMat);
    mask.scale.set(0.82, 1.28, 0.34);
    this.maskGroup.add(mask);

    // Vết nứt đen chạy chéo trên mặt nạ
    const crackGeo = new THREE.BoxGeometry(0.018, 0.34, 0.02);
    const crack1 = new THREE.Mesh(crackGeo, voidBlackMat);
    crack1.position.set(0.16, 0.36, 0.16);
    crack1.rotation.z = -0.38;
    const crack2 = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.22, 0.02), voidBlackMat);
    crack2.position.set(-0.22, -0.05, 0.155);
    crack2.rotation.z = 0.52;
    this.maskGroup.add(crack1, crack2);

    this.demonPupils = [];
    [-1, 1].forEach((side) => {
      // Hốc mắt đen sâu hoắm kéo xếch
      const eyeSocket = new THREE.Mesh(new THREE.SphereGeometry(0.092, 12, 10), voidBlackMat);
      eyeSocket.scale.set(1.22, 0.78, 0.45);
      eyeSocket.position.set(side * 0.165, 0.14, 0.155);
      eyeSocket.rotation.z = side * -0.18;

      // Đồng tử đỏ máu tí hon phát sáng nhìn chằm chằm
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), this.pupilMat);
      pupil.position.set(side * 0.165, 0.14, 0.195);
      this.demonPupils.push(pupil);

      // Vệt lệ tím-đỏ máu chảy dài dưới mắt
      const cheekMark = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.28, 4, 6), tearStreakMat);
      cheekMark.position.set(side * 0.17, -0.12, 0.15);
      cheekMark.rotation.z = side * -0.05;

      // Nét mày xếch sắc lạnh
      const browMark = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.02), tearStreakMat);
      browMark.position.set(side * 0.16, 0.32, 0.155);
      browMark.rotation.z = side * -0.26;

      this.maskGroup.add(eyeSocket, pupil, cheekMark, browMark);
    });

    // Miệng há to ngoác với 2 hàng răng nanh sắc nhọn & cổ họng đỏ rực
    this.demonMawGroup = new THREE.Group();
    this.demonMawGroup.position.set(0, -0.34, 0.155);
    this.maskGroup.add(this.demonMawGroup);

    const mawVoid = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), voidBlackMat);
    mawVoid.scale.set(1.35, 0.75, 0.45);
    const mawThroat = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), this.throatMat);
    mawThroat.scale.set(1.15, 0.55, 0.32);
    mawThroat.position.z = 0.015;
    this.demonMawGroup.add(mawVoid, mawThroat);

    const toothGeo = new THREE.ConeGeometry(0.022, 0.085, 4);
    for (let t = -3; t <= 3; t++) {
      const tx = t * 0.048;
      const upperTooth = new THREE.Mesh(toothGeo, toothMat);
      upperTooth.rotation.x = Math.PI;
      upperTooth.position.set(tx, 0.075, 0.055);
      const lowerTooth = new THREE.Mesh(toothGeo, toothMat);
      lowerTooth.position.set(tx + 0.02, -0.075, 0.055);
      this.demonMawGroup.add(upperTooth, lowerTooth);
    }

    // Hai cánh tay bóng tối dài khẳng khiu có 3 móng vuốt sắc nhọn vươn về phía người chơi
    this.demonArms = [];
    const clawGeo = new THREE.ConeGeometry(0.022, 0.24, 5);
    const clawMat = new THREE.MeshBasicMaterial({ color: 0x1a0812 });
    [-1, 1].forEach((side) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(side * 0.54, 0.55, 0.18);

      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(side * 0.28, -0.25, 0.52),
        new THREE.Vector3(side * 0.12, -0.18, 1.08)
      ]);
      const armMesh = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 10, 0.06, 8, false), tendrilMat);
      armPivot.add(armMesh);

      const handTip = new THREE.Group();
      handTip.position.set(side * 0.12, -0.18, 1.08);
      for (let c = -1; c <= 1; c++) {
        const claw = new THREE.Mesh(clawGeo, clawMat);
        claw.rotation.x = Math.PI * 0.48;
        claw.rotation.z = c * 0.25;
        claw.position.set(c * 0.05, -0.02, 0.1);
        handTip.add(claw);
      }
      armPivot.add(handTip);
      this.bossBodyWrap.add(armPivot);
      this.demonArms.push({ group: armPivot, side });
    });

    // Các nhãn cầu bóng tối (mắt đỏ) bay vòng quanh Ma Vô Diện
    this.shards = [];
    const shardBodyMat = new THREE.MeshBasicMaterial({ color: 0x14051a });
    for (let i = 0; i < 6; i++) {
      const orbG = new THREE.Group();
      const sh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), shardBodyMat);
      const shEye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), this.pupilMat);
      shEye.position.z = 0.115;
      orbG.add(sh, shEye);
      this.bossBodyWrap.add(orbG);
      this.shards.push({ mesh: orbG, phase: (i / 6) * Math.PI * 2 });
    }

    this.bossLight = new THREE.PointLight(0xd90429, 3.4, 15);
    this.bossLight.position.set(0, 2.2, 0.5);
    this.bossRoot.add(this.bossLight);

    this._darkEmissive = new THREE.Color(0x2a061c);
    this._goldEmissive = new THREE.Color(0xf2b728);
    this._tmpEmissive = new THREE.Color();
  }

  bindDOM() {
    this.bannerEl = document.getElementById('boss-overlay');
    this.hpFillEl = document.getElementById('boss-hp-fill');
    this.hpTextEl = document.getElementById('boss-hp-text');
    this.timerEl = document.getElementById('boss-timer-text');
    this.attackBtn = document.getElementById('btn-boss-attack');

    if (this.attackBtn) {
      this.attackBtn.addEventListener('click', () => {
        if (this.active) this.fireLightOrb();
      });
    }
  }

  canStart() {
    return !this.active && this.cooldown <= 0;
  }

  start(milestoneLabel = null) {
    if (this.active) return;
    this.active = true;
    this.timeLeft = 20.0;
    this.maxHp = 28 + this.gameState.bossesDefeated * 6;
    this.hp = this.maxHp;
    this.hitFlash = 0;

    this.bossRoot.visible = true;
    this.cloakMat.color.setHex(0x09060d);
    this.cloakMat.emissive.setHex(0x2a061c);

    this.audio.playBossSpawn();
    this.syncUI();
    if (this.bannerEl) this.bannerEl.classList.remove('hidden');

    const msg = milestoneLabel
      ? `👹 Đột phá ${milestoneLabel}! Tâm Ma xuất hiện giữa sân chùa — Bấm SPACE / Click liên tục bắn Phật Quang!`
      : '👹 Tâm Ma Phiền Não xuất hiện! Bấm SPACE / F / Click liên tục trong 20 giây để Cảm Hóa!';
    this.ui.showToast(msg);
    this.ui.setTickerAnnouncement('👹 ĐẠI KIẾP TÂM MA! Hãy phóng Quả Cầu Phật Quang cảm hóa bóng tối giữa sân chùa!');

    if (this.onStateChange) this.onStateChange(true);
  }

  fireLightOrb() {
    if (!this.active) return;
    this.audio.playLightOrb();
    this.monk.triggerChantStrike();

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xffe066 })
    );
    const startPos = this.monk.group.position.clone().add(new THREE.Vector3(0, 1.35, 0));
    orb.position.copy(startPos);
    this.group.add(orb);

    const power = 1 + Math.floor(this.gameState.getFarmLevel('rosary') / 4);
    this.orbs.push({
      mesh: orb,
      startPos,
      targetPos: this.bossPos.clone().add(new THREE.Vector3(0, 2.2, 0)),
      age: 0,
      duration: 0.24,
      damage: power
    });
  }

  spawnPurifyBurst(pos, count = 24) {
    for (let i = 0; i < count; i++) {
      const p = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.09, 0),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xffdf6b : 0xfff8dc,
          transparent: true,
          opacity: 1
        })
      );
      p.position.copy(pos);
      const a = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 3.4;
      this.group.add(p);
      this.particles.push({
        mesh: p,
        vx: Math.cos(a) * spd,
        vy: 1.8 + Math.random() * 3.0,
        vz: Math.sin(a) * spd,
        age: 0,
        life: 0.85
      });
    }
  }

  finish(victory) {
    this.active = false;
    this.bossRoot.visible = false;
    this.cooldown = 35;
    if (this.bannerEl) this.bannerEl.classList.add('hidden');

    if (victory) {
      this.audio.playBossPurify();
      this.spawnPurifyBurst(this.bossPos.clone().add(new THREE.Vector3(0, 2.0, 0)), 38);
      this.gameState.bossesDefeated += 1;
      const reward = Math.round(350 * this.gameState.getTotalMultiplier());
      this.gameState.addReward(reward, 160, 'Cảm hóa thành công Tâm Ma');
      this.ui.showToast(`☸️ CẢM HÓA TÂM MA THÀNH CÔNG! Nhận +${reward} Công Đức & +160 Tâm Tĩnh!`);
      this.ui.setTickerAnnouncement(`☸️ ${this.gameState.playerName} vừa Cảm Hóa Tâm Ma thành công (+${reward} Công Đức)!`);
    } else {
      this.ui.showToast('☁️ Tâm Ma tạm tan vào sương khói. Hãy rèn luyện thêm Chuỗi Tràng Hạt rồi thử lại nhé!');
    }

    if (this.onStateChange) this.onStateChange(false);
  }

  syncUI() {
    const pct = Math.max(0, Math.round((this.hp / this.maxHp) * 100));
    if (this.hpFillEl) this.hpFillEl.style.width = `${pct}%`;
    if (this.hpTextEl) this.hpTextEl.textContent = `${Math.max(0, this.hp)} / ${this.maxHp}`;
    if (this.timerEl) this.timerEl.textContent = `${Math.max(0, this.timeLeft).toFixed(1)}s`;
  }

  update(dt) {
    this.animTime += dt;
    if (this.cooldown > 0 && !this.active) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }

    // Cập nhật hạt ánh sáng nổ tung
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.age += dt;
      const p = pt.age / pt.life;
      if (p >= 1) {
        this.group.remove(pt.mesh);
        pt.mesh.geometry.dispose();
        pt.mesh.material.dispose();
        this.particles.splice(i, 1);
      } else {
        pt.vy -= dt * 4.0;
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        pt.mesh.material.opacity = 1 - p;
      }
    }

    // Quả cầu Phật Quang bay vào Tâm Ma
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      o.age += dt;
      const t = Math.min(1, o.age / o.duration);
      o.mesh.position.lerpVectors(o.startPos, o.targetPos, t);
      o.mesh.position.y += Math.sin(t * Math.PI) * 0.65;
      if (t >= 1) {
        this.group.remove(o.mesh);
        o.mesh.geometry.dispose();
        o.mesh.material.dispose();
        this.orbs.splice(i, 1);

        if (this.active) {
          this.hp = Math.max(0, this.hp - o.damage);
          this.hitFlash = 0.14;
          this.spawnPurifyBurst(o.targetPos, 6);
          this.syncUI();
          if (this.hp <= 0) {
            this.finish(true);
          }
        }
      }
    }

    if (!this.active) return;

    this.timeLeft -= dt;
    this.syncUI();

    // Hiệu ứng hoạt họa kinh dị của Ma Vô Diện: nhìn chằm chằm người chơi, giật cổ bất thường, há ngoác miệng gầm & vươn vuốt!
    const t = this.animTime;
    const purifyRatio = 1 - this.hp / this.maxHp;

    // 1. Khóa ánh nhìn thẳng vào chú tiểu thay vì xoay tròn vô hại
    if (this.monk && this.monk.group) {
      const dx = this.monk.group.position.x - this.bossPos.x;
      const dz = this.monk.group.position.z - this.bossPos.z;
      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - this.bossBodyWrap.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.bossBodyWrap.rotation.y += diff * Math.min(1, dt * 6.5);
    }

    // 2. Nhịp giật cổ / co giật kinh dị (horror glitch twitch mỗi ~1.6s) & chu kỳ lao tới há miệng gầm (~2.4s)
    const twitchPulse = Math.pow(Math.max(0, Math.sin(t * 2.1)), 12);
    const lungePulse = Math.pow(Math.max(0, Math.sin(t * 1.35)), 6);
    const hitRecoil = this.hitFlash > 0 ? this.hitFlash / 0.14 : 0;

    if (this.hitFlash > 0) {
      this.hitFlash -= dt;
      this.cloakMat.emissive.setHex(0xffd54f);
      this.bossBodyWrap.scale.set(1.12, 0.94, 1.12);
    } else {
      this._tmpEmissive.copy(this._darkEmissive).lerp(this._goldEmissive, purifyRatio);
      this.cloakMat.emissive.copy(this._tmpEmissive);
      const breath = 1.0 + Math.sin(t * 5.2) * 0.04 + lungePulse * 0.08;
      this.bossBodyWrap.scale.set(breath, 1.0 + lungePulse * 0.12, breath);
    }

    // Chuyển động trôi lơ lửng + lao người về trước khi gầm, giật lùi khi trúng Phật Quang
    this.bossBodyWrap.position.y = 1.82 + Math.sin(t * 2.6) * 0.2 + lungePulse * 0.25;
    this.bossBodyWrap.rotation.x = lungePulse * 0.28 - hitRecoil * 0.34;
    this.bossBodyWrap.rotation.z = twitchPulse * Math.sin(t * 48) * 0.18;

    // 3. Mặt nạ giật nghiêng cổ bất thường & miệng há ngoác để lộ răng nanh
    if (this.maskGroup) {
      this.maskGroup.rotation.z = twitchPulse * (Math.sin(t * 54) * 0.46) + Math.sin(t * 1.9) * 0.08;
      this.maskGroup.rotation.x = -lungePulse * 0.22 + hitRecoil * 0.25;
      this.maskGroup.position.x = twitchPulse * Math.sin(t * 72) * 0.045;
    }
    if (this.demonMawGroup) {
      const jawOpen = 0.55 + lungePulse * 1.85 + hitRecoil * 1.55 + twitchPulse * 0.5;
      this.demonMawGroup.scale.set(1.0 + lungePulse * 0.32, jawOpen, 1.0);
    }
    if (this.demonPupils) {
      const pupilScale = 0.85 + lungePulse * 0.75 + Math.sin(t * 18) * 0.15;
      for (const p of this.demonPupils) {
        p.scale.setScalar(pupilScale);
      }
    }

    // 4. Hai tay bóng tối có móng vuốt vươn ra cào cấu
    if (this.demonArms) {
      for (const a of this.demonArms) {
        a.group.rotation.x = -0.15 - lungePulse * 0.65 - hitRecoil * 0.4 + Math.sin(t * 6.5 + a.side) * 0.18;
        a.group.rotation.y = a.side * (0.12 - lungePulse * 0.22 + Math.cos(t * 4.2) * 0.12);
        a.group.rotation.z = a.side * (twitchPulse * Math.sin(t * 42) * 0.25);
      }
    }

    // 5. Xúc tu bóng tối ngoằn ngoèo quanh gấu áo
    if (this.shadowTendrils) {
      for (const td of this.shadowTendrils) {
        td.group.rotation.z = Math.sin(t * 4.8 + td.phase) * 0.28 + lungePulse * 0.25;
        td.group.rotation.y = td.baseRotY + Math.cos(t * 3.1 + td.phase) * 0.22;
      }
    }

    // 6. Ánh sáng đỏ máu nhấp nháy kiểu đèn hỏng kinh dị & vòng xoáy dưới chân giãn nở
    if (this.bossLight) {
      const flicker = Math.sin(t * 37) > 0.72 ? 0.5 : 1.0;
      this.bossLight.intensity = (2.8 + lungePulse * 3.2) * flicker;
    }
    this.vortexRing.rotation.z -= dt * (2.6 + lungePulse * 3.0);
    const vScale = 1.0 + Math.sin(t * 4.5) * 0.08 + lungePulse * 0.2;
    this.vortexRing.scale.setScalar(vScale);
    if (this.vortexInnerRing) {
      this.vortexInnerRing.rotation.z += dt * 3.8;
    }

    // 7. Nhãn cầu mắt đỏ quay quanh và chĩa về phía người chơi
    this.shards.forEach((s) => {
      const a = t * 2.6 + s.phase;
      const rad = 1.45 + lungePulse * 0.3;
      s.mesh.position.set(Math.cos(a) * rad, 0.88 + Math.sin(a * 2.5) * 0.36, Math.sin(a) * rad);
      s.mesh.rotation.y = Math.atan2(s.mesh.position.x, s.mesh.position.z);
    });

    if (this.timeLeft <= 0) {
      this.finish(false);
    }
  }
}
