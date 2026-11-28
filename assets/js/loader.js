/**
 * SHYAM KISHOR SAH — 3D Loader  (layout-fixed version)
 *
 * Layout contract
 * ───────────────
 *  #page-loader           full-screen, flex-column
 *    .loader__scene       top 58 vh  → canvas lives here (position:absolute inset:0)
 *    .loader__panel       bottom 42 vh → name + subtitle + bar + status
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const qs = sel => document.querySelector(sel);

  /* ── Status messages ─────────────────────────────────────────── */
  const STATUS_MSGS = [
    'Initializing systems',
    'Loading AI modules',
    'Spinning up Full Stack env',
    'Connecting neural nodes',
    'Calibrating particle field',
    'Rendering 3D workspace',
    'Almost there\u2026'
  ];

  let progress = 0;
  let targetProgress = 0;
  let statusIdx = 0;
  let statusTimer = null;
  let rafId = null;

  function updateProgress(val) { targetProgress = Math.min(val, 100); }

  function cycleStatus() {
    const el = qs('.loader__status-text');
    if (!el) return;
    statusIdx = (statusIdx + 1) % STATUS_MSGS.length;
    el.style.opacity = '0';
    el.style.transform = 'translateY(5px)';
    setTimeout(() => {
      el.textContent = STATUS_MSGS[statusIdx];
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 180);
  }

  /* ── Hide ────────────────────────────────────────────────────── */
  function hideLoader() {
    updateProgress(100);
    clearInterval(statusTimer);
    setTimeout(() => {
      const loader = $('page-loader');
      if (!loader || loader.classList.contains('hidden')) return;
      loader.classList.add('hidden');
      document.body.classList.remove('loading');
      if (rafId) cancelAnimationFrame(rafId);
    }, 500);
  }

  /* ── Boot ────────────────────────────────────────────────────── */
  function boot() {
    const loader = $('page-loader');
    if (!loader) return;

    updateProgress(15);
    setTimeout(() => updateProgress(45),  500);
    setTimeout(() => updateProgress(72), 1100);
    setTimeout(() => updateProgress(90), 1700);

    statusTimer = setInterval(cycleStatus, 520);

    window.addEventListener('load', () => setTimeout(hideLoader, 2000));
    setTimeout(hideLoader, 5000);

    revealName();
    animateBar();

    if (typeof THREE !== 'undefined') {
      buildScene();
    } else {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      s.onload = buildScene;
      document.head.appendChild(s);
    }
  }

  /* ── Progress bar rAF ────────────────────────────────────────── */
  function animateBar() {
    const bar = qs('.loader__progress');
    const pct = qs('.loader__percent');
    function tick() {
      progress += (targetProgress - progress) * 0.055;
      if (bar) bar.style.width = progress.toFixed(1) + '%';
      if (pct) pct.textContent = Math.floor(progress) + '%';
      rafId = requestAnimationFrame(tick);
    }
    tick();
  }

  /* ── Letter reveal ───────────────────────────────────────────── */
  function revealName() {
    document.querySelectorAll(
      '.loader__name-first, .loader__name-middle, .loader__name-last'
    ).forEach((part, pi) => {
      const text = part.textContent.trim();
      part.innerHTML = '';
      [...text].forEach((ch, ci) => {
        const s = document.createElement('span');
        s.textContent = ch;
        s.className = 'loader__letter';
        s.style.animationDelay = (pi * 160 + ci * 48) + 'ms';
        part.appendChild(s);
      });
    });
  }

  /* ══════════════════════════════════════════════════════════════
     THREE.JS  —  renders into .loader__scene  (not full screen)
     ══════════════════════════════════════════════════════════════ */
  function buildScene() {
    if (typeof THREE === 'undefined') return;

    const sceneEl = qs('.loader__scene');
    const canvas  = $('loader-canvas');
    if (!sceneEl || !canvas) return;

    /* Size canvas to its container, not the full window */
    function getSize() {
      // offsetWidth/Height work even before first paint
      const w = sceneEl.offsetWidth  || window.innerWidth;
      const h = sceneEl.offsetHeight || Math.round(window.innerHeight * 0.58);
      return { w, h };
    }
    let { w, h } = getSize();

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(w, h);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 400);
    camera.position.set(0, 0, 16);

    /* ── Lights ──────────────────────────────────────────────── */
    scene.add(new THREE.AmbientLight(0x0a1628, 2.5));
    const pl1 = new THREE.PointLight(0x6366f1, 10, 60);
    pl1.position.set(4, 4, 6);
    scene.add(pl1);
    const pl2 = new THREE.PointLight(0x06b6d4, 8, 60);
    pl2.position.set(-4, -3, 4);
    scene.add(pl2);
    const pl3 = new THREE.PointLight(0x8b5cf6, 6, 50);
    pl3.position.set(0, 7, -4);
    scene.add(pl3);

    /* ── DNA Helix (compact — fits in top zone) ──────────────── */
    const helixGroup = new THREE.Group();
    // Shift the whole helix up slightly inside the scene pane
    helixGroup.position.y = 0.5;
    scene.add(helixGroup);

    const mat1 = new THREE.MeshStandardMaterial({
      color: 0x6366f1, emissive: 0x4338ca, emissiveIntensity: 0.7,
      roughness: 0.15, metalness: 0.85
    });
    const mat2 = new THREE.MeshStandardMaterial({
      color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.7,
      roughness: 0.15, metalness: 0.85
    });
    const crossMat = new THREE.MeshStandardMaterial({
      color: 0xa78bfa, emissive: 0x7c3aed, emissiveIntensity: 0.5,
      roughness: 0.3, metalness: 0.6, transparent: true, opacity: 0.9
    });

    const sphGeo   = new THREE.SphereGeometry(0.19, 14, 14);
    const crossGeo = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);

    const STEPS = 24;
    const HR    = 1.2;   // helix radius
    const HP    = 0.42;  // pitch per step

    for (let i = 0; i < STEPS; i++) {
      const ang = (i / STEPS) * Math.PI * 4;
      const y   = (i - STEPS / 2) * HP;

      const x1 = Math.cos(ang) * HR, z1 = Math.sin(ang) * HR;
      const x2 = Math.cos(ang + Math.PI) * HR, z2 = Math.sin(ang + Math.PI) * HR;

      const s1 = new THREE.Mesh(sphGeo, mat1); s1.position.set(x1, y, z1); helixGroup.add(s1);
      const s2 = new THREE.Mesh(sphGeo, mat2); s2.position.set(x2, y, z2); helixGroup.add(s2);

      if (i % 4 === 0) {
        const bar = new THREE.Mesh(crossGeo, crossMat);
        bar.position.set((x1+x2)/2, y, (z1+z2)/2);
        const dir = new THREE.Vector3(x2-x1, 0, z2-z1).normalize();
        bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), dir);
        bar.scale.set(1, Math.hypot(x2-x1, z2-z1), 1);
        helixGroup.add(bar);
      }
    }

    /* ── Orbital rings (smaller radius, stay inside scene pane) ─ */
    const mkTorus = (r, tube, col, emCol, opac) => {
      const m = new THREE.MeshStandardMaterial({
        color: col, emissive: emCol, emissiveIntensity: 1.1,
        roughness: 0.05, metalness: 0.95,
        transparent: true, opacity: opac
      });
      return new THREE.Mesh(new THREE.TorusGeometry(r, tube, 16, 120), m);
    };
    const torus1 = mkTorus(3.4, 0.045, 0x6366f1, 0x4338ca, 0.75);
    scene.add(torus1);
    const torus2 = mkTorus(4.0, 0.030, 0x06b6d4, 0x0891b2, 0.55);
    torus2.rotation.x = Math.PI / 2.8;
    torus2.rotation.z = Math.PI / 6;
    scene.add(torus2);

    /* ── Neural ring (smaller, contained) ───────────────────── */
    const nodeGroup = new THREE.Group();
    scene.add(nodeGroup);
    const NODE_COUNT = 14;
    const nodes = [];
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6, emissive: 0x6d28d9, emissiveIntensity: 1.0,
      roughness: 0.1, metalness: 0.9
    });
    const nodeSph = new THREE.SphereGeometry(0.1, 10, 10);
    for (let i = 0; i < NODE_COUNT; i++) {
      const ang = (i / NODE_COUNT) * Math.PI * 2;
      const r   = 2.6 + Math.sin(i * 1.4) * 0.5;
      const nd  = new THREE.Mesh(nodeSph, nodeMat.clone());
      nd.position.set(Math.cos(ang)*r, Math.sin(i*0.6)*1.2, Math.sin(ang)*r);
      nd.userData.baseY  = nd.position.y;
      nd.userData.phase  = i * 0.45;
      nodeGroup.add(nd);
      nodes.push(nd);
    }
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.2 });
    for (let i = 0; i < NODE_COUNT; i++) {
      [[1],[4]].forEach(([d]) => {
        const j = (i + d) % NODE_COUNT;
        const geo = new THREE.BufferGeometry().setFromPoints([nodes[i].position, nodes[j].position]);
        nodeGroup.add(new THREE.Line(geo, edgeMat));
      });
    }

    /* ── Background particle cloud ───────────────────────────── */
    const PC = 400;
    const pp = new Float32Array(PC * 3);
    const pc = new Float32Array(PC * 3);
    const pal = [[0.39,0.40,0.95],[0.02,0.71,0.83],[0.55,0.36,0.98]];
    for (let i = 0; i < PC; i++) {
      const r = 5.5 + Math.random() * 6;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2*Math.random()-1);
      pp[i*3]   = r * Math.sin(ph) * Math.cos(th);
      pp[i*3+1] = r * Math.sin(ph) * Math.sin(th);
      pp[i*3+2] = r * Math.cos(ph);
      const cl  = pal[Math.floor(Math.random()*3)];
      pc[i*3]=cl[0]; pc[i*3+1]=cl[1]; pc[i*3+2]=cl[2];
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    pGeo.setAttribute('color',    new THREE.BufferAttribute(pc, 3));
    const pMat = new THREE.PointsMaterial({ size:0.07, vertexColors:true, transparent:true, opacity:0.8, sizeAttenuation:true });
    const pts  = new THREE.Points(pGeo, pMat);
    scene.add(pts);

    /* ── Core sphere ─────────────────────────────────────────── */
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1, emissive: 0x4338ca, emissiveIntensity: 2.2,
      roughness: 0, metalness: 1, transparent: true, opacity: 0.92
    });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), coreMat);
    scene.add(core);

    /* ── Resize handler ──────────────────────────────────────── */
    window.addEventListener('resize', () => {
      const { w: nw, h: nh } = getSize();
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });

    /* ── Animate ─────────────────────────────────────────────── */
    let t = 0;
    function animate() {
      window.__loaderAnimId = requestAnimationFrame(animate);
      t += 0.011;

      helixGroup.rotation.y  = t * 0.65;
      helixGroup.rotation.x  = Math.sin(t * 0.28) * 0.12;

      torus1.rotation.x = t * 0.38;
      torus1.rotation.z = t * 0.22;
      torus2.rotation.y = t * 0.30;
      torus2.rotation.z = t * 0.17;

      nodes.forEach(nd => {
        nd.position.y = nd.userData.baseY + Math.sin(t * 1.1 + nd.userData.phase) * 0.35;
      });
      nodeGroup.rotation.y = t * 0.13;

      pts.rotation.y = t * 0.07;
      pts.rotation.x = t * 0.035;
      pMat.opacity   = 0.55 + 0.25 * Math.sin(t * 1.4);

      pl1.intensity = 7  + 4 * Math.sin(t * 2.0);
      pl2.intensity = 6  + 3 * Math.sin(t * 1.6 + 1.0);

      const sc = 1 + 0.16 * Math.sin(t * 2.4);
      core.scale.setScalar(sc);
      coreMat.emissiveIntensity = 1.6 + 1.1 * Math.sin(t * 2.4);

      renderer.render(scene, camera);
    }
    animate();
  }

  /* ── Entry ───────────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
