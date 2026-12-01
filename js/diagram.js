import { reduceMotion } from './shared.js';

/* ---------- Diagrama de como funciona ---------- */
export function initDiagram() {
  const path = document.getElementById('flow-path');
  const trail = document.getElementById('flow-trail');
  const dot = document.getElementById('flow-dot');
  const text = document.getElementById('step-text');
  const nodes = [...document.querySelectorAll('.node')];
  const tabs = [...document.querySelectorAll('.steps button')];
  if (!path) return;

  const total = path.getTotalLength();
  const lineLen = 290;
  const loopLen = total - lineLen;
  const stops = [0, 145, 290, 290 + loopLen / 2];
  const texts = [
    'Você conta seus objetivos, sua rotina e seu histórico.',
    'Avaliação do corpo, da postura e da mobilidade para definir o ponto de partida.',
    'Treino planejado para você, com correção de cada movimento.',
    'Nova avaliação para medir a evolução e ajustar o treino.'
  ];
  trail.style.strokeDasharray = `0 ${total + 10}`;

  let d = 0, current = -1, running = false, last = 0;
  const speed = 120; // px por segundo

  function wrap(v) { return v > total ? lineLen + ((v - lineLen) % loopLen) : v; }
  function stepFor(v) { return v >= stops[3] ? 3 : v >= stops[2] ? 2 : v >= stops[1] ? 1 : 0; }

  function draw() {
    const p = path.getPointAtLength(d);
    dot.setAttribute('cx', p.x);
    dot.setAttribute('cy', p.y);
    trail.style.strokeDasharray = `${d} ${total + 10}`;
    const s = stepFor(d);
    if (s !== current) {
      current = s;
      nodes.forEach((n, i) => n.classList.toggle('on', i === s));
      tabs.forEach((b, i) => b.setAttribute('aria-selected', String(i === s)));
      text.textContent = texts[s];
    }
  }

  function tick(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    d = wrap(d + speed * dt);
    draw();
    requestAnimationFrame(tick);
  }

  tabs.forEach((b, i) => b.addEventListener('click', () => { d = stops[i]; draw(); }));
  draw();

  if (!reduceMotion) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
      else if (!entry.isIntersecting) running = false;
    }, { threshold: 0.35 }).observe(path.closest('svg'));
  }
}
