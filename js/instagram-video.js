import { reduceMotion } from './shared.js';

/* ---------- Vídeo do Instagram ---------- */
// A capa e o vídeo só são baixados quando a seção chega perto da tela.
// O vídeo toca enquanto aparece e pausa quando sai.
export function initIgVideo() {
  const video = document.getElementById('ig-video');
  if (!video) return;

  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    video.poster = video.dataset.poster;
    observer.disconnect();
  }, { rootMargin: '600px 0px' }).observe(video);

  if (reduceMotion) return;
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) video.play().catch(() => {});
    else video.pause();
  }, { threshold: 0.2 }).observe(video);
}
