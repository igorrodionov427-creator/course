/* ИИ просто: отрисовка курсов, фильтр, FAQ, анимации. Данные в data.js */
(function () {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rub = n => n.toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₽';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.SITE_UTIL = { esc, rub };

  // Ссылки на контакты
  $$('[data-contact]').forEach(a => {
    const k = a.dataset.contact, v = S.CONTACTS[k];
    if (!v) { a.remove(); return; }
    if (k === 'email') { a.href = 'mailto:' + v; a.textContent = v; }
    else { a.href = v; a.target = '_blank'; a.rel = 'noopener'; }
  });
  const y = $('.js-year'); if (y) y.textContent = new Date().getFullYear();

  // Шапка: тень при прокрутке (через наблюдатель, без scroll-слушателя)
  const hdr = $('.hdr');
  const sentinel = document.createElement('div'); sentinel.style.cssText = 'position:absolute;top:0;height:8px;width:1px';
  document.body.prepend(sentinel);
  new IntersectionObserver(([e]) => hdr.classList.toggle('scrolled', !e.isIntersecting)).observe(sentinel);

  // Мобильное меню
  const burger = $('.burger'), mnav = $('#mnav');
  if (burger) {
    burger.addEventListener('click', () => {
      const open = mnav.hidden; mnav.hidden = !open; burger.setAttribute('aria-expanded', open);
      burger.innerHTML = `<i data-lucide="${open ? 'x' : 'menu'}"></i>`; lucide.createIcons();
    });
    $$('a', mnav).forEach(a => a.addEventListener('click', () => { mnav.hidden = true; burger.setAttribute('aria-expanded', false); burger.innerHTML = '<i data-lucide="menu"></i>'; lucide.createIcons(); }));
  }

  // Курсы
  const grid = $('.cgrid');
  if (grid) {
    const buy = c => c.checkoutUrl || S.CONTACTS.order;
    grid.innerHTML = S.COURSES.map(c => `
      <article class="course" data-cat="${c.category}">
        <div class="course__top"><span class="course__ic"><i data-lucide="${c.icon || 'sparkles'}"></i></span>${c.badge ? `<span class="badge">${esc(c.badge)}</span>` : ''}</div>
        <h3>${esc(c.title)}</h3>
        <p class="course__short">${esc(c.short)}</p>
        <dl class="course__meta">
          <div class="full"><dt>Для кого</dt><dd>${esc(c.forWhom)}</dd></div>
          <div><dt>Формат</dt><dd>${esc(c.format)}</dd></div>
          <div><dt>Длительность</dt><dd>${esc(c.duration)}</dd></div>
        </dl>
        <ul class="course__learn" aria-label="Чему научитесь">${c.learn.map(l => `<li><i data-lucide="check"></i>${esc(l)}</li>`).join('')}</ul>
        <div class="course__foot">
          <span class="price">${c.priceFrom ? '<small>от </small>' : ''}${rub(c.price)}</span>
          <a class="btn btn--dark btn--sm" href="course.html?id=${encodeURIComponent(c.id)}">Подробнее <i data-lucide="arrow-right"></i></a>
        </div>
      </article>`).join('');

    const chips = $('.chips');
    chips.innerHTML = S.CATEGORIES.filter(k => k.id === 'all' || S.COURSES.some(c => c.category === k.id))
      .map((k, i) => `<button class="chip" role="tab" aria-selected="${i === 0}" data-cat="${k.id}">${esc(k.title)}</button>`).join('');
    chips.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', chips).forEach(x => x.setAttribute('aria-selected', x === b));
      const cat = b.dataset.cat;
      $$('.course', grid).forEach(el => el.classList.toggle('hide', cat !== 'all' && el.dataset.cat !== cat));
    });

    const B = S.BUNDLE, inc = B.includes.map(id => S.COURSES.find(c => c.id === id)).filter(Boolean);
    const sum = inc.reduce((a, c) => a + c.price, 0);
    $('#bundle').innerHTML = `
      <h3>${esc(B.title)}</h3><p>${esc(B.text)}</p>
      <ul>${inc.map(c => `<li>${esc(c.title)}</li>`).join('')}</ul>
      <div class="course__foot"><span class="price">${rub(B.price)}${sum > B.price ? `<span class="old">${rub(sum)}</span>` : ''}</span>
      <a class="btn btn--sm" href="${esc(buy(B))}" target="_blank" rel="noopener">Оставить заявку <i data-lucide="arrow-right"></i></a></div>`;
    const P = S.PERSONAL;
    $('#personal').innerHTML = `
      <span class="course__ic" style="background:rgba(250,249,246,.6)"><i data-lucide="video"></i></span>
      <h3>${esc(P.title)}</h3><p>${esc(P.text)}</p>
      <ul>${P.points.map(p => `<li><i data-lucide="check"></i>${esc(p)}</li>`).join('')}</ul>
      <div class="course__foot"><span class="price">${rub(P.price)} <small>${esc(P.unit)}</small></span>
      <a class="btn btn--dark btn--sm" href="${esc(buy(P))}" target="_blank" rel="noopener">Записаться</a></div>`;
  }

  // Отзывы: реальные или аккуратные пустые места
  const rg = $('.rgrid');
  if (rg) {
    if (S.REVIEWS.length) {
      rg.innerHTML = S.REVIEWS.map(r => `<figure class="review"><blockquote>«${esc(r.text)}»</blockquote><figcaption><b>${esc(r.name)}</b>, ${esc(r.role)}</figcaption></figure>`).join('');
    } else {
      rg.innerHTML = [0, 1, 2].map(i => `<div class="review review--empty"><i data-lucide="${['quote', 'message-square-text', 'heart'][i]}"></i><b>${i ? 'Здесь будет отзыв' : 'Первые отзывы появятся здесь'}</b><span>${i ? 'Публикуем только с разрешения учеников.' : 'Мы публикуем только настоящие отзывы учеников, без выдуманных историй.'}</span></div>`).join('');
    }
  }

  // FAQ
  const acc = $('.acc');
  if (acc) acc.innerHTML = S.FAQ.map(f => `<details class="rv"><summary>${esc(f.q)}<span class="pm" aria-hidden="true"><i data-lucide="plus"></i></span></summary><p class="ans">${esc(f.a)}</p></details>`).join('');

  if (window.lucide) lucide.createIcons();

  // Появление при прокрутке
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = (el.closest('.bento,.steps,.age__list,.trust__list,.acc') ? (i % 4) * 70 : 0) + 'ms'; io.observe(el); });

  // Hero: чат сам «печатает» запрос
  const me = $('.msg--me'), ai = $('.msg--ai');
  if (me) {
    const txt = me.dataset.type;
    if (reduce) { me.textContent = txt; me.classList.add('done'); ai.classList.add('show'); }
    else {
      let n = 0; me.textContent = '';
      const tick = () => { me.textContent = txt.slice(0, ++n); if (n < txt.length) setTimeout(tick, 38 + Math.random() * 40); else { me.classList.add('done'); setTimeout(() => ai.classList.add('show'), 500); } };
      setTimeout(tick, 900);
    }
  }
})();
