/* Course sites: light/dark choice. Default: device setting, light if none. Manual choice is saved on this device. */
(function () {
  var KEY = 'etrog-theme', root = document.documentElement, mq = null;
  try { mq = window.matchMedia('(prefers-color-scheme: dark)'); } catch (e) {}
  function put(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function saved() { var v = null; try { v = localStorage.getItem(KEY); } catch (e) {} return v === 'dark' || v === 'light' ? v : null; }
  function device() { return mq && mq.matches ? 'dark' : 'light'; }
  function current() { return saved() || device(); }
  var F = 'invert(1) hue-rotate(180deg)';
  var css = 'html.etrog-dark{filter:' + F + ';background:#eef1f6}' +
    'html.etrog-dark img,html.etrog-dark video,html.etrog-dark canvas,html.etrog-dark iframe,html.etrog-dark .etrog-keep{filter:' + F + '}' +
    'html.etrog-hdark body{background:linear-gradient(135deg,#0d1424,#17203a) fixed no-repeat!important}' +
    'html.etrog-hdark .ttl h1{color:#f1f5f9!important}html.etrog-hdark .ttl p{color:#a3b0c7!important}' +
    'html.etrog-hdark .badge,html.etrog-hdark .toggle,html.etrog-hdark .gicon{background:rgba(255,255,255,.08)!important;border-color:rgba(255,255,255,.14)!important}' +
    'html.etrog-hdark .toggle .opt,html.etrog-hdark .toggle .opt2{color:#a3b0c7!important}html.etrog-hdark .toggle .opt.active{background:rgba(255,255,255,.16)!important;color:#c4b5fd!important}' +
    'html.etrog-hdark .tile{border-color:rgba(255,255,255,.16)!important;box-shadow:0 8px 20px rgba(0,0,0,.35)!important}' +
    'html.etrog-hdark .tname{color:#fff!important;text-shadow:0 1px 3px rgba(0,0,0,.45)}' +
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
  function hslHex(h){var r=parseInt(h.substr(1,2),16)/255,g=parseInt(h.substr(3,2),16)/255,b=parseInt(h.substr(5,2),16)/255,x=Math.max(r,g,b),n=Math.min(r,g,b),l=(x+n)/2,s=0,H=0,d=x-n;if(d){s=d/(1-Math.abs(2*l-1));H=x===r?((g-b)/d)%6:x===g?(b-r)/d+2:(r-g)/d+4;H*=60;if(H<0)H+=360}return[H,s,l]}
  function hex(H,s,l){var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((H/60)%2-1)),m=l-c/2,a=H<60?[c,x,0]:H<120?[x,c,0]:H<180?[0,c,x]:H<240?[0,x,c]:H<300?[x,0,c]:[c,0,x];return'#'+a.map(function(v){return('0'+Math.round((v+m)*255).toString(16)).slice(-2)}).join('')}
  function tint(dark){var ts=document.querySelectorAll('a.tile');for(var i=0;i<ts.length;i++){var e=ts[i];if(!e.hasAttribute('data-o'))e.setAttribute('data-o',e.getAttribute('style')||'');var o=e.getAttribute('data-o');e.setAttribute('style',o.replace(/#[0-9a-fA-F]{6}/g,function(h){var v=hslHex(h);return dark?hex(v[0],Math.min(.62,Math.max(.4,v[1]*1.5)),.3):hex(v[0],Math.min(1,v[1]*1.35),Math.max(.78,v[2]-.05))}))}}
  function homeTint(dark){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){tint(dark)});else tint(dark)}
  /* Native dark for natively light pages without a hand-made palette: re-colors the page's own CSS rules (same-origin) under html.etrog-ndark. No filter. */
  var AD = { done: false };
  function pc(tok) {
    tok = tok.trim().toLowerCase();
    if (tok === 'white') return [255, 255, 255, 1]; if (tok === 'black') return [0, 0, 0, 1];
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(tok);
    if (m) { var h = m[1]; if (h.length === 3) h = h.replace(/./g, '$&$&'); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16), 1]; }
    m = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(tok);
    if (m) { var a = m[4] === undefined ? 1 : (m[4].slice(-1) === '%' ? parseFloat(m[4]) / 100 : parseFloat(m[4])); return [+m[1], +m[2], +m[3], a]; }
    return null;
  }
  function accent(c) { var v = hsl(c[0], c[1], c[2]); return v[1] >= .45 && v[2] >= .3 && v[2] <= .72 && c[3] > .6; }
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var x = Math.max(r, g, b), n = Math.min(r, g, b), l = (x + n) / 2, s = 0, H = 0, d = x - n; if (d) { s = d / (1 - Math.abs(2 * l - 1)); H = x === r ? ((g - b) / d) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4; H *= 60; if (H < 0) H += 360; } return [H, s, l]; }
  function hx(H, s, l) { var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((H / 60) % 2 - 1)), m = l - c / 2, a = H < 60 ? [c, x, 0] : H < 120 ? [x, c, 0] : H < 180 ? [0, c, x] : H < 240 ? [0, x, c] : H < 300 ? [x, 0, c] : [c, 0, x]; return a.map(function (v) { return Math.round((v + m) * 255); }); }
  function mapc(c, kind) {
    if (c[3] === 0) return c;
    var v = hsl(c[0], c[1], c[2]), H = v[0], s = v[1], l = v[2], a = c[3];
    if (c[0] === 0 && c[1] === 0 && c[2] === 0) return c;
    if (c[0] > 240 && c[1] > 240 && c[2] > 240 && a < 1) return [255, 255, 255, a * .1];
    var out;
    if (kind === 'text') {
      if (s >= .3 && l < .72) { out = hx(H, Math.min(.9, Math.max(.5, s)), .74); }
      else if (l < .5) { out = hx(s < .35 ? 222 : H, s < .35 ? .22 : Math.min(.75, Math.max(.5, s)), l < .3 ? 1 - l * .45 - .02 : .74); }
      else out = hx(s < .35 ? 222 : H, s < .35 ? .2 : s, l);
      if (hsl(out[0], out[1], out[2])[2] < .6) out = hx(H, .6, .76);
    } else {
      if (accent(c)) return c;
      var nl = l > .985 ? .17 : l > .8 ? .06 + (1 - l) * .8 : l > .5 ? .3 - (l - .5) * .3 : l;
      if (kind === 'border') out = hx(s < .25 ? 222 : H, s < .25 ? .22 : Math.min(.5, s), l > .5 ? .34 : l);
      else if (s >= .25 && l > .75) out = hx(H, Math.min(.58, s * .8 + .1), .25);
      else out = hx(s < .25 ? 222 : H, s < .25 ? .3 : Math.min(s, .5), nl);
    }
    return [out[0], out[1], out[2], a];
  }
  function fc(c) { return c[3] >= .999 ? 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')' : 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + c[3] + ')'; }
  var CR = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)|\bwhite\b|\bblack\b/g;
  function convVal(val, kind) { return val.replace(CR, function (t) { var c = pc(t); return c ? fc(mapc(c, kind)) : t; }); }
  function selPrefix(sel) {
    return sel.split(/,(?![^(]*\))/).map(function (s) {
      s = s.trim(); if (!s) return '';
      if (s === ':root' || s === 'html') return 'html.etrog-ndark';
      if (/^(html|:root)\b/.test(s)) return 'html.etrog-ndark' + s.replace(/^(html|:root)/, '');
      return 'html.etrog-ndark ' + s;
    }).filter(Boolean).join(',');
  }
  function ruleCss(rule) {
    var st = rule.style, parts = [], hasBg = false, i, p, v;
    var clipText = /text/.test(st.getPropertyValue('background-clip') + st.getPropertyValue('-webkit-background-clip'));
    for (i = 0; i < st.length; i++) { p = st[i]; v = st.getPropertyValue(p); if (!clipText && /^background/.test(p) && /gradient|#|rgb/.test(v)) { var cs = v.match(CR) || []; for (var k = 0; k < cs.length; k++) { var c = pc(cs[k]); if (c && accent(c)) hasBg = true; } } }
    for (i = 0; i < st.length; i++) {
      p = st[i]; v = st.getPropertyValue(p);
      if (!v || /shadow|filter|^-webkit-text-fill/.test(p)) continue;
      if (v.indexOf('var(') >= 0) {
        if (p === 'color' && !hasBg) { try { var el0 = document.querySelector(rule.selectorText); if (el0) { var cc = pc(getComputedStyle(el0).color); if (cc && !(cc[0] > 200 && cc[1] > 200 && cc[2] > 200)) parts.push('color:' + fc(mapc(cc, 'text')) + '!important'); } } catch (e) {} }
        continue;
      }
      if (!(/^--/.test(p) || /color|background|border|outline|fill|stroke/.test(p))) continue;
      if (!CR.test(v)) { CR.lastIndex = 0; continue; } CR.lastIndex = 0;
      var kind = clipText && /^background/.test(p) ? 'text' : /^(border|outline)/.test(p) ? 'border' : (p === 'color' || p === '-webkit-text-fill-color' || /^--.*(ink|text|mut|fg)/.test(p) || p === 'fill' || p === 'stroke') ? 'text' : 'bg';
      if (kind === 'text' && p === 'color' && hasBg) continue;
      if (/^--/.test(p) && kind === 'bg' && /(^--p$|primary|accent)/.test(p)) { parts.push(p + ':' + convVal(v, 'text') + '!important'); continue; }
      parts.push(p + ':' + convVal(v, kind) + '!important');
    }
    return parts.length ? selPrefix(rule.selectorText) + '{' + parts.join(';') + '}' : '';
  }
  function walk(rules, out) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.type === 1) { var t = ruleCss(r); if (t) out.push(t); }
      else if (r.type === 4) { var inner = []; walk(r.cssRules, inner); if (inner.length) out.push('@media ' + r.conditionText + '{' + inner.join('\n') + '}'); }
    }
  }
  function convInline(el) {
    if (!el.hasAttribute('data-eo')) el.setAttribute('data-eo', el.getAttribute('style') || '');
    var o = el.getAttribute('data-eo'), parts = o.split(/;(?![^(]*\))/), out = [];
    for (var i = 0; i < parts.length; i++) {
      var k = parts[i].indexOf(':'); if (k < 0) continue;
      var p = parts[i].slice(0, k).trim().toLowerCase(), v = parts[i].slice(k + 1).trim();
      if (/shadow|filter/.test(p) || v.indexOf('var(') >= 0 || !/color|background|border/.test(p)) { out.push(parts[i]); continue; }
      var kind = /^border/.test(p) ? 'border' : p === 'color' ? 'text' : 'bg';
      CR.lastIndex = 0;
      out.push(p + ':' + convVal(v, kind));
    }
    el.setAttribute('style', out.join(';'));
  }
  function inlineScan() {
    var rl = document.documentElement.classList.contains('etrog-ndark');
    var els = document.querySelectorAll('[style*="#"],[style*="rgb"],[data-eo]');
    for (var i = 0; i < els.length; i++) {
      var e = els[i]; if (e.id === 'etrog-theme-btn' || e.closest('#etrog-theme-btn')) continue;
      if (rl) { if (e.getAttribute('data-es') !== e.getAttribute('style')) { convInline(e); e.setAttribute('data-es', e.getAttribute('style')); } }
      else if (e.hasAttribute('data-eo')) { e.setAttribute('style', e.getAttribute('data-eo')); e.removeAttribute('data-eo'); e.removeAttribute('data-es'); }
    }
  }
  var inlineMO = null;
  function inlineWatch() {
    inlineScan();
    if (!inlineMO && window.MutationObserver) { inlineMO = new MutationObserver(function () { if (inlineMO._busy) return; inlineMO._busy = true; setTimeout(function () { inlineScan(); inlineMO._busy = false; }, 60); }); inlineMO.observe(document.documentElement, { childList: true, subtree: true }); }
  }
  function buildAutoDark() {
    if (AD.done) return; AD.done = true;
    var out = [];
    for (var i = 0; i < document.styleSheets.length; i++) {
      var sh = document.styleSheets[i];
      if (sh.ownerNode && /^etrog-/.test(sh.ownerNode.id || '')) continue;
      try { walk(sh.cssRules, out); } catch (e) {}
    }
    out.push('html.etrog-ndark body{color:#e8ecf6}html.etrog-ndark #etrog-theme-btn{background:rgba(26,34,54,.96)!important;color:#e8ecf6!important;border-color:#3a4a68!important}html.etrog-ndark input::placeholder,html.etrog-ndark textarea::placeholder{color:#7f8aa3}');
    var st = document.createElement('style'); st.id = 'etrog-auto-dark'; st.textContent = out.join('\n'); document.head.appendChild(st);
  }
  function nl0() { return !!document.getElementById('etrog-native-light'); }
  function apply(t) {
    var nat = root.getAttribute('data-native-theme') === 'dark' ? 'dark' : 'light';
    var home = location.hostname === 'etrog-lv.github.io' && (location.pathname === '/' || location.pathname === '/index.html');
    if (home) { root.classList.toggle('etrog-hdark', t === 'dark'); root.classList.remove('etrog-dark'); homeTint(t === 'dark'); }
    else {
    var nd = nat === 'light' && document.getElementById('etrog-native-dark');
    if (!nd && nat === 'light' && !nl0()) { nd = true; if (t === 'dark') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildAutoDark); else buildAutoDark(); } }
    if (nd) { root.classList.toggle('etrog-ndark', t === 'dark'); root.classList.remove('etrog-dark'); if (nd === true) { if (document.body) inlineWatch(); else document.addEventListener('DOMContentLoaded', inlineWatch); } }
    else {
    var nl = nat === 'dark' && document.getElementById('etrog-native-light');
    if (nl) { root.classList.toggle('etrog-light', t === 'light'); root.classList.remove('etrog-dark'); }
    else root.classList.toggle('etrog-dark', t !== nat);
    }
    }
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
