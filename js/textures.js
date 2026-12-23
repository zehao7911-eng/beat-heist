import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function createNoise(seed = 2026) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawOrganicVeins(ctx, w, h, color, count, rng, alpha = 0.24, maxWidth = 2.4) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    ctx.beginPath();
    let x = rng() * w;
    let y = rng() * h;
    ctx.moveTo(x, y);
    ctx.lineWidth = 0.5 + rng() * maxWidth;
    const segs = 7 + Math.floor(rng() * 8);
    const angleBase = rng() * Math.PI * 2;
    for (let k = 0; k < segs; k++) {
      const a = angleBase + (rng() - 0.5) * 1.1;
      const dist = 24 + rng() * 58;
      const nx = x + Math.cos(a) * dist;
      const ny = y + Math.sin(a) * dist;
      ctx.quadraticCurveTo((x + nx) * 0.5 + (rng() - 0.5) * 28, (y + ny) * 0.5 + (rng() - 0.5) * 28, nx, ny);
      x = nx;
      y = ny;
    }
    ctx.stroke();
  }
  ctx.restore();
}

// 1024px Grand Louvre Rotunda Floor: Nero Marquina Obsidian Marble + Champagne-Gold Art-Deco Compass Star Inlay!
function createRotundaFloorTextures() {
  const size = 1024;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const rough = makeCanvas(size, size);
  const rctx = rough.getContext('2d');
  const rng = createNoise(8812);

  const cx = size * 0.5;
  const cy = size * 0.5;

  // Deep luxurious obsidian marble radial base (rich moody noir — ZERO harsh cartoon checkers!)
  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.52);
  bg.addColorStop(0, '#242228');
  bg.addColorStop(0.32, '#171923');
  bg.addColorStop(0.68, '#10141f');
  bg.addColorStop(1, '#0a0d16');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle alternating stone wedges in cream-taupe & midnight obsidian
  const wedges = 16;
  for (let i = 0; i < wedges; i++) {
    const a0 = (i / wedges) * Math.PI * 2;
    const a1 = ((i + 1) / wedges) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, size * 0.49, a0, a1);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? 'rgba(218, 200, 168, 0.14)' : 'rgba(12, 16, 28, 0.24)';
    ctx.fill();
  }

  // Concentric marble inlay rings (ivory travertine & deep bordeaux marble ring)
  const drawRing = (rIn, rOut, color) => {
    ctx.beginPath();
    ctx.arc(cx, cy, rOut, 0, Math.PI * 2);
    ctx.arc(cx, cy, rIn, 0, Math.PI * 2, true);
    ctx.fillStyle = color;
    ctx.fill();
  };
  drawRing(118, 152, '#2a161c'); // Bordeaux marble inner band
  drawRing(245, 292, '#d5c6ab'); // Warm antique travertine gallery walk ring
  drawRing(296, 314, '#1b1d28');
  drawRing(420, 456, '#c5b498');

  // Rich organic gold & ivory marble veining across the entire slab
  drawOrganicVeins(ctx, size, size, '#d8b468', 36, rng, 0.22, 1.8);
  drawOrganicVeins(ctx, size, size, '#f2e8d4', 24, rng, 0.14, 1.4);

  // Art-Deco Engraved Champagne-Gold 16-Point Sunburst Compass Medallion!
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 16; i++) {
    ctx.rotate((Math.PI * 2) / 16);
    const longTip = i % 2 === 0 ? 238 : 178;
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.lineTo(13, -108);
    ctx.lineTo(0, -longTip);
    ctx.lineTo(-13, -108);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? 'rgba(222, 182, 96, 0.65)' : 'rgba(182, 140, 66, 0.35)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(246, 218, 142, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();

  // Crisp gold filigree concentric trim lines
  [118, 152, 245, 292, 420, 456].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(232, 194, 108, 0.78)';
    ctx.lineWidth = 3.2;
    ctx.stroke();
  });

  // High-polish mirror-like marble roughness map (very glossy dark stone = 0.14..0.24, brushed gold = 0.32)
  rctx.fillStyle = '#242424';
  rctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 90; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 22 + rng() * 68;
    const g = rctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(68,68,68,0.22)');
    g.addColorStop(1, 'rgba(68,68,68,0)');
    rctx.fillStyle = g;
    rctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  [118, 152, 245, 292, 420, 456].forEach((r) => {
    rctx.beginPath();
    rctx.arc(cx, cy, r, 0, Math.PI * 2);
    rctx.strokeStyle = '#686868';
    rctx.lineWidth = 5;
    rctx.stroke();
  });

  const map = new THREE.CanvasTexture(diff);
  const roughnessMap = new THREE.CanvasTexture(rough);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  roughnessMap.anisotropy = 4;
  return { map, roughnessMap };
}

// Engraved Art-Deco Clockwork Safe Dial (Roman Numerals & Sunburst Etching!)
function createClockworkDialTexture() {
  const size = 512;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = 256;
  const cy = 256;

  // Dark bronze-obsidian lacquered dial plate
  const g = ctx.createRadialGradient(cx, cy, 18, cx, cy, 250);
  g.addColorStop(0, '#30251a');
  g.addColorStop(0.55, '#191414');
  g.addColorStop(1, '#0e0c10');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Fine Art-Deco sunburst guilloché rays
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 60; i++) {
    ctx.rotate((Math.PI * 2) / 60);
    ctx.strokeStyle = i % 5 === 0 ? 'rgba(244, 206, 118, 0.72)' : 'rgba(210, 168, 84, 0.25)';
    ctx.lineWidth = i % 5 === 0 ? 3 : 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -182);
    ctx.lineTo(0, i % 5 === 0 ? -224 : -206);
    ctx.stroke();
  }
  ctx.restore();

  // Concentric gold trim rings
  [112, 168, 228, 242].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = idx % 2 === 0 ? '#e8c26b' : '#9c7530';
    ctx.lineWidth = idx === 2 ? 4 : 2.2;
    ctx.stroke();
  });

  // Crisp Engraved Roman Numerals
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#fae19c';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * 140, cy + Math.sin(a) * 140);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(numerals[i], 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Luxurious Brushed Antique Champagne Brass
function createBrushedBrassTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const rng = createNoise(3104);

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#e5c170');
  grad.addColorStop(0.5, '#c2923c');
  grad.addColorStop(1, '#ebd086');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 2) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(255,244,205,0.09)' : 'rgba(72,48,14,0.11)';
    ctx.fillRect(0, y, 256, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Creamy Veined Louvre Carrara Marble (for columns, balustrades & sculpture alcoves)
function createCarraraMarbleTexture() {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const rng = createNoise(6019);
  const g = ctx.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, '#ece3d2');
  g.addColorStop(0.5, '#dfd4be');
  g.addColorStop(1, '#d3c5ac');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  drawOrganicVeins(ctx, 512, 512, '#9e9280', 22, rng, 0.28, 2.2);
  drawOrganicVeins(ctx, 512, 512, '#c8a862', 10, rng, 0.18, 1.4);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Deep Parisian Damask & Mahogany Rotunda Wall
function createRotundaWallTexture() {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rng = createNoise(4109);

  // Rich moody midnight Prussian-emerald damask (luxurious museum gallery backdrop)
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#101824');
  g.addColorStop(0.58, '#172230');
  g.addColorStop(0.65, '#2b1b14');
  g.addColorStop(1, '#190f0b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Delicate Art-Deco golden fan damask
  ctx.strokeStyle = 'rgba(218, 178, 96, 0.14)';
  ctx.lineWidth = 1.4;
  for (let x = 0; x < w; x += 64) {
    for (let y = 24; y < h * 0.6; y += 64) {
      for (let r = 8; r <= 26; r += 9) {
        ctx.beginPath();
        ctx.arc(x + 32, y, r, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
    }
  }

  // Gilded chair rail molding
  const railY = Math.floor(h * 0.62);
  const rg = ctx.createLinearGradient(0, railY - 6, 0, railY + 12);
  rg.addColorStop(0, '#8a6428');
  rg.addColorStop(0.45, '#e8c474');
  rg.addColorStop(1, '#583d14');
  ctx.fillStyle = rg;
  ctx.fillRect(0, railY - 6, w, 18);

  // Walnut wainscot panels with subtle grain
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(98,64,38,0.12)' : 'rgba(10,4,2,0.22)';
    ctx.fillRect(rng() * w, railY + 12 + rng() * (h - railY - 12), 34 + rng() * 56, 1.5);
  }
  for (let p = 0; p < 2; p++) {
    ctx.strokeStyle = 'rgba(208, 168, 88, 0.34)';
    ctx.lineWidth = 3;
    ctx.strokeRect(24 + p * 256, railY + 28, 208, h - railY - 52);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Classical Chiaroscuro Oil Masterpieces (Layered Painterly Brushstrokes — ZERO Cartoon Stickers!)
function createGalleryPaintings() {
  const list = [];
  const rng = createNoise(9941);

  const addBrushStrokes = (ctx, x0, y0, w, h, colors, count, sizeW = 18, sizeH = 6) => {
    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.translate(x0 + rng() * w, y0 + rng() * h);
      ctx.rotate((rng() - 0.5) * 0.9);
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = 0.28 + rng() * 0.45;
      ctx.beginPath();
      ctx.ellipse(0, 0, sizeW * (0.5 + rng() * 0.8), sizeH * (0.5 + rng() * 0.8), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  const finishCanvas = (c, ctx) => {
    // Rich museum varnish & gold inner mat edge
    const v = ctx.createRadialGradient(128, 155, 45, 128, 160, 195);
    v.addColorStop(0, 'rgba(255,235,190,0.06)');
    v.addColorStop(0.68, 'rgba(10,6,4,0.18)');
    v.addColorStop(1, 'rgba(6,4,3,0.68)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = 'rgba(218,176,92,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 248, 312);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // 1. Nocturne on the Seine (Impressionist Moonlit Bridge & Golden Reflections)
  {
    const c = makeCanvas(256, 320);
    const ctx = c.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, 0, 215);
    sky.addColorStop(0, '#0c162b');
    sky.addColorStop(0.62, '#1d3252');
    sky.addColorStop(1, '#6f4e37');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 256, 320);
    addBrushStrokes(ctx, 0, 0, 256, 195, ['#253d64', '#39557d', '#8c694a', '#15223c'], 65, 24, 5);
    const moon = ctx.createRadialGradient(178, 76, 4, 178, 76, 56);
    moon.addColorStop(0, '#fff7dc');
    moon.addColorStop(0.32, 'rgba(246,206,120,0.52)');
    moon.addColorStop(1, 'rgba(246,206,120,0)');
    ctx.fillStyle = moon;
    ctx.fillRect(105, 12, 145, 130);
    // Stone bridge arches & cypress silhouettes
    ctx.fillStyle = '#121520';
    ctx.fillRect(0, 188, 256, 26);
    for (let x = 32; x <= 224; x += 64) {
      ctx.fillStyle = '#253957';
      ctx.beginPath(); ctx.arc(x, 214, 24, Math.PI, 0); ctx.fill();
    }
    ctx.fillStyle = '#111b30';
    ctx.fillRect(0, 214, 256, 106);
    addBrushStrokes(ctx, 18, 218, 220, 90, ['#f2cb76', '#c98842', '#3a5780', '#1c2b48'], 70, 20, 3.2);
    list.push(finishCanvas(c, ctx));
  }

  // 2. Dutch Baroque Chiaroscuro Rose & Peony Still Life
  {
    const c = makeCanvas(256, 320);
    const ctx = c.getContext('2d');
    const bg = ctx.createRadialGradient(128, 130, 16, 128, 160, 185);
    bg.addColorStop(0, '#3a271c');
    bg.addColorStop(1, '#0d0908');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 320);
    // Dark emerald botanical foliage
    addBrushStrokes(ctx, 48, 56, 160, 140, ['#1b3322', '#26452d', '#142419'], 55, 16, 8);
    // Rich layered oil crimson & ochre blossoms
    const blooms = [
      [126, 98, 24, '#c42b38', '#f28c7d'],
      [88, 124, 22, '#d89b3c', '#fae09a'],
      [164, 128, 21, '#a61c2e', '#e56868'],
      [112, 148, 20, '#e8cfa2', '#fff7e4'],
      [148, 152, 18, '#c9802c', '#f5cb78'],
    ];
    blooms.forEach(([bx, by, br, base, hi]) => {
      for (let p = 0; p < 10; p++) {
        const a = (p / 10) * Math.PI * 2;
        ctx.fillStyle = p % 2 === 0 ? base : hi;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.ellipse(bx + Math.cos(a) * br * 0.42, by + Math.sin(a) * br * 0.42, br * 0.45, br * 0.3, a, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
    // Gilded bronze Medici urn
    const urn = ctx.createLinearGradient(86, 182, 170, 286);
    urn.addColorStop(0, '#f0cc78'); urn.addColorStop(0.45, '#9e6f28'); urn.addColorStop(1, '#291a0a');
    ctx.fillStyle = urn;
    ctx.beginPath();
    ctx.moveTo(92, 178); ctx.lineTo(164, 178);
    ctx.quadraticCurveTo(176, 232, 146, 262); ctx.lineTo(158, 288); ctx.lineTo(98, 288); ctx.lineTo(110, 262);
    ctx.quadraticCurveTo(80, 232, 92, 178); ctx.fill();
    list.push(finishCanvas(c, ctx));
  }

  // 3. Palais Garnier Grand Opera Arches (Warm Gold & Velvet Chiaroscuro)
  {
    const c = makeCanvas(256, 320);
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, 320);
    bg.addColorStop(0, '#2e1612'); bg.addColorStop(0.55, '#1a0e12'); bg.addColorStop(1, '#0c080c');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 320);
    // Concentric warm gilded opera arches receding in depth
    for (let i = 0; i < 4; i++) {
      const r = 104 - i * 22;
      ctx.strokeStyle = i % 2 === 0 ? '#dfb65c' : '#8c6428';
      ctx.lineWidth = 8 - i;
      ctx.beginPath();
      ctx.arc(128, 168, r, Math.PI, 0);
      ctx.stroke();
    }
    // Glowing chandelier center + red velvet theater curtains
    const ch = ctx.createRadialGradient(128, 128, 4, 128, 128, 56);
    ch.addColorStop(0, '#fff7dc'); ch.addColorStop(0.4, 'rgba(244,196,98,0.5)'); ch.addColorStop(1, 'rgba(244,196,98,0)');
    ctx.fillStyle = ch; ctx.fillRect(60, 60, 136, 136);
    ctx.fillStyle = '#5c0c1b';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(74, 0); ctx.quadraticCurveTo(44, 150, 18, 320); ctx.lineTo(0, 320); ctx.fill();
    ctx.beginPath(); ctx.moveTo(256, 0); ctx.lineTo(182, 0); ctx.quadraticCurveTo(212, 150, 238, 320); ctx.lineTo(256, 320); ctx.fill();
    // Grand marble stairs at bottom
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#d8c8a8' : '#7b1424';
      ctx.fillRect(36 + s * 10, 238 + s * 16, 184 - s * 20, 14);
    }
    list.push(finishCanvas(c, ctx));
  }

  // 4. Art-Deco Midnight Jazz Gold-Leaf Portrait (1920s Tamara de Lempicka / Erté Tribute)
  {
    const c = makeCanvas(256, 320);
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 256, 320);
    bg.addColorStop(0, '#141e33'); bg.addColorStop(0.5, '#2b1620'); bg.addColorStop(1, '#100c14');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 320);
    // Art-Deco gold-leaf diagonal sunburst rays
    ctx.save(); ctx.translate(128, 132);
    for (let i = 0; i < 18; i++) {
      ctx.rotate(Math.PI / 9);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(232,190,98,0.18)' : 'rgba(180,124,42,0.06)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-10, -170); ctx.lineTo(10, -170); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // Dramatic silhouetted top-hat phantom & gleaming golden saxophone
    ctx.fillStyle = '#0e111a';
    ctx.beginPath(); ctx.ellipse(116, 265, 72, 92, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(92, 82, 48, 52);
    ctx.fillRect(74, 130, 84, 9);
    ctx.fillStyle = '#a8142a';
    ctx.fillRect(92, 121, 48, 9);
    ctx.strokeStyle = '#f4cf74'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(136, 162); ctx.quadraticCurveTo(164, 178, 160, 232);
    ctx.quadraticCurveTo(158, 264, 188, 256); ctx.stroke();
    ctx.fillStyle = '#fbe3a0';
    ctx.beginPath(); ctx.ellipse(190, 248, 16, 9, -0.25, 0, Math.PI * 2); ctx.fill();
    list.push(finishCanvas(c, ctx));
  }

  return list;
}

// Soft Champagne Dust Mote & Glint Sprite
function createSparkTexture() {
  const c = makeCanvas(64, 64);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0.5, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,252,238,1)');
  g.addColorStop(0.28, 'rgba(255,222,140,0.85)');
  g.addColorStop(0.65, 'rgba(255,190,82,0.22)');
  g.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Star-Cross Diamond Glint Sprite (for Imperial Crown & Chandeliers!)
function createStarGlintTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 52);
  g.addColorStop(0, 'rgba(255,253,242,1)');
  g.addColorStop(0.2, 'rgba(255,226,154,0.72)');
  g.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  ctx.save();
  ctx.translate(64, 64);
  for (let i = 0; i < 2; i++) {
    ctx.rotate(Math.PI / 2);
    const rg = ctx.createLinearGradient(-60, 0, 60, 0);
    rg.addColorStop(0, 'rgba(255,235,175,0)');
    rg.addColorStop(0.5, 'rgba(255,250,230,0.95)');
    rg.addColorStop(1, 'rgba(255,235,175,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(-60, -2.2, 120, 4.4);
  }
  ctx.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Rich Parisian Rotunda PMREM Reflection Environment (warm chandeliers + cool moonlight skylight!)
function createRotundaEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  s.background = new THREE.Color('#090d18');

  // Cool silver-blue Parisian skylight zenith dome
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(12, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#5a75a8').multiplyScalar(1.3), side: THREE.BackSide })
  );
  s.add(dome);

  // Warm chandelier ring around mid-upper rotunda
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const lamp = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 1.8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffce7c').multiplyScalar(2.6), side: THREE.DoubleSide })
    );
    lamp.position.set(Math.cos(a) * 8.5, 2.8, Math.sin(a) * 8.5);
    lamp.lookAt(0, 1.5, 0);
    s.add(lamp);
  }

  // Deep burgundy-gold floor bounce
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(10, 20),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#3b161b'), side: THREE.DoubleSide })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4.5;
  s.add(floor);

  const rt = pmrem.fromScene(s, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export function createHeistTextures(renderer) {
  return {
    rotundaFloor: createRotundaFloorTextures(),
    clockDial: createClockworkDialTexture(),
    brass: createBrushedBrassTexture(),
    carrara: createCarraraMarbleTexture(),
    wall: createRotundaWallTexture(),
    paintings: createGalleryPaintings(),
    spark: createSparkTexture(),
    starGlint: createStarGlintTexture(),
    envMap: createRotundaEnvMap(renderer),
  };
}
