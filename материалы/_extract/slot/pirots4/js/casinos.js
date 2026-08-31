/* ============================================================
   ЛУЧШИЕ КАЗИНО ДЛЯ PIROTS 4 — редактируйте только этот файл
   ------------------------------------------------------------
   Блок выводится в контейнер
       <div class="casino-toplist" data-casino-toplist></div>
   в index.html (сразу после hero-блока). Список сортируется по
   полю rank, поэтому порядок объектов ниже значения не имеет.

   Казино с rank: 1 также показывается во всплывающей плашке внизу
   экрана (контейнер <div class="promo-bar" data-promo-bar>).

   Поля каждого казино:
     rank    – место в списке (1 = лучшее)
     name    – название
     logo    – путь к логотипу (папка images/casino/, размер 400×264)
     bonus   – текст бонуса
     link    – партнёрский редирект "/go/first/", "/go/second/" …
               (целевые адреса прописываются в .htaccess).
               Можно указать и полный адрес "https://…" — тогда
               кнопка станет обычной ссылкой с rel="nofollow".
     norway  – true  = показать пометку «доступно для норвежских игроков»
               false = скрыть
   ============================================================ */

window.PIROTS_CASINOS = [
  {
    rank: 1,
    name: "Vegazone",
    logo: "images/casino/casino-vegazone.webp",
    bonus: "Velkomstpakke 100 % opptil 42 000 kr + 260 gratisspinn",
    link: "/go/first/",
    norway: true
  },
  {
    rank: 2,
    name: "N1Bet",
    logo: "images/casino/casino-n1-bet.webp",
    bonus: "Velkomstpakke opptil 58 500 kr + 200 gratisspinn",
    link: "/go/second/",
    norway: true
  },
  {
    rank: 3,
    name: "Spininio",
    logo: "images/casino/casino-spininio.webp",
    bonus: "Velkomstpakke opptil 11 700 kr",
    link: "/go/third/",
    norway: true
  },
  {
    rank: 4,
    name: "Trino",
    logo: "images/casino/casino-trino.webp",
    bonus: "Velkomstpakke 400 % + 500 gratisspinn",
    link: "/go/fourth/",
    norway: true
  },
  {
    rank: 5,
    name: "GlitchSpin",
    logo: "images/casino/casino-glitch-spin.webp",
    bonus: "Velkomstpakke 320 % opptil 46 800 kr + 100 gratisspinn",
    link: "/go/fifth/",
    norway: true
  }
];

/* Тексты вокруг списка. Пустая строка — элемент не выводится. */
window.PIROTS_CASINOS_TEXT = {
  title:  "Beste casinoer for å spille Pirots 4",
  intro:  "Alle casinoene under tar imot norske spillere, tilbyr Pirots 4 fra ELK Studios og betaler ut i norske kroner.",
  medals: ["Beste valg", "2. plass", "3. plass"],   // подписи для 1, 2 и 3 места
  flag:   "Tilgjengelig for norske spillere",
  button: "Spill nå",
  terms:  "18+ | Spill ansvarlig | Bonusvilkår gjelder hos den enkelte operatør | hjelpelinjen.no",

  /* Всплывающая плашка внизу экрана с казино №1 (rank: 1).
     Появляется после того, как пользователь пролистал весь список выше. */
  promoLabel: "Anbefalt casino for Pirots 4",
  promoClose: "Lukk",

  /* Попап поверх демо-игры через demoPopupDelay секунд после запуска.
     {casino} и {bonus} заменяются данными казино с rank: 1. */
  demoPopupDelay: 60,
  demoPopup: {
    label:    "Du spiller demo",
    title:    "Klar for ekte spenning?",
    text:     "I demoen trener du bare med lekepenger. Den ekte spenningen – og de ekte gevinstene – venter hos {casino}.",
    bonus:    "{bonus}",
    button:   "Spill for ekte penger",
    continue: "Fortsett i demo"
  }
};

/* ------------------------------------------------------------
   Ниже — код отрисовки. Менять не нужно.
   ------------------------------------------------------------ */
(function () {
  'use strict';

  var FLAG_SVG =
    '<svg viewBox="0 0 22 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<rect width="22" height="16" fill="#ba0c2f"/>' +
    '<path d="M0 6h6V0h4v6h12v4H10v6H6v-6H0z" fill="#fff"/>' +
    '<path d="M0 7h7V0h2v7h13v2H9v7H7V9H0z" fill="#00205b"/></svg>';

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isExternal(link) {
    return /^https?:\/\//i.test(link || '');
  }

  function openLink(link, name) {
    if (!link) return;
    if (window.umami && typeof window.umami.track === 'function') {
      window.umami.track('click_casino', { name: name, link: link });
    }
    window.open(link, '_blank', 'noopener');
  }

  function buildButton(casino, label, className) {
    return isExternal(casino.link)
      ? '<a class="' + className + '" href="' + esc(casino.link) + '" target="_blank" rel="nofollow noopener noreferrer"><span>' + esc(label) + '</span></a>'
      : '<a class="' + className + '" role="button" tabindex="0" data-b64="' + esc(window.btoa(casino.link)) + '" data-name="' + esc(casino.name) + '"><span>' + esc(label) + '</span></a>';
  }

  function sortedCasinos() {
    return (window.PIROTS_CASINOS || []).slice().sort(function (a, b) {
      return a.rank - b.rank;
    });
  }

  function buildRow(casino, index, text) {
    var place = index + 1;
    var label = text.button || 'Spill nå';

    var medal = place <= 3 && text.medals && text.medals[index]
      ? '<span class="casino-toplist__medal">' + esc(text.medals[index]) + '</span>'
      : '';

    var button = buildButton(casino, label, index === 0 ? 'casino-toplist__btn casino-toplist__btn--top' : 'casino-toplist__btn');

    var flag = casino.norway && text.flag
      ? '<div class="casino-toplist__flag">' + FLAG_SVG + esc(text.flag) + '</div>'
      : '';

    return (
      '<div class="casino-toplist__row casino-toplist__row--' + (place <= 3 ? place : 'rest') + '">' +
        '<div class="casino-toplist__rank">' + esc(casino.rank) + '</div>' +
        '<img class="casino-toplist__logo" src="' + esc(casino.logo) + '" alt="' + esc(casino.name) + ' casino logo" width="400" height="264" loading="lazy" decoding="async">' +
        '<div class="casino-toplist__info">' +
          '<div class="casino-toplist__name">' + esc(casino.name) + medal + '</div>' +
          '<div class="casino-toplist__bonus">' + esc(casino.bonus) + '</div>' +
          flag +
        '</div>' +
        button +
      '</div>'
    );
  }

  /* Плашка внизу экрана с казино №1 */
  function renderPromoBar(bar) {
    var top = sortedCasinos()[0];
    var text = window.PIROTS_CASINOS_TEXT || {};
    if (!top) return;

    var dismissed = false;
    try { dismissed = window.sessionStorage.getItem('pirots_promo_closed') === '1'; } catch (e) {}
    if (dismissed) return;

    bar.innerHTML =
      '<div class="promo-bar__inner">' +
        '<img class="promo-bar__logo" src="' + esc(top.logo) + '" alt="' + esc(top.name) + '" width="400" height="264" loading="lazy" decoding="async">' +
        '<div class="promo-bar__info">' +
          (text.promoLabel ? '<span class="promo-bar__label">' + esc(text.promoLabel) + '</span>' : '') +
          '<span class="promo-bar__name">' + esc(top.name) + '</span>' +
          '<span class="promo-bar__bonus">' + esc(top.bonus) + '</span>' +
        '</div>' +
        buildButton(top, text.button || 'Spill nå', 'promo-bar__btn') +
        '<button type="button" class="promo-bar__close" aria-label="' + esc(text.promoClose || 'Lukk') + '">&times;</button>' +
      '</div>';

    var toplist = document.querySelector('[data-casino-toplist]');
    var ticking = false;

    function setVisible(show) {
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      document.body.classList.toggle('promo-bar-open', show);
    }

    function update() {
      // Показываем только после того, как весь список казино ушёл за верх экрана
      var show = toplist
        ? toplist.getBoundingClientRect().bottom <= 0
        : window.scrollY > window.innerHeight * 0.5;
      setVisible(show);
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { update(); ticking = false; });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();

    bar.querySelector('.promo-bar__close').addEventListener('click', function () {
      setVisible(false);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      try { window.sessionStorage.setItem('pirots_promo_closed', '1'); } catch (e) {}
    });
  }

  /* Попап с оффером поверх демо-игры (таймер — в main.js) */
  function renderDemoPopup(box) {
    var top = sortedCasinos()[0];
    var text = window.PIROTS_CASINOS_TEXT || {};
    var p = text.demoPopup;
    if (!top || !p) return;

    function fill(s) {
      return esc(String(s || '').replace('{casino}', top.name).replace('{bonus}', top.bonus));
    }

    box.setAttribute('data-delay', text.demoPopupDelay || 60);
    box.innerHTML =
      '<div class="demo-popup__card" role="dialog" aria-label="' + fill(p.title) + '">' +
        '<button type="button" class="demo-popup__close" data-popup-close aria-label="' + esc(text.promoClose || 'Lukk') + '">&times;</button>' +
        '<img class="demo-popup__logo" src="' + esc(top.logo) + '" alt="' + esc(top.name) + '" width="400" height="264" loading="lazy" decoding="async">' +
        (p.label ? '<span class="demo-popup__label">' + fill(p.label) + '</span>' : '') +
        '<h3 class="demo-popup__title">' + fill(p.title) + '</h3>' +
        '<p class="demo-popup__text">' + fill(p.text) + '</p>' +
        (p.bonus ? '<p class="demo-popup__bonus">' + fill(p.bonus) + '</p>' : '') +
        buildButton(top, p.button || text.button || 'Spill nå', 'demo-popup__btn') +
        '<button type="button" class="demo-popup__continue" data-popup-close>' + fill(p.continue || 'Fortsett i demo') + '</button>' +
      '</div>';
  }

  function render(container) {
    var list = sortedCasinos();
    var text = window.PIROTS_CASINOS_TEXT || {};
    var rows = '';

    for (var i = 0; i < list.length; i++) rows += buildRow(list[i], i, text);

    container.innerHTML =
      (text.title ? '<h2 class="casino-toplist__title">' + esc(text.title) + '</h2>' : '') +
      (text.intro ? '<p class="casino-toplist__intro">' + esc(text.intro) + '</p>' : '') +
      '<div class="casino-toplist__list">' + rows + '</div>' +
      (text.terms ? '<p class="casino-toplist__terms">' + esc(text.terms) + '</p>' : '');
  }

  function init() {
    var containers = document.querySelectorAll('[data-casino-toplist]');
    for (var i = 0; i < containers.length; i++) render(containers[i]);

    var bar = document.querySelector('[data-promo-bar]');
    if (bar) renderPromoBar(bar);

    var popup = document.querySelector('[data-demo-popup]');
    if (popup) renderDemoPopup(popup);

    /* Клики обрабатывает глобальный обработчик [data-b64] в main.js */
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
