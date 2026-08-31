/* ------------------------------------------------------------------
   Партнёрские ссылки: цель хранится как base64 в data-b64.
   Путь по умолчанию настраивается в .htaccess (/go/reg/).
------------------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', function () {
  function openAff(el) {
    var b64 = el.getAttribute('data-b64');
    if (!b64) return;
    var url;
    try { url = window.atob(b64); } catch (e) { return; }
    if (typeof window.umami?.track === 'function') {
      window.umami.track('click_ref', { url: url, label: (el.textContent || '').trim().slice(0, 40) });
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-b64]') : null;
    if (!el) return;
    e.preventDefault();
    openAff(el);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var el = e.target && e.target.closest ? e.target.closest('[data-b64]') : null;
    if (!el || el.tagName === 'BUTTON') return;
    e.preventDefault();
    openAff(el);
  });
});

// ---------------------------------------------------------------
// Hero background + demo game modal (hero button and the
// "Spill demo" buttons of the other games in the series)
// ---------------------------------------------------------------
document.addEventListener('DOMContentLoaded', function () {
  const modal = document.querySelector('.game-modal');
  const playBtn = document.querySelector('.play-btn');
  const demoButtons = Array.from(document.querySelectorAll('[data-demo]'));
  const popup = modal ? modal.querySelector('[data-demo-popup]') : null;
  let popupTimer = null;

  function isMobileDevice() {
    const ua = navigator.userAgent || '';
    if (/Android|iPhone|iPad|iPod|Mobile|IEMobile|Opera Mini/i.test(ua)) return true;
    // iPadOS 13+ reports a desktop (Macintosh) UA but has a multi-touch screen
    if (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua)) return true;
    return window.innerWidth <= 768;
  }

  function buildDemoUrl(url, device) {
    if (/[?&]device=/.test(url)) {
      return url.replace(/([?&]device=)[^&]*/, '$1' + device);
    }
    return url + (url.indexOf('?') > -1 ? '&' : '?') + 'device=' + device;
  }

  function openRefLink() {
    const refBtn = document.querySelector('.btn-yellow');
    if (!refBtn) return;
    const hasRefAttr = Array.from(refBtn.attributes).some((a) => a.name.startsWith('data-v-'));
    if (!hasRefAttr) return;

    /* eslint-disable-next-line no-undef -- substituted at HTML build time */
    const REF_PATH = "/go/reg";
    const refPathBase = String(REF_PATH || '').replace(/\/+$/, '');
    const targetUrl = refPathBase ? `${refPathBase}/` : '/';
    window.open(targetUrl, '_blank');
  }

  function showPopup() {
    if (!popup || !popup.innerHTML.trim() || !modal.classList.contains('active')) return;
    popup.classList.add('is-visible');
    popup.setAttribute('aria-hidden', 'false');
    if (typeof window.umami?.track === 'function') window.umami.track('demo_popup_shown');
  }

  function hidePopup() {
    if (popupTimer) {
      clearTimeout(popupTimer);
      popupTimer = null;
    }
    if (!popup) return;
    popup.classList.remove('is-visible');
    popup.setAttribute('aria-hidden', 'true');
  }

  function openDemo(baseUrl, gameName) {
    if (!modal) {
      openRefLink();
      return;
    }

    const iframe = modal.querySelector('iframe');
    const device = isMobileDevice() ? 'mobile' : 'desktop';

    if (baseUrl) iframe.setAttribute('src', buildDemoUrl(baseUrl, device));

    modal.classList.add('active');
    document.body.classList.add('modal-open');

    // Offer popup N seconds after the demo starts (delay set by casinos.js)
    hidePopup();
    if (popup && popup.innerHTML.trim()) {
      const delay = parseInt(popup.getAttribute('data-delay'), 10) || 60;
      popupTimer = setTimeout(showPopup, delay * 1000);
    }

    if (typeof window.umami?.track === 'function') {
      window.umami.track('open_demo', { device, game: gameName || 'pirots4' });
    }
  }

  function closeDemo() {
    if (!modal || !modal.classList.contains('active')) return;
    hidePopup();
    modal.classList.remove('active');
    document.body.classList.remove('modal-open');
    // Unload the game so it stops running (and playing sound) in the background
    modal.querySelector('iframe').setAttribute('src', 'about:blank');
  }

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      const iframe = modal ? modal.querySelector('iframe') : null;
      openDemo(iframe ? iframe.getAttribute('data-src') || '' : '', 'pirots4');
    });
  }

  // Other games: the demo button only works once a real gameid is filled in
  demoButtons.forEach((btn) => {
    const url = btn.getAttribute('data-demo') || '';
    if (!url || /gameid=XXXXX/.test(url)) {
      btn.hidden = true;
      return;
    }
    btn.addEventListener('click', () => {
      const match = url.match(/[?&]gamename=([^&]+)/);
      openDemo(url, match ? match[1] : 'unknown');
    });
  });

  if (modal) {
    const closeBtn = modal.querySelector('.close-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeDemo);

    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-popup-close]')) {
        e.preventDefault();
        hidePopup();
      }
      if (e.target.closest('[data-b64]')) hidePopup();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (popup && popup.classList.contains('is-visible')) {
      hidePopup();
      return;
    }
    closeDemo();
  });
});

// ---------------------------------------------------------------
// Table of contents: collapsible (open on desktop, collapsed on mobile)
// ---------------------------------------------------------------
document.addEventListener('DOMContentLoaded', function () {
  const toc = document.querySelector('.toc');
  if (!toc) return;
  const head = toc.querySelector('.toc__head');
  const label = toc.querySelector('.toc__toggle-text');
  if (!head) return;

  function setOpen(open) {
    toc.classList.toggle('is-collapsed', !open);
    head.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (label) label.textContent = open ? label.getAttribute('data-hide') : label.getAttribute('data-show');
  }

  setOpen(window.innerWidth > 767);
  head.addEventListener('click', () => setOpen(toc.classList.contains('is-collapsed')));
});

// ---------------------------------------------------------------
// FAQ accordion: only one item open at a time (animation is in CSS)
// ---------------------------------------------------------------
document.addEventListener('DOMContentLoaded', function () {
  const items = Array.from(document.querySelectorAll('.faq__item'));
  if (!items.length) return;

  function setOpen(item, open) {
    item.classList.toggle('is-open', open);
    const btn = item.querySelector('.faq__question');
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (items[0]) setOpen(items[0], true);   // первый вопрос открыт по умолчанию

  items.forEach((item) => {
    const btn = item.querySelector('.faq__question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      items.forEach((other) => setOpen(other, false));
      if (willOpen) setOpen(item, true);
    });
  });
});

// ---------------------------------------------------------------
// Galleries: lightbox with prev/next, keyboard and backdrop close
// ---------------------------------------------------------------
document.addEventListener('DOMContentLoaded', function () {
  const links = Array.from(document.querySelectorAll('.gallery__link'));
  if (!links.length) return;

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML =
    '<button type="button" class="lightbox__close" aria-label="Lukk">&times;</button>' +
    '<button type="button" class="lightbox__nav lightbox__nav--prev" aria-label="Forrige">&#8249;</button>' +
    '<figure class="lightbox__figure"><img class="lightbox__img" src="" alt=""><figcaption class="lightbox__caption"></figcaption></figure>' +
    '<button type="button" class="lightbox__nav lightbox__nav--next" aria-label="Neste">&#8250;</button>';
  document.body.appendChild(box);

  const img = box.querySelector('.lightbox__img');
  const caption = box.querySelector('.lightbox__caption');
  let group = [];
  let index = 0;

  function show(i) {
    index = (i + group.length) % group.length;
    const link = group[index];
    img.src = link.getAttribute('href');
    img.alt = link.getAttribute('data-caption') || '';
    caption.textContent = link.getAttribute('data-caption') || '';
    caption.hidden = !caption.textContent;
    box.querySelectorAll('.lightbox__nav').forEach((b) => { b.hidden = group.length < 2; });
  }

  function open(link) {
    const gallery = link.closest('.gallery');
    group = gallery ? Array.from(gallery.querySelectorAll('.gallery__link')) : [link];
    show(group.indexOf(link));
    box.classList.add('is-open');
    box.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function close() {
    box.classList.remove('is-open');
    box.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    img.src = '';
  }

  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      open(link);
    });
  });

  box.addEventListener('click', (e) => {
    if (e.target.closest('.lightbox__close') || e.target === box) close();
    else if (e.target.closest('.lightbox__nav--prev')) show(index - 1);
    else if (e.target.closest('.lightbox__nav--next')) show(index + 1);
  });

  document.addEventListener('keydown', (e) => {
    if (!box.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
  });
});

/* ---------- Кнопка «наверх» ---------- */
(function () {
  var btn = document.querySelector('.to-top');
  if (!btn) return;
  var ticking = false;
  function update() {
    btn.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.8);
  }
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });
  btn.addEventListener('click', function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
  update();
})();
