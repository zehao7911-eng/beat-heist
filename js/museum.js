import * as THREE from '../vendor/three.module.min.js';

// Custom GLSL Volumetric Shaft / Theater Spotlight Cone (Soft Fresnel + Drifting Dust Shimmer, ZERO Cyberpunk!)
function createVolumetricConeMaterial(colorHex = 0xffdfa0, opacity = 0.24) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        float edge = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.55);
        float vertical = smoothstep(0.0, 0.24, vUv.y) * smoothstep(1.0, 0.10, vUv.y);
        float dust = 0.86 + 0.14 * sin(vUv.y * 18.0 - uTime * 1.9 + vUv.x * 10.0);
        gl_FragColor = vec4(uColor, edge * vertical * uOpacity * dust);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

// Sculpted Toothed Art-Deco Clockwork Brass Gear (Real Extruded Gear Teeth!)
function createToothedGearGeometry(outerR, innerR, teeth, depth = 0.08) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  const rootR = outerR * 0.88;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.20;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.80;
    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  return new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.014,
    bevelThickness: 0.014,
    bevelSegments: 2,
  });
}

// Sculpted Hero Imperial Baroque Crown ("Étoile de Minuit") with Star-Glint Diamond Sparkle!
function buildImperialCrown(textures) {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf6d378,
    map: textures.brass,
    metalness: 0.94,
    roughness: 0.16,
    emissive: 0x452b06,
    emissiveIntensity: 0.42,
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x7c0c1e,
    roughness: 0.86,
    metalness: 0.05,
  });
  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: 0xe61234,
    emissive: 0x8a081b,
    emissiveIntensity: 0.78,
    roughness: 0.06,
    metalness: 0.1,
    clearcoat: 1.0,
  });
  const pearlMat = new THREE.MeshStandardMaterial({
    color: 0xfdf5e6,
    roughness: 0.16,
    metalness: 0.12,
    emissive: 0x2e2618,
    emissiveIntensity: 0.22,
  });

  const bandPts = [
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.265, 0.03),
    new THREE.Vector2(0.26, 0.115),
    new THREE.Vector2(0.295, 0.165),
    new THREE.Vector2(0.255, 0.18),
    new THREE.Vector2(0.22, 0.12),
    new THREE.Vector2(0.22, 0.0),
  ];
  group.add(new THREE.Mesh(new THREE.LatheGeometry(bandPts, 32), goldMat));

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.245, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), velvetMat);
  cap.position.y = 0.11;
  cap.scale.set(1, 0.88, 1);
  group.add(cap);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.265, 0.155, sa * 0.265),
      new THREE.Vector3(ca * 0.315, 0.30, sa * 0.315),
      new THREE.Vector3(ca * 0.165, 0.42, sa * 0.165),
      new THREE.Vector3(ca * 0.03, 0.39, sa * 0.03),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.018, 8, false), goldMat));

    const jewel = new THREE.Mesh(
      i % 2 === 0 ? new THREE.OctahedronGeometry(0.038, 0) : new THREE.SphereGeometry(0.026, 10, 10),
      i % 2 === 0 ? rubyMat : pearlMat
    );
    jewel.position.set(ca * 0.275, 0.088, sa * 0.275);
    group.add(jewel);
  }

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), goldMat);
  orb.position.y = 0.42;
  group.add(orb);

  const topRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.082, 0), rubyMat);
  topRuby.position.y = 0.54;
  topRuby.scale.set(0.86, 1.28, 0.86);
  group.add(topRuby);

  // Twinkling 4-point Champagne Diamond Star Glint atop the Imperial Ruby!
  const glint = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.starGlint,
      color: 0xfff0c4,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glint.position.set(0, 0.56, 0);
  glint.scale.set(0.52, 0.52, 1);
  group.add(glint);
  group.userData.glint = glint;

  return group;
}

// Sculpted Crimson Velvet Rose & Cream Calling Card
function buildCallingCardRose() {
  const group = new THREE.Group();
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.26, 0.02, 0.06),
    new THREE.Vector3(-0.04, 0.055, 0.0),
    new THREE.Vector3(0.18, 0.12, -0.04),
  ]);
  const stem = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 12, 0.015, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x1d6630, roughness: 0.62 })
  );
  group.add(stem);

  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xd91636,
    emissive: 0x4f0612,
    emissiveIntensity: 0.36,
    roughness: 0.45,
  });
  const bud = new THREE.Group();
  bud.position.set(0.19, 0.14, -0.04);
  bud.rotation.z = -0.35;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), petalMat);
    p.scale.set(1.0, 0.85, 0.48);
    p.position.set(Math.cos(a) * 0.038, 0.012, Math.sin(a) * 0.038);
    p.rotation.y = -a;
    bud.add(p);
  }
  bud.add(new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), petalMat));
  group.add(bud);

  const card = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.012, 0.20),
    new THREE.MeshStandardMaterial({ color: 0xfbf4e4, roughness: 0.52 })
  );
  card.position.set(-0.04, 0.012, 0.02);
  card.rotation.y = 0.28;
  group.add(card);

  return group;
}

// Sculpted Multi-Tier Crystal & Gilded Brass Chandelier
function buildCrystalChandelier(textures) {
  const pivot = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe2bc66,
    map: textures.brass,
    metalness: 0.9,
    roughness: 0.22,
  });
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff7e6,
    emissive: 0x6b4d18,
    emissiveIntensity: 0.45,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88,
  });
  const candleGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe9b5 });

  // Vertical suspension chain & central gilded baluster
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.2, 8), brassMat);
  rod.position.y = -1.6;
  pivot.add(rod);

  const hubPts = [
    new THREE.Vector2(0.0, -3.95),
    new THREE.Vector2(0.14, -3.72),
    new THREE.Vector2(0.07, -3.45),
    new THREE.Vector2(0.22, -3.15),
    new THREE.Vector2(0.10, -2.75),
    new THREE.Vector2(0.0, -2.55),
  ];
  pivot.add(new THREE.Mesh(new THREE.LatheGeometry(hubPts, 16), brassMat));

  // Two concentric gilded tiers with crystal teardrop pendants & warm candles
  [
    { y: -3.25, r: 1.15, count: 10 },
    { y: -2.85, r: 0.68, count: 6 },
  ].forEach((tier) => {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(tier.r, 0.036, 10, 28), brassMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = tier.y;
    pivot.add(hoop);

    for (let i = 0; i < tier.count; i++) {
      const a = (i / tier.count) * Math.PI * 2;
      const cx = Math.cos(a) * tier.r;
      const cz = Math.sin(a) * tier.r;

      // Teardrop crystal prism hanging beneath hoop
      const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), crystalMat);
      drop.scale.set(0.65, 1.55, 0.65);
      drop.position.set(cx, tier.y - 0.19, cz);
      pivot.add(drop);

      // Warm vintage candle & glowing halo
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), candleGlowMat);
      bulb.position.set(cx, tier.y + 0.14, cz);
      pivot.add(bulb);
    }
  });

  // Soft warm chandelier halo sprite
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.spark,
      color: 0xffd78c,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glow.position.y = -3.1;
  glow.scale.set(3.8, 3.8, 1);
  pivot.add(glow);

  return pivot;
}

// Sculpted First-Person White-Gloved Phantom Thief Hands Rig (Attached to Camera — ZERO Stick-Men!)
function createFirstPersonGlovesRig(textures) {
  const rig = new THREE.Group();

  const gloveMat = new THREE.MeshStandardMaterial({
    color: 0xf7f2e8,
    roughness: 0.42,
    metalness: 0.06,
  });
  const cuffShirtMat = new THREE.MeshStandardMaterial({
    color: 0xfaf6ee,
    roughness: 0.5,
  });
  const sleeveVelvetMat = new THREE.MeshStandardMaterial({
    color: 0x131724,
    roughness: 0.65,
    metalness: 0.12,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xebca74,
    map: textures.brass,
    metalness: 0.92,
    roughness: 0.2,
  });
  const ropeMat = new THREE.MeshStandardMaterial({
    color: 0xe6d4ae,
    roughness: 0.72,
    metalness: 0.12,
  });

  const buildGlovedHand = (side) => {
    const hand = new THREE.Group();

    // Sleek tailored midnight velvet tuxedo sleeve angled gracefully DOWNWARD & OUTWARD (never blocks glove!)
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.44, 14), sleeveVelvetMat);
    sleeve.rotation.x = Math.PI * 0.34;
    sleeve.rotation.z = side * -0.18;
    sleeve.position.set(side * 0.04, -0.11, 0.21);
    hand.add(sleeve);

    // Crisp white dress-shirt French cuff + gleaming Gold Art-Deco Cufflink clearly visible!
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.041, 0.085, 14), cuffShirtMat);
    cuff.rotation.x = Math.PI * 0.42;
    cuff.position.set(side * 0.008, -0.025, 0.055);
    hand.add(cuff);

    const cufflink = new THREE.Mesh(new THREE.OctahedronGeometry(0.017, 0), goldMat);
    cufflink.position.set(side * 0.043, -0.022, 0.055);
    hand.add(cufflink);

    // Sculpted tailored white kid-leather palm
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), gloveMat);
    palm.scale.set(0.92, 0.56, 1.24);
    palm.position.set(0, 0, -0.025);
    hand.add(palm);

    // 4 sculpted gently curled fingers + articulated thumb
    for (let f = 0; f < 4; f++) {
      const fx = (-0.033 + f * 0.022) * side;
      const len = f === 1 || f === 2 ? 0.088 : 0.074;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(fx, 0.004, -0.08),
        new THREE.Vector3(fx, -0.004, -0.08 - len * 0.55),
        new THREE.Vector3(fx * 0.9, -0.026, -0.08 - len),
      ]);
      const finger = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.0115, 7, false), gloveMat);
      hand.add(finger);
    }

    const thumbCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-side * 0.044, -0.005, -0.03),
      new THREE.Vector3(-side * 0.074, 0.006, -0.068),
      new THREE.Vector3(-side * 0.052, -0.008, -0.105),
    ]);
    hand.add(new THREE.Mesh(new THREE.TubeGeometry(thumbCurve, 8, 0.013, 7, false), gloveMat));

    return hand;
  };

  const handL = buildGlovedHand(-1);
  const handR = buildGlovedHand(1);
  rig.add(handL);
  rig.add(handR);

  // Braided Ivory-Gold Silk Rappel Rope framed cleanly inside 9:19.5 portrait FOV!
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 4.2, 10), ropeMat);
  rope.position.set(-0.115, 1.55, -0.76);
  rope.rotation.z = -0.04;
  rig.add(rope);

  // Held Stolen Imperial Crown sized cleanly for mobile portrait (100% uncropped with visible white gloved palm!)
  const heldCrown = buildImperialCrown(textures);
  heldCrown.scale.setScalar(0.25);
  heldCrown.position.set(0.01, 0.032, -0.045);
  heldCrown.rotation.set(0.14, 0.35, -0.08);
  heldCrown.visible = false;
  handL.add(heldCrown);

  // Sculpted Gilded Venetian Masquerade Opera Mask on Ivory Handle (raised in Right Hand on HOLD Statue Freeze!)
  const maskProp = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.24, 8), goldMat);
  handle.position.set(0.08, 0.06, -0.04);
  maskProp.add(handle);

  const maskShape = new THREE.Shape();
  maskShape.moveTo(0, 0.055);
  maskShape.quadraticCurveTo(0.09, 0.095, 0.175, 0.055);
  maskShape.quadraticCurveTo(0.165, -0.035, 0.082, -0.052);
  maskShape.lineTo(0, -0.018);
  maskShape.lineTo(-0.082, -0.052);
  maskShape.quadraticCurveTo(-0.165, -0.035, -0.175, 0.055);
  maskShape.quadraticCurveTo(-0.09, 0.095, 0, 0.055);

  // Eye cutouts in Venetian mask!
  [-0.072, 0.072].forEach((ex) => {
    const hole = new THREE.Path();
    hole.absellipse(ex, 0.012, 0.036, 0.018, 0, Math.PI * 2, true, 0);
    maskShape.holes.push(hole);
  });
  const operaMask = new THREE.Mesh(
    new THREE.ExtrudeGeometry(maskShape, { depth: 0.016, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005 }),
    goldMat
  );
  operaMask.position.set(-0.01, 0.20, -0.05);
  maskProp.add(operaMask);
  maskProp.position.set(-0.04, 0.02, -0.09);
  maskProp.visible = false;
  handR.add(maskProp);

  // Foreground Security Cage Bars (slam down across first-person lens on Busted or Caught Ending!)
  const fpCage = new THREE.Group();
  const barIron = new THREE.MeshStandardMaterial({ color: 0x202430, metalness: 0.85, roughness: 0.3 });
  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.8, 10), i % 2 === 0 ? goldMat : barIron);
    bar.position.set(i * 0.145, 0, -0.68);
    fpCage.add(bar);
  }
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.04), goldMat);
  topBar.position.set(0, 0.34, -0.68);
  fpCage.add(topBar);
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.04), goldMat);
  botBar.position.set(0, -0.34, -0.68);
  fpCage.add(botBar);
  fpCage.position.y = 1.6;
  fpCage.visible = false;
  rig.add(fpCage);

  return { rig, handL, handR, rope, heldCrown, maskProp, fpCage };
}

// TRUE 3D Sculpted Eiffel Tower + Moonlit Parisian Rooftop Terrace (Victory Ending — ZERO Flat 2D Triangle!)
function createTrue3DEiffelBalcony(textures) {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xdccfb8,
    map: textures.carrara,
    roughness: 0.52,
  });
  const slateFloorMat = new THREE.MeshStandardMaterial({
    color: 0x2a3144,
    map: textures.rotundaFloor.map,
    roughness: 0.35,
    metalness: 0.15,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d28,
    metalness: 0.65,
    roughness: 0.48,
  });
  const goldLightMat = new THREE.MeshBasicMaterial({ color: 0xffe49c });

  // Outdoor Stone Terrace Slab & Classical Balustrade
  const deck = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 6), slateFloorMat);
  deck.position.set(0, -0.125, 1.5);
  group.add(deck);

  const railTop = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 0.36), stoneMat);
  railTop.position.set(0, 1.05, -1.35);
  group.add(railTop);
  const railBase = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.18, 0.42), stoneMat);
  railBase.position.set(0, 0.09, -1.35);
  group.add(railBase);
  for (let x = -4.2; x <= 4.21; x += 0.52) {
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.078, 0.88, 10), stoneMat);
    bal.position.set(x, 0.56, -1.35);
    group.add(bal);
  }

  // Deep Starry Parisian Night Sky Dome Backdrop behind balcony
  const skyC = document.createElement('canvas');
  skyC.width = 512;
  skyC.height = 512;
  const sctx = skyC.getContext('2d');
  const sg = sctx.createLinearGradient(0, 0, 0, 512);
  sg.addColorStop(0, '#070b18');
  sg.addColorStop(0.55, '#13203d');
  sg.addColorStop(0.84, '#36324d');
  sg.addColorStop(1, '#7a583d');
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) {
    sctx.fillStyle = i % 3 === 0 ? '#fff2cc' : '#d8e4ff';
    sctx.beginPath();
    sctx.arc(((i * 79) % 500) + 6, ((i * 53) % 340) + 10, i % 5 === 0 ? 1.8 : 1.0, 0, Math.PI * 2);
    sctx.fill();
  }
  const skyTex = new THREE.CanvasTexture(skyC);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyDome = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 34),
    new THREE.MeshBasicMaterial({ map: skyTex })
  );
  skyDome.position.set(0, 10, -28);
  group.add(skyDome);

  // Glowing 3D Full Parisian Moon + Volumetric Halo (upper-right)
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.65, 22, 18), new THREE.MeshBasicMaterial({ color: 0xfff6dc }));
  moon.position.set(5.4, 11.2, -23);
  group.add(moon);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.spark,
      color: 0xffdf99,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  moonHalo.position.set(5.4, 11.2, -22.5);
  moonHalo.scale.set(9.5, 9.5, 1);
  group.add(moonHalo);

  // REAL 3D SCULPTED EIFFEL TOWER (Full height including Golden Summit Beacon cleanly framed in 9:19.5 portrait!)
  const eiffel = new THREE.Group();
  eiffel.position.set(1.05, -4.3, -21.5);
  eiffel.scale.setScalar(0.84);
  eiffel.rotation.y = 0.24;
  group.add(eiffel);

  const cornerSigns = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const legCurves = [];
  cornerSigns.forEach(([sx, sz]) => {
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 3.1, 0, sz * 3.1),
      new THREE.Vector3(sx * 2.05, 4.0, sz * 2.05),
      new THREE.Vector3(sx * 1.05, 8.2, sz * 1.05),
      new THREE.Vector3(sx * 0.42, 13.5, sz * 0.42),
      new THREE.Vector3(sx * 0.14, 17.5, sz * 0.14),
    ]);
    legCurves.push(legCurve);
    eiffel.add(new THREE.Mesh(new THREE.TubeGeometry(legCurve, 22, 0.12, 8, false), ironMat));

    // Delicate golden champagne tower illumination nodes
    for (let k = 1; k <= 14; k++) {
      const p = legCurve.getPoint(k / 15);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), goldLightMat);
      lamp.position.copy(p);
      eiffel.add(lamp);
    }
  });

  // Authentic 3D X-Lattice Cross-Bracing Struts climbing all 4 faces of the Eiffel Tower!
  const addStrut = (p1, p2, r = 0.045) => {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5), ironMat);
    m.position.copy(p1).add(p2).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    eiffel.add(m);
  };
  const levels = [0.18, 0.30, 0.42, 0.54, 0.66, 0.78, 0.90];
  for (let l = 0; l < levels.length - 1; l++) {
    const t0 = levels[l];
    const t1 = levels[l + 1];
    for (let side = 0; side < 4; side++) {
      const cA = legCurves[side];
      const cB = legCurves[(side + 1) % 4];
      const a0 = cA.getPoint(t0);
      const b0 = cB.getPoint(t0);
      const a1 = cA.getPoint(t1);
      const b1 = cB.getPoint(t1);
      addStrut(a0, b1, 0.036);
      addStrut(b0, a1, 0.036);
      addStrut(a1, b1, 0.042);
    }
  }

  // 3 Sculpted Observation Decks + Golden Filigree Rim Lighting
  [
    { y: 4.1, w: 4.35, h: 0.38 },
    { y: 8.3, w: 2.38, h: 0.32 },
    { y: 15.8, w: 0.72, h: 0.28 },
  ].forEach((deckSpec) => {
    const d = new THREE.Mesh(new THREE.BoxGeometry(deckSpec.w, deckSpec.h, deckSpec.w), ironMat);
    d.position.y = deckSpec.y;
    eiffel.add(d);
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(deckSpec.w + 0.08, 0.06, deckSpec.w + 0.08),
      goldLightMat
    );
    rim.position.y = deckSpec.y + deckSpec.h * 0.5;
    eiffel.add(rim);
  });

  // Curved iron base arches between the 4 legs + slender spire needle + golden summit beacon!
  for (let i = 0; i < 4; i++) {
    const [x0, z0] = cornerSigns[i];
    const [x1, z1] = cornerSigns[(i + 1) % 4];
    const archCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x0 * 2.85, 0.8, z0 * 2.85),
      new THREE.Vector3((x0 + x1) * 1.25, 2.85, (z0 + z1) * 1.25),
      new THREE.Vector3(x1 * 2.85, 0.8, z1 * 2.85),
    ]);
    eiffel.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 12, 0.085, 6, false), ironMat));
  }
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.16, 2.4, 8), ironMat);
  spire.position.y = 18.2;
  eiffel.add(spire);

  const beacon = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.starGlint,
      color: 0xffe8a8,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  beacon.position.y = 19.45;
  beacon.scale.set(2.4, 2.4, 1);
  eiffel.add(beacon);

  // Romantic Distant Haussmann Paris Mansard Rooftops with Tapered Gables & Soft Warm Windows!
  const winMat = new THREE.MeshBasicMaterial({ color: 0xe6be72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x101626, roughness: 0.88 });
  const mansardMat = new THREE.MeshStandardMaterial({ color: 0x182034, roughness: 0.82 });
  for (let i = -7; i <= 7; i++) {
    if (Math.abs(i) <= 1) continue;
    const h = 2.4 + ((Math.abs(i) * 19) % 2.1);
    const bx = i * 2.85;
    const bz = -23.5 - (Math.abs(i) % 3) * 1.8;
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(2.6, h, 2.2), roofMat);
    bldg.position.set(bx, h * 0.5 - 3.9, bz);
    group.add(bldg);
    // Tapered Parisian Mansard roof crown!
    const mansard = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.85, 0.72, 4), mansardMat);
    mansard.rotation.y = Math.PI / 4;
    mansard.position.set(bx, h - 3.56, bz);
    group.add(mansard);
    for (let wy = 0.65; wy < h - 0.65; wy += 0.78) {
      if ((i + Math.round(wy * 10)) % 3 !== 0) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.2), winMat);
        w.position.set(bx - 0.48, wy - 3.7, bz + 1.12);
        group.add(w);
      }
      if ((i + Math.round(wy * 7)) % 2 === 0) {
        const w2 = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.2), winMat);
        w2.position.set(bx + 0.48, wy - 3.7, bz + 1.12);
        group.add(w2);
      }
    }
  }

  group.userData.beacon = beacon;
  return group;
}

export class MuseumScene {
  constructor(textures, camera) {
    this.textures = textures;
    this.camera = camera;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#080c17');
    this.scene.fog = new THREE.FogExp2('#080c17', 0.022);
    this.scene.environment = textures.envMap;

    // 1. Rich Parisian Museum Chiaroscuro Lighting
    this.hemi = new THREE.HemisphereLight(0x88a4d4, 0x26151c, 0.72);
    this.scene.add(this.hemi);

    // Warm Golden Altar Hero Spotlight pouring straight from the Skylight Oculus!
    this.altarKey = new THREE.DirectionalLight(0xffe1a4, 2.1);
    this.altarKey.position.set(3.5, 16, 4.5);
    this.altarKey.castShadow = true;
    this.altarKey.shadow.mapSize.set(1024, 1024);
    this.altarKey.shadow.camera.near = 1;
    this.altarKey.shadow.camera.far = 28;
    this.altarKey.shadow.camera.left = -9;
    this.altarKey.shadow.camera.right = 9;
    this.altarKey.shadow.camera.top = 9;
    this.altarKey.shadow.camera.bottom = -9;
    this.altarKey.shadow.bias = -0.0006;
    this.scene.add(this.altarKey);

    // Warm Champagne Rotunda Center Glow + Crown Point Light
    this.crownLight = new THREE.PointLight(0xffd788, 3.2, 16);
    this.crownLight.position.set(0, 3.2, 0);
    this.scene.add(this.crownLight);

    // Dynamic Alarm Ruby Light (only pulses during Act 4 Escape or Busted!)
    this.alarmLight = new THREE.PointLight(0xff1935, 0.0, 26);
    this.alarmLight.position.set(0, 9.5, 0);
    this.scene.add(this.alarmLight);

    // Subtle fill light attached to camera so First-Person White Gloves & Held Crown always gleam!
    this.fpLight = new THREE.PointLight(0xffe8bc, 1.35, 4.2);
    this.fpLight.position.set(0.2, 0.4, 0.4);
    camera.add(this.fpLight);
    this.scene.add(camera);

    // 2. GRAND BEAUX-ARTS CIRCULAR ROTUNDA ARCHITECTURE
    this.rotunda = new THREE.Group();
    this.scene.add(this.rotunda);
    this._buildBeauxArtsRotunda();

    // 3. CENTRAL MONUMENTAL CLOCKWORK VAULT ALTAR & IMPERIAL CROWN
    this._buildClockworkVaultAltar();

    // 4. FIRST-PERSON WHITE-GLOVED PHANTOM THIEF HANDS RIG (Parented to Camera!)
    this.fp = createFirstPersonGlovesRig(textures);
    camera.add(this.fp.rig);

    // 5. TRUE 3D EIFFEL TOWER MOONLIT PARIS BALCONY (positioned cleanly off to side for Victory!)
    this.balconyScene = createTrue3DEiffelBalcony(textures);
    this.balconyScene.position.set(0, 0, 60);
    this.balconyScene.visible = false;
    this.scene.add(this.balconyScene);

    // 6. Floating Museum Dust Motes inside the Skylight Moonbeam & Rotunda
    this._buildFloatingDustMotes();

    // 7. Dynamic Act Obstacles container + Sparkle Burst Pool
    this.obstaclesGroup = new THREE.Group();
    this.scene.add(this.obstaclesGroup);
    this.obstacles = [];
    this._buildParticlePool();

    // Runtime visual state
    this.actionState = 'idle'; // 'idle' | 'vault' | 'slide' | 'statue' | 'crack' | 'snatch' | 'busted' | 'victory' | 'caught'
    this.actionTimer = 0;
    this.actionDuration = 0.45;
    this.crownStolen = false;
    this.unlockedTumblers = 0;
    this.bellJarAnim = 0;
    this.roseAnim = 0;
    this.cageTimer = 0;
    this.shake = 0;
    this.swipeDir = 1;
  }

  _buildBeauxArtsRotunda() {
    const t = this.textures;
    const R = 11.4;
    const wallH = 12.6;

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xe0ba64,
      map: t.brass,
      metalness: 0.88,
      roughness: 0.24,
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      color: 0xe5dac6,
      map: t.carrara,
      roughness: 0.36,
      metalness: 0.06,
    });
    const darkIronMat = new THREE.MeshStandardMaterial({
      color: 0x1a1e2a,
      metalness: 0.78,
      roughness: 0.38,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      map: t.wall,
      roughness: 0.76,
      metalness: 0.08,
      side: THREE.BackSide,
    });
    wallMat.map.repeat.set(8, 1);

    // Mirror-Polished Nero Marquina & Art-Deco Sunburst Compass Floor
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(R + 0.6, 64),
      new THREE.MeshStandardMaterial({
        map: t.rotundaFloor.map,
        roughnessMap: t.rotundaFloor.roughnessMap,
        roughness: 0.22,
        metalness: 0.14,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.rotunda.add(floor);

    // Curved Parisian Damask & Walnut Rotunda Drum Wall (castShadow = false -> zero stray shadows!)
    const drumWall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, wallH, 36, 1, true), wallMat);
    drumWall.position.y = wallH * 0.5;
    this.rotunda.add(drumWall);

    // Second-Story Stone Mezzanine Gallery Cornice & Gilded Balcony Rail (`y = 6.8`)
    const mezzRing = new THREE.Mesh(new THREE.TorusGeometry(R - 0.55, 0.38, 10, 48), marbleMat);
    mezzRing.rotation.x = Math.PI / 2;
    mezzRing.position.y = 6.8;
    this.rotunda.add(mezzRing);

    const railRing = new THREE.Mesh(new THREE.TorusGeometry(R - 0.92, 0.055, 8, 48), brassMat);
    railRing.rotation.x = Math.PI / 2;
    railRing.position.y = 7.75;
    this.rotunda.add(railRing);

    const topCornice = new THREE.Mesh(new THREE.TorusGeometry(R - 0.25, 0.42, 10, 48), brassMat);
    topCornice.rotation.x = Math.PI / 2;
    topCornice.position.y = wallH;
    this.rotunda.add(topCornice);

    // 12 Sculpted Fluted Corinthian Marble Columns + Framed Oil Paintings + Warm Wall Sconces!
    const sconceMat = new THREE.MeshBasicMaterial({ color: 0xffe4a6 });
    const colCount = 12;
    for (let i = 0; i < colCount; i++) {
      const a = (i / colCount) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const colR = R - 0.85;

      // Fluted marble shaft + tiered base + gilded Corinthian capital
      const colGroup = new THREE.Group();
      colGroup.position.set(ca * colR, 0, sa * colR);
      colGroup.lookAt(0, 0, 0);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.65, 12), brassMat);
      base.position.y = 0.325;
      colGroup.add(base);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, wallH - 1.2, 14), marbleMat);
      shaft.position.y = wallH * 0.5;
      colGroup.add(shaft);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.34, 0.58, 12), brassMat);
      cap.position.y = wallH - 0.42;
      colGroup.add(cap);

      // Warm Art-Deco Wall Sconce on inner face of column
      const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 8), sconceMat);
      lamp.rotation.x = Math.PI;
      lamp.position.set(0, 4.4, 0.44);
      colGroup.add(lamp);
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: t.spark,
          color: 0xffd280,
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.position.set(0, 4.5, 0.52);
      halo.scale.set(1.8, 1.8, 1);
      colGroup.add(halo);

      this.rotunda.add(colGroup);

      // Framed Oil Masterpiece hanging on the curved wall between columns
      const aMid = a + Math.PI / colCount;
      const paintGroup = new THREE.Group();
      paintGroup.position.set(Math.cos(aMid) * (R - 0.18), 3.4, Math.sin(aMid) * (R - 0.18));
      paintGroup.lookAt(0, 3.4, 0);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.9, 0.14), brassMat);
      paintGroup.add(frame);
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(1.98, 2.5),
        new THREE.MeshStandardMaterial({
          map: t.paintings[i % t.paintings.length],
          roughness: 0.45,
        })
      );
      art.position.z = 0.08;
      paintGroup.add(art);
      this.rotunda.add(paintGroup);
    }

    // BREATHTAKING BEAUX-ARTS RIBBED GLASS SKYLIGHT DOME (`y = 12.6 .. 21.8` — ZERO Pitch-Black Void!)
    const domeGlass = new THREE.Mesh(
      new THREE.SphereGeometry(R + 0.1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.46),
      new THREE.MeshBasicMaterial({
        color: 0x162444,
        side: THREE.BackSide,
      })
    );
    domeGlass.position.y = wallH - 0.6;
    domeGlass.scale.set(1, 0.85, 1);
    this.rotunda.add(domeGlass);

    // 12 Curved Gilded Iron Dome Ribs converging cleanly at the Central Skylight Oculus Ring!
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const ribCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(ca * (R - 0.2), wallH, sa * (R - 0.2)),
        new THREE.Vector3(ca * (R * 0.72), wallH + 4.8, sa * (R * 0.72)),
        new THREE.Vector3(ca * (R * 0.36), wallH + 7.6, sa * (R * 0.36)),
        new THREE.Vector3(ca * 2.1, wallH + 8.4, sa * 2.1),
      ]);
      this.rotunda.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 18, 0.14, 8, false), i % 2 === 0 ? brassMat : darkIronMat));
    }

    // Concentric Skylight Dome Mullion Rings + Luminous Moonlit Oculus!
    [
      { r: 8.4, y: wallH + 4.6 },
      { r: 5.0, y: wallH + 7.2 },
      { r: 2.15, y: wallH + 8.4 },
    ].forEach((m) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(m.r, 0.12, 8, 36), brassMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = m.y;
      this.rotunda.add(ring);
    });

    // Moonlit Paris Sky Disk glowing straight through the Top Oculus!
    const oculusSky = new THREE.Mesh(
      new THREE.CircleGeometry(2.1, 28),
      new THREE.MeshBasicMaterial({ color: 0x7ea0d8, side: THREE.DoubleSide })
    );
    oculusSky.rotation.x = Math.PI / 2;
    oculusSky.position.y = wallH + 8.45;
    this.rotunda.add(oculusSky);

    // Monumental Volumetric Moonlight Shaft pouring 20m straight from the Oculus onto the Imperial Crown!
    this.moonbeamMat = createVolumetricConeMaterial(0xc8dcf8, 0.16);
    const moonbeam = new THREE.Mesh(new THREE.ConeGeometry(4.4, 21.5, 28, 1, true), this.moonbeamMat);
    moonbeam.position.y = 10.6;
    this.rotunda.add(moonbeam);

    // 4 Cascading Crystal & Gold Multi-Tier Chandeliers suspended around the Rotunda!
    this.chandeliers = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      const ch = buildCrystalChandelier(t);
      ch.position.set(Math.cos(a) * 6.4, wallH + 2.6, Math.sin(a) * 6.4);
      this.rotunda.add(ch);
      this.chandeliers.push(ch);
    }
  }

  _buildClockworkVaultAltar() {
    const t = this.textures;
    this.altarGroup = new THREE.Group();
    this.rotunda.add(this.altarGroup);

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xe6c16a,
      map: t.brass,
      metalness: 0.9,
      roughness: 0.22,
    });
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x121520,
      roughness: 0.22,
      metalness: 0.22,
    });
    const velvetMat = new THREE.MeshStandardMaterial({
      color: 0x7c0c1e,
      roughness: 0.86,
    });

    // Stepped Octagonal Obsidian & Brass Royal Dais
    const step1 = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.75, 0.24, 8), obsidianMat);
    step1.position.y = 0.12;
    step1.receiveShadow = true;
    this.altarGroup.add(step1);

    const step1Trim = new THREE.Mesh(new THREE.CylinderGeometry(2.58, 2.58, 0.04, 8), brassMat);
    step1Trim.position.y = 0.25;
    this.altarGroup.add(step1Trim);

    const step2 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.92, 0.28, 8), obsidianMat);
    step2.position.y = 0.38;
    step2.receiveShadow = true;
    this.altarGroup.add(step2);

    // Sculpted Central Vault Pedestal Column
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 1.35, 16), obsidianMat);
    col.position.y = 1.18;
    col.castShadow = true;
    this.altarGroup.add(col);

    // Engraved Roman-Numeral Clockwork Safe Dial cleanly mounted OUTSIDE gear teeth (z = 1.38 -> ZERO clipping!)
    const dialFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.54, 0.09, 32),
      [
        brassMat,
        new THREE.MeshStandardMaterial({ map: t.clockDial, roughness: 0.3, metalness: 0.35 }),
        brassMat,
      ]
    );
    dialFace.rotation.x = Math.PI / 2;
    dialFace.position.set(0, 1.24, 1.38);
    this.altarGroup.add(dialFace);
    this.safeDial = dialFace;

    // 3 INTERLOCKING BEVELED TOOTHED BRASS CLOCKWORK GEARS (Horizontally tiered + Front-facing meshing gears!)
    this.clockGears = [];
    this.lockBolts = [];
    const gearSpecs = [
      { y: 0.78, outR: 1.44, inR: 1.12, teeth: 24, dir: 1, vertical: false },
      { y: 1.24, outR: 0.72, inR: 0.44, teeth: 18, dir: -1, vertical: true, x: -0.78, z: 1.26 },
      { y: 1.24, outR: 0.72, inR: 0.44, teeth: 18, dir: 1, vertical: true, x: 0.78, z: 1.26 },
    ];
    gearSpecs.forEach((gs, idx) => {
      const geo = createToothedGearGeometry(gs.outR, gs.inR, gs.teeth, 0.08);
      const gear = new THREE.Mesh(geo, brassMat);
      if (gs.vertical) {
        gear.position.set(gs.x, gs.y, gs.z);
      } else {
        gear.rotation.x = Math.PI / 2;
        gear.position.y = gs.y;
      }
      gear.userData = { dir: gs.dir, locked: true, glow: 0 };
      this.altarGroup.add(gear);
      this.clockGears.push(gear);

      // Sliding Golden Locking Clasp Bar guarding the Crystal Dome (retracts outward when cracked!)
      const angle = (idx / 3) * Math.PI * 2 + Math.PI * 0.5;
      const boltPivot = new THREE.Group();
      boltPivot.position.y = 1.92;
      boltPivot.rotation.y = angle;
      const boltArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.14), brassMat);
      boltArm.position.set(0, 0.42, 0.72);
      boltArm.rotation.x = -0.18;
      boltPivot.add(boltArm);
      const boltJewel = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.09, 0),
        new THREE.MeshBasicMaterial({ color: 0xff2b45 })
      );
      boltJewel.position.set(0, 0.42, 0.80);
      boltPivot.add(boltJewel);
      boltPivot.userData = { arm: boltArm, jewel: boltJewel, open: 0 };
      this.altarGroup.add(boltPivot);
      this.lockBolts.push(boltPivot);
    });

    // Top Gold Rim + Royal Crimson Velvet Cushion
    const topPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.98, 0.16, 16), brassMat);
    topPlinth.position.y = 1.92;
    this.altarGroup.add(topPlinth);

    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.18, 22), velvetMat);
    cushion.position.y = 2.08;
    this.altarGroup.add(cushion);

    // THE IMPERIAL CROWN ON THE ALTAR!
    this.altarCrown = buildImperialCrown(t);
    this.altarCrown.position.y = 2.18;
    this.altarCrown.scale.setScalar(1.38);
    this.altarGroup.add(this.altarCrown);

    // Sculpted Crystal Bell Jar (Clearcoat Physical Glass + Golden Finial)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8ec,
      transparent: true,
      opacity: 0.26,
      roughness: 0.05,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
    this.bellJar = new THREE.Group();
    this.bellJar.position.y = 2.00;
    const jarCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.85, 28, 1, true), glassMat);
    jarCyl.position.y = 0.425;
    this.bellJar.add(jarCyl);
    const jarDome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), glassMat);
    jarDome.position.y = 0.85;
    this.bellJar.add(jarDome);
    const jarKnob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), brassMat);
    jarKnob.position.y = 1.56;
    this.bellJar.add(jarKnob);
    this.altarGroup.add(this.bellJar);

    // Sculpted Crimson Velvet Rose Calling Card (hidden until Crown Snatch!)
    this.altarRose = buildCallingCardRose();
    this.altarRose.position.set(0, 2.2, 0);
    this.altarRose.scale.setScalar(1.25);
    this.altarRose.visible = false;
    this.altarGroup.add(this.altarRose);

    // Hilarious "NEW EXHIBIT" Brass Gallery Plaque (hidden until Caught Ending!)
    const pc = document.createElement('canvas');
    pc.width = 512;
    pc.height = 192;
    const pctx = pc.getContext('2d');
    pctx.fillStyle = '#d8ae52';
    pctx.fillRect(0, 0, 512, 192);
    pctx.strokeStyle = '#3b2609';
    pctx.lineWidth = 10;
    pctx.strokeRect(14, 14, 484, 164);
    pctx.fillStyle = '#191005';
    pctx.font = 'bold 52px Georgia, serif';
    pctx.textAlign = 'center';
    pctx.fillText('NEW EXHIBIT', 256, 92);
    pctx.font = 'italic 30px Georgia, serif';
    pctx.fillText('"Le Renard" · Caught Live', 256, 144);
    const pTex = new THREE.CanvasTexture(pc);
    pTex.colorSpace = THREE.SRGBColorSpace;
    this.caughtPlaque = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.54, 0.06),
      new THREE.MeshStandardMaterial({ map: pTex, metalness: 0.45, roughness: 0.34 })
    );
    this.caughtPlaque.position.set(0, 1.32, 1.85);
    this.caughtPlaque.visible = false;
    this.altarGroup.add(this.caughtPlaque);

    // Fine Hairline Gold Timing Ring flush on Safe Dial Rim (zero hand clipping!)
    this.vaultBeatRing = new THREE.Mesh(
      new THREE.RingGeometry(0.545, 0.585, 36),
      new THREE.MeshBasicMaterial({
        color: 0xffe494,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.vaultBeatRing.position.set(0, 1.24, 1.435);
    this.altarGroup.add(this.vaultBeatRing);
  }

  _buildFloatingDustMotes() {
    const count = 110;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = Math.random() * 9.5;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3 + 0] = Math.cos(a) * r;
      pos[i * 3 + 1] = 0.6 + Math.random() * 17.5;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.spark,
      color: 0xffe3a2,
      size: 0.16,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.rotunda.add(this.dustPoints);
  }

  _buildParticlePool() {
    this.particles = [];
    const pGeo = new THREE.PlaneGeometry(0.14, 0.14);
    for (let i = 0; i < 88; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.textures.starGlint,
        color: 0xffe494,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const m = new THREE.Mesh(pGeo, mat);
      m.visible = false;
      this.scene.add(m);
      this.particles.push({ mesh: m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 1, spin: 0 });
    }
  }

  // Computes exact 3D camera path coordinate along the 4-Act Heist Movie!
  getPathTransform(beat, track) {
    const act2 = track.act2Beat;
    const act3 = track.act3Beat;
    const act4 = track.act4Beat;
    const total = track.totalBeats;

    const pos = new THREE.Vector3();
    const look = new THREE.Vector3();

    if (beat < act2) {
      // ACT 1: VERTICAL BEAUX-ARTS SKYLIGHT SILK-ROPE RAPPEL (y = 15.8 down to 2.15, graceful spiral toward Crown!)
      const p = THREE.MathUtils.clamp(beat / act2, 0, 1);
      const y = THREE.MathUtils.lerp(15.8, 2.15, p);
      const radius = THREE.MathUtils.lerp(2.4, 6.4, Math.pow(p, 1.35));
      const ang = Math.PI * 0.5 + p * (Math.PI * 0.35);
      pos.set(Math.cos(ang) * radius, y, Math.sin(ang) * radius);
      look.set(0, THREE.MathUtils.lerp(1.9, 1.85, p), 0);
    } else if (beat < act3) {
      // ACT 2: SWEEPING CIRCULAR GRAND ROTUNDA PROMENADE DASH (inward-canted panoramic vista of Altar + Columns + Lasers!)
      const p = THREE.MathUtils.clamp((beat - act2) / (act3 - act2), 0, 1);
      const ang = Math.PI * 0.85 + p * (Math.PI * 1.40);
      const r = THREE.MathUtils.lerp(6.4, 3.85, Math.max(0, (p - 0.78) / 0.22));
      pos.set(Math.cos(ang) * r, 1.95, Math.sin(ang) * r);
      const lookAng = ang + 0.44;
      const arcLook = new THREE.Vector3(Math.cos(lookAng) * 5.2, 1.72, Math.sin(lookAng) * 5.2);
      const altarLook = new THREE.Vector3(0, 1.88, 0);
      const blendAltar = THREE.MathUtils.smoothstep(p, 0.72, 1.0);
      look.lerpVectors(arcLook, altarLook, blendAltar);
    } else if (beat < act4) {
      // ACT 3: CLOSE-UP FACE-TO-FACE WITH THE CLOCKWORK VAULT SAFE & IMPERIAL CROWN (pulled cleanly back to r=3.75!)
      const p = THREE.MathUtils.clamp((beat - act3) / (act4 - act3), 0, 1);
      const ang = Math.PI * 2.25 + (Math.PI * 0.25) * Math.min(1, p * 2.4);
      const r = THREE.MathUtils.lerp(3.85, 3.72, Math.min(1, p * 2.2));
      pos.set(Math.cos(ang) * r, THREE.MathUtils.lerp(1.95, 2.02, p), Math.sin(ang) * r);
      look.set(0, THREE.MathUtils.lerp(1.88, 1.92, p), 0);
    } else {
      // ACT 4: CRIMSON ALARM CHANDELIER ESCAPE SPRINT (panoramic rotunda view keeping Altar & Lasers centered!)
      const p = THREE.MathUtils.clamp((beat - act4) / (total - act4), 0, 1);
      const ang = Math.PI * 2.50 + p * (Math.PI * 1.10);
      const r = THREE.MathUtils.lerp(3.7, 6.5, Math.min(1, p * 2.4));
      pos.set(Math.cos(ang) * r, 2.02, Math.sin(ang) * r);
      const lookAng = ang + 0.46;
      look.set(Math.cos(lookAng) * 5.3, 1.78, Math.sin(lookAng) * 5.3);
    }

    return { pos, look };
  }

  // Builds Act-specific 3D spatial obstacles placed RIGHT along the 4-Act camera path!
  buildTrackObstacles(track) {
    while (this.obstaclesGroup.children.length > 0) {
      this.obstaclesGroup.remove(this.obstaclesGroup.children[0]);
    }
    this.obstacles = [];

    // Reset Altar, Crown, Gears, Rose & Balconies
    this.crownStolen = false;
    this.unlockedTumblers = 0;
    this.bellJarAnim = 0;
    this.roseAnim = 0;
    this.cageTimer = 0;
    this.shake = 0;
    this.actionState = 'idle';
    this.actionTimer = 0;

    this.rotunda.visible = true;
    this.balconyScene.visible = false;
    this.altarCrown.visible = true;
    this.bellJar.visible = true;
    this.bellJar.position.set(0, 2.0, 0);
    this.bellJar.rotation.set(0, 0, 0);
    this.altarRose.visible = false;
    this.caughtPlaque.visible = false;
    this.fp.heldCrown.visible = false;
    this.fp.maskProp.visible = false;
    this.fp.fpCage.visible = false;
    this.fp.fpCage.position.y = 1.6;
    this.fp.rope.visible = true;

    this.clockGears.forEach((g) => {
      g.userData.locked = true;
      g.userData.glow = 0;
    });
    this.lockBolts.forEach((b) => {
      b.userData.open = 0;
      b.userData.arm.position.set(0, 0.42, 0.72);
      b.userData.arm.rotation.x = -0.18;
      b.userData.jewel.material.color.setHex(0xff2b45);
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xe3bd66,
      map: this.textures.brass,
      metalness: 0.9,
      roughness: 0.24,
    });
    const rubyMat = new THREE.MeshBasicMaterial({ color: 0xff223d });
    const rubyHaloMat = new THREE.MeshBasicMaterial({
      color: 0xff5068,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (let i = 0; i < track.events.length; i++) {
      const ev = track.events[i];
      const obs = new THREE.Group();
      obs.userData = {
        event: ev,
        resolved: false,
        outcome: null,
        beams: [],
        haloBeams: [],
        coneMat: null,
      };

      const tf = this.getPathTransform(ev.beat, track);

      if (ev.act === 1) {
        // ACT 1: HORIZONTAL ROTATING CIRCULAR LASER WEB RINGS AT EXACT RAPPEL ALTITUDE!
        obs.position.copy(tf.pos);
        obs.position.y -= 0.45;
        if (ev.type === 'vault' || ev.type === 'slide') {
          const ringR = 2.6;
          const brassRing = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.045, 8, 32), brassMat);
          brassRing.rotation.x = Math.PI / 2;
          obs.add(brassRing);

          const beamCount = ev.type === 'vault' ? 2 : 3;
          for (let b = 0; b < beamCount; b++) {
            const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, ringR * 2, 8), rubyMat);
            beam.rotation.z = Math.PI / 2;
            beam.rotation.y = (b / beamCount) * Math.PI + (ev.type === 'slide' ? 0.35 : 0);
            obs.add(beam);
            obs.userData.beams.push(beam);

            const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, ringR * 2, 8), rubyHaloMat);
            halo.rotation.z = Math.PI / 2;
            halo.rotation.y = beam.rotation.y;
            obs.add(halo);
            obs.userData.haloBeams.push(halo);
          }
          obs.userData.spinSpeed = ev.type === 'vault' ? 0.55 : -0.75;
        } else if (ev.type === 'freeze') {
          // Volumetric Golden Searchlight Cone slicing across the Rappel Shaft!
          const coneMat = createVolumetricConeMaterial(0xffe194, 0.36);
          const cone = new THREE.Mesh(new THREE.ConeGeometry(2.3, 8.5, 24, 1, true), coneMat);
          cone.rotation.z = Math.PI * 0.44;
          cone.position.set(2.4, 0.2, 0);
          obs.add(cone);
          obs.userData.coneMat = coneMat;
        }
      } else if (ev.act === 2 || ev.act === 4) {
        // ACT 2 & ACT 4: TANGENTIAL 3D LASER ARCHES & SPOTLIGHT CONES ALONG THE CURVED ROTUNDA!
        const nextTf = this.getPathTransform(ev.beat + 0.5, track);
        obs.position.set(tf.pos.x, 0, tf.pos.z);
        obs.lookAt(nextTf.pos.x, 0, nextTf.pos.z);

        if (ev.type === 'vault') {
          // Low Ornate Brass Bollards + Twin Ruby Tripwires (knee height!)
          [-1.55, 1.55].forEach((x) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 1.05, 12), brassMat);
            post.position.set(x, 0.525, 0);
            obs.add(post);
            const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), rubyMat);
            cap.position.set(x, 1.08, 0);
            obs.add(cap);
          });
          [0.45, 0.85].forEach((y) => {
            const core = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.08, 8), rubyMat);
            core.rotation.z = Math.PI / 2;
            core.position.y = y;
            obs.add(core);
            obs.userData.beams.push(core);

            const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 3.08, 8), rubyHaloMat);
            halo.rotation.z = Math.PI / 2;
            halo.position.y = y;
            obs.add(halo);
            obs.userData.haloBeams.push(halo);
          });
        } else if (ev.type === 'slide') {
          // Ornate Curved Art-Deco Filigree Arch + High Laser Curtain (slide cleanly under!)
          [-1.65, 1.65].forEach((x) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.10, 3.0, 10), brassMat);
            post.position.set(x, 1.5, 0);
            obs.add(post);
          });
          const archCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-1.65, 2.95, 0),
            new THREE.Vector3(-0.85, 3.45, 0),
            new THREE.Vector3(0, 3.6, 0),
            new THREE.Vector3(0.85, 3.45, 0),
            new THREE.Vector3(1.65, 2.95, 0),
          ]);
          obs.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 18, 0.045, 8, false), brassMat));

          [1.55, 1.98, 2.42, 2.85].forEach((y) => {
            const core = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 3.25, 8), rubyMat);
            core.rotation.z = Math.PI / 2;
            core.position.y = y;
            obs.add(core);
            obs.userData.beams.push(core);

            const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 3.25, 8), rubyHaloMat);
            halo.rotation.z = Math.PI / 2;
            halo.position.y = y;
            obs.add(halo);
            obs.userData.haloBeams.push(halo);
          });
        } else if (ev.type === 'freeze') {
          // Giant Sweeping Golden Theater Searchlight Cone descending from Mezzanine!
          const coneMat = createVolumetricConeMaterial(0xffe296, 0.38);
          const cone = new THREE.Mesh(new THREE.ConeGeometry(2.1, 7.6, 26, 1, true), coneMat);
          cone.position.set(0, 3.8, 0);
          obs.add(cone);

          const floorRing = new THREE.Mesh(
            new THREE.RingGeometry(1.35, 1.58, 32),
            new THREE.MeshBasicMaterial({ color: 0xffe494, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
          );
          floorRing.rotation.x = -Math.PI / 2;
          floorRing.position.y = 0.03;
          obs.add(floorRing);
          obs.userData.coneMat = coneMat;
        }
      } else {
        // ACT 3: Clockwork Safe Cracking & Crown Snatch interact directly with the Central Vault Altar!
        obs.position.set(0, 1.8, 0);
      }

      this.obstaclesGroup.add(obs);
      this.obstacles.push(obs);
    }
  }

  spawnBurst(x, y, z, colorHex = 0xffe294, count = 18, speed = 3.4) {
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (p.life <= 0) {
        p.life = 0.45 + Math.random() * 0.45;
        p.maxLife = p.life;
        p.mesh.position.set(x + (Math.random() - 0.5) * 0.4, y + (Math.random() - 0.5) * 0.4, z + (Math.random() - 0.5) * 0.4);
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.4 + Math.random() * 0.8);
        p.vx = Math.cos(a) * sp;
        p.vy = 0.8 + Math.random() * speed * 0.9;
        p.vz = Math.sin(a) * sp;
        p.spin = (Math.random() - 0.5) * 8;
        p.mesh.material.color.setHex(colorHex);
        p.mesh.material.opacity = 1;
        p.mesh.scale.setScalar(0.65 + Math.random() * 0.75);
        p.mesh.visible = true;
        spawned++;
      }
    }
  }

  triggerVault(perfect = true) {
    this.actionState = 'vault';
    this.actionTimer = 0;
    this.actionDuration = 0.46;
    const p = this.camera.position;
    this.spawnBurst(p.x, p.y - 0.3, p.z, perfect ? 0xffe69c : 0xfff3d4, perfect ? 14 : 8, 2.8);
  }

  triggerSlide(perfect = true, dir = 1) {
    this.actionState = 'slide';
    this.actionTimer = 0;
    this.actionDuration = 0.50;
    this.swipeDir = dir || 1;
    const p = this.camera.position;
    this.spawnBurst(p.x, p.y - 0.5, p.z, perfect ? 0xf5cc72 : 0xebd09a, perfect ? 14 : 8, 2.6);
  }

  triggerStatue(active) {
    if (active) {
      this.actionState = 'statue';
      this.actionTimer = 0;
    } else if (this.actionState === 'statue') {
      this.actionState = 'idle';
      this.actionTimer = 0;
    }
  }

  triggerVaultCrack(tumblerIdx = 0) {
    this.actionState = 'crack';
    this.actionTimer = 0;
    this.actionDuration = 0.36;
    this.unlockedTumblers = Math.max(this.unlockedTumblers, tumblerIdx + 1);
    this.shake = 0.14;

    if (this.clockGears[tumblerIdx]) {
      this.clockGears[tumblerIdx].userData.locked = false;
      this.clockGears[tumblerIdx].userData.glow = 1.0;
    }
    if (this.lockBolts[tumblerIdx]) {
      this.lockBolts[tumblerIdx].userData.open = 1.0;
      this.lockBolts[tumblerIdx].userData.jewel.material.color.setHex(0xffe494);
    }
    this.spawnBurst(0, 1.65, 1.05, 0xffe494, 22, 3.8);
  }

  triggerCrownSnatch() {
    this.actionState = 'snatch';
    this.actionTimer = 0;
    this.actionDuration = 0.65;
    this.crownStolen = true;
    this.altarCrown.visible = false;
    this.fp.heldCrown.visible = true;
    this.bellJarAnim = 0.001;
    this.altarRose.visible = true;
    this.roseAnim = 0.001;
    this.shake = 0.22;
    // Open all lock bolts cleanly
    this.lockBolts.forEach((b) => {
      b.userData.open = 1.0;
      b.userData.jewel.material.color.setHex(0xffe494);
    });
    this.spawnBurst(0, 2.35, 0, 0xffe488, 30, 4.4);
    this.spawnBurst(0, 2.25, 0, 0xd81838, 14, 3.4);
  }

  triggerBusted(dropCage = true) {
    this.actionState = 'busted';
    this.actionTimer = 0;
    this.actionDuration = 0.6;
    this.shake = 0.28;
    if (dropCage) {
      this.fp.fpCage.visible = true;
      this.fp.fpCage.position.y = 1.3;
      this.cageTimer = 0.85;
    }
  }

  markObstacleResolved(obs, outcome) {
    obs.userData.resolved = true;
    obs.userData.outcome = outcome;
    if (outcome !== 'miss') {
      obs.userData.beams.forEach((b) => {
        b.material = new THREE.MeshBasicMaterial({ color: 0xffdc80, transparent: true, opacity: 0.28 });
      });
      obs.userData.haloBeams.forEach((h) => {
        h.visible = false;
      });
    } else if (obs.userData.coneMat) {
      obs.userData.coneMat.uniforms.uColor.value.setHex(0xff2640);
    }
  }

  enterEnding(caught) {
    this.obstacles.forEach((o) => { o.visible = false; });
    this.fp.rope.visible = false;
    this.fp.maskProp.visible = false;

    if (caught) {
      // Hilarious First-Person "NEW EXHIBIT" Caught Inside the Golden Museum Cage!
      this.actionState = 'caught';
      this.rotunda.visible = true;
      this.balconyScene.visible = false;
      this.fp.heldCrown.visible = false;
      this.altarCrown.visible = true;
      this.bellJar.visible = true;
      this.bellJar.position.set(0, 2.0, 0);
      this.bellJar.rotation.set(0, 0, 0);
      this.caughtPlaque.visible = true;
      this.fp.fpCage.visible = true;
      this.fp.fpCage.position.y = 0.0;
    } else {
      // Breathtaking True 3D Eiffel Tower Moonlit Parisian Balcony Victory!
      this.actionState = 'victory';
      this.rotunda.visible = false;
      this.balconyScene.visible = true;
      this.fp.heldCrown.visible = true;
      this.fp.fpCage.visible = false;
      this.spawnBurst(0, 2.4, 57, 0xffe488, 22, 3.2);
    }
  }

  update(dt, time, beat, mode, track, alarmLevel) {
    this.shake = Math.max(0, this.shake - dt * 1.4);

    if (
      this.actionState === 'vault' ||
      this.actionState === 'slide' ||
      this.actionState === 'crack' ||
      this.actionState === 'snatch' ||
      this.actionState === 'busted'
    ) {
      this.actionTimer += dt;
      if (this.actionTimer >= this.actionDuration) {
        this.actionState = 'idle';
        this.actionTimer = 0;
      }
    }

    // Animate Volumetric Moonbeam, Dust Motes, Imperial Crown & Crystal Chandeliers
    this.moonbeamMat.uniforms.uTime.value = time;
    this.dustPoints.rotation.y = time * 0.045;
    if (this.altarCrown.visible) {
      this.altarCrown.rotation.y = time * 0.9;
      this.altarCrown.position.y = 2.18 + Math.sin(time * 2.6) * 0.04;
      if (this.altarCrown.userData.glint) {
        const gScale = 0.46 + 0.14 * Math.sin(time * 5.2);
        this.altarCrown.userData.glint.scale.set(gScale, gScale, 1);
      }
    }
    if (this.fp.heldCrown.visible && this.fp.heldCrown.userData.glint) {
      const gs = 0.44 + 0.14 * Math.sin(time * 6.0);
      this.fp.heldCrown.userData.glint.scale.set(gs, gs, 1);
    }
    if (this.balconyScene.visible && this.balconyScene.userData.beacon) {
      const bs = 2.4 + 0.7 * Math.sin(time * 3.8);
      this.balconyScene.userData.beacon.scale.set(bs, bs, 1);
    }

    // Animate 3 Interlocking Clockwork Gears & Retracting Lock Bolts
    const inAct3 = mode === 'playing' && beat >= track.act3Beat - 1 && beat < track.act4Beat;
    this.safeDial.rotation.y = time * (inAct3 ? 1.6 : 0.35);
    this.clockGears.forEach((gear, idx) => {
      const speed = gear.userData.locked ? (inAct3 ? 1.4 : 0.35) : 0.08;
      gear.rotation.z += dt * speed * gear.userData.dir;
      const bolt = this.lockBolts[idx];
      if (bolt) {
        const target = bolt.userData.open;
        bolt.userData.arm.position.z = THREE.MathUtils.lerp(bolt.userData.arm.position.z, 0.72 + target * 0.65, dt * 10);
        bolt.userData.arm.rotation.x = THREE.MathUtils.lerp(bolt.userData.arm.rotation.x, -0.18 + target * 0.95, dt * 10);
      }
    });

    // Pulse golden vault timing ring during Act 3!
    if (inAct3) {
      const beatFrac = beat - Math.floor(beat);
      const pulse = Math.pow(Math.max(0, 1 - beatFrac * 2.2), 2);
      this.vaultBeatRing.material.opacity = 0.38 + pulse * 0.58;
      this.vaultBeatRing.scale.setScalar(1.0 + pulse * 0.16);
    } else {
      this.vaultBeatRing.material.opacity = THREE.MathUtils.lerp(this.vaultBeatRing.material.opacity, 0, dt * 6);
    }

    // Animate Bell Jar launching off & Rose Calling Card fluttering gently onto velvet!
    if (this.bellJarAnim > 0) {
      this.bellJarAnim += dt;
      const b = this.bellJarAnim;
      this.bellJar.position.y = 2.0 + b * 5.6 - b * b * 4.2;
      this.bellJar.position.x = b * 2.5;
      this.bellJar.rotation.z = -b * 3.6;
      if (b > 1.3) this.bellJar.visible = false;
    }
    if (this.roseAnim > 0 && this.roseAnim < 1.2) {
      this.roseAnim += dt;
      const r = Math.min(1, this.roseAnim / 0.55);
      this.altarRose.position.y = 2.2 + (1 - r) * (1 - r) * 0.9;
      this.altarRose.rotation.y = (1 - r) * 3.2;
    }

    // Sway crystal chandeliers smoothly (wildly under crimson alarm!)
    for (let i = 0; i < this.chandeliers.length; i++) {
      const ch = this.chandeliers[i];
      const amp = alarmLevel > 0.08 ? 0.16 * alarmLevel : 0.016;
      ch.rotation.z = Math.sin(time * (alarmLevel > 0.08 ? 4.4 : 1.3) + i * 1.4) * amp;
    }

    // Spin Act 1 circular laser webs & animate volumetric spotlights
    for (let i = 0; i < this.obstacles.length; i++) {
      const obs = this.obstacles[i];
      if (obs.userData.spinSpeed && !obs.userData.resolved) {
        obs.rotation.y = time * obs.userData.spinSpeed;
      }
      if (obs.userData.coneMat) {
        obs.userData.coneMat.uniforms.uTime.value = time;
      }
    }

    // Dynamic Alarm Ruby Lighting
    if (alarmLevel > 0.02) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 9.2);
      this.alarmLight.intensity = alarmLevel * (3.2 + pulse * 4.2);
      this.scene.fog.color.setRGB(
        0.032 + alarmLevel * 0.095 * pulse,
        0.048 * (1 - alarmLevel * 0.45),
        0.092 * (1 - alarmLevel * 0.55)
      );
    } else {
      this.alarmLight.intensity = 0;
      this.scene.fog.color.setHex(0x080c17);
    }

    // First-Person Cage drop & retract on Busted during play
    if (this.cageTimer > 0 && mode === 'playing') {
      this.cageTimer -= dt;
      const targetY = this.cageTimer > 0.25 ? 0.0 : 1.5;
      this.fp.fpCage.position.y = THREE.MathUtils.lerp(this.fp.fpCage.position.y, targetY, Math.min(1, dt * 20));
      if (this.cageTimer <= 0) this.fp.fpCage.visible = false;
    }

    // Update First-Person Sculpted White-Gloved Hands Choreography!
    this._updateFirstPersonHands(dt, time, beat, mode, track);

    // Update Gold Star Sparkle Particles
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.life > 0) {
        p.life -= dt;
        if (p.life <= 0) {
          p.mesh.visible = false;
          continue;
        }
        p.vy -= 3.8 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.z += p.spin * dt;
        const frac = p.life / p.maxLife;
        p.mesh.material.opacity = frac;
        p.mesh.scale.setScalar(0.35 + frac * 0.7);
      }
    }
  }

  _updateFirstPersonHands(dt, time, beat, mode, track) {
    const { handL, handR, rope, maskProp } = this.fp;
    const lerp = (a, b, k) => a + (b - a) * Math.min(1, dt * k);
    const inAct1 = mode === 'ready' || (mode === 'playing' && beat < track.act2Beat);
    const inAct3 = mode === 'playing' && beat >= track.act3Beat && beat < track.act4Beat;
    const inVictory = mode === 'reveal' && this.actionState === 'victory';
    const inCaught = mode === 'reveal' && this.actionState === 'caught';

    rope.visible = inAct1;
    maskProp.visible = !inAct1 && this.actionState === 'statue';

    const sway = Math.sin(mode === 'playing' ? beat * Math.PI : time * 2.2);

    // Target positions & rotations tuned cleanly for 9:19.5 mobile portrait FOV (z = -0.74..-0.86)!
    let lx = -0.14, ly = -0.31, lz = -0.74, lrx = 0.14, lry = 0.22, lrz = -0.14;
    let rx = 0.14, ry = -0.31, rz = -0.74, rrx = 0.14, rry = -0.22, rrz = 0.14;

    if (inAct1) {
      // Left white-gloved hand visibly grips Braided Silk Rappel Rope inside portrait frame; Right poised cleanly on right!
      const gripBounce = mode === 'playing' ? Math.sin(beat * Math.PI * 2) * 0.015 : Math.sin(time * 2.0) * 0.008;
      lx = -0.115; ly = -0.20 + gripBounce; lz = -0.73; lrx = 0.42; lry = 0.52; lrz = -0.75;
      rx = 0.145; ry = -0.29 - gripBounce; rz = -0.74; rrx = 0.22; rry = -0.32; rrz = 0.20;
      if (this.actionState === 'statue') {
        lx = -0.11; ly = -0.17; rx = 0.12; ry = -0.24;
      } else if (this.actionState === 'vault') {
        lx = -0.12; ly = -0.13; rx = 0.15; ry = -0.19;
      } else if (this.actionState === 'slide') {
        lx = -0.12; rx = 0.09; ry = -0.24; rrz = 0.52 * this.swipeDir;
      }
    } else if (inVictory) {
      // Triumphant Parisian Balcony Poster Shot: Full White-Gloved Palm + 100% Uncropped Imperial Crown centered cleanly above Result Card!
      const bob = Math.sin(time * 2.2) * 0.010;
      lx = -0.045; ly = -0.105 + bob; lz = -0.84; lrx = 0.10; lry = 0.24; lrz = -0.05;
      rx = 0.24; ry = -0.44; rz = -0.74; rrx = 0.2; rry = -0.3; rrz = 0.1;
    } else if (inCaught) {
      // Sheepishly gripping two vertical brass bars of the Birdcage inside portrait frame!
      lx = -0.11; ly = -0.18; lz = -0.64; lrx = 0.58; lry = 0.18; lrz = -0.88;
      rx = 0.11; ry = -0.18; rz = -0.64; rrx = 0.58; rry = -0.18; rrz = 0.88;
    } else if (this.actionState === 'statue') {
      // Raise Gilded Venetian Masquerade Opera Mask clearly into portrait foreground!
      lx = -0.20; ly = -0.38; lz = -0.74;
      rx = 0.04; ry = -0.15; rz = -0.68; rrx = 0.04; rry = -0.14; rrz = 0.08;
    } else if (this.actionState === 'crack' || inAct3) {
      // Relaxed tailored gloved hand snapping brass lock tumblers cleanly clear of the Roman dial!
      const snap = this.actionState === 'crack' ? Math.sin((this.actionTimer / this.actionDuration) * Math.PI) : 0;
      lx = -0.16; ly = -0.33; lz = -0.76;
      rx = 0.11 - snap * 0.05; ry = -0.24 + snap * 0.08; rz = -0.74 - snap * 0.10;
      rrx = 0.28 + snap * 0.26; rry = -0.24; rrz = 0.10 - snap * 0.32;
    } else if (this.actionState === 'snatch') {
      const p = Math.sin((this.actionTimer / this.actionDuration) * Math.PI);
      lx = -0.08; ly = -0.17 + p * 0.07; lz = -0.80;
      rx = 0.10 - p * 0.16; ry = -0.18 + p * 0.12; rz = -0.78;
    } else if (this.actionState === 'vault') {
      const p = Math.sin((this.actionTimer / this.actionDuration) * Math.PI);
      lx = this.crownStolen ? -0.075 : -0.15;
      ly = (this.crownStolen ? -0.20 : -0.28) + p * 0.08;
      lz = this.crownStolen ? -0.82 : -0.74;
      rx = 0.15; ry = -0.28 + p * 0.08;
    } else if (this.actionState === 'slide') {
      const p = Math.sin((this.actionTimer / this.actionDuration) * Math.PI);
      lx = this.crownStolen ? -0.08 : -0.16;
      ly = (this.crownStolen ? -0.23 : -0.34) - p * 0.05;
      lz = this.crownStolen ? -0.82 : -0.74;
      rx = 0.15; ry = -0.23 + p * 0.05; rrz = 0.40;
    } else {
      // Rhythmic Jazz Stride (Uncropped Sparkling Crown proudly carried in Left White-Gloved Palm during Act 4!)
      if (this.crownStolen) {
        lx = -0.078; ly = -0.21 + Math.abs(sway) * 0.015; lz = -0.82; lrx = 0.08; lry = 0.25; lrz = -0.06;
      } else {
        lx = -0.15; ly = -0.32 + sway * 0.022; lz = -0.74;
      }
      rx = 0.15; ry = -0.32 - sway * 0.022; rz = -0.74;
    }

    handL.position.set(lerp(handL.position.x, lx, 14), lerp(handL.position.y, ly, 14), lerp(handL.position.z, lz, 14));
    handL.rotation.set(lerp(handL.rotation.x, lrx, 14), lerp(handL.rotation.y, lry, 14), lerp(handL.rotation.z, lrz, 14));
    handR.position.set(lerp(handR.position.x, rx, 14), lerp(handR.position.y, ry, 14), lerp(handR.position.z, rz, 14));
    handR.rotation.set(lerp(handR.rotation.x, rrx, 14), lerp(handR.rotation.y, rry, 14), lerp(handR.rotation.z, rrz, 14));
  }
}
