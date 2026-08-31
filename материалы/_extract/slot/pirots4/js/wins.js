/* ============================================================
   ПОСЛЕДНИЕ ВЫИГРЫШИ В PIROTS 4 — редактируйте только верхнюю часть
   ------------------------------------------------------------
   Блок выводится в контейнер
       <div class="recent-wins" data-recent-wins></div>
   (сразу после списка казино). Выигрыши генерируются случайно:
   ник (видны первые символы, остальное закрыто), сумма в кронах,
   казино из js/casinos.js и время. Новая строка появляется
   сверху через случайный интервал, самая старая уходит снизу.
   ============================================================ */

window.PIROTS_WINS = {
  title:    "Siste gevinster i Pirots 4",
  live:     "Live",

  count:    5,            // сколько строк показывать
  interval: [9, 20],      // пауза между новыми выигрышами, секунды (от–до)
  amount:   [180, 64000], // диапазон суммы выигрыша, kr (маленькие суммы выпадают чаще)
  currency: "kr",

  /* Ники: показываются первые visibleChars символов, дальше mask */
  names: [
    "Kristian", "Ida", "Lars", "Silje", "Henrik", "Marte", "Jonas", "Emilie",
    "Anders", "Nora", "Magnus", "Thea", "Sander", "Ingrid", "Mathias", "Frida",
    "Oskar", "Maja", "Eirik", "Sofie", "Tobias", "Hanna", "Espen", "Vilde",
    "Martin", "Tiril", "Aksel", "Linnea", "Simen", "Amalie", "Petter", "Julie"
  ],
  visibleChars: 3,
  mask:         "****",

  wonText:    "vant",                 // «Kri**** vant 12 450 kr»
  atText:     "hos",                  // «hos Vegazone»
  justNow:    "akkurat nå",
  minutesAgo: "for {n} min siden",

  /* Вес казино при случайном выборе по месту в списке (1-е чаще всего) */
  casinoWeights: [4, 2, 1, 1, 1]
};

/* ------------------------------------------------------------
   Ниже — код. Менять не нужно.
   ------------------------------------------------------------ */
(function () {
  'use strict';

  var AVATAR_VARIANTS = 4;

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function rand(min, max) { return min + Math.random() * (max - min); }
  function randInt(min, max) { return Math.floor(rand(min, max + 1)); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  function formatAmount(n, currency) {
    var s = String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); // 12 450
    return s + '\u00a0' + currency;
  }

  function randomAmount(range) {
    var min = range[0], max = range[1];
    var r = Math.pow(Math.random(), 2.6);            // перекос в сторону небольших сумм
    var value = min + (max - min) * r;
    var step = value < 1000 ? 10 : value < 10000 ? 50 : 100;
    return Math.max(min, Math.round(value / step) * step);
  }

  function maskNick(name, visible, mask) {
    var nick = Math.random() < 0.45 ? name + randInt(10, 99) : name;
    return nick.slice(0, visible) + mask;
  }

  function pickCasino(cfg) {
    var list = (window.PIROTS_CASINOS || []).slice().sort(function (a, b) { return a.rank - b.rank; });
    if (!list.length) return null;
    var weights = cfg.casinoWeights || [];
    var total = 0, i;
    for (i = 0; i < list.length; i++) total += weights[i] || 1;
    var roll = Math.random() * total;
    for (i = 0; i < list.length; i++) {
      roll -= weights[i] || 1;
      if (roll <= 0) return list[i];
    }
    return list[list.length - 1];
  }

  function makeWin(cfg, minutesAgo) {
    var name = pick(cfg.names || ['Spiller']);
    return {
      initial: name.charAt(0).toUpperCase(),
      variant: 1 + (name.length % AVATAR_VARIANTS),
      nick: maskNick(name, cfg.visibleChars || 3, cfg.mask || '****'),
      amount: randomAmount(cfg.amount || [100, 50000]),
      casino: pickCasino(cfg),
      time: Date.now() - minutesAgo * 60000
    };
  }

  function timeLabel(cfg, ts) {
    var mins = Math.floor((Date.now() - ts) / 60000);
    if (mins < 1) return cfg.justNow || 'akkurat nå';
    return (cfg.minutesAgo || 'for {n} min siden').replace('{n}', mins);
  }

  function casinoHtml(casino, cfg) {
    if (!casino) return '';
    var logo = casino.logo
      ? '<img src="' + esc(casino.logo) + '" alt="' + esc(casino.name) + ' casino logo" width="400" height="264" loading="lazy" decoding="async">'
      : '';
    var link = casino.link || '';
    var inner = logo + esc(casino.name);
    var anchor = /^https?:\/\//i.test(link)
      ? '<a class="recent-wins__casino" href="' + esc(link) + '" target="_blank" rel="nofollow noopener noreferrer">' + inner + '</a>'
      : '<a class="recent-wins__casino" role="button" tabindex="0" data-b64="' + esc(window.btoa(link)) + '" data-name="' + esc(casino.name) + '">' + inner + '</a>';
    return '<span class="recent-wins__meta">' + esc(cfg.atText || 'hos') + ' ' + anchor + '</span>';
  }

  function itemHtml(win, cfg) {
    return (
      '<span class="recent-wins__avatar recent-wins__avatar--' + win.variant + '">' + esc(win.initial) + '</span>' +
      '<span class="recent-wins__body">' +
        '<span class="recent-wins__line"><strong class="recent-wins__nick">' + esc(win.nick) + '</strong> ' +
          esc(cfg.wonText || 'vant') + ' <strong class="recent-wins__amount">' + esc(formatAmount(win.amount, cfg.currency || 'kr')) + '</strong></span>' +
        casinoHtml(win.casino, cfg) +
      '</span>' +
      '<span class="recent-wins__time">' + esc(timeLabel(cfg, win.time)) + '</span>'
    );
  }

  function init() {
    var box = document.querySelector('[data-recent-wins]');
    var cfg = window.PIROTS_WINS;
    if (!box || !cfg) return;

    var count = cfg.count || 5;
    var wins = [];
    var spread = 0;
    for (var i = 0; i < count; i++) {
      spread += i === 0 ? randInt(0, 2) : randInt(2, 7);
      wins.push(makeWin(cfg, spread));
    }

    box.innerHTML =
      '<div class="recent-wins__box">' +
        '<div class="recent-wins__head">' +
          '<span class="recent-wins__live"><span class="recent-wins__dot"></span>' + esc(cfg.live || 'Live') + '</span>' +
          '<span class="recent-wins__title">' + esc(cfg.title || '') + '</span>' +
        '</div>' +
        '<ul class="recent-wins__list"></ul>' +
      '</div>';

    var list = box.querySelector('.recent-wins__list');

    function render() {
      list.innerHTML = '';
      for (var j = 0; j < wins.length; j++) {
        var li = document.createElement('li');
        li.className = 'recent-wins__item';
        li.innerHTML = itemHtml(wins[j], cfg);
        list.appendChild(li);
      }
    }

    function refreshTimes() {
      var times = list.querySelectorAll('.recent-wins__time');
      for (var j = 0; j < times.length && j < wins.length; j++) times[j].textContent = timeLabel(cfg, wins[j].time);
    }

    function addWin() {
      wins.unshift(makeWin(cfg, 0));
      if (wins.length > count) wins.length = count;

      var li = document.createElement('li');
      li.className = 'recent-wins__item is-new';
      li.innerHTML = itemHtml(wins[0], cfg);
      list.insertBefore(li, list.firstChild);
      while (list.children.length > count) list.removeChild(list.lastChild);
      refreshTimes();
    }

    function schedule() {
      var range = cfg.interval || [10, 20];
      setTimeout(function () {
        if (!document.hidden) addWin();   // в скрытой вкладке не накапливаем
        else refreshTimes();
        schedule();
      }, rand(range[0], range[1]) * 1000);
    }

    render();
    schedule();
    setInterval(refreshTimes, 30000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
