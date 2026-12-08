import * as THREE from 'three';

/* =========================================================
   1. EDITORIAL PRELOADER & HERO TEXT REVEAL
   ========================================================= */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const bar = document.getElementById('preloader-bar');
  const pct = document.getElementById('preloader-pct');

  if (!preloader) {
    document.body.classList.add('loaded');
    return;
  }

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.floor(Math.random() * 18) + 12;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      if (bar) bar.style.width = '100%';
      if (pct) pct.textContent = '100%';
      setTimeout(() => {
        preloader.classList.add('done');
        document.body.classList.add('loaded');
      }, 220);
    } else {
      if (bar) bar.style.width = `${progress}%`;
      if (pct) pct.textContent = `${String(progress).padStart(2, '0')}%`;
    }
  }, 55);
}

/* =========================================================
   2. CUSTOM MAGNETIC CURSOR & MAGNETIC BUTTONS
   ========================================================= */
function initMagneticCursor() {
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  const label = document.getElementById('cursor-label');
  if (!dot || !ring || window.matchMedia('(pointer: coarse)').matches) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener('pointermove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
  });

  function renderCursor() {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    requestAnimationFrame(renderCursor);
  }
  renderCursor();

  document.querySelectorAll('[data-cursor]').forEach((el) => {
    el.addEventListener('pointerenter', () => {
      ring.classList.add('active');
      if (label) label.textContent = el.dataset.cursor || '';
    });
    el.addEventListener('pointerleave', () => {
      ring.classList.remove('active');
      if (label) label.textContent = '';
    });
  });

  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = 'translate3d(0, 0, 0)';
    });
  });
}

/* =========================================================
   3. SCROLL PROGRESS BAR & ANIMATED STAT COUNTERS
   ========================================================= */
function initScrollProgressAndCounters() {
  const bar = document.getElementById('scroll-progress');
  window.addEventListener('scroll', () => {
    if (!bar) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    bar.style.width = `${(window.scrollY / max) * 100}%`;
  });

  document.querySelectorAll('[data-counter]').forEach((el) => {
    const target = Number(el.dataset.counter);
    const suffix = el.dataset.suffix || '';
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 35));
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = `${current}${suffix}`;
    }, 30);
  });
}

/* =========================================================
   4. THREE.JS 3D MOTION BACKGROUND (BASKETBALL + ORBITING STARS + COURT GRID)
   ========================================================= */
function initThreeScene() {
  const canvas = document.getElementById('bg-3d-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04060d, 0.032);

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

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambientLight);

  const goldLight = new THREE.PointLight(0xf59e0b, 42, 32);
  goldLight.position.set(4.5, 4.5, 5.5);
  scene.add(goldLight);

  const rimLight = new THREE.PointLight(0x38bdf8, 26, 28);
  rimLight.position.set(-5.5, -2.5, 3);
  scene.add(rimLight);

  // Procedural Basketball Texture
  const ballTexCanvas = document.createElement('canvas');
  ballTexCanvas.width = 512;
  ballTexCanvas.height = 256;
  const ctx = ballTexCanvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#ea580c');
  grad.addColorStop(0.5, '#f97316');
  grad.addColorStop(1, '#c2410c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 2400; i++) {
    ctx.fillRect(Math.random() * 512, Math.random() * 256, 1.5, 1.5);
  }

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
    roughness: 0.45,
    metalness: 0.14,
  });
  const basketball = new THREE.Mesh(ballGeo, ballMat);
  basketball.position.set(2.4, 0.2, 0);
  scene.add(basketball);

  // Orbital Rings + 3D Star Satellites
  const ringGeo = new THREE.TorusGeometry(2.35, 0.018, 16, 100);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.58 });
  const orbitRing1 = new THREE.Mesh(ringGeo, ringMat);
  orbitRing1.rotation.x = Math.PI * 0.38;
  orbitRing1.rotation.y = Math.PI * 0.15;
  basketball.add(orbitRing1);

  const ringGeo2 = new THREE.TorusGeometry(2.8, 0.012, 16, 100);
  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 });
  const orbitRing2 = new THREE.Mesh(ringGeo2, ringMat2);
  orbitRing2.rotation.x = -Math.PI * 0.3;
  orbitRing2.rotation.z = Math.PI * 0.25;
  basketball.add(orbitRing2);

  // Orbiting 3D Star Nodes (Octahedrons)
  const satGroup = new THREE.Group();
  const satGeo = new THREE.OctahedronGeometry(0.11, 0);
  const satMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.65,
    metalness: 0.5,
    roughness: 0.2,
  });
  for (let i = 0; i < 6; i++) {
    const sat = new THREE.Mesh(satGeo, satMat);
    const angle = (i / 6) * Math.PI * 2;
    sat.position.set(Math.cos(angle) * 2.55, Math.sin(angle * 2) * 0.5, Math.sin(angle) * 2.55);
    satGroup.add(sat);
  }
  basketball.add(satGroup);

  // 3D Perspective Court Grid Floor
  const gridHelper = new THREE.GridHelper(38, 38, 0xf59e0b, 0x1e293b);
  gridHelper.position.set(0, -3.2, -4);
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.35;
  scene.add(gridHelper);

  // Southstars 3D Starfield Particles
  const starCount = 480;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 28;
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 18;
    starPositions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 3;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xfde68a, size: 0.06, transparent: true, opacity: 0.78 });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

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

    basketball.rotation.y += 0.0055;
    basketball.rotation.x = Math.sin(t * 0.5) * 0.16;
    basketball.position.y = Math.sin(t * 1.1) * 0.22 + 0.15;

    const responsiveBaseX = window.innerWidth < 980 ? 0 : 2.5;
    basketball.position.x = THREE.MathUtils.lerp(
      basketball.position.x,
      responsiveBaseX - scrollProgress * 4.0,
      0.05
    );
    basketball.position.z = THREE.MathUtils.lerp(
      basketball.position.z,
      -scrollProgress * 3.8,
      0.05
    );

    orbitRing1.rotation.z += 0.006;
    orbitRing2.rotation.y -= 0.005;
    satGroup.rotation.y += 0.01;
    satGroup.rotation.x = Math.sin(t * 0.6) * 0.25;

    stars.rotation.y = t * 0.018 + targetX * 0.06;
    stars.rotation.x = targetY * 0.04;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX * 0.55, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.2 - targetY * 0.35, 0.04);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  animate();
}

/* =========================================================
   5. 3D PERSPECTIVE TILT CARDS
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
   6. SCROLL REVEAL ANIMATIONS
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
   7. INTERACTIVE FACILITY ZONES (SARANA LATIHAN)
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
   8. MOBILE NAV & PROGRAM AUTO-SELECT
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
   9. MEMBER REGISTRATION & DIGITAL TRIAL PASS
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
  initPreloader();
  initMagneticCursor();
  initScrollProgressAndCounters();
  initThreeScene();
  init3DTilt();
  initScrollReveal();
  initFacilityZones();
  initNavAndPrograms();
  initRegistration();
});
