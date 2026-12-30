import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ==================== PROCEDURAL PBR TEXTURES (NORMAL / BUMP / ASPHALT / PLATE) ====================

function makeCanvasTex(size, drawFn, repeatX = 1, repeatY = 1, srgb = true) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  drawFn(c.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAsphaltMaps() {
  const albedo = makeCanvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#202631';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 24000; i++) {
      const v = 22 + Math.floor(Math.random() * 34);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 7})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, Math.random() * 2 + 1, Math.random() * 2 + 1);
    }
  }, 12, 12, true);

  const bump = makeCanvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 28000; i++) {
      const v = 30 + Math.floor(Math.random() * 195);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
  }, 12, 12, false);

  const roughness = makeCanvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#b8b8b8';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 32; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const r = 24 + Math.random() * 88;
      const g = ctx.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0, 'rgba(92,92,92,0.55)'); // slightly damp glossy patches catch sunlight!
      g.addColorStop(1, 'rgba(184,184,184,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }, 8, 8, false);

  return { albedo, bump, roughness };
}

function makePlateTexture(text) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 72;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 72);
  ctx.fillStyle = '#0047b3';
  ctx.fillRect(0, 0, 34, 72);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('HV', 17, 42);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 68);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 38px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 146, 38);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftMoteTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,244,220,0.9)');
  g.addColorStop(0.4, 'rgba(255,220,168,0.35)');
  g.addColorStop(1, 'rgba(255,220,168,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// Smooth volumetric headlight cone (fades gently on both ends, zero harsh edges)
function createBeamMaterial(colorHex = 0xffe6bd, opacity = 0.22) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fadeFar = smoothstep(0.0, 0.78, vUv.y);
        float fadeNear = smoothstep(1.0, 0.88, vUv.y);
        float rim = pow(abs(dot(vNormal, vViewDir)), 1.75);
        gl_FragColor = vec4(uColor, fadeFar * fadeFar * fadeNear * rim * uOpacity);
      }
    `,
  });
}

// Custom GLSL Atmospheric Sky Dome
function createSkyDome() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(0x162852) },
      uMidColor: { value: new THREE.Color(0x465278) },
      uHorizonColor: { value: new THREE.Color(0xe6a168) },
      uSunColor: { value: new THREE.Color(0xffe0ad) },
      uSunDir: { value: new THREE.Vector3(-0.74, 0.14, -0.66).normalize() },
      uSunIntensity: { value: 1.15 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uSunIntensity;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.22, h));
        sky = mix(sky, uTopColor, smoothstep(0.18, 0.78, h));
        float sunDot = max(dot(d, uSunDir), 0.0);
        sky += uSunColor * (pow(sunDot, 12.0) * 0.40 + pow(sunDot, 220.0) * 1.4) * uSunIntensity;
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  return { dome: new THREE.Mesh(new THREE.SphereGeometry(62, 32, 20), mat), mat };
}

// Crisp roadside traffic signal with real shadow casting
function createTrafficSignal() {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.32 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 3.6, 16), poleMat);
  pole.position.y = 1.8;
  pole.castShadow = true;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.08), poleMat);
  arm.position.set(-0.62, 3.42, 0);
  arm.castShadow = true;
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.78, 0.22), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.3 }));
  housing.position.set(-1.18, 3.08, 0);
  housing.castShadow = true;

  const grn = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 16), new THREE.MeshBasicMaterial({ color: 0x10b981 }));
  grn.position.set(-1.18, 2.86, 0.115);
  const amb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), new THREE.MeshBasicMaterial({ color: 0x451a03 }));
  amb.position.set(-1.18, 3.08, 0.115);
  const red = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), new THREE.MeshBasicMaterial({ color: 0x450a0a }));
  red.position.set(-1.18, 3.30, 0.115);
  g.add(pole, arm, housing, red, amb, grn);
  return g;
}

// ==================== MAIN PHOTOREAL PARKED SHOWROOM CONTROLLER ====================
export function initWhyScene() {
  const shell = document.getElementById('why-scene-shell');
  const canvas = document.getElementById('why-scene-canvas');
  const svgLayer = document.getElementById('hp-callout-svg');
  const labelsLayer = document.getElementById('hp-callout-labels');
  const titleEl = document.getElementById('hp-active-title');
  const subEl = document.getElementById('hp-active-sub');
  const swatchLabel = document.getElementById('hp-swatch-label');
  const actionBtn = document.getElementById('hp-door-btn');
  if (!shell || !canvas || !svgLayer || !labelsLayer) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x4b4852, 0.022);

  // Real HDR-quality PBR IBL Reflections from Three.js RoomEnvironment!
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = roomEnv;
  pmrem.dispose();

  const { dome: skyDome, mat: skyMat } = createSkyDome();
  scene.add(skyDome);

  const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 140);

  // Real Shadow-Casting Sun Key Light + Cool Sky Fill!
  const hemi = new THREE.HemisphereLight(0xc2d8ff, 0x3b2c20, 0.65);
  const sunLight = new THREE.DirectionalLight(0xffdfb0, 2.6);
  sunLight.position.set(-8, 7.5, -5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 32;
  sunLight.shadow.camera.left = -10;
  sunLight.shadow.camera.right = 10;
  sunLight.shadow.camera.top = 10;
  sunLight.shadow.camera.bottom = -10;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.radius = 3.5;

  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.9);
  rimLight.position.set(8, 5, 7);
  scene.add(hemi, sunLight, rimLight);

  // ==================== REALISTIC NORMAL/BUMP/ROUGHNESS GROUND ENVIRONMENT ====================
  const { albedo, bump, roughness } = createAsphaltMaps();
  const roadMat = new THREE.MeshStandardMaterial({
    map: albedo,
    bumpMap: bump,
    bumpScale: 0.04,
    roughnessMap: roughness,
    roughness: 0.78,
    metalness: 0.18,
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  scene.add(road);

  // Subtle High-Pass circular showroom bay ring under the parked Ferrari
  const bayRing = new THREE.Mesh(
    new THREE.RingGeometry(2.75, 2.83, 84),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.48, side: THREE.DoubleSide })
  );
  bayRing.rotation.x = -Math.PI / 2;
  bayRing.position.set(-0.2, 0.008, 0.0);
  scene.add(bayRing);

  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(3.05, 3.07, 84),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.20, side: THREE.DoubleSide })
  );
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.set(-0.2, 0.007, 0.0);
  scene.add(outerRing);

  // Crisp painted crosswalk beside the parked showcase bay
  const zebraMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85, metalness: 0.05 });
  for (let z = -3.4; z <= 3.0; z += 0.66) {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.26), zebraMat);
    bar.rotation.x = -Math.PI / 2;
    bar.position.set(3.55, 0.006, z);
    bar.receiveShadow = true;
    scene.add(bar);
  }

  // Subtle distant soft skyline silhouettes fading naturally into atmospheric fog
  const cityMat = new THREE.MeshStandardMaterial({ color: 0x1a253d, roughness: 0.9, metalness: 0.1, fog: true });
  for (let i = 0; i < 28; i++) {
    const bw = 2.0 + Math.random() * 2.8;
    const bh = 2.4 + Math.random() * 6.2;
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 3.0), cityMat);
    const angle = Math.PI + (i / 27 - 0.5) * Math.PI * 0.95;
    bldg.position.set(Math.sin(angle) * 44, bh * 0.5 - 0.2, Math.cos(angle) * 38 - 6);
    scene.add(bldg);
  }

  // Traffic signal standing at far corner of crosswalk
  const signal = createTrafficSignal();
  signal.position.set(4.55, 0, -2.55);
  scene.add(signal);

  // Subtle floating ambient dust motes (calm parked atmosphere!)
  const moteCount = 46;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 14;
    motePos[i * 3 + 1] = 0.35 + Math.random() * 2.8;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({ map: createSoftMoteTexture(), size: 0.14, transparent: true, opacity: 0.52, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  scene.add(motes);

  // ==================== LOAD REAL PHOTOREAL GLB MODELS (FERRARI 458 + RIGGED HUMAN) ====================
  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath('./js/vendor/draco/');
  const gltfLoader = new GLTFLoader();
  gltfLoader.setDRACOLoader(dracoLoader);
  const texLoader = new THREE.TextureLoader();

  const carPaintMat = new THREE.MeshPhysicalMaterial({
    color: 0x0052cc, // Human Vision Cobalt Blue default!
    metalness: 0.92,
    roughness: 0.36,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.25,
    roughness: 0.0,
    transmission: 0.85,
    transparent: true,
    opacity: 0.42,
  });
  const detailMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.22 });

  const carRoot = new THREE.Group();
  carRoot.position.set(-0.25, 0, 0.0);
  carRoot.rotation.y = Math.PI * 0.80; // Sleek FRONT 3/4 showroom hero angle facing camera!
  scene.add(carRoot);

  // Front volumetric headlight cones aligned with Ferrari facing -Z local!
  const beamMat = createBeamMaterial(0xffe6bd, 0.18);
  const beamGeo = new THREE.ConeGeometry(0.88, 4.8, 22, 1, true);
  beamGeo.rotateX(Math.PI / 2);
  beamGeo.translate(0, 0, -2.4);
  [-0.68, 0.68].forEach((bx) => {
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(bx, 0.62, -2.05);
    beam.rotation.x = 0.07;
    carRoot.add(beam);
  });

  // Crisp License Plate mounted cleanly on front bumper
  const plateMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.13),
    new THREE.MeshBasicMaterial({ map: makePlateTexture('HV-26-AI') })
  );
  plateMesh.position.set(0, 0.36, -2.32);
  plateMesh.rotation.y = Math.PI;
  carRoot.add(plateMesh);

  let carLoaded = false;
  let carModelRef = null;
  let personMixer = null;
  let personRoot = null;
  const clickRoots = [{ id: 'signal', obj: signal }];

  // Feathered soft contact shadow texture (zero visible rectangle seam on asphalt!)
  const softAoTex = makeCanvasTex(256, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.10, s / 2, s / 2, s * 0.49);
    g.addColorStop(0, 'rgba(4,8,18,0.82)');
    g.addColorStop(0.55, 'rgba(4,8,18,0.38)');
    g.addColorStop(1, 'rgba(4,8,18,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }, 1, 1, false);
  gltfLoader.load('./assets/models/ferrari.glb', (gltf) => {
    const carModel = gltf.scene.children[0];
    carModelRef = carModel;
    carModel.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.userData.entityId = 'car';
      }
    });

    const body = carModel.getObjectByName('body');
    if (body) body.material = carPaintMat;
    const glass = carModel.getObjectByName('glass');
    if (glass) glass.material = glassMat;
    ['rim_fl', 'rim_fr', 'rim_rl', 'rim_rr', 'trim'].forEach((n) => {
      const part = carModel.getObjectByName(n);
      if (part) part.material = detailMat;
    });

    // Seamless feathered AO contact shadow underneath Ferrari
    const aoShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 5.6),
      new THREE.MeshBasicMaterial({ map: softAoTex, transparent: true, depthWrite: false })
    );
    aoShadow.rotation.x = -Math.PI / 2;
    aoShadow.position.y = 0.012;
    aoShadow.renderOrder = 2;
    carModel.add(aoShadow);

    carRoot.add(carModel);
    clickRoots.push({ id: 'car', obj: carModel });
    carLoaded = true;
    rebuildCalloutDOM();
  });

  // Load Real Rigged Animated Human (`Soldier.glb`) standing beside the Ferrari!
  gltfLoader.load('./assets/models/Soldier.glb', (gltf) => {
    const model = gltf.scene;
    model.position.set(2.35, 0, 0.85);
    model.rotation.y = Math.PI * 1.12; // Heroic 3/4 FRONT pose facing camera!
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        child.userData.entityId = 'person';
      }
    });
    scene.add(model);
    personRoot = model;
    clickRoots.push({ id: 'person', obj: model });

    personMixer = new THREE.AnimationMixer(model);
    const idleClip = gltf.animations.find((c) => c.name === 'Idle') || gltf.animations[0];
    if (idleClip) {
      const act = personMixer.clipAction(idleClip);
      act.play();
    }
    rebuildCalloutDOM();
  });

  // ==================== LIGHTING PRESETS (GOLDEN / TWILIGHT / STUDIO) ====================
  const LIGHTING = {
    golden: {
      top: 0x162852, mid: 0x465278, horizon: 0xe6a168, sun: 0xffe0ad, sunInt: 1.15,
      fog: 0x625558, fogD: 0.020, keyCol: 0xffdfb0, keyI: 2.7, rimCol: 0x7dd3fc, rimI: 0.9,
      hemiTop: 0xc2d8ff, hemiBot: 0x4d3726, hemiI: 0.65, exp: 1.08, beamOp: 0.24,
    },
    twilight: {
      top: 0x050d26, mid: 0x0c2458, horizon: 0x1e5ea0, sun: 0x7dd3fc, sunInt: 0.55,
      fog: 0x0c1c3e, fogD: 0.023, keyCol: 0xbae6fd, keyI: 1.9, rimCol: 0x38bdf8, rimI: 1.35,
      hemiTop: 0x60a5fa, hemiBot: 0x08132e, hemiI: 0.72, exp: 1.12, beamOp: 0.30,
    },
    studio: {
      top: 0x182235, mid: 0x26354d, horizon: 0x4b5c78, sun: 0xffffff, sunInt: 0.18,
      fog: 0x1f2b40, fogD: 0.015, keyCol: 0xffffff, keyI: 2.4, rimCol: 0x93c5fd, rimI: 1.1,
      hemiTop: 0xffffff, hemiBot: 0x1e293b, hemiI: 0.95, exp: 1.14, beamOp: 0.10,
    },
  };

  function applyLighting(mode) {
    const p = LIGHTING[mode] || LIGHTING.golden;
    skyMat.uniforms.uTopColor.value.setHex(p.top);
    skyMat.uniforms.uMidColor.value.setHex(p.mid);
    skyMat.uniforms.uHorizonColor.value.setHex(p.horizon);
    skyMat.uniforms.uSunColor.value.setHex(p.sun);
    skyMat.uniforms.uSunIntensity.value = p.sunInt;
    scene.fog.color.setHex(p.fog);
    scene.fog.density = p.fogD;
    sunLight.color.setHex(p.keyCol);
    sunLight.intensity = p.keyI;
    rimLight.color.setHex(p.rimCol);
    rimLight.intensity = p.rimI;
    hemi.color.setHex(p.hemiTop);
    hemi.groundColor.setHex(p.hemiBot);
    hemi.intensity = p.hemiI;
    renderer.toneMappingExposure = p.exp;
    beamMat.uniforms.uOpacity.value = p.beamOp;
  }
  applyLighting('golden');

  // ==================== HIGH-PASS 1PX SVG CALLOUTS & CAMERA PRESETS ====================
  const state = {
    selected: 'car',
    paintName: 'Cobalt Blue',
  };

  const CAM_PRESETS = {
    car:      { look: new THREE.Vector3(0.35, 0.68, 0.15),  yaw: 0.48, pitch: 0.21, dist: 6.8 },
    wheels:   { look: new THREE.Vector3(-0.35, 0.36, 1.15), yaw: -0.95, pitch: 0.14, dist: 3.6 },
    interior: { look: new THREE.Vector3(-0.25, 0.96, 0.15), yaw: 0.62, pitch: 0.42, dist: 3.5 },
    person:   { look: new THREE.Vector3(2.35, 0.95, 0.85),  yaw: 0.28, pitch: 0.16, dist: 3.7 },
    signal:   { look: new THREE.Vector3(3.85, 2.55, -2.55), yaw: 0.28, pitch: 0.14, dist: 5.4 },
  };

  let targetLook = CAM_PRESETS.car.look.clone();
  let curLook = targetLook.clone();
  let targetYaw = CAM_PRESETS.car.yaw, curYaw = targetYaw;
  let targetPitch = CAM_PRESETS.car.pitch, curPitch = targetPitch;
  let targetDist = CAM_PRESETS.car.dist, curDist = targetDist;

  function toCarWorld(lx, ly, lz) {
    return new THREE.Vector3(lx, ly, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), carRoot.rotation.y).add(carRoot.position);
  }

  function getWheelWorld(name, fallbackLocal) {
    if (carModelRef) {
      const node = carModelRef.getObjectByName(name);
      if (node) {
        const v = new THREE.Vector3();
        node.getWorldPosition(v);
        return v;
      }
    }
    return toCarWorld(...fallbackLocal);
  }

  function getActiveCallouts() {
    if (state.selected === 'car') {
      return [
        { k: 'Class', v: 'Ferrari 458 · Coupe', anchor: toCarWorld(0, 1.18, -0.15), off: [-8, -86] },
        { k: 'Paint', v: `${state.paintName} · Metallic`, anchor: toCarWorld(-0.85, 0.68, -0.45), off: [152, -40] },
        { k: 'Plate', v: 'HV-26-AI · OCR 99.9%', anchor: toCarWorld(0, 0.36, -2.32), off: [-148, 22] },
        { k: 'Rims', v: '20" Forged Alloy · Brake', anchor: getWheelWorld('rim_fl', [-0.9, 0.36, -1.2]), off: [-12, 82] },
        { k: 'Glass', v: 'Tinted Windshield · Clear', anchor: toCarWorld(0.0, 0.96, -0.78), off: [-168, -52] },
      ];
    }
    if (state.selected === 'wheels') {
      const wf = getWheelWorld('rim_fr', [0.9, 0.36, -1.2]);
      return [
        { k: 'Wheel', v: '20" Alloy Rim · Multi-Spoke', anchor: wf.clone().add(new THREE.Vector3(0, 0.06, 0)), off: [148, -48] },
        { k: 'Tire', v: 'Low-Profile Performance', anchor: wf.clone().add(new THREE.Vector3(0, -0.22, 0.12)), off: [-145, 42] },
        { k: 'Caliper', v: 'Ceramic Brake Disc', anchor: wf.clone().add(new THREE.Vector3(0.06, 0.04, 0.10)), off: [135, 58] },
      ];
    }
    if (state.selected === 'interior') {
      return [
        { k: 'Cabin', v: 'Leather Trim · Bucket Seat', anchor: toCarWorld(-0.22, 0.86, 0.12), off: [-152, -38] },
        { k: 'Glass', v: 'Low-Glare Tinted Canopy', anchor: toCarWorld(0.28, 1.04, -0.45), off: [152, -48] },
        { k: 'Trim', v: 'Carbon Fiber Console', anchor: toCarWorld(0.0, 0.74, -0.35), off: [142, 52] },
      ];
    }
    if (state.selected === 'person') {
      return [
        { k: 'Face / Pose', v: 'Front 0° · Visor Helmet', anchor: new THREE.Vector3(2.35, 1.62, 0.85), off: [145, -48] },
        { k: 'Upper Cloth', v: 'Matte Tactical Jacket', anchor: new THREE.Vector3(2.35, 1.24, 0.95), off: [-150, -24] },
        { k: 'Lower Cloth', v: 'Cargo Utility Trousers', anchor: new THREE.Vector3(2.35, 0.72, 0.88), off: [148, 22] },
        { k: 'Footwear', v: 'Armored Field Boots', anchor: new THREE.Vector3(2.35, 0.14, 0.88), off: [-158, -18] },
      ];
    }
    return [
      { k: 'Signal', v: 'Traffic Light · Green', anchor: new THREE.Vector3(3.37, 2.86, -2.42), off: [-152, -32] },
      { k: 'Mount', v: 'Roadside Cantilever Pole', anchor: new THREE.Vector3(4.55, 1.75, -2.55), off: [-145, 58] },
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
      line.setAttribute('stroke', 'rgba(255,255,255,0.84)');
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
      labelsLayer.appendChild(el);
      return { line, dotOuter, dotInner, el };
    });
  }

  function updateHUD() {
    const meta = {
      car:      ['Ferrari 458 · Coupe', 'Parked showroom · Real-time clearcoat paint, soft shadows & baked AO'],
      wheels:   ['20" Forged Alloy & Brakes', 'Close-up detection of wheel rims, tire tread & ceramic brake assembly'],
      interior: ['Cabin & Tinted Glass', 'Interior leather seats, carbon fiber trim & windshield transmission'],
      person:   ['Person · Rigged Human', 'Live Idle animation inspecting visor pose, jacket, trousers & boots'],
      signal:   ['Traffic Light Signal', 'Overhead signal classification & green active-state detection'],
    };
    const [t, s] = meta[state.selected] || meta.car;
    if (titleEl) titleEl.textContent = t;
    if (subEl) subEl.textContent = s;
    if (swatchLabel) swatchLabel.textContent = 'Body Paint';
    if (actionBtn) actionBtn.textContent = state.selected === 'person' ? '← Back to Vehicle' : 'Inspect Person →';
    document.querySelectorAll('#why-quick-chips .hp-nav-item').forEach((b) => {
      b.classList.toggle('active', b.dataset.ent === state.selected);
    });
    rebuildCalloutDOM();
  }

  function selectEntity(id) {
    state.selected = id;
    const preset = CAM_PRESETS[id] || CAM_PRESETS.car;
    targetLook = preset.look.clone();
    if (id === 'wheels' && carModelRef) {
      const wPos = getWheelWorld('rim_fr', [0.9, 0.36, -1.2]);
      targetLook.copy(wPos);
    }
    targetYaw = preset.yaw;
    targetPitch = preset.pitch;
    targetDist = preset.dist;
    updateHUD();
  }

  // UI listeners
  document.querySelectorAll('#why-quick-chips .hp-nav-item').forEach((btn) => {
    btn.addEventListener('click', () => selectEntity(btn.dataset.ent));
  });
  if (actionBtn) {
    actionBtn.addEventListener('click', () => {
      selectEntity(state.selected === 'person' ? 'car' : 'person');
    });
  }
  document.querySelectorAll('#hp-swatches .hp-swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('#hp-swatches .hp-swatch').forEach((s) => s.classList.remove('active'));
      sw.classList.add('active');
      carPaintMat.color.set(sw.dataset.color);
      state.paintName = sw.dataset.name;
      rebuildCalloutDOM();
    });
  });
  document.querySelectorAll('.hp-light-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.hp-light-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyLighting(btn.dataset.light);
    });
  });

  // Smooth Click & Drag-to-Orbit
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

  canvas.addEventListener('pointerdown', (e) => { isDown = true; moved = false; prevX = e.clientX; prevY = e.clientY; });
  canvas.addEventListener('pointermove', (e) => {
    if (isDown) {
      const dx = e.clientX - prevX, dy = e.clientY - prevY;
      if (Math.hypot(dx, dy) > 4) moved = true;
      targetYaw -= dx * 0.006;
      targetPitch = Math.max(0.08, Math.min(0.68, targetPitch + dy * 0.004));
      prevX = e.clientX; prevY = e.clientY;
      return;
    }
    canvas.style.cursor = pickAt(e.clientX, e.clientY) ? 'pointer' : 'grab';
  });
  window.addEventListener('pointerup', (e) => {
    if (isDown && !moved && e.target === canvas) {
      const eid = pickAt(e.clientX, e.clientY);
      if (eid) selectEntity(eid);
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

  updateHUD();

  const clock = new THREE.Clock();
  const proj = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden || !visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // Gentle idle breathing animation on real rigged human
    if (personMixer) personMixer.update(dt);

    // Subtle floating dust motes drift gently through golden air
    const mp = moteGeo.attributes.position.array;
    for (let i = 0; i < moteCount; i++) {
      mp[i * 3 + 1] += Math.sin(t * 0.8 + i) * 0.0006;
      mp[i * 3] += 0.0012;
      if (mp[i * 3] > 7) mp[i * 3] = -7;
    }
    moteGeo.attributes.position.needsUpdate = true;

    // Smooth damped orbit camera
    curLook.lerp(targetLook, 0.075);
    curYaw += (targetYaw - curYaw) * 0.075;
    curPitch += (targetPitch - curPitch) * 0.075;
    curDist += (targetDist - curDist) * 0.075;
    const responsiveDist = camera.aspect < 1.2 ? curDist * 1.28 : curDist;

    camera.position.x = curLook.x + Math.sin(curYaw) * Math.cos(curPitch) * responsiveDist;
    camera.position.y = curLook.y + Math.sin(curPitch) * responsiveDist + 0.14;
    camera.position.z = curLook.z + Math.cos(curYaw) * Math.cos(curPitch) * responsiveDist;
    camera.lookAt(curLook);

    // Project crisp 1px SVG bent leader-line callouts (always outside pill edge!)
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
      const lx = Math.max(106, Math.min(w - 106, ax + c.off[0] * scaleOff));
      const ly = Math.max(66, Math.min(h - 106, ay + c.off[1] * scaleOff));

      const lw = (ui.el.offsetWidth || 128) * 0.5;
      const lh = (ui.el.offsetHeight || 40) * 0.5;
      const isHoriz = Math.abs(lx - ax) > Math.abs(ly - ay) * 1.15;
      const endX = isHoriz ? (lx > ax ? lx - lw - 2 : lx + lw + 2) : lx;
      const endY = isHoriz ? ly : (ly > ay ? ly - lh - 2 : ly + lh + 2);
      const elbowX = isHoriz ? ax + (endX - ax) * 0.42 : ax;
      const elbowY = isHoriz ? endY : ay + (endY - ay) * 0.5;

      ui.line.setAttribute('points', `${ax.toFixed(1)},${ay.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${endX.toFixed(1)},${endY.toFixed(1)}`);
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
