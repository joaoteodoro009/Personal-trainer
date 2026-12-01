import { META_PIXEL_ID, GOOGLE_ANALYTICS_ID } from './config.js';

/* ---------- Aviso de cookies (LGPD) e rastreamento ---------- */
// Regras seguidas (Guia de Cookies da ANPD):
// - Nada de rastreamento antes da pessoa aceitar.
// - "Aceitar" e "Recusar" com o mesmo destaque.
// - A pessoa pode mudar a escolha depois (link "Preferências de cookies" no rodapé).
// A escolha fica salva no próprio navegador (localStorage), que é necessário para o site lembrar.

const KEY = 'consentimento-cookies'; // valores: 'aceito' | 'recusado'
const hasTrackers = Boolean(META_PIXEL_ID || GOOGLE_ANALYTICS_ID);

export function initConsent() {
  const prefs = document.getElementById('cookie-prefs');
  // Sem pixel configurado não há cookie de rastreamento, então não há o que perguntar.
  if (!hasTrackers) { if (prefs) prefs.hidden = true; return; }
  if (prefs) prefs.addEventListener('click', showBanner);

  const choice = read();
  if (choice === 'aceito') loadTrackers();
  else if (!choice) showBanner();
}

function read() { try { return localStorage.getItem(KEY); } catch { return null; } }
function save(value) { try { localStorage.setItem(KEY, value); } catch { /* navegador sem armazenamento */ } }

function showBanner() {
  if (document.getElementById('cookie-banner')) return;
  const banner = document.createElement('div');
  banner.id = 'cookie-banner';
  banner.className = 'cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', 'Aviso de cookies');
  banner.innerHTML = `
    <p>Usamos cookies para medir as visitas e melhorar os anúncios. Eles só são ativados se você aceitar.
      <a href="politica-de-privacidade.html">Política de privacidade</a></p>
    <div class="cookie-actions">
      <button type="button" class="btn btn-line" data-choice="recusado">Recusar</button>
      <button type="button" class="btn btn-line" data-choice="aceito">Aceitar</button>
    </div>`;
  banner.addEventListener('click', (event) => {
    const value = event.target.closest('[data-choice]')?.dataset.choice;
    if (!value) return;
    const before = read();
    save(value);
    banner.remove();
    if (value === 'aceito') loadTrackers();
    // Quem tinha aceitado e agora recusou: recarrega para desligar o que já estava rodando.
    if (before === 'aceito' && value === 'recusado') location.reload();
  });
  document.body.appendChild(banner);
}

let loaded = false;
function loadTrackers() {
  if (loaded) return;
  loaded = true;
  if (META_PIXEL_ID) loadMetaPixel(META_PIXEL_ID);
  if (GOOGLE_ANALYTICS_ID) loadGoogleAnalytics(GOOGLE_ANALYTICS_ID);
}

// Código oficial do Meta Pixel, só que chamado depois do consentimento.
function loadMetaPixel(id) {
  const n = (window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); });
  if (!window._fbq) window._fbq = n;
  n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  addScript('https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init', id);
  window.fbq('track', 'PageView');
}

// Código oficial do Google Analytics 4, só que chamado depois do consentimento.
function loadGoogleAnalytics(id) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id);
  addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id));
}

function addScript(src) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}
