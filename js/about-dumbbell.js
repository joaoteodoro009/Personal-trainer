import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { Reflector } from '../vendor/Reflector.js';
import { reduceMotion } from './shared.js';

/* ---------- Haltere 3D na seção Sobre ---------- */
function knurlTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, 128, 128);
  x.strokeStyle = '#ffffff'; x.lineWidth = 3;
  for (let i = -128; i < 256; i += 16) {
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke();
    x.beginPath(); x.moveTo(i + 128, 0); x.lineTo(i, 128); x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 5);
  return t;
}

function plateTextTexture(label) {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d');
  x.translate(512, 512);
  x.fillStyle = '#ffffff';
  x.font = '800 54px Archivo, Arial, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const chars = label.split('');
  const step = (Math.PI * 2) / chars.length;
  chars.forEach((ch, i) => {
    x.save();
    x.rotate(i * step);
    x.translate(0, -330);
    x.fillText(ch, 0, 0);
    x.restore();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeDumbbell() {
  const g = new THREE.Group();
  const rubber = new THREE.MeshPhysicalMaterial({ color: 0x121315, roughness: 0.38, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.28 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xd6d8dc, roughness: 0.22, metalness: 1 });
  const darkChrome = new THREE.MeshStandardMaterial({ color: 0x55585e, roughness: 0.3, metalness: 1 });
  const knurl = knurlTexture();
  const grip = new THREE.MeshStandardMaterial({ color: 0xcfd2d6, roughness: 0.42, metalness: 1, bumpMap: knurl, bumpScale: 2.2, roughnessMap: knurl });

  // Pegador recartilhado e eixo
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.3, 48), grip);
  handle.rotation.z = Math.PI / 2;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.0, 32), chrome);
  shaft.rotation.z = Math.PI / 2;
  g.add(handle, shaft);

  // Anilha: perfil girado (aro elevado, prato rebaixado, cubo central)
  const prof = [
    [0.1, -0.16], [0.3, -0.16], [0.33, -0.11], [0.74, -0.11], [0.8, -0.165], [0.97, -0.165], [1.0, -0.13],
    [1.0, 0.13], [0.97, 0.165], [0.8, 0.165], [0.74, 0.11], [0.33, 0.11], [0.3, 0.16], [0.1, 0.16]
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const plateGeo = new THREE.LatheGeometry(prof, 120);
  const textTex = plateTextTexture('  MARIA EDUARDA  •  FUNCIONAL  •  PEDRO LEOPOLDO  •');
  const textMat = new THREE.MeshStandardMaterial({ map: textTex, bumpMap: textTex, bumpScale: 3, transparent: true, color: 0x6b6e75, roughness: 0.5, metalness: 0.2, depthWrite: false });
  const sizes = [1, 1, 0.84];
  const xs = [0.84, 1.2, 1.54];
  for (const side of [-1, 1]) {
    sizes.forEach((sz, i) => {
      const p = new THREE.Mesh(plateGeo, rubber);
      p.scale.set(sz, 1, sz);
      p.rotation.z = Math.PI / 2;
      p.position.x = side * xs[i];
      g.add(p);
      // Texto gravado nas faces visíveis: a de fora da última anilha e a de dentro da primeira
      if (i === 2 || i === 0) {
        const out = i === 2 ? 1 : -1;
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.73, 96), textMat);
        ring.scale.setScalar(sz);
        ring.position.x = side * (xs[i] + out * 0.112);
        ring.rotation.y = side * out * Math.PI / 2;
        g.add(ring);
      }
    });
    // Trava em estrela
    const star = new THREE.Shape();
    for (let k = 0; k <= 96; k++) {
      const a = (k / 96) * Math.PI * 2;
      const r = 0.25 + 0.07 * Math.pow(Math.max(0, Math.cos(a * 6)), 0.6);
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      k === 0 ? star.moveTo(px, py) : star.lineTo(px, py);
    }
    const nut = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: 0.16, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), darkChrome);
    nut.rotation.y = side * Math.PI / 2;
    nut.position.x = side * 1.73 - (side > 0 ? 0 : 0);
    if (side < 0) nut.position.x = -1.73;
    g.add(nut);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 32), chrome);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = side * 1.98;
    g.add(cap);
  }
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return g;
}

export function initDumbbell() {
  const canvas = document.getElementById('dumbbell');
  if (!canvas) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  } catch (e) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(new THREE.Color('#0c0d0f'), 1);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.16;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

  const dumbbell = makeDumbbell();
  const radius = 1.0;
  const holder = new THREE.Group();
  holder.add(dumbbell);
  holder.position.y = radius;
  scene.add(holder);

  // Piso preto que reflete
  const mirror = new Reflector(new THREE.PlaneGeometry(13, 13), {
    textureWidth: 1024, textureHeight: 1024, color: 0x202124, clipBias: 0.003
  });
  mirror.rotation.x = -Math.PI / 2;
  scene.add(mirror);
  // Véu escuro com bordas que somem no fundo
  const veilCanvas = document.createElement('canvas');
  veilCanvas.width = veilCanvas.height = 512;
  const vx = veilCanvas.getContext('2d');
  const grad = vx.createRadialGradient(256, 256, 40, 256, 256, 256);
  grad.addColorStop(0, 'rgba(12,13,15,0.45)');
  grad.addColorStop(0.18, 'rgba(12,13,15,0.7)');
  grad.addColorStop(0.4, 'rgba(12,13,15,1)');
  grad.addColorStop(1, 'rgba(12,13,15,1)');
  vx.fillStyle = grad; vx.fillRect(0, 0, 512, 512);
  const veilTex = new THREE.CanvasTexture(veilCanvas);
  veilTex.colorSpace = THREE.SRGBColorSpace;
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: veilTex, transparent: true, depthWrite: false, toneMapped: false }));
  veil.rotation.x = -Math.PI / 2;
  veil.position.y = 0.002;
  scene.add(veil);

  // Luz de estúdio: recorte por trás, como na foto de referência
  const top = new THREE.SpotLight(0xffffff, 28, 20, 0.45, 0.9, 1.6);
  top.position.set(-1.5, 6, 3);
  top.target = holder;
  scene.add(top);
  const rimL = new THREE.DirectionalLight(0xffffff, 4.5);
  rimL.position.set(-5, 3, -5);
  const rimR = new THREE.DirectionalLight(0xff8a45, 1.1);
  rimR.position.set(6, 2, -4);
  scene.add(rimL, rimR);
  const sweep = new THREE.PointLight(0xffffff, 0, 6, 1.5);
  scene.add(sweep);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Arrastar para girar
  let yaw = -0.55, yawTarget = -0.55, dragging = false, lastX = 0, lastInput = -10;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    yawTarget += (e.clientX - lastX) * 0.01;
    lastX = e.clientX;
    lastInput = clock.elapsedTime;
  });
  const stop = () => { dragging = false; };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);

  const clock = new THREE.Clock(false);
  let entered = false, visible = false, rollStart = 0;
  const rollDist = 3.2, rollTime = 1.8;
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);

  function draw() {
    const t = clock.getElapsedTime();
    let x = 0, roll = 0;
    if (!reduceMotion) {
      const k = Math.min(1, (t - rollStart) / rollTime);
      const e = easeOut(k);
      x = rollDist * (1 - e);
      roll = x / radius; // gira o quanto rolou: sem deslizar
      if (t - lastInput > 2.5 && !dragging) yawTarget = -0.55 + Math.sin(t * 0.25) * 0.35;
      sweep.position.set(Math.sin(t * 0.7) * 3, 2.6, 1.6);
      sweep.intensity = 6 + Math.sin(t * 0.7 + 1.2) * 4;
    }
    yaw += (yawTarget - yaw) * 0.08;
    holder.position.x = x;
    dumbbell.rotation.x = roll;
    const dist = camera.aspect < 1 ? 11 : 8.6;
    camera.position.set(Math.sin(yaw) * dist, 2.4, Math.cos(yaw) * dist);
    camera.lookAt(0, 0.85, 0);
    renderer.render(scene, camera);
  }

  function loop() {
    if (!visible) return;
    draw();
    requestAnimationFrame(loop);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      if (!entered) { entered = true; clock.start(); rollStart = clock.getElapsedTime(); }
      requestAnimationFrame(loop);
    }
  }, { threshold: 0.25 }).observe(canvas);
  draw();
}
