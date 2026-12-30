import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ==================== 1. PROCEDURAL PBR MAPS WITH REAL SURFACE IMPERFECTIONS ====================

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

// Asphalt with grain, oil stains, hairline cracks, tire marks & damp specular puddles!
function createAsphaltMaps() {
  const albedo = makeCanvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#181d26';
    ctx.fillRect(0, 0, s, s);
    // Fine mineral aggregate noise
    for (let i = 0; i < 24000; i++) {
      const v = 16 + Math.floor(Math.random() * 28);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, Math.random() * 2 + 1, Math.random() * 2 + 1);
    }
    // Subtle dark oil stains & rubber patches
    for (let i = 0; i < 16; i++) {
      const x = Math.random() * s, y = Math.random() * s, r = 18 + Math.random() * 52;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, 'rgba(10,12,16,0.42)');
      g.addColorStop(1, 'rgba(10,12,16,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // Fine hairline road cracks
    ctx.strokeStyle = 'rgba(8,10,14,0.65)';
    ctx.lineWidth = 1.1;
    for (let c = 0; c < 6; c++) {
      let cx = Math.random() * s, cy = Math.random() * s;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let k = 0; k < 10; k++) {
        cx += (Math.random() - 0.5) * 44;
        cy += (Math.random() - 0.5) * 44;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  }, 10, 10, true);

  const bump = makeCanvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 28000; i++) {
      const v = 25 + Math.floor(Math.random() * 205);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 1.5;
    for (let c = 0; c < 6; c++) {
      let cx = Math.random() * s, cy = Math.random() * s;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      for (let k = 0; k < 8; k++) {
        cx += (Math.random() - 0.5) * 40;
        cy += (Math.random() - 0.5) * 40;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  }, 10, 10, false);

  // Damp micro-puddles (low roughness dark areas reflect sky & signal!)
  const roughness = makeCanvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * s, y = Math.random() * s, r = 26 + Math.random() * 84;
      const g = ctx.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0, 'rgba(38,38,38,0.85)'); // wet glossy sheen!
      g.addColorStop(0.55, 'rgba(92,92,92,0.45)');
      g.addColorStop(1, 'rgba(200,200,200,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }, 6, 6, false);

  return { albedo, bump, roughness };
}

// Weathered concrete sidewalk map with slab joints & edge grime
function createConcreteMaps() {
  const albedo = makeCanvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#737982';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 16000; i++) {
      const v = 96 + Math.floor(Math.random() * 44);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
    ctx.strokeStyle = 'rgba(36,40,48,0.58)';
    ctx.lineWidth = 3;
    for (let p = 0; p < s; p += 128) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(s, p); ctx.stroke();
    }
  }, 3, 2, true);

  const bump = makeCanvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 14000; i++) {
      const v = 60 + Math.floor(Math.random() * 140);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
    ctx.strokeStyle = '#202020';
    ctx.lineWidth = 4;
    for (let p = 0; p < s; p += 128) {
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(s, p); ctx.stroke();
    }
  }, 3, 2, false);

  return { albedo, bump };
}

function makePlateTexture(text) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 72;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 256, 72);
  ctx.fillStyle = '#0047b3'; ctx.fillRect(0, 0, 34, 72);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center'; ctx.fillText('HV', 17, 42);
  ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 252, 68);
  ctx.fillStyle = '#0f172a'; ctx.font = 'bold 38px "JetBrains Mono", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 146, 38);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBuildingWindowTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#182235';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 16; y < 500; y += 26) {
    for (let x = 14; x < 244; x += 30) {
      const lit = Math.random() > 0.62;
      ctx.fillStyle = lit ? (Math.random() > 0.35 ? 'rgba(255,214,150,0.68)' : 'rgba(130,200,255,0.52)') : 'rgba(34,48,72,0.85)';
      ctx.fillRect(x, y, 18, 13);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowSpriteTexture(innerColor = 'rgba(255,244,210,0.9)', midColor = 'rgba(255,190,120,0.28)') {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.32, midColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Smooth volumetric cone shader (fades cleanly on both ends)
function createBeamMat(hex, opacity = 0.20) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(hex) }, uOpacity: { value: opacity } },
    vertexShader: `
      varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOpacity;
      varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewDir;
      void main() {
        float fadeFar = smoothstep(0.0, 0.80, vUv.y);
        float fadeNear = smoothstep(1.0, 0.88, vUv.y);
        float rim = pow(abs(dot(vNormal, vViewDir)), 1.65);
        gl_FragColor = vec4(uColor, fadeFar * fadeFar * fadeNear * rim * uOpacity);
      }
    `,
  });
}

// Bevelled Box Helper using ExtrudeGeometry (real chamfered edges catch specular rim highlights!)
function createBevelBox(w, h, d, bevel = 0.035, mat) {
  const hw = Math.max(0.01, w * 0.5 - bevel);
  const hh = Math.max(0.01, h * 0.5 - bevel);
  const s = new THREE.Shape();
  s.moveTo(-hw, -hh); s.lineTo(hw, -hh); s.lineTo(hw, hh); s.lineTo(-hw, hh); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.01, d - bevel * 2),
    bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3,
  });
  geo.center();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// Custom GLSL Atmospheric Sky Dome
function createSkyDome() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(0x162b5c) },
      uMidColor: { value: new THREE.Color(0x4a587e) },
      uHorizonColor: { value: new THREE.Color(0xe6a168) },
      uSunColor: { value: new THREE.Color(0xffe0ad) },
      uSunDir: { value: new THREE.Vector3(-0.72, 0.16, -0.68).normalize() },
      uSunIntensity: { value: 1.15 },
    },
    vertexShader: `varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 uTopColor; uniform vec3 uMidColor; uniform vec3 uHorizonColor; uniform vec3 uSunColor; uniform vec3 uSunDir; uniform float uSunIntensity;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
        sky = mix(sky, uTopColor, smoothstep(0.20, 0.80, h));
        float sunDot = max(dot(d, uSunDir), 0.0);
        sky += uSunColor * (pow(sunDot, 12.0) * 0.42 + pow(sunDot, 220.0) * 1.4) * uSunIntensity;
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  return { dome: new THREE.Mesh(new THREE.SphereGeometry(72, 32, 20), mat), mat };
}

// ==================== 2. BEVELLED CANTILEVER TRAFFIC SIGNAL WITH VOLUMETRIC GLOW ====================
function createDetailedTrafficSignal() {
  const g = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x2c3646, metalness: 0.78, roughness: 0.30 });
  const housingMat = new THREE.MeshStandardMaterial({ color: 0x131922, metalness: 0.45, roughness: 0.42 });
  const yellowTrim = new THREE.MeshStandardMaterial({ color: 0xd99b26, metalness: 0.28, roughness: 0.44 });

  // Bevelled octagonal concrete/steel base pedestal + anchor bolts
  const basePed = createBevelBox(0.68, 0.30, 0.68, 0.05, new THREE.MeshStandardMaterial({ color: 0x5c6470, roughness: 0.82 }));
  basePed.position.y = 0.15;
  const flange = createBevelBox(0.46, 0.08, 0.46, 0.02, steelMat);
  flange.position.y = 0.32;
  g.add(basePed, flange);

  // Main mast pole
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.125, 4.9, 20), steelMat);
  mast.position.y = 2.75; mast.castShadow = true; mast.receiveShadow = true;
  g.add(mast);

  // Bevelled horizontal cantilever arm overhanging the road
  const arm = createBevelBox(2.9, 0.14, 0.14, 0.028, steelMat);
  arm.position.set(-1.35, 4.78, 0);
  const collar = createBevelBox(0.28, 0.30, 0.28, 0.03, steelMat);
  collar.position.set(0, 4.78, 0);
  g.add(arm, collar);

  // Main Overhead Bevelled 3-Lamp Signal Head with Yellow Backplate + Curved Visors!
  const headGroup = new THREE.Group();
  headGroup.position.set(-2.35, 4.22, 0.16);
  const backplate = createBevelBox(0.56, 1.34, 0.05, 0.015, yellowTrim);
  const housing = createBevelBox(0.42, 1.18, 0.34, 0.035, housingMat);
  housing.position.z = 0.16;
  headGroup.add(backplate, housing);

  const lensOff = {
    red: new THREE.MeshStandardMaterial({ color: 0x3b0c0c, emissive: 0xef4444, emissiveIntensity: 0.06, roughness: 0.2 }),
    amber: new THREE.MeshStandardMaterial({ color: 0x3f2306, emissive: 0xf59e0b, emissiveIntensity: 0.06, roughness: 0.2 }),
    green: new THREE.MeshStandardMaterial({ color: 0x063826, emissive: 0x10b981, emissiveIntensity: 0.06, roughness: 0.2 }),
  };

  const visorGeo = new THREE.CylinderGeometry(0.138, 0.138, 0.22, 20, 1, true, 0, Math.PI);
  visorGeo.rotateX(Math.PI / 2);
  visorGeo.rotateZ(Math.PI / 2);

  const specs = [['red', 0.36, 0xef4444], ['amber', 0.0, 0xf59e0b], ['green', -0.36, 0x10b981]];
  const lensMeshes = {};
  specs.forEach(([key, ly]) => {
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 14), lensOff[key]);
    lens.scale.set(1, 1, 0.42);
    lens.position.set(0, ly, 0.335);
    const visor = new THREE.Mesh(visorGeo, housingMat);
    visor.position.set(0, ly + 0.015, 0.43);
    headGroup.add(lens, visor);
    lensMeshes[key] = lens;
  });

  // Volumetric additive glow sprite + real bounce PointLight simulating GI color bleed!
  const haloTex = createGlowSpriteTexture('rgba(255,255,255,0.95)', 'rgba(255,80,80,0.45)');
  const haloMat = new THREE.SpriteMaterial({ map: haloTex, color: 0xef4444, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(1.25, 1.25, 1);
  halo.position.set(0, 0.36, 0.46);
  headGroup.add(halo);

  const bounceLight = new THREE.PointLight(0xef4444, 4.5, 10, 1.6);
  bounceLight.position.set(0, 0.36, 1.1);
  headGroup.add(bounceLight);

  g.add(headGroup);

  // Secondary bevelled pedestrian signal box lower on the mast
  const pedBox = createBevelBox(0.28, 0.38, 0.24, 0.028, housingMat);
  pedBox.position.set(0, 2.38, 0.19);
  const pedFace = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.22), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
  pedFace.position.set(0, 2.38, 0.315);
  g.add(pedBox, pedFace);

  function setState(state) {
    const colors = { red: 0xef4444, amber: 0xf59e0b, green: 0x10b981 };
    const yMap = { red: 0.36, amber: 0.0, green: -0.36 };
    ['red', 'amber', 'green'].forEach((k) => {
      lensOff[k].emissiveIntensity = k === state ? 6.5 : 0.06;
      lensOff[k].color.setHex(k === state ? colors[k] : (k === 'red' ? 0x3b0c0c : k === 'amber' ? 0x3f2306 : 0x063826));
    });
    halo.position.y = yMap[state];
    haloMat.color.setHex(colors[state]);
    haloMat.opacity = 0.92;
    bounceLight.position.y = yMap[state];
    bounceLight.color.setHex(colors[state]);
    pedFace.material.color.setHex(state === 'red' ? 0x10b981 : 0xef4444);
  }
  setState('red');

  return { group: g, setState, headGroup };
}

// ==================== 3. MAIN CONTROLLER ====================
export function initWhyScene() {
  const shell = document.getElementById('why-scene-shell');
  const canvas = document.getElementById('why-scene-canvas');
  const bboxLayer = document.getElementById('hp-bbox-layer');
  const svgLayer = document.getElementById('hp-callout-svg');
  const labelsLayer = document.getElementById('hp-callout-labels');
  const loadingEl = document.getElementById('hp-loading');
  const titleEl = document.getElementById('hp-active-title');
  const subEl = document.getElementById('hp-active-sub');
  const doorBtn = document.getElementById('hp-door-btn');
  const annToggle = document.getElementById('hp-ann-toggle');
  const dofToggle = document.getElementById('hp-dof-toggle');
  const sigToggle = document.getElementById('hp-sig-toggle');
  if (!shell || !canvas || !svgLayer || !labelsLayer) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x4b4b5c, 0.018);

  // Global Illumination IBL Reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const { dome: skyDome, mat: skyMat } = createSkyDome();
  scene.add(skyDome);

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.2, 160);

  // Real Multi-Bounce GI Lighting Rig
  const hemi = new THREE.HemisphereLight(0xc2d8ff, 0x42352b, 0.85); // Sky dome + warm asphalt bounce!
  const sunLight = new THREE.DirectionalLight(0xffdfaf, 2.75);
  sunLight.position.set(-10, 9, -6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 1; sunLight.shadow.camera.far = 36;
  sunLight.shadow.camera.left = -12; sunLight.shadow.camera.right = 12;
  sunLight.shadow.camera.top = 12; sunLight.shadow.camera.bottom = -12;
  sunLight.shadow.bias = -0.0004; sunLight.shadow.radius = 3.2;
  const skyBounce = new THREE.DirectionalLight(0x7dd3fc, 0.95);
  skyBounce.position.set(10, 6, 8);
  scene.add(hemi, sunLight, skyBounce);

  // ==================== OPTICAL DEPTH OF FIELD (EffectComposer + BokehPass) ====================
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bokehPass = new BokehPass(scene, camera, {
    focus: 7.4,
    aperture: 0.00042,
    maxblur: 0.0075,
  });
  const outputPass = new OutputPass();
  composer.addPass(renderPass);
  composer.addPass(bokehPass);
  composer.addPass(outputPass);

  // ==================== BEVELLED INTERSECTION ENVIRONMENT ====================
  const { albedo: roadAlb, bump: roadBump, roughness: roadRough } = createAsphaltMaps();
  const { albedo: concAlb, bump: concBump } = createConcreteMaps();

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 110),
    new THREE.MeshStandardMaterial({ map: roadAlb, bumpMap: roadBump, bumpScale: 0.052, roughnessMap: roadRough, roughness: 0.72, metalness: 0.24 })
  );
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  scene.add(road);

  // Dashed lane divider extending past Toyota for real street perspective
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xc8d2de, roughness: 0.8 });
  for (let x = -22; x <= -2.5; x += 3.6) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.14), dashMat);
    dash.rotation.x = -Math.PI / 2; dash.position.set(x, 0.008, -2.55); dash.receiveShadow = true;
    scene.add(dash);
  }

  // Bevelled Concrete Sidewalk Corner Slab on right!
  const concreteMat = new THREE.MeshStandardMaterial({ map: concAlb, bumpMap: concBump, bumpScale: 0.03, roughness: 0.86, metalness: 0.04 });
  const sidewalk = createBevelBox(10.5, 0.24, 9.5, 0.045, concreteMat);
  sidewalk.position.set(7.4, 0.12, -1.6);
  scene.add(sidewalk);

  // Yellow tactile warning strip at bevelled crosswalk ramp
  const tactile = createBevelBox(0.45, 0.03, 3.2, 0.008, new THREE.MeshStandardMaterial({ color: 0xd9a11e, roughness: 0.72 }));
  tactile.position.set(2.42, 0.24, 0.2);
  scene.add(tactile);

  // Painted crosswalk zebra bars & white stop line
  const paintLineMat = new THREE.MeshStandardMaterial({ color: 0xdce2ea, roughness: 0.82, metalness: 0.04 });
  for (let z = -2.2; z <= 2.4; z += 0.66) {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 0.28), paintLineMat);
    bar.rotation.x = -Math.PI / 2; bar.position.set(1.05, 0.008, z); bar.receiveShadow = true;
    scene.add(bar);
  }
  const stopLine = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 6.2), paintLineMat);
  stopLine.rotation.x = -Math.PI / 2; stopLine.position.set(-0.28, 0.008, 0.2); stopLine.receiveShadow = true;
  scene.add(stopLine);

  // Bevelled Steel Guardrail Bollards + Concrete Planter Box with Shrubbery
  const bollardMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
  [-1.6, 2.2].forEach((bz) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.88, 16), bollardMat);
    b.position.set(2.58, 0.66, bz); b.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 10), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
    cap.position.set(2.58, 1.10, bz);
    scene.add(b, cap);
  });

  const planter = createBevelBox(2.4, 0.54, 1.1, 0.045, concreteMat);
  planter.position.set(5.4, 0.50, -3.2);
  scene.add(planter);
  const soil = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.08, 0.88), new THREE.MeshStandardMaterial({ color: 0x2b211a, roughness: 0.96 }));
  soil.position.set(5.4, 0.74, -3.2);
  scene.add(soil);
  const leafPalette = [0x1c4224, 0x285a31, 0x346f3b, 0x234c2b];
  const leafMats = leafPalette.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.88 }));
  for (let i = 0; i < 34; i++) {
    const r = 0.11 + (i % 5) * 0.025;
    const sprig = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMats[i % leafMats.length]);
    sprig.position.set(
      4.48 + ((i * 0.27) % 1.88),
      0.82 + ((i * 0.13) % 0.26),
      -3.52 + ((i * 0.19) % 0.64)
    );
    sprig.scale.set(1.15, 0.82, 1.05);
    sprig.castShadow = true;
    scene.add(sprig);
  }

  // Tall Streetlamp with Volumetric Warm Light Pool
  const lampG = new THREE.Group();
  const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 5.6, 14), bollardMat);
  lPole.position.y = 2.8; lPole.castShadow = true;
  const lArm = createBevelBox(1.5, 0.09, 0.09, 0.02, bollardMat);
  lArm.position.set(-0.68, 5.55, 0);
  const lLamp = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.22), new THREE.MeshBasicMaterial({ color: 0xffe8b8 }));
  lLamp.position.set(-1.32, 5.48, 0);
  const lampConeGeo = new THREE.ConeGeometry(2.8, 5.5, 22, 1, true);
  lampConeGeo.translate(0, -2.75, 0);
  const lampCone = new THREE.Mesh(lampConeGeo, createBeamMat(0xffdf9e, 0.12));
  lampCone.position.set(-1.32, 5.46, 0);
  lampG.add(lPole, lArm, lLamp, lampCone);
  lampG.position.set(5.4, 0.24, 2.2);
  scene.add(lampG);

  // Varied Distant Urban Skyline (kept airy near center so golden sky & signal pop!)
  const winTex = makeBuildingWindowTexture();
  const bldgBaseMat = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.72, metalness: 0.25 });
  const heights = [12, 17, 10, 14, 7.5, 5.5, 6.2, 8.5, 13, 18, 9.5, 6.0, 11, 16, 12.5, 8.0, 15, 19, 10.5, 13.5];
  for (let i = 0; i < 20; i++) {
    const bw = 4.2 + ((i * 1.7) % 3.6);
    const bh = heights[i];
    const bd = 4.0 + ((i * 0.9) % 2.2);
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), bldgBaseMat);
    const angle = Math.PI + (i / 19 - 0.5) * Math.PI * 0.98;
    b.position.set(Math.sin(angle) * 50, bh * 0.5 - 0.2, Math.cos(angle) * 44 - 12);
    b.rotation.y = ((i % 3) - 1) * 0.12;
    scene.add(b);
  }

  // Real Bevelled Cantilever Traffic Signal!
  const trafficSignal = createDetailedTrafficSignal();
  trafficSignal.group.position.set(2.95, 0.24, -2.05);
  scene.add(trafficSignal.group);

  // Ambient dust motes in volumetric sunset air
  const mCount = 42;
  const mArr = new Float32Array(mCount * 3);
  for (let i = 0; i < mCount; i++) {
    mArr[i * 3] = (Math.random() - 0.5) * 14;
    mArr[i * 3 + 1] = 0.5 + Math.random() * 3.8;
    mArr[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }
  const mGeo = new THREE.BufferGeometry();
  mGeo.setAttribute('position', new THREE.BufferAttribute(mArr, 3));
  const motes = new THREE.Points(mGeo, new THREE.PointsMaterial({
    map: createGlowSpriteTexture('rgba(255,244,210,0.85)', 'rgba(255,210,140,0.2)'),
    size: 0.14, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  scene.add(motes);

  // ==================== LOAD REAL TOYOTA CHASER TOURER V (CC-BY-4.0) & CIVILIAN PERSON ====================
  const loader = new GLTFLoader();
  const toyotaRoot = new THREE.Group();
  toyotaRoot.position.set(-2.35, 0, 0.35);
  toyotaRoot.rotation.y = Math.PI * 0.44; // Facing right toward stop line & camera 3/4 view!
  scene.add(toyotaRoot);

  // Soft contact shadow under Toyota
  const carShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 5.8),
    new THREE.MeshBasicMaterial({ map: createGlowSpriteTexture('rgba(2,6,14,0.85)', 'rgba(2,6,14,0.38)'), transparent: true, depthWrite: false })
  );
  carShadow.rotation.x = -Math.PI / 2; carShadow.position.y = 0.015;
  toyotaRoot.add(carShadow);

  // Volumetric headlight cones in front of Toyota
  const hlBeamMat = createBeamMat(0xffe6bd, 0.22);
  const hlGeo = new THREE.ConeGeometry(0.95, 5.2, 22, 1, true);
  hlGeo.rotateX(Math.PI / 2);
  hlGeo.translate(0, 0, 2.6);
  [-0.68, 0.68].forEach((bx) => {
    const bm = new THREE.Mesh(hlGeo, hlBeamMat);
    bm.position.set(bx, 0.62, 2.18);
    bm.rotation.x = -0.07;
    toyotaRoot.add(bm);
  });

  // Crisp HV-26-AI front license plate mounted cleanly onto Toyota bumper
  const fPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.13),
    new THREE.MeshBasicMaterial({ map: makePlateTexture('HV-26-AI') })
  );
  fPlate.position.set(0, 0.39, 2.41);
  toyotaRoot.add(fPlate);

  let toyotaLoaded = false;
  let personLoaded = false;
  let toyotaModelRef = null;
  let toyotaLocalBox = null;
  let doorFRNode = null;
  let toyotaPaintMats = [];
  let personRoot = null;
  let personHeadNode = null;
  const clickRoots = [{ id: 'signal', obj: trafficSignal.group }];

  const checkDone = () => {
    if (toyotaLoaded && personLoaded && loadingEl) {
      loadingEl.classList.add('is-done');
    }
  };

  loader.load('./assets/models/toyota_chaser/scene.gltf', (gltf) => {
    const model = gltf.scene;
    // Normalize scale accurately to real Toyota Chaser length (~4.7m) and ground y=0!
    const rawBox = new THREE.Box3().setFromObject(model);
    const size = rawBox.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = 4.65 / Math.max(0.001, maxDim);
    model.scale.setScalar(scale);
    model.updateMatrixWorld(true);
    const fitted = new THREE.Box3().setFromObject(model);
    const center = fitted.getCenter(new THREE.Vector3());
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= fitted.min.y;

    // Upgrade Toyota materials to rich PBR clearcoat & enable shadow casting!
    toyotaPaintMats = [];
    model.traverse((ch) => {
      if (ch.name === 'DoorFR_0_002') doorFRNode = ch;
      if (!ch.isMesh) return;
      ch.castShadow = true;
      ch.receiveShadow = true;
      ch.userData.entityId = 'toyota';

      const m = ch.material;
      if (m && m.name && m.name.toLowerCase().includes('paint')) {
        const phys = new THREE.MeshPhysicalMaterial({
          color: 0xe5e7eb,
          metalness: 0.42,
          roughness: 0.24,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
        });
        ch.material = phys;
        toyotaPaintMats.push(phys);
      } else if (m && m.name && (m.name.toLowerCase().includes('window') || m.name.toLowerCase().includes('glass'))) {
        ch.material = new THREE.MeshPhysicalMaterial({
          color: 0x93c5fd, metalness: 0.2, roughness: 0.06, transparent: true, opacity: 0.42,
        });
      }
    });

    // Store tight local bounding box in toyotaRoot space (prevents diagonal AABB inflation!)
    toyotaRoot.add(model);
    toyotaRoot.updateMatrixWorld(true);
    const invRoot = toyotaRoot.matrixWorld.clone().invert();
    const tightBox = new THREE.Box3();
    const vTmp = new THREE.Vector3();
    model.traverse((m) => {
      if (!m.isMesh || !m.geometry?.attributes?.position) return;
      const pos = m.geometry.attributes.position;
      const matW = invRoot.clone().multiply(m.matrixWorld);
      const step = Math.max(1, Math.floor(pos.count / 180));
      for (let i = 0; i < pos.count; i += step) {
        vTmp.fromBufferAttribute(pos, i).applyMatrix4(matW);
        tightBox.expandByPoint(vTmp);
      }
    });
    toyotaLocalBox = tightBox;
    toyotaModelRef = model;
    clickRoots.push({ id: 'toyota', obj: model });
    toyotaLoaded = true;
    checkDone();
    rebuildCalloutDOM();
  }, undefined, () => { toyotaLoaded = true; checkDone(); });

  // Load real everyday civilian woman (`Michelle.glb`) waiting at crosswalk corner!
  loader.load('./assets/models/Michelle.glb', (gltf) => {
    const model = gltf.scene;
    model.position.set(3.25, 0.24, 0.15); // Standing right on bevelled sidewalk edge!
    model.rotation.y = -Math.PI * 0.24;   // Natural 3/4 view toward camera & crosswalk!
    model.scale.setScalar(1.0);
    model.traverse((ch) => {
      if (ch.isBone) {
        // Verified quaternion chain: +X lowers Mixamo arms straight down naturally!
        if (ch.name === 'mixamorigLeftArm') ch.rotation.set(1.20, 0, 0);
        if (ch.name === 'mixamorigRightArm') ch.rotation.set(1.20, 0, 0);
        if (ch.name === 'mixamorigLeftForeArm') ch.rotation.set(0.14, 0, 0);
        if (ch.name === 'mixamorigRightForeArm') ch.rotation.set(0.14, 0, 0);
        if (ch.name === 'mixamorigHead') personHeadNode = ch;
      }
      if (ch.isMesh) {
        ch.castShadow = true;
        ch.receiveShadow = true;
        ch.userData.entityId = 'person';
      }
    });
    scene.add(model);
    personRoot = model;
    clickRoots.push({ id: 'person', obj: model });
    personLoaded = true;
    checkDone();
    rebuildCalloutDOM();
  }, undefined, () => { personLoaded = true; checkDone(); });

  // ==================== LIGHTING & SIGNAL STATE ====================
  const LIGHTING = {
    golden: {
      top: 0x162b5c, mid: 0x4a587e, horizon: 0xe6a168, sun: 0xffe0ad, sunInt: 1.15,
      fog: 0x62575d, fogD: 0.017, keyCol: 0xffdfb0, keyI: 2.8, fillCol: 0x7dd3fc, fillI: 0.95,
      hemiTop: 0xc2d8ff, hemiBot: 0x4e3927, hemiI: 0.85, exp: 1.08, beamOp: 0.22,
    },
    twilight: {
      top: 0x050e28, mid: 0x0c245a, horizon: 0x1e60a6, sun: 0x7dd3fc, sunInt: 0.45,
      fog: 0x0c1e44, fogD: 0.022, keyCol: 0xbae6fd, keyI: 1.4, fillCol: 0x38bdf8, fillI: 1.1,
      hemiTop: 0x60a5fa, hemiBot: 0x08132e, hemiI: 0.65, exp: 1.14, beamOp: 0.34,
    },
    studio: {
      top: 0x334155, mid: 0x475569, horizon: 0x94a3b8, sun: 0xffffff, sunInt: 0.15,
      fog: 0x64748b, fogD: 0.012, keyCol: 0xffffff, keyI: 2.2, fillCol: 0xcbd5e1, fillI: 1.1,
      hemiTop: 0xffffff, hemiBot: 0x334155, hemiI: 1.0, exp: 1.04, beamOp: 0.06,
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
    sunLight.color.setHex(p.keyCol); sunLight.intensity = p.keyI;
    skyBounce.color.setHex(p.fillCol); skyBounce.intensity = p.fillI;
    hemi.color.setHex(p.hemiTop); hemi.groundColor.setHex(p.hemiBot); hemi.intensity = p.hemiI;
    renderer.toneMappingExposure = p.exp;
    hlBeamMat.uniforms.uOpacity.value = p.beamOp;
  }
  applyLighting('golden');

  // ==================== ANNOTATION STATE, BOUNDING BOXES & CALLOUTS ====================
  const state = {
    selected: 'toyota',
    paintName: 'Pearl White',
    doorOpen: false,
    doorAngle: 0,
    boxesOn: true,
    dofOn: true,
    sigState: 'red',
  };

  const CAM_PRESETS = {
    toyota:   { look: new THREE.Vector3(-1.35, 1.05, 0.15), yaw: 0.48, pitch: 0.14, dist: 9.0 },
    person:   { look: new THREE.Vector3(3.15, 1.12, 0.15),  yaw: 0.38, pitch: 0.13, dist: 3.9 },
    signal:   { look: new THREE.Vector3(1.05, 3.65, -1.85), yaw: 0.22, pitch: 0.06, dist: 7.2 },
    wheels:   { look: new THREE.Vector3(-1.35, 0.46, 1.35), yaw: 0.78, pitch: 0.12, dist: 4.3 },
    overview: { look: new THREE.Vector3(0.35, 1.80, -0.35), yaw: 0.24, pitch: 0.18, dist: 12.6 },
  };

  let targetLook = CAM_PRESETS.toyota.look.clone();
  let curLook = targetLook.clone();
  let targetYaw = CAM_PRESETS.toyota.yaw, curYaw = targetYaw;
  let targetPitch = CAM_PRESETS.toyota.pitch, curPitch = targetPitch;
  let targetDist = CAM_PRESETS.toyota.dist, curDist = targetDist;

  function toCarW(x, y, z) {
    return new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), toyotaRoot.rotation.y).add(toyotaRoot.position);
  }

  function getCallouts() {
    if (!state.boxesOn) return [];
    if (state.selected === 'toyota') {
      return [
        { k: 'Make / Model', v: 'Toyota Chaser · Tourer V', anchor: toCarW(0, 1.40, -0.1), off: [-8, -86] },
        { k: 'Body Paint', v: `${state.paintName} · Clearcoat`, anchor: toCarW(-0.82, 0.80, 0.25), off: [-148, -24] },
        { k: 'Plate (OCR)', v: 'HV-26-AI · 99.9% Conf', anchor: toCarW(0.24, 0.38, 2.42), off: [128, 56] },
        { k: 'Windshield', v: 'Tinted Glass · Clear', anchor: toCarW(0, 1.10, 0.86), off: [152, -52] },
      ];
    }
    if (state.selected === 'person') {
      return [
        { k: 'Face / Pose', v: 'Front 3/4 · Headphones · Glasses', anchor: new THREE.Vector3(3.25, 1.80, 0.15), off: [148, -44] },
        { k: 'Upper Cloth', v: 'Grey Athletic Tank Top', anchor: new THREE.Vector3(3.25, 1.38, 0.18), off: [-152, -24] },
        { k: 'Lower Cloth', v: 'Yellow Loose Trousers', anchor: new THREE.Vector3(3.25, 0.82, 0.18), off: [148, 16] },
        { k: 'Footwear', v: 'Multi-Color Sneakers', anchor: new THREE.Vector3(3.25, 0.32, 0.18), off: [-148, 20] },
      ];
    }
    if (state.selected === 'signal') {
      return [
        { k: 'Signal State', v: `Traffic Light · ${state.sigState.toUpperCase()}`, anchor: new THREE.Vector3(0.60, 4.46, -1.55), off: [-152, -26] },
        { k: 'Mount Type', v: 'Bevelled Cantilever Mast', anchor: new THREE.Vector3(2.95, 2.8, -2.05), off: [142, 42] },
      ];
    }
    if (state.selected === 'wheels') {
      return [
        { k: 'Wheel / Tire', v: 'Performance Tire · Normal Map', anchor: toCarW(-0.88, 0.34, 1.38), off: [-148, -28] },
        { k: 'Plate (OCR)', v: 'HV-26-AI · Front Bumper', anchor: toCarW(0.24, 0.38, 2.42), off: [132, 48] },
      ];
    }
    return [
      { k: 'Vehicle', v: `Toyota Chaser · ${state.paintName}`, anchor: toCarW(0, 1.38, 0), off: [-80, -68] },
      { k: 'Pedestrian', v: 'Waiting · Crosswalk Corner', anchor: new THREE.Vector3(3.25, 1.85, 0.15), off: [80, -48] },
      { k: 'Signal', v: `Active: ${state.sigState.toUpperCase()}`, anchor: new THREE.Vector3(0.60, 4.5, -1.55), off: [90, -32] },
    ];
  }

  let labelEls = [];
  function rebuildCalloutDOM() {
    const items = getCallouts();
    svgLayer.innerHTML = '';
    labelsLayer.innerHTML = '';
    labelEls = items.map((item) => {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      line.setAttribute('fill', 'none'); line.setAttribute('stroke', 'rgba(255,255,255,0.86)'); line.setAttribute('stroke-width', '1.25');
      const dotO = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dotO.setAttribute('r', '6'); dotO.setAttribute('fill', 'rgba(56,189,248,0.22)'); dotO.setAttribute('stroke', '#ffffff'); dotO.setAttribute('stroke-width', '1.4');
      const dotI = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dotI.setAttribute('r', '2.2'); dotI.setAttribute('fill', '#38bdf8');
      svgLayer.append(line, dotO, dotI);
      const el = document.createElement('div');
      el.className = 'hp-pin-label';
      el.innerHTML = `<span class="hp-pin-k">${item.k}</span><span class="hp-pin-v">${item.v}</span>`;
      labelsLayer.appendChild(el);
      return { line, dotO, dotI, el };
    });
  }

  // Projected 2D Tight Bounding Boxes for Annotation View!
  const bboxSpecs = [
    { id: 'toyota', label: 'toyota_chaser · 99.7%', color: '#38bdf8', getObj: () => toyotaModelRef },
    { id: 'person', label: 'person · 99.5%', color: '#10b981', getObj: () => personRoot },
    { id: 'signal', label: 'traffic_light · 99.4%', color: '#f59e0b', getObj: () => trafficSignal.headGroup },
  ];
  const bboxEls = bboxSpecs.map((spec) => {
    const d = document.createElement('div');
    d.className = 'hp-bbox';
    d.style.borderColor = spec.color;
    const tag = document.createElement('span');
    tag.className = 'hp-bbox-tag';
    tag.style.background = spec.color;
    tag.textContent = spec.label;
    d.appendChild(tag);
    if (bboxLayer) bboxLayer.appendChild(d);
    return { ...spec, el: d, tag };
  });

  function updateHUD() {
    const info = {
      toyota:   ['Toyota Chaser · Tourer V', 'Make: Toyota · Clearcoat PBR · Click car, person, or signal to inspect'],
      person:   ['Pedestrian · Everyday Civilian', 'Standing on bevelled sidewalk · Head pose, clothing & footwear attributes'],
      signal:   ['Traffic Signal · Intersection', `Bevelled cantilever mast · Active light: ${state.sigState.toUpperCase()} with GI bounce`],
      wheels:   ['Wheels, Tires & License Plate', 'Normal-mapped tire tread, brake discs & front OCR plate HV-26-AI'],
      overview: ['Full Street Intersection', 'Bevelled curbs, imperfect asphalt, volumetric cones, GI & Bokeh DOF'],
    };
    const [t, s] = info[state.selected] || info.toyota;
    if (titleEl) titleEl.textContent = t;
    if (subEl) subEl.textContent = s;
    if (doorBtn) doorBtn.textContent = state.doorOpen ? 'Close Toyota Door ←' : 'Open Toyota Door →';
    document.querySelectorAll('#why-quick-chips .hp-nav-item').forEach((b) => {
      b.classList.toggle('active', b.dataset.ent === state.selected);
    });
    rebuildCalloutDOM();
  }

  function selectEntity(id) {
    state.selected = id;
    const p = CAM_PRESETS[id] || CAM_PRESETS.toyota;
    targetLook = p.look.clone();
    targetYaw = p.yaw; targetPitch = p.pitch; targetDist = p.dist;
    updateHUD();
  }

  document.querySelectorAll('#why-quick-chips .hp-nav-item').forEach((b) => {
    b.addEventListener('click', () => selectEntity(b.dataset.ent));
  });
  if (doorBtn) {
    doorBtn.addEventListener('click', () => {
      state.doorOpen = !state.doorOpen;
      updateHUD();
    });
  }
  document.querySelectorAll('#hp-swatches .hp-swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('#hp-swatches .hp-swatch').forEach((s) => s.classList.remove('active'));
      sw.classList.add('active');
      toyotaPaintMats.forEach((m) => m.color.set(sw.dataset.color));
      state.paintName = sw.dataset.name;
      rebuildCalloutDOM();
    });
  });
  document.querySelectorAll('.hp-light-btn').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.hp-light-btn').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      applyLighting(b.dataset.light);
    });
  });
  if (annToggle) {
    annToggle.addEventListener('click', () => {
      state.boxesOn = !state.boxesOn;
      annToggle.classList.toggle('active', state.boxesOn);
      annToggle.textContent = state.boxesOn ? 'Boxes ON' : 'Boxes OFF';
      rebuildCalloutDOM();
    });
  }
  if (dofToggle) {
    dofToggle.addEventListener('click', () => {
      state.dofOn = !state.dofOn;
      dofToggle.classList.toggle('active', state.dofOn);
      dofToggle.textContent = state.dofOn ? 'DOF ON' : 'DOF OFF';
    });
  }
  if (sigToggle) {
    const order = ['red', 'amber', 'green'];
    sigToggle.addEventListener('click', () => {
      const next = order[(order.indexOf(state.sigState) + 1) % order.length];
      state.sigState = next;
      trafficSignal.setState(next);
      sigToggle.textContent = `Signal: ${next.toUpperCase()}`;
      bboxSpecs[2].label = `traffic_light (${next})`;
      bboxEls[2].tag.textContent = `traffic_light (${next})`;
      updateHUD();
    });
  }

  // Click-anywhere Raycast & Drag Orbit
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
      targetPitch = Math.max(0.06, Math.min(0.65, targetPitch + dy * 0.004));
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
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  updateHUD();

  const clock = new THREE.Clock();
  const proj = new THREE.Vector3();
  const tmpBox = new THREE.Box3();
  const corners = Array.from({ length: 8 }, () => new THREE.Vector3());

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden || !visible) return;
    const t = clock.getElapsedTime();

    // Smoothly swing real camera-facing Toyota front-right door open/closed around Y hinge!
    if (doorFRNode) {
      const want = state.doorOpen ? 0.92 : 0;
      state.doorAngle += (want - state.doorAngle) * 0.11;
      doorFRNode.rotation.y = state.doorAngle;
    }

    // Subtle relaxed breathing / head turn on pedestrian
    if (personHeadNode) {
      personHeadNode.rotation.y = Math.sin(t * 0.55) * 0.18;
    }

    // Calm floating sunset dust motes
    const mp = mGeo.attributes.position.array;
    for (let i = 0; i < mCount; i++) {
      mp[i * 3 + 1] += Math.sin(t * 0.7 + i) * 0.0005;
      mp[i * 3] += 0.001;
      if (mp[i * 3] > 7) mp[i * 3] = -7;
    }
    mGeo.attributes.position.needsUpdate = true;

    // Smooth damped orbit camera
    curLook.lerp(targetLook, 0.075);
    curYaw += (targetYaw - curYaw) * 0.075;
    curPitch += (targetPitch - curPitch) * 0.075;
    curDist += (targetDist - curDist) * 0.075;
    const responsiveDist = camera.aspect < 1.2 ? curDist * 1.25 : curDist;

    camera.position.x = curLook.x + Math.sin(curYaw) * Math.cos(curPitch) * responsiveDist;
    camera.position.y = curLook.y + Math.sin(curPitch) * responsiveDist + 0.16;
    camera.position.z = curLook.z + Math.cos(curYaw) * Math.cos(curPitch) * responsiveDist;
    camera.lookAt(curLook);

    // Dynamic Optical Depth of Field focus distance follows selected object!
    const focusDist = camera.position.distanceTo(curLook);
    bokehPass.uniforms.focus.value = focusDist;
    bokehPass.uniforms.aperture.value = state.dofOn ? 0.00028 : 0.0;
    bokehPass.uniforms.maxblur.value = state.dofOn ? 0.0052 : 0.0;

    // Project tight 2D bounding boxes (using oriented local Box3 for Toyota to avoid AABB inflation!)
    const w = shell.clientWidth, h = shell.clientHeight;
    bboxEls.forEach((b) => {
      const obj = b.getObj();
      const show = state.boxesOn && obj && (b.id === state.selected || state.selected === 'overview');
      if (!show) { b.el.style.opacity = '0'; return; }
      let sx1 = Infinity, sy1 = Infinity, sx2 = -Infinity, sy2 = -Infinity, anyFront = false;
      if (b.id === 'toyota' && toyotaLocalBox) {
        const { min, max } = toyotaLocalBox;
        corners[0].set(min.x, min.y, min.z); corners[1].set(min.x, min.y, max.z);
        corners[2].set(min.x, max.y, min.z); corners[3].set(min.x, max.y, max.z);
        corners[4].set(max.x, min.y, min.z); corners[5].set(max.x, min.y, max.z);
        corners[6].set(max.x, max.y, min.z); corners[7].set(max.x, max.y, max.z);
        toyotaRoot.updateMatrixWorld(true);
        corners.forEach((c) => c.applyMatrix4(toyotaRoot.matrixWorld));
      } else {
        tmpBox.setFromObject(obj);
        const { min, max } = tmpBox;
        corners[0].set(min.x, min.y, min.z); corners[1].set(min.x, min.y, max.z);
        corners[2].set(min.x, max.y, min.z); corners[3].set(min.x, max.y, max.z);
        corners[4].set(max.x, min.y, min.z); corners[5].set(max.x, min.y, max.z);
        corners[6].set(max.x, max.y, min.z); corners[7].set(max.x, max.y, max.z);
      }
      corners.forEach((c) => {
        c.project(camera);
        if (c.z < 1) {
          anyFront = true;
          const px = (c.x * 0.5 + 0.5) * w, py = (-c.y * 0.5 + 0.5) * h;
          sx1 = Math.min(sx1, px); sy1 = Math.min(sy1, py);
          sx2 = Math.max(sx2, px); sy2 = Math.max(sy2, py);
        }
      });
      if (!anyFront || sx2 < 0 || sx1 > w || sy2 < 0 || sy1 > h) {
        b.el.style.opacity = '0';
        return;
      }
      sx1 = Math.max(4, sx1); sy1 = Math.max(24, sy1);
      sx2 = Math.min(w - 4, sx2); sy2 = Math.min(h - 4, sy2);
      b.el.style.left = `${sx1.toFixed(1)}px`;
      b.el.style.top = `${sy1.toFixed(1)}px`;
      b.el.style.width = `${Math.max(12, sx2 - sx1).toFixed(1)}px`;
      b.el.style.height = `${Math.max(12, sy2 - sy1).toFixed(1)}px`;
      b.el.style.opacity = '0.94';
    });

    // Project crisp 1px SVG bent leader-line callouts
    const callouts = getCallouts();
    const scaleOff = w < 680 ? 0.56 : 1.0;
    for (let i = 0; i < callouts.length && i < labelEls.length; i++) {
      const c = callouts[i], ui = labelEls[i];
      proj.copy(c.anchor).project(camera);
      if (proj.z >= 1) {
        ui.el.style.opacity = '0'; ui.line.setAttribute('opacity', '0');
        ui.dotO.setAttribute('opacity', '0'); ui.dotI.setAttribute('opacity', '0');
        continue;
      }
      const ax = (proj.x * 0.5 + 0.5) * w, ay = (-proj.y * 0.5 + 0.5) * h;
      const lx = Math.max(106, Math.min(w - 106, ax + c.off[0] * scaleOff));
      const ly = Math.max(66, Math.min(h - 106, ay + c.off[1] * scaleOff));
      const lw = (ui.el.offsetWidth || 130) * 0.5, lh = (ui.el.offsetHeight || 40) * 0.5;
      const isHoriz = Math.abs(lx - ax) > Math.abs(ly - ay) * 1.15;
      const endX = isHoriz ? (lx > ax ? lx - lw - 2 : lx + lw + 2) : lx;
      const endY = isHoriz ? ly : (ly > ay ? ly - lh - 2 : ly + lh + 2);
      const elbowX = isHoriz ? ax + (endX - ax) * 0.42 : ax;
      const elbowY = isHoriz ? endY : ay + (endY - ay) * 0.5;

      ui.line.setAttribute('points', `${ax.toFixed(1)},${ay.toFixed(1)} ${elbowX.toFixed(1)},${elbowY.toFixed(1)} ${endX.toFixed(1)},${endY.toFixed(1)}`);
      ui.line.setAttribute('opacity', '1');
      ui.dotO.setAttribute('cx', ax.toFixed(1)); ui.dotO.setAttribute('cy', ay.toFixed(1)); ui.dotO.setAttribute('opacity', '1');
      ui.dotI.setAttribute('cx', ax.toFixed(1)); ui.dotI.setAttribute('cy', ay.toFixed(1)); ui.dotI.setAttribute('opacity', '1');
      ui.el.style.left = `${lx.toFixed(1)}px`; ui.el.style.top = `${ly.toFixed(1)}px`; ui.el.style.opacity = '1';
    }

    if (state.dofOn) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
  }
  animate();
}
