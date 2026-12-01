/* ---------- Mapa do Google só carrega quando a pessoa clica ---------- */
// Motivos: o mapa pesa bastante e o Google grava cookies. Assim, só carrega se a pessoa quiser.
export function initMap() {
  document.querySelectorAll('.map-load').forEach((button) => {
    button.addEventListener('click', () => {
      const frame = document.createElement('iframe');
      frame.src = button.dataset.src;
      frame.title = button.dataset.title;
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      button.replaceWith(frame);
    });
  });
}
