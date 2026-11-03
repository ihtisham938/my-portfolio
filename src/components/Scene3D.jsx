import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* The hero object. Five machined plates, one per stage of the call-audio
   pipeline, with work packets rising through a slot cut in each. Every few
   seconds one stage fails: its status light turns orange, packets queue up
   underneath it, and the stages above keep draining. When it recovers the
   queue clears. That is the whole architectural claim of that system, drawn
   instead of described.

   Pointer tilts the stack; scrolling pulls the plates apart. Reduced-motion
   users get one still frame. If WebGL is unavailable the component renders
   nothing and the page simply has no scene. */

const STAGES = ['ingest', 'transcribe', 'analyse', 'categorise', 'store'];
const N = STAGES.length;
const W = 4.2, D = 2.5, H = 0.18, SLOT = 0.5; // SLOT: the channel work rises through
const HALF = (W - SLOT) / 2;
const LANES = [-0.75, -0.25, 0.25, 0.75];
const PER_LANE = 8, PACKET = 0.2, GAP = PACKET * 0.55 + 0.05, SPEED = 0.55, SP0 = 0.84;
const LIME = 0xc8ff4a, ORANGE = 0xff7a45;

function rng(seed) { // deterministic, so the plate details are the same every load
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.className = 'x-3d-canvas';
    el.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envTex = pmrem.fromScene(room, 0.04).texture;
    room.dispose?.();
    scene.environment = envTex;
    scene.environmentIntensity = 0.9;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const camBase = new THREE.Vector3(6.6, 3.7, 7.6);
    const look = new THREE.Vector3(0, -0.2, 0);

    // ── light: warm key from the upper left, cool rim behind ─────────
    const key = new THREE.DirectionalLight(0xfff1e0, 3);
    key.position.set(-3.5, 7, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
    key.shadow.bias = -0.0004;
    key.shadow.radius = 4;
    const rim = new THREE.DirectionalLight(0xc4d2ff, 1.6);
    rim.position.set(4, 2.5, -5);
    scene.add(key, rim, new THREE.HemisphereLight(0x9aa0b4, 0x07070b, 0.35));

    const stack = new THREE.Group();
    scene.add(stack);

    const disposables = [envTex, pmrem];
    const track = (o) => { disposables.push(o); return o; };

    // ── plates ────────────────────────────────────────────────────────
    const slabGeo = track(new RoundedBoxGeometry(HALF, H, D, 3, 0.05));
    const bridgeGeo = track(new RoundedBoxGeometry(SLOT + 0.1, H * 0.8, 0.24, 2, 0.03));
    const panelGeo = track(new RoundedBoxGeometry(HALF - 0.42, 0.03, D - 0.42, 2, 0.012));
    const unitGeo = track(new THREE.BoxGeometry(1, 1, 1));
    const ledGeo = track(new THREE.BoxGeometry(0.55, 0.028, 0.012));
    const slabMat = track(new THREE.MeshStandardMaterial({ color: 0x3a3a45, roughness: 0.3, metalness: 0.55 }));
    const moduleMat = track(new THREE.MeshStandardMaterial({ color: 0x45454f, roughness: 0.5, metalness: 0.35 }));
    const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
    const plates = [];

    for (let i = 0; i < N; i++) {
      const g = new THREE.Group();
      const panelMat = track(new THREE.MeshStandardMaterial({ color: 0x24242c, roughness: 0.85, metalness: 0.2, emissive: ORANGE, emissiveIntensity: 0 }));
      const ledMat = track(new THREE.MeshBasicMaterial({ color: LIME }));
      const r = rng(11 + i * 37);

      for (const side of [-1, 1]) {
        const x = side * (SLOT / 2 + HALF / 2);
        const slab = shadowed(new THREE.Mesh(slabGeo, slabMat));
        slab.position.x = x;
        const panel = shadowed(new THREE.Mesh(panelGeo, panelMat));
        panel.position.set(x, H / 2 + 0.012, 0);
        g.add(slab, panel);

        // a few low modules on each panel, different on every plate
        for (let b = 0; b < 3; b++) {
          const m = shadowed(new THREE.Mesh(unitGeo, moduleMat));
          const mw = 0.28 + r() * 0.5, mh = 0.04 + r() * 0.09, md = 0.24 + r() * 0.5;
          m.scale.set(mw, mh, md);
          m.position.set(x + (r() - 0.5) * (HALF - 0.6 - mw), H / 2 + 0.027 + mh / 2, (r() - 0.5) * (D - 0.7 - md));
          g.add(m);
        }
      }
      for (const z of [-1, 1]) { // bridges close the slot at the front and back
        const b = shadowed(new THREE.Mesh(bridgeGeo, slabMat));
        b.position.z = z * (D / 2 - 0.12);
        g.add(b);
      }

      const led = new THREE.Mesh(ledGeo, ledMat);
      led.position.set(-W / 2 + 0.5, 0, D / 2 + 0.008);
      g.add(led);

      stack.add(g);
      plates.push({ g, panelMat, ledMat });
    }

    // rack rods through the corners — stretched to the stack height every frame
    const rodGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 1, 10));
    const rodMat = track(new THREE.MeshStandardMaterial({ color: 0x8a8a98, roughness: 0.25, metalness: 0.9 }));
    const rods = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => {
      const rod = new THREE.Mesh(rodGeo, rodMat);
      rod.position.set(sx * (W / 2 - 0.16), 0, sz * (D / 2 - 0.16));
      stack.add(rod);
      return rod;
    });

    // soft contact shadow under the stack (a gradient, so it never shows an edge)
    const shade = document.createElement('canvas');
    shade.width = shade.height = 128;
    const sc = shade.getContext('2d');
    const grad = sc.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(0,0,0,.75)'); grad.addColorStop(0.55, 'rgba(0,0,0,.35)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    sc.fillStyle = grad; sc.fillRect(0, 0, 128, 128);
    const floor = new THREE.Mesh(
      track(new THREE.PlaneGeometry(W * 1.9, D * 2.1)),
      track(new THREE.MeshBasicMaterial({ map: track(new THREE.CanvasTexture(shade)), transparent: true, depthWrite: false })),
    );
    floor.rotation.x = -Math.PI / 2;
    stack.add(floor);

    // ── work packets ──────────────────────────────────────────────────
    const COUNT = LANES.length * PER_LANE;
    const packets = new THREE.InstancedMesh(
      track(new RoundedBoxGeometry(PACKET, PACKET * 0.55, PACKET, 2, 0.02)),
      track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.35 })),
      COUNT,
    );
    packets.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    packets.castShadow = true;
    stack.add(packets);

    const py = new Float32Array(COUNT);
    const lanes = LANES.map((_, l) => Array.from({ length: PER_LANE }, (_, k) => l * PER_LANE + k));
    const dummy = new THREE.Object3D();
    const cOk = new THREE.Color(LIME), cWait = new THREE.Color(ORANGE);

    // ── state ─────────────────────────────────────────────────────────
    const S = { spacing: SP0, rotY: 0.3, rotX: 0, failIdx: -1, failUntil: 0, nextFail: 2.4, mx: 0, my: 0, scroll: 0 };
    const mid = (N - 1) / 2;
    {
      const span = (N - 1) * S.spacing, bottom = -span / 2 - 1, run = span + 2;
      lanes.forEach((ids, l) => ids.forEach((i, k) => { py[i] = bottom + ((k + l * 0.27) / PER_LANE) * run; }));
    }
    const tmp = new THREE.Vector3();
    let visible = true, raf = 0, last = performance.now() / 1000, t0 = last;
    const limeC = new THREE.Color(LIME), orangeC = new THREE.Color(ORANGE);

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
      const t = now - t0;

      // scroll pulls the plates apart
      const rect = el.getBoundingClientRect();
      S.scroll = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height * 0.9)));
      const targetSp = SP0 + S.scroll * 0.7;
      S.spacing += (targetSp - S.spacing) * (still ? 1 : 0.08);
      S.rotY += ((0.3 + S.mx * 0.3 + S.scroll * 0.5 + (still ? 0 : Math.sin(t * 0.22) * 0.06)) - S.rotY) * (still ? 1 : 0.05);
      S.rotX += ((S.my * 0.08) - S.rotX) * (still ? 1 : 0.05);
      stack.rotation.y = S.rotY; stack.rotation.x = S.rotX;

      plates.forEach((p, i) => { p.g.position.y = (i - mid) * S.spacing; });
      const span = (N - 1) * S.spacing;
      rods.forEach((rod) => { rod.scale.y = span + 0.5; });
      floor.position.y = -span / 2 - 0.75;

      // one stage fails now and then
      if (!still && t > S.nextFail && S.failIdx < 0) {
        S.failIdx = 1 + Math.floor(Math.random() * (N - 2));
        S.failUntil = t + 3.2;
      }
      if (S.failIdx >= 0 && t > S.failUntil) { S.failIdx = -1; S.nextFail = t + 3.8 + Math.random() * 2.5; }

      plates.forEach((p, i) => {
        const bad = i === S.failIdx;
        const k = bad ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
        p.ledMat.color.copy(bad ? orangeC : limeC);
        p.ledMat.color.multiplyScalar(bad ? 0.55 + 0.45 * k : 1);
        p.panelMat.emissiveIntensity = bad ? 0.02 + 0.04 * k : 0;
      });

      // packets: each one follows the packet ahead, so a queue forms under a
      // failed stage and spreads back out on its own once it recovers
      const bottom = -span / 2 - 1, top = span / 2 + 1, run = top - bottom, nominal = run / PER_LANE;
      const barrier = S.failIdx >= 0 ? (S.failIdx - mid) * S.spacing - H / 2 - PACKET * 0.45 : Infinity;
      lanes.forEach((ids, l) => {
        ids.sort((a, b) => py[b] - py[a]);
        let ceiling = Infinity, qEdge = barrier;
        ids.forEach((i, j) => {
          const ahead = j ? py[ids[j - 1]] - py[i] : py[ids[ids.length - 1]] + run - py[i];
          const v = SPEED * Math.min(1.6, Math.max(0.3, ahead / nominal));
          let y = py[i] + v * dt;
          if (py[i] < barrier) y = Math.min(y, barrier);
          y = Math.min(y, ceiling - GAP);
          let waiting = false;
          if (y < barrier && qEdge - y < GAP * 1.35) { waiting = true; qEdge = y; }
          if (y > top) y -= run; else ceiling = y;
          py[i] = y;

          const s = Math.min(1, Math.max(0, Math.min(y - bottom, top - y) / 0.45));
          dummy.position.set(0, y, LANES[l]);
          dummy.scale.setScalar(s || 1e-4);
          dummy.updateMatrix();
          packets.setMatrixAt(i, dummy.matrix);
          packets.setColorAt(i, waiting ? cWait : cOk);
        });
      });
      packets.instanceMatrix.needsUpdate = true;
      packets.instanceColor.needsUpdate = true;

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
      packets.dispose();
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
      aria-label="Illustration: five stacked processing stages with work rising through them. Every few seconds one stage fails, work queues in front of it while the others keep running, and the queue drains when it recovers."
    >
      {STAGES.map((s, i) => (
        <span key={s} className="x-3d-lab" ref={(n) => { labels.current[i] = n; }} data-state="ok" aria-hidden="true">
          <b>{String(i + 1).padStart(2, '0')}</b>{s}<em>ok</em>
        </span>
      ))}
    </div>
  );
}
