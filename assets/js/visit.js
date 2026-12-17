/* Уведомление владельцу о просмотре страницы (Telegram через Cloudflare Worker).
   Ничего не хранит в браузере (без cookie/localStorage). IP сам скрипт не отправляет: его видит Worker из заголовков Cloudflare.
   Работает только на ii-prosto.ru; для проверки — добавить ?visit-test к адресу. */
(function () {
  var ENDPOINT = 'https://ii-prosto-visit.igorrodionov427.workers.dev/';
  var HOSTS = ['ii-prosto.ru', 'www.ii-prosto.ru'];

  var q = new URLSearchParams(location.search);
  var test = q.has('visit-test');
  if (HOSTS.indexOf(location.hostname) < 0 && !test) return;

  // Локальная проверка: ?visit-test=http://127.0.0.1:8787 (только с localhost и только на localhost)
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var over = q.get('visit-test');
  if (local && over && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(over)) ENDPOINT = over;

  var ua = navigator.userAgent || '';
  if (navigator.webdriver || /bot|crawl|spider|slurp|headless|lighthouse|google|yandex|bing|curl|python|wget|preview/i.test(ua)) return;

  function from() {
    var r = document.referrer;
    if (!r) return 'напрямую';
    var u;
    try { u = new URL(r); } catch (e) { return 'напрямую'; }
    if (u.hostname === location.hostname) return 'перешёл со страницы ' + (u.pathname || '/');
    var h = u.hostname.replace(/^www\./, '');
    var map = [
      [/(^|\.)google\./, 'Google'], [/(^|\.)(yandex|ya)\.(ru|com|by|kz)$/, 'Яндекс'], [/(^|\.)dzen\.ru$/, 'Дзен'],
      [/(^|\.)(t\.me|telegram\.org|web\.telegram\.org)$/, 'Telegram'], [/(^|\.)(vk\.com|vk\.ru|m\.vk\.com)$/, 'ВКонтакте'],
      [/(^|\.)(chatgpt\.com|chat\.openai\.com|openai\.com)$/, 'ChatGPT'], [/(^|\.)bing\.com$/, 'Bing'],
      [/(^|\.)mail\.ru$/, 'Mail.ru'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'], [/(^|\.)tiktok\.com$/, 'TikTok'],
      [/(^|\.)(instagram\.com|l\.instagram\.com)$/, 'Instagram'], [/(^|\.)perplexity\.ai$/, 'Perplexity'], [/(^|\.)voriq\.ru$/, 'voriq.ru']
    ];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(h)) return map[i][1];
    return h;
  }

  function os() {
    if (/iPhone|iPad|iPod/.test(ua)) return 'iOS';
    if (/Android/.test(ua)) return 'Android';
    if (/Windows/.test(ua)) return 'Windows';
    if (/Mac OS X|Macintosh/.test(ua)) return navigator.maxTouchPoints > 1 ? 'iPadOS' : 'macOS';
    if (/CrOS/.test(ua)) return 'ChromeOS';
    if (/Linux/.test(ua)) return 'Linux';
    return 'другая ОС';
  }

  var mobile = /Mobi|Android|iPhone|iPod/i.test(ua) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 768);
  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}

  var data = {
    title: document.title,
    url: location.href.replace(/([?&])visit-test(=[^&]*)?&?/, '$1').replace(/[?&]$/, ''),
    from: from(),
    device: mobile ? 'phone' : 'pc',
    os: os(),
    screen: screen.width + '×' + screen.height,
    lang: navigator.language || '',
    tz: tz,
    test: test
  };

  setTimeout(function () {
    try {
      fetch(ENDPOINT, {
        method: 'POST',
        mode: 'cors',
        keepalive: true,
        credentials: 'omit',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify(data)
      }).catch(function () {});
    } catch (e) {}
  }, 1500);
})();
