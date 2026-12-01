import { reduceMotion } from './shared.js';

/* ---------- Foto da abertura acompanha o mouse ---------- */
export function initHeroPhoto() {
  const fig = document.getElementById('hero-photo');
  if (!fig || reduceMotion) return;
  window.addEventListener('pointermove', (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;
    fig.style.transform = `translate(${x * -14}px, ${y * -8}px)`;
  });
}
