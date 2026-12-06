/**
 * SHYAM KISHOR SAH — 3D Intro Loader
 *
 * Mobile-smooth strategy
 * ──────────────────────
 * • Detect low-end / mobile early; use a drastically reduced scene.
 * • On very-low-end (no WebGL or < 4 cores) fall straight to CSS-only mode
 *   — no Three.js at all, just the text panel with pure CSS animations.
 * • Cap delta-time so a tab-switch / GC pause never causes a visual jump.
 * • All panel CSS animations use transform + opacity only (compositor-safe).
 * • Letter stagger delays increased on mobile so they don't compete with GPU.
 * • Pixel-ratio capped at 1 on mobile (not 1.5) to halve fill cost.
 * • requestIdleCallback used for non-visual work where available.
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const qs = sel => document.querySelector(sel);

  /* ── Device tier ─────────────────────────────────────────
     TIER 0 = no WebGL / very low-end → CSS-only fallback
     TIER 1 = mobile / mid-range      → minimal 3D scene
     TIER 2 = desktop / high-end      → full 3D scene          */
  const W0 = window.innerWidth;
  const isMobile    = W0 < 768;
  const isSmall     = W0 < 480;
  const cores       = navigator.hardwareConcurrency || 2;
  const lowEnd      = isMobile && cores <= 2;

  function hasWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
    } catch { return false; }
  }

  const TIER = (!hasWebGL() || lowEnd) ? 0 : isMobile ? 1 : 2;

  /* ── Status messages ─────────────────────────────────────── */
  const STATUS = [
    'Initializing systems',
    'Loading AI modules',
    'Spinning up Full Stack env',
    'Connecting neural nodes',
    'Calibrating particle field',
    'Rendering 3D workspace',
    'Almost there\u2026'
  ];

  let progress = 0, target = 0, sIdx = 0, stTimer = null, barRaf = null;
  const setTarget = v => { target = Math.min(v, 100); };

  /* ── Hide ────────────────────────────────────────────────── */
  function hide() {
    setTarget(100);
    clearInterval(stTimer);
    setTimeout(() => {
      const el = $('page-loader');
      if (!el || el.classList.contains('hidden')) return;
      el.classList.add('hidden');
      document.body.classList.remove('loading');
      if (window.__ldrRaf) cancelAnimationFrame(window.__ldrRaf);
      if (barRaf)           cancelAnimationFrame(barRaf);
    }, TIER === 0 ? 300 : 500);
  }

  /* ── Boot ────────────────────────────────────────────────── */
  function boot() {
    if (!$('page-loader')) return;

    /* Progress milestones — faster on mobile so it doesn't drag */
    const spd = isMobile ? 0.65 : 1;
    setTarget(12);
    setTimeout(() => setTarget(40),  Math.round(400  * spd));
    setTimeout(() => setTarget(68),  Math.round(1000 * spd));
    setTimeout(() => setTarget(88),  Math.round(1700 * spd));

    /* Status text rotation — slower on mobile to reduce DOM thrash */
    stTimer = setInterval(() => {
      const el = qs('.loader__status-text');
      if (!el) return;
      sIdx = (sIdx + 1) % STATUS.length;
      el.style.opacity   = '0';
      el.style.transform = 'translateY(6px)';
      setTimeout(() => {
        el.textContent     = STATUS[sIdx];
        el.style.opacity   = '1';
        el.style.transform = 'translateY(0)';
      }, 180);
    }, isMobile ? 650 : 480);

    /* Hide triggers */
    window.addEventListener('load', () => setTimeout(hide, isMobile ? 1400 : 2000));
    setTimeout(hide, isMobile ? 4500 : 5500);

    revealLetters();
    runBar();

    if (TIER === 0) {
      cssOnlyFallback();
    } else {
      tryBuildScene();
    }
  }

  /* ── CSS-only fallback for no-WebGL / very low-end ──────── */
  function cssOnlyFallback() {
    const canvas = $('loader-canvas');
    if (canvas) canvas.style.display = 'none';
    const el = $('page-loader');
    if (el) el.classList.add('loader--css-only');
  }

  /* ── Guarantee Three.js is present ──────────────────────── */
  function tryBuildScene() {
    if (typeof THREE !== 'undefined') {
      buildScene();
      return;
    }
    let attempts = 0;
    const poll = setInterval(() => {
      attempts++;
      if (typeof THREE !== 'undefined') {
        clearInterval(poll);
        buildScene();
      } else if (attempts > 40) {
        clearInterval(poll);
        const s = document.createElement('script');
        s.src    = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
        s.onload  = buildScene;
        s.onerror = cssOnlyFallback;
        document.head.appendChild(s);
      }
    }, 50);
  }

  /* ── Progress bar rAF ────────────────────────────────────── */
  function runBar() {
    const bar = qs('.loader__progress');
    const pct = qs('.loader__percent');
    /* Slower lerp on mobile = smoother visual even at 30fps */
    const lerp = isMobile ? 0.045 : 0.06;
    function tick() {
      progress += (target - progress) * lerp;
      if (bar) bar.style.width = progress.toFixed(1) + '%';
      if (pct) pct.textContent  = Math.floor(progress) + '%';
      barRaf = requestAnimationFrame(tick);
    }
    tick();
  }

  /* ── Letter stagger ──────────────────────────────────────── */
  function revealLetters() {
    /* Wider stagger on mobile: letters reveal more slowly so GPU
       isn't flooded at the same instant as the first render frame  */
    const baseGap  = isMobile ? 220 : 150;   /* ms between name parts */
    const charGap  = isMobile ?  60 :  45;   /* ms between characters */

    document.querySelectorAll(
      '.loader__name-first,.loader__name-middle,.loader__name-last'
    ).forEach((el, pi) => {
      const txt = el.textContent.trim();
      el.innerHTML = '';
      [...txt].forEach((ch, ci) => {
        const s = document.createElement('span');
        s.className   = 'loader__letter';
        s.textContent = ch;
        s.style.animationDelay = (pi * baseGap + ci * charGap) + 'ms';
        el.appendChild(s);
      });
    });
  }

  /* ══════════════════════════════════════════════════════════
     THREE.JS SCENE
     ══════════════════════════════════════════════════════════ */
  function buildScene() {
    if (typeof THREE === 'undefined') return;
    const canvas = $('loader-canvas');
    if (!canvas) return;

    const mobile = TIER < 2;    /* Tier 1 = mobile, same as old `isMobile` */
    const small  = isSmall;
    let W = window.innerWidth, H = window.innerHeight;

    /* ── Renderer — mobile: no antialias, pixelRatio capped at 1 ── */
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha      : true,
      antialias  : TIER === 2,
      powerPreference: mobile ? 'low-power' : 'high-performance',
      precision  : mobile ? 'mediump' : 'highp',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1 : 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = false;

    const scene = new THREE.Scene();

    /* ── Camera ──────────────────────────────────────────────
       Mobile: wider FOV + closer camera so the scene fills the
       screen even though it has fewer geometry pieces            */
    const fov  = small ? 80 : mobile ? 72 : 55;
    const camZ = small ? 14 : mobile ? 16 : 22;
    const camY = mobile ? 1.5 : 2.5;

    const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 500);
    camera.position.set(0, camY, camZ);
    camera.lookAt(0, camY, 0);

    /* ── Lights — fewer on mobile, same visual warmth ────────── */
    scene.add(new THREE.AmbientLight(0x0a1628, mobile ? 4 : 3));

    const pl1 = new THREE.PointLight(0x6366f1, mobile ? 22 : 18, 80);
    pl1.position.set(6, 8, 8);
    scene.add(pl1);

    const pl2 = new THREE.PointLight(0x06b6d4, mobile ? 18 : 14, 80);
    pl2.position.set(-6, -4, 6);
    scene.add(pl2);

    /* Third light only on desktop — saves draw calls on mobile */
    if (TIER === 2) {
      const pl3 = new THREE.PointLight(0xc084fc, 10, 60);
      pl3.position.set(0, 12, -6);
      scene.add(pl3);
      const pl4 = new THREE.PointLight(0xf0abfc, 8, 50);
      pl4.position.set(-8, 0, 2);
      scene.add(pl4);
    }

    /* ── DNA Helix ───────────────────────────────────────────
       Mobile: fewer steps, simpler geometry segments           */
    const helix = new THREE.Group();
    helix.position.y = camY;
    scene.add(helix);

    const mA = new THREE.MeshStandardMaterial({ color:0x818cf8, emissive:0x4338ca, emissiveIntensity:0.9, roughness:0.1, metalness:0.9 });
    const mB = new THREE.MeshStandardMaterial({ color:0x22d3ee, emissive:0x0891b2, emissiveIntensity:0.9, roughness:0.1, metalness:0.9 });
    const mX = new THREE.MeshStandardMaterial({ color:0xc084fc, emissive:0x9333ea, emissiveIntensity:0.6, roughness:0.2, metalness:0.8, transparent:true, opacity:0.9 });

    /* Geometry counts — dramatically cut on mobile */
    const STEPS  = small ? 14 : mobile ? 18 : 36;
    const HR     = small ? 1.2 : mobile ? 1.4 : 1.8;
    const HP     = mobile ? 0.42 : 0.44;
    const sphSeg = small ? 7 : mobile ? 8 : 16;
    const sphR   = mobile ? 0.22 : 0.28;

    const sg  = new THREE.SphereGeometry(sphR, sphSeg, sphSeg);
    const cg  = new THREE.CylinderGeometry(0.05, 0.05, 1, 6);

    for (let i = 0; i < STEPS; i++) {
      const a   = (i / STEPS) * Math.PI * 5;
      const y   = (i - STEPS / 2) * HP;
      const x1  = Math.cos(a) * HR, z1 = Math.sin(a) * HR;
      const x2  = Math.cos(a + Math.PI) * HR, z2 = Math.sin(a + Math.PI) * HR;

      const s1 = new THREE.Mesh(sg, mA);
      s1.position.set(x1, y, z1);
      helix.add(s1);

      const s2 = new THREE.Mesh(sg, mB);
      s2.position.set(x2, y, z2);
      helix.add(s2);

      /* Cross-bars: every 3rd step on desktop, every 4th on mobile */
      const barEvery = mobile ? 4 : 3;
      if (i % barEvery === 0) {
        const bar = new THREE.Mesh(cg, mX);
        bar.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
        bar.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          new THREE.Vector3(x2 - x1, 0, z2 - z1).normalize()
        );
        bar.scale.set(1, Math.hypot(x2 - x1, z2 - z1), 1);
        helix.add(bar);
      }
    }

    /* ── Orbital torus rings ─────────────────────────────────
       Mobile: only 2 rings (not 3), lower segment counts        */
    const torusSeg = mobile ? 60 : 140;
    const tubeSeg  = mobile ? 10 : 20;
    const rs       = small ? 0.65 : mobile ? 0.78 : 1;

    const mkTorus = (r, tube, col, em, op, rx, ry, rz) => {
      const m = new THREE.MeshStandardMaterial({
        color:col, emissive:em, emissiveIntensity:1.4,
        roughness:0.05, metalness:1, transparent:true, opacity:op
      });
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(r, tube, tubeSeg, torusSeg),
        m
      );
      mesh.rotation.set(rx, ry, rz);
      scene.add(mesh);
      return mesh;
    };

    const t1 = mkTorus(5.5*rs, 0.055, 0x6366f1, 0x4338ca, 0.80,  Math.PI*0.08, 0,            0);
    const t2 = mkTorus(6.8*rs, 0.040, 0x06b6d4, 0x0891b2, 0.60,  Math.PI*0.5,  Math.PI*0.15, Math.PI*0.1);
    /* Third ring only on desktop */
    const t3 = TIER === 2
      ? mkTorus(7.8*rs, 0.030, 0xc084fc, 0x9333ea, 0.45, -Math.PI*0.3, Math.PI*0.4, Math.PI*0.2)
      : null;

    /* ── Neural node ring ────────────────────────────────────
       Mobile: fewer nodes, no edge lines (saves draw calls)     */
    const nodeGrp = new THREE.Group();
    nodeGrp.position.y = camY;
    scene.add(nodeGrp);

    const NC    = small ? 8 : mobile ? 10 : 20;
    const nodes = [];
    const nMat  = new THREE.MeshStandardMaterial({ color:0xc084fc, emissive:0x7c3aed, emissiveIntensity:1.2, roughness:0.05, metalness:1 });
    const nGeo  = new THREE.SphereGeometry(0.14, mobile ? 7 : 12, mobile ? 7 : 12);

    for (let i = 0; i < NC; i++) {
      const a  = (i / NC) * Math.PI * 2;
      const r  = (3.8 + Math.sin(i * 1.3) * 0.9) * (small ? 0.65 : mobile ? 0.78 : 1);
      const nd = new THREE.Mesh(nGeo, nMat.clone());
      nd.position.set(Math.cos(a)*r, Math.sin(i*0.65)*2.2, Math.sin(a)*r);
      nd.userData.by = nd.position.y;
      nd.userData.ph = i * 0.42;
      nodeGrp.add(nd);
      nodes.push(nd);
    }

    /* Edge lines only on desktop — big GPU cost on mobile */
    if (TIER === 2) {
      const eMat = new THREE.LineBasicMaterial({ color:0x818cf8, transparent:true, opacity:0.22 });
      nodes.forEach((nd, i) => {
        [1, 5].forEach(d => {
          const j = (i + d) % NC;
          const g = new THREE.BufferGeometry().setFromPoints([nd.position, nodes[j].position]);
          nodeGrp.add(new THREE.Line(g, eMat));
        });
      });
    }

    /* ── Star-field particles ────────────────────────────────
       Halved on mobile-small, quartered on small               */
    const PC   = small ? 300 : mobile ? 500 : 1200;
    const pp   = new Float32Array(PC * 3);
    const pc   = new Float32Array(PC * 3);
    const pal  = [[0.51,0.51,0.97],[0.13,0.83,0.93],[0.75,0.52,0.99],[1,1,1]];

    for (let i = 0; i < PC; i++) {
      const r  = 8 + Math.random() * 14;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pp[i*3]   = r * Math.sin(ph) * Math.cos(th);
      pp[i*3+1] = r * Math.sin(ph) * Math.sin(th) + camY;
      pp[i*3+2] = r * Math.cos(ph);
      const cl  = pal[Math.floor(Math.random() * pal.length)];
      pc[i*3] = cl[0]; pc[i*3+1] = cl[1]; pc[i*3+2] = cl[2];
    }

    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    ptGeo.setAttribute('color',    new THREE.BufferAttribute(pc, 3));
    const ptMat = new THREE.PointsMaterial({
      size: mobile ? 0.14 : 0.1, vertexColors:true,
      transparent:true, opacity:0.9, sizeAttenuation:true
    });
    const pts = new THREE.Points(ptGeo, ptMat);
    scene.add(pts);

    /* ── Core sphere ─────────────────────────────────────────
       Fewer segments on mobile                                  */
    const coreSeg = small ? 14 : mobile ? 18 : 36;
    const coreMat = new THREE.MeshStandardMaterial({
      color:0x818cf8, emissive:0x6366f1, emissiveIntensity:3,
      roughness:0, metalness:1, transparent:true, opacity:0.95
    });
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, coreSeg, coreSeg),
      coreMat
    );
    core.position.y = camY;
    scene.add(core);

    /* ── Torus knot ──────────────────────────────────────────
       Skip on very small screens to save draw calls            */
    let knot = null;
    if (!small) {
      const knotMat = new THREE.MeshStandardMaterial({
        color:0x06b6d4, emissive:0x0891b2, emissiveIntensity:0.8,
        roughness:0.1, metalness:0.9, transparent:true, opacity:0.55
      });
      knot = new THREE.Mesh(
        new THREE.TorusKnotGeometry(
          mobile ? 1.6 : 2.6,
          0.18,
          mobile ? 40 : 120,
          mobile ? 10 : 16,
          2, 3
        ),
        knotMat
      );
      knot.position.y = camY;
      scene.add(knot);
    }

    /* ── Resize handler ──────────────────────────────────────── */
    window.addEventListener('resize', () => {
      W = window.innerWidth; H = window.innerHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    }, { passive: true });

    /* ── Render loop ─────────────────────────────────────────
       Cap delta-time so a tab switch never causes a visual
       stutter. On mobile use a slower rotation speed overall
       to give the GPU breathing room.                          */
    let last = performance.now();
    let t = 0;

    /* Rotation speeds — slower on mobile = smoother perceived fps */
    const spd = small ? 0.5 : mobile ? 0.65 : 1.0;

    function animate(now) {
      window.__ldrRaf = requestAnimationFrame(animate);

      /* Cap dt to 50 ms (20 fps floor) to avoid jumps */
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;

      helix.rotation.y  = t * 1.4 * spd;
      helix.rotation.x  = Math.sin(t * 0.4) * 0.18;

      t1.rotation.z  = t * 0.9 * spd;
      t1.rotation.x += 0.008 * spd;
      t2.rotation.y  = t * 0.7 * spd;
      t2.rotation.x  = t * 0.5 * spd;
      if (t3) { t3.rotation.z = t * 0.6 * spd; t3.rotation.y = t * 0.4 * spd; }

      if (knot) {
        knot.rotation.x = t * 0.8 * spd;
        knot.rotation.z = t * 0.5 * spd;
      }

      nodes.forEach(nd => {
        nd.position.y = nd.userData.by + Math.sin(t * 1.8 + nd.userData.ph) * 0.5;
      });
      nodeGrp.rotation.y = t * 0.25 * spd;

      pts.rotation.y  = t * 0.12 * spd;
      pts.rotation.x  = t * 0.06 * spd;
      ptMat.opacity   = 0.7 + 0.3 * Math.sin(t * 2);

      /* Pulsing lights — only on desktop to avoid CPU overhead on mobile */
      if (TIER === 2) {
        pl1.intensity = 14 + 8 * Math.sin(t * 2.5);
        pl2.intensity = 11 + 6 * Math.sin(t * 2.0 + 1.2);
      }

      const sc = 1 + 0.22 * Math.sin(t * 3);
      core.scale.setScalar(sc);
      coreMat.emissiveIntensity = 2.5 + 1.8 * Math.sin(t * 3);

      renderer.render(scene, camera);
    }

    animate(performance.now());
  }

  /* ── Entry point ─────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
