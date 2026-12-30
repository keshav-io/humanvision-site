import * as THREE from './vendor/three.module.min.js';

// ==================== 1. PROCEDURAL PBR TEXTURES (NO FLAT PLASTIC!) ====================

function makeNoiseCanvas(size, fn) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  fn(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Crisp asphalt grain + micro-aggregate + subtle lane lines
function createAsphaltTextures() {
  const albedo = makeNoiseCanvas(512, (ctx, s) => {
    ctx.fillStyle = '#1c212c';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 18000; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const v = 22 + Math.floor(Math.random() * 30);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 8})`;
      ctx.fillRect(x, y, Math.random() * 2 + 1, Math.random() * 2 + 1);
    }
    // Subtle dark tire wear tracks along X
    const grad1 = ctx.createLinearGradient(0, s * 0.28, 0, s * 0.44);
    grad1.addColorStop(0, 'rgba(0,0,0,0)');
    grad1.addColorStop(0.5, 'rgba(6,8,14,0.34)');
    grad1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad1;
    ctx.fillRect(0, s * 0.28, s, s * 0.16);
    const grad2 = ctx.createLinearGradient(0, s * 0.56, 0, s * 0.72);
    grad2.addColorStop(0, 'rgba(0,0,0,0)');
    grad2.addColorStop(0.5, 'rgba(6,8,14,0.34)');
    grad2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad2;
    ctx.fillRect(0, s * 0.56, s, s * 0.16);
  });
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.repeat.set(8, 2);

  const bump = makeNoiseCanvas(512, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 20000; i++) {
      const v = Math.floor(Math.random() * 200) + 28;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
  });
  bump.repeat.set(8, 2);

  return { albedo, bump };
}

// Knobby off-road tire tread bump map
function createTireTreadTexture() {
  const tex = makeNoiseCanvas(256, (ctx, s) => {
    ctx.fillStyle = '#202020';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#e5e5e5';
    const rows = 14;
    const rh = s / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh + 2;
      ctx.fillRect(8, y, 52, rh * 0.56);
      ctx.fillRect(72, y + (r % 2) * 4, 48, rh * 0.52);
      ctx.fillRect(136, y + ((r + 1) % 2) * 4, 48, rh * 0.52);
      ctx.fillRect(196, y, 52, rh * 0.56);
    }
  });
  tex.repeat.set(1, 2);
  return tex;
}

// Fine wind-streaked lower-body road dust/weathering (zero polka dots!)
function createDustSplashTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 160, 0, 10);
  g.addColorStop(0, 'rgba(196, 162, 118, 0.46)');
  g.addColorStop(0.32, 'rgba(176, 142, 102, 0.20)');
  g.addColorStop(0.68, 'rgba(155, 125, 92, 0.05)');
  g.addColorStop(1, 'rgba(155, 125, 92, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 160);
  // Subtle horizontal windswept mist streaks
  for (let i = 0; i < 180; i++) {
    const x = Math.random() * 512;
    const y = 78 + Math.pow(Math.random(), 0.72) * 82;
    const w = 12 + Math.random() * 44;
    const h = 1 + Math.random() * 2.2;
    ctx.fillStyle = `rgba(210,180,140,${0.03 + Math.random() * 0.09})`;
    ctx.fillRect(x, y, w, h);
  }
  // Tiny micro grit flecks near very bottom edge only
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512;
    const y = 115 + Math.pow(Math.random(), 0.6) * 45;
    ctx.fillStyle = `rgba(140,110,80,${0.06 + Math.random() * 0.14})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft billowing dust/mist particle sprite
function createSoftPuffTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255, 240, 218, 0.72)');
  g.addColorStop(0.35, 'rgba(226, 202, 172, 0.36)');
  g.addColorStop(0.7, 'rgba(180, 160, 140, 0.10)');
  g.addColorStop(1, 'rgba(180, 160, 140, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft contact shadow decal under vehicles & people
function createContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 64, 18, 128, 64, 120);
  g.addColorStop(0, 'rgba(2, 6, 16, 0.88)');
  g.addColorStop(0.55, 'rgba(2, 6, 16, 0.45)');
  g.addColorStop(1, 'rgba(2, 6, 16, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  return new THREE.CanvasTexture(c);
}

// Crisp license plate texture
function makePlateTexture(text, bg = '#f8fafc', fg = '#0f172a', stripe = '#0052cc') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 72;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 72);
  ctx.fillStyle = stripe;
  ctx.fillRect(0, 0, 34, 72);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('HV', 17, 42);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 68);
  ctx.fillStyle = fg;
  ctx.font = 'bold 38px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 146, 38);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Rear spare tire badge "07" (direct homage to the crisp rally styling!)
function makeSpareBadgeTexture(num = '07') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#141820';
  ctx.fillRect(0, 0, 256, 256);
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fillStyle = '#e2dcd2';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#252d3b';
  ctx.stroke();
  ctx.fillStyle = '#181e29';
  ctx.font = 'bold 104px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(num, 128, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Volumetric headlight additive cone shader
function createVolumetricBeamMat(colorHex = 0xffe6b8, opacity = 0.24) {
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
        float rim = pow(abs(dot(vNormal, vViewDir)), 1.65);
        float alpha = fadeFar * fadeFar * fadeNear * rim * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

// Custom GLSL Atmospheric Sky Dome (Golden Sunset / Twilight / Studio)
function createSkyDome() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(0x0b1f4d) },
      uMidColor: { value: new THREE.Color(0x3b4d7a) },
      uHorizonColor: { value: new THREE.Color(0xe69f66) },
      uSunColor: { value: new THREE.Color(0xffdfa8) },
      uSunDir: { value: new THREE.Vector3(-0.72, 0.16, -0.68).normalize() },
      uSunIntensity: { value: 1.0 },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uSunIntensity;
      varying vec3 vWorldDir;
      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
        sky = mix(sky, uTopColor, smoothstep(0.20, 0.82, h));
        float sunDot = max(dot(d, uSunDir), 0.0);
        float halo = pow(sunDot, 10.0) * 0.42 * uSunIntensity;
        float core = pow(sunDot, 220.0) * 1.45 * uSunIntensity;
        sky += uSunColor * (halo + core);
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(56, 32, 20), mat);
  return { dome, mat };
}

// Procedural PMREM studio environment so glossy clearcoat SUV pops sharply!
function createReflectEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x162442);

  const skyStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 8),
    new THREE.MeshBasicMaterial({ color: 0xffe4bd, side: THREE.DoubleSide })
  );
  skyStrip.position.set(-10, 4, -8);
  skyStrip.lookAt(0, 0, 0);
  env.add(skyStrip);

  const topSoft = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  topSoft.position.set(0, 9, 0);
  topSoft.rotation.x = Math.PI / 2;
  env.add(topSoft);

  const coolFill = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 6),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
  );
  coolFill.position.set(10, 3, 6);
  coolFill.lookAt(0, 0, 0);
  env.add(coolFill);

  const tex = pmrem.fromScene(env, 0.04).texture;
  pmrem.dispose();
  return tex;
}

// ==================== 2. HIGH-DETAIL EXPEDITION 4x4 WHEEL ====================
function createOffroadWheel(tireTex, radius = 0.42, width = 0.30) {
  const wg = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x16191f,
    roughness: 0.88,
    metalness: 0.06,
    bumpMap: tireTex,
    bumpScale: 0.045,
  });
  const sidewallMat = new THREE.MeshStandardMaterial({
    color: 0x1b1f27, roughness: 0.82, metalness: 0.08,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x2c3442, metalness: 0.82, roughness: 0.28,
  });
  const alloyMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8, metalness: 0.9, roughness: 0.2,
  });

  // Main tire tread drum
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 32), [tireMat, sidewallMat, sidewallMat]);
  tire.rotation.x = Math.PI / 2;
  wg.add(tire);

  // Rounded sidewall torus bulge on both sides
  const bulgeGeo = new THREE.TorusGeometry(radius - 0.06, 0.062, 12, 32);
  const b1 = new THREE.Mesh(bulgeGeo, sidewallMat); b1.position.z = width * 0.40;
  const b2 = b1.clone(); b2.position.z = -width * 0.40;
  wg.add(b1, b2);

  // Recessed rim barrel + beadlock ring
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.02, 24), rimMat);
  drum.rotation.x = Math.PI / 2;
  wg.add(drum);

  const beadRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.55, 0.022, 10, 28), alloyMat);
  beadRing.position.z = width * 0.50;
  wg.add(beadRing);

  // 6 muscular alloy spokes + center hub + 6 lug bolts
  const spokeGeo = new THREE.BoxGeometry(radius * 1.04, 0.052, 0.032);
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(spokeGeo, alloyMat);
    s.rotation.z = (i / 6) * Math.PI;
    s.position.z = width * 0.49;
    wg.add(s);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.08, 16), rimMat);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = width * 0.50;
  wg.add(hub);

  const cal = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.17, 0.07),
    new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.45, roughness: 0.3 })
  );
  cal.position.set(radius * 0.28, 0.05, width * 0.35);
  wg.add(cal);

  return wg;
}

// ==================== 3. SCULPTED EXPEDITION 4x4 SUV (REEL-INSPIRED DETAIL!) ====================
function createExpeditionSUV(tireTex, dustTex, shadowTex) {
  const root = new THREE.Group();
  const bodyBounce = new THREE.Group(); // Suspends above axles for realistic bump roll!
  root.add(bodyBounce);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e5c9e, // Rich expedition cobalt blue like reel!
    metalness: 0.48,
    roughness: 0.26,
    clearcoat: 0.95,
    clearcoatRoughness: 0.10,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xe5e2dc, roughness: 0.38, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x181d26, roughness: 0.58, metalness: 0.32 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.26, metalness: 0.88 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9ad4f5, transparent: true, opacity: 0.28, roughness: 0.06, metalness: 0.2,
  });
  const dustOverlayMat = new THREE.MeshBasicMaterial({ map: dustTex, transparent: true, depthWrite: false });

  // Ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.85),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0.05, 0.02, 0);
  root.add(shadow);

  // Underbody chassis + skid plate + differential frame
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.24, 1.56), trimMat);
  chassis.position.set(0.0, 0.52, 0);
  bodyBounce.add(chassis);

  // Sculpted main body hull (beveled profile, crisp hood line, boxier expedition rear)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.02, 0.54);
  hullShape.lineTo(1.94, 0.54);
  hullShape.quadraticCurveTo(2.08, 0.58, 2.08, 0.84);
  hullShape.lineTo(2.04, 1.08);
  hullShape.lineTo(0.84, 1.14);
  hullShape.lineTo(-1.98, 1.14);
  hullShape.quadraticCurveTo(-2.06, 1.12, -2.06, 0.90);
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.56, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 4,
  });
  hullGeo.translate(0, 0, -0.78);
  bodyBounce.add(new THREE.Mesh(hullGeo, paintMat));

  // Raised hood power dome + air scoop vents
  const hoodDome = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.09, 1.02), paintMat);
  hoodDome.position.set(1.36, 1.20, 0);
  const hoodTrim = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.72), trimMat);
  hoodTrim.position.set(1.70, 1.22, 0);
  bodyBounce.add(hoodDome, hoodTrim);

  // Lower body dust-splash decals on both sides (huge realism boost!)
  const splashGeo = new THREE.PlaneGeometry(3.85, 0.52);
  const splashR = new THREE.Mesh(splashGeo, dustOverlayMat);
  splashR.position.set(0.0, 0.80, 0.855);
  const splashL = splashR.clone();
  splashL.position.z = -0.855;
  splashL.rotation.y = Math.PI;
  bodyBounce.add(splashR, splashL);

  // White contrasting beltline stripe (just like classic expedition SUVs!)
  const stripeGeo = new THREE.BoxGeometry(3.96, 0.06, 1.72);
  const beltStripe = new THREE.Mesh(stripeGeo, roofMat);
  beltStripe.position.set(0.02, 1.12, 0);
  bodyBounce.add(beltStripe);

  // Smooth curved wheel-arch fender flares over all 4 tires (extruded arch, zero boxy sticks!)
  const archShape = new THREE.Shape();
  archShape.absarc(0, 0, 0.56, 0, Math.PI, false);
  archShape.absarc(0, 0, 0.45, Math.PI, 0, true);
  archShape.closePath();
  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.20, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2, curveSegments: 20,
  });
  archGeo.translate(0, 0, -0.10);

  const flarePos = [[1.32, 0.48, 0.86], [-1.26, 0.48, 0.86], [1.32, 0.48, -0.86], [-1.26, 0.48, -0.86]];
  flarePos.forEach(([fx, fy, fz]) => {
    const sign = Math.sign(fz);
    const arch = new THREE.Mesh(archGeo, trimMat);
    arch.position.set(fx, fy, fz);
    // Mud flap behind each wheel
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.24), trimMat);
    flap.position.set(fx - 0.50, fy + 0.02, fz - sign * 0.03);
    bodyBounce.add(arch, flap);
  });

  // Heavy-duty side rock sliders / running boards
  [0.92, -0.92].forEach((sz) => {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.07, 0.18), trimMat);
    step.position.set(0.02, 0.48, sz);
    bodyBounce.add(step);
  });

  // Cabin Greenhouse (Open clear side for Driver visibility!)
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.11, 1.54), roofMat);
  roofCap.position.set(-0.60, 1.88, 0);
  bodyBounce.add(roofCap);

  // Sculpted pillars (A, B, C, D)
  [0.72, -0.72].forEach((pz) => {
    const aP = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.78, 0.09), paintMat);
    aP.position.set(0.76, 1.50, pz);
    aP.rotation.z = 0.30;
    const cP = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.74, 0.09), paintMat);
    cP.position.set(-1.12, 1.50, pz);
    const dP = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.74, 0.09), paintMat);
    dP.position.set(-1.90, 1.50, pz);
    bodyBounce.add(aP, cP, dP);
  });
  // Far-side B-pillar (leave near-side open so door swings cleanly!)
  const farBP = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.74, 0.09), paintMat);
  farBP.position.set(-0.18, 1.50, -0.72);
  bodyBounce.add(farBP);

  // Tinted Glass Windshield + Rear + Far Side
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.74), glassMat);
  windshield.position.set(0.78, 1.50, 0);
  windshield.rotation.y = Math.PI / 2;
  windshield.rotation.x = -0.30;
  bodyBounce.add(windshield);

  const farGlass = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.62, 0.03), glassMat);
  farGlass.position.set(-0.62, 1.50, -0.72);
  bodyBounce.add(farGlass);

  const nearRearGlass = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.60, 0.03), glassMat);
  nearRearGlass.position.set(-1.51, 1.50, 0.72);
  bodyBounce.add(nearRearGlass);

  // Side Snorkel climbing right A-pillar (iconic detail from the reel!)
  const snorkelBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.62, 12), trimMat);
  snorkelBase.rotation.z = Math.PI / 2;
  snorkelBase.position.set(1.18, 1.21, -0.84);
  const snorkelRise = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.84, 12), trimMat);
  snorkelRise.position.set(0.82, 1.58, -0.84);
  snorkelRise.rotation.z = 0.28;
  const snorkelHead = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), trimMat);
  snorkelHead.position.set(0.72, 2.0, -0.84);
  bodyBounce.add(snorkelBase, snorkelRise, snorkelHead);

  // Interior Cockpit (Seat, Dashboard, Glowing Display, Steering Wheel)
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.30, 1.42), trimMat);
  dash.position.set(0.56, 1.18, 0);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.13), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  screen.position.set(0.36, 1.25, 0.02);
  screen.rotation.y = -Math.PI / 2;
  const steer = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 20), metalMat);
  steer.position.set(0.30, 1.30, 0.30);
  steer.rotation.y = Math.PI / 2;
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.62, 0.48), new THREE.MeshStandardMaterial({ color: 0x262f3e, roughness: 0.72 }));
  seatBack.position.set(-0.32, 1.30, 0.30);
  bodyBounce.add(dash, screen, steer, seatBack);

  // Animated Hinged Front Door (z = +0.80)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0.66, 0.86, 0.81);
  const doorSkin = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.56, 0.075), paintMat);
  doorSkin.position.set(-0.54, 0.0, 0);
  const doorBelt = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.06, 0.085), roofMat);
  doorBelt.position.set(-0.54, 0.25, 0);
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.045, 0.06), metalMat);
  doorHandle.position.set(-0.88, 0.14, 0.045);
  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.06, 0.06), trimMat);
  doorFrameTop.position.set(-0.52, 0.90, -0.04);
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.58, 0.025), glassMat);
  doorGlass.position.set(-0.52, 0.58, -0.04);
  // Sculpted side mirror on door
  const mirrorStem = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.16), trimMat);
  mirrorStem.position.set(-0.16, 0.34, 0.08);
  const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.20), trimMat);
  mirrorCap.position.set(-0.18, 0.36, 0.19);
  doorPivot.add(doorSkin, doorBelt, doorHandle, doorFrameTop, doorGlass, mirrorStem, mirrorCap);
  bodyBounce.add(doorPivot);

  // Far-side wing mirror
  const mirrorCapR = mirrorCap.clone();
  mirrorCapR.position.set(0.48, 1.22, -0.98);
  bodyBounce.add(mirrorCapR);

  // Front Fascia: Recessed 7-Slot Grille, Round Halo LED Headlights, Steel Bumper, Tow Hooks & Skid Plate
  const grilleBack = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.38, 1.48), trimMat);
  grilleBack.position.set(2.07, 0.90, 0);
  bodyBounce.add(grilleBack);
  for (let i = -3; i <= 3; i++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.06), roofMat);
    slot.position.set(2.13, 0.90, i * 0.115);
    bodyBounce.add(slot);
  }

  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff5db });
  [0.54, -0.54].forEach((z) => {
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.022, 10, 22), metalMat);
    bezel.rotation.y = Math.PI / 2;
    bezel.position.set(2.12, 0.92, z);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.115, 20), headMat);
    lens.rotation.y = Math.PI / 2;
    lens.position.set(2.125, 0.92, z);
    bodyBounce.add(bezel, lens);

    // Volumetric headlight beam cone!
    const beamGeo = new THREE.ConeGeometry(1.15, 6.2, 22, 1, true);
    beamGeo.rotateZ(Math.PI / 2);
    beamGeo.translate(3.1, 0, 0);
    const beam = new THREE.Mesh(beamGeo, createVolumetricBeamMat(0xffdf9e, 0.26));
    beam.position.set(2.15, 0.90, z);
    beam.rotation.z = -0.10;
    bodyBounce.add(beam);
  });

  // Heavy-duty off-road front bumper + skid plate + red tow hooks
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 1.84), trimMat);
  frontBumper.position.set(2.14, 0.56, 0);
  const skidPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.96), metalMat);
  skidPlate.position.set(2.04, 0.41, 0);
  skidPlate.rotation.z = 0.35;
  const towMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.4 });
  [-0.38, 0.38].forEach((tz) => {
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 14), towMat);
    hook.position.set(2.28, 0.52, tz);
    bodyBounce.add(hook);
  });
  bodyBounce.add(frontBumper, skidPlate);

  // Front crisp license plate
  const fPlate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.56), [
    new THREE.MeshBasicMaterial({ map: makePlateTexture('HV-26-AI') }),
    trimMat, trimMat, trimMat, trimMat, trimMat,
  ]);
  fPlate.position.set(2.29, 0.54, 0);
  bodyBounce.add(fPlate);

  // Expedition Roof Rack Cage + LED Light Bar + Jerry Cans + Duffel Case!
  const rackY = 1.98;
  const rackRailGeo = new THREE.CylinderGeometry(0.025, 0.025, 2.52, 8);
  rackRailGeo.rotateZ(Math.PI / 2);
  [0.64, -0.64].forEach((rz) => {
    const r = new THREE.Mesh(rackRailGeo, trimMat);
    r.position.set(-0.62, rackY + 0.06, rz);
    bodyBounce.add(r);
  });
  for (let rx = -1.78; rx <= 0.56; rx += 0.58) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 1.30), trimMat);
    bar.position.set(rx, rackY, 0);
    bodyBounce.add(bar);
  }
  // Roof glowing LED Light Bar + wide volumetric beam!
  const barHousing = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 1.24), trimMat);
  barHousing.position.set(0.62, rackY + 0.04, 0);
  const barLens = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 1.18), new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  barLens.position.set(0.68, rackY + 0.04, 0);
  const roofBeamGeo = new THREE.CylinderGeometry(0.55, 1.8, 6.8, 18, 1, true);
  roofBeamGeo.rotateZ(-Math.PI / 2);
  roofBeamGeo.translate(3.4, 0, 0);
  const roofBeam = new THREE.Mesh(roofBeamGeo, createVolumetricBeamMat(0xe0f2fe, 0.14));
  roofBeam.position.set(0.70, rackY + 0.04, 0);
  roofBeam.rotation.z = -0.14;
  bodyBounce.add(barHousing, barLens, roofBeam);

  // Cargo case + olive jerry cans + red pack on roof rack
  const cargoBox = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.28, 0.72), new THREE.MeshStandardMaterial({ color: 0x3b4240, roughness: 0.72 }));
  cargoBox.position.set(-1.18, rackY + 0.16, 0.16);
  const jerryMat = new THREE.MeshStandardMaterial({ color: 0x4b6346, roughness: 0.55 });
  const jCan1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.30, 0.18), jerryMat);
  jCan1.position.set(-0.22, rackY + 0.16, -0.34);
  const jCan2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.30, 0.18), new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.5 }));
  jCan2.position.set(-0.22, rackY + 0.16, -0.10);
  bodyBounce.add(cargoBox, jCan1, jCan2);

  // Rear Spare Tire with "07" Cover + Glowing Tail Lights + Rear Waving Whip Flag!
  const spareGroup = new THREE.Group();
  spareGroup.position.set(-2.14, 1.06, 0);
  spareGroup.rotation.y = -Math.PI / 2;
  const spareTire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.28, 26),
    new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.88 })
  );
  spareTire.rotation.x = Math.PI / 2;
  const spareFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.35, 28),
    new THREE.MeshBasicMaterial({ map: makeSpareBadgeTexture('07') })
  );
  spareFace.position.z = 0.145;
  spareGroup.add(spareTire, spareFace);
  bodyBounce.add(spareGroup);

  const tailGlow = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
  [0.64, -0.64].forEach((tz) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.16), tailGlow);
    tl.position.set(-2.06, 0.96, tz);
    bodyBounce.add(tl);
  });

  // Live waving red desert/rally whip flag!
  const whipPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 1.25, 6), trimMat);
  whipPole.position.set(-1.92, 2.48, -0.58);
  whipPole.rotation.z = 0.16;
  const flagGeo = new THREE.PlaneGeometry(0.42, 0.26, 8, 2);
  flagGeo.translate(-0.21, 0, 0);
  const flagMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6, side: THREE.DoubleSide });
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(-2.02, 2.98, -0.58);
  bodyBounce.add(whipPole, flagMesh);

  // 4 High-Detail Off-Road Wheels attached to root (so they stay firmly planted on asphalt!)
  const wheelCoords = [
    [1.32, 0.42, 0.90],
    [-1.26, 0.42, 0.90],
    [1.32, 0.42, -0.90],
    [-1.26, 0.42, -0.90],
  ];
  const wheels = [];
  wheelCoords.forEach(([wx, wy, wz]) => {
    const w = createOffroadWheel(tireTex, 0.42, 0.30);
    w.position.set(wx, wy, wz);
    if (wz < 0) w.rotation.y = Math.PI;
    root.add(w);
    wheels.push(w);
  });

  return { root, bodyBounce, paintMat, doorPivot, wheels, flagMesh, flagBasePos: flagGeo.attributes.position.array.slice() };
}

// ==================== 4. ARTICULATED HUMAN FIGURES ====================
function createDetailedPerson({ upperHex, lowerHex, shoeHex = 0xf8fafc, backpackHex = null, masked = false, shadowTex }) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xebb991, roughness: 0.48 });
  const upperMat = new THREE.MeshStandardMaterial({ color: upperHex, roughness: 0.46 });
  const lowerMat = new THREE.MeshStandardMaterial({ color: lowerHex, roughness: 0.62 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeHex, roughness: 0.38 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1f2c, roughness: 0.72 });

  const sh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.95),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.02;
  g.add(sh);

  // Head + layered hair + brows + eyes + nose + optional mask
  const headG = new THREE.Group();
  headG.position.y = 1.56;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 0.14, 12), skinMat);
  neck.position.y = -0.14;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 22, 22), skinMat);
  head.scale.set(0.92, 1.06, 0.98);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.162, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
  hair.position.set(0, 0.03, -0.02);
  hair.rotation.x = -0.22;
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), eyeMat);
  eyeL.position.set(-0.048, 0.02, 0.138);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.048;
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.055, 0.038), skinMat);
  nose.position.set(0, -0.01, 0.152);
  headG.add(neck, head, hair, eyeL, eyeR, nose);

  if (masked) {
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.07), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 }));
    mask.position.set(0, -0.055, 0.128);
    headG.add(mask);
  }
  g.add(headG);

  // Jacket Torso + Collar + Center Zip Seam + Shoulders
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.165, 0.56, 16), upperMat);
  torso.position.y = 1.12;
  torso.scale.set(1.08, 1.0, 0.72);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.028, 8, 18), upperMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.39;
  const zip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.54, 0.02), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));
  zip.position.set(0, 1.12, 0.145);
  g.add(torso, collar, zip);

  // Arms + Hands
  const armGeo = new THREE.CapsuleGeometry(0.055, 0.38, 6, 12);
  const handGeo = new THREE.SphereGeometry(0.048, 10, 10);
  const armL = new THREE.Group(); armL.position.set(-0.24, 1.30, 0);
  const armLM = new THREE.Mesh(armGeo, upperMat); armLM.position.y = -0.22;
  const handL = new THREE.Mesh(handGeo, skinMat); handL.position.y = -0.45;
  armL.add(armLM, handL);
  const armR = new THREE.Group(); armR.position.set(0.24, 1.30, 0);
  const armRM = new THREE.Mesh(armGeo, upperMat); armRM.position.y = -0.22;
  const handR = new THREE.Mesh(handGeo, skinMat); handR.position.y = -0.45;
  armR.add(armRM, handR);
  g.add(armL, armR);

  // Optional Backpack with pocket detail
  if (backpackHex !== null) {
    const pMat = new THREE.MeshStandardMaterial({ color: backpackHex, roughness: 0.58 });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.40, 0.16), pMat);
    pack.position.set(0, 1.15, -0.20);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.05), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }));
    pocket.position.set(0, 1.04, -0.29);
    g.add(pack, pocket);
  }

  // Connected Hip / Pelvis + Belt
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.165, 0.15, 16), lowerMat);
  pelvis.position.y = 0.84;
  pelvis.scale.set(1.06, 1.0, 0.78);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.174, 0.174, 0.045, 16), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 }));
  belt.position.y = 0.90;
  belt.scale.set(1.06, 1.0, 0.78);
  // Smooth rounded shoulder caps so arms blend seamlessly into jacket
  const shGeo = new THREE.SphereGeometry(0.088, 12, 12);
  const shL = new THREE.Mesh(shGeo, upperMat); shL.position.set(-0.21, 1.32, 0);
  const shR = new THREE.Mesh(shGeo, upperMat); shR.position.set(0.21, 1.32, 0);
  g.add(pelvis, belt, shL, shR);

  // Legs seamlessly joined to pelvis + flush sneakers with dark rubber sole (zero floating gap!)
  const legGeo = new THREE.CapsuleGeometry(0.078, 0.56, 8, 14);
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
  const buildShoe = () => {
    const sg = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.075, 0.25), shoeMat);
    upper.position.set(0, 0.052, 0.045);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), shoeMat);
    toe.scale.set(1.0, 0.62, 1.0);
    toe.position.set(0, 0.048, 0.155);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.132, 0.024, 0.265), soleMat);
    sole.position.set(0, 0.012, 0.05);
    sg.add(upper, toe, sole);
    return sg;
  };
  const legL = new THREE.Group(); legL.position.set(-0.098, 0.80, 0);
  const legLM = new THREE.Mesh(legGeo, lowerMat); legLM.position.y = -0.36;
  const shoeL = buildShoe(); shoeL.position.y = -0.80;
  legL.add(legLM, shoeL);
  const legR = new THREE.Group(); legR.position.set(0.098, 0.80, 0);
  const legRM = new THREE.Mesh(legGeo, lowerMat); legRM.position.y = -0.36;
  const shoeR = buildShoe(); shoeR.position.y = -0.80;
  legR.add(legRM, shoeR);
  g.add(legL, legR);

  return { group: g, upperMat, lowerMat, limbs: { legL, legR, armL, armR, headG } };
}

// ==================== 5. SECONDARY TRAFFIC SEDAN ====================
function createTrafficSedan(tireTex, shadowTex) {
  const g = new THREE.Group();
  const sh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 1.8),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; g.add(sh);

  const paint = new THREE.MeshPhysicalMaterial({ color: 0xbe123c, metalness: 0.56, roughness: 0.24, clearcoat: 0.95 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x0f2554, metalness: 0.85, roughness: 0.14 });
  const s = new THREE.Shape();
  s.moveTo(-1.55, 0.28); s.lineTo(1.56, 0.28); s.quadraticCurveTo(1.66, 0.38, 1.60, 0.62);
  s.lineTo(0.95, 0.72); s.lineTo(0.35, 1.12); s.lineTo(-0.82, 1.12);
  s.lineTo(-1.42, 0.70); s.quadraticCurveTo(-1.60, 0.58, -1.55, 0.28);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 1.18, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3 });
  geo.translate(0, 0, -0.59);
  g.add(new THREE.Mesh(geo, paint));

  const win = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.32, 1.24), glass);
  win.position.set(-0.22, 0.91, 0); g.add(win);

  const hl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.10, 0.96), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  hl.position.set(1.64, 0.50, 0); g.add(hl);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.13, 0.46), new THREE.MeshBasicMaterial({ map: makePlateTexture('DL-01-CV') }));
  plate.position.set(1.66, 0.38, 0); g.add(plate);

  const wheels = [];
  [[0.96, 0.28, 0.62], [-0.96, 0.28, 0.62], [0.96, 0.28, -0.62], [-0.96, 0.28, -0.62]].forEach(([wx, wy, wz]) => {
    const w = createOffroadWheel(tireTex, 0.28, 0.20);
    w.position.set(wx, wy, wz);
    if (wz < 0) w.rotation.y = Math.PI;
    g.add(w);
    wheels.push(w);
  });
  return { group: g, wheels };
}

// ==================== 6. TRAFFIC SIGNAL ====================
function createTrafficSignal() {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.10, 3.6, 14), poleMat);
  pole.position.y = 1.8;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.10, 0.10), poleMat);
  arm.position.set(-0.68, 3.4, 0);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.84, 0.26), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 }));
  housing.position.set(-1.26, 3.05, 0);
  const grn = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), new THREE.MeshBasicMaterial({ color: 0x10b981 }));
  grn.position.set(-1.26, 2.81, 0.13);
  const amb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), new THREE.MeshBasicMaterial({ color: 0x451a03 }));
  amb.position.set(-1.26, 3.05, 0.13);
  const red = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), new THREE.MeshBasicMaterial({ color: 0x450a0a }));
  red.position.set(-1.26, 3.29, 0.13);
  g.add(pole, arm, housing, red, amb, grn);
  return g;
}

// ==================== 7. MAIN SCENE CONTROLLER ====================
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
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x3a435a, 0.022);
  scene.environment = createReflectEnv(renderer);

  const { dome: skyDome, mat: skyMat } = createSkyDome();
  scene.add(skyDome);

  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 120);

  // Cinematic Three-Point Golden-vs-Cobalt Lighting Rig!
  const hemiLight = new THREE.HemisphereLight(0xbdd5ff, 0x3b2c20, 0.95);
  const sunLight = new THREE.DirectionalLight(0xffdfb0, 2.35);
  sunLight.position.set(-10, 6.5, -8);
  const fillLight = new THREE.DirectionalLight(0x60a5fa, 1.05);
  fillLight.position.set(8, 7, 10);
  scene.add(hemiLight, sunLight, fillLight);

  // Shared procedural PBR textures
  const { albedo: asphaltTex, bump: asphaltBump } = createAsphaltTextures();
  const tireTex = createTireTreadTexture();
  const dustTex = createDustSplashTexture();
  const puffTex = createSoftPuffTexture();
  const shadowTex = createContactShadowTexture();

  // ==================== INFINITE HIGHWAY, DISTANT SKYLINE & STREETLAMPS ====================
  const roadMat = new THREE.MeshStandardMaterial({
    map: asphaltTex, bumpMap: asphaltBump, bumpScale: 0.035, roughness: 0.72, metalness: 0.16,
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(110, 14), roadMat);
  road.rotation.x = -Math.PI / 2;
  scene.add(road);

  // Sandy/urban shoulder extending into atmospheric horizon haze
  const terrainMat = new THREE.MeshStandardMaterial({ color: 0x3a322d, roughness: 0.95, metalness: 0.02 });
  const terrain = new THREE.Mesh(new THREE.PlaneGeometry(140, 110), terrainMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = -0.04;
  scene.add(terrain);

  // Sidewalk curb & dashed scrolling lane lines
  const curb = new THREE.Mesh(new THREE.BoxGeometry(110, 0.18, 2.6), new THREE.MeshStandardMaterial({ color: 0x263147, roughness: 0.78 }));
  curb.position.set(0, 0.09, -5.6);
  scene.add(curb);

  const laneDashes = [];
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.65 });
  for (let i = -8; i <= 8; i++) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.13), dashMat);
    d.rotation.x = -Math.PI / 2;
    d.position.set(i * 4.4, 0.015, -1.65);
    scene.add(d);
    laneDashes.push(d);
  }
  // Solid road edge lines
  const edgeMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.68 });
  const edgeNear = new THREE.Mesh(new THREE.PlaneGeometry(110, 0.14), edgeMat);
  edgeNear.rotation.x = -Math.PI / 2; edgeNear.position.set(0, 0.015, 2.9);
  const edgeFar = edgeNear.clone(); edgeFar.position.z = -4.2;
  scene.add(edgeNear, edgeFar);

  // Distant atmospheric city skyline silhouettes (smart-city counterpart to Jaisalmer fort!)
  const cityGroup = new THREE.Group();
  const cityMat = new THREE.MeshBasicMaterial({ color: 0x1e2942, transparent: true, opacity: 0.78 });
  for (let i = 0; i < 28; i++) {
    const bw = 1.8 + Math.random() * 2.8;
    const bh = 2.6 + Math.random() * 7.8;
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 2.5), cityMat);
    const angle = Math.PI + (i / 27 - 0.5) * Math.PI * 0.9;
    bldg.position.set(Math.sin(angle) * 38, bh * 0.5 - 0.2, Math.cos(angle) * 30 - 6);
    cityGroup.add(bldg);
  }
  scene.add(cityGroup);

  // Warm roadside streetlamps rushing past in background
  const streetLamps = [];
  const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffdf9e });
  for (let i = -3; i <= 3; i++) {
    const lg = new THREE.Group();
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.6, 8), lampPoleMat);
    p.position.y = 2.3;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.4), lampPoleMat);
    arm.position.set(0, 4.55, 0.65);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.42), lampGlowMat);
    bulb.position.set(0, 4.48, 1.26);
    lg.add(p, arm, bulb);
    lg.position.set(i * 11, 0, -5.1);
    scene.add(lg);
    streetLamps.push(lg);
  }

  // Zebra crosswalk beside pedestrian zone
  const zebraMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.58 });
  for (let z = -3.8; z <= 2.4; z += 0.68) {
    const zBar = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.28), zebraMat);
    zBar.rotation.x = -Math.PI / 2;
    zBar.position.set(4.6, 0.014, z);
    scene.add(zBar);
  }

  // ==================== HERO ENTITIES ====================
  const suv = createExpeditionSUV(tireTex, dustTex, shadowTex);
  suv.root.position.set(-0.35, 0, 0.65);
  scene.add(suv.root);

  const driver = createDetailedPerson({ upperHex: 0x10b981, lowerHex: 0x1e293b, masked: false, shadowTex });
  driver.group.scale.setScalar(0.84);
  scene.add(driver.group);

  const pedestrian = createDetailedPerson({ upperHex: 0xf59e0b, lowerHex: 0x1d4ed8, backpackHex: 0x0f172a, masked: true, shadowTex });
  pedestrian.group.position.set(4.6, 0, -0.4);
  scene.add(pedestrian.group);

  const sedan = createTrafficSedan(tireTex, shadowTex);
  sedan.group.position.set(1.2, 0, -2.9);
  sedan.group.rotation.y = Math.PI;
  scene.add(sedan.group);

  const signal = createTrafficSignal();
  signal.position.set(6.2, 0, -4.6);
  scene.add(signal);

  const clickRoots = [
    { id: 'floating_car', obj: suv.root },
    { id: 'driver', obj: driver.group },
    { id: 'pedestrian', obj: pedestrian.group },
    { id: 'sedan', obj: sedan.group },
    { id: 'signal', obj: signal },
  ];
  clickRoots.forEach(({ id, obj }) => {
    obj.traverse((c) => { if (c.isMesh) c.userData.entityId = id; });
  });

  // ==================== VOLUMETRIC DUST PLUMES & MOTION-BLUR SPEED STREAKS ====================
  const dustCount = 48;
  const dustSprites = [];
  for (let i = 0; i < dustCount; i++) {
    const spMat = new THREE.SpriteMaterial({ map: puffTex, transparent: true, opacity: 0.25, depthWrite: false });
    const sp = new THREE.Sprite(spMat);
    const side = i % 2 === 0 ? 0.90 : -0.90;
    sp.userData = {
      age: Math.random(),
      life: 0.8 + Math.random() * 0.7,
      side,
      vx: -2.8 - Math.random() * 2.2,
      vy: 0.35 + Math.random() * 0.65,
      vz: (Math.random() - 0.5) * 0.7,
      scaleBase: 0.55 + Math.random() * 0.6,
    };
    scene.add(sp);
    dustSprites.push(sp);
  }

  // Motion-blur horizontal speed streaks along highway
  const streakCount = 42;
  const streakPos = new Float32Array(streakCount * 6);
  const streakMeta = [];
  for (let i = 0; i < streakCount; i++) {
    const x = (Math.random() - 0.5) * 28;
    const y = 0.08 + Math.random() * 1.9;
    const z = -4.2 + Math.random() * 8.4;
    const len = 0.9 + Math.random() * 1.9;
    streakMeta.push({ x, y, z, len, spd: 8 + Math.random() * 10 });
  }
  const streakGeo = new THREE.BufferGeometry();
  streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPos, 3));
  const streakMat = new THREE.LineBasicMaterial({ color: 0xffdfad, transparent: true, opacity: 0.22 });
  const streaks = new THREE.LineSegments(streakGeo, streakMat);
  scene.add(streaks);

  // ==================== LIGHTING PRESETS (GOLDEN / TWILIGHT / STUDIO) ====================
  const LIGHTING = {
    golden: {
      top: 0x172b5c, mid: 0x4b587c, horizon: 0xe6a167, sun: 0xffdfa8, sunInt: 1.15,
      fog: 0x62575a, fogD: 0.020, sunColor: 0xffd79e, sunI: 2.55, fill: 0x6fa8ff, fillI: 0.95,
      hemiTop: 0xc2d4ff, hemiBot: 0x5c3e26, hemiI: 0.95, terrain: 0x4a3b2e, exp: 1.24, streak: 0xffe2b0,
    },
    twilight: {
      top: 0x050e28, mid: 0x0d265c, horizon: 0x1d5f9e, sun: 0x7dd3fc, sunInt: 0.55,
      fog: 0x0c1e44, fogD: 0.024, sunColor: 0x93c5fd, sunI: 1.55, fill: 0x38bdf8, fillI: 1.35,
      hemiTop: 0x60a5fa, hemiBot: 0x0b1736, hemiI: 0.85, terrain: 0x111a30, exp: 1.18, streak: 0x7dd3fc,
    },
    studio: {
      top: 0x1e293b, mid: 0x26354d, horizon: 0x475569, sun: 0xe2e8f0, sunInt: 0.2,
      fog: 0x1f2d42, fogD: 0.014, sunColor: 0xffffff, sunI: 2.2, fill: 0x93c5fd, fillI: 1.15,
      hemiTop: 0xffffff, hemiBot: 0x1e293b, hemiI: 1.1, terrain: 0x1a2232, exp: 1.2, streak: 0x93c5fd,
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
    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunI;
    fillLight.color.setHex(p.fill);
    fillLight.intensity = p.fillI;
    hemiLight.color.setHex(p.hemiTop);
    hemiLight.groundColor.setHex(p.hemiBot);
    hemiLight.intensity = p.hemiI;
    terrainMat.color.setHex(p.terrain);
    streakMat.color.setHex(p.streak);
    renderer.toneMappingExposure = p.exp;
  }
  applyLighting('golden');

  // ==================== INTERACTIVE STATE & HIGH-PASS 1PX SVG CALLOUTS ====================
  const state = {
    selected: 'floating_car',
    driverExited: false,
    exitProgress: 0,
    speedMode: 'cruise', // 'cruise' | 'fast' | 'hover'
    carColorName: 'Expedition Blue',
    hoodieColorName: 'Emerald Green',
  };

  const CAM_PRESETS = {
    floating_car: { look: new THREE.Vector3(-0.2, 1.15, 0.5), yaw: 0.56, pitch: 0.21, dist: 7.5 },
    driver:       { look: new THREE.Vector3(0.25, 1.0, 1.65), yaw: 0.26, pitch: 0.20, dist: 5.5 },
    pedestrian:   { look: new THREE.Vector3(4.6, 1.05, -0.4), yaw: 0.36, pitch: 0.20, dist: 5.4 },
    sedan:        { look: new THREE.Vector3(1.1, 0.78, -2.9), yaw: 0.52, pitch: 0.22, dist: 6.4 },
    signal:       { look: new THREE.Vector3(5.2, 2.35, -4.4), yaw: 0.25, pitch: 0.16, dist: 6.8 },
  };

  let targetLook = CAM_PRESETS.floating_car.look.clone();
  let curLook = targetLook.clone();
  let targetYaw = CAM_PRESETS.floating_car.yaw, curYaw = targetYaw;
  let targetPitch = CAM_PRESETS.floating_car.pitch, curPitch = targetPitch;
  let targetDist = CAM_PRESETS.floating_car.dist, curDist = targetDist;

  function getActiveCallouts() {
    const sy = suv.bodyBounce.position.y + suv.root.position.y;
    const sx = suv.root.position.x, sz = suv.root.position.z;

    if (state.selected === 'floating_car') {
      return [
        { k: 'Class', v: 'Expedition 4x4 · SUV', anchor: new THREE.Vector3(sx - 0.15, sy + 2.02, sz), off: [12, -88], click: null },
        { k: 'Plate', v: 'HV-26-AI · OCR 99.9%', anchor: new THREE.Vector3(sx + 2.28, sy + 0.54, sz), off: [135, 22], click: null },
        { k: 'Tires', v: 'Knobby Off-Road · 6-Spoke', anchor: new THREE.Vector3(sx + 1.32, 0.42, sz + 0.90), off: [148, 86], click: null },
        { k: 'Paint', v: `${state.carColorName} · Clearcoat`, anchor: new THREE.Vector3(sx - 0.15, sy + 0.94, sz + 0.86), off: [-140, 74], click: null },
        { k: 'Cabin', v: state.driverExited ? 'Door Open · Exited' : 'Driver Inside (Click)', anchor: new THREE.Vector3(sx - 0.22, sy + 1.48, sz + 0.45), off: [-185, -52], click: 'toggle_door' },
      ];
    }
    if (state.selected === 'driver') {
      const dp = driver.group.position;
      return [
        { k: 'Face', v: 'Front Pose 0° · Unmasked', anchor: new THREE.Vector3(dp.x, dp.y + 1.34, dp.z + 0.08), off: [138, -54], click: null },
        { k: 'Upper Cloth', v: `${state.hoodieColorName} Jacket`, anchor: new THREE.Vector3(dp.x + 0.12, dp.y + 0.96, dp.z + 0.12), off: [152, -4], click: null },
        { k: 'Lower Cloth', v: 'Charcoal Slim Jeans', anchor: new THREE.Vector3(dp.x + 0.08, dp.y + 0.45, dp.z + 0.06), off: [148, 52], click: null },
        { k: 'Footwear', v: 'White Sneakers', anchor: new THREE.Vector3(dp.x - 0.06, dp.y + 0.08, dp.z + 0.10), off: [-138, -12], click: null },
      ];
    }
    if (state.selected === 'pedestrian') {
      const pp = pedestrian.group.position;
      return [
        { k: 'Face / Mask', v: 'Surgical Mask · Front', anchor: new THREE.Vector3(pp.x, pp.y + 1.58, pp.z + 0.1), off: [-150, -58], click: null },
        { k: 'Upper Cloth', v: 'Amber Puffer Jacket', anchor: new THREE.Vector3(pp.x + 0.15, pp.y + 1.12, pp.z), off: [145, -18], click: null },
        { k: 'Lower Cloth', v: 'Navy Denim Jeans', anchor: new THREE.Vector3(pp.x + 0.08, pp.y + 0.46, pp.z), off: [142, 46], click: null },
        { k: 'Accessory', v: 'Black Backpack', anchor: new THREE.Vector3(pp.x - 0.08, pp.y + 1.12, pp.z - 0.24), off: [-150, 18], click: null },
      ];
    }
    if (state.selected === 'sedan') {
      const sp = sedan.group.position;
      return [
        { k: 'Class', v: 'Traffic Sedan · Moving', anchor: new THREE.Vector3(sp.x, sp.y + 1.14, sp.z), off: [0, -82], click: null },
        { k: 'Paint', v: 'Crimson Red · Gloss', anchor: new THREE.Vector3(sp.x + 0.1, sp.y + 0.60, sp.z + 0.6), off: [130, 38], click: null },
        { k: 'Plate', v: 'DL-01-CV · OCR 99.5%', anchor: new THREE.Vector3(sp.x - 1.62, sp.y + 0.38, sp.z), off: [-130, 46], click: null },
      ];
    }
    return [
      { k: 'Signal', v: 'Traffic Light · Green', anchor: new THREE.Vector3(4.94, 2.81, -4.46), off: [-145, -36], click: null },
      { k: 'Mount', v: 'Cantilever Pole · Clear', anchor: new THREE.Vector3(6.2, 1.8, -4.6), off: [-135, 58], click: null },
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
      if (item.click === 'toggle_door') {
        el.addEventListener('click', (e) => { e.stopPropagation(); toggleDriverExit(); });
      }
      labelsLayer.appendChild(el);
      return { line, dotOuter, dotInner, el };
    });
  }

  function updateHUDText() {
    const titles = {
      floating_car: ['Expedition 4x4 · SUV', state.driverExited ? 'Door open — click Driver to inspect clothing & face attributes' : 'Click the SUV to swing the door open & exit the driver'],
      driver:       ['Driver · Person Attributes', 'Inspecting Upper Cloth, Lower Cloth, Face Pose & Footwear'],
      pedestrian:   ['Crosswalk Pedestrian', 'Inspecting Masked Face, Amber Jacket, Navy Jeans & Backpack'],
      sedan:        ['Traffic Sedan', 'Moving vehicle with OCR plate & color classification'],
      signal:       ['Traffic Signal', 'Overhead signal detection & active state classification'],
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

  function toggleDriverExit() {
    state.driverExited = !state.driverExited;
    if (state.driverExited) {
      state.speedMode = 'hover';
      document.querySelectorAll('.hp-speed-btn').forEach((b) => b.classList.toggle('active', b.dataset.speed === 'hover'));
      selectEntity('driver', true);
    } else {
      state.speedMode = 'cruise';
      document.querySelectorAll('.hp-speed-btn').forEach((b) => b.classList.toggle('active', b.dataset.speed === 'cruise'));
      selectEntity('floating_car', true);
    }
  }

  function selectEntity(id, focusCam = true) {
    if (id === 'driver' && !state.driverExited) {
      state.driverExited = true;
      state.speedMode = 'hover';
      document.querySelectorAll('.hp-speed-btn').forEach((b) => b.classList.toggle('active', b.dataset.speed === 'hover'));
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

  // UI Listeners
  document.querySelectorAll('#why-quick-chips .hp-nav-item').forEach((btn) => {
    btn.addEventListener('click', () => selectEntity(btn.dataset.ent, true));
  });
  if (doorBtn) doorBtn.addEventListener('click', toggleDriverExit);

  document.querySelectorAll('#hp-swatches .hp-swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('#hp-swatches .hp-swatch').forEach((s) => s.classList.remove('active'));
      sw.classList.add('active');
      if (state.selected === 'driver') {
        driver.upperMat.color.set(sw.dataset.color);
        state.hoodieColorName = sw.dataset.name;
      } else {
        suv.paintMat.color.set(sw.dataset.color);
        state.carColorName = sw.dataset.name;
      }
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

  document.querySelectorAll('.hp-speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.hp-speed-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.speedMode = btn.dataset.speed;
      if (state.speedMode !== 'hover' && state.driverExited) {
        state.driverExited = false;
        updateHUDText();
      }
    });
  });

  // Raycast Click & Drag Orbit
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
      targetPitch = Math.max(0.11, Math.min(0.62, targetPitch + dy * 0.004));
      prevX = e.clientX; prevY = e.clientY;
      return;
    }
    canvas.style.cursor = pickAt(e.clientX, e.clientY) ? 'pointer' : 'grab';
  });
  window.addEventListener('pointerup', (e) => {
    if (isDown && !moved && e.target === canvas) {
      const eid = pickAt(e.clientX, e.clientY);
      if (eid === 'floating_car') toggleDriverExit();
      else if (eid) selectEntity(eid, true);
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
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    const speedMul = state.speedMode === 'fast' ? 2.4 : (state.speedMode === 'cruise' ? 1.0 : 0.0);

    // 1. Scroll asphalt, lane dashes & streetlamps for genuine high-speed cinematic motion!
    if (speedMul > 0) {
      asphaltTex.offset.x += dt * 0.72 * speedMul;
      asphaltBump.offset.x += dt * 0.72 * speedMul;
      laneDashes.forEach((d) => {
        d.position.x -= dt * 7.8 * speedMul;
        if (d.position.x < -36) d.position.x += 74.8;
      });
      streetLamps.forEach((l) => {
        l.position.x -= dt * 7.8 * speedMul;
        if (l.position.x < -34) l.position.x += 77;
      });
    }

    // 2. Spin wheels + dynamic suspension bounce & subtle roll + float hover!
    suv.wheels.forEach((w) => {
      w.rotation.z -= dt * 8.5 * speedMul;
    });
    sedan.wheels.forEach((w) => {
      w.rotation.z += dt * 6.5 * Math.max(0.4, speedMul);
    });
    if (state.speedMode === 'hover') {
      suv.root.position.y = 0.28 + Math.sin(t * 2.1) * 0.06;
      suv.bodyBounce.position.y = 0;
      suv.bodyBounce.rotation.z = Math.sin(t * 1.4) * 0.01;
    } else {
      suv.root.position.y = 0;
      suv.bodyBounce.position.y = Math.sin(t * (7 + speedMul * 4)) * 0.024 * (speedMul > 1.5 ? 1.5 : 1);
      suv.bodyBounce.rotation.z = Math.sin(t * 5.2) * 0.012;
      suv.bodyBounce.rotation.x = Math.cos(t * 4.1) * 0.008;
    }

    // Live waving crimson whip flag!
    const fArr = suv.flagMesh.geometry.attributes.position.array;
    const fBase = suv.flagBasePos;
    const waveSpeed = 8 + speedMul * 12;
    for (let i = 0; i < fArr.length; i += 3) {
      const bx = fBase[i];
      const by = fBase[i + 1];
      const amp = Math.abs(bx) * (0.10 + speedMul * 0.05);
      fArr[i + 2] = Math.sin(bx * 10 + t * waveSpeed + by * 4) * amp;
    }
    suv.flagMesh.geometry.attributes.position.needsUpdate = true;

    // 3. Door swing + Driver smooth exit/board animation
    const targetExit = state.driverExited ? 1 : 0;
    state.exitProgress += (targetExit - state.exitProgress) * 0.07;
    const targetDoor = state.driverExited ? 1.08 : Math.max(0, state.exitProgress * 1.15);
    suv.doorPivot.rotation.y += (targetDoor - suv.doorPivot.rotation.y) * 0.10;

    const baseSY = suv.root.position.y + suv.bodyBounce.position.y;
    const inX = -0.35, inY = baseSY + 0.34, inZ = 0.90;
    const outX = 0.25, outY = 0.01, outZ = 2.45;
    driver.group.position.set(
      inX + (outX - inX) * state.exitProgress,
      inY + (outY - inY) * state.exitProgress,
      inZ + (outZ - inZ) * state.exitProgress
    );
    const walkAmp = Math.abs(targetExit - state.exitProgress) > 0.03 ? Math.sin(t * 12) * 0.36 : 0;
    driver.limbs.legL.rotation.x = walkAmp;
    driver.limbs.legR.rotation.x = -walkAmp;
    driver.limbs.armL.rotation.x = -walkAmp * 0.65;
    driver.limbs.armR.rotation.x = walkAmp * 0.65;

    // 4. Pedestrian subtle crosswalk walk
    const pz = -0.4 + Math.sin(t * 0.72) * 0.78;
    pedestrian.group.position.z = pz;
    pedestrian.group.rotation.y = Math.cos(t * 0.72) > 0 ? 0 : Math.PI;
    const pStr = Math.sin(t * 3.5) * 0.30;
    pedestrian.limbs.legL.rotation.x = pStr;
    pedestrian.limbs.legR.rotation.x = -pStr;
    pedestrian.limbs.armL.rotation.x = -pStr * 0.5;
    pedestrian.limbs.armR.rotation.x = pStr * 0.5;

    // 5. Secondary traffic sedan cruise
    sedan.group.position.x = 1.2 + Math.sin(t * 0.55) * 2.4;

    // 6. Volumetric Rear-Tire Dust Plumes!
    dustSprites.forEach((sp) => {
      const u = sp.userData;
      if (speedMul <= 0.01) {
        sp.material.opacity *= 0.9;
        return;
      }
      u.age += dt * (0.85 + speedMul * 0.45);
      if (u.age >= u.life) {
        u.age = 0;
        sp.position.set(
          suv.root.position.x - 1.48 - Math.random() * 0.35,
          0.22 + Math.random() * 0.14,
          suv.root.position.z + u.side + (Math.random() - 0.5) * 0.25
        );
      }
      const prog = u.age / u.life;
      sp.position.x += u.vx * dt * speedMul;
      sp.position.y += u.vy * dt;
      sp.position.z += u.vz * dt;
      const sc = u.scaleBase * (0.8 + prog * 2.5);
      sp.scale.set(sc, sc * 0.85, 1);
      sp.material.opacity = Math.sin(prog * Math.PI) * (state.speedMode === 'fast' ? 0.38 : 0.22);
    });

    // 7. Motion-Blur Speed Streaks!
    const sAttr = streakGeo.attributes.position.array;
    streakMat.opacity = state.speedMode === 'fast' ? 0.48 : (state.speedMode === 'cruise' ? 0.18 : 0.0);
    for (let i = 0; i < streakCount; i++) {
      const m = streakMeta[i];
      if (speedMul > 0) {
        m.x -= m.spd * dt * speedMul * 1.4;
        if (m.x < -16) m.x = 16;
      }
      const stretch = m.len * (0.8 + speedMul * 0.7);
      const k = i * 6;
      sAttr[k] = m.x;           sAttr[k + 1] = m.y; sAttr[k + 2] = m.z;
      sAttr[k + 3] = m.x - stretch; sAttr[k + 4] = m.y; sAttr[k + 5] = m.z;
    }
    streakGeo.attributes.position.needsUpdate = true;

    // 8. Smooth Damped Camera Orbit + subtle cinematic chase micro-shake in Fast mode
    curLook.lerp(targetLook, 0.07);
    curYaw += (targetYaw - curYaw) * 0.07;
    curPitch += (targetPitch - curPitch) * 0.07;
    curDist += (targetDist - curDist) * 0.07;
    const responsiveDist = camera.aspect < 1.2 ? curDist * 1.28 : curDist;
    const shake = state.speedMode === 'fast' ? 0.025 : 0.0;

    camera.position.x = curLook.x + Math.sin(curYaw) * Math.cos(curPitch) * responsiveDist + (Math.sin(t * 27) * shake);
    camera.position.y = curLook.y + Math.sin(curPitch) * responsiveDist + 0.22 + (Math.cos(t * 31) * shake);
    camera.position.z = curLook.z + Math.cos(curYaw) * Math.cos(curPitch) * responsiveDist;
    camera.lookAt(curLook);

    // 9. Project crisp 1px SVG bent leader-line callouts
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
      const ly = Math.max(68, Math.min(h - 108, ay + c.off[1] * scaleOff));

      // Terminate leader line cleanly at outer edge of the label pill (never crossing text!)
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
