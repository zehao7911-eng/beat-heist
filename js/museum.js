import * as THREE from '../vendor/three.module.min.js';

export const UNITS_PER_BEAT = 3.25;

// Custom GLSL Volumetric Warm Theater Spotlight Cone (Zero Cyberpunk!)
function createVolumetricConeMaterial(colorHex = 0xffdfa0, opacity = 0.28) {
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
        float edge = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.45);
        float vertical = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
        float dust = 0.88 + 0.12 * sin(vUv.y * 22.0 - uTime * 2.4 + vUv.x * 12.0);
        float a = edge * vertical * uOpacity * dust;
        gl_FragColor = vec4(uColor, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

// Sculpted Imperial Baroque Crown ("Étoile de Minuit")
function buildImperialCrown(brassTex) {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4cf72,
    map: brassTex,
    metalness: 0.92,
    roughness: 0.18,
    emissive: 0x3b2606,
    emissiveIntensity: 0.38,
  });
  const velvetMat = new THREE.MeshStandardMaterial({
    color: 0x8d0f23,
    roughness: 0.85,
    metalness: 0.05,
  });
  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9102e,
    emissive: 0x7a0818,
    emissiveIntensity: 0.72,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
  });
  const pearlMat = new THREE.MeshStandardMaterial({
    color: 0xfaf2e1,
    roughness: 0.2,
    metalness: 0.15,
    emissive: 0x2b2416,
    emissiveIntensity: 0.22,
  });

  const bandPts = [
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.26, 0.03),
    new THREE.Vector2(0.255, 0.11),
    new THREE.Vector2(0.285, 0.16),
    new THREE.Vector2(0.25, 0.175),
    new THREE.Vector2(0.22, 0.12),
    new THREE.Vector2(0.22, 0.0),
  ];
  const band = new THREE.Mesh(new THREE.LatheGeometry(bandPts, 28), goldMat);
  group.add(band);

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), velvetMat);
  cap.position.y = 0.11;
  cap.scale.set(1, 0.88, 1);
  group.add(cap);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.26, 0.15, sa * 0.26),
      new THREE.Vector3(ca * 0.30, 0.29, sa * 0.30),
      new THREE.Vector3(ca * 0.16, 0.40, sa * 0.16),
      new THREE.Vector3(ca * 0.03, 0.38, sa * 0.03),
    ]);
    const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.017, 7, false), goldMat);
    group.add(arch);

    const jewel = new THREE.Mesh(
      i % 2 === 0 ? new THREE.OctahedronGeometry(0.036, 0) : new THREE.SphereGeometry(0.025, 10, 10),
      i % 2 === 0 ? rubyMat : pearlMat
    );
    jewel.position.set(ca * 0.27, 0.085, sa * 0.27);
    group.add(jewel);
  }

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 14), goldMat);
  orb.position.y = 0.41;
  group.add(orb);

  const topRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), rubyMat);
  topRuby.position.y = 0.52;
  topRuby.scale.set(0.85, 1.25, 0.85);
  group.add(topRuby);

  return group;
}

// Sculpted Crimson Rose Calling Card left behind after stealing the crown!
function buildCallingCardRose() {
  const group = new THREE.Group();
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 0.02, 0.06),
    new THREE.Vector3(-0.04, 0.05, 0.0),
    new THREE.Vector3(0.16, 0.11, -0.04),
  ]);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x1f6b32, roughness: 0.65 });
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 10, 0.014, 6, false), stemMat);
  group.add(stem);

  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xd91636,
    emissive: 0x4f0612,
    emissiveIntensity: 0.38,
    roughness: 0.48,
  });
  const bud = new THREE.Group();
  bud.position.set(0.17, 0.13, -0.04);
  bud.rotation.z = -0.35;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), petalMat);
    p.scale.set(1.0, 0.82, 0.48);
    p.position.set(Math.cos(a) * 0.036, 0.01, Math.sin(a) * 0.036);
    p.rotation.y = -a;
    bud.add(p);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), petalMat);
  bud.add(core);
  group.add(bud);

  const card = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.01, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xfbf4e4, roughness: 0.55 })
  );
  card.position.set(-0.04, 0.012, 0.02);
  card.rotation.y = 0.25;
  group.add(card);

  return group;
}

// Smooth 14-segment Flowing Crimson Silk Scarf Ribbon (Zero Blocky Cubes!)
function createFlowingScarfRibbon(material) {
  const segs = 13;
  const vertCount = (segs + 1) * 2;
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    uvs[i * 4 + 0] = 0;
    uvs[i * 4 + 1] = t;
    uvs[i * 4 + 2] = 1;
    uvs[i * 4 + 3] = t;
    if (i < segs) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;

  const updateRibbon = (time, speedFactor, frozen, lift = 0) => {
    const pos = geo.attributes.position.array;
    const totalLen = 0.68;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const halfW = (0.068 - t * 0.022) * (1.0 + Math.sin(t * Math.PI) * 0.18);
      // Drapes gracefully down the back from collar and billows smoothly toward +Z
      const flutter = frozen ? 0.0 : Math.sin(time * (4.2 + speedFactor * 5.8) - t * 4.4);
      const swayX = 0.06 + t * 0.09 + flutter * 0.085 * t * t;
      const backZ = 0.12 + t * (0.14 + speedFactor * 0.28 + lift * 0.18);
      const dropY = 0.54 - t * (totalLen * (1.0 - speedFactor * 0.34 - lift * 0.25)) + flutter * 0.045 * t;
      const twist = (frozen ? 0.2 : flutter * 0.35) * t;
      const dx = Math.cos(twist) * halfW;
      const dz = Math.sin(twist) * halfW;

      const idx = i * 6;
      pos[idx + 0] = swayX - dx;
      pos[idx + 1] = dropY;
      pos[idx + 2] = backZ - dz;

      pos[idx + 3] = swayX + dx;
      pos[idx + 4] = dropY;
      pos[idx + 5] = backZ + dz;
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  };

  updateRibbon(0, 0.2, false, 0);
  return { mesh, updateRibbon };
}

// Sculpted Gentleman Phantom Thief ("Le Renard") — Seamless Pixar-grade Articulated Figurine!
function createGentlemanThief(textures) {
  const root = new THREE.Group();

  const statueMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe4,
    map: textures.statueMarble,
    roughness: 0.46,
    metalness: 0.05,
    emissive: 0x2a2315,
    emissiveIntensity: 0.18,
  });
  const statueGoldMat = new THREE.MeshStandardMaterial({
    color: 0xe6c882,
    map: textures.brass,
    roughness: 0.34,
    metalness: 0.68,
    side: THREE.DoubleSide,
  });

  const normalEntries = [];
  const registerMesh = (mesh, useGoldStatue = false) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    normalEntries.push({
      mesh,
      normalMat: mesh.material,
      statueMat: useGoldStatue ? statueGoldMat : statueMat,
    });
    return mesh;
  };

  // Tailored Materials
  const tuxedoMat = new THREE.MeshStandardMaterial({
    color: 0x161b28,
    roughness: 0.52,
    metalness: 0.14,
  });
  const lapelMat = new THREE.MeshStandardMaterial({
    color: 0x242c40,
    roughness: 0.26,
    metalness: 0.28,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xf7f0e3,
    roughness: 0.46,
  });
  const crimsonSilkMat = new THREE.MeshStandardMaterial({
    color: 0xc01530,
    emissive: 0x3b050d,
    emissiveIntensity: 0.24,
    roughness: 0.38,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const maskMat = new THREE.MeshStandardMaterial({
    color: 0xfbf6ec,
    roughness: 0.18,
    metalness: 0.1,
    emissive: 0x262017,
    emissiveIntensity: 0.22,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe5c16a,
    map: textures.brass,
    roughness: 0.24,
    metalness: 0.88,
  });
  const patentShoeMat = new THREE.MeshStandardMaterial({
    color: 0x0f121b,
    roughness: 0.12,
    metalness: 0.42,
  });

  // Mini Statue Marble Pedestal (pops beneath feet during HOLD statue freeze!)
  const miniPlinth = new THREE.Group();
  const plPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.54, 0.07),
    new THREE.Vector2(0.45, 0.10),
    new THREE.Vector2(0.43, 0.22),
    new THREE.Vector2(0.50, 0.25),
    new THREE.Vector2(0.50, 0.28),
    new THREE.Vector2(0.0, 0.28),
  ];
  const plMesh = new THREE.Mesh(new THREE.LatheGeometry(plPts, 24), statueMat);
  plMesh.receiveShadow = true;
  plMesh.castShadow = true;
  miniPlinth.add(plMesh);
  const plGoldRing = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.015, 8, 28), statueGoldMat);
  plGoldRing.rotation.x = Math.PI / 2;
  plGoldRing.position.y = 0.26;
  miniPlinth.add(plGoldRing);
  miniPlinth.scale.set(0.001, 0.001, 0.001);
  miniPlinth.visible = false;
  root.add(miniPlinth);

  // Body Rig
  const rig = new THREE.Group();
  root.add(rig);

  const pelvis = new THREE.Group();
  pelvis.position.y = 0.82;
  rig.add(pelvis);

  // Sculpted Tailored Waist & Broad Shouldered Tuxedo Torso
  const torsoGroup = new THREE.Group();
  pelvis.add(torsoGroup);

  const torsoPts = [
    new THREE.Vector2(0.0, -0.07),
    new THREE.Vector2(0.18, -0.02),
    new THREE.Vector2(0.16, 0.12),
    new THREE.Vector2(0.225, 0.36),
    new THREE.Vector2(0.255, 0.50),
    new THREE.Vector2(0.19, 0.57),
    new THREE.Vector2(0.105, 0.61),
    new THREE.Vector2(0.0, 0.62),
  ];
  const torsoMesh = registerMesh(new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 22), tuxedoMat));
  torsoMesh.scale.set(1.06, 1.0, 0.74);
  torsoGroup.add(torsoMesh);

  // Tailored Satin Collar & Seamless Neck Cylinder (zero neck gap!)
  const neckMesh = registerMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.105, 0.15, 14), lapelMat));
  neckMesh.position.set(0, 0.60, 0);
  torsoGroup.add(neckMesh);

  // Broad Sculpted Tuxedo Shoulder Yoke (blends seamlessly into arm shoulder balls!)
  const yoke = registerMesh(new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), tuxedoMat));
  yoke.scale.set(2.35, 0.78, 1.15);
  yoke.position.set(0, 0.495, 0);
  torsoGroup.add(yoke);

  // Crisp White Dress-Shirt V-Front & Gold Waistcoat Buttons
  const shirtShape = new THREE.Shape();
  shirtShape.moveTo(0, 0.18);
  shirtShape.lineTo(0.105, 0.53);
  shirtShape.lineTo(-0.105, 0.53);
  shirtShape.closePath();
  const shirtGeo = new THREE.ExtrudeGeometry(shirtShape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 });
  const shirtFront = registerMesh(new THREE.Mesh(shirtGeo, shirtMat));
  shirtFront.position.set(0, 0.01, -0.174);
  torsoGroup.add(shirtFront);

  // Sculpted Crimson Bowtie
  const bowShape = new THREE.Shape();
  bowShape.moveTo(0, 0);
  bowShape.lineTo(-0.085, 0.045);
  bowShape.lineTo(-0.085, -0.045);
  bowShape.lineTo(0, 0);
  bowShape.lineTo(0.085, 0.045);
  bowShape.lineTo(0.085, -0.045);
  bowShape.closePath();
  const bowMesh = registerMesh(
    new THREE.Mesh(new THREE.ExtrudeGeometry(bowShape, { depth: 0.024, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006 }), crimsonSilkMat),
    true
  );
  bowMesh.position.set(0, 0.54, -0.18);
  torsoGroup.add(bowMesh);

  // Twin Swallowtail Coattails with Gold Waist Button Accents on Back!
  const coattails = new THREE.Group();
  coattails.position.set(0, 0.07, 0.125);
  torsoGroup.add(coattails);

  const tailShape = new THREE.Shape();
  tailShape.moveTo(0.014, 0);
  tailShape.lineTo(0.15, -0.02);
  tailShape.quadraticCurveTo(0.17, -0.32, 0.09, -0.52);
  tailShape.quadraticCurveTo(0.02, -0.44, 0.014, 0);
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.024, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006 });

  const tailR = registerMesh(new THREE.Mesh(tailGeo, tuxedoMat));
  coattails.add(tailR);

  const tailL = registerMesh(new THREE.Mesh(tailGeo, tuxedoMat));
  tailL.scale.x = -1;
  coattails.add(tailL);

  // Twin brass tailcoat waist buttons (classy back detail!)
  [-0.075, 0.075].forEach((bx) => {
    const btn = registerMesh(new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), goldTrimMat), true);
    btn.position.set(bx, 0.09, 0.145);
    torsoGroup.add(btn);
  });

  // Smooth Crimson Silk Scarf Collar + Continuous Billowing Silk Ribbon!
  const scarfCollar = registerMesh(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.036, 12, 22), crimsonSilkMat), true);
  scarfCollar.rotation.x = Math.PI / 2;
  scarfCollar.position.set(0, 0.565, 0.0);
  torsoGroup.add(scarfCollar);

  const scarfRibbon = createFlowingScarfRibbon(crimsonSilkMat);
  registerMesh(scarfRibbon.mesh, true);
  torsoGroup.add(scarfRibbon.mesh);

  // Sculpted Noir Head, Masquerade Mask & Snug Silk Top Hat (Zero Floating Hat Gap!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.60, 0);
  torsoGroup.add(headGroup);

  const headPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.08, 0.02),
    new THREE.Vector2(0.138, 0.11),
    new THREE.Vector2(0.148, 0.22),
    new THREE.Vector2(0.125, 0.30),
    new THREE.Vector2(0.0, 0.32),
  ];
  const headMesh = registerMesh(new THREE.Mesh(new THREE.LatheGeometry(headPts, 20), lapelMat));
  headMesh.scale.set(0.95, 1.0, 1.04);
  headGroup.add(headMesh);

  // Ivory Venetian Masquerade Half-Mask
  const maskShape = new THREE.Shape();
  maskShape.moveTo(0, 0.045);
  maskShape.quadraticCurveTo(0.08, 0.075, 0.155, 0.045);
  maskShape.quadraticCurveTo(0.145, -0.025, 0.07, -0.042);
  maskShape.lineTo(0, -0.015);
  maskShape.lineTo(-0.07, -0.042);
  maskShape.quadraticCurveTo(-0.145, -0.025, -0.155, 0.045);
  maskShape.quadraticCurveTo(-0.08, 0.075, 0, 0.045);
  const maskMesh = registerMesh(
    new THREE.Mesh(new THREE.ExtrudeGeometry(maskShape, { depth: 0.032, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 }), maskMat)
  );
  maskMesh.position.set(0, 0.175, -0.148);
  headGroup.add(maskMesh);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.014, 0.01), eyeMat);
  eyeL.position.set(-0.056, 0.185, -0.158);
  eyeL.rotation.z = -0.12;
  headGroup.add(eyeL);
  const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.014, 0.01), eyeMat);
  eyeR.position.set(0.056, 0.185, -0.158);
  eyeR.rotation.z = 0.12;
  headGroup.add(eyeR);

  // Snug Parisian Silk Top Hat seated firmly on brow (y = 0.228 -> ZERO floating gap!)
  const hatBaseY = 0.228;
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, hatBaseY, 0.006);
  hatGroup.rotation.z = -0.08;
  hatGroup.rotation.x = -0.04;
  headGroup.add(hatGroup);

  const hatPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.255, 0.014),
    new THREE.Vector2(0.282, 0.036),
    new THREE.Vector2(0.178, 0.032),
    new THREE.Vector2(0.168, 0.115),
    new THREE.Vector2(0.198, 0.33),
    new THREE.Vector2(0.188, 0.35),
    new THREE.Vector2(0.0, 0.355),
  ];
  const hatMesh = registerMesh(new THREE.Mesh(new THREE.LatheGeometry(hatPts, 26), tuxedoMat));
  hatGroup.add(hatMesh);

  const ribbon = registerMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.172, 0.056, 26), crimsonSilkMat), true);
  ribbon.position.y = 0.068;
  hatGroup.add(ribbon);

  const buckle = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.042, 0.02), goldTrimMat), true);
  buckle.position.set(0.06, 0.068, -0.175);
  hatGroup.add(buckle);

  // Seamless Articulated Arms with Rounded Shoulder & Elbow Joint Spheres!
  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.225, 0.495, 0);
    torsoGroup.add(shoulder);

    const shoulderBall = registerMesh(new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), tuxedoMat));
    shoulder.add(shoulderBall);

    const upper = registerMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.29, 14), tuxedoMat));
    upper.position.y = -0.145;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.29;
    shoulder.add(elbow);

    const elbowBall = registerMesh(new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), tuxedoMat));
    elbow.add(elbowBall);

    const fore = registerMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.26, 14), tuxedoMat));
    fore.position.y = -0.13;
    elbow.add(fore);

    const cuff = registerMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.04, 12), shirtMat));
    cuff.position.y = -0.26;
    elbow.add(cuff);

    const glove = registerMesh(new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), shirtMat));
    glove.scale.set(0.85, 1.15, 0.95);
    glove.position.y = -0.31;
    elbow.add(glove);

    return { shoulder, elbow, glove };
  };
  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Stolen Imperial Crown held RIGHT-SIDE UP in Raised Right Hand!
  const heldCrown = buildImperialCrown(textures.brass);
  heldCrown.scale.setScalar(0.76);
  // Arm points along -Y locally; when raised overhead (rotX ~ 2.45..2.75), -Y points UP,
  // so rotating crown by PI around X makes the crown sit upright with its ruby star toward the sky!
  heldCrown.rotation.x = Math.PI;
  heldCrown.position.set(-0.02, -0.38, -0.02);
  heldCrown.visible = false;
  armR.elbow.add(heldCrown);

  // Seamless Articulated Legs with Rounded Hip & Knee Joint Spheres!
  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, -0.02, 0);
    pelvis.add(hip);

    const hipBall = registerMesh(new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), tuxedoMat));
    hip.add(hipBall);

    const thigh = registerMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.40, 14), tuxedoMat));
    thigh.position.y = -0.20;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.40;
    hip.add(knee);

    const kneeBall = registerMesh(new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), tuxedoMat));
    knee.add(kneeBall);

    const shin = registerMesh(new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.36, 14), tuxedoMat));
    shin.position.y = -0.18;
    knee.add(shin);

    const shoe = registerMesh(new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.076, 0.22), patentShoeMat));
    shoe.position.set(0, -0.38, -0.05);
    knee.add(shoe);

    return { hip, knee };
  };
  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  let isStatue = false;
  const setStatueMode = (active) => {
    if (isStatue === active) return;
    isStatue = active;
    for (let i = 0; i < normalEntries.length; i++) {
      const e = normalEntries[i];
      e.mesh.material = active ? e.statueMat : e.normalMat;
    }
    eyeMat.color.setHex(active ? 0xd9d2c4 : 0xffe4a0);
    miniPlinth.visible = active;
  };

  return {
    root,
    rig,
    pelvis,
    torsoGroup,
    headGroup,
    hatGroup,
    hatBaseY,
    coattails,
    scarfRibbon,
    armL,
    armR,
    legL,
    legR,
    heldCrown,
    miniPlinth,
    setStatueMode,
  };
}

// Ornate Brass & Wrought-Iron Security Birdcage (drops on Spotlight Busted or Caught Ending!)
function createSecurityCage(brassTex) {
  const cage = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xdab45e,
    map: brassTex,
    metalness: 0.88,
    roughness: 0.25,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x222630,
    metalness: 0.78,
    roughness: 0.36,
  });

  const radius = 0.92;
  const height = 2.38;

  [0.06, 1.14, height].forEach((y, idx) => {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(radius, idx === 1 ? 0.025 : 0.042, 10, 32), brassMat);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = y;
    cage.add(hoop);
  });

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, height, 6), ironMat);
    bar.position.set(ca * radius, height * 0.5, sa * radius);
    bar.castShadow = true;
    cage.add(bar);

    if (i % 2 === 0) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(ca * radius, height, sa * radius),
        new THREE.Vector3(ca * radius * 0.65, height + 0.45, sa * radius * 0.65),
        new THREE.Vector3(0, height + 0.62, 0),
      ]);
      const domeBar = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.018, 6, false), brassMat);
      cage.add(domeBar);
    }
  }

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 8, 20), brassMat);
  ring.position.y = height + 0.74;
  cage.add(ring);

  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 5.5, 6), brassMat);
  chain.position.y = height + 3.55;
  cage.add(chain);

  // Hilarious Brass Museum Exhibit Plaque ("NEW EXHIBIT")
  const plaqueCanvas = document.createElement('canvas');
  plaqueCanvas.width = 512;
  plaqueCanvas.height = 192;
  const pctx = plaqueCanvas.getContext('2d');
  pctx.fillStyle = '#d3a74c';
  pctx.fillRect(0, 0, 512, 192);
  pctx.strokeStyle = '#3d280b';
  pctx.lineWidth = 10;
  pctx.strokeRect(14, 14, 484, 164);
  pctx.fillStyle = '#1b1206';
  pctx.font = 'bold 54px Georgia, serif';
  pctx.textAlign = 'center';
  pctx.fillText('NEW EXHIBIT', 256, 94);
  pctx.font = 'italic 30px Georgia, serif';
  pctx.fillText('"Le Renard" · Caught Live', 256, 144);
  const plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
  plaqueTex.colorSpace = THREE.SRGBColorSpace;

  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.40, 0.04),
    new THREE.MeshStandardMaterial({ map: plaqueTex, metalness: 0.45, roughness: 0.32 })
  );
  plaque.position.set(0, 0.46, radius + 0.06);
  plaque.visible = false;
  cage.add(plaque);
  cage.userData.plaque = plaque;

  return cage;
}

// Modular Parisian Gallery Bay
function createGalleryBay(textures, bayIndex) {
  const bay = new THREE.Group();
  const hallHalfW = 3.45;
  const bayLen = UNITS_PER_BEAT * 2;
  const wallH = 6.2;

  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.wall.map,
    bumpMap: textures.wall.bumpMap,
    bumpScale: 0.04,
    roughness: 0.72,
    metalness: 0.08,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xdab662,
    map: textures.brass,
    metalness: 0.86,
    roughness: 0.28,
  });
  const marbleColumnMat = new THREE.MeshStandardMaterial({
    color: 0xe6dcc8,
    map: textures.statueMarble,
    roughness: 0.35,
    metalness: 0.06,
  });
  const velvetRopeMat = new THREE.MeshStandardMaterial({
    color: 0x8f1125,
    roughness: 0.78,
  });
  const sconceGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe2a2 });

  [-1, 1].forEach((side) => {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(bayLen, wallH), wallMat);
    wall.position.set(side * hallHalfW, wallH * 0.5, 0);
    wall.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    wall.receiveShadow = true;
    bay.add(wall);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, wallH, 12), marbleColumnMat);
    col.position.set(side * (hallHalfW - 0.12), wallH * 0.5, -bayLen * 0.48);
    bay.add(col);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.62), brassMat);
    cap.position.set(side * (hallHalfW - 0.14), wallH - 0.25, -bayLen * 0.48);
    bay.add(cap);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.62), brassMat);
    plinth.position.set(side * (hallHalfW - 0.14), 0.24, -bayLen * 0.48);
    bay.add(plinth);

    const artIdx = (bayIndex * 2 + (side === 1 ? 1 : 0)) % textures.paintings.length;
    const frameGroup = new THREE.Group();
    frameGroup.position.set(side * (hallHalfW - 0.08), 3.15, 0);
    frameGroup.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;

    const frameBack = new THREE.Mesh(new THREE.BoxGeometry(1.88, 2.32, 0.1), brassMat);
    frameGroup.add(frameBack);

    const canvasMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.56, 1.98),
      new THREE.MeshStandardMaterial({
        map: textures.paintings[artIdx],
        roughness: 0.45,
        metalness: 0.06,
      })
    );
    canvasMesh.position.z = 0.056;
    frameGroup.add(canvasMesh);

    const picLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 8), brassMat);
    picLamp.rotation.z = Math.PI / 2;
    picLamp.position.set(0, 1.28, 0.22);
    frameGroup.add(picLamp);
    const picBulb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.04), sconceGlowMat);
    picBulb.position.set(0, 1.24, 0.22);
    frameGroup.add(picBulb);

    bay.add(frameGroup);

    const sconce = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 8), sconceGlowMat);
    sconce.rotation.x = Math.PI;
    sconce.position.set(side * (hallHalfW - 0.34), 3.65, -bayLen * 0.48);
    bay.add(sconce);

    const stanchionX = side * 1.72;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.92, 10), brassMat);
    post.position.set(stanchionX, 0.46, -bayLen * 0.5);
    bay.add(post);
    const postBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 14), brassMat);
    postBase.position.set(stanchionX, 0.03, -bayLen * 0.5);
    bay.add(postBase);
    const postTop = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), brassMat);
    postTop.position.set(stanchionX, 0.94, -bayLen * 0.5);
    bay.add(postTop);

    const ropeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(stanchionX, 0.84, -bayLen * 0.5),
      new THREE.Vector3(stanchionX, 0.58, 0),
      new THREE.Vector3(stanchionX, 0.84, bayLen * 0.5),
    ]);
    const rope = new THREE.Mesh(new THREE.TubeGeometry(ropeCurve, 12, 0.028, 7, false), velvetRopeMat);
    bay.add(rope);
  });

  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-hallHalfW, wallH - 0.3, -bayLen * 0.48),
    new THREE.Vector3(-hallHalfW * 0.55, wallH + 0.85, -bayLen * 0.48),
    new THREE.Vector3(0, wallH + 1.15, -bayLen * 0.48),
    new THREE.Vector3(hallHalfW * 0.55, wallH + 0.85, -bayLen * 0.48),
    new THREE.Vector3(hallHalfW, wallH - 0.3, -bayLen * 0.48),
  ]);
  const archRib = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 18, 0.12, 8, false), brassMat);
  bay.add(archRib);

  const chandelierPivot = new THREE.Group();
  chandelierPivot.position.set(0, wallH + 1.1, 0);
  bay.add(chandelierPivot);

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.45, 6), brassMat);
  rod.position.y = -0.72;
  chandelierPivot.add(rod);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.036, 8, 24), brassMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -1.45;
  chandelierPivot.add(ring);

  for (let c = 0; c < 6; c++) {
    const a = (c / 6) * Math.PI * 2;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), sconceGlowMat);
    globe.position.set(Math.cos(a) * 0.68, -1.34, Math.sin(a) * 0.68);
    chandelierPivot.add(globe);
  }
  bay.userData.chandelier = chandelierPivot;

  return bay;
}

// Builds the 4 Diegetic 3D Security Obstacles
function createObstacleMesh(ev, textures) {
  const group = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xdfb85f,
    map: textures.brass,
    metalness: 0.88,
    roughness: 0.24,
  });
  const rubyLaserMat = new THREE.MeshBasicMaterial({ color: 0xff213c });
  const rubyHaloMat = new THREE.MeshBasicMaterial({
    color: 0xff4b62,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const goldAccentMat = new THREE.MeshBasicMaterial({
    color: 0xffdc84,
    transparent: true,
    opacity: 0.88,
  });

  group.userData = {
    event: ev,
    resolved: false,
    outcome: null,
    beams: [],
    haloBeams: [],
    floorGlow: null,
    coneMat: null,
    crownGroup: null,
    bellJar: null,
    roseCard: null,
    snatchAnim: 0,
  };

  if (ev.type === 'vault') {
    [-1.48, 1.48].forEach((x) => {
      const pts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.18, 0),
        new THREE.Vector2(0.15, 0.08),
        new THREE.Vector2(0.08, 0.14),
        new THREE.Vector2(0.075, 0.92),
        new THREE.Vector2(0.11, 0.96),
        new THREE.Vector2(0.0, 1.02),
      ];
      const bollard = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), brassMat);
      bollard.position.set(x, 0, 0);
      bollard.castShadow = true;
      group.add(bollard);

      const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), rubyLaserMat);
      emitter.position.set(x > 0 ? x - 0.06 : x + 0.06, 0.56, 0);
      group.add(emitter);
    });

    [0.36, 0.72].forEach((y) => {
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.92, 8), rubyLaserMat);
      core.rotation.z = Math.PI / 2;
      core.position.y = y;
      group.add(core);
      group.userData.beams.push(core);

      const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.92, 8), rubyHaloMat);
      halo.rotation.z = Math.PI / 2;
      halo.position.y = y;
      group.add(halo);
      group.userData.haloBeams.push(halo);
    });

    const chevShape = new THREE.Shape();
    chevShape.moveTo(0, 0.42);
    chevShape.lineTo(0.46, 0.0);
    chevShape.lineTo(0.28, 0.0);
    chevShape.lineTo(0, 0.25);
    chevShape.lineTo(-0.28, 0.0);
    chevShape.lineTo(-0.46, 0.0);
    chevShape.closePath();
    const chev = new THREE.Mesh(new THREE.ShapeGeometry(chevShape), goldAccentMat.clone());
    chev.rotation.x = -Math.PI / 2;
    chev.position.set(0, 0.025, 0.55);
    group.add(chev);
    group.userData.floorGlow = chev;
  } else if (ev.type === 'slide') {
    // Sleek Ornate Art-Deco Filigree Archway Gate (Zero Heavy Brown Crossbar!)
    [-1.52, 1.52].forEach((x) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.095, 2.55, 10), brassMat);
      pillar.position.set(x, 1.275, 0);
      pillar.castShadow = true;
      group.add(pillar);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.12, 12), brassMat);
      base.position.set(x, 0.06, 0);
      group.add(base);

      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), brassMat);
      finial.position.set(x, 2.66, 0);
      group.add(finial);
    });

    // Delicate twin Art-Deco brass curved arch rails + sunburst diamond emblem (never blocks view!)
    const archCurve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.52, 2.55, 0),
      new THREE.Vector3(-0.78, 2.95, 0),
      new THREE.Vector3(0, 3.08, 0),
      new THREE.Vector3(0.78, 2.95, 0),
      new THREE.Vector3(1.52, 2.55, 0),
    ]);
    const archRail = new THREE.Mesh(new THREE.TubeGeometry(archCurve1, 20, 0.038, 8, false), brassMat);
    group.add(archRail);

    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), brassMat);
    crest.scale.set(1.4, 1.0, 0.35);
    crest.position.set(0, 3.08, 0);
    group.add(crest);

    // 4 Crisp High Ruby Laser Beams (y = 1.28 to 2.36) leaving huge clear slide clearance underneath!
    [1.28, 1.64, 2.00, 2.36].forEach((y) => {
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 3.0, 8), rubyLaserMat);
      core.rotation.z = Math.PI / 2;
      core.position.y = y;
      group.add(core);
      group.userData.beams.push(core);

      const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 3.0, 8), rubyHaloMat);
      halo.rotation.z = Math.PI / 2;
      halo.position.y = y;
      group.add(halo);
      group.userData.haloBeams.push(halo);
    });

    const curtain = new THREE.Mesh(
      new THREE.PlaneGeometry(2.96, 1.15),
      new THREE.MeshBasicMaterial({
        color: 0xff1e3a,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    curtain.position.set(0, 1.84, 0);
    group.add(curtain);
    group.userData.haloBeams.push(curtain);

    const slideMat = new THREE.MeshBasicMaterial({ color: 0xf4cf76, transparent: true, opacity: 0.85 });
    const barShape = new THREE.Shape();
    barShape.moveTo(-0.55, 0.06);
    barShape.lineTo(0.55, 0.06);
    barShape.lineTo(0.45, -0.06);
    barShape.lineTo(-0.45, -0.06);
    barShape.closePath();
    const slideStrip = new THREE.Mesh(new THREE.ShapeGeometry(barShape), slideMat);
    slideStrip.rotation.x = -Math.PI / 2;
    slideStrip.position.set(0, 0.026, 0.45);
    group.add(slideStrip);
    group.userData.floorGlow = slideStrip;
  } else if (ev.type === 'freeze') {
    const durBeats = ev.dur || 2;
    const zoneLen = durBeats * UNITS_PER_BEAT;
    const midZ = -zoneLen * 0.5;

    const stripMat = new THREE.MeshBasicMaterial({
      color: 0xffd778,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(2.2, zoneLen), stripMat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(0, 0.022, midZ);
    group.add(strip);
    group.userData.floorGlow = strip;

    [0, -zoneLen].forEach((zPos, idx) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.12, 32),
        new THREE.MeshBasicMaterial({
          color: idx === 0 ? 0xffe494 : 0xfff5d6,
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.028, zPos);
      group.add(ring);
    });

    const lampPivot = new THREE.Group();
    lampPivot.position.set(0, 5.4, midZ);
    group.add(lampPivot);

    const lampCan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 0.56, 14), brassMat);
    lampCan.position.y = 0.1;
    lampPivot.add(lampCan);

    const coneMat = createVolumetricConeMaterial(0xffe096, 0.34);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.55, 5.5, 24, 1, true), coneMat);
    cone.position.y = -2.65;
    lampPivot.add(cone);

    group.userData.lampPivot = lampPivot;
    group.userData.coneMat = coneMat;
  } else if (ev.type === 'snatch') {
    const pedGroup = new THREE.Group();
    const pedMat = new THREE.MeshStandardMaterial({
      color: 0x151924,
      roughness: 0.25,
      metalness: 0.18,
    });
    const baseStep = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.04, 0.22, 8), brassMat);
    baseStep.position.y = 0.11;
    pedGroup.add(baseStep);

    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.92, 8), pedMat);
    column.position.y = 0.68;
    column.castShadow = true;
    pedGroup.add(column);

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.64, 0.14, 8), brassMat);
    topCap.position.y = 1.21;
    pedGroup.add(topCap);

    const cushion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.52, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: 0x8f1024, roughness: 0.85 })
    );
    cushion.position.y = 1.34;
    pedGroup.add(cushion);

    const crown = buildImperialCrown(textures.brass);
    crown.position.y = 1.40;
    crown.scale.setScalar(1.2);
    pedGroup.add(crown);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8eb,
      transparent: true,
      opacity: 0.28,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const bellJar = new THREE.Group();
    bellJar.position.y = 1.28;
    const jarCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.66, 22, 1, true), glassMat);
    jarCyl.position.y = 0.33;
    bellJar.add(jarCyl);
    const jarDome = new THREE.Mesh(new THREE.SphereGeometry(0.54, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), glassMat);
    jarDome.position.y = 0.66;
    bellJar.add(jarDome);
    const jarKnob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), brassMat);
    jarKnob.position.y = 1.24;
    bellJar.add(jarKnob);
    pedGroup.add(bellJar);

    const roseCard = buildCallingCardRose();
    roseCard.position.set(0, 1.41, 0);
    roseCard.visible = false;
    pedGroup.add(roseCard);

    const crownConeMat = createVolumetricConeMaterial(0xffe6a3, 0.32);
    const crownCone = new THREE.Mesh(new THREE.ConeGeometry(1.5, 5.8, 22, 1, true), crownConeMat);
    crownCone.position.y = 3.2;
    pedGroup.add(crownCone);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.38, 32),
      new THREE.MeshBasicMaterial({ color: 0xffe084, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    pedGroup.add(ring);

    group.add(pedGroup);
    group.userData.crownGroup = crown;
    group.userData.bellJar = bellJar;
    group.userData.roseCard = roseCard;
    group.userData.coneMat = crownConeMat;
    group.userData.floorGlow = ring;
  }

  return group;
}

// High-Res 1024px Moonlit 1920s Paris Arched Balcony Backdrop + Stone Terrace Slab!
function createParisBalconyBackdrop(textures) {
  const group = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9b35e,
    map: textures.brass,
    metalness: 0.85,
    roughness: 0.3,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xe2d8c5,
    map: textures.statueMarble,
    roughness: 0.52,
  });

  // Crisp 1024x1024 Starry Parisian Night Sky + Lattice Eiffel Spire + Crescent Moon
  const skyC = document.createElement('canvas');
  skyC.width = 1024;
  skyC.height = 1024;
  const sctx = skyC.getContext('2d');
  const grad = sctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#090e1c');
  grad.addColorStop(0.52, '#172544');
  grad.addColorStop(0.80, '#3a3450');
  grad.addColorStop(1, '#7c5b42');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 1024, 1024);

  // Soft Milky Parisian Cloud Wisps
  sctx.fillStyle = 'rgba(245, 224, 178, 0.045)';
  for (let i = 0; i < 10; i++) {
    sctx.beginPath();
    sctx.ellipse(140 + i * 95, 260 + (i % 3) * 70, 140, 26, -0.06, 0, Math.PI * 2);
    sctx.fill();
  }

  // Crisp pinpoint stars
  for (let i = 0; i < 150; i++) {
    const sx = ((i * 137) % 990) + 16;
    const sy = ((i * 89) % 580) + 20;
    const r = i % 6 === 0 ? 2.6 : 1.3;
    sctx.fillStyle = i % 3 === 0 ? '#fff3cf' : '#dce7ff';
    sctx.beginPath();
    sctx.arc(sx, sy, r, 0, Math.PI * 2);
    sctx.fill();
  }

  // Luminous Warm Parisian Full Moon off to upper-right (clean composition beside Thief!)
  const moonX = 720;
  const moonY = 235;
  const moonG = sctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 185);
  moonG.addColorStop(0, '#fff9e6');
  moonG.addColorStop(0.28, '#fae3a8');
  moonG.addColorStop(0.52, 'rgba(246,204,120,0.24)');
  moonG.addColorStop(1, 'rgba(246,204,120,0)');
  sctx.fillStyle = moonG;
  sctx.beginPath();
  sctx.arc(moonX, moonY, 185, 0, Math.PI * 2);
  sctx.fill();

  // Elegant Sculpted Eiffel Tower Silhouette with Delicate Golden Lattice & Viewing Decks
  const tx = 512;
  sctx.fillStyle = '#111626';
  sctx.beginPath();
  sctx.moveTo(tx, 165);
  sctx.lineTo(tx + 18, 390);
  sctx.quadraticCurveTo(tx + 46, 560, tx + 132, 790);
  sctx.lineTo(tx + 72, 790);
  sctx.quadraticCurveTo(tx, 665, tx - 72, 790);
  sctx.lineTo(tx - 132, 790);
  sctx.quadraticCurveTo(tx - 46, 560, tx - 18, 390);
  sctx.closePath();
  sctx.fill();

  // Eiffel viewing decks & fine golden filigree lights
  sctx.fillStyle = '#1b2034';
  sctx.fillRect(tx - 64, 576, 128, 16);
  sctx.fillRect(tx - 96, 680, 192, 20);
  sctx.strokeStyle = 'rgba(245, 206, 120, 0.55)';
  sctx.lineWidth = 2;
  sctx.strokeRect(tx - 64, 576, 128, 16);
  sctx.strokeRect(tx - 96, 680, 192, 20);

  // Subtle twinkling champagne lights on tower
  for (let y = 210; y < 760; y += 26) {
    const t = (y - 165) / 625;
    const half = 8 + t * t * 96;
    sctx.fillStyle = y % 52 === 0 ? '#ffe59c' : 'rgba(255,220,145,0.68)';
    sctx.beginPath();
    sctx.arc(tx - half * 0.72, y, 2.2, 0, Math.PI * 2);
    sctx.arc(tx + half * 0.72, y, 2.2, 0, Math.PI * 2);
    sctx.fill();
  }

  // Parisian Mansard Rooftops Skyline
  for (let bx = 0; bx < 1024; bx += 76) {
    const bh = 130 + ((bx * 37) % 105);
    sctx.fillStyle = '#0e1320';
    sctx.fillRect(bx, 1024 - bh, 72, bh);
    // Warm golden Haussmann apartment windows
    sctx.fillStyle = 'rgba(255, 214, 130, 0.52)';
    for (let wy = 1024 - bh + 22; wy < 995; wy += 28) {
      if ((bx + wy) % 3 !== 0) sctx.fillRect(bx + 14, wy, 12, 16);
      if ((bx + wy) % 2 === 0) sctx.fillRect(bx + 42, wy, 12, 16);
    }
  }

  const skyTex = new THREE.CanvasTexture(skyC);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  skyTex.anisotropy = 4;
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 12),
    new THREE.MeshBasicMaterial({ map: skyTex })
  );
  skyPlane.position.set(0, 4.1, -3.5);
  group.add(skyPlane);

  // Tall Parisian Arched French Window Frame
  [-2.8, 2.8].forEach((x) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 6.2, 14), stoneMat);
    col.position.set(x, 3.1, 0);
    group.add(col);
  });
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.24, 10, 28, Math.PI), brassMat);
  arch.position.set(0, 4.8, 0);
  group.add(arch);

  // Ornate Stone Balcony Balustrade + Outdoor Stone Terrace Deck!
  const rail = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 0.34), stoneMat);
  rail.position.set(0, 1.02, 0.2);
  group.add(rail);
  const railPlinth = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.14, 0.38), stoneMat);
  railPlinth.position.set(0, 0.07, 0.2);
  group.add(railPlinth);
  for (let bx = -2.4; bx <= 2.41; bx += 0.48) {
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.88, 10), stoneMat);
    bal.position.set(bx, 0.54, 0.2);
    group.add(bal);
  }

  // Outdoor Parisian Midnight Slate Terrace Slab (rich nocturnal contrast, zero bloom washout!)
  const terraceSlab = new THREE.Mesh(
    new THREE.BoxGeometry(8.4, 0.08, 6.2),
    new THREE.MeshStandardMaterial({
      color: 0x3a4358,
      map: textures.marble.map,
      roughness: 0.42,
      metalness: 0.14,
    })
  );
  terraceSlab.position.set(0, -0.02, 3.1);
  terraceSlab.receiveShadow = true;
  terraceSlab.visible = false;
  group.add(terraceSlab);
  group.userData.terraceSlab = terraceSlab;

  return group;
}

export class MuseumScene {
  constructor(textures) {
    this.textures = textures;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0c111e');
    this.scene.fog = new THREE.FogExp2('#0c111e', 0.028);
    this.scene.environment = textures.envMap;

    this.hemi = new THREE.HemisphereLight(0xffe7bc, 0x221620, 0.88);
    this.scene.add(this.hemi);

    this.keyLight = new THREE.DirectionalLight(0xffe4b0, 1.85);
    this.keyLight.position.set(3.4, 8.2, 5.2);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1.0;
    this.keyLight.shadow.camera.far = 24;
    this.keyLight.shadow.camera.left = -4.5;
    this.keyLight.shadow.camera.right = 4.5;
    this.keyLight.shadow.camera.top = 6.5;
    this.keyLight.shadow.camera.bottom = -4.5;
    this.keyLight.shadow.bias = -0.0006;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x9ab4e0, 0.72);
    this.rimLight.position.set(-2.5, 4.5, -10.0);
    this.scene.add(this.rimLight);

    this.alarmLight = new THREE.PointLight(0xff1c36, 0.0, 18);
    this.alarmLight.position.set(0, 4.8, -2.0);
    this.scene.add(this.alarmLight);

    this.heroLight = new THREE.PointLight(0xffe1a0, 1.4, 9);
    this.heroLight.position.set(0.6, 3.2, 2.2);
    this.scene.add(this.heroLight);

    // Checkered Italian Marble Floor & Crimson Velvet Runner
    this.floorGroup = new THREE.Group();
    this.scene.add(this.floorGroup);

    this.marbleTex = textures.marble.map;
    this.marbleBump = textures.marble.bumpMap;
    this.marbleRough = textures.marble.roughnessMap;
    [this.marbleTex, this.marbleBump, this.marbleRough].forEach((t) => {
      t.repeat.set(3.2, 16);
    });

    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(8.2, 64),
      new THREE.MeshStandardMaterial({
        map: this.marbleTex,
        bumpMap: this.marbleBump,
        bumpScale: 0.025,
        roughnessMap: this.marbleRough,
        roughness: 0.28,
        metalness: 0.08,
      })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, 0, -24);
    floorMesh.receiveShadow = true;
    this.floorGroup.add(floorMesh);

    this.velvetTex = textures.velvet.map;
    this.velvetBump = textures.velvet.bumpMap;
    [this.velvetTex, this.velvetBump].forEach((t) => {
      t.repeat.set(1, 14);
    });
    const carpet = new THREE.Mesh(
      new THREE.PlaneGeometry(3.12, 64),
      new THREE.MeshStandardMaterial({
        map: this.velvetTex,
        bumpMap: this.velvetBump,
        bumpScale: 0.02,
        roughness: 0.86,
        metalness: 0.04,
      })
    );
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, 0.008, -24);
    carpet.receiveShadow = true;
    this.floorGroup.add(carpet);

    // Inlaid Art-Deco Champagne-Gold Beat-Line ("Strike Threshold")
    this.thresholdGroup = new THREE.Group();
    this.thresholdMat = new THREE.MeshBasicMaterial({
      color: 0xe8c36c,
      transparent: true,
      opacity: 0.72,
    });
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.14), this.thresholdMat);
    bar.rotation.x = -Math.PI / 2;
    bar.position.y = 0.018;
    this.thresholdGroup.add(bar);

    [-1.62, 1.62].forEach((x) => {
      const dia = new THREE.Mesh(new THREE.CircleGeometry(0.16, 4), this.thresholdMat);
      dia.rotation.x = -Math.PI / 2;
      dia.position.set(x, 0.02, 0);
      this.thresholdGroup.add(dia);
    });
    this.scene.add(this.thresholdGroup);

    // Modular Gallery Bays
    this.bays = [];
    this.bayLen = UNITS_PER_BEAT * 2;
    for (let i = 0; i < 7; i++) {
      const bay = createGalleryBay(textures, i);
      bay.position.z = this.bayLen - i * this.bayLen;
      this.scene.add(bay);
      this.bays.push(bay);
    }

    // Moonlit Paris Arched Exit Balcony
    this.balcony = createParisBalconyBackdrop(textures);
    this.balcony.position.set(0, 0, -40);
    this.scene.add(this.balcony);

    // Gentleman Thief
    this.thief = createGentlemanThief(textures);
    this.scene.add(this.thief.root);

    // Security Cage
    this.cage = createSecurityCage(textures.brass);
    this.cage.position.set(0, 8.5, 0);
    this.cage.visible = false;
    this.scene.add(this.cage);

    // Obstacles
    this.obstaclesGroup = new THREE.Group();
    this.scene.add(this.obstaclesGroup);
    this.obstacles = [];

    // Crisp Gold Sparkle Particle Pool (refined smaller size — zero huge blurry blobs!)
    this.particles = [];
    const pGeo = new THREE.PlaneGeometry(0.12, 0.12);
    for (let i = 0; i < 84; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: textures.spark,
        color: 0xffe296,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const m = new THREE.Mesh(pGeo, mat);
      m.visible = false;
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        spin: 0,
      });
    }

    this.scrollDist = 0;
    this.actionState = 'sneak';
    this.actionTimer = 0;
    this.actionDuration = 0.5;
    this.statuePoseIdx = 0;
    this.cageTimer = 0;
    this.crownStolen = false;
    this.alarmAmount = 0;
    this.thresholdFlash = 0;
    this.shake = 0;
    this.snatchSlowTimer = 0;
  }

  buildTrackObstacles(track) {
    while (this.obstaclesGroup.children.length > 0) {
      this.obstaclesGroup.remove(this.obstaclesGroup.children[0]);
    }
    this.obstacles = [];
    this.crownStolen = false;
    this.thief.heldCrown.visible = false;
    this.thief.setStatueMode(false);
    this.thief.hatGroup.rotation.z = -0.08;
    this.cage.visible = false;
    this.cage.position.set(0, 8.5, 0);
    this.cage.userData.plaque.visible = false;
    this.actionState = 'sneak';
    this.actionTimer = 0;
    this.cageTimer = 0;
    this.alarmAmount = 0;
    this.shake = 0;
    this.snatchSlowTimer = 0;
    this.balcony.position.set(0, 0, -40);
    this.balcony.userData.terraceSlab.visible = false;
    this.floorGroup.visible = true;
    this.bays.forEach((b) => { b.visible = true; });
    this.thief.root.position.set(0, 0, 0);
    this.thief.root.rotation.set(0, 0, 0);
    this.thresholdGroup.visible = true;

    for (let i = 0; i < track.events.length; i++) {
      const ev = track.events[i];
      const mesh = createObstacleMesh(ev, this.textures);
      mesh.position.z = -ev.beat * UNITS_PER_BEAT;
      this.obstaclesGroup.add(mesh);
      this.obstacles.push(mesh);
    }
  }

  spawnBurst(x, y, z, colorHex = 0xffe08a, count = 16, speed = 3.2, spread = 0.45) {
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (p.life <= 0) {
        p.life = 0.45 + Math.random() * 0.45;
        p.maxLife = p.life;
        p.mesh.position.set(
          x + (Math.random() - 0.5) * spread,
          y + (Math.random() - 0.5) * spread * 0.8,
          z + (Math.random() - 0.5) * spread
        );
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.45 + Math.random() * 0.75);
        p.vx = Math.cos(a) * sp;
        p.vy = 1.2 + Math.random() * speed * 0.85;
        p.vz = Math.sin(a) * sp;
        p.spin = (Math.random() - 0.5) * 8;
        p.mesh.material.color.setHex(colorHex);
        p.mesh.material.opacity = 1;
        p.mesh.scale.setScalar(0.65 + Math.random() * 0.65);
        p.mesh.visible = true;
        spawned++;
      }
    }
  }

  triggerVault(perfect = true) {
    this.thief.setStatueMode(false);
    this.actionState = 'vault';
    this.actionTimer = 0;
    this.actionDuration = 0.48;
    this.thresholdFlash = 1.0;
    this.spawnBurst(0, 0.35, 0, perfect ? 0xffe494 : 0xfff3d0, perfect ? 16 : 9, 2.9);
  }

  triggerSlide(perfect = true) {
    this.thief.setStatueMode(false);
    this.actionState = 'slide';
    this.actionTimer = 0;
    this.actionDuration = 0.52;
    this.thresholdFlash = 1.0;
    this.spawnBurst(0, 0.18, 0.25, perfect ? 0xf5cb6c : 0xe8c488, perfect ? 14 : 8, 2.5);
  }

  triggerStatue(active) {
    if (active) {
      this.statuePoseIdx = (this.statuePoseIdx + 1) % 3;
      this.actionState = 'statue';
      this.actionTimer = 0;
      this.thief.setStatueMode(true);
      this.spawnBurst(0, 0.95, 0, 0xf7f0df, 12, 2.0);
    } else if (this.actionState === 'statue') {
      this.thief.setStatueMode(false);
      this.actionState = 'sneak';
      this.actionTimer = 0;
      this.spawnBurst(0, 0.85, 0, 0xffe08a, 12, 2.6);
    }
  }

  triggerCrownSnatch(obstacleMesh) {
    this.thief.setStatueMode(false);
    this.actionState = 'snatch';
    this.actionTimer = 0;
    this.actionDuration = 0.72;
    this.snatchSlowTimer = 0.85;
    this.crownStolen = true;
    this.thief.heldCrown.visible = true;
    this.thresholdFlash = 1.3;
    this.shake = 0.2;
    if (obstacleMesh && obstacleMesh.userData) {
      if (obstacleMesh.userData.crownGroup) obstacleMesh.userData.crownGroup.visible = false;
      if (obstacleMesh.userData.roseCard) obstacleMesh.userData.roseCard.visible = true;
      obstacleMesh.userData.snatchAnim = 0.001;
    }
    this.spawnBurst(0, 1.55, -0.3, 0xffe488, 24, 4.0, 0.8);
    this.spawnBurst(0, 1.45, -0.3, 0xd81838, 12, 3.2, 0.6);
  }

  triggerBusted(dropCage = true) {
    this.thief.setStatueMode(false);
    this.actionState = 'busted';
    this.actionTimer = 0;
    this.actionDuration = 0.62;
    this.shake = 0.3;
    this.spawnBurst(0, 1.1, 0, 0xff2640, 18, 3.5);
    if (dropCage) {
      this.cage.visible = true;
      this.cage.position.set(0, 4.6, 0);
      this.cageTimer = 0.85;
    }
  }

  markObstacleResolved(obs, outcome) {
    obs.userData.resolved = true;
    obs.userData.outcome = outcome;
    if (outcome !== 'miss') {
      obs.userData.beams.forEach((b) => {
        b.material = new THREE.MeshBasicMaterial({ color: 0xffd97d, transparent: true, opacity: 0.32 });
      });
      obs.userData.haloBeams.forEach((h) => {
        h.visible = false;
      });
      if (obs.userData.floorGlow && obs.userData.floorGlow.material) {
        obs.userData.floorGlow.material.color.setHex(0xffe8a6);
      }
    } else if (obs.userData.coneMat) {
      obs.userData.coneMat.uniforms.uColor.value.setHex(0xff2a44);
    }
  }

  enterEnding(caught, rank) {
    this.thresholdGroup.visible = false;
    this.obstacles.forEach((o) => { o.visible = false; });

    if (caught) {
      this.actionState = 'caught';
      this.thief.setStatueMode(true);
      this.thief.heldCrown.visible = false;
      this.thief.root.position.set(0, 0.25, 0);
      this.thief.root.rotation.set(0, Math.PI, 0);
      this.cage.visible = true;
      this.cage.position.set(0, 0.0, 0);
      this.cage.userData.plaque.visible = true;
      this.balcony.position.set(0, 0, -24);
      this.balcony.userData.terraceSlab.visible = false;
      this.floorGroup.visible = true;
      this.bays.forEach((b) => { b.visible = true; });
      this.spawnBurst(0, 1.35, 0, 0xffd980, 16, 2.4, 1.2);
    } else {
      // Clean Outdoor Moonlit Parisian Museum Terrace Diorama (no hallway carpet poking behind balustrade!)
      this.actionState = 'victory';
      this.thief.setStatueMode(false);
      this.thief.heldCrown.visible = true;
      this.cage.visible = false;
      this.floorGroup.visible = false;
      this.bays.forEach((b) => { b.visible = false; });
      this.balcony.position.set(0, 0, -1.45);
      this.balcony.userData.terraceSlab.visible = true;
      this.thief.root.position.set(0, 0.02, 0);
      this.thief.root.rotation.set(0, Math.PI, 0);
      this.thief.hatGroup.rotation.z = rank === 'B' ? 0.24 : -0.08;
      // Wide delicate champagne sparkles framing the night sky (never blocking the Thief's face!)
      this.spawnBurst(-1.35, 2.35, -0.4, 0xffe488, 12, 2.4, 0.9);
      this.spawnBurst(1.35, 2.45, -0.4, 0xffe488, 12, 2.4, 0.9);
    }
  }

  update(dt, time, beat, mode, track, alarmLevel) {
    this.alarmAmount = alarmLevel;
    this.thresholdFlash = Math.max(0, this.thresholdFlash - dt * 3.4);
    this.shake = Math.max(0, this.shake - dt * 1.4);
    this.snatchSlowTimer = Math.max(0, this.snatchSlowTimer - dt);

    if (mode === 'playing') {
      const targetScroll = beat * UNITS_PER_BEAT;
      this.scrollDist = targetScroll;
      this.marbleTex.offset.y = -targetScroll * 0.25;
      this.marbleBump.offset.y = -targetScroll * 0.25;
      this.marbleRough.offset.y = -targetScroll * 0.25;
      this.velvetTex.offset.y = -targetScroll * 0.218;
      this.velvetBump.offset.y = -targetScroll * 0.218;

      const totalSpan = this.bays.length * this.bayLen;
      for (let i = 0; i < this.bays.length; i++) {
        const bay = this.bays[i];
        let z = ((this.bayLen - i * this.bayLen + targetScroll) % totalSpan);
        if (z > this.bayLen) z -= totalSpan;
        if (z < -totalSpan + this.bayLen) z += totalSpan;
        bay.position.z = z;

        const ch = bay.userData.chandelier;
        if (ch) {
          const swayAmp = alarmLevel > 0.05 ? 0.14 * alarmLevel : 0.018;
          ch.rotation.z = Math.sin(time * (alarmLevel > 0.05 ? 4.8 : 1.6) + i) * swayAmp;
        }
      }

      for (let i = 0; i < this.obstacles.length; i++) {
        const obs = this.obstacles[i];
        const ev = obs.userData.event;
        const z = -(ev.beat - beat) * UNITS_PER_BEAT;
        obs.position.z = z;
        const endZ = ev.type === 'freeze' ? z + (ev.dur || 2) * UNITS_PER_BEAT : z;
        obs.visible = z > -36 && endZ < 7.5;

        if (obs.userData.coneMat) {
          obs.userData.coneMat.uniforms.uTime.value = time;
        }
        if (obs.userData.lampPivot && ev.type === 'freeze') {
          const approach = THREE.MathUtils.clamp((ev.beat - beat) / 2.2, 0, 1);
          obs.userData.lampPivot.rotation.z = Math.sin(time * 2.1 + i) * 0.22 * approach;
        }
        if (obs.userData.crownGroup && obs.userData.crownGroup.visible) {
          obs.userData.crownGroup.rotation.y = time * 1.3;
          obs.userData.crownGroup.position.y = 1.42 + Math.sin(time * 3.0) * 0.04;
        }
        if (obs.userData.snatchAnim > 0 && obs.userData.bellJar) {
          obs.userData.snatchAnim += dt;
          const t = obs.userData.snatchAnim;
          obs.userData.bellJar.position.y = 1.28 + t * 5.2 - t * t * 4.0;
          obs.userData.bellJar.position.x = t * 2.4;
          obs.userData.bellJar.rotation.z = -t * 3.8;
          if (t > 1.2) obs.userData.bellJar.visible = false;
        }
      }

      const remBeats = track.totalBeats - beat;
      this.balcony.position.z = Math.min(-3.2, -remBeats * UNITS_PER_BEAT - 1.5);
    } else if (mode === 'ready') {
      for (let i = 0; i < this.bays.length; i++) {
        const ch = this.bays[i].userData.chandelier;
        if (ch) ch.rotation.z = Math.sin(time * 1.4 + i) * 0.022;
      }
      for (let i = 0; i < this.obstacles.length; i++) {
        const obs = this.obstacles[i];
        if (obs.userData.coneMat) obs.userData.coneMat.uniforms.uTime.value = time;
      }
    }

    const beatFrac = beat - Math.floor(beat);
    const beatPulse = Math.pow(Math.max(0, 1 - beatFrac * 2.4), 2);
    this.thresholdMat.opacity = 0.56 + beatPulse * 0.28 + this.thresholdFlash * 0.35;
    this.thresholdMat.color.setHex(this.thresholdFlash > 0.15 ? 0xfff2ba : 0xe4be64);

    if (alarmLevel > 0.02) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 9.5);
      this.alarmLight.intensity = alarmLevel * (1.8 + pulse * 2.2);
      this.scene.fog.color.setRGB(
        0.047 + alarmLevel * 0.09 * pulse,
        0.066 * (1 - alarmLevel * 0.4),
        0.118 * (1 - alarmLevel * 0.5)
      );
    } else {
      this.alarmLight.intensity = 0;
      this.scene.fog.color.setHex(0x0c111e);
    }

    if (this.cageTimer > 0 && mode === 'playing') {
      this.cageTimer -= dt;
      if (this.cageTimer > 0.22) {
        this.cage.position.y = THREE.MathUtils.lerp(this.cage.position.y, 0.0, Math.min(1, dt * 22));
      } else {
        this.cage.position.y = THREE.MathUtils.lerp(this.cage.position.y, 6.5, Math.min(1, dt * 10));
      }
      if (this.cageTimer <= 0) {
        this.cage.visible = false;
      }
    }

    this._updateThiefPose(dt, time, beat, mode);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.life > 0) {
        p.life -= dt;
        if (p.life <= 0) {
          p.mesh.visible = false;
          continue;
        }
        p.vy -= 4.2 * dt;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.rotation.z += p.spin * dt;
        const frac = p.life / p.maxLife;
        p.mesh.material.opacity = frac * 0.9;
        p.mesh.scale.setScalar(0.32 + frac * 0.65);
      }
    }
  }

  _updateThiefPose(dt, time, beat, mode) {
    const t = this.thief;
    const lerp = (a, b, k) => a + (b - a) * Math.min(1, dt * k);

    if (
      this.actionState === 'vault' ||
      this.actionState === 'slide' ||
      this.actionState === 'snatch' ||
      this.actionState === 'busted'
    ) {
      this.actionTimer += dt;
      if (this.actionTimer >= this.actionDuration) {
        this.actionState = 'sneak';
        this.actionTimer = 0;
      }
    }

    const plinthTarget = this.actionState === 'statue' || this.actionState === 'caught' ? 1.0 : 0.001;
    const ps = lerp(t.miniPlinth.scale.x, plinthTarget, 20);
    t.miniPlinth.scale.set(ps, ps, ps);
    if (ps < 0.02 && plinthTarget < 0.1) t.miniPlinth.visible = false;

    const swingPhase = mode === 'playing' ? beat * Math.PI : time * 3.8;
    const s = Math.sin(swingPhase);
    const c = Math.cos(swingPhase);
    let scarfLift = 0;

    if (this.actionState === 'vault') {
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      const arc = Math.sin(p * Math.PI);
      scarfLift = arc;
      t.rig.position.y = arc * 1.72;
      t.pelvis.rotation.x = lerp(t.pelvis.rotation.x, 0.24 * arc, 16);
      t.pelvis.rotation.z = lerp(t.pelvis.rotation.z, 0.10 * arc, 16);
      t.torsoGroup.rotation.x = lerp(t.torsoGroup.rotation.x, 0.18, 16);
      t.legL.hip.rotation.x = lerp(t.legL.hip.rotation.x, 1.05, 18);
      t.legL.knee.rotation.x = lerp(t.legL.knee.rotation.x, -1.25, 18);
      t.legR.hip.rotation.x = lerp(t.legR.hip.rotation.x, -0.85, 18);
      t.legR.knee.rotation.x = lerp(t.legR.knee.rotation.x, -0.75, 18);
      t.armL.shoulder.rotation.x = lerp(t.armL.shoulder.rotation.x, 2.35, 18);
      t.armL.shoulder.rotation.z = lerp(t.armL.shoulder.rotation.z, 0.38, 18);
      t.armL.elbow.rotation.x = lerp(t.armL.elbow.rotation.x, 1.35, 18);
      t.armR.shoulder.rotation.x = lerp(t.armR.shoulder.rotation.x, this.crownStolen ? 2.65 : -0.65, 18);
      t.armR.shoulder.rotation.z = lerp(t.armR.shoulder.rotation.z, -0.48, 18);
      t.armR.elbow.rotation.x = lerp(t.armR.elbow.rotation.x, 0.35, 18);
      t.hatGroup.position.y = lerp(t.hatGroup.position.y, t.hatBaseY + arc * 0.03, 18);
    } else if (this.actionState === 'slide') {
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      const env = Math.sin(p * Math.PI);
      scarfLift = env * 0.6;
      t.rig.position.y = lerp(t.rig.position.y, -0.52 * env, 22);
      t.pelvis.rotation.x = lerp(t.pelvis.rotation.x, 1.14 * env, 22);
      t.pelvis.rotation.z = lerp(t.pelvis.rotation.z, 0.14 * env, 18);
      t.torsoGroup.rotation.x = lerp(t.torsoGroup.rotation.x, 0.16 * env, 18);
      t.legL.hip.rotation.x = lerp(t.legL.hip.rotation.x, 0.35 * env, 22);
      t.legL.knee.rotation.x = lerp(t.legL.knee.rotation.x, -0.22 * env, 22);
      t.legR.hip.rotation.x = lerp(t.legR.hip.rotation.x, -0.15 * env, 22);
      t.legR.knee.rotation.x = lerp(t.legR.knee.rotation.x, -1.25 * env, 22);
      t.armL.shoulder.rotation.x = lerp(t.armL.shoulder.rotation.x, -0.85 * env, 18);
      t.armL.shoulder.rotation.z = lerp(t.armL.shoulder.rotation.z, 0.65 * env, 18);
      t.armR.shoulder.rotation.x = lerp(t.armR.shoulder.rotation.x, this.crownStolen ? 2.3 : 0.75 * env, 18);
      t.armR.shoulder.rotation.z = lerp(t.armR.shoulder.rotation.z, -0.5, 18);
      t.hatGroup.position.y = lerp(t.hatGroup.position.y, t.hatBaseY, 18);
    } else if (this.actionState === 'statue' || this.actionState === 'caught') {
      t.rig.position.y = lerp(t.rig.position.y, 0.28, 22);
      t.pelvis.rotation.x = lerp(t.pelvis.rotation.x, 0.0, 22);
      t.pelvis.rotation.z = lerp(t.pelvis.rotation.z, 0.0, 22);
      const pose = this.actionState === 'caught' ? 1 : this.statuePoseIdx;
      if (pose === 0) {
        t.torsoGroup.rotation.x = lerp(t.torsoGroup.rotation.x, 0.22, 22);
        t.armR.shoulder.rotation.x = lerp(t.armR.shoulder.rotation.x, 1.55, 22);
        t.armR.shoulder.rotation.z = lerp(t.armR.shoulder.rotation.z, 0.28, 22);
        t.armR.elbow.rotation.x = lerp(t.armR.elbow.rotation.x, 1.75, 22);
        t.armL.shoulder.rotation.x = lerp(t.armL.shoulder.rotation.x, 0.45, 22);
        t.armL.shoulder.rotation.z = lerp(t.armL.shoulder.rotation.z, 0.18, 22);
        t.armL.elbow.rotation.x = lerp(t.armL.elbow.rotation.x, 0.85, 22);
      } else if (pose === 1) {
        t.torsoGroup.rotation.x = lerp(t.torsoGroup.rotation.x, -0.10, 22);
        t.armL.shoulder.rotation.x = lerp(t.armL.shoulder.rotation.x, 2.55, 22);
        t.armL.shoulder.rotation.z = lerp(t.armL.shoulder.rotation.z, 0.48, 22);
        t.armL.elbow.rotation.x = lerp(t.armL.elbow.rotation.x, 0.22, 22);
        t.armR.shoulder.rotation.x = lerp(t.armR.shoulder.rotation.x, -0.65, 22);
        t.armR.shoulder.rotation.z = lerp(t.armR.shoulder.rotation.z, -0.62, 22);
        t.armR.elbow.rotation.x = lerp(t.armR.elbow.rotation.x, 0.35, 22);
      } else {
        t.torsoGroup.rotation.x = lerp(t.torsoGroup.rotation.x, 0.10, 22);
        t.armL.shoulder.rotation.x = lerp(t.armL.shoulder.rotation.x, 1.85, 22);
        t.armL.shoulder.rotation.z = lerp(t.armL.shoulder.rotation.z, 0.92, 22);
        t.armR.shoulder.rotation.x = lerp(t.armR.shoulder.rotation.x, 1.85, 22);
        t.armR.shoulder.rotation.z = lerp(t.armR.shoulder.rotation.z, -0.92, 22);
      }
      t.legL.hip.rotation.x = lerp(t.legL.hip.rotation.x, 0.22, 22);
      t.legL.knee.rotation.x = lerp(t.legL.knee.rotation.x, -0.25, 22);
      t.legR.hip.rotation.x = lerp(t.legR.hip.rotation.x, -0.22, 22);
      t.legR.knee.rotation.x = lerp(t.legR.knee.rotation.x, -0.12, 22);
      t.hatGroup.position.y = lerp(t.hatGroup.position.y, t.hatBaseY, 20);
    } else if (this.actionState === 'snatch') {
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      const arc = Math.sin(p * Math.PI);
      scarfLift = arc * 0.7;
      t.rig.position.y = arc * 0.68;
      t.pelvis.rotation.x = lerp(t.pelvis.rotation.x, -0.06, 18);
      t.torsoGroup.rotation.x = lerp(t.torsoGroup.rotation.x, -0.08, 18);
      t.armR.shoulder.rotation.x = lerp(t.armR.shoulder.rotation.x, 2.75, 22);
      t.armR.shoulder.rotation.z = lerp(t.armR.shoulder.rotation.z, -0.45, 22);
      t.armR.elbow.rotation.x = lerp(t.armR.elbow.rotation.x, 0.15, 22);
      t.armL.shoulder.rotation.x = lerp(t.armL.shoulder.rotation.x, -0.45, 18);
      t.armL.shoulder.rotation.z = lerp(t.armL.shoulder.rotation.z, 0.55, 18);
    } else if (this.actionState === 'busted') {
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      const shock = Math.sin(p * Math.PI);
      t.rig.position.y = shock * 0.24;
      t.pelvis.rotation.x = lerp(t.pelvis.rotation.x, 0.18 * shock, 20);
      t.hatGroup.position.y = t.hatBaseY + shock * 0.36;
      t.armL.shoulder.rotation.x = lerp(t.armL.shoulder.rotation.x, 2.35, 20);
      t.armL.shoulder.rotation.z = lerp(t.armL.shoulder.rotation.z, 0.5, 20);
      t.armR.shoulder.rotation.x = lerp(t.armR.shoulder.rotation.x, 2.35, 20);
      t.armR.shoulder.rotation.z = lerp(t.armR.shoulder.rotation.z, -0.5, 20);
    } else if (this.actionState === 'victory') {
      // Heroic Moonlit Parisian Balcony Pose — Crown held cleanly HIGH & TO THE SIDE (ZERO face overlap!)
      const bob = Math.sin(time * 3.0) * 0.035;
      t.rig.position.y = lerp(t.rig.position.y, bob, 10);
      t.pelvis.rotation.x = lerp(t.pelvis.rotation.x, 0, 10);
      t.pelvis.rotation.z = lerp(t.pelvis.rotation.z, Math.sin(time * 1.5) * 0.04, 10);
      t.torsoGroup.rotation.x = lerp(t.torsoGroup.rotation.x, -0.04, 10);
      // Right arm swings cleanly OUTWARD (+Z first in XYZ Euler!) & HIGH presenting upright Crown beside top hat (ZERO face crossing!)
      t.armR.shoulder.rotation.x = lerp(t.armR.shoulder.rotation.x, 2.48, 10);
      t.armR.shoulder.rotation.z = lerp(t.armR.shoulder.rotation.z, 0.56, 10);
      t.armR.elbow.rotation.x = lerp(t.armR.elbow.rotation.x, 0.14, 10);
      // Left hand rests suavely outward on hip (open classic Lupin silhouette!)
      t.armL.shoulder.rotation.x = lerp(t.armL.shoulder.rotation.x, 0.25, 10);
      t.armL.shoulder.rotation.z = lerp(t.armL.shoulder.rotation.z, -0.34, 10);
      t.armL.elbow.rotation.x = lerp(t.armL.elbow.rotation.x, 1.15, 10);
      t.legL.hip.rotation.x = lerp(t.legL.hip.rotation.x, 0.14, 10);
      t.legR.hip.rotation.x = lerp(t.legR.hip.rotation.x, -0.14, 10);
      t.legL.knee.rotation.x = lerp(t.legL.knee.rotation.x, -0.12, 10);
      t.legR.knee.rotation.x = lerp(t.legR.knee.rotation.x, -0.12, 10);
      t.hatGroup.position.y = lerp(t.hatGroup.position.y, t.hatBaseY, 16);
    } else {
      const isRun = mode === 'playing';
      const amp = isRun ? (this.alarmAmount > 0.2 ? 0.78 : 0.62) : 0.16;
      const bounce = Math.abs(s) * (isRun ? 0.12 : 0.032);
      t.rig.position.y = lerp(t.rig.position.y, bounce, 18);
      t.pelvis.rotation.x = lerp(t.pelvis.rotation.x, isRun ? -0.12 : -0.02, 14);
      t.pelvis.rotation.z = lerp(t.pelvis.rotation.z, s * (isRun ? 0.08 : 0.035), 14);
      t.torsoGroup.rotation.x = lerp(t.torsoGroup.rotation.x, isRun ? -0.08 : -0.02, 14);

      t.legL.hip.rotation.x = lerp(t.legL.hip.rotation.x, s * amp, 20);
      t.legR.hip.rotation.x = lerp(t.legR.hip.rotation.x, -s * amp, 20);
      t.legL.knee.rotation.x = lerp(t.legL.knee.rotation.x, -Math.max(0, c) * amp * 1.15 - 0.1, 20);
      t.legR.knee.rotation.x = lerp(t.legR.knee.rotation.x, -Math.max(0, -c) * amp * 1.15 - 0.1, 20);

      t.armL.shoulder.rotation.x = lerp(t.armL.shoulder.rotation.x, -s * amp * 0.85, 18);
      t.armL.shoulder.rotation.z = lerp(t.armL.shoulder.rotation.z, 0.12, 14);
      t.armL.elbow.rotation.x = lerp(t.armL.elbow.rotation.x, 0.68 + Math.abs(s) * 0.22, 16);

      if (this.crownStolen) {
        t.armR.shoulder.rotation.x = lerp(t.armR.shoulder.rotation.x, 2.55 + s * 0.14, 16);
        t.armR.shoulder.rotation.z = lerp(t.armR.shoulder.rotation.z, -0.42, 14);
        t.armR.elbow.rotation.x = lerp(t.armR.elbow.rotation.x, 0.25, 16);
      } else {
        t.armR.shoulder.rotation.x = lerp(t.armR.shoulder.rotation.x, s * amp * 0.85, 18);
        t.armR.shoulder.rotation.z = lerp(t.armR.shoulder.rotation.z, -0.12, 14);
        t.armR.elbow.rotation.x = lerp(t.armR.elbow.rotation.x, 0.68 + Math.abs(s) * 0.22, 16);
      }
      t.hatGroup.position.y = lerp(t.hatGroup.position.y, t.hatBaseY + bounce * 0.15, 16);
    }

    // Update continuous flowing Crimson Silk Scarf Ribbon!
    const isFrozen = this.actionState === 'statue' || this.actionState === 'caught';
    const speedFactor = mode === 'playing' ? (this.alarmAmount > 0.2 ? 1.0 : 0.72) : 0.22;
    t.scarfRibbon.updateRibbon(time, speedFactor, isFrozen, scarfLift);

    t.coattails.rotation.x = lerp(
      t.coattails.rotation.x,
      isFrozen ? -0.06 : (mode === 'playing' ? -0.34 - Math.abs(s) * 0.2 : -0.06),
      14
    );
  }
}
