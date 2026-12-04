/* Уведомление о cookies. Показывается при каждой загрузке страницы (по просьбе заказчика), «Понятно» скрывает до перезагрузки. */
(function () {
  const el = document.createElement('div');
  el.className = 'ck';
  el.setAttribute('role', 'region');
  el.setAttribute('aria-label', 'Уведомление о cookies');
  el.innerHTML = '<p>Мы используем только технически необходимые cookies, чтобы сайт работал корректно. Рекламные и аналитические cookies не используются. Подробнее в <a href="privacy.html">политике конфиденциальности</a>.</p><button type="button" class="btn btn--dark btn--sm">Понятно</button>';
  el.querySelector('button').addEventListener('click', () => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); });
  const add = () => { document.body.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show'))); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', add) : add();
})();
