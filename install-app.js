/* Install App buttons: real PWA install only. No Play Store / App Store links. */
(function () {
  var script = document.currentScript;
  var appName = (script && script.dataset.appName) || document.title.split('|')[0].trim() || 'this app';
  var mode = (script && script.dataset.mode) || '';
  var deferredPrompt = null;
  var css = '.install-app{max-width:1120px;margin:18px auto;padding:20px 22px;border-radius:20px;background:linear-gradient(135deg,#0f172a,#14532d);color:#fff;box-shadow:0 14px 34px rgba(15,23,42,.25);font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;text-align:left}'
    + '.install-app .ia-badge{display:inline-block;background:#22c55e;color:#052e16;font-weight:800;font-size:13px;padding:6px 12px;border-radius:999px;margin-bottom:10px}'
    + '.install-app h2{margin:0 0 6px;font-size:clamp(22px,4vw,32px);line-height:1.15;color:#fff}'
    + '.install-app p{margin:0 0 14px;color:#e2e8f0;line-height:1.55}'
    + '.ia-btns{display:flex;flex-wrap:wrap;gap:12px}'
    + '.ia-btn{appearance:none;border:0;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:8px;font:inherit;font-weight:800;font-size:17px;padding:14px 20px;border-radius:14px;background:#fff;color:#0f172a}'
    + '.ia-btn.ia-android{background:#22c55e;color:#052e16}'
    + '.ia-btn:focus-visible{outline:3px solid #facc15;outline-offset:2px}'
    + '.ia-help{display:none;margin-top:16px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.35);border-radius:14px;padding:14px 16px;line-height:1.65;color:#fff}'
    + '.ia-help.show{display:block}.ia-help ol{margin:6px 0 0;padding-left:22px}'
    + '.ia-card{margin-top:14px}.ia-card .ia-badge{display:inline-block;background:#dcfce7;color:#166534;font-weight:800;font-size:12.5px;padding:5px 10px;border-radius:999px;margin-bottom:10px}'
    + '.ia-card .ia-btns{gap:8px}.ia-card .ia-btn{font-size:14.5px;padding:10px 14px;border-radius:11px;border:1.5px solid #0f172a}'
    + '@media(max-width:640px){.install-app{margin:12px;padding:18px}.ia-btn{flex:1;justify-content:center}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
  var section = document.createElement('section');
  section.className = 'install-app';
  section.id = 'install-app';
  section.setAttribute('aria-label', 'Install ' + appName + ' app');
  section.innerHTML = '<span class="ia-badge">\u2713 Available for iOS &amp; Android</span>'
    + '<h2>\uD83D\uDCF2 Install ' + appName + ' App</h2>'
    + '<p>Add it to your home screen and open it like an app \u2014 free, no Play Store or App Store download needed.</p>'
    + '<div class="ia-btns">'
    + '<button type="button" class="ia-btn ia-android" id="ia-android">\uD83E\uDD16 Android Install</button>'
    + '<button type="button" class="ia-btn ia-ios" id="ia-ios">\uD83C\uDF4E iOS Install</button>'
    + '</div><div class="ia-help" id="ia-help" role="status" aria-live="polite"></div>';
  var header = document.querySelector('header');
  if (header && header.parentNode) header.parentNode.insertBefore(section, header.nextSibling);
  else document.body.insertBefore(section, document.body.firstChild);
  var help = section.querySelector('#ia-help');
  function showHelp(html) { help.innerHTML = html; help.classList.add('show'); }
  function androidHelp() {
    showHelp('<strong>Install on Android:</strong><ol><li>Tap the <strong>\u22EE menu</strong> in Chrome (top right).</li><li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li><li>Tap <strong>Install</strong> / <strong>Add</strong> to confirm.</li></ol>');
  }
  function iosHelp() {
    showHelp('<strong>Install on iPhone / iPad:</strong><ol><li>Open this page in <strong>Safari</strong>.</li><li>Tap the <strong>Share</strong> button (square with an up arrow).</li><li>Scroll down and tap <strong>Add to Home Screen</strong>.</li><li>Tap <strong>Add</strong> \u2014 the app icon appears on your home screen.</li></ol>');
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredPrompt = e; });
  section.querySelector('#ia-android').addEventListener('click', function () {
    if (!deferredPrompt) { androidHelp(); return; }
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function (choice) {
      if (choice.outcome !== 'accepted') androidHelp();
      deferredPrompt = null;
    });
  });
  section.querySelector('#ia-ios').addEventListener('click', iosHelp);
  function markInstalled() {
    section.querySelector('.ia-badge').textContent = '\u2713 App installed';
    showHelp('<strong>Installed!</strong> Open ' + appName + ' any time from the icon on your home screen.');
  }
  window.addEventListener('appinstalled', markInstalled);
  if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) markInstalled();
  if ('serviceWorker' in navigator) {
    var swUrl = script ? new URL('sw.js', script.src).href : 'sw.js';
    navigator.serviceWorker.register(swUrl).catch(function () {});
  }
  if (mode === 'hub') {
    document.querySelectorAll('article.card').forEach(function (card) {
      var link = card.querySelector('a[href*="whatsapp-order-link-generator"],a[href*="ai-caption-generator"]');
      if (!link) return;
      var base = link.href.split('?')[0];
      var box = document.createElement('div');
      box.className = 'ia-card';
      box.innerHTML = '<span class="ia-badge">\u2713 Available for iOS &amp; Android</span>'
        + '<div class="ia-btns">'
        + '<a class="ia-btn ia-android" href="' + base + '?install=android#install-app">\uD83E\uDD16 Android Install</a>'
        + '<a class="ia-btn ia-ios" href="' + base + '?install=ios#install-app">\uD83C\uDF4E iOS Install</a></div>';
      card.appendChild(box);
    });
  }
  var wanted = new URLSearchParams(location.search).get('install');
  if (wanted === 'android' || wanted === 'ios') {
    if (wanted === 'android') androidHelp(); else iosHelp();
    setTimeout(function () { section.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 350);
  }
})();
/* Ensure each product page is installable even if its head has no PWA tags yet. */
(function () {
  if (!document.querySelector('link[rel="manifest"]')) {
    var m = document.createElement('link');
    m.rel = 'manifest'; m.href = new URL('manifest.webmanifest', location.href).href;
    document.head.appendChild(m);
  }
  [['mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-status-bar-style', 'default']].forEach(function (pair) {
    if (!document.querySelector('meta[name="' + pair[0] + '"]')) {
      var meta = document.createElement('meta');
      meta.name = pair[0]; meta.content = pair[1];
      document.head.appendChild(meta);
    }
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register(new URL('sw.js', location.href).href).catch(function () {});
  }
})();
/* Keep the badge clear of sticky product headers when scrolled to. */
(function(){var s=document.createElement('style');s.textContent='.install-app{scroll-margin-top:96px}';document.head.appendChild(s);})();
