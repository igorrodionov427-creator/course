/* ИИ просто: главная. Все тексты и курсы в data.js */
(function () {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rub = n => n === 0 ? 'Бесплатно' : n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽';
  const ico = (n, cls = '') => `<svg class="i ${cls}"><use href="#i-${n}"/></svg>`;
  const html = document.documentElement;
  // Анимации показываем всегда: в Windows с выключенными «эффектами анимации» браузер просит их убрать, а сайт без них выглядит мёртвым
  const reduce = false;
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
  if (reduce) html.classList.add('reduce');
  const byId = id => S.COURSES.find(c => c.id === id);
  // Обложка-книга курса
  const book = (c, alt) => `<span class="book"${alt ? ` role="img" aria-label="Обложка курса «${esc(c.title)}»"` : ''}><img src="${esc(c.photo)}" alt="" loading="lazy" decoding="async" width="855" height="1200"><span class="book__top"><span>${esc(S.KIND_LABEL[c.kind] || '')}</span><b>${c.price === 0 ? 'Бесплатно' : esc(c.topic || '')}</b></span><span class="book__title">${esc(c.title)}</span></span>`;
  const buy = x => x.checkoutUrl || (S.CONTACTS.bot + '?start=c_' + encodeURIComponent(x.id));

  // Контакты: пустые ссылки прячем
  $$('[data-contact]').forEach(a => {
    const k = a.dataset.contact, v = S.CONTACTS[k];
    if (!v) { a.remove(); return; }
    if (k === 'email') { a.href = 'mailto:' + v; a.textContent = v; } else if (k === 'phone') { a.href = 'tel:' + v; if (!a.children.length) a.textContent = v.replace(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/, '+7 $1 $2-$3-$4'); }
    else { a.href = v; a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('.js-year').forEach(y => y.textContent = new Date().getFullYear());

  // Шапка
  const hdr = $('.hdr');
  const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Плавная прокрутка на компьютере
  const lenis = window.__lenis || null;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute('href'); if (id === '#') return;
    const t = id === '#top' ? document.body : document.querySelector(id); if (!t) return;
    e.preventDefault(); setMenu(false);
    window.smoothTo(t === document.body ? 0 : t, id);
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
  });

  // Мобильное меню
  const burger = $('.burger');
  function setMenu(open) {
    html.classList.toggle('nav-open', open); document.body.classList.toggle('nav-open', open);
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('nav-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Печать текста по буквам
  const typeIn = (el, text, speed = 22) => new Promise(res => {
    if (reduce) { el.textContent = text; return res(); }
    el.textContent = ''; el.classList.add('caret'); let i = 0;
    const step = () => { i += 1 + (Math.random() < .25 ? 1 : 0); el.textContent = text.slice(0, i); if (i < text.length) el._t = setTimeout(step, speed); else { el.classList.remove('caret'); res(); } };
    step();
  });
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

  // ===== Первый экран =====
  requestAnimationFrame(() => setTimeout(() => html.classList.add('ready'), 60));
  (async () => {
    const q = $('.js-type'), after = $('.js-after'), gen = $('.js-gen'), steps = $$('.js-steps li');
    if (!q) return;
    after.style.visibility = 'hidden';
    await wait(900); await typeIn(q, q.dataset.text, 26);
    await wait(450); after.style.visibility = ''; after.classList.add('swap');
    gen.classList.add('on');
    $$('.stage .js-bars').forEach(b => b.classList.add('on'));
    for (const li of steps) { await wait(650); li.classList.add('ok'); }
  })();
  // Лёгкий параллакс композиции за мышью
  const stage = $('.stage');
  if (stage && !touch && !reduce) {
    const layers = $$('.st', stage).map((el, i) => ({ el, k: [10, 18, 26, 22, 14][i] || 12 }));
    let raf = 0, mx = 0, my = 0;
    addEventListener('mousemove', e => {
      mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (scrollY > innerHeight) return; layers.forEach(({ el, k }) => { el.style.translate = `${(-mx * k).toFixed(1)}px ${(-my * k).toFixed(1)}px`; }); });
    }, { passive: true });
  }

  // ===== Демонстрация задач =====
  const tabs = $('.demo__tabs'), win = $('.demo__win');
  if (tabs && S.EXAMPLES) {
    tabs.innerHTML = S.EXAMPLES.map((e, i) => `<button class="demo__tab" type="button" role="tab" id="ex-${i}" aria-selected="${i === 0}" data-i="${i}">${esc(e.tab)}</button>`).join('');
    const ask = $('.demo__ask', win), ans = $('.demo__answer', win);
    let run = 0;
    const show = async (i, anim) => {
      const e = S.EXAMPLES[i], my = ++run;
      $$('.demo__tab', tabs).forEach(t => t.setAttribute('aria-selected', t.dataset.i == i));
      win.setAttribute('aria-labelledby', 'ex-' + i);
      clearTimeout(ask._t); clearTimeout(ans._t);
      ask.textContent = e.ask; ask.classList.remove('swap'); void ask.offsetWidth; ask.classList.add('swap');
      if (!anim || reduce) { ans.innerHTML = ''; const d = document.createElement('div'); d.className = 'msg msg--ai'; d.textContent = e.answer; ans.append(d); return; }
      ans.innerHTML = '<div class="typing" aria-hidden="true"><i></i><i></i><i></i></div>';
      await wait(800); if (my !== run) return;
      const d = document.createElement('div'); d.className = 'msg msg--ai'; ans.innerHTML = ''; ans.append(d);
      await typeIn(d, e.answer, 9);
    };
    let touched = false;
    tabs.addEventListener('click', ev => { const t = ev.target.closest('.demo__tab'); if (t) { touched = true; show(+t.dataset.i, true); } });
    tabs.addEventListener('keydown', ev => {
      if (!['ArrowLeft', 'ArrowRight'].includes(ev.key)) return;
      ev.preventDefault();
      const all = $$('.demo__tab', tabs), cur = all.findIndex(t => t.getAttribute('aria-selected') === 'true');
      const n = (cur + (ev.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length;
      touched = true; all[n].focus(); show(n, true);
    });
    show(0, false);
    // первый показ с печатью, когда блок впервые виден
    new IntersectionObserver(([en], o) => { if (en.isIntersecting) { o.disconnect(); if (!touched) show(0, true); } }, { threshold: .4 }).observe(win);
  }

  // Полный список тем
  const tg = $('.topics__grid');
  if (tg && S.SKILLS) tg.innerHTML = S.SKILLS.map((g, i) => `<li><h4><span>${String(i + 1).padStart(2, '0')}</span>${esc(g.title)}</h4><ul>${g.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></li>`).join('');

  // Копирование готового запроса
  const cp = $('.js-copy');
  if (cp) cp.addEventListener('click', async () => {
    const t = $('.js-prompt').textContent, lab = $('span', cp);
    try { await navigator.clipboard.writeText(t); lab.textContent = 'Скопировано'; } catch (e) { lab.textContent = 'Выделите текст'; }
    setTimeout(() => lab.textContent = 'Копировать', 1800);
  });

  // ===== Для кого =====
  const wTabs = $('.who__tabs'), wPanel = $('.who__panel');
  if (wTabs && S.PERSONAS) {
    const icons = { biz: 'brief', pro: 'laptop', new: 'sprout', art: 'palette', life: 'home' };
    wTabs.innerHTML = S.PERSONAS.map((p, i) => `<button class="who__tab" type="button" role="tab" id="wt-${p.id}" aria-selected="${i === 0}" data-i="${i}"><span>${ico(icons[p.id] || 'spark')}</span>${esc(p.tab)}</button>`).join('');
    const render = (i, anim) => {
      const p = S.PERSONAS[i];
      $$('.who__tab', wTabs).forEach(t => t.setAttribute('aria-selected', t.dataset.i == i));
      wPanel.dataset.tone = p.id; wPanel.setAttribute('aria-labelledby', 'wt-' + p.id);
      wPanel.innerHTML = `<div class="who__body ${anim ? 'swap' : ''}">
          <h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>
          <ul class="who__tasks">${p.tasks.map(t => `<li>${ico('check')}${esc(t)}</li>`).join('')}</ul>
          <div class="who__courses"><span>Начните с курсов:</span>${p.courses.map(byId).filter(Boolean).map(c => `<a class="who__course" href="course.html?id=${encodeURIComponent(c.id)}"><img src="${esc(c.photo)}" alt="" loading="lazy">${esc(c.title)}</a>`).join('')}</div>
        </div>
        <div class="who__visual${anim ? ' swap' : ''}">${p.book && byId(p.book) ? book(byId(p.book), true) : `<img src="${esc(p.img)}" alt="${esc(p.imgAlt || '')}" loading="lazy">`}</div>`;
    };
    wTabs.addEventListener('click', e => { const t = e.target.closest('.who__tab'); if (t) render(+t.dataset.i, !reduce); });
    wTabs.addEventListener('keydown', ev => {
      if (!['ArrowLeft', 'ArrowRight'].includes(ev.key)) return;
      ev.preventDefault();
      const all = $$('.who__tab', wTabs), cur = all.findIndex(t => t.getAttribute('aria-selected') === 'true');
      const n = (cur + (ev.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length;
      all[n].focus(); render(n, !reduce);
    });
    render(0, false);
  }

  // ===== Каталог =====
  const shelf = $('.shelf');
  if (shelf) {
    const LV = { 'С нуля': 'С нуля', 'Начальный': 'Начальный', 'Средний': 'Средний', 'Продвинутый': 'Продвинутый' };
    const card = c => `<a class="prod rv" href="course.html?id=${encodeURIComponent(c.id)}" aria-label="${esc(c.title)}: подробнее">
        <div class="prod__cover">${book(c)}</div>
        <div class="prod__body">
          <div class="prod__tags"><span class="pill ${c.price === 0 ? 'pill--lime' : ''}">${esc(S.KIND_LABEL[c.kind] || '')}</span><span class="pill">${ico('bolt')}${esc(LV[c.level] || c.level)}</span>${c.badge ? `<span class="pill pill--dark">${esc(c.badge)}</span>` : ''}</div>
          <h3 class="prod__title">${esc(c.title)}</h3>
          <p class="prod__short">${esc(c.short)}</p>
          <ul class="prod__learn">${(c.learn || []).slice(0, 3).map(l => `<li>${ico('check')}${esc(l)}</li>`).join('')}</ul>
          <div class="prod__foot"><span class="price">${c.priceFrom ? '<small>от </small>' : ''}${rub(c.price)}</span><span class="prod__go">Подробнее<span>${ico('go')}</span></span></div>
        </div>
      </a>`;
    const secs = S.SECTIONS.map(g => ({ ...g, list: g.ids.filter(id => id !== 'free-start').map(byId).filter(Boolean) }));
    shelf.innerHTML = secs.map(g => `<div class="shelf__sec" id="sec-${g.id}">
      <div class="shelf__head rv"><h3>${esc(g.title)}<small>${g.list.length}</small></h3><p>${esc(g.text)}</p></div>
      <div class="shelf__grid">${g.list.map(card).join('')}</div></div>`).join('');

    const nav = $('.cat__nav');
    const short = { start: 'С чего начать', work: 'Работа и бизнес', create: 'Творчество', pro: 'Продвинутым' };
    nav.innerHTML = `<a href="#free">Бесплатно <small>0 ₽</small></a>` + secs.map(g => `<a href="#sec-${g.id}">${esc(short[g.id] || g.title)} <small>${g.list.length}</small></a>`).join('');
    const navLinks = $$('a', nav);
    const targets = navLinks.map(a => $(a.getAttribute('href')));
    const spy = () => {
      const y = innerHeight * .35; let cur = -1;
      targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < y) cur = i; });
      navLinks.forEach((a, i) => a.classList.toggle('on', i === cur));
    };
    addEventListener('scroll', spy, { passive: true }); spy();

    // Бесплатный курс крупно
    const F = byId('free-start');
    if (F) $('#free').innerHTML = `<div class="free__body">
        <span class="pill pill--lime" style="align-self:flex-start">${ico('spark')}Начните отсюда, бесплатно</span>
        <h3>${esc(F.title)}</h3>
        <p>${esc(F.short)}</p>
        <ul class="free__list">${F.learn.map(l => `<li>${ico('check')}${esc(l)}</li>`).join('')}</ul>
        <div class="free__cta">
          <a class="btn btn--lime" href="${esc(F.checkoutUrl)}" target="_blank" rel="noopener">${ico('tg')}Получить бесплатно в Telegram</a>
          <a class="btn btn--glass" href="course.html?id=free-start">Подробнее о курсе</a>
        </div>
      </div>
      <div class="free__vis"><span class="free__price">0 ₽</span>${book(F, true)}</div>`;

    const B = S.BUNDLE, inc = B.includes.map(byId).filter(Boolean);
    const sum = inc.reduce((a, c) => a + c.price, 0);
    $('#bundle').innerHTML = `<span class="pill pill--lime" style="align-self:flex-start">Выгоднее всего</span><h3>${esc(B.title)}</h3><p>${esc(B.text)}</p>
      <ul class="deal__list">${inc.map(c => `<li>${esc(c.title)}</li>`).join('')}</ul>
      <div class="deal__foot"><span class="price">${rub(B.price)}${sum > B.price ? `<span class="old">${rub(sum)}</span>` : ''}</span>
      <a class="btn btn--lime" href="${esc(B.checkoutUrl || S.CONTACTS.bot)}" target="_blank" rel="noopener">${ico('tg')}Купить в Telegram</a></div>`;
    const P = S.PERSONAL;
    $('#personal').innerHTML = `<span class="pill pill--dark" style="align-self:flex-start">${ico('cam')}По видеосвязи</span><h3>${esc(P.title)}</h3><p>${esc(P.text)}</p>
      <p class="deal__tip">${ico('spark')}Совет: берите курс и одну консультацию. На созвоне доделаем то, что не получилось самому.</p>
      <div class="deal__foot"><span class="price">${rub(P.price)} <small>${esc(P.unit)}</small></span>
      <a class="btn btn--dark" href="${esc(P.checkoutUrl || S.CONTACTS.order)}" target="_blank" rel="noopener">Записаться</a></div>`;
    const C = S.CUSTOM, ce = $('#custom');
    if (C && ce) ce.innerHTML = `<div class="custom__l"><span class="pill pill--lime" style="align-self:flex-start">${ico('spark')}Индивидуально</span><h3>${esc(C.title)}</h3><p>${esc(C.text)}</p></div>
      <div class="custom__r"><ul class="custom__list">${C.points.map(x => `<li>${ico('check')}${esc(x)}</li>`).join('')}</ul>
      <div class="deal__foot"><span class="price">${esc(C.price)}</span>
      <a class="btn btn--lime" href="${esc(C.checkoutUrl || S.CONTACTS.bot)}" target="_blank" rel="noopener">${ico('tg')}Обсудить в боте</a></div></div>`;
  }

  // ===== Работы: фильтр =====
  const wf = $('.wk__filters');
  if (wf) {
    const items = $$('.wk');
    const types = [['all', 'Все'], ['site', 'Сайты'], ['video', 'Видео'], ['app', 'Программы'], ['bot', 'Боты']];
    wf.innerHTML = types.map(([k, t], i) => `<button class="wk__f" type="button" data-f="${k}" aria-pressed="${i === 0}">${t}<small>${k === 'all' ? items.length : items.filter(x => x.dataset.type === k).length}</small></button>`).join('');
    wf.addEventListener('click', e => {
      const b = e.target.closest('.wk__f'); if (!b) return;
      const f = b.dataset.f;
      $$('.wk__f', wf).forEach(x => x.setAttribute('aria-pressed', x === b));
      items.forEach(x => { const on = f === 'all' || x.dataset.type === f; x.classList.toggle('hide', !on); if (on && !reduce) { x.classList.remove('swap'); void x.offsetWidth; x.classList.add('swap'); } x.classList.add('in'); });
    });
  }

  // Ролики играют без звука, только когда видны
  $$('video').forEach(v => {
    if (reduce) return;
    new IntersectionObserver(([en]) => { if (en.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }, { threshold: .35 }).observe(v);
  });

  // Лайтбокс
  const lb = $('#lb');
  if (lb) {
    const lbImg = $('img', lb);
    let last = null;
    const close = () => { if (lb.hidden) return; lb.classList.remove('on'); setTimeout(() => { lb.hidden = true; lbImg.src = ''; }, 300); if (lenis) lenis.start(); if (last) last.focus(); };
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-lb]'); if (!b) return;
      last = b; lbImg.src = b.dataset.lb; lbImg.alt = ($('img', b) || {}).alt || '';
      lb.hidden = false; requestAnimationFrame(() => lb.classList.add('on')); if (lenis) lenis.stop(); $('.lb__x', lb).focus();
    });
    lb.addEventListener('click', close);
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  // ===== Вопросы =====
  const acc = $('.acc');
  if (acc) {
    acc.innerHTML = S.FAQ.map(f => `<details class="rv"><summary>${esc(f.q)}<span class="pm" aria-hidden="true"></span></summary><div class="a"><p class="ans">${esc(f.a)}</p></div></details>`).join('');
    const anim = (d, open) => {
      const body = $('.a', d);
      if (reduce) { d.open = open; return; }
      if (open) { d.open = true; const h = body.scrollHeight; body.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
      else { const h = body.scrollHeight; body.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'ease' }).onfinish = () => { d.open = false; }; }
    };
    const all = $$('details', acc);
    all.forEach(d => $('summary', d).addEventListener('click', e => {
      e.preventDefault();
      if (d.open) { anim(d, false); return; }
      all.forEach(o => { if (o !== d && o.open) anim(o, false); });
      anim(d, true);
    }));
  }

  // Появление при прокрутке (с лесенкой внутри одного ряда)
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    $$('.js-bars', e.target).forEach(b => b.classList.add('on'));
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => {
    const sib = [...el.parentElement.children].filter(x => x.classList.contains('rv'));
    el.style.setProperty('--d', Math.min(sib.indexOf(el), 5) * 0.07 + 's');
    io.observe(el);
  });

  // Кнопка Telegram внизу: после первого экрана, кроме финала и подвала
  const dock = $('.dock');
  if (dock) {
    const st = { hero: true, fin: false, ftr: false };
    const upd = () => dock.classList.toggle('show', !st.hero && !st.fin && !st.ftr);
    const watch = (sel, key) => { const el = $(sel); if (el) new IntersectionObserver(([e]) => { st[key] = e.isIntersecting; upd(); }).observe(el); };
    watch('.hero', 'hero'); watch('.final', 'fin'); watch('.ftr', 'ftr');
  }

  // Активный пункт меню
  const navA = $$('.nav a');
  const secs = navA.map(a => $(a.getAttribute('href')));
  addEventListener('scroll', () => {
    let cur = -1; secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    navA.forEach((a, i) => a.classList.toggle('on', i === cur));
  }, { passive: true });
})();
