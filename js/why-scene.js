import * as THREE from './vendor/three.module.min.js';

// ==================== PROCEDURAL STUDIO SOFTBOX ENVIRONMENT (PBR REFLECTIONS) ====================
function createStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x061433);

  // Overhead luminous softbox panels (gives crisp automotive clearcoat specular streaks!)
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 5),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  topBox.position.set(0, 8, 0);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  const sideCyan = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 4),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
  );
  sideCyan.position.set(-9, 3.5, 4);
  sideCyan.rotation.y = Math.PI / 2.5;
  envScene.add(sideCyan);

  const sideWarm = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 3.5),
    new THREE.MeshBasicMaterial({ color: 0x93c5fd, side: THREE.DoubleSide })
  );
  sideWarm.position.set(9, 4, -3);
  sideWarm.rotation.y = -Math.PI / 2.5;
  envScene.add(sideWarm);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

// Crisp canvas texture for license plates
function makePlateTexture(text, bg = '#facc15', fg = '#0f172a') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 72;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 72);
  ctx.fillStyle = '#0044cc';
  ctx.fillRect(0, 0, 32, 72);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 68);
  ctx.fillStyle = fg;
  ctx.font = 'bold 38px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 144, 38);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Detailed multi-spoke automotive alloy wheel
function createAlloyWheel(radius = 0.34, width = 0.24) {
  const wheel = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.78, metalness: 0.08 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.88, roughness: 0.16 });
  const brakeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.5, roughness: 0.3 });

  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 28), tireMat);
  tire.rotation.x = Math.PI / 2;
  wheel.add(tire);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.66, radius * 0.66, width + 0.015, 22), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 }));
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  // Outer alloy ring
  const lip = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.64, 0.024, 10, 28), rimMat);
  lip.position.z = width * 0.51;
  wheel.add(lip);
  const lipBack = lip.clone();
  lipBack.position.z = -width * 0.51;
  wheel.add(lipBack);

  // 5 twin spokes on outer face
  const spokeGeo = new THREE.BoxGeometry(radius * 1.18, 0.036, 0.022);
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(spokeGeo, rimMat);
    s.rotation.z = (i / 5) * Math.PI;
    s.position.z = width * 0.51;
    wheel.add(s);
  }

  // Brake caliper accent
  const cal = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.08), brakeMat);
  cal.position.set(radius * 0.32, 0.04, width * 0.36);
  wheel.add(cal);

  return wheel;
}

// Sculpted PBR Floating Coupe-SUV with glossy clearcoat, transparent open cabin & animated hinged door
function createShowroomSUV(initialColor = 0x0060f8) {
  const car = new THREE.Group();

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: initialColor,
    metalness: 0.58,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
  });
  const darkTrim = new THREE.MeshStandardMaterial({ color: 0x09132a, metalness: 0.4, roughness: 0.42 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.12 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd, transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0.15,
  });

  // Lower sculpted aerodynamic body profile (facing +X)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-1.72, 0.34);
  lowerShape.lineTo(1.70, 0.34);
  lowerShape.quadraticCurveTo(1.86, 0.38, 1.84, 0.62);
  lowerShape.quadraticCurveTo(1.78, 0.88, 1.32, 0.94);
  lowerShape.lineTo(0.68, 0.98);
  lowerShape.lineTo(-1.42, 0.98);
  lowerShape.quadraticCurveTo(-1.78, 0.92, -1.80, 0.58);
  lowerShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(lowerShape, {
    depth: 1.38, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07, bevelSegments: 4,
  });
  bodyGeo.translate(0, 0, -0.69);
  const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
  car.add(bodyMesh);

  // Dark side rocker skirt + wheel arch trim
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.14, 1.56), darkTrim);
  skirt.position.set(0.02, 0.32, 0);
  car.add(skirt);

  // Sculpted Roofline + Pillars (open clear glass sides so driver inside is crystal clear!)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.09, 1.30), paintMat);
  roof.position.set(-0.26, 1.62, 0);
  car.add(roof);

  // Rear fastback spoiler
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 1.32), darkTrim);
  spoiler.position.set(-1.14, 1.60, 0);
  spoiler.rotation.z = 0.16;
  car.add(spoiler);

  // Sloped A-pillars, B-pillars & C-pillars
  const aPillarGeo = new THREE.BoxGeometry(0.08, 0.78, 0.08);
  [0.58, -0.58].forEach((pz) => {
    const aP = new THREE.Mesh(aPillarGeo, darkTrim);
    aP.position.set(0.62, 1.28, pz);
    aP.rotation.z = 0.42;
    car.add(aP);

    const cP = new THREE.Mesh(aPillarGeo, darkTrim);
    cP.position.set(-1.14, 1.28, pz);
    cP.rotation.z = -0.36;
    car.add(cP);
  });

  // Translucent Windshield + Rear Glass + Far-Side Glass
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.20, 0.76), glassMat);
  windshield.position.set(0.64, 1.28, 0);
  windshield.rotation.y = Math.PI / 2;
  windshield.rotation.x = -0.42;
  car.add(windshield);

  const farGlass = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 0.03), glassMat);
  farGlass.position.set(-0.26, 1.28, -0.60);
  car.add(farGlass);

  // Interior Seat & Steering Wheel (visible through cabin!)
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.58, 0.46), darkTrim);
  seat.position.set(-0.48, 1.12, 0.18);
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 1.24), darkTrim);
  dash.position.set(0.46, 0.96, 0);
  const steer = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 8, 18), chromeMat);
  steer.position.set(0.24, 1.12, 0.18);
  steer.rotation.y = Math.PI / 2;
  car.add(seat, dash, steer);

  // Hinged Front Door (z = +0.74, swings open smoothly when clicked!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.56, 0.68, 0.76);
  const doorSkin = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.54, 0.07), paintMat);
  doorSkin.position.set(-0.54, 0.0, 0);
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.09), chromeMat);
  doorHandle.position.set(-0.84, 0.12, 0.02);
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.48, 0.03), glassMat);
  doorGlass.position.set(-0.52, 0.52, -0.02);
  doorPivot.add(doorSkin, doorHandle, doorGlass);
  car.add(doorPivot);

  // LED Headlights, Front Grille, Taillight Bar & Real Canvas License Plate!
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.88), darkTrim);
  grille.position.set(1.87, 0.58, 0);
  car.add(grille);

  const drlMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  [0.52, -0.52].forEach((z) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.34), drlMat);
    hl.position.set(1.85, 0.74, z);
    car.add(hl);
  });

  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 1.38), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
  tailBar.position.set(-1.82, 0.78, 0);
  car.add(tailBar);

  const plateMat = new THREE.MeshBasicMaterial({ map: makePlateTexture('HV-26-AI') });
  const plateMesh = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.15, 0.52), [
    plateMat, plateMat, darkTrim, darkTrim, darkTrim, darkTrim,
  ]);
  plateMesh.position.set(1.90, 0.42, 0);
  car.add(plateMesh);

  // 4 Alloy Wheels
  const wheelPos = [[1.14, 0.34, 0.74], [-1.14, 0.34, 0.74], [1.14, 0.34, -0.74], [-1.14, 0.34, -0.74]];
  const wheels = [];
  wheelPos.forEach(([wx, wy, wz]) => {
    const w = createAlloyWheel(0.35, 0.24);
    w.position.set(wx, wy, wz);
    if (wz < 0) w.rotation.y = Math.PI;
    car.add(w);
    wheels.push(w);
  });

  // Anti-gravity floating halo beneath SUV
  const hoverRing = new THREE.Mesh(
    new THREE.RingGeometry(1.55, 1.72, 56),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
  );
  hoverRing.rotation.x = -Math.PI / 2;
  hoverRing.position.y = -0.14;
  car.add(hoverRing);

  return { group: car, paintMat, doorPivot, hoverRing, wheels };
}

// Articulated Person with Upper/Lower Clothing, Face, Mask & Backpack
function createPerson({ upperHex, lowerHex, shoeHex = 0xf8fafc, backpackHex = null, masked = false }) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.45 });
  const upperMat = new THREE.MeshStandardMaterial({ color: upperHex, roughness: 0.42 });
  const lowerMat = new THREE.MeshStandardMaterial({ color: lowerHex, roughness: 0.56 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeHex, roughness: 0.35 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });

  const headG = new THREE.Group();
  headG.position.y = 1.54;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 20), skinMat);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.174, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.y = 0.025;
  hair.rotation.x = -0.16;
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeMat);
  eyeL.position.set(-0.055, 0.02, 0.15);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.055;
  headG.add(head, hair, eyeL, eyeR);

  if (masked) {
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.10, 0.09), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 }));
    mask.position.set(0, -0.05, 0.125);
    headG.add(mask);
  }
  g.add(headG);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.38, 8, 16), upperMat);
  torso.position.y = 1.07;
  const armGeo = new THREE.CapsuleGeometry(0.056, 0.36, 6, 10);
  const armL = new THREE.Mesh(armGeo, upperMat); armL.position.set(-0.24, 1.06, 0); armL.rotation.z = 0.12;
  const armR = new THREE.Mesh(armGeo, upperMat); armR.position.set(0.24, 1.06, 0); armR.rotation.z = -0.12;
  g.add(torso, armL, armR);

  if (backpackHex !== null) {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.36, 0.15), new THREE.MeshStandardMaterial({ color: backpackHex, roughness: 0.5 }));
    pack.position.set(0, 1.09, -0.19);
    g.add(pack);
  }

  const legGeo = new THREE.CapsuleGeometry(0.072, 0.45, 6, 10);
  const legL = new THREE.Mesh(legGeo, lowerMat); legL.position.set(-0.09, 0.44, 0);
  const legR = new THREE.Mesh(legGeo, lowerMat); legR.position.set(0.09, 0.44, 0);
  const shoeGeo = new THREE.BoxGeometry(0.11, 0.08, 0.23);
  const shoeL = new THREE.Mesh(shoeGeo, shoeMat); shoeL.position.set(-0.09, 0.06, 0.04);
  const shoeR = new THREE.Mesh(shoeGeo, shoeMat); shoeR.position.set(0.09, 0.06, 0.04);
  g.add(legL, legR, shoeL, shoeR);

  return { group: g, upperMat, lowerMat, limbs: { legL, legR, armL, armR, headG } };
}

// Secondary Sculpted Sedan on Traffic Lane
function createTrafficSedan() {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, metalness: 0.55, roughness: 0.24, clearcoat: 0.9 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x0f2554, metalness: 0.8, roughness: 0.15 });
  const s = new THREE.Shape();
  s.moveTo(-1.35, 0.26); s.lineTo(1.38, 0.26); s.quadraticCurveTo(1.48, 0.36, 1.42, 0.58);
  s.lineTo(0.86, 0.68); s.lineTo(0.32, 1.06); s.lineTo(-0.72, 1.06);
  s.lineTo(-1.26, 0.66); s.quadraticCurveTo(-1.42, 0.56, -1.35, 0.26);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.06, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3 });
  geo.translate(0, 0, -0.53);
  g.add(new THREE.Mesh(geo, paint));

  const win = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.30, 1.12), glass);
  win.position.set(-0.20, 0.86, 0);
  g.add(win);

  const plateMat = new THREE.MeshBasicMaterial({ map: makePlateTexture('DL-01-CV', '#ffffff', '#0f172a') });
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.42), plateMat);
  plate.position.set(1.48, 0.38, 0);
  g.add(plate);

  [[0.84, 0.26, 0.56], [-0.84, 0.26, 0.56], [0.84, 0.26, -0.56], [-0.84, 0.26, -0.56]].forEach(([wx, wy, wz]) => {
    const w = createAlloyWheel(0.26, 0.18);
    w.position.set(wx, wy, wz);
    if (wz < 0) w.rotation.y = Math.PI;
    g.add(w);
  });
  return g;
}

// Traffic Light Signal
function createTrafficSignal() {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.65, roughness: 0.3 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 3.1, 14), poleMat);
  pole.position.y = 1.55;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.09, 0.09), poleMat);
  arm.position.set(-0.58, 2.95, 0);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.78, 0.24), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 }));
  housing.position.set(-1.08, 2.62, 0);
  const grn = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), new THREE.MeshBasicMaterial({ color: 0x10b981 }));
  grn.position.set(-1.08, 2.40, 0.12);
  const amb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshBasicMaterial({ color: 0x422006 }));
  amb.position.set(-1.08, 2.62, 0.12);
  const red = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshBasicMaterial({ color: 0x450a0a }));
  red.position.set(-1.08, 2.84, 0.12);
  g.add(pole, arm, housing, red, amb, grn);
  return g;
}

export function initWhyScene() {
  const shell = document.getElementById('why-scene-shell');
  const canvas = document.getElementById('why-scene-canvas');
  const svgLayer = document.getElementById('hp-callout-svg');
  const labelsLayer = document.getElementById('hp-callout-labels');
  const titleEl = document.getElementById('hp-active-title');
  const subEl = document.getElementById('hp-active-sub');
  const swatchLabel = document.getElementById('hp-swatch-label');
  const doorBtn = document.getElementById('hp-door-btn');
  if (!shell || !canvas || !svgLayer || !labelsLayer) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.environment = createStudioEnv(renderer);

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 80);

  // Studio Lighting Rig (supports Studio vs Noon toggle like High Pass!)
  const ambLight = new THREE.AmbientLight(0xdbeafe, 0.85);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
  keyLight.position.set(6, 11, 8);
  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.25);
  rimLight.position.set(-8, 5, -6);
  scene.add(ambLight, keyLight, rimLight);

  // ==================== SHOWROOM TURNTABLE + ARCHITECTURAL TRAFFIC FLOOR ====================
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x0b1a3d, roughness: 0.34, metalness: 0.38 });
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 9.5, 0.16, 64), floorMat);
  floor.position.y = -0.08;
  scene.add(floor);

  // Signature High-Pass Circular Turntable Ring right around Floating SUV!
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.75, roughness: 0.25, emissive: 0x0044aa, emissiveIntensity: 0.4 });
  const turntableRing = new THREE.Mesh(new THREE.RingGeometry(2.58, 2.70, 72), ringMat);
  turntableRing.rotation.x = -Math.PI / 2;
  turntableRing.position.set(-0.35, 0.012, 0.35);
  scene.add(turntableRing);

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(2.44, 2.47, 72),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.set(-0.35, 0.011, 0.35);
  scene.add(innerRing);

  // Subtle traffic lane markings & crosswalk beside showroom turntable
  const dashMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.32 });
  for (let x = -6.5; x <= 6.5; x += 1.6) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.09), dashMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, 0.01, -1.95);
    scene.add(dash);
  }
  const zebraMat = new THREE.MeshBasicMaterial({ color: 0xe2eeff, transparent: true, opacity: 0.42 });
  for (let z = -3.2; z <= 2.4; z += 0.56) {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.24), zebraMat);
    bar.rotation.x = -Math.PI / 2;
    bar.position.set(3.85, 0.01, z);
    scene.add(bar);
  }

  // ==================== INTERACTIVE SHOWROOM ENTITIES ====================
  const suv = createShowroomSUV(0x0060f8);
  suv.group.position.set(-0.35, 0.44, 0.35);
  scene.add(suv.group);

  const driver = createPerson({ upperHex: 0x10b981, lowerHex: 0x1e293b, masked: false });
  driver.group.scale.setScalar(0.84);
  scene.add(driver.group);

  const pedestrian = createPerson({ upperHex: 0xf59e0b, lowerHex: 0x1d4ed8, backpackHex: 0x0f172a, masked: true });
  pedestrian.group.position.set(3.85, 0.01, 0.1);
  scene.add(pedestrian.group);

  const sedan = createTrafficSedan();
  sedan.position.set(1.2, 0.01, -3.05);
  sedan.rotation.y = Math.PI;
  scene.add(sedan);

  const signal = createTrafficSignal();
  signal.position.set(5.15, 0.0, -1.95);
  scene.add(signal);

  // Tag clickable meshes
  const clickRoots = [
    { id: 'floating_car', obj: suv.group },
    { id: 'driver', obj: driver.group },
    { id: 'pedestrian', obj: pedestrian.group },
    { id: 'sedan', obj: sedan },
    { id: 'signal', obj: signal },
  ];
  clickRoots.forEach(({ id, obj }) => {
    obj.traverse((c) => { if (c.isMesh) c.userData.entityId = id; });
  });

  // ==================== LIVE STATE & HIGH-PASS 1PX SVG CALLOUTS ====================
  const state = {
    selected: 'floating_car',
    driverExited: false,
    exitProgress: 0,
    carColorName: 'Cobalt Blue',
    hoodieColorName: 'Emerald Green',
  };

  // Camera focus presets per target
  const CAM_PRESETS = {
    floating_car: { look: new THREE.Vector3(-0.2, 0.95, 0.35), yaw: 0.42, pitch: 0.25, dist: 7.4 },
    driver:       { look: new THREE.Vector3(0.15, 0.95, 1.35), yaw: 0.22, pitch: 0.22, dist: 5.8 },
    pedestrian:   { look: new THREE.Vector3(3.85, 1.0, 0.1),   yaw: 0.35, pitch: 0.22, dist: 5.6 },
    sedan:        { look: new THREE.Vector3(1.1, 0.72, -3.05), yaw: 0.48, pitch: 0.24, dist: 6.4 },
    signal:       { look: new THREE.Vector3(4.4, 2.0, -1.95),  yaw: 0.25, pitch: 0.18, dist: 6.2 },
  };

  let targetLook = CAM_PRESETS.floating_car.look.clone();
  let curLook = targetLook.clone();
  let targetYaw = CAM_PRESETS.floating_car.yaw, curYaw = targetYaw;
  let targetPitch = CAM_PRESETS.floating_car.pitch, curPitch = targetPitch;
  let targetDist = CAM_PRESETS.floating_car.dist, curDist = targetDist;

  // Dynamic callout pin specs (each anchor is a world Vector3 + screen offset [dx, dy]!)
  function getActiveCallouts() {
    const sy = suv.group.position.y;
    const sx = suv.group.position.x, sz = suv.group.position.z;

    if (state.selected === 'floating_car') {
      return [
        { k: 'Class', v: 'Toyota RAV4 · SUV', anchor: new THREE.Vector3(sx - 0.1, sy + 1.65, sz), off: [0, -96], click: null },
        { k: 'Plate', v: 'HV-26-AI · OCR 99.9%', anchor: new THREE.Vector3(sx + 1.88, sy + 0.42, sz), off: [105, 42], click: null },
        { k: 'Rims', v: '19" Alloy · Wheel', anchor: new THREE.Vector3(sx + 1.14, sy + 0.34, sz + 0.74), off: [16, 98], click: null },
        { k: 'Paint', v: `${state.carColorName} · Clearcoat`, anchor: new THREE.Vector3(sx + 0.05, sy + 0.76, sz + 0.76), off: [-12, 112], click: null },
        { k: 'Cabin', v: state.driverExited ? 'Door Open · Exited' : 'Driver Inside (Click)', anchor: new THREE.Vector3(sx - 0.35, sy + 1.24, sz + 0.35), off: [-150, -68], click: 'toggle_door' },
      ];
    }
    if (state.selected === 'driver') {
      const dp = driver.group.position;
      return [
        { k: 'Face', v: 'Front Pose 0° · Unmasked', anchor: new THREE.Vector3(dp.x, dp.y + 1.32, dp.z + 0.08), off: [130, -56], click: null },
        { k: 'Upper Cloth', v: `${state.hoodieColorName} Hoodie`, anchor: new THREE.Vector3(dp.x + 0.12, dp.y + 0.92, dp.z + 0.12), off: [155, -4], click: null },
        { k: 'Lower Cloth', v: 'Charcoal Slim Jeans', anchor: new THREE.Vector3(dp.x + 0.08, dp.y + 0.42, dp.z + 0.06), off: [148, 52], click: null },
        { k: 'Footwear', v: 'White Sneakers', anchor: new THREE.Vector3(dp.x - 0.06, dp.y + 0.08, dp.z + 0.10), off: [-145, -18], click: null },
      ];
    }
    if (state.selected === 'pedestrian') {
      const pp = pedestrian.group.position;
      return [
        { k: 'Face / Mask', v: 'Surgical Mask · Front', anchor: new THREE.Vector3(pp.x, pp.y + 1.56, pp.z + 0.1), off: [-150, -62], click: null },
        { k: 'Upper Cloth', v: 'Amber Puffer Jacket', anchor: new THREE.Vector3(pp.x + 0.15, pp.y + 1.10, pp.z), off: [150, -18], click: null },
        { k: 'Lower Cloth', v: 'Navy Denim Jeans', anchor: new THREE.Vector3(pp.x + 0.08, pp.y + 0.46, pp.z), off: [145, 48], click: null },
        { k: 'Accessory', v: 'Black Backpack', anchor: new THREE.Vector3(pp.x - 0.08, pp.y + 1.10, pp.z - 0.22), off: [-155, 20], click: null },
      ];
    }
    if (state.selected === 'sedan') {
      const sp = sedan.position;
      return [
        { k: 'Class', v: 'Honda Civic · Sedan', anchor: new THREE.Vector3(sp.x, sp.y + 1.08, sp.z), off: [0, -86], click: null },
        { k: 'Paint', v: 'Crimson Red · Gloss', anchor: new THREE.Vector3(sp.x + 0.1, sp.y + 0.56, sp.z + 0.55), off: [135, 38], click: null },
        { k: 'Plate', v: 'DL-01-CV · OCR 99.5%', anchor: new THREE.Vector3(sp.x - 1.44, sp.y + 0.38, sp.z), off: [-130, 48], click: null },
      ];
    }
    return [
      { k: 'Signal', v: 'Traffic Light · Green', anchor: new THREE.Vector3(4.08, 2.40, -1.82), off: [-145, -36], click: null },
      { k: 'Mount', v: 'Cantilever Pole · Clear', anchor: new THREE.Vector3(5.15, 1.55, -1.95), off: [-135, 58], click: null },
    ];
  }

  let labelEls = [];
  function rebuildCalloutDOM() {
    const items = getActiveCallouts();
    svgLayer.innerHTML = '';
    labelsLayer.innerHTML = '';
    labelEls = items.map((item) => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      line.setAttribute('fill', 'none');
      line.setAttribute('stroke', 'rgba(255,255,255,0.82)');
      line.setAttribute('stroke-width', '1.25');
      const dotOuter = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dotOuter.setAttribute('r', '6');
      dotOuter.setAttribute('fill', 'rgba(56,189,248,0.22)');
      dotOuter.setAttribute('stroke', '#ffffff');
      dotOuter.setAttribute('stroke-width', '1.4');
      const dotInner = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dotInner.setAttribute('r', '2.2');
      dotInner.setAttribute('fill', '#38bdf8');
      svgLayer.append(line, dotOuter, dotInner);

      const el = document.createElement('div');
      el.className = 'hp-pin-label';
      el.innerHTML = `<span class="hp-pin-k">${item.k}</span><span class="hp-pin-v">${item.v}</span>`;
      if (item.click === 'toggle_door') {
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleDriverExit();
        });
      }
      labelsLayer.appendChild(el);
      return { line, dotOuter, dotInner, el };
    });
  }

  function updateHUDText() {
    const titles = {
      floating_car: ['Toyota RAV4 · SUV', state.driverExited ? 'Door open — click Driver to inspect clothing & face attributes' : 'Click the floating car to swing the door open & exit the driver'],
      driver:       ['Driver · Person Attributes', 'Inspecting Upper Cloth, Lower Cloth, Face Pose & Footwear'],
      pedestrian:   ['Crosswalk Pedestrian', 'Inspecting Masked Face, Amber Jacket, Navy Jeans & Backpack'],
      sedan:        ['Honda Civic · Sedan', 'Moving traffic vehicle with OCR plate & color classification'],
      signal:       ['Traffic Light Signal', 'Overhead signal detection & active state classification'],
    };
    const [t, s] = titles[state.selected] || titles.floating_car;
    if (titleEl) titleEl.textContent = t;
    if (subEl) subEl.textContent = s;
    if (swatchLabel) swatchLabel.textContent = state.selected === 'driver' ? 'Upper Cloth Color' : 'Paint Color';
    if (doorBtn) doorBtn.textContent = state.driverExited ? 'Board Driver Inside ←' : 'Open Door / Exit Driver →';

    document.querySelectorAll('#why-quick-chips .hp-nav-item').forEach((b) => {
      b.classList.toggle('active', b.dataset.ent === state.selected);
    });
    rebuildCalloutDOM();
  }

  function toggleDriverExit(forceState = null) {
    state.driverExited = forceState !== null ? forceState : !state.driverExited;
    if (state.driverExited) {
      selectEntity('driver', false);
    } else {
      selectEntity('floating_car', false);
    }
  }

  function selectEntity(id, focusCam = true) {
    if (id === 'driver' && !state.driverExited) {
      state.driverExited = true;
    }
    state.selected = id;
    if (focusCam && CAM_PRESETS[id]) {
      targetLook = CAM_PRESETS[id].look.clone();
      targetYaw = CAM_PRESETS[id].yaw;
      targetPitch = CAM_PRESETS[id].pitch;
      targetDist = CAM_PRESETS[id].dist;
    }
    updateHUDText();
  }

  // UI Controls
  document.querySelectorAll('#why-quick-chips .hp-nav-item').forEach((btn) => {
    btn.addEventListener('click', () => selectEntity(btn.dataset.ent, true));
  });

  if (doorBtn) {
    doorBtn.addEventListener('click', () => toggleDriverExit());
  }

  // High-Pass Swatch Color Picker (live updates Car Paint OR Driver Hoodie!)
  document.querySelectorAll('#hp-swatches .hp-swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('#hp-swatches .hp-swatch').forEach((s) => s.classList.remove('active'));
      sw.classList.add('active');
      const hex = sw.dataset.color;
      const name = sw.dataset.name;
      if (state.selected === 'driver') {
        driver.upperMat.color.set(hex);
        state.hoodieColorName = name;
      } else {
        suv.paintMat.color.set(hex);
        state.carColorName = name;
      }
      rebuildCalloutDOM();
    });
  });

  // Studio / Noon Lighting Switcher
  document.querySelectorAll('.hp-light-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.hp-light-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const noon = btn.dataset.light === 'daylight';
      shell.classList.toggle('is-daylight', noon);
      ambLight.intensity = noon ? 1.4 : 0.85;
      keyLight.intensity = noon ? 2.4 : 1.8;
      renderer.toneMappingExposure = noon ? 1.32 : 1.15;
    });
  });

  // Raycast Click & Smooth Drag-to-Orbit
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let isDown = false, moved = false, prevX = 0, prevY = 0;

  function pickAt(cx, cy) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointer.x = ((cx - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((cy - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickRoots.map((r) => r.obj), true);
    for (let i = 0; i < hits.length; i++) {
      const eid = hits[i].object?.userData?.entityId;
      if (eid) return eid;
    }
    return null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    isDown = true; moved = false; prevX = e.clientX; prevY = e.clientY;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (isDown) {
      const dx = e.clientX - prevX, dy = e.clientY - prevY;
      if (Math.hypot(dx, dy) > 4) moved = true;
      targetYaw -= dx * 0.006;
      targetPitch = Math.max(0.14, Math.min(0.68, targetPitch + dy * 0.004));
      prevX = e.clientX; prevY = e.clientY;
      return;
    }
    canvas.style.cursor = pickAt(e.clientX, e.clientY) ? 'pointer' : 'grab';
  });
  window.addEventListener('pointerup', (e) => {
    if (isDown && !moved && e.target === canvas) {
      const eid = pickAt(e.clientX, e.clientY);
      if (eid === 'floating_car') {
        toggleDriverExit();
      } else if (eid) {
        selectEntity(eid, true);
      }
    }
    isDown = false;
  });

  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { visible = entries[0]?.isIntersecting ?? true; }, { threshold: 0.02 }).observe(shell);
  }

  function resize() {
    const w = shell.clientWidth || 1000;
    const h = shell.clientHeight || 560;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  updateHUDText();

  const clock = new THREE.Clock();
  const proj = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden || !visible) return;
    const t = clock.getElapsedTime();

    // 1. Floating SUV hover + gentle glow pulse + door swing + driver smooth exit!
    const floatY = 0.42 + Math.sin(t * 1.9) * 0.08;
    suv.group.position.y = floatY;
    suv.hoverRing.scale.setScalar(1 + Math.sin(t * 2.8) * 0.035);

    const targetExit = state.driverExited ? 1 : 0;
    state.exitProgress += (targetExit - state.exitProgress) * 0.07;

    const targetDoor = state.driverExited ? 1.08 : Math.max(0, state.exitProgress * 1.15);
    suv.doorPivot.rotation.y += (targetDoor - suv.doorPivot.rotation.y) * 0.1;

    // Driver moves smoothly from seated inside cabin -> standing proudly outside beside turntable!
    const inX = -0.58, inY = floatY + 0.14, inZ = 0.50;
    const outX = 0.25, outY = 0.02, outZ = 1.95;
    driver.group.position.set(
      inX + (outX - inX) * state.exitProgress,
      inY + (outY - inY) * state.exitProgress,
      inZ + (outZ - inZ) * state.exitProgress
    );
    const walkAmp = Math.abs(targetExit - state.exitProgress) > 0.03 ? Math.sin(t * 12) * 0.34 : 0;
    driver.limbs.legL.rotation.x = walkAmp;
    driver.limbs.legR.rotation.x = -walkAmp;
    driver.limbs.armL.rotation.x = -walkAmp * 0.65;
    driver.limbs.armR.rotation.x = walkAmp * 0.65;

    // 2. Pedestrian subtle crosswalk walk
    const pz = 0.1 + Math.sin(t * 0.7) * 0.75;
    pedestrian.group.position.z = pz;
    pedestrian.group.rotation.y = Math.cos(t * 0.7) > 0 ? 0 : Math.PI;
    const pStride = Math.sin(t * 3.5) * 0.30;
    pedestrian.limbs.legL.rotation.x = pStride;
    pedestrian.limbs.legR.rotation.x = -pStride;
    pedestrian.limbs.armL.rotation.x = -pStride * 0.55;
    pedestrian.limbs.armR.rotation.x = pStride * 0.55;

    // 3. Secondary sedan smooth cruise
    sedan.position.x = 1.1 + Math.sin(t * 0.45) * 1.8;

    // 4. Smooth damped camera orbit
    curLook.lerp(targetLook, 0.07);
    curYaw += (targetYaw - curYaw) * 0.07;
    curPitch += (targetPitch - curPitch) * 0.07;
    curDist += (targetDist - curDist) * 0.07;
    const responsiveDist = camera.aspect < 1.2 ? curDist * 1.28 : curDist;

    camera.position.x = curLook.x + Math.sin(curYaw) * Math.cos(curPitch) * responsiveDist;
    camera.position.y = curLook.y + Math.sin(curPitch) * responsiveDist + 0.3;
    camera.position.z = curLook.z + Math.cos(curYaw) * Math.cos(curPitch) * responsiveDist;
    camera.lookAt(curLook);

    // 5. Project 1px SVG High-Pass Callout Leader Lines in real-time!
    const w = shell.clientWidth;
    const h = shell.clientHeight;
    const callouts = getActiveCallouts();
    const scaleOff = w < 680 ? 0.56 : 1.0;

    for (let i = 0; i < callouts.length && i < labelEls.length; i++) {
      const c = callouts[i];
      const ui = labelEls[i];
      proj.copy(c.anchor).project(camera);
      if (proj.z >= 1) {
        ui.el.style.opacity = '0';
        ui.line.setAttribute('opacity', '0');
        ui.dotOuter.setAttribute('opacity', '0');
        ui.dotInner.setAttribute('opacity', '0');
        continue;
      }
      const ax = (proj.x * 0.5 + 0.5) * w;
      const ay = (-proj.y * 0.5 + 0.5) * h;
      const lx = Math.max(92, Math.min(w - 92, ax + c.off[0] * scaleOff));
      const ly = Math.max(66, Math.min(h - 92, ay + c.off[1] * scaleOff));

      // Crisp orthogonal bent leader line just like High Pass!
      const elbowX = Math.abs(c.off[0]) > 40 ? ax + (lx - ax) * 0.35 : ax;
      const elbowY = Math.abs(c.off[0]) > 40 ? ly : ay + (ly - ay) * 0.5;
      const endY = ly > ay ? ly - 16 : ly + 16;

      ui.line.setAttribute('points', `${ax.toFixed(1)},${ay.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${lx.toFixed(1)},${endY.toFixed(1)}`);
      ui.line.setAttribute('opacity', '1');
      ui.dotOuter.setAttribute('cx', ax.toFixed(1));
      ui.dotOuter.setAttribute('cy', ay.toFixed(1));
      ui.dotOuter.setAttribute('opacity', '1');
      ui.dotInner.setAttribute('cx', ax.toFixed(1));
      ui.dotInner.setAttribute('cy', ay.toFixed(1));
      ui.dotInner.setAttribute('opacity', '1');

      ui.el.style.left = `${lx.toFixed(1)}px`;
      ui.el.style.top = `${ly.toFixed(1)}px`;
      ui.el.style.opacity = '1';
    }

    renderer.render(scene, camera);
  }
  animate();
}
