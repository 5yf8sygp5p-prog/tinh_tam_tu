// src/scene/textures.js
// Procedural offscreen <canvas> texture & shader dome generators for Tịnh Tâm Tự 3D.

import * as THREE from 'three';

export function createCourtyardTileTextures() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = '#b9835b';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#505050';
  bCtx.fillRect(0, 0, 512, 512);

  const tiles = 8;
  const step = 512 / tiles;
  for (let gx = 0; gx < tiles; gx++) {
    for (let gy = 0; gy < tiles; gy++) {
      const hash = Math.sin(gx * 13.7 + gy * 7.3) * 0.5 + 0.5;
      const shade = hash * 18 - 9;
      const r = Math.min(255, Math.max(0, 198 + shade));
      const g = Math.min(255, Math.max(0, 142 + shade * 0.85));
      const b = Math.min(255, Math.max(0, 102 + shade * 0.7));
      ctx.fillStyle = `rgb(${r | 0}, ${g | 0}, ${b | 0})`;
      ctx.fillRect(gx * step + 2, gy * step + 2, step - 4, step - 4);

      bCtx.fillStyle = `rgb(${(185 + shade) | 0}, ${(185 + shade) | 0}, ${(185 + shade) | 0})`;
      bCtx.fillRect(gx * step + 3, gy * step + 3, step - 6, step - 6);

      if (hash > 0.68) {
        const mx = gx * step + 8 + ((hash * 20) % 24);
        const my = gy * step + 8 + ((gx * 7 + gy * 11) % 24);
        const mossGrad = ctx.createRadialGradient(mx, my, 2, mx, my, 14);
        mossGrad.addColorStop(0, 'rgba(92, 134, 72, 0.42)');
        mossGrad.addColorStop(1, 'rgba(92, 134, 72, 0)');
        ctx.fillStyle = mossGrad;
        ctx.fillRect(gx * step, gy * step, step, step);
      }

      ctx.strokeStyle = 'rgba(255, 236, 206, 0.16)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(gx * step + 3, gy * step + 3, step - 6, step - 6);
    }
  }

  ctx.strokeStyle = 'rgba(72, 68, 44, 0.52)';
  ctx.lineWidth = 3.5;
  bCtx.strokeStyle = '#181818';
  bCtx.lineWidth = 4;
  for (let i = 0; i <= tiles; i++) {
    const p = i * step;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
    bCtx.beginPath(); bCtx.moveTo(p, 0); bCtx.lineTo(p, 512); bCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(0, p); bCtx.lineTo(512, p); bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(9, 9);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(9, 9);
  return { map, bumpMap };
}

export function createRoofTileTextures() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const bc = document.createElement('canvas');
  bc.width = 512;
  bc.height = 512;
  const bCtx = bc.getContext('2d');

  ctx.fillStyle = '#9c361f';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, 512, 512);

  const cols = 16;
  const rows = 16;
  const cw = 512 / cols;
  const rh = 512 / rows;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const grad = ctx.createLinearGradient(x * cw, 0, (x + 1) * cw, 0);
      grad.addColorStop(0, '#7c2816');
      grad.addColorStop(0.5, '#ba492d');
      grad.addColorStop(1, '#752514');
      ctx.fillStyle = grad;
      ctx.fillRect(x * cw, y * rh, cw, rh - 2);

      ctx.strokeStyle = 'rgba(48, 14, 8, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x * cw + cw / 2, (y + 1) * rh - 3, cw * 0.48, 0, Math.PI, true);
      ctx.stroke();

      const bGrad = bCtx.createLinearGradient(x * cw, 0, (x + 1) * cw, 0);
      bGrad.addColorStop(0, '#2a2a2a');
      bGrad.addColorStop(0.5, '#e8e8e8');
      bGrad.addColorStop(1, '#2a2a2a');
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(x * cw, y * rh, cw, rh - 3);
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  return { map, bumpMap };
}

export function createCarvedWoodTextures() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#4e2a1b';
  ctx.fillRect(0, 0, 256, 512);

  for (let i = 0; i < 64; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(32, 14, 8, 0.35)' : 'rgba(122, 72, 42, 0.25)';
    ctx.lineWidth = 2 + (i % 3);
    ctx.beginPath();
    const x = i * 4;
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 4, 170, x - 4, 340, x, 512);
    ctx.stroke();
  }

  [44, 462].forEach((bandY) => {
    ctx.fillStyle = 'rgba(226, 174, 62, 0.45)';
    ctx.fillRect(0, bandY, 256, 14);
    ctx.strokeStyle = 'rgba(255, 224, 130, 0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, bandY - 4, 256, 22);
  });

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap: map };
}

export function createPondWaterTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3a9189';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 42; i++) {
    const x = (i * 53) % 256;
    const y = (i * 89) % 256;
    const r = 10 + (i % 5) * 6;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, 'rgba(180, 245, 236, 0.28)');
    g.addColorStop(1, 'rgba(180, 245, 236, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlaqueTexture(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#5e1410';
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 12;
  ctx.strokeRect(10, 10, 492, 140);

  ctx.strokeStyle = '#ffd97d';
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, 468, 116);

  const len = (text || '').length;
  const fontSize = len > 16 ? 38 : len > 13 ? 44 : len > 10 ? 50 : 58;
  ctx.fillStyle = '#ffe082';
  ctx.font = `bold ${fontSize}px "Noto Serif", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 6;
  ctx.fillText(text, 256, 84, 448);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createEconFormulaScrollTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 384);
  bg.addColorStop(0, '#fff4c2');
  bg.addColorStop(0.5, '#fde68a');
  bg.addColorStop(1, '#f59e0b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 384);

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 364);

  ctx.fillStyle = '#78350f';
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px "Noto Serif", Georgia, serif';
  ctx.fillText('BÍ KÍP KINH TẾ LƯỢNG', 128, 56, 212);

  ctx.font = 'bold 26px "Be Vietnam Pro", monospace';
  ctx.fillStyle = '#991b1b';
  ctx.fillText('Ŷ = β₀ + β₁X + u', 128, 118, 216);

  ctx.strokeStyle = 'rgba(120, 53, 15, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(42, 260);
  ctx.lineTo(214, 260);
  ctx.moveTo(42, 260);
  ctx.lineTo(42, 154);
  ctx.stroke();

  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(52, 246);
  ctx.lineTo(204, 166);
  ctx.stroke();

  ctx.fillStyle = '#d97706';
  [[68, 234], [98, 224], [126, 202], [158, 194], [188, 172]].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText('R² = 0.99 • p < 0.01', 128, 308, 212);
  ctx.fillText('QUA MÔN ĐẠI CÁT', 128, 344, 212);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDynamicSkyDome() {
  const geo = new THREE.SphereGeometry(95, 32, 24);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTopColor: { value: new THREE.Color(0x5d89b3) },
      uMidColor: { value: new THREE.Color(0xf4b978) },
      uHorizonColor: { value: new THREE.Color(0xfce1a8) }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(vWorldPos.y, 0.0, 1.0);
        vec3 col = h < 0.28
          ? mix(uHorizonColor, uMidColor, h / 0.28)
          : mix(uMidColor, uTopColor, (h - 0.28) / 0.72);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false
  });
  return new THREE.Mesh(geo, mat);
}

export function createSoftBlushTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
  grad.addColorStop(0, 'rgba(242, 132, 126, 0.42)');
  grad.addColorStop(0.55, 'rgba(242, 132, 126, 0.16)');
  grad.addColorStop(1, 'rgba(242, 132, 126, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createNameplateTexture(nameText) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');

  const x = 26, y = 16, w = 460, h = 80, r = 40;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  ctx.fillStyle = 'rgba(54, 31, 18, 0.78)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(249, 214, 132, 0.85)';
  ctx.stroke();

  ctx.fillStyle = '#fff5dc';
  ctx.font = 'bold 38px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🪷 ${nameText}`, 256, 57);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTemptationBubbleTexture(labelText) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext('2d');

  const x = 18, y = 20, w = 476, h = 104, r = 52;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 0, 512, 148);
  grad.addColorStop(0, 'rgba(255, 240, 246, 0.96)');
  grad.addColorStop(1, 'rgba(255, 224, 212, 0.96)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#e05772';
  ctx.stroke();

  ctx.fillStyle = '#5c1a28';
  ctx.font = 'bold 31px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelText, 256, 74);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPilgrimBubbleTexture(title, line) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 156;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(255, 250, 240, 0.96)';
  ctx.strokeStyle = '#d99b26';
  ctx.lineWidth = 6;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(14, 14, 484, 128, 30);
  } else {
    ctx.rect(14, 14, 484, 128);
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#c95b0c';
  ctx.font = 'bold 25px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 56);

  ctx.fillStyle = '#3d271d';
  ctx.font = '600 26px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(line, 256, 106);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createEconChartEmblemTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Khiên đỏ viền vàng rực trên ngực Siêu Nhân Kinh Tế
  ctx.fillStyle = '#9b1c1c';
  ctx.beginPath();
  ctx.moveTo(128, 16);
  ctx.lineTo(232, 62);
  ctx.lineTo(212, 178);
  ctx.lineTo(128, 240);
  ctx.lineTo(44, 178);
  ctx.lineTo(24, 62);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#ffd54f';
  ctx.stroke();

  // Trục đồ thị cung - cầu & GDP tăng vọt
  ctx.strokeStyle = 'rgba(255, 240, 180, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(58, 176);
  ctx.lineTo(198, 176);
  ctx.moveTo(58, 176);
  ctx.lineTo(58, 72);
  ctx.stroke();

  // Đường tăng trưởng xanh-vàng phát sáng
  ctx.strokeStyle = '#6bff95';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(68, 164);
  ctx.lineTo(104, 136);
  ctx.lineTo(132, 148);
  ctx.lineTo(186, 84);
  ctx.stroke();

  // Mũi tên tăng trưởng
  ctx.fillStyle = '#6bff95';
  ctx.beginPath();
  ctx.moveTo(194, 74);
  ctx.lineTo(166, 82);
  ctx.lineTo(186, 104);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffe57f';
  ctx.font = 'bold 34px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GDP ↗', 128, 214);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWishTagTexture(wishText) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(255, 246, 214, 0.94)';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(14, 18, 484, 92, 26);
  } else {
    ctx.rect(14, 18, 484, 92);
  }
  ctx.fill();
  ctx.stroke();

  const clean = (wishText || 'Tâm an vạn sự lành 🏮').trim().slice(0, 34);
  ctx.fillStyle = '#7c2d12';
  ctx.font = 'bold 28px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🏮 ${clean}`, 256, 65);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createZoneSignTexture(title, subtitle = '', accent = '#f5b942') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#4a2114';
  ctx.fillRect(0, 0, 512, 176);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 156);

  ctx.fillStyle = '#fff1c9';
  ctx.font = 'bold 42px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, subtitle ? 68 : 90);

  if (subtitle) {
    ctx.fillStyle = accent;
    ctx.font = '600 24px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(subtitle, 256, 124);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


export function createUltramanScrollTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  // Nền tranh cuộn vàng kim rực rỡ giống ảnh mẫu
  const bg = ctx.createLinearGradient(0, 0, 0, 768);
  bg.addColorStop(0, '#f5ba3b');
  bg.addColorStop(0.45, '#ffce54');
  bg.addColorStop(1, '#e89b24');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 768);

  // Vầng hào quang tỏa sáng phía sau tượng Phật Ultraman
  const glow = ctx.createRadialGradient(256, 360, 28, 256, 360, 210);
  glow.addColorStop(0, 'rgba(255, 255, 232, 0.92)');
  glow.addColorStop(0.55, 'rgba(255, 240, 160, 0.45)');
  glow.addColorStop(1, 'rgba(255, 210, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 768);

  // Viền vòng sáng mỏng quanh hào quang
  ctx.strokeStyle = 'rgba(255, 250, 214, 0.72)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 350, 152, 0, Math.PI * 2);
  ctx.stroke();

  // Chữ thư pháp thuần Việt phía trên: "LUÔN TIN VÀO ÁNH SÁNG"
  ctx.fillStyle = '#fff5b8';
  ctx.strokeStyle = '#944a04';
  ctx.lineWidth = 4;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px "Noto Serif", Georgia, serif';
  ctx.strokeText('LUÔN TIN VÀO ÁNH SÁNG', 256, 74);
  ctx.fillText('LUÔN TIN VÀO ÁNH SÁNG', 256, 74);

  ctx.font = 'bold 21px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillStyle = '#8a3f04';
  ctx.fillText('PHẬT QUANG SIÊU NHÂN • TỊNH TÂM TỰ', 256, 122);

  // Đôi câu đối thuần Việt dọc hai bên cuộn tranh
  ctx.font = 'bold 22px "Noto Serif", Georgia, serif';
  ctx.fillStyle = '#9c4504';
  const leftCols = ['Đ', 'Ạ', 'I', ' ', 'C', 'Á', 'T', ' ', 'Đ', 'Ạ', 'I', ' ', 'L', 'Ợ', 'I'];
  const rightCols = ['T', 'Â', 'M', ' ', 'T', 'Ị', 'N', 'H', ' ', 'Q', 'U', 'A', ' ', 'M', 'Ô', 'N'];
  leftCols.forEach((ch, idx) => ctx.fillText(ch, 40, 195 + idx * 32));
  rightCols.forEach((ch, idx) => ctx.fillText(ch, 472, 195 + idx * 30));

  // Hạt ánh sao lấp lánh quanh hào quang
  ctx.fillStyle = 'rgba(255, 255, 240, 0.85)';
  [
    [130, 190, 5], [385, 210, 4], [115, 340, 3], [402, 330, 5],
    [160, 480, 4], [360, 495, 3], [256, 178, 4]
  ].forEach(([sx, sy, sr]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createKasayaPatchworkTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Vải gấm đỏ tươi rực rỡ kiểu cà sa Đường Tăng
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#e32622');
  grad.addColorStop(0.5, '#cf1917');
  grad.addColorStop(1, '#b51412');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Các ô ruộng phước (Phúc Điền Y) chần chỉ kim tuyến vàng xen kẽ
  const drawGoldStitchLine = (x1, y1, x2, y2) => {
    ctx.strokeStyle = '#ffdf6b';
    ctx.lineWidth = 7;
    ctx.setLineDash([12, 6]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = '#d99116';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  // Đường kẻ dọc chia cột ô ruộng phước
  for (let x = 0; x <= 512; x += 128) {
    drawGoldStitchLine(x, 0, x, 512);
  }
  // Đường kẻ ngang so le từng cột giống cà sa truyền thống trong ảnh mẫu
  for (let col = 0; col < 4; col++) {
    const xStart = col * 128;
    const xEnd = xStart + 128;
    const offset = col % 2 === 0 ? 64 : 0;
    for (let y = offset; y <= 512; y += 128) {
      drawGoldStitchLine(xStart, y, xEnd, y);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
