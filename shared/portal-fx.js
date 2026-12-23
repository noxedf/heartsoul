/* Efeitos do portal: aparecer ao rolar, brilho que segue o cursor e leve parallax na órbita. */
(() => {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = document.querySelectorAll('.world-card');
  if (!calm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('fx-ready');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el, i) => { el.classList.add('reveal'); el.style.setProperty('--i', [...el.parentNode.children].indexOf(el)); io.observe(el); });
  }
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  document.querySelectorAll('.world-card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));
  const orbit = document.querySelector('.portal-orbit');
  if (orbit && !calm) addEventListener('pointermove', e => {
    orbit.style.setProperty('--px', ((e.clientX / innerWidth - .5) * -16).toFixed(1) + 'px');
    orbit.style.setProperty('--py', ((e.clientY / innerHeight - .5) * -16).toFixed(1) + 'px');
  }, { passive: true });
})();
