import * as THREE from 'https://esm.sh/three@0.170.0';
import { RoomEnvironment } from 'https://esm.sh/three@0.170.0/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'https://esm.sh/gsap@3.12.5';
import { ScrollTrigger } from 'https://esm.sh/gsap@3.12.5/ScrollTrigger';
import Lenis from 'https://esm.sh/lenis@1.1.18';
import { initLogoAnimations, initServiceAnimations, initSampleOverlays } from './annotations.js';

gsap.registerPlugin(ScrollTrigger);

// 1. Lenis Smooth Scroll + GSAP ScrollTrigger Sync
function initSmoothScrollAndAnimations() {
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true, touchMultiplier: 1.5 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  const progressBar = document.querySelector('.scroll-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = `${docH > 0 ? (window.scrollY / docH) * 100 : 0}%`;
    });
  }

  gsap.from('.hero .eyebrow, .hero h1, .hero p.lead, .hero-ctas, .hero-points', {
    y: 22, opacity: 0, duration: 0.72, stagger: 0.07, delay: 1.7, ease: 'power3.out', clearProps: 'transform,opacity',
  });

  gsap.from('.stage-shell', {
    scale: 0.96, y: 20, opacity: 0, duration: 0.85, delay: 1.8, ease: 'power3.out', clearProps: 'transform,opacity',
  });

  document.querySelectorAll('.cards, .steps, .samples, .why-list, .sec-grid').forEach((group) => {
    gsap.fromTo(
      group.children,
      { y: 20, opacity: 0.15 },
      {
        scrollTrigger: { trigger: group, start: 'top 92%', once: true },
        y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power2.out', clearProps: 'transform',
      }
    );
  });

  document.querySelectorAll('.section-head, .pilot, .hardware-showcase').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 18, opacity: 0.2 },
      {
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        y: 0, opacity: 1, duration: 0.62, ease: 'power2.out', clearProps: 'transform',
      }
    );
  });
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

// 2. Custom Magnetic Cursor + 3D Card Tilt + Mouse/Touch Neural Ripples
function initMouseAndTouchFX() {
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;

  if (dot && ring && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.opacity = '1';
      ring.style.opacity = '1';
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
    });
    window.addEventListener('mousedown', () => ring.classList.add('is-down'));
    window.addEventListener('mouseup', () => ring.classList.remove('is-down'));
    document.querySelectorAll('a, button, .card, .step, .sample-card, .replay-btn').forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });
    function animCursor() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(animCursor);
    }
    animCursor();
  }

  // 3D Tilt on service cards + hardware frame
  document.querySelectorAll('.card, .hardware-frame').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rxTilt = ((y / rect.height) - 0.5) * -7;
      const ryTilt = ((x / rect.width) - 0.5) * 7;
      el.style.setProperty('--mx', `${x}px`);
      el.style.setProperty('--my', `${y}px`);
      el.style.transform = `perspective(950px) rotateX(${rxTilt}deg) rotateY(${ryTilt}deg) translateY(-4px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });

  // Neural Multi-Color Particle + Reticle + Touch Ripple Canvas (HiDPI stable)
  const bgCanvas = document.getElementById('bg-touch-canvas');
  if (!bgCanvas) return;
  const ctx = bgCanvas.getContext('2d');
  if (!ctx) return;
  let w = 0, h = 0;
  function resizeBg() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    bgCanvas.width = Math.floor(w * dpr);
    bgCanvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeBg();
  window.addEventListener('resize', resizeBg);

  const palette = [
    '0, 96, 248',   // Cobalt blue
    '14, 165, 233', // Sky cyan
    '99, 102, 241', // Indigo
    '16, 185, 129', // Mint teal
    '245, 158, 11', // Warm amber
  ];

  const nodes = Array.from({ length: 40 }, (_, idx) => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.36,
    vy: (Math.random() - 0.5) * 0.36,
    r: Math.random() * 2.1 + 1.3,
    rgb: palette[idx % palette.length],
    shape: idx % 5 === 0 ? 'ring' : idx % 7 === 0 ? 'cross' : 'dot',
  }));
  const ripples = [];
  let pointer = { x: -9999, y: -9999, active: false };
  const spawnRipple = (x, y) => {
    ripples.push({ x, y, r: 6, alpha: 0.38, rgb: palette[ripples.length % 4] });
    if (ripples.length > 10) ripples.shift();
  };

  window.addEventListener('mousemove', (e) => { pointer = { x: e.clientX, y: e.clientY, active: true }; });
  window.addEventListener('click', (e) => spawnRipple(e.clientX, e.clientY));
  window.addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    if (t) { pointer = { x: t.clientX, y: t.clientY, active: true }; spawnRipple(t.clientX, t.clientY); }
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    if (t) pointer = { x: t.clientX, y: t.clientY, active: true };
  }, { passive: true });

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function renderBg() {
    requestAnimationFrame(renderBg);
    if (document.hidden) return;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!reduceMotion) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }

      if (pointer.active) {
        const d = Math.hypot(pointer.x - n.x, pointer.y - n.y);
        if (d < 175) {
          ctx.strokeStyle = `rgba(${n.rgb}, ${(1 - d / 175) * 0.24})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
        }
      }

      if (n.shape === 'ring') {
        ctx.strokeStyle = `rgba(${n.rgb}, 0.28)`;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 3, 0, Math.PI * 2); ctx.stroke();
      } else if (n.shape === 'cross') {
        ctx.strokeStyle = `rgba(${n.rgb}, 0.3)`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(n.x - 4, n.y); ctx.lineTo(n.x + 4, n.y);
        ctx.moveTo(n.x, n.y - 4); ctx.lineTo(n.x, n.y + 4);
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(${n.rgb}, 0.28)`;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const d = Math.hypot(n.x - m.x, n.y - m.y);
        if (d < 130) {
          ctx.strokeStyle = `rgba(${n.rgb}, ${(1 - d / 130) * 0.08})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
        }
      }
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 3.1; rp.alpha -= 0.011;
      if (rp.alpha <= 0) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(${rp.rgb}, ${rp.alpha})`;
      ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  renderBg();
}

// Helper: build crisp 3D corner-bracket bounding box (Blender/HUD style!)
function createCornerBoxHelper(color) {
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 });
  const geo = new THREE.BufferGeometry();
  // 8 corners * 3 edges * 2 vertices = 48 vertices
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(48 * 3), 3));
  const lines = new THREE.LineSegments(geo, mat);
  lines.updateFromBox = (box) => {
    const pos = geo.attributes.position.array;
    const { min, max } = box;
    const lx = (max.x - min.x) * 0.24;
    const ly = (max.y - min.y) * 0.24;
    const lz = (max.z - min.z) * 0.24;
    let idx = 0;
    const seg = (x1, y1, z1, x2, y2, z2) => {
      pos[idx++] = x1; pos[idx++] = y1; pos[idx++] = z1;
      pos[idx++] = x2; pos[idx++] = y2; pos[idx++] = z2;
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
  };
  return lines;
}

// 3. Blender-Cycles-Grade White Studio Three.js Scene
function initHero3D() {
  const canvas = document.getElementById('hero-3d-canvas');
  const hudLayer = document.getElementById('hud-labels');
  const frameCounter = document.getElementById('hud-frame');
  const modeLabel = document.getElementById('hud-mode-text');
  const shell = document.getElementById('hero-stage-shell');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    if (shell) shell.classList.add('is-fallback');
    return;
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (shell) shell.classList.add('is-fallback');
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  let heroVisible = true;
  if ('IntersectionObserver' in window && shell) {
    const heroIo = new IntersectionObserver((entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.02 });
    heroIo.observe(shell);
  }

  const scene = new THREE.Scene();

  // Studio PMREM reflections (like Blender Cycles HDRI!)
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 100);
  camera.position.set(0, 4.1, 10.4);

  // Studio Lighting Rig
  const ambient = new THREE.AmbientLight(0xffffff, 0.65);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
  keyLight.position.set(6, 11, 7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 28;
  const sBounds = 6.5;
  keyLight.shadow.camera.left = -sBounds;
  keyLight.shadow.camera.right = sBounds;
  keyLight.shadow.camera.top = sBounds;
  keyLight.shadow.camera.bottom = -sBounds;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const blueRim = new THREE.DirectionalLight(0x0060f8, 1.25);
  blueRim.position.set(-7, 5, -5);
  scene.add(blueRim);

  // Soft Studio Contact Shadow Floor + Subtle Architectural Grid
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.ShadowMaterial({ opacity: 0.16, color: 0x001850 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -1.2;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  const grid = new THREE.GridHelper(18, 22, 0x0060f8, 0xd4e0f5);
  grid.position.y = -1.19;
  grid.material.opacity = 0.55;
  grid.material.transparent = true;
  scene.add(grid);

  // --- SCULPTED 3D OPTICAL AI CAMERA & EYE ASSEMBLY ---
  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(0, 2.25, -0.7);
  scene.add(eyeGroup);

  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0.05, roughness: 0.18, clearcoat: 0.85, clearcoatRoughness: 0.12,
  });
  const navyMetalMat = new THREE.MeshStandardMaterial({
    color: 0x001850, metalness: 0.72, roughness: 0.24,
  });
  const blueMetalMat = new THREE.MeshStandardMaterial({
    color: 0x0060f8, metalness: 0.35, roughness: 0.16, emissive: 0x0052dd, emissiveIntensity: 0.55,
  });
  const glassDomeMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd, opacity: 0.22, transparent: true, ior: 1.5, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false,
  });

  // Outer machined gimbal ring + fasteners
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.09, 24, 72), navyMetalMat);
  outerRing.castShadow = true;
  eyeGroup.add(outerRing);

  const boltGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.12, 12);
  boltGeo.rotateX(Math.PI / 2);
  const boltMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const b = new THREE.Mesh(boltGeo, boltMat);
    b.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0.05);
    eyeGroup.add(b);
  }

  // Ceramic outer housing arc (white industrial design)
  const housingRing = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.055, 18, 72), ceramicMat);
  housingRing.rotation.x = 0.22;
  housingRing.castShadow = true;
  eyeGroup.add(housingRing);

  // Glowing Cobalt Blue Iris + Pupil Core + White Glint (Logo tribute!)
  const irisCore = new THREE.Mesh(new THREE.SphereGeometry(0.56, 36, 36), blueMetalMat);
  irisCore.castShadow = true;
  eyeGroup.add(irisCore);

  const pupilDark = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 28, 28),
    new THREE.MeshStandardMaterial({ color: 0x001038, metalness: 0.3, roughness: 0.1 })
  );
  pupilDark.position.z = 0.36;
  eyeGroup.add(pupilDark);

  const glint = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  glint.position.set(0.2, 0.2, 0.54);
  eyeGroup.add(glint);

  // Clear sapphire dome lens over the iris
  const glassLens = new THREE.Mesh(new THREE.SphereGeometry(0.66, 36, 36), glassDomeMat);
  eyeGroup.add(glassLens);

  // 8 Mechanical Aperture Blades (opened slightly so vibrant cobalt iris shines clearly!)
  const apertureBlades = [];
  const bladeGeo = new THREE.BoxGeometry(0.42, 0.14, 0.025);
  for (let i = 0; i < 8; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = (i / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeo, navyMetalMat);
    blade.position.set(0.84, 0.16, 0.14);
    blade.rotation.z = -0.28;
    pivot.add(blade);
    eyeGroup.add(pivot);
    apertureBlades.push(blade);
  }

  // Orbiting Precision Telemetry Ring
  const telemetryRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.62, 0.018, 12, 80),
    new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.65 })
  );
  telemetryRing.rotation.x = Math.PI / 3.2;
  eyeGroup.add(telemetryRing);

  // Subtle volumetric optical scan cone
  const scanCone = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 4.0, 36, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x0060f8, transparent: true, opacity: 0.055, side: THREE.DoubleSide, depthWrite: false })
  );
  scanCone.position.set(0, -1.6, 0.5);
  scanCone.rotation.x = 0.22;
  eyeGroup.add(scanCone);

  // --- SCULPTED 3D CONTOURED SUV (ExtrudeGeometry + Bevels!) ---
  const targets = [];

  function createSculptedSUV() {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-1.12, 0.24);
    shape.lineTo(1.08, 0.24);
    shape.lineTo(1.12, 0.44);
    shape.quadraticCurveTo(1.08, 0.62, 0.68, 0.66);
    shape.lineTo(0.35, 0.68);
    shape.lineTo(0.06, 1.04);
    shape.lineTo(-0.74, 1.04);
    shape.quadraticCurveTo(-1.02, 1.02, -1.12, 0.64);
    shape.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.96, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 4,
    });
    bodyGeo.translate(0, 0, -0.48);

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x001850, metalness: 0.55, roughness: 0.22, clearcoat: 1.0, clearcoatRoughness: 0.08,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Tinted cabin windows strip
    const winMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9, metalness: 0.2, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.72,
    });
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 1.09), winMat);
    win.position.set(-0.32, 0.84, 0);
    g.add(win);

    // LED headlights
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    [-0.34, 0.34].forEach((lz) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.2), ledMat);
      hl.position.set(1.14, 0.48, lz);
      g.add(hl);
    });

    // Wheels with alloy rims
    const tireGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.18, 20);
    tireGeo.rotateX(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.2, 16);
    rimGeo.rotateX(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 });

    [[-0.66, 0.24, 0.5], [0.66, 0.24, 0.5], [-0.66, 0.24, -0.5], [0.66, 0.24, -0.5]].forEach(([wx, wy, wz]) => {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.set(wx, wy, wz);
      tire.castShadow = true;
      g.add(tire);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.set(wx, wy, wz);
      g.add(rim);
    });

    g.position.set(-2.3, -1.2, 1.15);
    return { mesh: g, mat: bodyMat, label: 'vehicle · 99.6%', trackLabel: 'ID-01 · vehicle', type: 'vehicle', color: 0xd97706 };
  }

  // --- ARTICULATED WALKING PEDESTRIANS ---
  function createPerson(x, z, label, trackLabel, type, color, shirtHex) {
    const g = new THREE.Group();
    const shirtMat = new THREE.MeshPhysicalMaterial({ color: shirtHex, roughness: 0.35, clearcoat: 0.3 });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0x001850, roughness: 0.55 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), shirtMat);
    head.position.y = 1.48;
    head.castShadow = true;
    g.add(head);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.38, 10, 16), shirtMat);
    torso.position.y = 1.02;
    torso.castShadow = true;
    g.add(torso);

    const legGeo = new THREE.CapsuleGeometry(0.065, 0.44, 8, 12);
    const legL = new THREE.Mesh(legGeo, pantMat); legL.position.set(-0.08, 0.34, 0); legL.castShadow = true;
    const legR = new THREE.Mesh(legGeo, pantMat); legR.position.set(0.08, 0.34, 0); legR.castShadow = true;
    g.add(legL, legR);

    const armGeo = new THREE.CapsuleGeometry(0.05, 0.36, 8, 12);
    const armL = new THREE.Mesh(armGeo, shirtMat); armL.position.set(-0.23, 0.96, 0);
    const armR = new THREE.Mesh(armGeo, shirtMat); armR.position.set(0.23, 0.96, 0);
    g.add(armL, armR);

    g.position.set(x, -1.2, z);
    return { mesh: g, mat: shirtMat, limbs: { legL, legR, armL, armR }, label, trackLabel, type, color };
  }

  // Frosted Studio Occlusion Pillar
  const pillar = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 2.25, 0.58),
    new THREE.MeshPhysicalMaterial({ color: 0xe2ebfa, roughness: 0.35, clearcoat: 0.5 })
  );
  pillar.position.set(2.3, -0.07, 0.35);
  pillar.castShadow = true;
  pillar.receiveShadow = true;
  scene.add(pillar);

  const suv = createSculptedSUV();
  const person1 = createPerson(0.75, 1.75, 'person · 98.9%', 'ID-02 · person', 'person', 0x0060f8, 0x0060f8);
  const person2 = createPerson(2.75, -0.25, 'person · occluded', 'ID-03 · occluded', 'occluded', 0x001850, 0x0ea5e9);

  [suv, person1, person2].forEach((t) => {
    scene.add(t.mesh);
    const box = new THREE.Box3().setFromObject(t.mesh);
    const helper = createCornerBoxHelper(t.color);
    helper.updateFromBox(box);
    scene.add(helper);

    const trailPoints = [];
    for (let i = 0; i < 24; i++) trailPoints.push(t.mesh.position.clone());
    const trailLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(trailPoints),
      new THREE.LineBasicMaterial({ color: t.color, transparent: true, opacity: 0.85 })
    );
    trailLine.visible = false;
    scene.add(trailLine);

    let el = null;
    if (hudLayer) {
      el = document.createElement('div');
      el.className = `hud-label ${t.type}`;
      el.textContent = t.label;
      hudLayer.appendChild(el);
    }

    targets.push({ ...t, box, helper, trailLine, trailPoints, el, basePos: t.mesh.position.clone() });
  });

  // Mode Switcher with Aperture Pulse
  let currentMode = 'detection';
  let apertureTarget = 0.0;
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;

      const isWire = currentMode === 'segmentation';
      const isIR = currentMode === 'ir';
      const isTrack = currentMode === 'tracking';

      apertureTarget = isIR ? 0.42 : isWire ? -0.2 : 0.0;

      if (modeLabel) {
        const names = {
          detection: 'MODE: 3D OBJECT DETECTION',
          ir: 'MODE: NIGHT IR THERMAL',
          segmentation: 'MODE: POLYGON MESH',
          tracking: 'MODE: MULTI-FRAME TRACKING',
        };
        modeLabel.textContent = names[currentMode] || 'MODE: 3D DETECTION';
      }

      blueMetalMat.color.setHex(isIR ? 0x059669 : 0x0060f8);
      blueMetalMat.emissive.setHex(isIR ? 0x065f46 : 0x002d99);

      targets.forEach((t) => {
        t.mat.wireframe = isWire;
        t.mat.emissive.setHex(isIR ? 0x059669 : 0x000000);
        t.mat.emissiveIntensity = isIR ? 0.5 : 0;
        t.trailLine.visible = isTrack;
        if (t.el) t.el.textContent = isTrack ? t.trackLabel : t.label;
      });
    });
  });

  // Mouse & Touch Orbit + Eye-Tracking
  let isDragging = false, prevX = 0, prevY = 0;
  let targetYaw = 0, targetPitch = 0.34, currentYaw = 0, currentPitch = 0.34;
  let lookX = 0, lookY = 0;

  canvas.addEventListener('pointerdown', (e) => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', (e) => {
    lookX = (e.clientX / window.innerWidth - 0.5) * 0.7;
    lookY = (e.clientY / window.innerHeight - 0.5) * 0.42;
    if (isDragging) {
      targetYaw -= (e.clientX - prevX) * 0.006;
      targetPitch = Math.max(0.12, Math.min(0.84, targetPitch + (e.clientY - prevY) * 0.004));
      prevX = e.clientX; prevY = e.clientY;
    }
  });

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    renderer.setSize(parent.clientWidth, parent.clientHeight, false);
    camera.aspect = parent.clientWidth / parent.clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  let frame = 1842;
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden || !heroVisible) return;
    const t = clock.getElapsedTime();

    // Eye core tracks pointer + aperture blades breathe
    eyeGroup.position.y = 2.25 + Math.sin(t * 1.4) * 0.1;
    eyeGroup.rotation.y += (lookX - eyeGroup.rotation.y) * 0.08;
    eyeGroup.rotation.x += (lookY - eyeGroup.rotation.x) * 0.08;
    telemetryRing.rotation.z = t * 0.45;
    scanCone.rotation.z = Math.sin(t * 0.8) * 0.22;

    apertureBlades.forEach((b) => {
      b.rotation.z = -0.35 + apertureTarget + Math.sin(t * 1.6) * 0.06;
    });

    // SUV glide + Articulated walk cycles
    suv.mesh.position.x = targets[0].basePos.x + Math.sin(t * 0.6) * 0.65;

    [person1, person2].forEach((p, idx) => {
      const speed = idx === 0 ? 3.2 : 2.1;
      const swing = Math.sin(t * speed) * 0.35;
      p.limbs.legL.rotation.x = swing;
      p.limbs.legR.rotation.x = -swing;
      p.limbs.armL.rotation.x = -swing * 0.8;
      p.limbs.armR.rotation.x = swing * 0.8;
    });
    person1.mesh.position.z = targets[1].basePos.z + Math.cos(t * 0.85) * 0.6;
    person2.mesh.position.x = targets[2].basePos.x + Math.sin(t * 0.55) * 0.22;

    // Camera orbit smoothing
    currentYaw += (targetYaw - currentYaw) * 0.07;
    currentPitch += (targetPitch - currentPitch) * 0.07;
    const radius = 10.4;
    camera.position.x = Math.sin(currentYaw) * Math.cos(currentPitch) * radius;
    camera.position.y = Math.sin(currentPitch) * radius + 0.5;
    camera.position.z = Math.cos(currentYaw) * Math.cos(currentPitch) * radius;
    camera.lookAt(0, 0.35, 0);

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    targets.forEach((item) => {
      item.box.setFromObject(item.mesh);
      item.helper.updateFromBox(item.box);

      if (currentMode === 'tracking') {
        item.trailPoints.pop();
        item.trailPoints.unshift(new THREE.Vector3(item.mesh.position.x, -1.12, item.mesh.position.z));
        item.trailLine.geometry.setFromPoints(item.trailPoints);
      }
      if (item.el) {
        const top = new THREE.Vector3(
          (item.box.min.x + item.box.max.x) / 2,
          item.box.max.y + 0.16,
          (item.box.min.z + item.box.max.z) / 2
        ).project(camera);
        if (top.z < 1) {
          item.el.style.left = `${(top.x * 0.5 + 0.5) * width}px`;
          item.el.style.top = `${(-top.y * 0.5 + 0.5) * height}px`;
          item.el.style.opacity = '1';
        } else {
          item.el.style.opacity = '0';
        }
      }
    });

    if (frameCounter && Math.floor(t * 20) % 4 === 0) {
      frame += 1;
      frameCounter.textContent = `frame ${String(frame).padStart(5, '0')}`;
    }

    renderer.render(scene, camera);
  }
  animate();
}

document.addEventListener('DOMContentLoaded', () => {
  const safeRun = (fn) => {
    try { fn(); } catch (err) { console.error('[HumanVision]', err); }
  };
  safeRun(initLogoAnimations);
  safeRun(initSmoothScrollAndAnimations);
  safeRun(initMouseAndTouchFX);
  safeRun(initHero3D);
  safeRun(initServiceAnimations);
  safeRun(initSampleOverlays);
});
