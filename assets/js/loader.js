/**
 * SHYAM KISHOR SAH — Intro Loader
 * Desktop : Full Three.js 3-D animated scene.
 * Mobile  : 100% pure-CSS animated splash — NO WebGL, NO Three.js.
 *
 * CRITICAL: On mobile the canvas is killed with inline style immediately
 * so it never shows, regardless of CSS cascade order.
 */
(function () {
  'use strict';

  const $  = id  => document.getElementById(id);
  const qs = sel => document.querySelector(sel);

  /* ── Device detection (must be first) ───────────────────── */
  const isMobile = window.innerWidth < 768;

  /* ── IMMEDIATELY kill canvas + activate splash on mobile ───
     This runs synchronously before any CSS or Three.js touches
     the DOM, so the canvas can never flash.                   */
  if (isMobile) {
    const cv = $('loader-canvas');
    if (cv) {
      cv.style.cssText = 'display:none!important;visibility:hidden!important;opacity:0!important;';
    }
    const ldrM = document.querySelector('.ldr-m');
    if (ldrM) {
      ldrM.style.cssText = 'display:block!important;position:absolute;inset:0;z-index:0;overflow:hidden;';
    }
  }

  function hasWebGL() {
    try {
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
    } catch (_) { return false; }
  }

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

  /* ── Hide loader ─────────────────────────────────────────── */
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

  /* ── Boot ────────────────────────────────────────────────── */
  function boot() {
    if (!$('page-loader')) return;

    const spd = isMobile ? 0.7 : 1;
    setTarget(15);
    setTimeout(() => setTarget(45),  Math.round(350  * spd));
    setTimeout(() => setTarget(72),  Math.round(900  * spd));
    setTimeout(() => setTarget(90),  Math.round(1600 * spd));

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
    }, isMobile ? 700 : 480);

    /* Hide after page load + a short pause */
    window.addEventListener('load', () => setTimeout(hide, isMobile ? 1200 : 2000));
    /* Hard cap */
    setTimeout(hide, isMobile ? 4000 : 5500);

    revealLetters();
    runBar();

    if (isMobile) {
      initMobileSplash();
    } else {
      if (hasWebGL()) tryBuildScene();
      else            cssOnlyFallback();
    }
  }

  /* ── Progress bar ────────────────────────────────────────── */
  function runBar() {
    const bar  = qs('.loader__progress');
    const pct  = qs('.loader__percent');
    const lerp = isMobile ? 0.05 : 0.06;
    function tick() {
      progress += (target - progress) * lerp;
      if (bar) bar.style.width = progress.toFixed(1) + '%';
      if (pct) pct.textContent = Math.floor(progress) + '%';
      barRaf = requestAnimationFrame(tick);
    }
    tick();
  }

  /* ── Letter stagger ──────────────────────────────────────── */
  function revealLetters() {
    const baseGap = isMobile ? 180 : 150;
    const charGap = isMobile ?  55 :  45;
    document.querySelectorAll(
      '.loader__name-first,.loader__name-middle,.loader__name-last'
    ).forEach((el, pi) => {
      const txt = el.textContent.trim();
      el.innerHTML = '';
      [...txt].forEach((ch, ci) => {
        const s = document.createElement('span');
        s.className        = 'loader__letter';
        s.textContent      = ch;
        s.style.animationDelay = (pi * baseGap + ci * charGap) + 'ms';
        el.appendChild(s);
      });
    });
  }

  /* ── Desktop CSS-only fallback ───────────────────────────── */
  function cssOnlyFallback() {
    const cv = $('loader-canvas');
    if (cv) cv.style.display = 'none';
    const el = $('page-loader');
    if (el) el.classList.add('loader--css-only');
  }

  /* ── Mobile splash: extra JS polish on top of CSS ────────── */
  function initMobileSplash() {
    /* Ensure canvas is dead (belt-and-suspenders) */
    const cv = $('loader-canvas');
    if (cv) cv.style.cssText = 'display:none!important;';

    /* Show the mobile layer (also done synchronously above, repeat for safety) */
    const ldrM = document.querySelector('.ldr-m');
    if (ldrM) ldrM.style.display = 'block';

    /* Stagger streams */
    document.querySelectorAll('.ldr-m__stream').forEach((el, i) => {
      el.style.animationDelay = (0.2 + i * 0.25) + 's';
    });

    /* Avatar gentle float via RAF (starts after entrance anim) */
    const avatar = qs('.ldr-m__avatar');
    if (avatar) {
      let t = 0;
      let rafId;
      const floatAvatar = () => {
        t += 0.016;
        const y = Math.sin(t * 0.9) * 7;
        avatar.style.transform = `translate(-50%, calc(-55% + ${y}px))`;
        rafId = requestAnimationFrame(floatAvatar);
      };
      /* Start after entrance anim (0.2s delay + 0.9s duration) */
      setTimeout(() => {
        rafId = requestAnimationFrame(floatAvatar);
        /* Clean up when loader hides */
        window.addEventListener('load', () => setTimeout(() => cancelAnimationFrame(rafId), 1500), { once: true });
      }, 1200);
    }

    /* Particle random twinkle */
    const pts = document.querySelectorAll('.ldr-m__pt');
    if (pts.length) {
      const twinkle = setInterval(() => {
        const pt = pts[Math.floor(Math.random() * pts.length)];
        pt.style.transform = 'scale(2.5)';
        pt.style.opacity   = '1';
        setTimeout(() => { pt.style.transform = ''; pt.style.opacity = ''; }, 350);
      }, 400);
      window.addEventListener('load', () => setTimeout(() => clearInterval(twinkle), 1500), { once: true });
    }

    /* Scan-line element: pulse opacity */
    const scan = qs('.ldr-m__scan');
    if (scan) {
      let scanT = 0;
      const scanPulse = () => {
        scanT += 0.03;
        scan.style.opacity = (0.3 + Math.sin(scanT) * 0.2).toString();
        requestAnimationFrame(scanPulse);
      };
      requestAnimationFrame(scanPulse);
    }
  }

  /* ── Desktop: guarantee Three.js ────────────────────────── */
  function tryBuildScene() {
    if (typeof THREE !== 'undefined') { buildScene(); return; }
    let attempts = 0;
    const poll = setInterval(() => {
      if (typeof THREE !== 'undefined') { clearInterval(poll); buildScene(); return; }
      if (++attempts > 40) {
        clearInterval(poll);
        const s   = document.createElement('script');
        s.src     = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
        s.onload  = buildScene;
        s.onerror = cssOnlyFallback;
        document.head.appendChild(s);
      }
    }, 50);
  }

  /* ═══════════════════════════════════════════════════════════
     THREE.JS SCENE — Desktop only
     ═══════════════════════════════════════════════════════════ */
  function buildScene() {
    if (typeof THREE === 'undefined') return;
    const canvas = $('loader-canvas');
    if (!canvas) return;

    const getSize = () => ({
      w: canvas.clientWidth  || window.innerWidth,
      h: canvas.clientHeight || window.innerHeight,
    });
    let { w: W, h: H } = getSize();

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha           : false,
      antialias       : true,
      powerPreference : 'high-performance',
      precision       : 'highp',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x05070f, 1);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05070f);
    scene.fog = new THREE.FogExp2(0x05070f, 0.028);

    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 500);
    camera.position.set(0, 0, 24);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0x0a1628, 3.5));
    const pl1 = new THREE.PointLight(0x6366f1, 20, 90); pl1.position.set( 6,  8,  8); scene.add(pl1);
    const pl2 = new THREE.PointLight(0x06b6d4, 16, 90); pl2.position.set(-6, -4,  6); scene.add(pl2);
    const pl3 = new THREE.PointLight(0xc084fc, 12, 70); pl3.position.set( 0, 10, -6); scene.add(pl3);
    const pl4 = new THREE.PointLight(0xf0abfc, 10, 60); pl4.position.set(-8,  0,  2); scene.add(pl4);

    /* DNA Helix */
    const helix = new THREE.Group(); scene.add(helix);
    const mA = new THREE.MeshStandardMaterial({ color:0x818cf8, emissive:0x4338ca, emissiveIntensity:1.0, roughness:0.08, metalness:0.95 });
    const mB = new THREE.MeshStandardMaterial({ color:0x22d3ee, emissive:0x0891b2, emissiveIntensity:1.0, roughness:0.08, metalness:0.95 });
    const mX = new THREE.MeshStandardMaterial({ color:0xc084fc, emissive:0x9333ea, emissiveIntensity:0.7, roughness:0.15, metalness:0.85, transparent:true, opacity:0.92 });
    const sg = new THREE.SphereGeometry(0.26, 18, 18);
    const cg = new THREE.CylinderGeometry(0.045, 0.045, 1, 8);
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 5, y = (i - 21) * 0.42;
      const x1 = Math.cos(a)*1.9, z1 = Math.sin(a)*1.9;
      const x2 = Math.cos(a+Math.PI)*1.9, z2 = Math.sin(a+Math.PI)*1.9;
      const s1 = new THREE.Mesh(sg, mA); s1.position.set(x1,y,z1); helix.add(s1);
      const s2 = new THREE.Mesh(sg, mB); s2.position.set(x2,y,z2); helix.add(s2);
      if (i%3===0) {
        const bar = new THREE.Mesh(cg, mX);
        bar.position.set((x1+x2)/2,y,(z1+z2)/2);
        bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3(x2-x1,0,z2-z1).normalize());
        bar.scale.set(1, Math.hypot(x2-x1,z2-z1), 1);
        helix.add(bar);
      }
    }

    /* Torus rings */
    const mkTorus = (r,tube,col,em,op,rx,ry,rz) => {
      const m = new THREE.MeshStandardMaterial({color:col,emissive:em,emissiveIntensity:1.6,roughness:0.04,metalness:1,transparent:true,opacity:op});
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(r,tube,22,160),m);
      mesh.rotation.set(rx,ry,rz); scene.add(mesh); return mesh;
    };
    const t1 = mkTorus(5.5,0.055,0x6366f1,0x4338ca,0.85, Math.PI*0.08,0,0);
    const t2 = mkTorus(6.8,0.040,0x06b6d4,0x0891b2,0.65, Math.PI*0.5,Math.PI*0.15,Math.PI*0.1);
    const t3 = mkTorus(7.9,0.030,0xc084fc,0x9333ea,0.50,-Math.PI*0.3,Math.PI*0.4,Math.PI*0.2);
    const t4 = mkTorus(9.5,0.020,0x22d3ee,0x0891b2,0.25, Math.PI*0.15,Math.PI*0.3,0);

    /* Neural nodes */
    const nodeGrp = new THREE.Group(); scene.add(nodeGrp);
    const nodes = [];
    const nMat  = new THREE.MeshStandardMaterial({color:0xc084fc,emissive:0x7c3aed,emissiveIntensity:1.4,roughness:0.04,metalness:1});
    const nGeo  = new THREE.SphereGeometry(0.14,12,12);
    for (let i=0;i<24;i++) {
      const a=(i/24)*Math.PI*2, r=4.0+Math.sin(i*1.3)*0.9;
      const nd=new THREE.Mesh(nGeo,nMat.clone());
      nd.position.set(Math.cos(a)*r,Math.sin(i*0.65)*2.5,Math.sin(a)*r);
      nd.userData.by=nd.position.y; nd.userData.ph=i*0.42;
      nodeGrp.add(nd); nodes.push(nd);
    }
    const eMat=new THREE.LineBasicMaterial({color:0x818cf8,transparent:true,opacity:0.20});
    nodes.forEach((nd,i)=>{[1,5,9].forEach(d=>{const j=(i+d)%24;const g=new THREE.BufferGeometry().setFromPoints([nd.position,nodes[j].position]);nodeGrp.add(new THREE.Line(g,eMat));});});

    /* Stars */
    const PC=1500,pp=new Float32Array(PC*3),pc=new Float32Array(PC*3);
    const pal=[[0.51,0.51,0.97],[0.13,0.83,0.93],[0.75,0.52,0.99],[1,1,1],[0.94,0.67,0.98]];
    for (let i=0;i<PC;i++) {
      const r=12+Math.random()*20,th=Math.random()*Math.PI*2,ph=Math.acos(2*Math.random()-1);
      pp[i*3]=r*Math.sin(ph)*Math.cos(th); pp[i*3+1]=r*Math.sin(ph)*Math.sin(th); pp[i*3+2]=r*Math.cos(ph);
      const cl=pal[Math.floor(Math.random()*pal.length)];
      pc[i*3]=cl[0];pc[i*3+1]=cl[1];pc[i*3+2]=cl[2];
    }
    const ptGeo=new THREE.BufferGeometry();
    ptGeo.setAttribute('position',new THREE.BufferAttribute(pp,3));
    ptGeo.setAttribute('color',new THREE.BufferAttribute(pc,3));
    const ptMat=new THREE.PointsMaterial({size:0.11,vertexColors:true,transparent:true,opacity:0.9,sizeAttenuation:true});
    const pts=new THREE.Points(ptGeo,ptMat); scene.add(pts);

    /* Core */
    const coreMat=new THREE.MeshStandardMaterial({color:0x818cf8,emissive:0x6366f1,emissiveIntensity:4,roughness:0,metalness:1,transparent:true,opacity:0.95});
    const core=new THREE.Mesh(new THREE.SphereGeometry(0.75,40,40),coreMat); scene.add(core);

    /* Knot */
    const knotMat=new THREE.MeshStandardMaterial({color:0x06b6d4,emissive:0x0891b2,emissiveIntensity:0.9,roughness:0.08,metalness:0.92,transparent:true,opacity:0.60});
    const knot=new THREE.Mesh(new THREE.TorusKnotGeometry(2.6,0.17,140,18,2,3),knotMat); scene.add(knot);

    /* Icosahedra */
    const ico =new THREE.Mesh(new THREE.IcosahedronGeometry(8,1),new THREE.MeshBasicMaterial({color:0x6366f1,wireframe:true,transparent:true,opacity:0.08})); scene.add(ico);
    const ico2=new THREE.Mesh(new THREE.IcosahedronGeometry(5,1),new THREE.MeshBasicMaterial({color:0x22d3ee,wireframe:true,transparent:true,opacity:0.06})); scene.add(ico2);

    window.addEventListener('resize',()=>{
      const{w,h}=getSize(); W=w; H=h;
      camera.aspect=W/H; camera.updateProjectionMatrix(); renderer.setSize(W,H,false);
    },{passive:true});

    let last=performance.now(),time=0,entranceT=0;
    function animate(now) {
      window.__ldrRaf=requestAnimationFrame(animate);
      const dt=Math.min((now-last)/1000,0.05); last=now; time+=dt;
      entranceT=Math.min(entranceT+dt*0.85,1);
      const e=1-Math.pow(1-entranceT,3);
      helix.scale.setScalar(e); knot.scale.setScalar(e); ico.scale.setScalar(e); ico2.scale.setScalar(e);
      helix.rotation.y=time*1.3; helix.rotation.x=Math.sin(time*0.35)*0.14;
      t1.rotation.z=time*0.85; t1.rotation.x+=0.007;
      t2.rotation.y=time*0.65; t2.rotation.x=time*0.45;
      t3.rotation.z=time*0.55; t3.rotation.y=time*0.38;
      t4.rotation.x=time*0.22; t4.rotation.z=time*0.18;
      knot.rotation.x=time*0.75; knot.rotation.z=time*0.48;
      nodes.forEach(nd=>{nd.position.y=nd.userData.by+Math.sin(time*1.8+nd.userData.ph)*0.55;});
      nodeGrp.rotation.y=time*0.22;
      ico.rotation.y=time*0.08; ico.rotation.x=time*0.05;
      ico2.rotation.y=-time*0.11; ico2.rotation.z=time*0.07;
      pts.rotation.y=time*0.10; pts.rotation.x=time*0.05;
      ptMat.opacity=0.72+0.28*Math.sin(time*1.8);
      pl1.intensity=16+10*Math.sin(time*2.4);
      pl2.intensity=13+8*Math.sin(time*1.9+1.2);
      pl3.intensity=9+5*Math.sin(time*1.5+2.4);
      pl4.intensity=7+4*Math.sin(time*2.1+0.8);
      core.scale.setScalar(1+0.25*Math.sin(time*2.8));
      coreMat.emissiveIntensity=3.0+2.2*Math.sin(time*2.8);
      camera.position.x=Math.sin(time*0.18)*1.2;
      camera.position.y=Math.sin(time*0.12)*0.8;
      camera.lookAt(0,0,0);
      renderer.render(scene,camera);
    }
    animate(performance.now());
  }

  /* ── Entry ───────────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
