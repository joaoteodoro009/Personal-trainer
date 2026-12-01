/* ---------- Elementos aparecem ao rolar ---------- */
export function initReveal() {
  const els = [...document.querySelectorAll('.reveal')];
  // pequeno atraso entre irmãos para entrarem em sequência
  els.forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    const i = sibs.indexOf(el);
    if (sibs.length > 1) el.style.setProperty('--d', `${Math.min(i, 5) * 70}ms`);
  });
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  els.forEach((e) => io.observe(e));
}
