/* ---------- Anilhas que viram ---------- */
export function initPlates() {
  document.querySelectorAll('.plate').forEach((plate) => {
    plate.addEventListener('click', () => {
      const on = plate.getAttribute('aria-pressed') === 'true';
      plate.setAttribute('aria-pressed', String(!on));
    });
  });
}
