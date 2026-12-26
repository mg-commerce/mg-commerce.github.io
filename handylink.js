/* Download-Knöpfe am Handy: Die Programme laufen auf Windows-PCs. Statt der Setup-Datei schickt man sich den Link. */
(function () {
  var u = navigator.userAgent, d = document;
  var mobil = /Android|iPhone|iPad|iPod|Mobile/i.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1);
  if (!mobil) return;
  var P = [[/Betriebsmanager/, 'MG Betriebsmanager', 'betriebsmanager'], [/Haendlermanager/, 'MG Händlermanager', 'haendlermanager'], [/Reinigungsmanager/, 'MG Reinigungsmanager', 'reinigungsmanager']];
  var css = d.createElement('style');
  css.textContent = '.hlink{flex:1 1 100%;display:grid;gap:10px;margin-top:4px}.hlink p{margin:0!important}.hlink .knopf{border:0;text-align:center;justify-content:center;font-family:inherit;cursor:pointer}' +
    '.hlink .zweit{background:transparent!important;border:1.5px solid currentColor!important;color:inherit!important}.hlink .trotzdem{font-size:14px;justify-self:center;padding:8px}';
  d.head.appendChild(css);

  d.querySelectorAll('a[href$=".exe"]').forEach(function (a) {
    var p = P.filter(function (x) { return x[0].test(a.href); })[0];
    if (!p) return;
    var url = 'https://mgcommerce-online.de/hilfe/#' + p[2];
    var text = p[1] + ' – 28 Tage kostenlos testen. Diesen Link am Windows-PC öffnen:';
    var box = d.createElement('div');
    box.className = 'hlink';
    box.innerHTML = '<p>Das Programm läuft auf Ihrem Windows-PC. Schicken Sie sich den Link und öffnen Sie ihn dort.</p>';
    function knopf(el, titel, klasse) { var k = d.createElement(el); k.className = klasse; k.textContent = titel; if (el === 'button') k.type = 'button'; box.appendChild(k); return k; }

    var mail = 'mailto:?subject=' + encodeURIComponent(p[1] + ' – Testversion') + '&body=' + encodeURIComponent(text + '\n' + url + '\n\nFragen? MG Commerce, 0179 5498071');
    if (navigator.share) {
      knopf('button', 'Link an meinen PC schicken', a.className).addEventListener('click', function () {
        navigator.share({ title: p[1] + ' – Testversion', text: text, url: url }).catch(function () {});
      });
      knopf('a', 'Per E-Mail an mich selbst', 'knopf zweit').href = mail;
    } else {
      knopf('a', 'Link per E-Mail an mich selbst', a.className).href = mail;
      var k = knopf('button', 'Link kopieren', 'knopf zweit');
      k.addEventListener('click', function () {
        var ok = function () { k.textContent = 'Kopiert ✓'; setTimeout(function () { k.textContent = 'Link kopieren'; }, 2500); };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function () { prompt('Link zum Kopieren:', url); });
        else prompt('Link zum Kopieren:', url);
      });
    }
    a.parentNode.insertBefore(box, a);
    a.className = 'trotzdem';
    a.textContent = 'Setup trotzdem hier laden';
    box.appendChild(a);
  });
})();
