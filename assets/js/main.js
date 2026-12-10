/* ==========================================================================
   Dra. Suelen Kuchnir — Site institucional
   WhatsApp/telefone, atribuição (UTM/GCLID), dataLayer, animações e painéis
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = {
    whatsapp: '5541984341556',
    phone: '+5541984341556',
    message: 'Olá! Vim pelo site e gostaria de agendar uma consulta com a Dra. Suelen Kuchnir.',
    paramKeys: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid'],
    storageKey: 'sk_attribution',
    storageDays: 90
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  window.dataLayer = window.dataLayer || [];

  /* ---------------- Atribuição de campanhas ---------------- */
  var attribution = (function () {
    var url = new URLSearchParams(location.search), found = {};
    CONFIG.paramKeys.forEach(function (k) { if (url.get(k)) found[k] = url.get(k); });
    try {
      if (Object.keys(found).length) {
        found.landing_page = location.pathname;
        localStorage.setItem(CONFIG.storageKey, JSON.stringify({ params: found, expires: Date.now() + CONFIG.storageDays * 864e5 }));
        return found;
      }
      var data = JSON.parse(localStorage.getItem(CONFIG.storageKey) || 'null');
      return data && data.expires > Date.now() ? data.params : {};
    } catch (e) { return found; }
  })();

  if (Object.keys(attribution).length) window.dataLayer.push(Object.assign({ event: 'attribution_ready' }, attribution));

  $$('a[data-keep-params]').forEach(function (a) {
    var qs = new URLSearchParams();
    CONFIG.paramKeys.forEach(function (k) { if (attribution[k]) qs.set(k, attribution[k]); });
    if (qs.toString()) a.setAttribute('href', a.getAttribute('href') + '?' + qs);
  });

  /* ---------------- Links de conversão ---------------- */
  function waHref(msg) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(msg || CONFIG.message); }

  $$('[data-wa]').forEach(function (a) {
    a.href = waHref(a.dataset.msg);
    a.target = '_blank';
    a.rel = 'noopener';
    a.dataset.track = 'whatsapp';
  });
  $$('[data-tel]').forEach(function (a) { a.href = 'tel:' + CONFIG.phone; a.dataset.track = 'phone'; });

  var EVENTS = { whatsapp: 'whatsapp_click', phone: 'phone_click', directions: 'directions_click', instagram: 'instagram_click', google_reviews: 'google_reviews_click' };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (!el) return;
    window.dataLayer.push(Object.assign({
      event: EVENTS[el.dataset.track] || 'cta_click',
      conversion_type: el.dataset.track,
      cta_location: el.dataset.cta || 'indefinido',
      cta_text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100),
      link_url: el.getAttribute('href')
    }, attribution));
  });

  /* ---------------- Menu mobile ---------------- */
  var burger = $('.burger');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  burger.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* ---------------- Divisão de títulos em palavras ---------------- */
  function splitWords(root) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 1) return walk(child);
        if (child.nodeType !== 3) return;
        var frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(' '));
          var s = document.createElement('span');
          s.className = 'w';
          s.style.setProperty('--n', n++);
          s.textContent = part;
          frag.appendChild(s);
        });
        node.replaceChild(frag, child);
      });
    })(root);
  }
  $$('[data-split], [data-words]').forEach(splitWords);

  /* ---------------- Revelação ao rolar ---------------- */
  var revealEls = $$('[data-reveal], [data-clock]');
  revealEls.forEach(function (el) {
    if (!el.hasAttribute('data-reveal')) return;
    var sibs = $$(':scope > [data-reveal]', el.parentNode);
    el.style.setProperty('--d', (sibs.indexOf(el) % 4) * 0.1 + 's');
  });
  function show(el) {
    el.classList.add('is-in');
    setTimeout(function () { el.classList.add('is-done'); }, 1400);
  }
  if (hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting && en.boundingClientRect.top > 0) return;
        show(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else revealEls.forEach(show);

  /* ---------------- Efeitos ligados à rolagem ---------------- */
  var header = $('#header');
  var bar = $('.progress span');
  var heroCta = $('.hero__cta');
  var mobileBar = $('.mobile-bar');
  var waFloat = $('.wa-float');
  var parallaxEls = reduceMotion ? [] : $$('[data-parallax]');
  var drawEls = reduceMotion ? [] : $$('[data-draw]');
  var words = $$('.manifesto .w');
  var manifesto = $('.manifesto');
  var diffs = $$('.diffs__list li');
  var diffImgs = $$('.diffs__photo img');
  var navLinks = $$('#nav > a[href^="#"]:not(.btn)');
  var navTargets = navLinks.map(function (a) { return $(a.getAttribute('href')); });
  var activeDiff = -1;
  var ticking = false;

  function clamp(v) { return Math.max(0, Math.min(1, v)); }

  function onScroll() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    header.classList.toggle('is-scrolled', y > 30);
    bar.style.transform = 'scaleX(' + clamp(y / max) + ')';

    var past = heroCta.getBoundingClientRect().bottom < 0;
    mobileBar.classList.toggle('is-visible', past);
    waFloat.classList.toggle('is-visible', past);

    parallaxEls.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var off = (r.top + r.height / 2 - vh / 2) * -parseFloat(el.dataset.parallax);
      el.style.translate = '0 ' + Math.max(-34, Math.min(34, off)).toFixed(1) + 'px';
    });

    drawEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--p', clamp((vh - r.top) / (r.height * 0.9)).toFixed(3));
    });

    if (manifesto) {
      var m = manifesto.getBoundingClientRect();
      var p = reduceMotion ? 1 : clamp((vh * 0.9 - m.top) / (vh * 0.5));
      words.forEach(function (w, i) { w.classList.toggle('is-lit', i < Math.ceil(p * words.length)); });
    }

    // diferencial mais próximo do centro da tela
    var best = 0, dist = Infinity;
    diffs.forEach(function (li, i) {
      var r = li.getBoundingClientRect();
      var d = Math.abs(r.top + r.height / 2 - vh / 2);
      if (d < dist) { dist = d; best = i; }
    });
    setDiff(best);

    var current = 0;
    navTargets.forEach(function (t, i) {
      if (t && t.getBoundingClientRect().top <= vh * 0.4) {
        if (!navTargets[current] || t.offsetTop >= navTargets[current].offsetTop) current = i;
      }
    });
    navLinks.forEach(function (a, i) { a.classList.toggle('is-current', i === current); });
  }

  function setDiff(i) {
    if (i === activeDiff) return;
    activeDiff = i;
    diffs.forEach(function (li, n) { li.classList.toggle('is-active', n === i); });
    diffImgs.forEach(function (im, n) { im.classList.toggle('is-on', n === i); });
  }
  diffs.forEach(function (li, i) { li.addEventListener('mouseenter', function () { setDiff(i); }); });

  function requestScroll() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);

  /* ---------------- Botões magnéticos e brilho nos cards ---------------- */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-magnetic]').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.12 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.22 + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
    $$('.card').forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------------- Filtro de tratamentos ---------------- */
  var cards = $$('.card');
  var filterBtns = $$('.filters button');
  function filter(cat) {
    filterBtns.forEach(function (b) {
      var on = b.dataset.filter === cat;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    cards.forEach(function (c) { c.classList.toggle('is-dim', cat !== 'todos' && c.dataset.cats.split(' ').indexOf(cat) < 0); });
  }
  filterBtns.forEach(function (b) { b.addEventListener('click', function () { filter(b.dataset.filter); }); });
  $$('[data-filter-link]').forEach(function (a) { a.addEventListener('click', function () { filter(a.dataset.filterLink); }); });

  /* ---------------- Painel de tratamento ---------------- */
  var drawer = $('#drawer');
  var drawerIndex = 0;

  function fillDrawer(i) {
    drawerIndex = (i + cards.length) % cards.length;
    var card = cards[drawerIndex];
    var name = $('h3', card).textContent;
    $('.drawer__title', drawer).textContent = name;
    $('.drawer__num', drawer).textContent = $('.card__num', card).textContent;
    $('.drawer__icon use', drawer).setAttribute('href', $('.card__icon use', card).getAttribute('href'));
    $('.drawer__body', drawer).innerHTML = $('.detail', card).innerHTML;
    $('.drawer__wa', drawer).href = waHref('Olá! Vim pelo site e gostaria de agendar uma avaliação sobre ' + name.toLowerCase() + '.');
    $('.drawer__scroll', drawer).scrollTop = 0;
    window.dataLayer.push({ event: 'treatment_view', treatment_name: name });
  }

  cards.forEach(function (card, i) {
    card.addEventListener('click', function () {
      // quando a página interna existir, basta preencher data-page no card
      if (card.dataset.page) { location.href = card.dataset.page; return; }
      if (!drawer.showModal) { var d = $('.detail', card); d.hidden = !d.hidden; return; }
      fillDrawer(i);
      drawer.showModal();
    });
  });
  $('.drawer__close', drawer).addEventListener('click', function () { drawer.close(); });
  drawer.addEventListener('click', function (e) { if (e.target === drawer) drawer.close(); });
  // o painel fica acima de tudo; fecha para o formulário da Sellbot aparecer
  $('.drawer__wa', drawer).addEventListener('click', function () { drawer.close(); });
  $$('[data-step]', drawer).forEach(function (b) {
    b.addEventListener('click', function () { fillDrawer(drawerIndex + Number(b.dataset.step)); });
  });

  /* ---------------- Trajetória ---------------- */
  var storyBtn = $('.story__btn');
  storyBtn.addEventListener('click', function () {
    var open = $('#trajetoria').classList.toggle('is-open');
    storyBtn.setAttribute('aria-expanded', String(open));
    $('span', storyBtn).textContent = open ? 'Mostrar menos' : 'Conheça minha trajetória';
  });

  /* ---------------- Perguntas: uma aberta por vez ---------------- */
  $$('.faq details').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) $$('.faq details').forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ---------------- Antes e depois ---------------- */
  (function () {
    var track = $('.smiles__track');
    var timer, visible = false, held = false;
    function itemStep() {
      return $('.smile', track).offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);
    }
    // indicadores (visíveis no celular)
    var dotsWrap = $('.smiles__dots');
    var dots = $$('.smile', track).map(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.tabIndex = -1;
      b.addEventListener('click', function () { track.scrollTo({ left: i * itemStep(), behavior: 'smooth' }); play(); });
      return dotsWrap.appendChild(b);
    });
    function mark() {
      var n = Math.round(track.scrollLeft / itemStep());
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === n); });
    }
    track.addEventListener('scroll', mark, { passive: true });
    mark();
    function step(dir) {
      var w = itemStep();
      var end = track.scrollWidth - track.clientWidth - 8;
      if (dir > 0 && track.scrollLeft >= end) return track.scrollTo({ left: 0, behavior: 'smooth' });
      track.scrollBy({ left: dir * w, behavior: 'smooth' });
    }
    function play() {
      clearInterval(timer);
      if (visible && !held && !reduceMotion) timer = setInterval(function () { step(1); }, 3800);
    }
    $$('[data-scroll]').forEach(function (b) { b.addEventListener('click', function () { step(Number(b.dataset.scroll)); play(); }); });
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) { track.addEventListener(ev, function () { held = true; play(); }, { passive: true }); });
    ['mouseleave', 'focusout', 'touchend'].forEach(function (ev) { track.addEventListener(ev, function () { held = false; play(); }, { passive: true }); });
    if (hasIO) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; play(); }, { threshold: 0.35 }).observe(track);
  })();

  /* ---------------- Lightbox ---------------- */
  (function () {
    var box = $('#lightbox');
    var img = $('.lightbox__img', box);
    var items = [], current = 0;
    function showImg(i) {
      current = (i + items.length) % items.length;
      img.src = items[current].dataset.full;
      img.alt = $('img', items[current]).alt;
    }
    $$('[data-gallery] [data-full]').forEach(function (el) {
      el.addEventListener('click', function () {
        if (!box.showModal) return;
        items = $$('[data-full]', el.closest('[data-gallery]'));
        showImg(items.indexOf(el));
        box.showModal();
      });
    });
    $('.lightbox__close', box).addEventListener('click', function () { box.close(); });
    $('.lightbox__nav--prev', box).addEventListener('click', function () { showImg(current - 1); });
    $('.lightbox__nav--next', box).addEventListener('click', function () { showImg(current + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') showImg(current - 1);
      if (e.key === 'ArrowRight') showImg(current + 1);
    });
    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) showImg(current + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  })();

  /* ---------------- Céu estrelado ---------------- */
  (function () {
    var canvas = $('#stars');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var dots = [], w = 0, h = 0, running = false, raf;
    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#F3E3D2';
      dots.forEach(function (d) {
        d.p += d.s;
        ctx.globalAlpha = 0.15 + Math.abs(Math.sin(d.p)) * 0.6;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, 7);
        ctx.fill();
      });
    }
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (var i = 0; i < Math.round(w * h / 11000); i++) {
        dots.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.2 + 0.2, p: Math.random() * 6, s: Math.random() * 0.018 + 0.004 });
      }
      draw();
    }
    function loop() { draw(); if (running) raf = requestAnimationFrame(loop); }
    resize();
    window.addEventListener('resize', resize);
    if (reduceMotion || !hasIO) return;
    new IntersectionObserver(function (en) {
      running = en[0].isIntersecting;
      cancelAnimationFrame(raf);
      if (running) loop();
    }).observe(canvas);
  })();

  /* ---------------- Mapa sob demanda ---------------- */
  (function () {
    var frame = $('#mapFrame');
    function load() {
      if (frame.dataset.loaded) return;
      frame.dataset.loaded = '1';
      var f = document.createElement('iframe');
      f.src = frame.dataset.src;
      f.title = 'Mapa: Rua Acyr Guimarães, 436 – Água Verde, Curitiba';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.allowFullscreen = true;
      frame.appendChild(f);
      $('.map__load', frame).remove();
    }
    $('.map__load', frame).addEventListener('click', load);
    if (hasIO) {
      new IntersectionObserver(function (en, obs) { if (en[0].isIntersecting) { load(); obs.disconnect(); } }, { rootMargin: '300px' }).observe(frame);
    }
  })();

  /* ---------------- Cookies e ano ---------------- */
  try {
    var cookie = $('#cookie');
    if (!localStorage.getItem('sk_cookie_ok')) {
      cookie.hidden = false;
      $('#cookieOk').addEventListener('click', function () { localStorage.setItem('sk_cookie_ok', '1'); cookie.hidden = true; });
    }
  } catch (e) { /* storage indisponível */ }

  $('#year').textContent = new Date().getFullYear();
  onScroll();
})();
