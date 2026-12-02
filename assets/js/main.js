/* ИИ просто: каталог, примеры, FAQ, анимации. Все данные в data.js */
(function () {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rub = n => n.toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₽';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Телефон и планшет: без анимаций появления. Компьютер: плавная прокрутка колёсиком
  const touch = matchMedia('(hover: none), (pointer: coarse), (max-width: 900px)').matches;
  if (touch) document.documentElement.classList.add('no-anim');
  const buy = x => x.checkoutUrl || S.CONTACTS.order;

  // Контакты
  $$('[data-contact]').forEach(a => {
    const k = a.dataset.contact, v = S.CONTACTS[k];
    if (!v) { a.remove(); return; }
    if (k === 'email') { a.href = 'mailto:' + v; a.textContent = v; }
    else { a.href = v; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('.js-year').forEach(y => y.textContent = new Date().getFullYear());

  // Шапка
  const hdr = $('.hdr');
  const top = document.createElement('div'); top.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:6px';
  document.body.prepend(top);
  new IntersectionObserver(([e]) => hdr.classList.toggle('scrolled', !e.isIntersecting)).observe(top);

  // Плавная прокрутка, как на pro-style.site
  let lenis = null;
  if (window.Lenis && !reduce && !touch) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1 });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href'); if (id === '#') return;
    const t = id === '#top' ? document.body : document.querySelector(id); if (!t) return;
    e.preventDefault(); setMenu(false);
    if (lenis) lenis.scrollTo(t === document.body ? 0 : t, { offset: t === document.body ? 0 : -72, duration: 1.4, easing: x => 1 - Math.pow(1 - x, 4) });
    else (t === document.body ? window.scrollTo({ top: 0, behavior: 'smooth' }) : t.scrollIntoView({ behavior: 'smooth' }));
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
  });

  // Мобильное меню на весь экран
  const burger = $('.burger');
  function setMenu(open) {
    document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('nav-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Примеры задач (вкладки)
  const tabs = $('.can__tabs'), panel = $('.can__panel');
  if (tabs) {
    tabs.innerHTML = S.EXAMPLES.map((e, i) => `<button class="can__tab" role="tab" id="ex-${i}" aria-selected="${i === 0}" data-i="${i}"><small>${String(i + 1).padStart(2, '0')}</small>${esc(e.tab)}</button>`).join('');
    const show = (i, anim) => {
      const e = S.EXAMPLES[i];
      const fill = () => { $('.can__ask', panel).textContent = e.ask; $('.can__answer', panel).textContent = e.answer; panel.setAttribute('aria-labelledby', 'ex-' + i); panel.classList.remove('fade'); };
      if (anim && !reduce) { panel.classList.add('fade'); setTimeout(fill, 220); } else fill();
      $$('.can__tab', tabs).forEach(t => t.setAttribute('aria-selected', t.dataset.i == i));
    };
    tabs.addEventListener('click', ev => { const t = ev.target.closest('.can__tab'); if (t) show(+t.dataset.i, true); });
    tabs.addEventListener('keydown', ev => {
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(ev.key)) return;
      ev.preventDefault();
      const all = $$('.can__tab', tabs), cur = all.findIndex(t => t.getAttribute('aria-selected') === 'true');
      const n = (cur + (['ArrowDown', 'ArrowRight'].includes(ev.key) ? 1 : -1) + all.length) % all.length;
      all[n].focus(); show(n, true);
    });
    show(0, false);
  }

  // Каталог
  const shelf = $('.shelf');
  if (shelf) {
    shelf.innerHTML = S.COURSES.map(c => {
      const size = (c.cover && c.cover.size) || 'std', tone = (c.cover && c.cover.tone) || 'paper';
      return `<a class="prod prod--${size}" data-kind="${c.kind}" href="course.html?id=${encodeURIComponent(c.id)}">
        <div class="cover tone-${tone}${c.photo ? ' has-photo' : ''}">
          ${c.photo ? `<img src="${esc(c.photo)}" alt="" loading="lazy" decoding="async">` : ''}
          <div class="cover__top"><span>${esc(S.KIND_LABEL[c.kind] || '')}</span><span>${esc(c.topic || '')}</span></div>
          ${c.badge && size === 'feature' ? `<span class="cover__badge">${esc(c.badge)}</span>` : ''}
          <div><p class="cover__title">${esc(c.title)}</p><div class="cover__rule"></div></div>
        </div>
        <div class="prod__info">
          <h3 class="prod__title">${esc(c.title)}</h3>
          <p class="prod__short">${esc(c.short)}</p>
          <p class="prod__meta"><span><i data-lucide="signal"></i>Сложность: ${esc(c.level)}</span></p>
          <div class="prod__foot"><span class="price">${c.priceFrom ? '<small>от </small>' : ''}${rub(c.price)}</span><span class="prod__go">Смотреть курс <i data-lucide="arrow-right"></i></span></div>
        </div>
      </a>`;
    }).join('');

    const kinds = $('.kinds');
    const count = k => k === 'all' ? S.COURSES.length : S.COURSES.filter(c => c.kind === k).length;
    kinds.innerHTML = S.KINDS.filter(k => count(k.id)).map((k, i) => `<button class="kind" role="tab" aria-selected="${i === 0}" data-kind="${k.id}">${esc(k.title)}<sup>${count(k.id)}</sup></button>`).join('');
    kinds.addEventListener('click', ev => {
      const b = ev.target.closest('.kind'); if (!b) return;
      $$('.kind', kinds).forEach(x => x.setAttribute('aria-selected', x === b));
      const k = b.dataset.kind;
      shelf.classList.toggle('filtered', k !== 'all');
      $$('.prod', shelf).forEach(p => p.classList.toggle('hide', k !== 'all' && p.dataset.kind !== k));
    });

    const B = S.BUNDLE, inc = B.includes.map(id => S.COURSES.find(c => c.id === id)).filter(Boolean);
    const sum = inc.reduce((a, c) => a + c.price, 0);
    $('#bundle').innerHTML = `<h3>${esc(B.title)}</h3><p>${esc(B.text)}</p>
      <p class="deal__list">${inc.map(c => esc(c.title)).join(', ')}</p>
      <div class="deal__foot"><span class="price">${rub(B.price)}${sum > B.price ? `<span class="old">${rub(sum)}</span>` : ''}</span>
      <a class="btn btn--dark" href="${esc(buy(B))}" target="_blank" rel="noopener">Купить в Telegram</a></div>`;
    const P = S.PERSONAL;
    $('#personal').innerHTML = `<h3>${esc(P.title)}</h3><p>${esc(P.text)}</p>
      <div class="deal__foot"><span class="price">${rub(P.price)} <small>${esc(P.unit)}</small></span>
      <a class="btn btn--line" href="${esc(buy(P))}" target="_blank" rel="noopener">Записаться на консультацию</a></div>`;
  }

  // Что умеет ИИ
  const sk = $('.skills__list');
  if (sk && S.SKILLS) sk.innerHTML = S.SKILLS.map((g, i) => `<li class="sk rv">
      <span class="sk__n">${String(i + 1).padStart(2, '0')}</span>
      <h3 class="sk__t">${esc(g.title)}</h3>
      <ul class="sk__items">${g.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    </li>`).join('');

  // Для кого
  const who = $('.who__list');
  if (who) who.innerHTML = S.AUDIENCE.map(a => `<li class="rv"><b>${esc(a.who)}</b><p>${esc(a.text)}</p></li>`).join('');

  // Отзывы: только настоящие. Пока их нет, показываем честное пустое место
  const rb = $('.reviews__body');
  if (rb) rb.innerHTML = S.REVIEWS.length
    ? S.REVIEWS.map(r => `<figure class="quote rv"><blockquote>«${esc(r.text)}»</blockquote><figcaption>${esc(r.name)}, ${esc(r.role)}</figcaption></figure>`).join('')
    : `<div class="rv-empty rv"><div class="rv-empty__q" aria-hidden="true">“</div><h3>Здесь появятся отзывы первых учеников</h3><p>Мы публикуем только настоящие отзывы, с именем и разрешением автора. Пройдёте курс? Расскажите, как всё прошло.</p></div>`;

  // Ролик в блоке работ играет без звука, только когда виден на экране
  $$('.wk__img--video video').forEach(v => {
    if (reduce) return;
    new IntersectionObserver(([en]) => { if (en.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: .35 }).observe(v);
  });

  // Крупный просмотр скриншотов в блоке работ (сайты не увеличиваются, они ведут на живой сайт)
  const lb = $('#lb');
  if (lb) {
    const lbImg = $('img', lb);
    const close = () => { if (lb.hidden) return; lb.classList.remove('on'); setTimeout(() => { lb.hidden = true; lbImg.src = ''; }, 300); if (lenis) lenis.start(); };
    $$('[data-lb]').forEach(b => b.addEventListener('click', () => {
      lbImg.src = b.dataset.lb; lbImg.alt = ($('img', b) || {}).alt || '';
      lb.hidden = false; requestAnimationFrame(() => lb.classList.add('on')); if (lenis) lenis.stop(); $('.lb__x', lb).focus();
    }));
    lb.addEventListener('click', close);
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  // Вопросы
  const acc = $('.acc');
  if (acc) {
    acc.innerHTML = S.FAQ.map(f => `<details><summary>${esc(f.q)}<span class="pm" aria-hidden="true"></span></summary><div class="a"><p class="ans">${esc(f.a)}</p></div></details>`).join('');
    // Плавное раскрытие, открыт один вопрос за раз
    const anim = (d, open) => {
      const body = $('.a', d);
      if (reduce) { d.open = open; return; }
      if (open) { d.open = true; const h = body.scrollHeight; body.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.22,.8,.24,1)' }); }
      else { const h = body.scrollHeight; body.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 380, easing: 'ease' }).onfinish = () => { d.open = false; }; }
    };
    const all = $$('details', acc);
    all.forEach(d => $('summary', d).addEventListener('click', e => {
      e.preventDefault();
      if (d.open) { anim(d, false); return; }
      all.forEach(o => { if (o !== d && o.open) anim(o, false); });
      anim(d, true);
    }));
  }

  if (window.lucide) lucide.createIcons();

  // Появление при прокрутке
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(el => {
    const sib = el.parentElement ? [...el.parentElement.children].filter(x => x.classList.contains('rv')) : [];
    el.style.setProperty('--d', Math.min(sib.indexOf(el), 4) * 0.08 + 's');
    io.observe(el);
  });

  // Ответ в примере на первом экране появляется слово за словом, один раз
  const ans = $('.sheet__answer');
  if (ans && !reduce && !touch) {
    ans.innerHTML = ans.textContent.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ');
    const ws = $$('.w', ans);
    setTimeout(() => ws.forEach((w, i) => setTimeout(() => w.classList.add('on'), i * 55)), 1100);
  }

  // Кнопка бота в Telegram в углу экрана: появляется после первого экрана, прячется на финальном блоке
  const dock = $('.dock');
  if (dock) {
    const st = { hero: true, cat: false, fin: false };
    const upd = () => { const on = !st.hero && !st.fin; dock.classList.toggle('show', on); };
    const watch = (sel, key) => { const el = $(sel); if (el) new IntersectionObserver(([e]) => { st[key] = e.isIntersecting; upd(); }).observe(el); };
    watch('.hero', 'hero'); watch('.catalog', 'cat'); watch('.final', 'fin');
  }
})();
