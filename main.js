/* مبادرة مدرسة ذكية — سلوك الصفحة
   1) حركة ظهور خفيفة عند التمرير  2) شريط فهرس لاصق  3) رابط تواصل يُبنى وقت التشغيل */

(function () {
  'use strict';

  /* ---------- رابط التواصل (يُبنى من رموز، ولا يُكتب الرقم نصًّا في الصفحة) ---------- */
  function buildContactLink() {
    var el = document.getElementById('designer');
    if (!el) return;
    var codes = [50, 48, 49, 48, 57, 56, 56, 52, 55, 49, 55, 52];
    var digits = '';
    for (var i = 0; i < codes.length; i++) digits += String.fromCharCode(codes[i]);
    el.setAttribute('href', 'https://wa.me/' + digits);
    el.setAttribute('target', '_blank');
    el.setAttribute('title', 'تواصل عبر واتساب');
  }

  /* ---------- ظهور تدريجي ---------- */
  function setupReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('in');
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    for (var j = 0; j < items.length; j++) io.observe(items[j]);
  }

  /* ---------- شريط لاصق بعد الترويسة ---------- */
  function setupStickyNav() {
    var nav = document.getElementById('stickyNav');
    var hero = document.querySelector('.contents');
    if (!nav || !hero) return;

    var ticking = false;
    function update() {
      var past = window.scrollY > (hero.getBoundingClientRect().top + window.scrollY - 40);
      nav.classList.toggle('on', past);
      ticking = false;
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
  }

  /* ---------- فيديو العرض التعريفي (iframe من درايف) ---------- */
  function setupPromo() {
    var box = document.getElementById('promoEmbed');
    if (!box) return;
    var id = (box.getAttribute('data-drive-id') || '').trim();
    if (!id) return; // لا يوجد فيديو بعد: يبقى الغلاف ظاهرًا
    var frame = document.createElement('iframe');
    frame.src = 'https://drive.google.com/file/d/' + id + '/preview';
    frame.title = 'العرض التعريفي للمبادرة';
    frame.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
    frame.setAttribute('allowfullscreen', '');
    frame.loading = 'lazy';
    box.appendChild(frame);
    box.classList.add('has-video');
  }

  function init() {
    buildContactLink();
    setupReveal();
    setupStickyNav();
    setupPromo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* ---------- ساعة القاهرة + العدّاد + التقويم ---------- */
(function () {
  'use strict';
  var TZ = 'Africa/Cairo';

  function setupClock() {
    var t = document.getElementById('clockTime');
    var d = document.getElementById('clockDate');
    if (!t || !d || !window.Intl) return;
    var timeFmt, gregFmt, hijFmt;
    try {
      timeFmt = new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit', timeZone: TZ, hour12: true });
      gregFmt = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });
      hijFmt = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ });
    } catch (e) { return; }
    function paint() {
      var now = new Date();
      try {
        t.textContent = timeFmt.format(now);
        d.textContent = gregFmt.format(now) + ' — ' + hijFmt.format(now);
      } catch (e) { t.textContent = ''; d.textContent = ''; }
    }
    paint();
    setInterval(paint, 60000);
  }

  function setupCounter() {
    var box = document.getElementById('visitsBox');
    var img = document.getElementById('visitsBadge');
    if (!box || !img) return;
    var src = 'https://hits.sh/smart-school-fayoum.github.io/site.svg'
      + '?label=%D8%B2%D9%8A%D8%A7%D8%B1%D8%A7%D8%AA&color=122B4A&labelColor=C9A227&style=flat-square';
    img.addEventListener('load', function () {
      if (img.naturalWidth > 0) box.hidden = false;
    });
    img.addEventListener('error', function () { box.hidden = true; });
    img.src = src;
    setTimeout(function () { if (!img.complete || img.naturalWidth === 0) box.hidden = true; }, 6000);
  }

  function setupCalendar() {
    var panel = document.getElementById('calPanel');
    var grid = document.getElementById('calGrid');
    var week = document.getElementById('calWeek');
    var title = document.getElementById('calTitle');
    var sub = document.getElementById('calSub');
    var toggle = document.getElementById('calToggle');
    var close = document.getElementById('calClose');
    if (!panel || !grid || !window.Intl) return;

    var fmtMonth, fmtHijriDay, fmtHijriMonth;
    try {
      fmtMonth = new Intl.DateTimeFormat('ar-EG', { month: 'long', year: 'numeric', timeZone: TZ });
      fmtHijriMonth = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', { month: 'long', year: 'numeric', timeZone: TZ });
      fmtHijriDay = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura', { day: 'numeric', timeZone: TZ });
    } catch (e) { return; }

    var days = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
    week.innerHTML = days.map(function (d) { return '<span>' + d + '</span>'; }).join('');

    var now = new Date();
    var cairoParts = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
    var p = cairoParts.split('-');
    var y = +p[0], m = +p[1] - 1, today = +p[2];
    var first = new Date(Date.UTC(y, m, 1));
    var startDow = first.getUTCDay();
    var daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

    title.textContent = fmtMonth.format(first);
    sub.textContent = fmtHijriMonth.format(first) + ' هـ';

    var html = '';
    for (var i = 0; i < startDow; i++) html += '<span class="cal-cell is-empty"></span>';
    for (var dnum = 1; dnum <= daysInMonth; dnum++) {
      var dt = new Date(Date.UTC(y, m, dnum, 9, 0, 0));
      var hij = fmtHijriDay.format(dt);
      var cls = 'cal-cell' + (dnum === today ? ' is-today' : '');
      html += '<span class="' + cls + '"><b>' + dnum + '</b><i>' + hij + '</i></span>';
    }
    grid.innerHTML = html;

    function open() {
      panel.hidden = false;
      document.body.classList.add('cal-open');
      if (toggle) toggle.setAttribute('aria-expanded', 'true');
    }
    function shut() {
      panel.hidden = true;
      document.body.classList.remove('cal-open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
    if (toggle) toggle.addEventListener('click', function () { panel.hidden ? open() : shut(); });
    if (window.innerWidth >= 1600) open();
    if (close) close.addEventListener('click', shut);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
  }


  function setupToolsFilter() {
    var chips = document.querySelectorAll('.tool-chip');
    var cards = document.querySelectorAll('.tool-card');
    if (!chips.length || !cards.length) return;
    function apply(cat) {
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i].getAttribute('data-category') || '';
        cards[i].classList.toggle('is-hidden', cat !== 'all' && c !== cat);
      }
      for (var j = 0; j < chips.length; j++) {
        var on = chips[j].getAttribute('data-filter') === cat;
        chips[j].classList.toggle('is-active', on);
        chips[j].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    for (var k = 0; k < chips.length; k++) {
      chips[k].addEventListener('click', function () { apply(this.getAttribute('data-filter')); });
    }
  }


  function setupDrawer() {
    var btn = document.getElementById('navToggle');
    var drawer = document.getElementById('navDrawer');
    var overlay = document.getElementById('navOverlay');
    var close = document.getElementById('navClose');
    if (!btn || !drawer || !overlay) return;
    function open() {
      drawer.hidden = false; overlay.hidden = false;
      requestAnimationFrame(function () { drawer.classList.add('is-open'); });
      btn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }
    function shut() {
      drawer.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      setTimeout(function () { drawer.hidden = true; overlay.hidden = true; }, 260);
    }
    btn.addEventListener('click', open);
    if (close) close.addEventListener('click', shut);
    overlay.addEventListener('click', shut);
    drawer.addEventListener('click', function (e) { if (e.target.tagName === 'A') shut(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) shut(); });
  }

  /* ---------- عرض قسم واحد + التنقل ---------- */
  function setupRouter() {
    var DEFAULT_ID = 'about';
    var ids = ['about', 'elements', 'program', 'files', 'forms'];
    var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var film = document.querySelector('.film');
    var sticky = document.getElementById('topSticky');
    var links = [].slice.call(document.querySelectorAll('.nav-drawer nav a, .sticky-nav a'));

    function apply(hash, scroll) {
      var id = String(hash || '').replace('#', '');
      var single = ids.indexOf(id) >= 0 ? id : DEFAULT_ID;
      sections.forEach(function (sec) { sec.hidden = sec.id !== single; });
      if (film) film.hidden = false;
      links.forEach(function (a) {
        var href = a.getAttribute('href');
        a.classList.toggle('is-active', href === '#' + single || (href === '#home' && single === DEFAULT_ID && !id));
      });
      if (scroll) {
        var y = 0;
        if (id && ids.indexOf(id) >= 0) {
          var el = document.getElementById(single);
          var bar = sticky ? sticky.offsetHeight : 0;
          if (el) y = el.getBoundingClientRect().top + window.pageYOffset - bar - 10;
        }
        try { window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); }
        catch (err) { window.scrollTo(0, Math.max(0, y)); }
      }
    }

    function go(hash) {
      if (location.hash === hash) apply(hash, true);
      else location.hash = hash;
    }

    links.forEach(function (a) {
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) !== '#') return;
      a.addEventListener('click', function (e) { e.preventDefault(); go(href); });
    });
    window.addEventListener('hashchange', function () { apply(location.hash, true); });
    apply(location.hash, false);
    if (location.hash) setTimeout(function () { apply(location.hash, true); }, 80);
  }

  /* ---------- تقليل النصوص على الموبايل ---------- */
  function setupReadMore() {
    if (window.matchMedia('(min-width:821px)').matches) return;
    var paras = [].slice.call(document.querySelectorAll('.prose p, .block p'));
    paras.forEach(function (p) {
      if (p.textContent.trim().length < 320) return;
      p.classList.add('is-clamped');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'read-more';
      b.textContent = 'اقرأ المزيد';
      b.addEventListener('click', function () {
        p.classList.toggle('is-clamped');
        b.textContent = p.classList.contains('is-clamped') ? 'اقرأ المزيد' : 'أقل';
      });
      p.parentNode.insertBefore(b, p.nextSibling);
    });
  }

  function hashRedirect() {
    var map = { '#about': 'about.html', '#elements': 'elements.html', '#program': 'program.html', '#files': 'files.html', '#forms': 'forms.html', '#home': 'index.html' };
    if (!location.hash) return;
    var t = map[location.hash];
    if (!t) return;
    if (/(index\.html)?$/.test(location.pathname)) location.replace(t);
  }

  function subpageScroll() {
    if (/index\.html$/.test(location.pathname) || /\/$/.test(location.pathname)) return;
    var sec = document.querySelector('section.section');
    var bar = document.getElementById('topSticky');
    if (!sec) return;
    setTimeout(function () {
      var y = sec.getBoundingClientRect().top + window.pageYOffset - (bar ? bar.offsetHeight : 0) - 10;
      window.scrollTo(0, Math.max(0, y));
    }, 120);
  }

  function boot() { hashRedirect(); subpageScroll(); setupClock(); setupCounter(); setupCalendar(); setupToolsFilter(); setupDrawer(); setupReadMore(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
