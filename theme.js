/* Course sites: light/dark choice. Default: device setting, light if none. Manual choice is saved on this device. */
(function () {
  var KEY = 'etrog-theme', root = document.documentElement, mq = null;
  try { mq = window.matchMedia('(prefers-color-scheme: dark)'); } catch (e) {}
  function ck() { try { var m = document.cookie.match(/(?:^|; )etrog-theme=(dark|light)/); return m ? m[1] : null; } catch (e) { return null; } }
  function put(v) { try { localStorage.setItem(KEY, v); } catch (e) {} try { document.cookie = KEY + '=' + v + '; path=/; max-age=31536000; SameSite=Lax'; } catch (e) {} }
  function saved() { var v = null; try { v = localStorage.getItem(KEY); } catch (e) {} return v === 'dark' || v === 'light' ? v : ck(); }
  function device() { return mq && mq.matches ? 'dark' : 'light'; }
  function current() { return saved() || device(); }
  var F = 'invert(1) hue-rotate(180deg)';
  var css = 'html.etrog-dark{filter:' + F + ';background:#eef1f6}' +
    'html.etrog-dark img,html.etrog-dark video,html.etrog-dark canvas,html.etrog-dark iframe,html.etrog-dark .etrog-keep{filter:' + F + '}' +
    '#etrog-theme-btn{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;width:42px;height:42px;border-radius:50%;border:1px solid rgba(100,116,180,.28);background:rgba(255,255,255,.94);color:#334155;box-shadow:0 4px 14px rgba(20,30,60,.18);display:flex;align-items:center;justify-content:center;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent;opacity:.92}' +
    '#etrog-theme-btn svg{width:22px;height:22px;display:block}' +
    'html.etrog-dark #etrog-theme-btn{filter:' + F + '}' +
    'html.etrog-dark #thole{box-shadow:0 0 0 9999px rgba(240,232,213,.6)!important}html.etrog-dark .sheet{background:rgba(255,255,255,.4)!important}' +
    '@media print{#etrog-theme-btn{display:none!important}html.etrog-dark{filter:none!important}}';
  var st = document.createElement('style'); st.id = 'etrog-theme-css'; st.textContent = css;
  (document.head || root).appendChild(st);
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var btn = null;
  function apply(t) {
    var nat = root.getAttribute('data-native-theme') === 'dark' ? 'dark' : 'light';
    root.classList.toggle('etrog-dark', t !== nat);
    root.style.colorScheme = t;
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) { if (!m.dataset.orig) m.dataset.orig = m.content; m.content = t === 'dark' ? '#11141a' : m.dataset.orig; }
    if (btn) {
      btn.innerHTML = t === 'dark' ? SUN : MOON;
      var l = t === 'dark' ? 'מעבר למצב בהיר' : 'מעבר למצב כהה';
      btn.setAttribute('aria-label', l); btn.title = l; btn.setAttribute('aria-pressed', t === 'dark');
    }
  }
  apply(current());
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (!saved()) apply(device()); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(current()); });
  window.addEventListener('pageshow', function () { apply(current()); });
  function mount() {
    if (document.getElementById('etrog-theme-btn')) return;
    btn = document.createElement('button'); btn.id = 'etrog-theme-btn'; btn.type = 'button';
    btn.addEventListener('click', function () {
      var n = current() === 'dark' ? 'light' : 'dark';
      put(n);
      apply(n);
    });
    document.body.appendChild(btn); apply(current());
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.etrogTheme = { get: current, set: function (t) { put(t); apply(t); } };
})();
