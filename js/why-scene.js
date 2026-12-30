import * as THREE from 'https://esm.sh/three@0.170.0';

// Helper: crisp glowing 3D corner-bracket bounding box (zero GC per frame)
function createCornerBox(color = 0x38bdf8) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(48 * 3), 3));
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 });
  const lines = new THREE.LineSegments(geo, mat);
  lines.visible = false;
  lines.setColor = (hex) => mat.color.setHex(hex);
  lines.fitToObject = (obj) => {
    const box = new THREE.Box3().setFromObject(obj);
    box.expandByScalar(0.08);
    const pos = geo.attributes.position.array;
    const { min, max } = box;
    const lx = (max.x - min.x) * 0.24;
    const ly = (max.y - min.y) * 0.24;
    const lz = (max.z - min.z) * 0.24;
    let i = 0;
    const seg = (x1, y1, z1, x2, y2, z2) => {
      pos[i++] = x1; pos[i++] = y1; pos[i++] = z1;
      pos[i++] = x2; pos[i++] = y2; pos[i++] = z2;
    };
    for (let cx = 0; cx <= 1; cx++) {
      for (let cy = 0; cy <= 1; cy++) {
        for (let cz = 0; cz <= 1; cz++) {
          const x = cx ? max.x : min.x;
          const y = cy ? max.y : min.y;
          const z = cz ? max.z : min.z;
          seg(x, y, z, x + (cx ? -lx : lx), y, z);
          seg(x, y, z, x, y + (cy ? -ly : ly), z);
          seg(x, y, z, x, y, z + (cz ? -lz : lz));
        }
      }
    }
    geo.attributes.position.needsUpdate = true;
    return box;
  };
  return lines;
}

// Helper: create articulated human figure with distinct upper cloth, lower cloth, face & accessories
function createPersonMesh({ upperHex, lowerHex, skinHex = 0xf1c29b, shoeHex = 0xf8fafc, hairHex = 0x1e293b, backpackHex = null, masked = false }) {
  const g = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.48 });
  const upperMat = new THREE.MeshStandardMaterial({ color: upperHex, roughness: 0.42 });
  const lowerMat = new THREE.MeshStandardMaterial({ color: lowerHex, roughness: 0.55 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeHex, roughness: 0.4 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.65 });

  // Head + Hair + Eyes + Optional Mask (Face details!)
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.46;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 18), skinMat);
  headGroup.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.172, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.y = 0.025;
  hair.rotation.x = -0.15;
  headGroup.add(hair);

  // Eyes (facing +Z)
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeMat);
  eyeL.position.set(-0.055, 0.02, 0.148);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.055;
  headGroup.add(eyeL, eyeR);

  if (masked) {
    const mask = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.10, 0.09),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 })
    );
    mask.position.set(0, -0.05, 0.125);
    headGroup.add(mask);
  }
  g.add(headGroup);

  // Upper Clothing (Torso + Arms)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.175, 0.36, 8, 14), upperMat);
  torso.position.y = 1.01;
  g.add(torso);

  const armGeo = new THREE.CapsuleGeometry(0.055, 0.34, 6, 10);
  const armL = new THREE.Mesh(armGeo, upperMat);
  armL.position.set(-0.24, 1.0, 0);
  armL.rotation.z = 0.12;
  const armR = new THREE.Mesh(armGeo, upperMat);
  armR.position.set(0.24, 1.0, 0);
  armR.rotation.z = -0.12;
  g.add(armL, armR);

  // Optional Backpack accessory
  if (backpackHex !== null) {
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.34, 0.14),
      new THREE.MeshStandardMaterial({ color: backpackHex, roughness: 0.5 })
    );
    pack.position.set(0, 1.04, -0.18);
    g.add(pack);
  }

  // Lower Clothing (Legs + Shoes)
  const legGeo = new THREE.CapsuleGeometry(0.072, 0.42, 6, 10);
  const legL = new THREE.Mesh(legGeo, lowerMat);
  legL.position.set(-0.09, 0.42, 0);
  const legR = new THREE.Mesh(legGeo, lowerMat);
  legR.position.set(0.09, 0.42, 0);
  g.add(legL, legR);

  const shoeGeo = new THREE.BoxGeometry(0.11, 0.08, 0.22);
  const shoeL = new THREE.Mesh(shoeGeo, shoeMat);
  shoeL.position.set(-0.09, 0.06, 0.04);
  const shoeR = new THREE.Mesh(shoeGeo, shoeMat);
  shoeR.position.set(0.09, 0.06, 0.04);
  g.add(shoeL, shoeR);

  return { group: g, limbs: { legL, legR, armL, armR, headGroup } };
}

// Helper: Sculpted Floating Cobalt SUV with transparent glass cabin + hinged door + person inside!
function createFloatingSUV() {
  const car = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0060f8, metalness: 0.48, roughness: 0.24 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x081a44, metalness: 0.35, roughness: 0.4 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd, transparent: true, opacity: 0.32, roughness: 0.12, metalness: 0.1,
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

  // Lower sculpted chassis
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.56, 1.32), bodyMat);
  base.position.y = 0.52;
  car.add(base);

  // Hood slope + bumper accents
  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.16, 1.28), bodyMat);
  hood.position.set(0.86, 0.82, 0);
  hood.rotation.z = -0.09;
  car.add(hood);

  // Interior floor & seat so the person inside is clearly visible!
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 1.12), trimMat);
  floor.position.set(-0.15, 0.62, 0);
  car.add(floor);
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.44), trimMat);
  seatBack.position.set(-0.46, 0.96, 0.16);
  car.add(seatBack);

  // Cabin Pillars & Roof (open transparent sides so you clearly see the driver inside!)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.09, 1.18), bodyMat);
  roof.position.set(-0.22, 1.46, 0);
  car.add(roof);

  const pillarGeo = new THREE.BoxGeometry(0.08, 0.66, 0.08);
  [[-0.86, 1.12, 0.54], [-0.86, 1.12, -0.54], [0.42, 1.12, 0.54], [0.42, 1.12, -0.54]].forEach(([px, py, pz]) => {
    const p = new THREE.Mesh(pillarGeo, trimMat);
    p.position.set(px, py, pz);
    car.add(p);
  });

  // Translucent Windshield + Rear Glass
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.68), glassMat);
  frontGlass.position.set(0.46, 1.12, 0);
  frontGlass.rotation.y = Math.PI / 2;
  frontGlass.rotation.x = -0.18;
  car.add(frontGlass);

  const backSideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.58, 0.04), glassMat);
  backSideGlass.position.set(-0.22, 1.12, -0.56);
  car.add(backSideGlass);

  // Animated Front Side Door (hinged at front-right corner z=+0.64 so it swings open when clicked!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.42, 0.65, 0.64);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.44, 0.06), bodyMat);
  doorPanel.position.set(-0.48, -0.12, 0);
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.46, 0.03), glassMat);
  doorGlass.position.set(-0.48, 0.34, 0);
  doorPivot.add(doorPanel, doorGlass);
  car.add(doorPivot);

  // Headlights, Taillights & License Plate
  const hlGeo = new THREE.BoxGeometry(0.06, 0.14, 0.28);
  const hl1 = new THREE.Mesh(hlGeo, glowMat); hl1.position.set(1.33, 0.58, 0.42);
  const hl2 = new THREE.Mesh(hlGeo, glowMat); hl2.position.set(1.33, 0.58, -0.42);
  const tl1 = new THREE.Mesh(hlGeo, tailMat); tl1.position.set(-1.33, 0.60, 0.42);
  const tl2 = new THREE.Mesh(hlGeo, tailMat); tl2.position.set(-1.33, 0.60, -0.42);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.13, 0.42), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  plate.position.set(1.34, 0.38, 0);
  car.add(hl1, hl2, tl1, tl2, plate);

  // Wheels + Glowing Floating Hover Halo Rings!
  const tireGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.20, 18);
  tireGeo.rotateX(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
  const rimGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.22, 12);
  rimGeo.rotateX(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.6, roughness: 0.2 });

  [[-0.82, 0.28, 0.65], [0.82, 0.28, 0.65], [-0.82, 0.28, -0.65], [0.82, 0.28, -0.65]].forEach(([wx, wy, wz]) => {
    const tire = new THREE.Mesh(tireGeo, tireMat); tire.position.set(wx, wy, wz); car.add(tire);
    const rim = new THREE.Mesh(rimGeo, rimMat); rim.position.set(wx, wy, wz); car.add(rim);
  });

  // Underbody subtle anti-gravity glow ring so it looks unmistakably floating!
  const hoverRing = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.32, 42),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38, side: THREE.DoubleSide })
  );
  hoverRing.rotation.x = -Math.PI / 2;
  hoverRing.position.y = -0.18;
  car.add(hoverRing);

  return { group: car, doorPivot, hoverRing };
}

// Helper: Secondary Traffic Sedan (Crimson Red)
function createSedan() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.42, roughness: 0.26 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.7, roughness: 0.15 });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.44, 1.06), bodyMat);
  lower.position.y = 0.42;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.38, 0.94), bodyMat);
  cabin.position.set(-0.1, 0.80, 0);
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.28, 0.98), glassMat);
  win.position.set(-0.1, 0.81, 0);
  const hl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.10, 0.88), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  hl.position.set(1.08, 0.46, 0);
  g.add(lower, cabin, win, hl);

  const tireGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.16, 14);
  tireGeo.rotateX(Math.PI / 2);
  const tireMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  [[-0.64, 0.22, 0.54], [0.64, 0.22, 0.54], [-0.64, 0.22, -0.54], [0.64, 0.22, -0.54]].forEach(([wx, wy, wz]) => {
    const t = new THREE.Mesh(tireGeo, tireMat); t.position.set(wx, wy, wz); g.add(t);
  });
  return g;
}

// Helper: Traffic Signal Pole
function createTrafficLight() {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.55, roughness: 0.35 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.9, 10), poleMat);
  pole.position.y = 1.45;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.08), poleMat);
  arm.position.set(-0.52, 2.78, 0);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, 0.22), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }));
  box.position.set(-0.96, 2.48, 0);
  g.add(pole, arm, box);

  const red = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), new THREE.MeshBasicMaterial({ color: 0x450a0a }));
  red.position.set(-0.96, 2.68, 0.11);
  const amb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), new THREE.MeshBasicMaterial({ color: 0x451a03 }));
  amb.position.set(-0.96, 2.48, 0.11);
  const grn = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 10), new THREE.MeshBasicMaterial({ color: 0x10b981 }));
  grn.position.set(-0.96, 2.28, 0.11);
  g.add(red, amb, grn);

  return { group: g, lights: { red, amb, grn } };
}

export function initWhyScene() {
  const shell = document.getElementById('why-scene-shell');
  const canvas = document.getElementById('why-scene-canvas');
  const card = document.getElementById('why-spec-card');
  const chipsWrap = document.getElementById('why-quick-chips');
  if (!shell || !canvas || !card) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 4 / 3.3, 0.1, 60);
  camera.position.set(1.2, 4.3, 8.2);
  camera.lookAt(0, 0.65, 0.2);

  // Clean high-contrast studio lighting matching #why-us deep-navy indigo gradient
  scene.add(new THREE.AmbientLight(0xdbeafe, 1.05));
  const key = new THREE.DirectionalLight(0xffffff, 1.55);
  key.position.set(6, 10, 7);
  scene.add(key);
  const cyanRim = new THREE.DirectionalLight(0x38bdf8, 1.1);
  cyanRim.position.set(-7, 5, -5);
  scene.add(cyanRim);

  // ==================== TRAFFIC ENVIRONMENT ====================
  const envGroup = new THREE.Group();
  scene.add(envGroup);

  // Asphalt Road Platform
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.16, 6.2),
    new THREE.MeshStandardMaterial({ color: 0x0b1a3d, roughness: 0.72, metalness: 0.12 })
  );
  road.position.y = -0.08;
  envGroup.add(road);

  // Sidewalk Strip along back-right
  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 0.24, 1.65),
    new THREE.MeshStandardMaterial({ color: 0x162d5e, roughness: 0.6 })
  );
  sidewalk.position.set(0, 0.04, -2.25);
  envGroup.add(sidewalk);

  // Subtle cobalt technical grid lines on road
  const grid = new THREE.GridHelper(11, 20, 0x38bdf8, 0x17326b);
  grid.position.y = 0.01;
  grid.material.opacity = 0.35;
  grid.material.transparent = true;
  envGroup.add(grid);

  // Dashed lane divider
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 });
  for (let x = -4.2; x <= 4.2; x += 1.35) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.09), stripeMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(x, 0.018, 0.62);
    envGroup.add(dash);
  }

  // Zebra Crosswalk stripes on right
  const zebraMat = new THREE.MeshBasicMaterial({ color: 0xe2eeff, transparent: true, opacity: 0.78 });
  for (let z = -1.15; z <= 2.35; z += 0.52) {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.24), zebraMat);
    bar.rotation.x = -Math.PI / 2;
    bar.position.set(2.35, 0.02, z);
    envGroup.add(bar);
  }

  // ==================== CLICKABLE INTERACTIVE ENTITIES ====================
  const interactables = [];

  function registerClickable(id, rootObj, specFn, accentHex) {
    rootObj.traverse((child) => {
      if (child.isMesh) child.userData.entityId = id;
    });
    const ent = { id, obj: rootObj, specFn, accentHex };
    interactables.push(ent);
    return ent;
  }

  // 1) FLOATING SUV WITH DRIVER INSIDE
  const floatingSuv = createFloatingSUV();
  floatingSuv.group.position.set(-1.35, 0.48, 0.55);
  scene.add(floatingSuv.group);

  // Driver Person (starts seated inside the Floating SUV, smoothly steps OUT when car is clicked!)
  const driver = createPersonMesh({
    upperHex: 0x10b981, // Emerald Hoodie
    lowerHex: 0x1e293b, // Charcoal Trousers
    shoeHex: 0xffffff,
    masked: false,
  });
  driver.group.scale.setScalar(0.84);
  driver.group.position.set(-1.55, 0.58, 0.70);
  scene.add(driver.group);

  let driverExited = false;
  let exitProgress = 0; // 0 = seated inside floating car, 1 = standing outside beside car!

  registerClickable('floating_car', floatingSuv.group, () => ({
    badge: 'VEHICLE · FLOATING SUV',
    title: 'Toyota RAV4 Hybrid',
    accent: '#38bdf8',
    actionText: driverExited
      ? 'Driver exited! Click Driver to inspect or click SUV to board'
      : 'Click Floating SUV to open door & bring person outside',
    rows: [
      ['Object Class', 'SUV (Floating Unit)'],
      ['Make / Model', 'Toyota RAV4'],
      ['Exterior Color', 'Electric Cobalt Blue'],
      ['License Plate (OCR)', 'HV-26-AI'],
      ['Cabin State', driverExited ? 'Door Open · Driver Exited' : '1 Person Inside Cabin'],
      ['Box Precision', '99.7% IoU Verified'],
    ],
  }), 0x38bdf8);

  registerClickable('driver', driver.group, () => ({
    badge: 'PERSON · DRIVER ATTRIBUTES',
    title: driverExited ? 'Driver (Stepped Outside)' : 'Driver (Inside Cabin)',
    accent: '#10b981',
    rows: [
      ['Upper Clothing', 'Emerald Green Hoodie'],
      ['Lower Clothing', 'Charcoal Slim Trousers'],
      ['Face / Head Pose', 'Front View (0°) · Unmasked'],
      ['Footwear', 'White Sneakers'],
      ['State', driverExited ? 'Standing Outside Vehicle' : 'Seated Inside SUV'],
      ['Attribute Conf.', '99.5% Verified'],
    ],
  }), 0x10b981);

  // 2) CROSSWALK PEDESTRIAN (Amber Jacket, Navy Jeans, Backpack, Masked Face)
  const pedestrian = createPersonMesh({
    upperHex: 0xf59e0b,   // Amber Jacket
    lowerHex: 0x1d4ed8,   // Navy Jeans
    backpackHex: 0x0f172a, // Black Backpack
    masked: true,
  });
  pedestrian.group.position.set(2.35, 0.02, -0.35);
  scene.add(pedestrian.group);

  registerClickable('pedestrian', pedestrian.group, () => ({
    badge: 'PERSON · PEDESTRIAN',
    title: 'Crosswalk Pedestrian',
    accent: '#f59e0b',
    rows: [
      ['Upper Clothing', 'Amber Puffer Jacket'],
      ['Lower Clothing', 'Royal Blue Denim Jeans'],
      ['Face / Mask', 'Front View · Blue Surgical Mask'],
      ['Accessories', 'Black Backpack · White Sneakers'],
      ['Zone', 'Zebra Crosswalk · Moving'],
      ['Attribute Conf.', '99.6% Verified'],
    ],
  }), 0xf59e0b);

  // 3) SECONDARY RED SEDAN ON TRAFFIC LANE
  const sedan = createSedan();
  sedan.position.set(0.65, 0.0, -0.82);
  sedan.rotation.y = Math.PI; // Facing left along opposite lane
  scene.add(sedan);

  registerClickable('sedan', sedan, () => ({
    badge: 'VEHICLE · SEDAN',
    title: 'Honda Civic Sedan',
    accent: '#fb7185',
    rows: [
      ['Object Class', 'Car / Sedan'],
      ['Make / Model', 'Honda Civic'],
      ['Exterior Color', 'Crimson Red'],
      ['License Plate (OCR)', 'DL-01-CV'],
      ['Lane / Heading', 'Westbound · Moving'],
      ['Box Precision', '99.5% IoU Verified'],
    ],
  }), 0xf43f5e);

  // 4) TRAFFIC LIGHT SIGNAL
  const signal = createTrafficLight();
  signal.group.position.set(3.55, 0.14, -1.85);
  scene.add(signal.group);

  registerClickable('signal', signal.group, () => ({
    badge: 'INFRASTRUCTURE · SIGNAL',
    title: 'Traffic Light Signal',
    accent: '#818cf8',
    rows: [
      ['Object Class', 'Traffic Light'],
      ['Signal State', 'Green · Go'],
      ['Mount Type', 'Roadside Cantilever Pole'],
      ['Visibility', 'Unoccluded · Clear'],
      ['Detection Conf.', '99.4% Verified'],
    ],
  }), 0x818cf8);

  // 3D Bounding Box Highlight Helpers (Selected + Hover)
  const selectedBox = createCornerBox(0x38bdf8);
  const hoverBox = createCornerBox(0xfacc15);
  scene.add(selectedBox, hoverBox);

  // ==================== SELECTION & FLOATING SPEC CARD ====================
  let selectedId = 'floating_car';
  let hoveredId = null;

  function renderSpecCard(ent) {
    const data = ent.specFn();
    card.innerHTML = `
      <div class="why-spec-head">
        <span class="why-spec-badge" style="color:${data.accent};border-color:${data.accent}55;background:${data.accent}1a">${data.badge}</span>
        <button type="button" class="why-spec-close" aria-label="Close inspector">×</button>
      </div>
      <div class="why-spec-title">${data.title}</div>
      <div class="why-spec-grid">
        ${data.rows.map(([k, v]) => `<div class="why-spec-row"><span>${k}</span><strong>${v}</strong></div>`).join('')}
      </div>
      ${data.actionText ? `<div class="why-spec-tip">▸ ${data.actionText}</div>` : ''}
    `;
    card.classList.add('is-open');
    card.querySelector('.why-spec-close')?.addEventListener('click', (e) => {
      e.stopPropagation();
      selectedId = null;
      selectedBox.visible = false;
      card.classList.remove('is-open');
      syncChips();
    });
  }

  function syncChips() {
    if (!chipsWrap) return;
    chipsWrap.querySelectorAll('.why-chip-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.ent === selectedId);
    });
  }

  function selectEntity(id, toggleCarExit = false) {
    const ent = interactables.find((e) => e.id === id);
    if (!ent) return;
    if (id === 'floating_car' && toggleCarExit) {
      driverExited = !driverExited;
    }
    selectedId = id;
    selectedBox.setColor(ent.accentHex);
    selectedBox.visible = true;
    renderSpecCard(ent);
    syncChips();
  }

  // Quick-select chips at bottom of viewport
  if (chipsWrap) {
    chipsWrap.querySelectorAll('.why-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.ent;
        selectEntity(id, id === 'floating_car');
      });
    });
  }

  // ==================== RAYCASTING + ORBIT CONTROLS ====================
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let isDown = false, moved = false, prevX = 0, prevY = 0;
  let targetYaw = 0.14, targetPitch = 0.44, curYaw = 0.14, curPitch = 0.44;

  function pickAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactables.map((e) => e.obj), true);
    for (let i = 0; i < hits.length; i++) {
      const eid = hits[i].object?.userData?.entityId;
      if (eid) return eid;
    }
    return null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    isDown = true;
    moved = false;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (isDown) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      if (Math.hypot(dx, dy) > 4) moved = true;
      targetYaw -= dx * 0.0065;
      targetPitch = Math.max(0.20, Math.min(0.82, targetPitch + dy * 0.0045));
      prevX = e.clientX;
      prevY = e.clientY;
      return;
    }
    const eid = pickAt(e.clientX, e.clientY);
    hoveredId = eid;
    canvas.style.cursor = eid ? 'pointer' : 'grab';
    if (eid && eid !== selectedId) {
      const ent = interactables.find((x) => x.id === eid);
      if (ent) {
        hoverBox.setColor(0xfacc15);
        hoverBox.visible = true;
        hoverBox.fitToObject(ent.obj);
      }
    } else {
      hoverBox.visible = false;
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (isDown && !moved && e.target === canvas) {
      const eid = pickAt(e.clientX, e.clientY);
      if (eid) {
        selectEntity(eid, eid === 'floating_car');
      }
    }
    isDown = false;
  });

  // Visibility pause (zero CPU when offscreen)
  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { visible = entries[0]?.isIntersecting ?? true; }, { threshold: 0.02 }).observe(shell);
  }

  function resize() {
    const w = shell.clientWidth || 540;
    const h = shell.clientHeight || 440;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // Initial selection shows Floating Car specs cleanly
  selectEntity('floating_car', false);

  const clock = new THREE.Clock();
  const projVec = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden || !visible) return;
    const t = clock.getElapsedTime();

    // 1. Floating SUV smooth hover + hover halo pulse + door swing!
    const floatY = 0.44 + Math.sin(t * 2.0) * 0.09;
    floatingSuv.group.position.y = floatY;
    floatingSuv.hoverRing.scale.setScalar(1 + Math.sin(t * 3.0) * 0.04);

    // Smooth driver exit interpolation (0 inside cabin -> 1 standing outside on road!)
    const targetExit = driverExited ? 1 : 0;
    exitProgress += (targetExit - exitProgress) * 0.07;

    // Door swings smoothly open during exit/entry, stays slightly ajar when exited
    const doorOpen = driverExited ? 1.05 : Math.max(0, exitProgress * 1.15);
    floatingSuv.doorPivot.rotation.y += (doorOpen - floatingSuv.doorPivot.rotation.y) * 0.1;

    // Position driver smoothly from seated inside cabin -> standing outside beside car!
    const inX = -1.52, inY = floatY + 0.08, inZ = 0.66;
    const outX = -0.95, outY = 0.02, outZ = 2.05;
    driver.group.position.set(
      inX + (outX - inX) * exitProgress,
      inY + (outY - inY) * exitProgress,
      inZ + (outZ - inZ) * exitProgress
    );
    // Slight walking leg stride while exiting/entering
    const walking = Math.abs(targetExit - exitProgress) > 0.03 ? Math.sin(t * 11) * 0.35 : 0;
    driver.limbs.legL.rotation.x = walking;
    driver.limbs.legR.rotation.x = -walking;
    driver.limbs.armL.rotation.x = -walking * 0.7;
    driver.limbs.armR.rotation.x = walking * 0.7;

    // 2. Pedestrian gentle crosswalk walk
    const pz = -0.35 + Math.sin(t * 0.8) * 0.65;
    pedestrian.group.position.z = pz;
    pedestrian.group.rotation.y = Math.cos(t * 0.8) > 0 ? 0 : Math.PI;
    const stride = Math.sin(t * 3.8) * 0.32;
    pedestrian.limbs.legL.rotation.x = stride;
    pedestrian.limbs.legR.rotation.x = -stride;
    pedestrian.limbs.armL.rotation.x = -stride * 0.6;
    pedestrian.limbs.armR.rotation.x = stride * 0.6;

    // 3. Secondary Red Sedan smooth lane cruise
    sedan.position.x = 0.65 + Math.sin(t * 0.55) * 1.45;

    // 4. Camera smooth orbit
    curYaw += (targetYaw - curYaw) * 0.08;
    curPitch += (targetPitch - curPitch) * 0.08;
    const radius = camera.aspect < 1.1 ? 10.6 : 9.1;
    camera.position.x = Math.sin(curYaw) * Math.cos(curPitch) * radius;
    camera.position.y = Math.sin(curPitch) * radius + 0.55;
    camera.position.z = Math.cos(curYaw) * Math.cos(curPitch) * radius;
    camera.lookAt(0.1, 0.7, 0.15);

    // 5. Keep selected 3D corner box & floating attribute card synced smoothly!
    if (selectedId) {
      const ent = interactables.find((x) => x.id === selectedId);
      if (ent) {
        const box = selectedBox.fitToObject(ent.obj);
        // Position floating attribute card softly near the selected object without going offscreen
        projVec.set((box.min.x + box.max.x) * 0.5, box.max.y + 0.2, (box.min.z + box.max.z) * 0.5).project(camera);
        if (projVec.z < 1 && shell.clientWidth > 460) {
          const sx = (projVec.x * 0.5 + 0.5) * shell.clientWidth;
          const sy = (-projVec.y * 0.5 + 0.5) * shell.clientHeight;
          const cw = card.offsetWidth || 246;
          const ch = card.offsetHeight || 195;
          const left = sx > shell.clientWidth * 0.52 ? Math.max(12, sx - cw - 18) : Math.min(shell.clientWidth - cw - 12, sx + 18);
          const top = Math.max(46, Math.min(shell.clientHeight - ch - 54, sy - ch * 0.35));
          card.style.left = `${left}px`;
          card.style.top = `${top}px`;
        }
      }
    }

    renderer.render(scene, camera);
  }
  animate();
}
