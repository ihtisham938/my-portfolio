import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/* The hero object. Five layers, one per stage of the call-audio pipeline, with
   data moving up through them. Every few seconds one layer "fails": it turns
   orange and the flow through it slows to a crawl while the other four keep
   going. That is the whole architectural claim of that system, drawn instead
   of described.

   Pointer tilts the stack; scrolling pulls the layers apart. Reduced-motion
   users get one still frame. If WebGL is unavailable the component renders
   nothing and the page simply has no scene. */

const STAGES = ['ingest', 'transcribe', 'analyse', 'categorise', 'store'];
const N = STAGES.length;
const W = 4.4, D = 3.1, H = 0.1;
const LIME = 0xc8ff4a, CYAN = 0x4de1ff, VIOLET = 0x9b8cff, ORANGE = 0xff7a45;

function rng(seed) { // deterministic, so the circuitry is the same every load
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function Scene3D() {
  const host = useRef(null);
  const labels = useRef([]);

  useEffect(() => {
    const el = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      el.style.display = 'none';
      return;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.className = 'x-3d-canvas';
    el.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const camBase = new THREE.Vector3(6.2, 4.5, 7.2);
    const look = new THREE.Vector3(0, 0.15, 0);

    const stack = new THREE.Group();
    scene.add(stack);

    const disposables = [];
    const track = (o) => { disposables.push(o); return o; };

    // ── layers ────────────────────────────────────────────────────────
    const plateGeo = track(new THREE.BoxGeometry(W, H, D));
    const edgeGeo = track(new THREE.EdgesGeometry(plateGeo));
    const plates = [];

    for (let i = 0; i < N; i++) {
      const g = new THREE.Group();

      const body = new THREE.Mesh(plateGeo, track(new THREE.MeshBasicMaterial({
        color: 0x12121c, transparent: true, opacity: 0.62, depthWrite: false,
      })));
      const edgeMat = track(new THREE.LineBasicMaterial({ color: LIME, transparent: true, opacity: 0.95 }));
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      g.add(body, edges);

      // fine grid across the top face
      const gp = [];
      for (let x = 1; x < 8; x++) { const px = -W / 2 + (W * x) / 8; gp.push(px, H / 2 + 0.002, -D / 2, px, H / 2 + 0.002, D / 2); }
      for (let z = 1; z < 6; z++) { const pz = -D / 2 + (D * z) / 6; gp.push(-W / 2, H / 2 + 0.002, pz, W / 2, H / 2 + 0.002, pz); }
      const gridGeo = track(new THREE.BufferGeometry());
      gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
      g.add(new THREE.LineSegments(gridGeo, track(new THREE.LineBasicMaterial({ color: 0x9aa0ff, transparent: true, opacity: 0.1 }))));

      // circuitry: small raised blocks, different on every layer
      const r = rng(7 + i * 31);
      const blockMat = track(new THREE.MeshBasicMaterial({ color: i % 2 ? VIOLET : LIME, transparent: true, opacity: 0.2, depthWrite: false }));
      const blockEdge = track(new THREE.LineBasicMaterial({ color: i % 2 ? VIOLET : LIME, transparent: true, opacity: 0.55 }));
      for (let b = 0; b < 8; b++) {
        const bw = 0.3 + r() * 0.7, bh = 0.05 + r() * 0.16, bd = 0.28 + r() * 0.5;
        const bg = track(new THREE.BoxGeometry(bw, bh, bd));
        const m = new THREE.Mesh(bg, blockMat);
        m.position.set((r() - 0.5) * (W - 1.2), H / 2 + bh / 2, (r() - 0.5) * (D - 1));
        const e = new THREE.LineSegments(track(new THREE.EdgesGeometry(bg)), blockEdge);
        e.position.copy(m.position);
        g.add(m, e);
      }

      stack.add(g);
      plates.push({ g, edgeMat, blockEdge });
    }

    // corner posts — stretched to the stack height every frame
    const postGeo = track(new THREE.BufferGeometry());
    postGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 1, 0], 3));
    const postMat = track(new THREE.LineBasicMaterial({ color: 0x8a8aa3, transparent: true, opacity: 0.28 }));
    const posts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => {
      const l = new THREE.Line(postGeo, postMat);
      l.position.x = (sx * W) / 2; l.position.z = (sz * D) / 2;
      stack.add(l);
      return l;
    });

    // ── data ──────────────────────────────────────────────────────────
    const COUNT = 360;
    const px = new Float32Array(COUNT), pz = new Float32Array(COUNT), pt = new Float32Array(COUNT), ps = new Float32Array(COUNT);
    const pr = rng(99);
    const pos = new Float32Array(COUNT * 3), col = new Float32Array(COUNT * 3);
    const cA = new THREE.Color(LIME), cB = new THREE.Color(CYAN);
    for (let i = 0; i < COUNT; i++) {
      px[i] = (pr() - 0.5) * (W - 0.5); pz[i] = (pr() - 0.5) * (D - 0.5);
      pt[i] = pr(); ps[i] = 0.07 + pr() * 0.11;
      const c = pr() < 0.7 ? cA : cB;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const pGeo = track(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const points = new THREE.Points(pGeo, track(new THREE.PointsMaterial({
      size: 0.1, vertexColors: true, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    })));
    stack.add(points);

    // ── state ─────────────────────────────────────────────────────────
    const S = { spacing: 0.7, rotY: -0.55, rotX: 0, failIdx: -1, failUntil: 0, nextFail: 2.2, mx: 0, my: 0, scroll: 0 };
    const tmp = new THREE.Vector3();
    let visible = true, raf = 0, last = performance.now() / 1000, t0 = last;
    const limeC = new THREE.Color(LIME), orangeC = new THREE.Color(ORANGE);

    function resize() {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const k = camera.aspect < 0.95 ? 1.5 : camera.aspect < 1.2 ? 1.18 : 1;
      camera.position.copy(camBase).multiplyScalar(k);
      camera.lookAt(look);
      camera.updateProjectionMatrix();
    }

    function frame(now, still) {
      const dt = still ? 0 : Math.min(0.05, now - last); last = now;
      const t = now - t0;

      // scroll pulls the layers apart
      const rect = el.getBoundingClientRect();
      S.scroll = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height * 0.9)));
      const targetSp = 0.7 + S.scroll * 0.85;
      S.spacing += (targetSp - S.spacing) * (still ? 1 : 0.08);
      S.rotY += ((-0.55 + S.mx * 0.4 + S.scroll * 0.7 + (still ? 0 : Math.sin(t * 0.25) * 0.07)) - S.rotY) * (still ? 1 : 0.06);
      S.rotX += ((S.my * 0.1) - S.rotX) * (still ? 1 : 0.06);
      stack.rotation.y = S.rotY; stack.rotation.x = S.rotX;

      const mid = (N - 1) / 2;
      plates.forEach((p, i) => { p.g.position.y = (i - mid) * S.spacing; });
      const span = (N - 1) * S.spacing;
      posts.forEach((l) => { l.position.y = -span / 2; l.scale.y = span; });

      // one layer fails now and then
      if (!still && t > S.nextFail && S.failIdx < 0) {
        S.failIdx = 1 + Math.floor(Math.random() * (N - 2));
        S.failUntil = t + 2.6;
      }
      if (S.failIdx >= 0 && t > S.failUntil) { S.failIdx = -1; S.nextFail = t + 4.2 + Math.random() * 2.5; }

      plates.forEach((p, i) => {
        const bad = i === S.failIdx;
        const k = bad ? 0.5 + 0.5 * Math.sin(t * 14) : 0;
        p.edgeMat.color.copy(bad ? orangeC : limeC);
        p.edgeMat.opacity = bad ? 0.6 + 0.4 * k : 0.95;
      });

      // data
      const base = -span / 2 - 0.9, total = span + 1.8;
      for (let i = 0; i < COUNT; i++) {
        let y = base + pt[i] * total;
        let mul = 1;
        if (S.failIdx >= 0) {
          const fy = (S.failIdx - mid) * S.spacing;
          const d = fy - y;
          if (d > -0.15 && d < 0.55) mul = 0.1;
        }
        if (!still) pt[i] += (ps[i] * mul * dt) / total * 3.2;
        if (pt[i] > 1) { pt[i] -= 1; px[i] = (Math.random() - 0.5) * (W - 0.5); pz[i] = (Math.random() - 0.5) * (D - 0.5); }
        y = base + pt[i] * total;
        pos[i * 3] = px[i]; pos[i * 3 + 1] = y; pos[i * 3 + 2] = pz[i];
      }
      pGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);

      // stage labels follow their layers
      const w = el.clientWidth, h = el.clientHeight;
      stack.updateMatrixWorld();
      plates.forEach((p, i) => {
        const lab = labels.current[i];
        if (!lab) return;
        tmp.set(-W / 2, 0, D / 2); p.g.localToWorld(tmp); tmp.project(camera);
        lab.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * w}px, ${(-tmp.y * 0.5 + 0.5) * h}px) translate(-100%, -50%)`;
        lab.dataset.state = i === S.failIdx ? 'fail' : 'ok';
        lab.lastElementChild.textContent = i === S.failIdx ? 'retrying' : 'ok';
      });
    }

    function loop() {
      raf = requestAnimationFrame(loop);
      if (visible && !document.hidden) frame(performance.now() / 1000, false);
    }

    const onMove = (e) => {
      S.mx = (e.clientX / window.innerWidth - 0.5) * 2;
      S.my = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    resize();
    const ro = new ResizeObserver(() => { resize(); if (reduce) frame(performance.now() / 1000, true); });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);

    if (reduce) frame(performance.now() / 1000, true);
    else { window.addEventListener('pointermove', onMove, { passive: true }); raf = requestAnimationFrame(loop); }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', onMove);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={host}
      className="x-3d"
      role="img"
      aria-label="Illustration: five stacked processing stages with data flowing up through them. Every few seconds one stage fails and the other four keep running."
    >
      {STAGES.map((s, i) => (
        <span key={s} className="x-3d-lab" ref={(n) => { labels.current[i] = n; }} data-state="ok" aria-hidden="true">
          <b>{String(i + 1).padStart(2, '0')}</b>{s}<em>ok</em>
        </span>
      ))}
    </div>
  );
}
