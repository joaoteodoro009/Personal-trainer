// Ponto de entrada do site: liga cada parte da página.
// Cada parte mora no seu próprio arquivo dentro de js/.

import { initNav } from './nav.js';                       // barra fixa do topo e links do menu
import { initHeroBackground } from './hero-background.js'; // abertura: fundo de cromo líquido
import { initHeroPhoto } from './hero-photo.js';         // abertura: foto acompanha o mouse
import { initReveal } from './reveal.js';                // elementos aparecem ao rolar
import { initDiagram } from './diagram.js';              // diagrama "Como funciona"
import { initPlates } from './plates.js';                // anilhas que viram ao toque
import { initIgVideo } from './instagram-video.js';      // vídeo do Instagram
import { initMap } from './map.js';                      // mapa do Google só carrega ao clicar
import { initConsent } from './consent.js';              // aviso de cookies (LGPD) e pixel

initNav();
initHeroBackground();
initReveal();
initIgVideo();
initHeroPhoto();
initDiagram();
initPlates();
initMap();
initConsent();

// As partes em 3D usam a biblioteca three.js (cerca de 680 KB).
// Ela só é baixada quando a pessoa chega perto dessas seções, para a abertura carregar rápido.
whenNear('#peca', () => import('./explode-dumbbell.js').then((m) => m.initExplode()));
// No celular o haltere pequeno fica escondido (ver styles.css), então nem é carregado.
if (window.matchMedia('(min-width: 861px)').matches) {
  whenNear('#sobre', () => import('./about-dumbbell.js').then((m) => m.initDumbbell()));
}

function whenNear(selector, load) {
  const el = document.querySelector(selector);
  if (!el) return;
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load(); }
  }, { rootMargin: '300px 0px' });
  io.observe(el);
}
