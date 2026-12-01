/* ---------- Barra do topo e links do menu ---------- */
export function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  // Fundo escuro na barra depois que a página rola
  const update = () => nav.classList.toggle('scrolled', window.scrollY > 24);
  window.addEventListener('scroll', update, { passive: true });
  update();

  // Links internos (#treinos, #onde...) rolam até a seção sem colocar o "#" no endereço.
  // Assim, quem copiar o link do navegador manda o site abrindo no início.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });
}
