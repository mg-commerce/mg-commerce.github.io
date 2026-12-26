/* MG Commerce – Startseite: Menü, Produkttour, 3D, Scroll-Geschichte, Mietrechner */
(function () {
  var d = document, ruhe = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  function still() { return ruhe && ruhe.matches; }
  d.documentElement.classList.add('js');

  /* Menü */
  var kopf = d.querySelector('.kopf'), mk = d.querySelector('.menuknopf');
  if (mk) {
    mk.addEventListener('click', function () {
      var o = kopf.classList.toggle('offen');
      mk.setAttribute('aria-expanded', o);
      mk.setAttribute('aria-label', o ? 'Menü schließen' : 'Menü öffnen');
    });
    var zu = function () { kopf.classList.remove('offen'); mk.setAttribute('aria-expanded', 'false'); mk.setAttribute('aria-label', 'Menü öffnen'); };
    d.querySelectorAll('#hauptmenue a').forEach(function (a) { a.addEventListener('click', zu); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && kopf.classList.contains('offen')) { zu(); mk.focus(); } });
  }
  var lo = d.querySelector('.loesungen');
  if (lo) d.addEventListener('click', function (e) { if (lo.open && !lo.contains(e.target)) lo.open = false; });

  /* E-Mail-Adressen erst im Browser zusammensetzen */
  d.querySelectorAll('[data-mail]').forEach(function (a) { a.href = 'mailto:' + a.dataset.mail + '\x40mgcommerce-online.de' + (a.dataset.q || ''); });
  d.querySelectorAll('[data-adr]').forEach(function (e) { e.textContent = e.dataset.adr + '\x40mgcommerce-online.de'; });

  /* Produkttour */
  var tour = d.getElementById('tour');
  if (tour) {
    var reiter = tour.querySelectorAll('[role=tab]'), tafeln = tour.querySelectorAll('[role=tabpanel]'),
      bilder = tour.querySelectorAll('.schirm img'), meld = tour.querySelectorAll('.meldung'),
      handy = tour.querySelector('.handy'), knopf = tour.querySelector('.t-pause'),
      n = reiter.length, akt = 0, uhr = null, nutzerHalt = false, schwebe = false, DAUER = 6000;
    function zeige(i, fokus) {
      akt = (i + n) % n;
      for (var k = 0; k < n; k++) {
        var an = k === akt;
        reiter[k].setAttribute('aria-selected', an); reiter[k].tabIndex = an ? 0 : -1;
        tafeln[k].hidden = !an; bilder[k].classList.toggle('an', an); meld[k].classList.toggle('an', an);
        if (an) { /* Animationen neu starten */ var b = reiter[k].querySelector('.r-balken i'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; bilder[k].style.animation = 'none'; void bilder[k].offsetWidth; bilder[k].style.animation = ''; }
      }
      if (handy) handy.classList.toggle('an', reiter[akt].dataset.handy === 'ja');
      if (fokus) reiter[akt].focus();
      plane();
    }
    function laeuft() { return !nutzerHalt && !schwebe && !still() && !d.hidden; }
    function plane() {
      clearTimeout(uhr);
      tour.classList.toggle('laeuft', !still());
      tour.classList.toggle('halt', !laeuft());
      if (laeuft()) uhr = setTimeout(function () { zeige(akt + 1); }, DAUER);
    }
    tour.style.setProperty('--dauer', DAUER / 1000 + 's');
    reiter.forEach(function (r, i) { r.addEventListener('click', function () { zeige(i); }); });
    tour.querySelector('[role=tablist]').addEventListener('keydown', function (e) {
      var k = e.key; if (['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].indexOf(k) < 0) return;
      e.preventDefault(); zeige(k === 'Home' ? 0 : k === 'End' ? n - 1 : akt + (k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1), true);
    });
    var geraete = tour.querySelector('.geraete');
    geraete.addEventListener('mouseenter', function () { schwebe = true; plane(); });
    geraete.addEventListener('mouseleave', function () { schwebe = false; plane(); });
    knopf.addEventListener('click', function () {
      nutzerHalt = !nutzerHalt;
      knopf.setAttribute('aria-pressed', nutzerHalt);
      knopf.setAttribute('aria-label', nutzerHalt ? 'Automatischen Wechsel starten' : 'Automatischen Wechsel anhalten');
      knopf.querySelector('.p-an').hidden = nutzerHalt; knopf.querySelector('.p-aus').hidden = !nutzerHalt;
      plane();
    });
    var x0 = null;
    geraete.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    geraete.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) zeige(akt + (dx < 0 ? 1 : -1)); });
    d.addEventListener('visibilitychange', plane);
    if (ruhe && ruhe.addEventListener) ruhe.addEventListener('change', plane);
    zeige(0);

    /* Lichtpunkt und 3D-Neigung folgen der Maus */
    var held = d.querySelector('.held'), kipp = tour.querySelector('.kippen'), rahmen = null;
    if (held && window.matchMedia('(hover: hover)').matches) {
      held.addEventListener('pointermove', function (e) {
        if (rahmen) return;
        rahmen = requestAnimationFrame(function () {
          rahmen = null;
          var r = held.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          held.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
          held.style.setProperty('--my', (y * 100).toFixed(1) + '%');
          if (!still() && kipp) { kipp.style.setProperty('--ry', (-7 + (x - .6) * 14).toFixed(2) + 'deg'); kipp.style.setProperty('--rx', (4 - (y - .5) * 8).toFixed(2) + 'deg'); }
        });
      });
      held.addEventListener('pointerleave', function () { if (kipp) { kipp.style.removeProperty('--ry'); kipp.style.removeProperty('--rx'); } });
    }
  }

  /* Einblenden beim Scrollen + Scroll-Geschichte */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('sichtbar'); io.unobserve(e.target); } });
    }, { threshold: .15 });
    d.querySelectorAll('.auftauchen').forEach(function (el) { io.observe(el); });

    var schritte = d.querySelectorAll('.g-schritt'), szenen = d.querySelectorAll('.g-szene');
    if (schritte.length) {
      var gio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var i = +e.target.dataset.i;
          schritte.forEach(function (s, k) { s.classList.toggle('an', k === i); });
          szenen.forEach(function (s, k) { s.classList.toggle('an', k === i); });
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      schritte.forEach(function (s) { gio.observe(s); });
    }
    setTimeout(function () { d.querySelectorAll('.auftauchen').forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('sichtbar'); }); }, 50);
  } else {
    d.querySelectorAll('.auftauchen').forEach(function (el) { el.classList.add('sichtbar'); });
  }

  /* Mietrechner (gleiche Rechnung wie auf der Betriebsmanager-Seite) */
  var ma = d.getElementById('m-ma');
  if (ma) {
    var bu = d.getElementById('m-buero'), ja = d.getElementById('m-jahre'), pf = d.getElementById('m-pflege'), zahlen = {};
    function euro(n) { return Math.round(n).toLocaleString('de-DE') + '\u00a0€'; }
    function zaehle(id, ziel) {
      var el = d.getElementById(id), von = zahlen[id] || 0; zahlen[id] = ziel;
      if (still()) { el.textContent = euro(ziel); return; }
      var t0 = performance.now();
      (function schritt(t) { var p = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - p, 3); el.textContent = euro(von + (ziel - von) * e); if (p < 1) requestAnimationFrame(schritt); })(t0);
    }
    function rechne() {
      var m = +ma.value, b = +bu.value, j = +ja.value, mon = j * 12, proMon = b * 60 + m * 30, miete = proMon * mon,
        pfl = pf.checked ? Math.max(0, mon - 12) * 19 : 0, mg = 1090 + pfl, sp = miete - mg;
      d.getElementById('mo-ma').textContent = m; d.getElementById('mo-buero').textContent = b; d.getElementById('mo-jahre').textContent = j;
      zaehle('me-miete', miete); zaehle('me-mg', mg); zaehle('me-spar', Math.max(0, sp));
      var mx = Math.max(miete, mg);
      d.getElementById('mb-miete').style.width = (miete / mx * 100) + '%';
      d.getElementById('mb-mg').style.width = (mg / mx * 100) + '%';
      var k = 0, a = 0, c = 1090; while (k < 120) { k++; a += proMon; if (pf.checked && k > 12) c += 19; if (a >= c) break; }
      d.getElementById('me-amort').textContent = k >= 120 ? '–' : k + (k === 1 ? ' Monat' : ' Monaten');
    }
    [ma, bu, ja].forEach(function (e) { e.addEventListener('input', rechne); });
    pf.addEventListener('change', rechne);
    rechne();
  }
})();
