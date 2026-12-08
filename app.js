import * as THREE from 'three';

/* =========================================================
   1. THREE.JS 3D MOTION BACKGROUND (BASKETBALL + STARFIELD + COURT GRID)
   ========================================================= */
function initThreeScene() {
  const canvas = document.getElementById('bg-3d-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050811, 0.035);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 1.2, 9.5);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambientLight);

  const goldLight = new THREE.PointLight(0xf59e0b, 38, 30);
  goldLight.position.set(4.5, 4.5, 5.5);
  scene.add(goldLight);

  const rimLight = new THREE.PointLight(0x38bdf8, 22, 26);
  rimLight.position.set(-5.5, -2.5, 3);
  scene.add(rimLight);

  // Procedural Basketball Texture (CanvasTexture)
  const ballTexCanvas = document.createElement('canvas');
  ballTexCanvas.width = 512;
  ballTexCanvas.height = 256;
  const ctx = ballTexCanvas.getContext('2d');

  // Rich leather gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#ea580c');
  grad.addColorStop(0.5, '#f97316');
  grad.addColorStop(1, '#c2410c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle pebble grain
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 2400; i++) {
    ctx.fillRect(Math.random() * 512, Math.random() * 256, 1.5, 1.5);
  }

  // Basketball seams
  ctx.strokeStyle = '#1e1b18';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.lineTo(512, 128);
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 256);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(128, 128, 70, 118, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(384, 128, 70, 118, 0, 0, Math.PI * 2);
  ctx.stroke();

  const ballTexture = new THREE.CanvasTexture(ballTexCanvas);
  const ballGeo = new THREE.SphereGeometry(1.65, 48, 48);
  const ballMat = new THREE.MeshStandardMaterial({
    map: ballTexture,
    roughness: 0.48,
    metalness: 0.12,
  });
  const basketball = new THREE.Mesh(ballGeo, ballMat);
  basketball.position.set(2.4, 0.2, 0);
  scene.add(basketball);

  // Glowing Orbital Rings around the basketball
  const ringGeo = new THREE.TorusGeometry(2.35, 0.018, 16, 100);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.55,
  });
  const orbitRing1 = new THREE.Mesh(ringGeo, ringMat);
  orbitRing1.rotation.x = Math.PI * 0.38;
  orbitRing1.rotation.y = Math.PI * 0.15;
  basketball.add(orbitRing1);

  const ringGeo2 = new THREE.TorusGeometry(2.75, 0.012, 16, 100);
  const ringMat2 = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.35,
  });
  const orbitRing2 = new THREE.Mesh(ringGeo2, ringMat2);
  orbitRing2.rotation.x = -Math.PI * 0.3;
  orbitRing2.rotation.z = Math.PI * 0.25;
  basketball.add(orbitRing2);

  // 3D Perspective Court Grid Floor
  const gridHelper = new THREE.GridHelper(36, 36, 0xf59e0b, 0x1e293b);
  gridHelper.position.set(0, -3.2, -4);
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.35;
  scene.add(gridHelper);

  // Southstars 3D Starfield Particles
  const starCount = 420;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 28;
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 18;
    starPositions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 3;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xfde68a,
    size: 0.065,
    transparent: true,
    opacity: 0.75,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Pointer & Scroll State
  let targetX = 0;
  let targetY = 0;
  let scrollProgress = 0;

  window.addEventListener('pointermove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener('scroll', () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress = window.scrollY / maxScroll;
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

    // Smooth 3D ball rotation + float
    basketball.rotation.y += 0.0055;
    basketball.rotation.x = Math.sin(t * 0.5) * 0.16;
    basketball.position.y = Math.sin(t * 1.1) * 0.22 + 0.15;

    // Scroll choreography: move ball subtly left/deep as user scrolls down
    const responsiveBaseX = window.innerWidth < 980 ? 0 : 2.5;
    basketball.position.x = THREE.MathUtils.lerp(
      basketball.position.x,
      responsiveBaseX - scrollProgress * 3.8,
      0.05
    );
    basketball.position.z = THREE.MathUtils.lerp(
      basketball.position.z,
      -scrollProgress * 3.5,
      0.05
    );

    orbitRing1.rotation.z += 0.006;
    orbitRing2.rotation.y -= 0.005;

    // Starfield drift
    stars.rotation.y = t * 0.018 + targetX * 0.06;
    stars.rotation.x = targetY * 0.04;

    // Camera parallax
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX * 0.55, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.2 - targetY * 0.35, 0.04);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  animate();
}

/* =========================================================
   2. 3D PERSPECTIVE TILT CARDS
   ========================================================= */
function init3DTilt() {
  const cards = document.querySelectorAll('.tilt-3d');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateY = ((x / rect.width) - 0.5) * 12;
      const rotateX = ((y / rect.height) - 0.5) * -12;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
      card.style.setProperty('--mx', `${(x / rect.width) * 100}%`);
      card.style.setProperty('--my', `${(y / rect.height) * 100}%`);
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    });
  });
}

/* =========================================================
   3. SCROLL REVEAL ANIMATIONS
   ========================================================= */
function initScrollReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  els.forEach((el) => observer.observe(el));
}

/* =========================================================
   4. INTERACTIVE FACILITY ZONES (SARANA LATIHAN)
   ========================================================= */
const FACILITY_ZONES = {
  court: {
    code: 'ZONE 01',
    title: 'FIBA-Standard Maple Hardwood Court',
    desc: 'Lantai kayu maple dengan sistem peredam kejut (shock-absorbing subfloor) untuk melindungi sendi lutut dan pergelangan kaki atlet selama latihan intensitas tinggi, dilengkapi ring tempered glass standar kompetisi.',
    specs: ['Shock-Absorbing Maple', 'LED Anti-Glare Lighting', 'Tempered Glass Backboard'],
  },
  shooting: {
    code: 'ZONE 02',
    title: 'Smart Shooting Lab & Ball Return',
    desc: 'Area khusus pengembangan akurasi tembakan dengan mesin pengumpan otomatis berkecepatan tinggi, memungkinkan atlet melakukan 500+ repetisi tembakan terukur dalam satu sesi.',
    specs: ['Automated Ball Return', 'Shot-Arc Telemetry', 'Catch & Shoot Tracking'],
  },
  strength: {
    code: 'ZONE 03',
    title: 'Strength, Conditioning & Agility Turf',
    desc: 'Zona fisik modern dengan lintasan turf sintetis untuk sprint, ladder agility, sled push, serta area beban bebas untuk membangun daya ledak (explosive power) dan stabilitas core.',
    specs: ['15m Speed & Agility Turf', 'Plyometric Jump Boxes', 'Core & Mobility Racks'],
  },
  tactical: {
    code: 'ZONE 04',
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
      z.classList.toggle('active', z.dataset.zone === key);
    });

    codeEl.textContent = data.code;
    titleEl.textContent = data.title;
    descEl.textContent = data.desc;
    specsEl.innerHTML = data.specs
      .map((s) => `<div class="spec-pill">${s}</div>`)
      .join('');
  }

  tabs.forEach((t) => t.addEventListener('click', () => selectZone(t.dataset.zone)));
  svgZones.forEach((z) => z.addEventListener('click', () => selectZone(z.dataset.zone)));
}

/* =========================================================
   5. MOBILE NAV & PROGRAM AUTO-SELECT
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
  document.querySelectorAll('.card-link[data-program]').forEach((link) => {
    link.addEventListener('click', () => {
      if (programSelect) {
        programSelect.value = link.dataset.program;
      }
    });
  });
}

/* =========================================================
   6. MEMBER REGISTRATION & DIGITAL TRIAL PASS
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
  initThreeScene();
  init3DTilt();
  initScrollReveal();
  initFacilityZones();
  initNavAndPrograms();
  initRegistration();
});
