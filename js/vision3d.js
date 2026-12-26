import * as THREE from 'https://esm.sh/three@0.170.0';
import gsap from 'https://esm.sh/gsap@3.12.5';
import { ScrollTrigger } from 'https://esm.sh/gsap@3.12.5/ScrollTrigger';
import Lenis from 'https://esm.sh/lenis@1.1.18';

gsap.registerPlugin(ScrollTrigger);

// 1. Lenis Smooth Scroll + GSAP ScrollTrigger Sync
function initSmoothScrollAndAnimations() {
  const lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    touchMultiplier: 1.5,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Scroll progress bar
  const progressBar = document.querySelector('.scroll-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
      progressBar.style.width = `${pct}%`;
    });
  }

  // Hero kinetic entrance
  gsap.from('.hero .eyebrow, .hero h1, .hero p.lead, .hero-ctas, .hero-points', {
    y: 28,
    opacity: 0,
    duration: 0.8,
    stagger: 0.09,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  gsap.from('.stage-shell', {
    scale: 0.94,
    y: 24,
    opacity: 0,
    duration: 0.95,
    delay: 0.15,
    ease: 'power3.out',
    clearProps: 'transform',
  });

  // Scroll-triggered staggered reveals
  document.querySelectorAll('.cards, .steps, .samples, .why-list, .sec-grid').forEach((group) => {
    gsap.from(group.children, {
      scrollTrigger: {
        trigger: group,
        start: 'top 84%',
        once: true,
      },
      y: 28,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: 'power2.out',
      clearProps: 'transform',
    });
  });

  document.querySelectorAll('.section-head, .pilot').forEach((el) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 86%',
        once: true,
      },
      y: 24,
      opacity: 0,
      duration: 0.7,
      ease: 'power2.out',
      clearProps: 'transform',
    });
  });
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

    document.querySelectorAll('a, button, .card, .step, .sample-card').forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
    });

    function animateCursor() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(animateCursor);
    }
    animateCursor();
  }

  // 3D Perspective Tilt on Cards
  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rxTilt = ((y / rect.height) - 0.5) * -8;
      const ryTilt = ((x / rect.width) - 0.5) * 8;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      card.style.transform = `perspective(900px) rotateX(${rxTilt}deg) rotateY(${ryTilt}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // Background Mouse & Touch Neural Particle + Ripple Canvas
  const bgCanvas = document.getElementById('bg-touch-canvas');
  if (!bgCanvas) return;
  const ctx = bgCanvas.getContext('2d');
  let w = 0;
  let h = 0;

  function resizeBg() {
    w = bgCanvas.width = window.innerWidth;
    h = bgCanvas.height = window.innerHeight;
  }
  resizeBg();
  window.addEventListener('resize', resizeBg);

  const nodes = Array.from({ length: 42 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.45,
    vy: (Math.random() - 0.5) * 0.45,
    r: Math.random() * 2 + 1.2,
  }));

  const ripples = [];
  let pointer = { x: -9999, y: -9999, active: false };

  function spawnRipple(x, y) {
    ripples.push({ x, y, r: 4, alpha: 0.35 });
    if (ripples.length > 12) ripples.shift();
  }

  window.addEventListener('mousemove', (e) => {
    pointer = { x: e.clientX, y: e.clientY, active: true };
  });
  window.addEventListener('click', (e) => spawnRipple(e.clientX, e.clientY));
  window.addEventListener(
    'touchstart',
    (e) => {
      const t = e.touches[0];
      if (t) {
        pointer = { x: t.clientX, y: t.clientY, active: true };
        spawnRipple(t.clientX, t.clientY);
      }
    },
    { passive: true }
  );
  window.addEventListener(
    'touchmove',
    (e) => {
      const t = e.touches[0];
      if (t) pointer = { x: t.clientX, y: t.clientY, active: true };
    },
    { passive: true }
  );

  function renderBg() {
    ctx.clearRect(0, 0, w, h);

    // Draw nodes & connections
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;

      // Subtle attraction to mouse/touch
      if (pointer.active) {
        const dx = pointer.x - n.x;
        const dy = pointer.y - n.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 170 && dist > 1) {
          ctx.strokeStyle = `rgba(0, 102, 255, ${(1 - dist / 170) * 0.22})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = 'rgba(6, 24, 68, 0.16)';
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const d = Math.hypot(n.x - m.x, n.y - m.y);
        if (d < 130) {
          ctx.strokeStyle = `rgba(0, 102, 255, ${(1 - d / 130) * 0.08})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }
    }

    // Draw touch/click ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 3.2;
      rp.alpha -= 0.012;
      if (rp.alpha <= 0) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(0, 102, 255, ${rp.alpha})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    requestAnimationFrame(renderBg);
  }
  renderBg();
}

// 3. White-Studio Three.js 3D Vision AI Scene (Logo Colors: Navy #061844 + Cobalt Blue #0066ff)
function initHero3D() {
  const canvas = document.getElementById('hero-3d-canvas');
  const hudLayer = document.getElementById('hud-labels');
  const frameCounter = document.getElementById('hud-frame');
  const modeLabel = document.getElementById('hud-mode-text');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 4 / 3, 0.1, 100);
  camera.position.set(0, 4.1, 10.2);

  // Clean White Studio Lighting
  const ambient = new THREE.AmbientLight(0xffffff, 1.15);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
  keyLight.position.set(6, 10, 8);
  scene.add(keyLight);

  const blueFill = new THREE.PointLight(0x0066ff, 2.2, 22);
  blueFill.position.set(-4, 5, 4);
  scene.add(blueFill);

  // Studio Grid Ground (Navy & Blue lines on light stage)
  const grid = new THREE.GridHelper(22, 24, 0x0066ff, 0xcbd8f0);
  grid.position.y = -1.2;
  scene.add(grid);

  // --- 3D Human Vision Eye Core (Logo Colors) ---
  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(0, 2.25, -0.7);
  scene.add(eyeGroup);

  const irisMat = new THREE.MeshStandardMaterial({
    color: 0x0066ff,
    emissive: 0x0033aa,
    emissiveIntensity: 0.45,
    metalness: 0.35,
    roughness: 0.18,
  });
  const pupilCore = new THREE.Mesh(new THREE.SphereGeometry(0.56, 32, 32), irisMat);
  eyeGroup.add(pupilCore);

  // Specular highlight dot (matching the white glint in the Human Vision eye logo!)
  const glint = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  glint.position.set(0.24, 0.22, 0.46);
  eyeGroup.add(glint);

  const innerWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.8, 1),
    new THREE.MeshBasicMaterial({ color: 0x061844, wireframe: true, transparent: true, opacity: 0.35 })
  );
  eyeGroup.add(innerWire);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.08, 0.04, 16, 64),
    new THREE.MeshStandardMaterial({ color: 0x0066ff, metalness: 0.4, roughness: 0.2 })
  );
  eyeGroup.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.032, 16, 64),
    new THREE.MeshStandardMaterial({ color: 0x061844, metalness: 0.5, roughness: 0.25 })
  );
  ring2.rotation.x = Math.PI / 3;
  eyeGroup.add(ring2);

  const ring3 = new THREE.Mesh(
    new THREE.TorusGeometry(1.68, 0.018, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.65 })
  );
  ring3.rotation.y = Math.PI / 4;
  eyeGroup.add(ring3);

  // Scan cone
  const scanCone = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 4.0, 32, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x0066ff,
      transparent: true,
      opacity: 0.06,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  scanCone.position.set(0, -1.6, 0.5);
  scanCone.rotation.x = 0.22;
  eyeGroup.add(scanCone);

  // --- 3D Surveillance Targets & Bounding Boxes ---
  const targets = [];

  function createVehicle() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x061844, metalness: 0.35, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.58, 1.05), mat);
    body.position.y = 0.42;
    g.add(body);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.45, 0.92),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.3, roughness: 0.3 })
    );
    cabin.position.set(-0.1, 0.9, 0);
    g.add(cabin);

    const wheelGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.16, 16);
    wheelGeo.rotateX(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
    [
      [-0.65, 0.22, 0.52],
      [0.65, 0.22, 0.52],
      [-0.65, 0.22, -0.52],
      [0.65, 0.22, -0.52],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, wy, wz);
      g.add(w);
    });

    g.position.set(-2.3, -1.2, 1.2);
    return { mesh: g, mat, label: 'vehicle · 99.4%', trackLabel: 'ID-01 · vehicle', type: 'vehicle', color: 0xd97706 };
  }

  function createPerson(x, z, label, trackLabel, type, color) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x0066ff, metalness: 0.2, roughness: 0.4 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), mat);
    head.position.y = 1.48;
    g.add(head);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.65, 14), mat);
    torso.position.y = 0.96;
    g.add(torso);

    const legs = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.14, 0.62, 12),
      new THREE.MeshStandardMaterial({ color: 0x061844, roughness: 0.5 })
    );
    legs.position.y = 0.32;
    g.add(legs);

    g.position.set(x, -1.2, z);
    return { mesh: g, mat, label, trackLabel, type, color };
  }

  const pillar = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 2.2, 0.55),
    new THREE.MeshStandardMaterial({ color: 0xdbe5f6, roughness: 0.5 })
  );
  pillar.position.set(2.35, -0.1, 0.35);
  scene.add(pillar);

  const vehicle = createVehicle();
  const person1 = createPerson(0.7, 1.8, 'person · 98.7%', 'ID-02 · person', 'person', 0x0066ff);
  const person2 = createPerson(2.75, -0.25, 'person · occluded', 'ID-03 · occluded', 'occluded', 0x061844);

  [vehicle, person1, person2].forEach((t) => {
    scene.add(t.mesh);
    const box = new THREE.Box3().setFromObject(t.mesh);
    const helper = new THREE.Box3Helper(box, t.color);
    scene.add(helper);

    const trailPoints = [];
    for (let i = 0; i < 24; i++) trailPoints.push(t.mesh.position.clone());
    const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPoints);
    const trailLine = new THREE.Line(
      trailGeo,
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

  // Mode Switcher
  let currentMode = 'detection';
  const modeButtons = document.querySelectorAll('.mode-btn');
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;

      const isWire = currentMode === 'segmentation';
      const isIR = currentMode === 'ir';
      const isTrack = currentMode === 'tracking';

      if (modeLabel) {
        const names = {
          detection: 'MODE: 3D OBJECT DETECTION',
          ir: 'MODE: NIGHT IR THERMAL',
          segmentation: 'MODE: POLYGON MESH',
          tracking: 'MODE: MULTI-FRAME TRACKING',
        };
        modeLabel.textContent = names[currentMode] || 'MODE: 3D DETECTION';
      }

      irisMat.color.setHex(isIR ? 0x0d9488 : 0x0066ff);
      irisMat.emissive.setHex(isIR ? 0x0f766e : 0x0033aa);

      targets.forEach((t) => {
        t.mat.wireframe = isWire;
        t.mat.emissive.setHex(isIR ? 0x0d9488 : 0x000000);
        t.mat.emissiveIntensity = isIR ? 0.55 : 0;
        t.trailLine.visible = isTrack;
        if (t.el) t.el.textContent = isTrack ? t.trackLabel : t.label;
      });
    });
  });

  // Mouse & Touch Orbit + Eye-Tracking toward cursor/finger
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let targetYaw = 0;
  let targetPitch = 0.34;
  let currentYaw = 0;
  let currentPitch = 0.34;
  let lookX = 0;
  let lookY = 0;

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });
  window.addEventListener('pointerup', () => {
    isDragging = false;
  });
  window.addEventListener('pointermove', (e) => {
    lookX = (e.clientX / window.innerWidth - 0.5) * 0.7;
    lookY = (e.clientY / window.innerHeight - 0.5) * 0.45;
    if (isDragging) {
      targetYaw -= (e.clientX - prevX) * 0.006;
      targetPitch = Math.max(0.12, Math.min(0.85, targetPitch + (e.clientY - prevY) * 0.004));
      prevX = e.clientX;
      prevY = e.clientY;
    }
  });

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  let frame = 1842;
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Eye tracks mouse/touch smoothly
    eyeGroup.position.y = 2.25 + Math.sin(t * 1.4) * 0.1;
    eyeGroup.rotation.y += (lookX - eyeGroup.rotation.y) * 0.08;
    eyeGroup.rotation.x += (lookY - eyeGroup.rotation.x) * 0.08;

    innerWire.rotation.y = t * 0.45;
    ring1.rotation.z = t * 0.6;
    ring2.rotation.y = -t * 0.45;
    ring3.rotation.z = t * 0.3;
    scanCone.rotation.z = Math.sin(t * 0.8) * 0.2;

    vehicle.mesh.position.x = vehicle.basePos.x + Math.sin(t * 0.6) * 0.7;
    person1.mesh.position.z = person1.basePos.z + Math.cos(t * 0.85) * 0.65;
    person1.mesh.position.x = person1.basePos.x + Math.sin(t * 0.45) * 0.35;
    person2.mesh.position.x = person2.basePos.x + Math.sin(t * 0.55) * 0.25;

    currentYaw += (targetYaw - currentYaw) * 0.07;
    currentPitch += (targetPitch - currentPitch) * 0.07;
    const radius = 10.2;
    camera.position.x = Math.sin(currentYaw) * Math.cos(currentPitch) * radius;
    camera.position.y = Math.sin(currentPitch) * radius + 0.6;
    camera.position.z = Math.cos(currentYaw) * Math.cos(currentPitch) * radius;
    camera.lookAt(0, 0.35, 0);

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    targets.forEach((item) => {
      item.box.setFromObject(item.mesh);

      if (currentMode === 'tracking') {
        item.trailPoints.pop();
        item.trailPoints.unshift(new THREE.Vector3(item.mesh.position.x, -1.12, item.mesh.position.z));
        item.trailLine.geometry.setFromPoints(item.trailPoints);
      }

      if (item.el) {
        const topCenter = new THREE.Vector3(
          (item.box.min.x + item.box.max.x) / 2,
          item.box.max.y + 0.16,
          (item.box.min.z + item.box.max.z) / 2
        );
        topCenter.project(camera);
        if (topCenter.z < 1) {
          const x = (topCenter.x * 0.5 + 0.5) * width;
          const y = (-topCenter.y * 0.5 + 0.5) * height;
          item.el.style.left = `${x}px`;
          item.el.style.top = `${y}px`;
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

// 4. White-Studio Sample Canvases
function initSampleCanvases() {
  const configs = [
    { id: 'sample-canvas-1', mode: 'ir', label1: 'vehicle 0.99', label2: 'person 0.97' },
    { id: 'sample-canvas-2', mode: 'track', label1: 'ID-14 vehicle', label2: 'ID-19 person' },
    { id: 'sample-canvas-3', mode: 'seg', label1: 'shelf_aisle', label2: 'shopper_mask' },
  ];

  configs.forEach((cfg) => {
    const c = document.getElementById(cfg.id);
    if (!c) return;
    const ctx = c.getContext('2d');
    let tick = 0;

    function draw() {
      tick += 0.025;
      const w = (c.width = c.clientWidth * 1.5);
      const h = (c.height = c.clientHeight * 1.5);

      ctx.fillStyle = cfg.mode === 'ir' ? '#eefaf6' : '#f4f7ff';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = cfg.mode === 'ir' ? 'rgba(13,148,136,0.18)' : 'rgba(0,102,255,0.14)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 8; i++) {
        const x = (w / 8) * i;
        ctx.beginPath();
        ctx.moveTo(w / 2 + (x - w / 2) * 0.35, h * 0.38);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let j = 0; j < 6; j++) {
        const y = h * 0.42 + j * (h * 0.11);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const bx1 = w * 0.18 + Math.sin(tick) * 28;
      const by1 = h * 0.48;
      const bw1 = w * 0.32;
      const bh1 = h * 0.28;

      if (cfg.mode === 'track') {
        ctx.strokeStyle = 'rgba(217,119,6,0.5)';
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(w * 0.1, by1 + bh1 * 0.7);
        ctx.lineTo(bx1 + bw1 * 0.5, by1 + bh1 * 0.7);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.strokeStyle = cfg.mode === 'ir' ? '#0d9488' : '#d97706';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx1, by1, bw1, bh1);
      ctx.fillStyle = cfg.mode === 'ir' ? '#0d9488' : '#d97706';
      ctx.fillRect(bx1, by1 - 22, 118, 22);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(cfg.label1, bx1 + 6, by1 - 6);

      const bx2 = w * 0.65 + Math.cos(tick * 1.1) * 20;
      const by2 = h * 0.36;
      const bw2 = w * 0.16;
      const bh2 = h * 0.38;

      if (cfg.mode === 'seg') {
        ctx.fillStyle = 'rgba(0,102,255,0.16)';
        ctx.strokeStyle = '#0066ff';
        ctx.beginPath();
        ctx.moveTo(bx2 + bw2 * 0.5, by2);
        ctx.lineTo(bx2 + bw2, by2 + bh2 * 0.35);
        ctx.lineTo(bx2 + bw2 * 0.85, by2 + bh2);
        ctx.lineTo(bx2 + bw2 * 0.15, by2 + bh2);
        ctx.lineTo(bx2, by2 + bh2 * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#0066ff';
        ctx.strokeRect(bx2, by2, bw2, bh2);
      }

      ctx.fillStyle = '#061844';
      ctx.fillRect(bx2, by2 - 22, 122, 22);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(cfg.label2, bx2 + 6, by2 - 6);

      requestAnimationFrame(draw);
    }

    draw();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initSmoothScrollAndAnimations();
  initMouseAndTouchFX();
  initHero3D();
  initSampleCanvases();
});
