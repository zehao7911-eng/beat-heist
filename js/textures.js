import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function createNoise(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawMarbleVeins(ctx, w, h, color, count, rng, alpha = 0.22) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    let x = rng() * w;
    let y = rng() * h;
    ctx.moveTo(x, y);
    ctx.lineWidth = 0.7 + rng() * 2.1;
    const steps = 6 + Math.floor(rng() * 8);
    const dir = (rng() - 0.5) * 1.4;
    for (let s = 0; s < steps; s++) {
      x += (w / steps) * (0.6 + rng() * 0.6) * (dir >= 0 ? 1 : -1);
      y += (h / steps) * (0.4 + rng() * 0.9);
      const cx = x + (rng() - 0.5) * 32;
      const cy = y + (rng() - 0.5) * 32;
      ctx.quadraticCurveTo(cx, cy, x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function createCheckeredMarbleTextures() {
  const size = 512;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const bump = makeCanvas(size, size);
  const bctx = bump.getContext('2d');
  const rough = makeCanvas(size, size);
  const rctx = rough.getContext('2d');
  const rng = createNoise(4219);

  const tiles = 4;
  const step = size / tiles;

  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const isLight = (tx + ty) % 2 === 0;
      const x0 = tx * step;
      const y0 = ty * step;

      // Base tile color: Cream Carrara vs Midnight Nero Marquina
      const grad = ctx.createLinearGradient(x0, y0, x0 + step, y0 + step);
      if (isLight) {
        grad.addColorStop(0, '#efe6d4');
        grad.addColorStop(0.5, '#e6dac2');
        grad.addColorStop(1, '#ddd0b6');
      } else {
        grad.addColorStop(0, '#1a2030');
        grad.addColorStop(0.5, '#131826');
        grad.addColorStop(1, '#0e1320');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x0, y0, step, step);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x0 + 2, y0 + 2, step - 4, step - 4);
      ctx.clip();
      if (isLight) {
        drawMarbleVeins(ctx, size, size, '#b39f80', 10, rng, 0.24);
        drawMarbleVeins(ctx, size, size, '#ffffff', 6, rng, 0.22);
      } else {
        drawMarbleVeins(ctx, size, size, '#c7a45b', 7, rng, 0.26);
        drawMarbleVeins(ctx, size, size, '#5a6680', 8, rng, 0.16);
      }
      ctx.restore();

      // Subtle brass Art-Deco grout border
      ctx.strokeStyle = 'rgba(196, 158, 86, 0.58)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x0 + 1, y0 + 1, step - 2, step - 2);

      // Bump: recessed grout lines + slight stone grain
      bctx.fillStyle = '#dcdcdc';
      bctx.fillRect(x0, y0, step, step);
      bctx.strokeStyle = '#606060';
      bctx.lineWidth = 3;
      bctx.strokeRect(x0 + 1, y0 + 1, step - 2, step - 2);

      // Roughness: high-polish marble (darker = glossier), rougher grout
      rctx.fillStyle = isLight ? '#3a3a3a' : '#262626';
      rctx.fillRect(x0, y0, step, step);
      rctx.strokeStyle = '#b0b0b0';
      rctx.lineWidth = 3;
      rctx.strokeRect(x0 + 1, y0 + 1, step - 2, step - 2);
    }
  }

  // Subtle organic polish variations
  for (let i = 0; i < 60; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 16 + rng() * 44;
    const g = rctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(90,90,90,0.16)');
    g.addColorStop(1, 'rgba(90,90,90,0)');
    rctx.fillStyle = g;
    rctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const map = new THREE.CanvasTexture(diff);
  const bumpMap = new THREE.CanvasTexture(bump);
  const roughnessMap = new THREE.CanvasTexture(rough);
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
  });
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap, roughnessMap };
}

function createVelvetCarpetTextures() {
  const w = 512;
  const h = 512;
  const diff = makeCanvas(w, h);
  const ctx = diff.getContext('2d');
  const bump = makeCanvas(w, h);
  const bctx = bump.getContext('2d');
  const rng = createNoise(9182);

  // Rich Parisian crimson velvet base
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#5a0b18');
  grad.addColorStop(0.14, '#7d1123');
  grad.addColorStop(0.5, '#92152a');
  grad.addColorStop(0.86, '#7d1123');
  grad.addColorStop(1, '#5a0b18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle velvet nap grain
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 3600; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const v = rng() > 0.5 ? 'rgba(255,215,190,0.035)' : 'rgba(20,0,8,0.06)';
    ctx.fillStyle = v;
    ctx.fillRect(x, y, 2, 5);
    const bv = Math.floor(110 + rng() * 36);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, y, 2, 4);
  }

  // Subtle Art-Deco damask diamond weave down center
  ctx.strokeStyle = 'rgba(220, 172, 86, 0.14)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let y = 0; y <= h; y += step) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5, y - 22);
    ctx.lineTo(w * 0.5 + 34, y);
    ctx.lineTo(w * 0.5, y + 22);
    ctx.lineTo(w * 0.5 - 34, y);
    ctx.closePath();
    ctx.stroke();
  }

  // Gold embroidered Art-Deco runner trim on left & right edges
  const drawBorder = (xEdge, dir) => {
    ctx.fillStyle = '#d4aa55';
    ctx.fillRect(xEdge, 0, 14 * dir, h);
    ctx.fillStyle = '#5a0b18';
    ctx.fillRect(xEdge + 18 * dir, 0, 5 * dir, h);
    ctx.fillStyle = '#e7c574';
    ctx.fillRect(xEdge + 26 * dir, 0, 6 * dir, h);

    // Repeating Art-Deco stepped frets along the border
    ctx.strokeStyle = '#f2d892';
    ctx.lineWidth = 2.5;
    for (let y = 0; y < h; y += 32) {
      ctx.beginPath();
      const bx = xEdge + 38 * dir;
      ctx.moveTo(bx, y + 4);
      ctx.lineTo(bx + 12 * dir, y + 4);
      ctx.lineTo(bx + 12 * dir, y + 20);
      ctx.lineTo(bx + 4 * dir, y + 20);
      ctx.lineTo(bx + 4 * dir, y + 12);
      ctx.stroke();
    }

    bctx.fillStyle = '#c8c8c8';
    bctx.fillRect(xEdge, 0, 14 * dir, h);
    bctx.fillRect(xEdge + 26 * dir, 0, 6 * dir, h);
  };
  drawBorder(12, 1);
  drawBorder(w - 12, -1);

  const map = new THREE.CanvasTexture(diff);
  const bumpMap = new THREE.CanvasTexture(bump);
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
  });
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap };
}

function createGalleryWallTextures() {
  const w = 512;
  const h = 512;
  const diff = makeCanvas(w, h);
  const ctx = diff.getContext('2d');
  const bump = makeCanvas(w, h);
  const bctx = bump.getContext('2d');
  const rng = createNoise(7731);

  // Upper damask wallpaper: Parisian midnight-slate / deep emerald navy
  const upperGrad = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  upperGrad.addColorStop(0, '#151f2d');
  upperGrad.addColorStop(0.5, '#1b2838');
  upperGrad.addColorStop(1, '#141e2b');
  ctx.fillStyle = upperGrad;
  ctx.fillRect(0, 0, w, h * 0.68);

  // Art-Deco vertical gilded fan / pinstripe damask
  ctx.strokeStyle = 'rgba(214, 174, 96, 0.14)';
  ctx.lineWidth = 1.6;
  for (let x = 0; x < w; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x + 32, 0);
    ctx.lineTo(x + 32, h * 0.68);
    ctx.stroke();
    for (let y = 32; y < h * 0.65; y += 64) {
      for (let r = 10; r <= 26; r += 8) {
        ctx.beginPath();
        ctx.arc(x + 32, y, r, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
    }
  }

  // Champagne-gold chair rail molding
  const railY = Math.floor(h * 0.68);
  const railGrad = ctx.createLinearGradient(0, railY - 8, 0, railY + 12);
  railGrad.addColorStop(0, '#9c7332');
  railGrad.addColorStop(0.45, '#e8c474');
  railGrad.addColorStop(1, '#6f4e1e');
  ctx.fillStyle = railGrad;
  ctx.fillRect(0, railY - 8, w, 20);

  // Lower Parisian dark walnut wainscot paneling
  const woodGrad = ctx.createLinearGradient(0, railY + 12, 0, h);
  woodGrad.addColorStop(0, '#2e1d15');
  woodGrad.addColorStop(0.5, '#251610');
  woodGrad.addColorStop(1, '#190e0a');
  ctx.fillStyle = woodGrad;
  ctx.fillRect(0, railY + 12, w, h - railY - 12);

  // Wood grain streaks + recessed walnut panels
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(92,58,34,0.14)' : 'rgba(12,6,3,0.18)';
    ctx.fillRect(rng() * w, railY + 12 + rng() * (h - railY - 12), 28 + rng() * 60, 1.5);
  }
  for (let p = 0; p < 2; p++) {
    const px = 28 + p * 256;
    const py = railY + 30;
    const pw = 200;
    const ph = h - railY - 56;
    ctx.strokeStyle = 'rgba(202, 160, 84, 0.36)';
    ctx.lineWidth = 3;
    ctx.strokeRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(10, 5, 2, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(px + 6, py + 6, pw - 12, ph - 12);
  }

  // Bump map matching molding & panels
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#e8e8e8';
  bctx.fillRect(0, railY - 8, w, 20);
  for (let p = 0; p < 2; p++) {
    bctx.strokeStyle = '#c0c0c0';
    bctx.lineWidth = 6;
    bctx.strokeRect(28 + p * 256, railY + 30, 200, h - railY - 56);
  }

  const map = new THREE.CanvasTexture(diff);
  const bumpMap = new THREE.CanvasTexture(bump);
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.anisotropy = 4;
  });
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap };
}

function createBrushedBrassTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rng = createNoise(3104);

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#e3c06f');
  grad.addColorStop(0.5, '#c89b44');
  grad.addColorStop(1, '#e7c97c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,244,200,0.08)' : 'rgba(90,62,18,0.09)';
    ctx.fillRect(0, y, 256, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStatueMarbleTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rng = createNoise(6002);
  ctx.fillStyle = '#f2ece0';
  ctx.fillRect(0, 0, 256, 256);
  drawMarbleVeins(ctx, 256, 256, '#b7afa2', 14, rng, 0.34);
  drawMarbleVeins(ctx, 256, 256, '#d8c9a8', 8, rng, 0.22);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMuseumPaintings() {
  const paintings = [];

  // 1. Moonlit Paris & Golden Spire (Warm Impressionist Night)
  {
    const c = makeCanvas(256, 320);
    const ctx = c.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, 0, 220);
    sky.addColorStop(0, '#101a30');
    sky.addColorStop(0.65, '#25395a');
    sky.addColorStop(1, '#7c5c42');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 256, 320);

    // Warm painterly moon + halo
    const moon = ctx.createRadialGradient(184, 72, 6, 184, 72, 54);
    moon.addColorStop(0, '#fff4cf');
    moon.addColorStop(0.35, 'rgba(248,214,132,0.55)');
    moon.addColorStop(1, 'rgba(248,214,132,0)');
    ctx.fillStyle = moon;
    ctx.fillRect(110, 10, 140, 130);

    // Eiffel-inspired golden iron tower silhouette
    ctx.fillStyle = '#1b1d28';
    ctx.beginPath();
    ctx.moveTo(128, 56);
    ctx.lineTo(138, 150);
    ctx.lineTo(164, 232);
    ctx.lineTo(142, 232);
    ctx.quadraticCurveTo(128, 198, 114, 232);
    ctx.lineTo(92, 232);
    ctx.lineTo(118, 150);
    ctx.closePath();
    ctx.fill();

    // Warm river reflections
    ctx.fillStyle = '#162135';
    ctx.fillRect(0, 230, 256, 90);
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(244,198,108,0.45)' : 'rgba(210,124,68,0.3)';
      ctx.fillRect(36 + (i * 19) % 175, 240 + (i * 13) % 68, 22 + (i % 4) * 9, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    paintings.push(tex);
  }

  // 2. Royal Aristocrat Cat Duke Portrait (Hilarious Museum Detail!)
  {
    const c = makeCanvas(256, 320);
    const ctx = c.getContext('2d');
    const bg = ctx.createRadialGradient(128, 130, 18, 128, 160, 180);
    bg.addColorStop(0, '#4f2220');
    bg.addColorStop(1, '#1a0c0e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 320);

    // Velvet royal cloak
    ctx.fillStyle = '#7e1222';
    ctx.beginPath();
    ctx.ellipse(128, 290, 96, 84, 0, Math.PI, 0);
    ctx.fill();
    // Gold cravat
    ctx.fillStyle = '#f1e5c8';
    ctx.beginPath();
    ctx.moveTo(106, 206);
    ctx.lineTo(150, 206);
    ctx.lineTo(136, 266);
    ctx.lineTo(120, 266);
    ctx.closePath();
    ctx.fill();
    // Regal tuxedo cat head & ears
    ctx.fillStyle = '#e2be8a';
    ctx.beginPath();
    ctx.ellipse(128, 152, 48, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(86, 126); ctx.lineTo(94, 80); ctx.lineTo(120, 114);
    ctx.moveTo(170, 126); ctx.lineTo(162, 80); ctx.lineTo(136, 114);
    ctx.fill();
    // Monocle & fancy curled mustache
    ctx.strokeStyle = '#f3cc6b';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(146, 146, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#1b1714';
    ctx.beginPath();
    ctx.arc(110, 146, 5, 0, Math.PI * 2);
    ctx.arc(146, 146, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2a1d15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 168);
    ctx.quadraticCurveTo(108, 178, 92, 166);
    ctx.moveTo(128, 168);
    ctx.quadraticCurveTo(148, 178, 164, 166);
    ctx.stroke();
    // Tiny golden crown
    ctx.fillStyle = '#e7be5d';
    ctx.beginPath();
    ctx.moveTo(106, 108); ctx.lineTo(112, 86); ctx.lineTo(128, 98);
    ctx.lineTo(144, 86); ctx.lineTo(150, 108); ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    paintings.push(tex);
  }

  // 3. Golden Art-Deco Sunburst & Amphora Still Life
  {
    const c = makeCanvas(256, 320);
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, 320);
    bg.addColorStop(0, '#2a221c');
    bg.addColorStop(1, '#120f0d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 320);

    // Sunburst rays
    ctx.save();
    ctx.translate(128, 138);
    for (let i = 0; i < 16; i++) {
      ctx.rotate(Math.PI / 8);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(232,188,96,0.22)' : 'rgba(180,120,46,0.1)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-10, -140);
      ctx.lineTo(10, -140);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Sculpted crimson flowers & golden vase
    const bloomColors = ['#d89a38', '#e6c25e', '#c03737', '#f0d88b'];
    for (let i = 0; i < 7; i++) {
      const a = -0.95 + i * 0.32;
      const fx = 128 + Math.sin(a) * 58;
      const fy = 126 - Math.cos(a) * 44 + (i % 2) * 14;
      ctx.fillStyle = bloomColors[i % bloomColors.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a2612';
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    const vaseGrad = ctx.createLinearGradient(86, 170, 170, 280);
    vaseGrad.addColorStop(0, '#f3d282');
    vaseGrad.addColorStop(0.5, '#b68330');
    vaseGrad.addColorStop(1, '#583b14');
    ctx.fillStyle = vaseGrad;
    ctx.beginPath();
    ctx.ellipse(128, 224, 44, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(102, 166, 52, 22);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    paintings.push(tex);
  }

  // 4. Crimson Velvet Jazz Saxophone Silhouette (1920s Paris Poster)
  {
    const c = makeCanvas(256, 320);
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 256, 320);
    bg.addColorStop(0, '#5c1122');
    bg.addColorStop(0.55, '#2b0d17');
    bg.addColorStop(1, '#120c14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 320);

    // Art-Deco gold arcs
    ctx.strokeStyle = 'rgba(235, 198, 110, 0.52)';
    ctx.lineWidth = 3;
    for (let r = 46; r <= 122; r += 26) {
      ctx.beginPath();
      ctx.arc(128, 162, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Golden sax silhouette
    ctx.strokeStyle = '#f2cb6c';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(94, 78);
    ctx.quadraticCurveTo(126, 94, 124, 188);
    ctx.quadraticCurveTo(124, 242, 162, 232);
    ctx.quadraticCurveTo(186, 222, 180, 176);
    ctx.stroke();
    ctx.fillStyle = '#fae09b';
    ctx.beginPath();
    ctx.ellipse(180, 166, 22, 11, -0.25, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    paintings.push(tex);
  }

  return paintings;
}

function createSparkTexture() {
  const c = makeCanvas(64, 64);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,252,235,1)');
  g.addColorStop(0.35, 'rgba(255,220,136,0.85)');
  g.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMuseumEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#0c111d');

  // Warm chandelier ceiling glow
  const ceilGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffdca0').multiplyScalar(2.4), side: THREE.DoubleSide })
  );
  ceilGlow.position.set(0, 7, 0);
  ceilGlow.rotation.x = Math.PI / 2;
  envScene.add(ceilGlow);

  // Side warm wall sconces
  const sconceMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffbe66').multiplyScalar(1.8), side: THREE.DoubleSide });
  [-7, 7].forEach((x) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), sconceMat);
    p.position.set(x, 2.2, 0);
    p.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2;
    envScene.add(p);
  });

  // Subtle royal crimson carpet bounce & deep gallery depth
  const floorBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#4a141c'), side: THREE.DoubleSide })
  );
  floorBounce.position.set(0, -5, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

  // Moonlit Parisian arched window highlight in back
  const moonWin = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#8ea8d4').multiplyScalar(1.4), side: THREE.DoubleSide })
  );
  moonWin.position.set(0, 2.8, -8);
  envScene.add(moonWin);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export function createHeistTextures(renderer) {
  return {
    marble: createCheckeredMarbleTextures(),
    velvet: createVelvetCarpetTextures(),
    wall: createGalleryWallTextures(),
    brass: createBrushedBrassTexture(),
    statueMarble: createStatueMarbleTexture(),
    paintings: createMuseumPaintings(),
    spark: createSparkTexture(),
    envMap: createMuseumEnvMap(renderer),
  };
}
