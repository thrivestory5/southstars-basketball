import * as THREE from 'three';

/* =========================================================
   1. SCROLL PROGRESS INDICATOR
   ========================================================= */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    bar.style.width = `${(window.scrollY / max) * 100}%`;
  });
}

/* =========================================================
   1B. REFERO-ALIGNED FULL-SCREEN 3D BACKGROUND (THREE.JS)
   ========================================================= */
function initBackground3D() {
  const canvas = document.getElementById('bg-3d-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07080a, 0.036);

  const camera = new THREE.PerspectiveCamera(
    52,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 1.4, 10.5);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Disciplined Carbon + Championship Orange Lighting (no indigo/violet)
  scene.add(new THREE.AmbientLight(0xf5f5f4, 0.45));

  const orangeKey = new THREE.PointLight(0xf97316, 36, 32);
  orangeKey.position.set(5, 4.5, 5);
  scene.add(orangeKey);

  const chalkFill = new THREE.PointLight(0xe5e7eb, 16, 28);
  chalkFill.position.set(-6, -2, 4);
  scene.add(chalkFill);

  // Architectural 3D Wireframe Basketball + Precision Orbital Rings
  const ballTexCanvas = document.createElement('canvas');
  ballTexCanvas.width = 512;
  ballTexCanvas.height = 256;
  const ctx = ballTexCanvas.getContext('2d');
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 128); ctx.lineTo(512, 128);
  ctx.moveTo(256, 0); ctx.lineTo(256, 256);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(128, 128, 70, 118, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(384, 128, 70, 118, 0, 0, Math.PI * 2);
  ctx.stroke();

  const bgBall = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 44, 44),
    new THREE.MeshStandardMaterial({
      map: new THREE.CanvasTexture(ballTexCanvas),
      roughness: 0.55,
      metalness: 0.25,
      transparent: true,
      opacity: 0.72,
    })
  );
  bgBall.position.set(-3.2, 0.3, -2.5);
  scene.add(bgBall);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.85, 0.014, 16, 100),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.45 })
  );
  ring1.rotation.x = Math.PI * 0.38;
  bgBall.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.35, 0.01, 16, 100),
    new THREE.MeshBasicMaterial({ color: 0xf5f5f4, transparent: true, opacity: 0.2 })
  );
  ring2.rotation.x = -Math.PI * 0.32;
  ring2.rotation.y = Math.PI * 0.22;
  bgBall.add(ring2);

  // Perspective Court Grid
  const grid = new THREE.GridHelper(44, 44, 0xf97316, 0x1f2937);
  grid.position.set(0, -3.5, -5);
  grid.material.transparent = true;
  grid.material.opacity = 0.28;
  scene.add(grid);

  // Subtle Championship Sparks
  const count = 320;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 30;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 4;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xf97316, size: 0.055, transparent: true, opacity: 0.65 })
  );
  scene.add(stars);

  let pointerX = 0;
  let pointerY = 0;
  let scrollRatio = 0;

  window.addEventListener('pointermove', (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener('scroll', () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollRatio = window.scrollY / max;
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    bgBall.rotation.y += 0.0035;
    bgBall.rotation.x = Math.sin(t * 0.4) * 0.14;
    bgBall.position.y = Math.sin(t * 0.9) * 0.2 + 0.2;
    bgBall.position.x = THREE.MathUtils.lerp(bgBall.position.x, -3.2 + scrollRatio * 6.4, 0.05);
    bgBall.position.z = THREE.MathUtils.lerp(bgBall.position.z, -2.5 - scrollRatio * 3.0, 0.05);

    ring1.rotation.z += 0.004;
    ring2.rotation.y -= 0.0035;

    stars.rotation.y = t * 0.012 + pointerX * 0.04;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointerX * 0.45, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.4 - pointerY * 0.25, 0.04);
    camera.lookAt(0, 0, -2);

    renderer.render(scene, camera);
  }
  animate();
}

/* =========================================================
   2. INTERACTIVE 3D HALF-COURT & SHOT-ARC MOCKUP (THREE.JS)
   ========================================================= */
function initCourt3DMockup() {
  const canvas = document.getElementById('court-3d-canvas');
  if (!canvas) return;

  const container = canvas.parentElement;
  const width = container.clientWidth;
  const height = container.clientHeight;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  const camPresets = {
    overview: { pos: new THREE.Vector3(5.6, 4.3, 6.2), target: new THREE.Vector3(0, 0.9, 0), label: 'FIBA HALF-COURT // LIVE' },
    arc: { pos: new THREE.Vector3(0.4, 2.5, 7.6), target: new THREE.Vector3(0, 1.8, -0.8), label: '48° OPTIMAL SHOT ARC' },
    rim: { pos: new THREE.Vector3(3.1, 3.1, -0.4), target: new THREE.Vector3(0, 2.4, -2.5), label: 'RIM & TEMPERED BACKBOARD' },
  };
  let activeCam = {
    pos: camPresets.overview.pos.clone(),
    target: camPresets.overview.target.clone(),
  };
  camera.position.copy(activeCam.pos);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Studio Arena Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));

  const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.4);
  keyLight.position.set(5, 9, 6);
  scene.add(keyLight);

  const rimSpot = new THREE.PointLight(0xf97316, 22, 16);
  rimSpot.position.set(0, 4.5, -2.2);
  scene.add(rimSpot);

  const coolFill = new THREE.PointLight(0x94a3b8, 10, 18);
  coolFill.position.set(-6, 3, 5);
  scene.add(coolFill);

  // Root Diorama Group (rotatable via drag)
  const courtGroup = new THREE.Group();
  scene.add(courtGroup);

  // 1) Procedural FIBA Half-Court Texture
  const courtCanvas = document.createElement('canvas');
  courtCanvas.width = 1024;
  courtCanvas.height = 1024;
  const ctx = courtCanvas.getContext('2d');

  // Dark carbon-maple floor
  ctx.fillStyle = '#141820';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle hardwood plank lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 1024; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Painted Key / Lane
  ctx.fillStyle = 'rgba(249, 115, 22, 0.14)';
  ctx.fillRect(352, 80, 320, 380);

  // Court Markings (Orange & Chalk White)
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 7;
  ctx.strokeRect(70, 80, 884, 864); // Outer boundary

  // Key outline
  ctx.strokeStyle = '#f5f5f4';
  ctx.lineWidth = 6;
  ctx.strokeRect(352, 80, 320, 380);

  // Free throw circle
  ctx.beginPath();
  ctx.arc(512, 460, 120, 0, Math.PI * 2);
  ctx.stroke();

  // Three-point arc
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(150, 80);
  ctx.lineTo(150, 260);
  ctx.arc(512, 220, 365, Math.PI * 0.96, Math.PI * 0.04, true);
  ctx.lineTo(874, 80);
  ctx.stroke();

  // Half-court circle & center star
  ctx.strokeStyle = 'rgba(245, 245, 244, 0.45)';
  ctx.beginPath();
  ctx.arc(512, 944, 130, Math.PI, Math.PI * 2);
  ctx.stroke();

  const courtTex = new THREE.CanvasTexture(courtCanvas);
  const slabGeo = new THREE.BoxGeometry(6.8, 0.24, 6.8);
  const slabMat = new THREE.MeshStandardMaterial({
    map: courtTex,
    roughness: 0.42,
    metalness: 0.15,
  });
  const courtSlab = new THREE.Mesh(slabGeo, slabMat);
  courtSlab.position.y = -0.12;
  courtGroup.add(courtSlab);

  // 2) 3D Basketball Hoop, Stanchion & Tempered Backboard
  const hoopGroup = new THREE.Group();
  hoopGroup.position.set(0, 0, -2.85);
  courtGroup.add(hoopGroup);

  const postMat = new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.65, roughness: 0.3 });
  const stanchion = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.75, 0.18), postMat);
  stanchion.position.set(0, 1.375, -0.45);
  hoopGroup.add(stanchion);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.55), postMat);
  arm.position.set(0, 2.55, -0.2);
  hoopGroup.add(arm);

  // Tempered glass backboard
  const boardGeo = new THREE.BoxGeometry(1.45, 0.95, 0.05);
  const boardMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.28,
    roughness: 0.1,
    metalness: 0.1,
  });
  const backboard = new THREE.Mesh(boardGeo, boardMat);
  backboard.position.set(0, 2.65, 0.08);
  hoopGroup.add(backboard);

  // Backboard frame
  const boardEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(boardGeo),
    new THREE.LineBasicMaterial({ color: 0xf5f5f4 })
  );
  boardEdges.position.copy(backboard.position);
  hoopGroup.add(boardEdges);

  // Shooter square
  const sqEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(0.48, 0.36, 0.06)),
    new THREE.LineBasicMaterial({ color: 0xf97316 })
  );
  sqEdges.position.set(0, 2.48, 0.08);
  hoopGroup.add(sqEdges);

  // Orange Rim
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.024, 16, 48),
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, roughness: 0.25 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 2.34, 0.34);
  hoopGroup.add(rim);

  // Stylized Net Wireframe
  const netGeo = new THREE.CylinderGeometry(0.23, 0.14, 0.38, 12, 1, true);
  const netMesh = new THREE.LineSegments(
    new THREE.WireframeGeometry(netGeo),
    new THREE.LineBasicMaterial({ color: 0xf5f5f4, transparent: true, opacity: 0.55 })
  );
  netMesh.position.set(0, 2.15, 0.34);
  hoopGroup.add(netMesh);

  // 3) 48° Parabolic Shot-Arc Trajectory + Animated 3D Basketball
  const shotCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.35, 2.35),   // Shooter release near 3pt line
    new THREE.Vector3(0, 3.25, 0.85),   // Peak arc (~48 deg)
    new THREE.Vector3(0, 2.45, -2.48),  // Swish entry above rim
  ]);

  const arcGeo = new THREE.TubeGeometry(shotCurve, 48, 0.018, 8, false);
  const arcMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.72 });
  const arcMesh = new THREE.Mesh(arcGeo, arcMat);
  courtGroup.add(arcMesh);

  // Procedural Basketball
  const ballTexCanvas = document.createElement('canvas');
  ballTexCanvas.width = 256;
  ballTexCanvas.height = 128;
  const bctx = ballTexCanvas.getContext('2d');
  bctx.fillStyle = '#ea580c';
  bctx.fillRect(0, 0, 256, 128);
  bctx.strokeStyle = '#18181b';
  bctx.lineWidth = 4;
  bctx.beginPath();
  bctx.moveTo(0, 64); bctx.lineTo(256, 64);
  bctx.moveTo(128, 0); bctx.lineTo(128, 128);
  bctx.stroke();

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 32, 32),
    new THREE.MeshStandardMaterial({
      map: new THREE.CanvasTexture(ballTexCanvas),
      roughness: 0.45,
      metalness: 0.1,
    })
  );
  courtGroup.add(ball);

  // Drag-to-orbit state
  let isDragging = false;
  let prevX = 0;
  let targetRotY = -0.22;
  let currentRotY = -0.22;

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    prevX = e.clientX;
    targetRotY += dx * 0.008;
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  // Camera Preset Buttons
  const camPills = document.querySelectorAll('.cam-pill');
  const camStatus = document.getElementById('cam-status');
  camPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const preset = camPresets[pill.dataset.cam];
      if (!preset) return;
      camPills.forEach((p) => p.classList.toggle('active', p === pill));
      activeCam.pos.copy(preset.pos);
      activeCam.target.copy(preset.target);
      if (camStatus) camStatus.textContent = preset.label;
      if (pill.dataset.cam === 'arc') targetRotY = -0.45;
      if (pill.dataset.cam === 'rim') targetRotY = 0.25;
      if (pill.dataset.cam === 'overview') targetRotY = -0.22;
    });
  });

  window.addEventListener('resize', () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!isDragging) {
      targetRotY += 0.0014;
    }
    currentRotY += (targetRotY - currentRotY) * 0.08;
    courtGroup.rotation.y = currentRotY;

    // Animate basketball along the 48-degree shot arc
    const progress = (t * 0.42) % 1;
    const pt = shotCurve.getPointAt(progress);
    ball.position.copy(pt);
    ball.rotation.x -= 0.09;
    ball.rotation.z += 0.03;

    // Smooth camera interpolation
    camera.position.lerp(activeCam.pos, 0.06);
    camera.lookAt(activeCam.target);

    renderer.render(scene, camera);
  }

  animate();
}

/* =========================================================
   3. INTERACTIVE FACILITY ZONES (SARANA LATIHAN)
   ========================================================= */
const FACILITY_ZONES = {
  court: {
    code: 'ZONE 01 // COURT',
    title: 'FIBA-Standard Maple Hardwood Court',
    desc: 'Lantai kayu maple dengan sistem peredam kejut (shock-absorbing subfloor) untuk melindungi sendi lutut dan pergelangan kaki atlet selama latihan intensitas tinggi, dilengkapi ring tempered glass standar kompetisi.',
    specs: ['Shock-Absorbing Maple', 'LED Anti-Glare Lighting', 'Tempered Glass Backboard'],
  },
  shooting: {
    code: 'ZONE 02 // SHOOTING LAB',
    title: 'Smart Shooting Lab & Ball Return',
    desc: 'Area khusus pengembangan akurasi tembakan dengan mesin pengumpan otomatis berkecepatan tinggi, memungkinkan atlet melakukan 500+ repetisi tembakan terukur dalam satu sesi.',
    specs: ['Automated Ball Return', 'Shot-Arc Telemetry', 'Catch & Shoot Tracking'],
  },
  strength: {
    code: 'ZONE 03 // S&C TURF',
    title: 'Strength, Conditioning & Agility Turf',
    desc: 'Zona fisik modern dengan lintasan turf sintetis untuk sprint, ladder agility, sled push, serta area beban bebas untuk membangun daya ledak (explosive power) dan stabilitas core.',
    specs: ['15m Speed & Agility Turf', 'Plyometric Jump Boxes', 'Core & Mobility Racks'],
  },
  tactical: {
    code: 'ZONE 04 // VIDEO LAB',
    title: 'Video Analysis & Tactical Lounge',
    desc: 'Ruang evaluasi pertandingan dan briefing taktik berbasis video rekaman latihan. Atlet belajar membaca pola pertahanan, spacing, dan pengambilan keputusan secara visual.',
    specs: ['4K Match Film Breakdown', 'Digital Tactical Board', 'Athlete Recovery Area'],
  },
};

function initFacilityZones() {
  const tabs = document.querySelectorAll('.zone-tab');
  const svgZones = document.querySelectorAll('.svg-zone');
  const codeEl = document.getElementById('zone-code');
  const titleEl = document.getElementById('zone-title');
  const descEl = document.getElementById('zone-desc');
  const specsEl = document.getElementById('zone-specs');

  function selectZone(key) {
    const data = FACILITY_ZONES[key];
    if (!data) return;

    tabs.forEach((t) => {
      const active = t.dataset.zone === key;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });

    svgZones.forEach((z) => {
      const active = z.dataset.zone === key;
      z.classList.toggle('active', active);
      const rect = z.querySelector('rect');
      if (rect) {
        rect.setAttribute('stroke', active ? '#F97316' : 'rgba(255,255,255,0.28)');
        rect.setAttribute('fill', active ? 'rgba(249,115,22,0.12)' : 'rgba(255,255,255,0.04)');
      }
    });

    codeEl.textContent = data.code;
    titleEl.textContent = data.title;
    descEl.textContent = data.desc;
    specsEl.innerHTML = data.specs.map((s) => `<span class="spec-chip">${s}</span>`).join('');
  }

  tabs.forEach((t) => t.addEventListener('click', () => selectZone(t.dataset.zone)));
  svgZones.forEach((z) => z.addEventListener('click', () => selectZone(z.dataset.zone)));
}

/* =========================================================
   4. MOBILE NAV & PROGRAM AUTO-SELECT
   ========================================================= */
function initNavAndPrograms() {
  const toggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');

  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  const programSelect = document.getElementById('program');
  document.querySelectorAll('.text-action[data-program]').forEach((link) => {
    link.addEventListener('click', () => {
      if (programSelect) {
        programSelect.value = link.dataset.program;
      }
    });
  });
}

/* =========================================================
   5. MEMBER REGISTRATION & DIGITAL TRIAL PASS
   ========================================================= */
function initRegistration() {
  const form = document.getElementById('registration-form');
  const errorBox = document.getElementById('form-error');
  const modal = document.getElementById('pass-modal');
  const ticketEl = document.getElementById('pass-ticket-details');
  const closeBtn = document.getElementById('modal-close');
  const doneBtn = document.getElementById('modal-done-btn');
  const savedBanner = document.getElementById('saved-pass-banner');
  const viewSavedBtn = document.getElementById('view-saved-pass-btn');

  const STORAGE_KEY = 'southstars_trial_pass_2026';

  function renderPass(data) {
    ticketEl.innerHTML = `
      <div class="pass-row"><span>ID Tiket Trial</span><strong>${data.ticketId}</strong></div>
      <div class="pass-row"><span>Nama Atlet</span><strong>${data.fullName} (${data.age} Thn)</strong></div>
      <div class="pass-row"><span>Divisi Program</span><strong>${data.program}</strong></div>
      <div class="pass-row"><span>Posisi / Level</span><strong>${data.position} • ${data.experience}</strong></div>
      <div class="pass-row"><span>Jadwal Trial</span><strong>${data.schedule}</strong></div>
      <div class="pass-row"><span>WhatsApp</span><strong>${data.whatsapp}</strong></div>
    `;
    modal.hidden = false;
  }

  const existing = localStorage.getItem(STORAGE_KEY);
  if (existing) {
    try {
      const parsed = JSON.parse(existing);
      savedBanner.hidden = false;
      viewSavedBtn.addEventListener('click', () => renderPass(parsed));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  function closeModal() {
    modal.hidden = true;
  }

  closeBtn.addEventListener('click', closeModal);
  doneBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorBox.hidden = true;

    const fullName = form.fullName.value.trim();
    const age = Number(form.age.value);
    const whatsapp = form.whatsapp.value.trim();
    const email = form.email.value.trim();
    const program = form.program.value;
    const position = form.position.value;
    const experience = form.experience.value;
    const schedule = form.schedule.value;

    if (!fullName || !age || age < 6 || age > 40 || !whatsapp || !email || !program) {
      errorBox.textContent = 'Mohon lengkapi seluruh data wajib (Nama, Usia 6–40 tahun, WhatsApp, Email, dan Divisi Program).';
      errorBox.hidden = false;
      return;
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const passData = {
      ticketId: `SS-2026-${randomCode}`,
      fullName,
      age,
      whatsapp,
      email,
      program,
      position,
      experience,
      schedule,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(passData));
    savedBanner.hidden = false;
    viewSavedBtn.onclick = () => renderPass(passData);

    renderPass(passData);
    form.reset();
  });
}

/* =========================================================
   BOOT
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  initScrollProgress();
  initBackground3D();
  initCourt3DMockup();
  initFacilityZones();
  initNavAndPrograms();
  initRegistration();
});
