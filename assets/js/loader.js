/**
 * SHYAM KISHOR SAH — 3D Intro Loader
 * Works identically on desktop and mobile.
 *
 * Key design decisions
 * ─────────────────────
 * • loader.js is loaded WITHOUT defer so it runs immediately after Three.js.
 * • If THREE is already defined (script already executed) → build scene now.
 * • Camera FOV + position adapt to portrait (mobile) vs landscape (desktop).
 * • Geometry counts are halved on mobile for 60 fps on mid-range phones.
 * • Text panel: position:absolute bottom, always above canvas, full styling.
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const qs = sel => document.querySelector(sel);

  /* ── Detect mobile / portrait ────────────────────────────── */
  const isMobile = () => window.innerWidth < 768;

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
    }, 500);
  }

  /* ── Boot (called once DOM is ready) ────────────────────── */
  function boot() {
    if (!$('page-loader')) return;

    setTarget(12);
    setTimeout(() => setTarget(40),  400);
    setTimeout(() => setTarget(68), 1000);
    setTimeout(() => setTarget(88), 1700);

    stTimer = setInterval(() => {
      const el = qs('.loader__status-text');
      if (!el) return;
      sIdx = (sIdx + 1) % STATUS.length;
      el.style.opacity = '0';
      setTimeout(() => { el.textContent = STATUS[sIdx]; el.style.opacity = '1'; }, 160);
    }, 480);

    window.addEventListener('load', () => setTimeout(hide, 2000));
    setTimeout(hide, 5500);

    revealLetters();
    runBar();
    tryBuildScene();
  }

  /* ── Guarantee Three.js is present before building ──────── */
  function tryBuildScene() {
    if (typeof THREE !== 'undefined') {
      buildScene();
    } else {
      /* Three.js hasn't executed yet — wait for the script already in <head> */
      let attempts = 0;
      const poll = setInterval(() => {
        attempts++;
        if (typeof THREE !== 'undefined') {
          clearInterval(poll);
          buildScene();
        } else if (attempts > 40) {          /* 2 s timeout — inject fallback */
          clearInterval(poll);
          const s = document.createElement('script');
          s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
          s.onload  = buildScene;
          s.onerror = () => {};              /* graceful — text panel still works */
          document.head.appendChild(s);
        }
      }, 50);
    }
  }

  /* ── Progress bar rAF ────────────────────────────────────── */
  function runBar() {
    const bar = qs('.loader__progress');
    const pct = qs('.loader__percent');
    function tick() {
      progress += (target - progress) * 0.06;
      if (bar) bar.style.width = progress.toFixed(1) + '%';
      if (pct) pct.textContent = Math.floor(progress) + '%';
      barRaf = requestAnimationFrame(tick);
    }
    tick();
  }

  /* ── Letter stagger ──────────────────────────────────────── */
  function revealLetters() {
    document.querySelectorAll(
      '.loader__name-first,.loader__name-middle,.loader__name-last'
    ).forEach((el, pi) => {
      const txt = el.textContent.trim();
      el.innerHTML = '';
      [...txt].forEach((ch, ci) => {
        const s = document.createElement('span');
        s.className = 'loader__letter';
        s.textContent = ch;
        s.style.animationDelay = (pi * 150 + ci * 45) + 'ms';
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

    const mobile = isMobile();
    let W = window.innerWidth, H = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !mobile,          /* skip antialiasing on mobile for perf */
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = false;

    const scene = new THREE.Scene();

    /* ── Camera: portrait-aware ──────────────────────────── */
    const fov      = mobile ? 70  : 55;
    const camZ     = mobile ? 18  : 22;
    const camY     = mobile ? 1.5 : 2.5;
    const lookY    = mobile ? 1.5 : 2.5;

    const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 500);
    camera.position.set(0, camY, camZ);
    camera.lookAt(0, lookY, 0);

    /* ── Lights ──────────────────────────────────────────── */
    scene.add(new THREE.AmbientLight(0x0a1628, 3));

    const pl1 = new THREE.PointLight(0x6366f1, 18, 80); pl1.position.set( 6,  8,  8); scene.add(pl1);
    const pl2 = new THREE.PointLight(0x06b6d4, 14, 80); pl2.position.set(-6, -4,  6); scene.add(pl2);
    const pl3 = new THREE.PointLight(0xc084fc, 10, 60); pl3.position.set( 0, 12, -6); scene.add(pl3);
    const pl4 = new THREE.PointLight(0xf0abfc,  8, 50); pl4.position.set(-8,  0,  2); scene.add(pl4);

    /* ── DNA Helix ───────────────────────────────────────── */
    const helix = new THREE.Group();
    helix.position.y = mobile ? 1.5 : 2.5;
    scene.add(helix);

    const mA = new THREE.MeshStandardMaterial({ color:0x818cf8, emissive:0x4338ca, emissiveIntensity:0.9, roughness:0.1, metalness:0.9 });
    const mB = new THREE.MeshStandardMaterial({ color:0x22d3ee, emissive:0x0891b2, emissiveIntensity:0.9, roughness:0.1, metalness:0.9 });
    const mX = new THREE.MeshStandardMaterial({ color:0xc084fc, emissive:0x9333ea, emissiveIntensity:0.6, roughness:0.2, metalness:0.8, transparent:true, opacity:0.9 });

    const STEPS = mobile ? 24 : 36;
    const HR    = mobile ? 1.4 : 1.8;
    const HP    = mobile ? 0.40 : 0.44;
    const sphR  = mobile ? 0.22 : 0.28;
    const sg    = new THREE.SphereGeometry(sphR, mobile ? 10 : 16, mobile ? 10 : 16);
    const cg    = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);

    for (let i = 0; i < STEPS; i++) {
      const a  = (i / STEPS) * Math.PI * 5;
      const y  = (i - STEPS / 2) * HP;
      const x1 = Math.cos(a) * HR, z1 = Math.sin(a) * HR;
      const x2 = Math.cos(a + Math.PI) * HR, z2 = Math.sin(a + Math.PI) * HR;

      const s1 = new THREE.Mesh(sg, mA); s1.position.set(x1, y, z1); helix.add(s1);
      const s2 = new THREE.Mesh(sg, mB); s2.position.set(x2, y, z2); helix.add(s2);

      if (i % 3 === 0) {
        const bar = new THREE.Mesh(cg, mX);
        bar.position.set((x1+x2)/2, y, (z1+z2)/2);
        bar.quaternion.setFromUnitVectors(
          new THREE.Vector3(0,1,0),
          new THREE.Vector3(x2-x1, 0, z2-z1).normalize()
        );
        bar.scale.set(1, Math.hypot(x2-x1, z2-z1), 1);
        helix.add(bar);
      }
    }

    /* ── Orbital torus rings ─────────────────────────────── */
    const mkTorus = (r, tube, col, em, op, rx, ry, rz) => {
      const m = new THREE.MeshStandardMaterial({
        color:col, emissive:em, emissiveIntensity:1.4,
        roughness:0.05, metalness:1, transparent:true, opacity:op
      });
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(r, tube, mobile ? 12 : 20, mobile ? 80 : 140),
        m
      );
      mesh.rotation.set(rx, ry, rz);
      scene.add(mesh);
      return mesh;
    };

    const rs = mobile ? 0.75 : 1;   /* scale rings down on mobile */
    const t1 = mkTorus(5.5*rs, 0.055, 0x6366f1, 0x4338ca, 0.80,  Math.PI*0.08, 0,            0);
    const t2 = mkTorus(6.8*rs, 0.040, 0x06b6d4, 0x0891b2, 0.60,  Math.PI*0.5,  Math.PI*0.15, Math.PI*0.1);
    const t3 = mkTorus(7.8*rs, 0.030, 0xc084fc, 0x9333ea, 0.45, -Math.PI*0.3,  Math.PI*0.4,  Math.PI*0.2);

    /* ── Neural node ring ────────────────────────────────── */
    const nodeGrp = new THREE.Group();
    nodeGrp.position.y = mobile ? 1.5 : 2.5;
    scene.add(nodeGrp);

    const NC = mobile ? 12 : 20, nodes = [];
    const nMat = new THREE.MeshStandardMaterial({ color:0xc084fc, emissive:0x7c3aed, emissiveIntensity:1.2, roughness:0.05, metalness:1 });
    const nGeo = new THREE.SphereGeometry(0.14, mobile ? 8 : 12, mobile ? 8 : 12);

    for (let i = 0; i < NC; i++) {
      const a  = (i / NC) * Math.PI * 2;
      const r  = (3.8 + Math.sin(i * 1.3) * 0.9) * (mobile ? 0.75 : 1);
      const nd = new THREE.Mesh(nGeo, nMat.clone());
      nd.position.set(Math.cos(a)*r, Math.sin(i*0.65)*2.2, Math.sin(a)*r);
      nd.userData.by = nd.position.y;
      nd.userData.ph = i * 0.42;
      nodeGrp.add(nd);
      nodes.push(nd);
    }

    const eMat = new THREE.LineBasicMaterial({ color:0x818cf8, transparent:true, opacity:0.22 });
    nodes.forEach((nd, i) => {
      [1, 5].forEach(d => {         /* fewer edges on mobile */
        const j = (i + d) % NC;
        const g = new THREE.BufferGeometry().setFromPoints([nd.position, nodes[j].position]);
        nodeGrp.add(new THREE.Line(g, eMat));
      });
    });

    /* ── Star-field particles ────────────────────────────── */
    const PC   = mobile ? 600 : 1200;
    const pp   = new Float32Array(PC * 3);
    const pc   = new Float32Array(PC * 3);
    const pal  = [[0.51,0.51,0.97],[0.13,0.83,0.93],[0.75,0.52,0.99],[1,1,1]];

    for (let i = 0; i < PC; i++) {
      const r  = 8 + Math.random() * 14;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pp[i*3]   = r * Math.sin(ph) * Math.cos(th);
      pp[i*3+1] = r * Math.sin(ph) * Math.sin(th) + (mobile ? 1.5 : 2.5);
      pp[i*3+2] = r * Math.cos(ph);
      const cl = pal[Math.floor(Math.random() * pal.length)];
      pc[i*3]=cl[0]; pc[i*3+1]=cl[1]; pc[i*3+2]=cl[2];
    }

    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    ptGeo.setAttribute('color',    new THREE.BufferAttribute(pc, 3));
    const ptMat = new THREE.PointsMaterial({ size: mobile ? 0.12 : 0.1, vertexColors:true, transparent:true, opacity:0.9, sizeAttenuation:true });
    const pts = new THREE.Points(ptGeo, ptMat);
    scene.add(pts);

    /* ── Core sphere ─────────────────────────────────────── */
    const coreMat = new THREE.MeshStandardMaterial({
      color:0x818cf8, emissive:0x6366f1, emissiveIntensity:3,
      roughness:0, metalness:1, transparent:true, opacity:0.95
    });
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, mobile ? 20 : 36, mobile ? 20 : 36),
      coreMat
    );
    core.position.y = mobile ? 1.5 : 2.5;
    scene.add(core);

    /* ── Torus knot ──────────────────────────────────────── */
    const knotMat = new THREE.MeshStandardMaterial({
      color:0x06b6d4, emissive:0x0891b2, emissiveIntensity:0.8,
      roughness:0.1, metalness:0.9, transparent:true, opacity:0.55
    });
    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(
        (mobile ? 1.8 : 2.6), 0.18,
        mobile ? 60 : 120, 16, 2, 3
      ),
      knotMat
    );
    knot.position.y = mobile ? 1.5 : 2.5;
    scene.add(knot);

    /* ── Resize ──────────────────────────────────────────── */
    window.addEventListener('resize', () => {
      W = window.innerWidth; H = window.innerHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    });

    /* ── Render loop ─────────────────────────────────────── */
    let t = 0;
    function animate() {
      window.__ldrRaf = requestAnimationFrame(animate);
      t += 0.016;

      helix.rotation.y  = t * 1.4;
      helix.rotation.x  = Math.sin(t * 0.4) * 0.18;

      t1.rotation.z = t * 0.9; t1.rotation.x += 0.008;
      t2.rotation.y = t * 0.7; t2.rotation.x  = t * 0.5;
      t3.rotation.z = t * 0.6; t3.rotation.y  = t * 0.4;

      knot.rotation.x = t * 0.8;
      knot.rotation.z = t * 0.5;

      nodes.forEach(nd => {
        nd.position.y = nd.userData.by + Math.sin(t * 1.8 + nd.userData.ph) * 0.5;
      });
      nodeGrp.rotation.y = t * 0.25;

      pts.rotation.y  = t * 0.12;
      pts.rotation.x  = t * 0.06;
      ptMat.opacity   = 0.7 + 0.3 * Math.sin(t * 2);

      pl1.intensity = 14 + 8 * Math.sin(t * 2.5);
      pl2.intensity = 11 + 6 * Math.sin(t * 2.0 + 1.2);
      pl3.intensity =  8 + 4 * Math.sin(t * 1.6 + 2.4);

      const sc = 1 + 0.22 * Math.sin(t * 3);
      core.scale.setScalar(sc);
      coreMat.emissiveIntensity = 2.5 + 1.8 * Math.sin(t * 3);

      renderer.render(scene, camera);
    }
    animate();
  }

  /* ── Entry point ─────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
