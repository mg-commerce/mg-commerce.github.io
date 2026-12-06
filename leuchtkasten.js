/* Bilder groß anzeigen, ohne die Seite zu verlassen (Zurück-Wischen und X schließen) */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '.lk{position:fixed;inset:0;z-index:9999;background:rgba(15,17,22,.92);display:none;align-items:center;justify-content:center;padding:56px 12px 24px;overflow:auto;-webkit-overflow-scrolling:touch}' +
    '.lk.offen{display:flex}' +
    '.lk img{max-width:100%;max-height:100%;width:auto;height:auto;border-radius:8px;box-shadow:0 10px 40px rgba(0,0,0,.4);background:#fff}' +
    '.lk button{position:fixed;top:12px;right:12px;width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:#16171a;font-size:26px;line-height:44px;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.3)}' +
    '.lk p{position:fixed;left:0;right:0;bottom:8px;margin:0;text-align:center;color:#cfd2d8;font:13px/1.3 system-ui,sans-serif}' +
    'html.lk-auf{overflow:hidden}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.className = 'lk';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Bild vergrößert');
  box.innerHTML = '<button type="button" aria-label="Schließen">×</button><img alt=""><p>Tippen zum Schließen</p>';
  document.body.appendChild(box);
  var bild = box.querySelector('img');
  var ueberHistory = false;

  function zu(ausHistory) {
    if (!box.classList.contains('offen')) return;
    box.classList.remove('offen');
    document.documentElement.classList.remove('lk-auf');
    bild.removeAttribute('src');
    if (ueberHistory && !ausHistory) { ueberHistory = false; history.back(); }
    ueberHistory = false;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (e.defaultPrevented) return;
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (!/\.(jpe?g|png|webp|gif)(\?|#|$)/i.test(a.getAttribute('href'))) return;
    e.preventDefault();
    var img = a.querySelector('img');
    bild.src = a.href;
    bild.alt = img ? img.alt : '';
    box.classList.add('offen');
    document.documentElement.classList.add('lk-auf');
    try { history.pushState({ lk: 1 }, ''); ueberHistory = true; } catch (x) { ueberHistory = false; }
    box.querySelector('button').focus();
  });

  box.addEventListener('click', function () { zu(false); });
  window.addEventListener('popstate', function () { zu(true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') zu(false); });
})();
