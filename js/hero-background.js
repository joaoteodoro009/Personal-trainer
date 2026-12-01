import { createLiquidChrome } from './liquid-chrome.js';

/* ---------- Fundo da abertura: cromo líquido ---------- */
// Os números abaixo são as "alavancas" do efeito. Para mudar o visual, mexa aqui.
export function initHeroBackground() {
  const box = document.getElementById('hero-bg');
  if (!box) return;
  createLiquidChrome(box, {
    color: '#FF6B1A',   // tom das dobras (laranja do site)
    speed: 0.2,         // velocidade do movimento
    amplitude: 0.3,     // quanto as ondas se deformam
    frequencyX: 3,
    frequencyY: 3,
    detail: 4,          // quantas camadas de onda (1 a 8)
    thickness: 1,       // grossura das dobras
    depth: 1,           // altura do relevo
    roughness: 0.3,     // 0 = espelho, 1 = fosco
    exposure: 0.9,      // brilho geral
    interactive: true,  // mouse e toque fazem ondas
    rippleStrength: 1,
    rippleSize: 1,
    tilt: 1             // o reflexo acompanha o mouse
  });
}
