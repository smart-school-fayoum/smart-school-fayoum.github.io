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
      if (cat !== 'all') {
        var trimmed = document.querySelectorAll('.is-trimmed');
        for (var t = 0; t < trimmed.length; t++) trimmed[t].classList.remove('is-trimmed');
        var tb = document.querySelector('.trim-btn');
        if (tb) tb.hidden = true;
      }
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

  /* ---------- تنقل الصفحات ---------- */
  var PAGE_OF = {
    '#about': 'about.html', '#elements': 'elements.html', '#program': 'program.html',
    '#files': 'files.html', '#forms': 'forms.html', '#ai': 'ai.html'
  };

  function hashRedirect() {
    var page = location.pathname.split('/').pop() || 'index.html';
    var isHome = page === '' || page === 'index.html';
    if (!location.hash) return;
    if (isHome) return;
    var target = PAGE_OF[location.hash.toLowerCase()];
    if (target && target !== page) location.replace(target);
  }

  function subpageScroll() {
    var page = location.pathname.split('/').pop() || 'index.html';
    if (page === '' || page === 'index.html') return;
    if (location.hash) return;
    var sec = document.querySelector('main section.section:not([hidden]), main section.tools-section');
    if (!sec) return;
    var prev = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    var bar = document.getElementById('topSticky');
    var offset = (bar ? bar.offsetHeight : 0) + 8;
    var y = sec.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo(0, Math.max(0, y));
    document.documentElement.style.scrollBehavior = prev;
  }

  /* ---------- تقليل النصوص: العنوان + سطور قليلة + «اقرأ المزيد» ---------- */
  function setupCompact() {
    function trimGroup(box, max, label) {
      if (!box) return;
      var items = [].slice.call(box.children).filter(function (el) { return el.nodeType === 1; });
      if (items.length <= max + 1) return;
      var extra = items.slice(max);
      extra.forEach(function (el) { el.classList.add('is-trimmed'); });
      var open = false;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'read-more trim-btn';
      function render() {
        btn.textContent = open ? 'أقل' : label + ' (' + items.length + ')';
        btn.classList.toggle('is-open', open);
      }
      btn.addEventListener('click', function () {
        open = !open;
        extra.forEach(function (el) { el.classList.toggle('is-trimmed', !open); });
        render();
      });
      render();
      box.insertAdjacentElement('afterend', btn);
    }

    /* 0) فقرات طويلة: ثلاثة سطور ثم «اقرأ المزيد» */
    [].slice.call(document.querySelectorAll('main p, .prose p, .block p')).forEach(function (p) {
      if (p.closest('footer') || p.closest('figcaption') || p.closest('.note')) return;
      if (p.classList.contains('dek') || p.classList.contains('tools-intro')) return;
      if (p.textContent.trim().length < 200) return;
      p.classList.add('is-clamped');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'read-more p-more';
      b.textContent = 'اقرأ المزيد';
      b.addEventListener('click', function () {
        var open = !p.classList.contains('is-clamped');
        p.classList.toggle('is-clamped', !open);
        b.classList.toggle('is-open', open);
        b.textContent = open ? 'أقل' : 'اقرأ المزيد';
      });
      p.parentNode.insertBefore(b, p.nextSibling);
    });

    /* 1) شبكات وقوائم طويلة: ستة عناصر ثم «عرض الكل» */
    [].slice.call(document.querySelectorAll('.files')).forEach(function (b) { trimGroup(b, 4, 'عرض كل الملفات'); });
    [].slice.call(document.querySelectorAll('.tools-grid')).forEach(function (b) { trimGroup(b, 6, 'عرض كل الأدوات'); });
    [].slice.call(document.querySelectorAll('ul.plain, ol.steps')).forEach(function (b) { trimGroup(b, 5, 'عرض الكل'); });

    /* 2) أقسام طويلة: نُبقي أول الكتل ثم «اقرأ المزيد» */
    var hosts = [];
    var own = document.querySelector('main section.section:not([hidden])');
    if (own) hosts.push(own.querySelector('.wrap') || own);
    /* أدوات الذكاء الاصطناعي تُقصّ شبكتها فقط، بلا طيّ للقسم */

    hosts.forEach(function (host) {
      var kids = [].slice.call(host.children).filter(function (el) {
        return el.nodeType === 1 && !el.classList.contains('section-head') &&
          !el.classList.contains('tools-title') && !el.classList.contains('tools-intro') &&
          !el.classList.contains('trim-btn');
      });
      var total = 0;
      kids.forEach(function (el) { total += el.textContent.trim().length; });
      if (total < 1100) return;

      var running = 0, keep = 0;
      for (var i = 0; i < kids.length; i++) {
        if (keep > 0 && running + kids[i].textContent.trim().length > 700) break;
        running += kids[i].textContent.trim().length;
        keep++;
      }
      if (keep >= kids.length) return;

      var rest = kids.slice(keep);
      var box = document.createElement('div');
      box.className = 'more-body';
      rest[0].parentNode.insertBefore(box, rest[0]);
      rest.forEach(function (el) { box.appendChild(el); });

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'read-more more-btn';
      btn.textContent = 'اقرأ المزيد';
      btn.addEventListener('click', function () {
        var open = box.classList.toggle('is-open');
        btn.classList.toggle('is-open', open);
        btn.textContent = open ? 'أقل' : 'اقرأ المزيد';
        if (open) {
          [].slice.call(box.querySelectorAll('.reveal')).forEach(function (el) { el.classList.add('in'); });
        }
      });
      host.insertBefore(btn, box);
    });
  }

  function boot() { hashRedirect(); subpageScroll(); setupClock(); setupCounter(); setupCalendar(); setupToolsFilter(); setupDrawer(); setupCompact(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
