import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* The hero object. Five glass plates, one per stage of the call-audio pipeline,
   with a single stream of light rising through them. Every few seconds one
   stage fails: its rim turns orange, the light queues up underneath it, and the
   stages above keep flowing. When it recovers the queue drains. That is the
   whole architectural claim of that system, drawn instead of described.

   Pointer tilts the stack; scrolling pulls the plates apart. Reduced-motion
   users get one still frame. If WebGL is unavailable the component renders
   nothing and the page simply has no scene. */

const STAGES = ['ingest', 'transcribe', 'analyse', 'categorise', 'store'];
const N = STAGES.length;
const W = 3.8, D = 2.5, H = 0.16, SP0 = 0.8;
const COUNT = 14, GAP = 0.17, SPEED = 0.6;
const LIME = 0xc8ff4a, ORANGE = 0xff7a45;

function radial(stops) { // soft round sprite, drawn once
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(([at, col]) => r.addColorStop(at, col));
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function rimPoints(w, d, r) { // rounded-rectangle outline on the XZ plane
  const s = new THREE.Shape();
  const x = -w / 2, z = -d / 2;
  s.moveTo(x + r, z); s.lineTo(x + w - r, z); s.quadraticCurveTo(x + w, z, x + w, z + r);
  s.lineTo(x + w, z + d - r); s.quadraticCurveTo(x + w, z + d, x + w - r, z + d);
  s.lineTo(x + r, z + d); s.quadraticCurveTo(x, z + d, x, z + d - r);
  s.lineTo(x, z + r); s.quadraticCurveTo(x, z, x + r, z);
  return s.getPoints(8).map((p) => new THREE.Vector3(p.x, 0, p.y));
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.className = 'x-3d-canvas';
    el.prepend(renderer.domElement);

    const disposables = [];
    const track = (o) => { disposables.push(o); return o; };

    const scene = new THREE.Scene();
    const pmrem = track(new THREE.PMREMGenerator(renderer));
    const room = new RoomEnvironment();
    scene.environment = track(pmrem.fromScene(room, 0.04).texture);
    room.dispose?.();
    scene.environmentIntensity = 0.7;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const camBase = new THREE.Vector3(6.2, 3.9, 7.6);
    const look = new THREE.Vector3(0, -0.15, 0);

    const key = new THREE.DirectionalLight(0xffffff, 0.9);
    key.position.set(-3, 6, 4);
    const rim = new THREE.DirectionalLight(0xc8d6ff, 1.2);
    rim.position.set(4, 2, -5);
    scene.add(key, rim);

    const stack = new THREE.Group();
    scene.add(stack);

    // ── glass plates ──────────────────────────────────────────────────
    const glassGeo = track(new RoundedBoxGeometry(W, H, D, 4, 0.06));
    // alpha glass, not transmission: three clears the transmission buffer to
    // half-white on a transparent canvas, which turns the plates to paper
    const glass = track(new THREE.MeshPhysicalMaterial({
      color: 0xdfe6ff, transparent: true, opacity: 0.16, roughness: 0.08, metalness: 0.1,
      clearcoat: 1, clearcoatRoughness: 0.06, depthWrite: false,
    }));
    const rimGeo = track(new THREE.BufferGeometry().setFromPoints(rimPoints(W - 0.02, D - 0.02, 0.06)));
    const etchGeo = track(new THREE.BufferGeometry().setFromPoints(rimPoints(W - 0.4, D - 0.4, 0.04)));
    const etchMat = track(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.07 }));
    const plates = [];

    for (let i = 0; i < N; i++) {
      const g = new THREE.Group();
      const rimMat = track(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 }));
      const top = new THREE.LineLoop(rimGeo, rimMat);
      top.position.y = H / 2 + 0.002;
      const etch = new THREE.LineLoop(etchGeo, etchMat);
      etch.position.y = H / 2 + 0.002;
      g.add(new THREE.Mesh(glassGeo, glass), top, etch);
      stack.add(g);
      plates.push({ g, rimMat });
    }

    // the channel the light travels up
    const beam = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.008, 0.008, 1, 8)),
      track(new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })),
    );
    stack.add(beam);

    // contact shadow, and the light pool where the beam meets the floor
    const flat = (tex, w, d, opts) => {
      const m = new THREE.Mesh(track(new THREE.PlaneGeometry(w, d)),
        track(new THREE.MeshBasicMaterial({ map: track(tex), transparent: true, depthWrite: false, ...opts })));
      m.rotation.x = -Math.PI / 2;
      stack.add(m);
      return m;
    };
    const shadow = flat(radial([[0, 'rgba(0,0,0,.7)'], [0.6, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]), W * 1.7, D * 1.9, {});
    const pool = flat(radial([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,.25)'], [1, 'rgba(255,255,255,0)']]), 1.8, 1.8,
      { color: LIME, opacity: 0.35, blending: THREE.AdditiveBlending });

    // ── pulses: a bright core plus a soft halo each ──────────────────
    const cores = new THREE.InstancedMesh(
      track(new THREE.SphereGeometry(0.05, 16, 12)),
      track(new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })),
      COUNT,
    );
    cores.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    stack.add(cores);

    const hPos = new Float32Array(COUNT * 3), hCol = new Float32Array(COUNT * 3);
    const haloGeo = track(new THREE.BufferGeometry());
    haloGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3));
    haloGeo.setAttribute('color', new THREE.BufferAttribute(hCol, 3));
    const halos = new THREE.Points(haloGeo, track(new THREE.PointsMaterial({
      size: 0.75, map: track(radial([[0, 'rgba(255,255,255,1)'], [0.22, 'rgba(255,255,255,.3)'], [1, 'rgba(255,255,255,0)']])),
      vertexColors: true, transparent: true, depthWrite: false, depthTest: false,
      blending: THREE.AdditiveBlending, toneMapped: false,
    })));
    halos.frustumCulled = false;
    stack.add(halos);

    const white = new THREE.Color(0xffffff);
    const cLime = new THREE.Color(LIME), cOrange = new THREE.Color(ORANGE);
    const coreLime = cLime.clone().lerp(white, 0.45), coreOrange = cOrange.clone().lerp(white, 0.15);
    const tmpC = new THREE.Color(), dummy = new THREE.Object3D();
    const py = new Float32Array(COUNT), order = Array.from({ length: COUNT }, (_, i) => i);

    // ── state ─────────────────────────────────────────────────────────
    const S = { spacing: SP0, rotY: 0.3, rotX: 0, failIdx: -1, failUntil: 0, nextFail: 2.4, mx: 0, my: 0, scroll: 0 };
    const mid = (N - 1) / 2;
    {
      const span = (N - 1) * SP0, bottom = -span / 2 - 0.9, run = span + 1.8;
      order.forEach((i) => { py[i] = bottom + (i / COUNT) * run; });
    }
    const tmp = new THREE.Vector3();
    let visible = true, raf = 0, last = performance.now() / 1000, t = 0;

    function resize() {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const wide = window.innerWidth > 980;
      const k = (camera.aspect < 0.95 ? 1.32 : camera.aspect < 1.2 ? 1.12 : 1) * (wide ? 1 : 1.22);
      camera.position.copy(camBase).multiplyScalar(k);
      camera.lookAt(look);
      // draw the stack right of centre so the stage labels on its left have room
      camera.setViewOffset(w, h, -w * (wide ? 0.09 : 0.11), 0, w, h);
      camera.updateProjectionMatrix();
    }

    function frame(now, still) {
      const dt = still ? 0 : Math.min(0.05, now - last); last = now;
      t += dt; // simulated time, so a slow or throttled device still sees a whole failure

      // scroll pulls the plates apart
      const rect = el.getBoundingClientRect();
      S.scroll = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height * 0.9)));
      S.spacing += (SP0 + S.scroll * 0.7 - S.spacing) * (still ? 1 : 0.08);
      S.rotY += ((0.3 + S.mx * 0.3 + S.scroll * 0.5 + (still ? 0 : Math.sin(t * 0.2) * 0.07)) - S.rotY) * (still ? 1 : 0.04);
      S.rotX += ((S.my * 0.07) - S.rotX) * (still ? 1 : 0.04);
      stack.rotation.y = S.rotY; stack.rotation.x = S.rotX;

      plates.forEach((p, i) => { p.g.position.y = (i - mid) * S.spacing; });
      const span = (N - 1) * S.spacing;
      const bottom = -span / 2 - 0.9, top = span / 2 + 0.9, run = top - bottom, nominal = run / COUNT;
      beam.scale.y = run; beam.position.y = (top + bottom) / 2;
      shadow.position.y = bottom + 0.2;
      pool.position.y = bottom + 0.21;

      // one stage fails now and then
      if (!still && t > S.nextFail && S.failIdx < 0) {
        S.failIdx = 1 + Math.floor(Math.random() * (N - 2));
        S.failUntil = t + 3.4;
      }
      if (S.failIdx >= 0 && t > S.failUntil) { S.failIdx = -1; S.nextFail = t + 3.8 + Math.random() * 2.5; }

      plates.forEach((p, i) => {
        const bad = i === S.failIdx;
        p.rimMat.color.copy(bad ? cOrange : white);
        p.rimMat.opacity = bad ? 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 8)) : 0.22;
      });

      // each pulse follows the one ahead, so a queue forms under a failed
      // stage and spreads back out on its own once it recovers
      const barrier = S.failIdx >= 0 ? (S.failIdx - mid) * S.spacing - H / 2 - 0.09 : Infinity;
      order.sort((a, b) => py[b] - py[a]);
      let ceiling = Infinity, qEdge = barrier;
      order.forEach((i, j) => {
        const ahead = j ? py[order[j - 1]] - py[i] : py[order[COUNT - 1]] + run - py[i];
        let y = py[i] + SPEED * Math.min(1.6, Math.max(0.3, ahead / nominal)) * dt;
        if (py[i] < barrier) y = Math.min(y, barrier);
        y = Math.min(y, ceiling - GAP);
        let waiting = false;
        if (y < barrier && qEdge - y < GAP * 1.35) { waiting = true; qEdge = y; }
        if (y > top) y -= run; else ceiling = y;
        py[i] = y;

        const s = Math.min(1, Math.max(0, Math.min(y - bottom, top - y) / 0.5));
        dummy.position.set(0, y, 0);
        dummy.scale.setScalar(s || 1e-4);
        dummy.updateMatrix();
        cores.setMatrixAt(i, dummy.matrix);
        cores.setColorAt(i, waiting ? coreOrange : coreLime);
        hPos[i * 3 + 1] = y;
        tmpC.copy(waiting ? cOrange : cLime).multiplyScalar(s * (waiting ? 1.5 : 1));
        hCol[i * 3] = tmpC.r; hCol[i * 3 + 1] = tmpC.g; hCol[i * 3 + 2] = tmpC.b;
      });
      cores.instanceMatrix.needsUpdate = true;
      cores.instanceColor.needsUpdate = true;
      haloGeo.attributes.position.needsUpdate = true;
      haloGeo.attributes.color.needsUpdate = true;

      renderer.render(scene, camera);

      // stage labels follow their plates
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
      cores.dispose();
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
      aria-label="Illustration: five stacked glass stages with a stream of light rising through them. Every few seconds one stage fails, the light queues beneath it while the others keep running, and the queue drains when it recovers."
    >
      {STAGES.map((s, i) => (
        <span key={s} className="x-3d-lab" ref={(n) => { labels.current[i] = n; }} data-state="ok" aria-hidden="true">
          <b>{String(i + 1).padStart(2, '0')}</b>{s}<em>ok</em>
        </span>
      ))}
    </div>
  );
}
