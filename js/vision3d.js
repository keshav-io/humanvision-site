import * as THREE from 'https://esm.sh/three@0.170.0';

function initHero3D() {
  const canvas = document.getElementById('hero-3d-canvas');
  const hudLayer = document.getElementById('hud-labels');
  const frameCounter = document.getElementById('hud-frame');
  const modeLabel = document.getElementById('hud-mode-text');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x030712, 0.055);

  const camera = new THREE.PerspectiveCamera(45, 4 / 3, 0.1, 100);
  camera.position.set(0, 4.2, 10.2);

  // Lighting
  const ambient = new THREE.AmbientLight(0x88b4ff, 0.75);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0x00e5ff, 1.8);
  keyLight.position.set(6, 10, 6);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x0a74ff, 2.6, 24);
  rimLight.position.set(-4, 5, -3);
  scene.add(rimLight);

  // Cyber Grid Ground
  const grid = new THREE.GridHelper(24, 28, 0x00e5ff, 0x102854);
  grid.position.y = -1.2;
  scene.add(grid);

  // Subtle glowing ground plane
  const groundMat = new THREE.MeshBasicMaterial({
    color: 0x06132b,
    transparent: true,
    opacity: 0.55,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.22;
  scene.add(ground);

  // --- 3D Cybernetic Vision Eye / Optical AI Core ---
  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(0, 2.25, -0.8);
  scene.add(eyeGroup);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x0a74ff,
    emissive: 0x0044cc,
    emissiveIntensity: 0.9,
    metalness: 0.5,
    roughness: 0.2,
  });
  const pupilCore = new THREE.Mesh(new THREE.SphereGeometry(0.56, 32, 32), coreMat);
  eyeGroup.add(pupilCore);

  const innerWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.76, 1),
    new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.55 })
  );
  eyeGroup.add(innerWire);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.032, 16, 64),
    new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x00b4d8, emissiveIntensity: 0.8 })
  );
  eyeGroup.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.36, 0.025, 16, 64),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.7 })
  );
  ring2.rotation.x = Math.PI / 3;
  eyeGroup.add(ring2);

  const ring3 = new THREE.Mesh(
    new THREE.TorusGeometry(1.66, 0.018, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.6 })
  );
  ring3.rotation.y = Math.PI / 4;
  eyeGroup.add(ring3);

  // Volumetric-style scan cone
  const scanCone = new THREE.Mesh(
    new THREE.ConeGeometry(3.4, 4.2, 32, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.07,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  scanCone.position.set(0, -1.65, 0.5);
  scanCone.rotation.x = 0.25;
  eyeGroup.add(scanCone);

  // --- 3D Surveillance Targets & Bounding Boxes ---
  const targets = [];

  function createVehicle() {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x334b7a, metalness: 0.4, roughness: 0.35 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.58, 1.05), mat);
    body.position.y = 0.42;
    g.add(body);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 0.92), mat);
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
    return { mesh: g, mat, label: 'vehicle · 99.4%', trackLabel: 'ID-01 · vehicle', type: 'vehicle', color: 0xf59e0b };
  }

  function createPerson(x, z, label, trackLabel, type, color) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x5674a8, metalness: 0.2, roughness: 0.5 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), mat);
    head.position.y = 1.48;
    g.add(head);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.65, 14), mat);
    torso.position.y = 0.96;
    g.add(torso);

    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.62, 12), mat);
    legs.position.y = 0.32;
    g.add(legs);

    g.position.set(x, -1.2, z);
    return { mesh: g, mat, label, trackLabel, type, color };
  }

  // Occlusion pillar for realistic CCTV edge-case
  const pillar = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 2.2, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x162544, metalness: 0.3, roughness: 0.7 })
  );
  pillar.position.set(2.35, -0.1, 0.35);
  scene.add(pillar);

  const vehicle = createVehicle();
  const person1 = createPerson(0.7, 1.8, 'person · 98.7%', 'ID-02 · person', 'person', 0x00e5ff);
  const person2 = createPerson(2.75, -0.25, 'person · occluded', 'ID-03 · occluded', 'occluded', 0x14b8a6);

  [vehicle, person1, person2].forEach((t) => {
    scene.add(t.mesh);
    const box = new THREE.Box3().setFromObject(t.mesh);
    const helper = new THREE.Box3Helper(box, t.color);
    scene.add(helper);

    // Trajectory trail
    const trailPoints = [];
    for (let i = 0; i < 24; i++) trailPoints.push(t.mesh.position.clone());
    const trailGeo = new THREE.BufferGeometry().setFromPoints(trailPoints);
    const trailLine = new THREE.Line(
      trailGeo,
      new THREE.LineBasicMaterial({ color: t.color, transparent: true, opacity: 0.75 })
    );
    trailLine.visible = false;
    scene.add(trailLine);

    // HUD DOM label
    let el = null;
    if (hudLayer) {
      el = document.createElement('div');
      el.className = `hud-label ${t.type}`;
      el.textContent = t.label;
      hudLayer.appendChild(el);
    }

    targets.push({ ...t, box, helper, trailLine, trailPoints, el, basePos: t.mesh.position.clone() });
  });

  // Floating ambient data particles
  const particleCount = 160;
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 18;
    pPos[i * 3 + 1] = Math.random() * 8 - 1;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.06, transparent: true, opacity: 0.65 })
  );
  scene.add(particles);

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

      coreMat.color.setHex(isIR ? 0x10b981 : 0x0a74ff);
      coreMat.emissive.setHex(isIR ? 0x059669 : 0x0044cc);
      keyLight.color.setHex(isIR ? 0x34d399 : 0x00e5ff);

      targets.forEach((t) => {
        t.mat.wireframe = isWire;
        t.mat.emissive.setHex(isIR ? 0x065f46 : 0x000000);
        t.mat.emissiveIntensity = isIR ? 0.85 : 0;
        t.trailLine.visible = isTrack;
        if (t.el) {
          t.el.textContent = isTrack ? t.trackLabel : t.label;
        }
      });
    });
  });

  // Pointer orbit & parallax
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let targetYaw = 0;
  let targetPitch = 0.35;
  let currentYaw = 0;
  let currentPitch = 0.35;

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });
  window.addEventListener('pointerup', () => {
    isDragging = false;
  });
  window.addEventListener('pointermove', (e) => {
    if (isDragging) {
      targetYaw -= (e.clientX - prevX) * 0.006;
      targetPitch = Math.max(0.12, Math.min(0.85, targetPitch + (e.clientY - prevY) * 0.004));
      prevX = e.clientX;
      prevY = e.clientY;
    } else {
      const rect = canvas.getBoundingClientRect();
      if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
        const nx = (e.clientX / window.innerWidth - 0.5) * 0.25;
        targetYaw = THREE.MathUtils.lerp(targetYaw, nx, 0.08);
      }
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

    // Rotate 3D Optical Core
    eyeGroup.position.y = 2.25 + Math.sin(t * 1.4) * 0.12;
    innerWire.rotation.y = t * 0.5;
    innerWire.rotation.x = t * 0.25;
    ring1.rotation.z = t * 0.65;
    ring1.rotation.x = Math.sin(t * 0.4) * 0.4;
    ring2.rotation.y = -t * 0.45;
    ring3.rotation.z = t * 0.3;
    scanCone.rotation.z = Math.sin(t * 0.8) * 0.22;

    // Subtle target motion
    vehicle.mesh.position.x = vehicle.basePos.x + Math.sin(t * 0.6) * 0.7;
    person1.mesh.position.z = person1.basePos.z + Math.cos(t * 0.85) * 0.65;
    person1.mesh.position.x = person1.basePos.x + Math.sin(t * 0.45) * 0.35;
    person2.mesh.position.x = person2.basePos.x + Math.sin(t * 0.55) * 0.25;

    // Camera orbit smoothing
    currentYaw += (targetYaw - currentYaw) * 0.07;
    currentPitch += (targetPitch - currentPitch) * 0.07;
    const radius = 10.2;
    camera.position.x = Math.sin(currentYaw) * Math.cos(currentPitch) * radius;
    camera.position.y = Math.sin(currentPitch) * radius + 0.6;
    camera.position.z = Math.cos(currentYaw) * Math.cos(currentPitch) * radius;
    camera.lookAt(0, 0.35, 0);

    // Update bounding boxes, trails & projected 2D HUD labels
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

    particles.rotation.y = t * 0.04;

    if (frameCounter && Math.floor(t * 20) % 4 === 0) {
      frame += 1;
      frameCounter.textContent = `frame ${String(frame).padStart(5, '0')}`;
    }

    renderer.render(scene, camera);
  }

  animate();
}

// Lightweight animated HUD/Vision canvases for the 3 sample cards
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

      ctx.fillStyle = cfg.mode === 'ir' ? '#041410' : '#050b1c';
      ctx.fillRect(0, 0, w, h);

      // Perspective grid
      ctx.strokeStyle = cfg.mode === 'ir' ? 'rgba(16,185,129,0.2)' : 'rgba(56,189,248,0.18)';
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

      // Moving box 1
      const bx1 = w * 0.18 + Math.sin(tick) * 28;
      const by1 = h * 0.48;
      const bw1 = w * 0.32;
      const bh1 = h * 0.28;

      if (cfg.mode === 'track') {
        ctx.strokeStyle = 'rgba(245,158,11,0.55)';
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(w * 0.1, by1 + bh1 * 0.7);
        ctx.lineTo(bx1 + bw1 * 0.5, by1 + bh1 * 0.7);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.strokeStyle = cfg.mode === 'ir' ? '#34d399' : '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx1, by1, bw1, bh1);
      ctx.fillStyle = cfg.mode === 'ir' ? '#34d399' : '#f59e0b';
      ctx.fillRect(bx1, by1 - 22, 118, 22);
      ctx.fillStyle = '#041018';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(cfg.label1, bx1 + 6, by1 - 6);

      // Moving box 2 / polygon
      const bx2 = w * 0.65 + Math.cos(tick * 1.1) * 20;
      const by2 = h * 0.36;
      const bw2 = w * 0.16;
      const bh2 = h * 0.38;

      if (cfg.mode === 'seg') {
        ctx.fillStyle = 'rgba(0,229,255,0.22)';
        ctx.strokeStyle = '#00e5ff';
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
        ctx.strokeStyle = '#00e5ff';
        ctx.strokeRect(bx2, by2, bw2, bh2);
      }

      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(bx2, by2 - 22, 122, 22);
      ctx.fillStyle = '#041018';
      ctx.fillText(cfg.label2, bx2 + 6, by2 - 6);

      requestAnimationFrame(draw);
    }

    draw();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initHero3D();
  initSampleCanvases();
});
