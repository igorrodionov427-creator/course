/* Плавная прокрутка колесом и по якорям на компьютере (Lenis). На телефоне родная прокрутка. */
(function () {
  // Не смотрим на prefers-reduced-motion: в Windows с выключенными «эффектами анимации» он включён,
  // и плавная прокрутка пропадала. Отключаем её только на чисто сенсорных устройствах.
  const fine = !matchMedia('(hover: none)').matches;
  const ease = x => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));
  const offFor = id => (id.startsWith('#sec-') ? -170 : -84);
  let lenis = null;
  if (window.Lenis && fine) {
    lenis = new Lenis({ lerp: 0.15, wheelMultiplier: 1.3, smoothWheel: true, anchors: false });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  window.__lenis = lenis;
  window.smoothTo = (target, id) => {
    const top = target === 0;
    const off = top ? 0 : offFor(id || '');
    if (lenis) lenis.scrollTo(top ? 0 : target, { offset: off, duration: .75, easing: ease });
    else scrollTo({ top: top ? 0 : target.getBoundingClientRect().top + scrollY + off, behavior: 'smooth' });
  };
  // На страницах без main.js (страница курса) сами обрабатываем ссылки-якоря
  if (!document.querySelector('script[src*="main.js"]')) {
    document.addEventListener('click', e => {
      const l = e.target.closest('a[href^="#"]'); if (!l) return;
      const id = l.getAttribute('href'); if (id === '#') return;
      const t = id === '#top' ? 0 : document.querySelector(id); if (t === null) return;
      e.preventDefault(); window.smoothTo(t, id);
    });
  }
  // Пришли по ссылке с якорем (например, со страницы курса на index.html#faq): доезжаем плавно
  const h = location.hash;
  if (h && h.length > 1) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    addEventListener('load', () => setTimeout(() => {
      let t = null; try { t = document.querySelector(h); } catch (e) {}
      if (t) window.smoothTo(t, h);
    }, 250));
  }
})();
