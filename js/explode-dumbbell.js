import * as THREE from 'three';
import { reduceMotion } from './shared.js';

/* ---------- Haltere que se desmonta ao rolar (adaptado de "Site Academia export") ---------- */
export async function initExplode() {
  const section = document.getElementById('peca');
  const canvas = document.getElementById('explode-canvas');
  if (!section || !canvas) return;
  const beats = [...section.querySelectorAll('.beat')];
  const fill = document.getElementById('explode-fill');
  const stepEl = document.getElementById('explode-step');

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (x) => x * x * (3 - 2 * x);
  const progress = () => {
    const span = Math.max(1, section.offsetHeight - window.innerHeight);
    return clamp(-section.getBoundingClientRect().top / span);
  };

  // Texto: três frases que trocam conforme a rolagem (uma some antes da outra aparecer)
  function updateText(p) {
    const n = beats.length;
    beats.forEach((el, i) => {
      const c = (i + 0.5) / n, d = Math.abs(p - c) * n;
      const o = (i === 0 && p < c) || (i === n - 1 && p > c) ? 1 : clamp(1.6 - d * 3.2);
      el.style.opacity = o.toFixed(3);
      el.style.transform = o === 1 ? 'none' : `translateY(${((p - c) * -120).toFixed(1)}px)`;
    });
    if (fill) fill.style.width = (p * 100).toFixed(1) + '%';
    if (stepEl) stepEl.textContent = `${Math.min(n, Math.floor(p * n) + 1)} / ${n}`;
  }
  updateText(progress());

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    window.addEventListener('scroll', () => updateText(progress()), { passive: true });
    return;
  }
  // No celular o 3D fica mais leve: menos pixels, texturas e partículas
  const phone = window.innerWidth < 860;
  renderer.setPixelRatio(Math.min(phone ? 1.5 : 2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Se o navegador derrubar o 3D (comum no iPhone com pouca memória), mostra a imagem parada
  canvas.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); canvas.classList.remove('ready'); });

  const BG = 0x07080a;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.Fog(BG, 11, 24);

  // Estúdio: faixas de luz para brilhar no ferro preto e no cromo
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.BoxGeometry(30, 16, 30), new THREE.MeshBasicMaterial({ color: 0x040506, side: THREE.BackSide })));
  const panel = (w, h, color, x, y, z, ry = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
  };
  panel(8, 2.2, 0xffffff, 0, 7.5, 1, 0, Math.PI / 2);
  panel(2.2, 9, 0xffd9c2, -14, 2, -3, Math.PI / 2);
  panel(2.2, 9, 0xff8a45, 14, 2, -3, -Math.PI / 2);
  panel(14, 0.8, 0xffffff, 0, 1.5, -14.5);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, 0.03).texture;
  scene.environmentIntensity = 1.1;

  // Texturas feitas em código: recartilhado, rosca, letras nas anilhas, parede de concreto
  try { await document.fonts.ready; } catch (e) { /* segue com a fonte reserva */ }
  const tex = (w, h, fn, rx = 1, ry = 1) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
  };
  const knurlTex = tex(128, 128, (g, w, h) => {
    g.fillStyle = '#777'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 4;
    for (let i = -w; i < w * 2; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); g.beginPath(); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke(); }
  }, 12, 4);
  const threadTex = tex(8, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#000'); gr.addColorStop(0.5, '#fff'); gr.addColorStop(1, '#000');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, 1, 48);
  const PLATE_PX = phone ? 512 : 1024;
  const plateTex = (kg) => tex(PLATE_PX, PLATE_PX, (g) => {
    g.scale(PLATE_PX / 1024, PLATE_PX / 1024);
    g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024);
    g.translate(512, 512); g.strokeStyle = '#fff'; g.lineWidth = 7;
    for (const r of [292, 470]) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); }
    const txt = ('MARIA EDUARDA · ' + kg + ' KG · FUNCIONAL · ').repeat(2);
    g.fillStyle = '#fff'; g.font = '700 60px Archivo, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const step = (Math.PI * 2) / txt.length;
    for (let i = 0; i < txt.length; i++) { g.save(); g.rotate(i * step); g.translate(0, -380); g.fillText(txt[i], 0, 0); g.restore(); }
  });
  const concrete = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#16181b'; g.fillRect(0, 0, w, h);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 9000; i++) { const v = rnd(); g.fillStyle = v > 0.5 ? `rgba(255,255,255,${(v - 0.5) * 0.08})` : `rgba(0,0,0,${v * 0.18})`; const s = 1 + rnd() * 6; g.fillRect(rnd() * w, rnd() * h, s, s); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${rnd() * 0.025})`; g.fillRect(rnd() * w, 0, 2 + rnd() * 20, h); }
  }, 3, 2);

  const PM = (o) => new THREE.MeshPhysicalMaterial(o);
  const IRON = { color: 0x121417, metalness: 0.55, roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.45 };
  const M = {
    iron: PM(IRON),
    chrome: PM({ color: 0xf2f5f8, metalness: 1, roughness: 0.07 }),
    knurl: PM({ color: 0xc8d0d8, metalness: 1, roughness: 0.38, bumpMap: knurlTex, bumpScale: 1.2 }),
    thread: PM({ color: 0xb8c2cc, metalness: 1, roughness: 0.28, bumpMap: threadTex, bumpScale: 1.5 }),
    collar: PM({ color: 0xff6b1a, metalness: 0.6, roughness: 0.35, clearcoat: 0.5 }),
    text10: PM({ ...IRON, bumpMap: plateTex(10), bumpScale: 3 }),
    text5: PM({ ...IRON, bumpMap: plateTex(5), bumpScale: 3 }),
  };
  const V = (x, y) => new THREE.Vector2(x, y);
  const PLATE_GEO = new THREE.LatheGeometry([[0.13, -0.09], [0.24, -0.09], [0.26, -0.11], [0.34, -0.11], [0.36, -0.085], [0.86, -0.085], [0.9, -0.11], [1, -0.11], [1.03, -0.08], [1.03, 0.08], [1, 0.11], [0.9, 0.11], [0.86, 0.085], [0.36, 0.085], [0.34, 0.11], [0.26, 0.11], [0.24, 0.09], [0.13, 0.09], [0.13, -0.09]].map((q) => V(q[0], q[1])), 128);
  const HUB_GEO = new THREE.LatheGeometry([[0.098, -0.12], [0.15, -0.12], [0.165, -0.105], [0.165, 0.105], [0.15, 0.12], [0.098, 0.12]].map((q) => V(q[0], q[1])), 64);
  const FACE_GEO = new THREE.RingGeometry(0.4, 0.84, 128, 1);
  const plate = (faceMat) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(PLATE_GEO, M.iron), new THREE.Mesh(HUB_GEO, M.chrome));
    for (const sg of [1, -1]) { const f = new THREE.Mesh(FACE_GEO, faceMat); f.rotation.x = -sg * Math.PI / 2; f.position.y = sg * 0.0865; g.add(f); }
    return g;
  };
  const collarShape = new THREE.Shape();
  for (let i = 0; i <= 96; i++) { const q = (i / 96) * Math.PI * 2, r = 0.235 + 0.04 * Math.cos(q * 6); collarShape[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); }
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.1, 0, Math.PI * 2, true); collarShape.holes.push(hole);
  const COLLAR_GEO = new THREE.ExtrudeGeometry(collarShape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 4, curveSegments: 12 });
  COLLAR_GEO.center();
  const rod = (r, l, mat, x = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 48), mat); m.rotation.z = Math.PI / 2; m.position.x = x; return m; };
  const build = () => {
    const g = new THREE.Group(), sides = [];
    g.add(rod(0.085, 1.1, M.knurl));
    for (const s of [-1, 1]) {
      g.add(rod(0.15, 0.09, M.chrome, s * 0.6), rod(0.12, 0.04, M.chrome, s * 0.665), rod(0.095, 1.22, M.thread, s * 1.27));
      const plates = [[1, 0.79, M.text10], [1, 1.02, M.text10], [0.78, 1.225, M.text5]].map(([sc, x, mat]) => {
        const p = plate(mat); p.scale.setScalar(sc); p.rotation.z = Math.PI / 2; p.position.x = s * x; p.userData.x = x; g.add(p); return p;
      });
      const collar = new THREE.Mesh(COLLAR_GEO, M.collar); collar.rotation.y = Math.PI / 2; collar.position.x = s * 1.44; g.add(collar);
      g.add(rod(0.1, 0.03, M.chrome, s * 1.885));
      sides.push({ s, plates, collar });
    }
    return { g, sides };
  };
  // e = quanto está desmontado (0 montado, 1 aberto)
  const pose = (d, e, roll, lift) => {
    d.g.rotation.x = roll; d.g.position.y = lift;
    for (const sd of d.sides) {
      sd.plates.forEach((p, i) => { p.position.x = sd.s * (p.userData.x + e * (0.28 + i * 0.34)); p.rotation.x = e * (i - 1) * 0.12; });
      sd.collar.position.x = sd.s * (1.44 + e * 1.25); sd.collar.rotation.z = e * 7 * sd.s;
    }
  };
  const FLOOR = -1.03;
  const db = build(); scene.add(db.g);
  db.g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // Reflexo no piso: uma cópia espelhada embaixo de um chão semitransparente
  const mirror = new THREE.Group(); mirror.scale.y = -1; mirror.position.y = 2 * FLOOR; scene.add(mirror);
  const dbR = build(); mirror.add(dbR.g);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: BG, roughness: 0.3, transparent: true, opacity: 0.82 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR + 0.002; floor.receiveShadow = true; scene.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(44, 22), new THREE.MeshStandardMaterial({ color: 0xffffff, map: concrete, roughness: 0.95 }));
  wall.position.set(0, 8, -7.5); wall.receiveShadow = true; scene.add(wall);

  scene.add(new THREE.HemisphereLight(0xffd9c2, 0x000000, 0.1));
  const spot = new THREE.SpotLight(0xffffff, 140, 24, 0.42, 0.65, 1.6);
  spot.position.set(0.4, 7.5, 2.4); spot.target.position.set(0, FLOOR, 0);
  spot.castShadow = true; spot.shadow.mapSize.set(phone ? 512 : 1024, phone ? 512 : 1024); spot.shadow.bias = -0.0004; spot.shadow.radius = 6;
  scene.add(spot, spot.target);
  const wash = new THREE.SpotLight(0xff7a2e, 70, 22, 0.55, 1, 1.4); wash.position.set(0, 9, -3); wash.target.position.set(0, 1, -7.5); scene.add(wash, wash.target);
  const rimL = new THREE.DirectionalLight(0xffb27a, 3); rimL.position.set(-6, 2.5, -5); scene.add(rimL);
  const rimR = new THREE.DirectionalLight(0xffffff, 2.2); rimR.position.set(6.5, 3, -4); scene.add(rimR);
  // Feixe de luz e pó de magnésio no ar
  const beam = new THREE.Mesh(new THREE.ConeGeometry(3.4, 8.6, 64, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd2b0, transparent: true, opacity: 0.03, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  beam.position.set(0.4, 3.2, 1.2); scene.add(beam);
  const N = phone ? 250 : 600, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 6; pos[i * 3 + 1] = FLOOR + Math.random() * 8; pos[i * 3 + 2] = (Math.random() - 0.5) * 5; seed[i] = Math.random(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xf6eee6, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })));

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  let W = 1, H = 1;
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => { mouse.tx = e.clientX / window.innerWidth - 0.5; mouse.ty = e.clientY / window.innerHeight - 0.5; }, { passive: true });

  let sm = progress(), last = performance.now(), visible = false;
  const tgt = new THREE.Vector3();
  function draw(now) {
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = reduceMotion ? 0 : now / 1000;
    sm += (progress() - sm) * Math.min(1, dt * 6);
    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
    const q = sm;
    updateText(q);
    // abre no meio da rolagem e fecha no fim
    const e = Math.pow(Math.sin(clamp((q - 0.22) / 0.56) * Math.PI), 1.4);
    const lift = e * 0.55;
    const wide = W > 820;
    const theta = -0.38 + ease(q) * 2.9 + Math.sin(t * 0.15) * 0.04 + mouse.x * 0.25;
    const phi = 0.07 + Math.sin(q * Math.PI) * 0.38 - mouse.y * 0.08;
    const dist = (7.4 - Math.sin(q * Math.PI) * 0.4) * (wide ? 1 : 1.7);
    tgt.set(0, -0.15 + lift * 0.7, 0);
    camera.position.set(tgt.x + Math.sin(theta) * Math.cos(phi) * dist, tgt.y + Math.sin(phi) * dist, tgt.z + Math.cos(theta) * Math.cos(phi) * dist);
    camera.lookAt(tgt);
    // no computador o haltere fica à direita do texto; no celular, mais acima
    camera.setViewOffset(W, H, wide ? -0.2 * W : 0, wide ? 0 : H * 0.2, W, H);
    const roll = q * Math.PI * 1.5 + t * 0.05;
    pose(db, e, roll, lift); pose(dbR, e, roll, lift);
    const pa = pg.attributes.position.array;
    if (!reduceMotion) {
      for (let i = 0; i < N; i++) {
        pa[i * 3 + 1] += dt * (0.05 + seed[i] * 0.08);
        pa[i * 3] += Math.sin(t * 0.5 + seed[i] * 20) * dt * 0.03;
        if (pa[i * 3 + 1] > FLOOR + 8) pa[i * 3 + 1] = FLOOR;
      }
      pg.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, camera);
    if (!canvas.classList.contains('ready')) canvas.classList.add('ready');
    requestAnimationFrame(draw);
  }
  new IntersectionObserver(([en]) => {
    const was = visible; visible = en.isIntersecting;
    if (visible && !was) { last = performance.now(); requestAnimationFrame(draw); }
  }, { rootMargin: '100px 0px' }).observe(section);
}
