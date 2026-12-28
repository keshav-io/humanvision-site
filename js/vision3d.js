import * as THREE from 'https://esm.sh/three@0.170.0';
import { initThemeToggle, initLogoAnimations, initServiceAnimations, initSampleOverlays } from './annotations.js';

// 1. Lightweight GPU-free scroll progress bar + click/touch ripple (ZERO Lenis / blur lag!)
function initLightweightUX() {
  const bar = document.querySelector('.scroll-progress');
  if (bar) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
        bar.style.transform = `scaleX(${pct})`;
        ticking = false;
      });
    }, { passive: true });
  }

  // Zero-idle-cost click/tap ripple
  const spawnRipple = (x, y) => {
    const r = document.createElement('span');
    r.className = 'tap-ripple';
    r.style.left = `${x}px`;
    r.style.top = `${y}px`;
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 620);
  };
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, input, select, textarea, canvas')) return;
    spawnRipple(e.clientX, e.clientY);
  }, { passive: true });
}

// Helper: baked radial contact shadow decal (0.01ms GPU cost vs 12ms PCFSoftShadowMap!)
function makeSoftShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(0, 24, 80, 0.24)');
  g.addColorStop(0.6, 'rgba(0, 24, 80, 0.08)');
  g.addColorStop(1, 'rgba(0, 24, 80, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Helper: crisp corner-bracket 3D bounding box (updates in-place with zero allocations!)
function createCornerBoxHelper(color) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(48 * 3), 3));
  const lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color }));
  lines.updateFromBox = (box) => {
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
  };
  return lines;
}

// 2. ULTRA-FAST 60FPS Three.js 3D Vision AI Scene (ZERO shadowMap/PMREM/clearcoat bloat!)
function initHero3D() {
  const canvas = document.getElementById('hero-3d-canvas');
  const shell = document.getElementById('hero-stage-shell');
  const hudLayer = document.getElementById('hud-labels');
  const frameCounter = document.getElementById('hud-frame');
  const modeLabel = document.getElementById('hud-mode-text');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (err) {
    if (shell) shell.classList.add('is-fallback');
    return;
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (shell) shell.classList.add('is-fallback');
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 80);
  camera.position.set(0, 4.1, 10.3);

  // Fast crisp studio lighting (3 lightweight lights, zero shadow passes!)
  scene.add(new THREE.AmbientLight(0xffffff, 1.15));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
  keyLight.position.set(6, 10, 7);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x0ea5e9, 0.85);
  rimLight.position.set(-6, 4, -5);
  scene.add(rimLight);

  // Crisp studio grid (reacts to Day / Night theme)
  let grid = new THREE.GridHelper(18, 20, 0x0060f8, 0xd4e0f5);
  grid.position.y = -1.2;
  scene.add(grid);

  const rebuildGrid = (dark) => {
    scene.remove(grid);
    grid.geometry.dispose();
    grid = new THREE.GridHelper(18, 20, dark ? 0x38bdf8 : 0x0060f8, dark ? 0x1e3a6e : 0xd4e0f5);
    grid.position.y = -1.2;
    scene.add(grid);
  };
  if (document.documentElement.dataset.theme === 'dark') rebuildGrid(true);

  const shadowTex = makeSoftShadowTexture();
  const addShadowDecal = (parent, sx, sz) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(sx, sz),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    parent.add(m);
  };

  // --- 3D Human Vision Optical Core (Vibrant Cobalt + Navy + White Glint!) ---
  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(0, 2.25, -0.7);
  scene.add(eyeGroup);

  const navyMat = new THREE.MeshStandardMaterial({ color: 0x001850, metalness: 0.45, roughness: 0.28 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x0060f8, emissive: 0x0048dd, emissiveIntensity: 0.55, roughness: 0.18 });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.085, 16, 48), navyMat);
  eyeGroup.add(outerRing);

  const irisCore = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 24), irisMat);
  eyeGroup.add(irisCore);
  const pupilDark = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 18), new THREE.MeshBasicMaterial({ color: 0x001038 }));
  pupilDark.position.z = 0.38;
  eyeGroup.add(pupilDark);
  const glint = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  glint.position.set(0.2, 0.2, 0.56);
  eyeGroup.add(glint);

  // 8 Mechanical Aperture Blades (lightweight)
  const apertureBlades = [];
  const bladeGeo = new THREE.BoxGeometry(0.4, 0.13, 0.025);
  for (let i = 0; i < 8; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = (i / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeo, navyMat);
    blade.position.set(0.84, 0.16, 0.12);
    blade.rotation.z = -0.28;
    pivot.add(blade);
    eyeGroup.add(pivot);
    apertureBlades.push(blade);
  }

  const telemetryRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.56, 0.02, 8, 56),
    new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.72 })
  );
  telemetryRing.rotation.x = Math.PI / 3.2;
  eyeGroup.add(telemetryRing);

  const scanCone = new THREE.Mesh(
    new THREE.ConeGeometry(3.1, 3.8, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x0060f8, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false })
  );
  scanCone.position.set(0, -1.55, 0.5);
  scanCone.rotation.x = 0.22;
  eyeGroup.add(scanCone);

  // --- Lightweight Sculpted SUV ---
  function createSUV() {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-1.1, 0.24); shape.lineTo(1.06, 0.24); shape.lineTo(1.1, 0.45);
    shape.quadraticCurveTo(1.06, 0.62, 0.66, 0.66); shape.lineTo(0.34, 0.68);
    shape.lineTo(0.06, 1.02); shape.lineTo(-0.74, 1.02);
    shape.quadraticCurveTo(-1.0, 1.0, -1.1, 0.64); shape.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.94, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 });
    bodyGeo.translate(0, 0, -0.47);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x001850, metalness: 0.35, roughness: 0.28 });
    g.add(new THREE.Mesh(bodyGeo, bodyMat));

    const win = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.26, 1.07), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    win.position.set(-0.32, 0.84, 0);
    g.add(win);

    const tireGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.18, 14);
    tireGeo.rotateX(Math.PI / 2);
    const tireMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const rimGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.2, 10);
    rimGeo.rotateX(Math.PI / 2);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    [[-0.65, 0.24, 0.5], [0.65, 0.24, 0.5], [-0.65, 0.24, -0.5], [0.65, 0.24, -0.5]].forEach(([wx, wy, wz]) => {
      const t = new THREE.Mesh(tireGeo, tireMat); t.position.set(wx, wy, wz); g.add(t);
      const r = new THREE.Mesh(rimGeo, rimMat); r.position.set(wx, wy, wz); g.add(r);
    });

    addShadowDecal(g, 3.0, 1.8);
    g.position.set(-2.3, -1.2, 1.15);
    return { mesh: g, mat: bodyMat, label: 'vehicle · 99.6%', trackLabel: 'ID-01 · vehicle', type: 'vehicle', color: 0xd97706 };
  }

  // --- Lightweight Articulated Pedestrians ---
  function createPerson(x, z, label, trackLabel, type, color, hex) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.35 });
    const pantMat = new THREE.MeshBasicMaterial({ color: 0x001850 });

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), mat); head.position.y = 1.48; g.add(head);
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.38, 6, 10), mat); torso.position.y = 1.02; g.add(torso);
    const legGeo = new THREE.CapsuleGeometry(0.065, 0.44, 4, 8);
    const legL = new THREE.Mesh(legGeo, pantMat); legL.position.set(-0.08, 0.34, 0);
    const legR = new THREE.Mesh(legGeo, pantMat); legR.position.set(0.08, 0.34, 0);
    g.add(legL, legR);
    addShadowDecal(g, 0.9, 0.9);
    g.position.set(x, -1.2, z);
    return { mesh: g, mat, limbs: { legL, legR }, label, trackLabel, type, color };
  }

  const pillar = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 2.2, 0.56),
    new THREE.MeshStandardMaterial({ color: document.documentElement.dataset.theme === 'dark' ? 0x243b6b : 0xdbe5f6, roughness: 0.5 })
  );
  pillar.position.set(2.3, -0.1, 0.35);
  scene.add(pillar);

  window.addEventListener('hv-theme-change', (e) => {
    const dark = Boolean(e.detail?.dark);
    rebuildGrid(dark);
    pillar.material.color.setHex(dark ? 0x243b6b : 0xdbe5f6);
  });

  const targets = [];
  const suv = createSUV();
  const person1 = createPerson(0.75, 1.75, 'person · 98.9%', 'ID-02 · person', 'person', 0x0060f8, 0x0060f8);
  const person2 = createPerson(2.75, -0.25, 'person · occluded', 'ID-03 · occluded', 'occluded', 0x001850, 0x0ea5e9);

  [suv, person1, person2].forEach((t) => {
    scene.add(t.mesh);
    const box = new THREE.Box3().setFromObject(t.mesh);
    const helper = createCornerBoxHelper(t.color);
    helper.updateFromBox(box);
    scene.add(helper);

    const trailPoints = Array.from({ length: 18 }, () => t.mesh.position.clone());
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

  // Modes
  let currentMode = 'detection';
  let apertureTarget = 0;
  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;
      const isWire = currentMode === 'segmentation';
      const isIR = currentMode === 'ir';
      const isTrack = currentMode === 'tracking';
      apertureTarget = isIR ? 0.42 : isWire ? -0.22 : 0;
      if (modeLabel) {
        const names = { detection: 'MODE: 3D OBJECT DETECTION', ir: 'MODE: NIGHT IR THERMAL', segmentation: 'MODE: POLYGON MESH', tracking: 'MODE: MULTI-FRAME TRACKING' };
        modeLabel.textContent = names[currentMode] || 'MODE: 3D DETECTION';
      }
      irisMat.color.setHex(isIR ? 0x059669 : 0x0060f8);
      irisMat.emissive.setHex(isIR ? 0x065f46 : 0x0048dd);
      targets.forEach((t) => {
        t.mat.wireframe = isWire;
        t.trailLine.visible = isTrack;
        if (t.el) t.el.textContent = isTrack ? t.trackLabel : t.label;
      });
    });
  });

  // Mouse & Touch Orbit + Eye Tracking
  let isDragging = false, prevX = 0, prevY = 0;
  let targetYaw = 0, targetPitch = 0.34, currentYaw = 0, currentPitch = 0.34;
  let lookX = 0, lookY = 0;
  canvas.addEventListener('pointerdown', (e) => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', (e) => {
    lookX = (e.clientX / window.innerWidth - 0.5) * 0.65;
    lookY = (e.clientY / window.innerHeight - 0.5) * 0.38;
    if (isDragging) {
      targetYaw -= (e.clientX - prevX) * 0.006;
      targetPitch = Math.max(0.12, Math.min(0.82, targetPitch + (e.clientY - prevY) * 0.004));
      prevX = e.clientX; prevY = e.clientY;
    }
  }, { passive: true });

  let heroVisible = true;
  if ('IntersectionObserver' in window && shell) {
    new IntersectionObserver((entries) => { heroVisible = entries[0]?.isIntersecting ?? true; }, { threshold: 0.02 }).observe(shell);
  }

  function resize() {
    if (!shell) return;
    renderer.setSize(shell.clientWidth, shell.clientHeight, false);
    camera.aspect = shell.clientWidth / shell.clientHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // Pre-allocated temp vector (zero GC!)
  const projVec = new THREE.Vector3();
  const clock = new THREE.Clock();
  let frame = 1842;
  let tick = 0;

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden || !heroVisible) return;
    const t = clock.getElapsedTime();
    tick++;

    eyeGroup.position.y = 2.25 + Math.sin(t * 1.4) * 0.09;
    eyeGroup.rotation.y += (lookX - eyeGroup.rotation.y) * 0.08;
    eyeGroup.rotation.x += (lookY - eyeGroup.rotation.x) * 0.08;
    telemetryRing.rotation.z = t * 0.45;
    apertureBlades.forEach((b) => { b.rotation.z = -0.28 + apertureTarget + Math.sin(t * 1.5) * 0.05; });

    suv.mesh.position.x = targets[0].basePos.x + Math.sin(t * 0.55) * 0.6;
    const s1 = Math.sin(t * 3.0) * 0.32;
    person1.limbs.legL.rotation.x = s1; person1.limbs.legR.rotation.x = -s1;
    person1.mesh.position.z = targets[1].basePos.z + Math.cos(t * 0.8) * 0.55;
    const s2 = Math.sin(t * 2.1) * 0.25;
    person2.limbs.legL.rotation.x = s2; person2.limbs.legR.rotation.x = -s2;
    person2.mesh.position.x = targets[2].basePos.x + Math.sin(t * 0.5) * 0.2;

    currentYaw += (targetYaw - currentYaw) * 0.08;
    currentPitch += (targetPitch - currentPitch) * 0.08;
    const radius = camera.aspect < 1.15 ? 12.2 : 10.3;
    camera.position.x = Math.sin(currentYaw) * Math.cos(currentPitch) * radius;
    camera.position.y = Math.sin(currentPitch) * radius + 0.5;
    camera.position.z = Math.cos(currentYaw) * Math.cos(currentPitch) * radius;
    camera.lookAt(0, 0.35, 0);

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    for (let i = 0; i < targets.length; i++) {
      const item = targets[i];
      item.box.setFromObject(item.mesh);
      item.helper.updateFromBox(item.box);
      if (currentMode === 'tracking' && tick % 2 === 0) {
        const last = item.trailPoints.pop();
        last.set(item.mesh.position.x, -1.12, item.mesh.position.z);
        item.trailPoints.unshift(last);
        item.trailLine.geometry.setFromPoints(item.trailPoints);
      }
      if (item.el) {
        projVec.set((item.box.min.x + item.box.max.x) * 0.5, item.box.max.y + 0.16, (item.box.min.z + item.box.max.z) * 0.5).project(camera);
        if (projVec.z < 1) {
          const padX = Math.min(48, width * 0.14);
          const lx = Math.max(padX, Math.min(width - padX, (projVec.x * 0.5 + 0.5) * width));
          const ly = Math.max(38, Math.min(height - 46, (-projVec.y * 0.5 + 0.5) * height));
          item.el.style.left = `${lx}px`;
          item.el.style.top = `${ly}px`;
          item.el.style.opacity = '1';
        } else {
          item.el.style.opacity = '0';
        }
      }
    }

    if (frameCounter && tick % 8 === 0) {
      frame++;
      frameCounter.textContent = `frame ${String(frame).padStart(5, '0')}`;
    }

    renderer.render(scene, camera);
  }
  animate();
}

document.addEventListener('DOMContentLoaded', () => {
  const safe = (fn) => { try { fn(); } catch (e) { console.error('[HumanVision]', e); } };
  safe(initThemeToggle);
  safe(initLogoAnimations);
  safe(initLightweightUX);
  safe(initHero3D);
  safe(initServiceAnimations);
  safe(initSampleOverlays);
});
