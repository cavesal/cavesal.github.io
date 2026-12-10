/* CaVeSal® Calculadora Prenatal · Idiomas (ES por defecto · PT · EN).
   Capa de traducción de la interfaz: traduce en pantalla los textos visibles a partir del español original,
   sin tocar fórmulas, algoritmos, valores cargados ni enlaces. Al cambiar de idioma no se recarga la página
   y los datos ingresados se conservan. Diccionarios: calc-i18n-pt.js y calc-i18n-en.js.
   © 2026 Dr. Carlos Vera Salerno · Ley N.º 1328/1998 (Paraguay). Prohibida su copia o reproducción. */
(function (w, d) {
  'use strict';
  var KEY = 'cavesal_calc_lang', LANGS = ['es', 'pt', 'en'];
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|CODE)$/;
  var MANUAL = { 'manual-calculadora.html': { pt: 'manual-calculadora-pt.html', en: 'manual-calculadora-en.html' }, 'guia-calculadora.html': { pt: 'guia-calculadora-pt.html', en: 'guia-calculadora-en.html' }, 'bibliografia-calculadora.html': { pt: 'bibliografia-calculadora-pt.html', en: 'bibliografia-calculadora-en.html' }, 'instrucciones.html': { pt: 'instrucciones-pt.html', en: 'instrucciones-en.html' }, 'manual-cavesal-ia.html': { pt: 'manual-cavesal-ia-pt.html', en: 'manual-cavesal-ia-en.html' } };
  var lang = 'es';
  var BASE = (function () { var c = d.currentScript; return c && c.src ? c.src.replace(/calc-i18n\.js(\?.*)?$/, '') : 'js/'; })();
  function cargar(l, cb) {
    if (l === 'es' || (l === 'pt' && w.CVS_I18N_PT) || (l === 'en' && w.CVS_I18N_EN)) { cb(); return; }
    var sc = d.createElement('script');
    sc.src = BASE + 'calc-i18n-' + l + '.js';
    sc.onload = cb; sc.onerror = cb;
    (d.head || d.documentElement).appendChild(sc);
  }
  try {
    var g = localStorage.getItem(KEY) || localStorage.getItem('cavesal_lang');
    if (LANGS.indexOf(g) >= 0) lang = g;
  } catch (e) {}

  var REV = {};
  function rev() {
    if (lang === 'es') return null;
    if (!REV[lang]) { var D = dict() || {}, R = {}; for (var k in D) if (Object.prototype.hasOwnProperty.call(D, k) && k.indexOf('{') < 0) R[D[k]] = k; REV[lang] = R; }
    return REV[lang];
  }
  function dict() { return lang === 'pt' ? (w.CVS_I18N_PT || {}) : lang === 'en' ? (w.CVS_I18N_EN || {}) : null; }
  var NUM = /\d+(?:[.,]\d+)*/g;
  // Presentación de números en inglés (solo el texto mostrado; valores y cálculos no cambian):
  // 10,8 → 10.8 · 1.250,5 → 1,250.5 · 100.000 → 100,000. Las cifras ambiguas (p. ej. 1.125 o 0.235) quedan igual. ES y PT conservan su formato.
  function numero(x) {
    if (lang !== 'en') return x;
    if (/^\d+,\d+$/.test(x)) return x.replace(',', '.');
    if (/^[1-9]\d{0,2}(\.\d{3})+,\d+$/.test(x)) return x.replace(/\./g, '#').replace(',', '.').replace(/#/g, ',');
    if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(x) && (/\.\d{3}\.\d{3}/.test(x) || /0$/.test(x))) return x.replace(/\./g, ',');
    return x;
  }
  function exacta(D, s) {
    if (Object.prototype.hasOwnProperty.call(D, s)) return D[s];
    var nums = [], i = 0;
    var k = s.replace(NUM, function (m) { nums.push(m); return '{' + (i++) + '}'; });
    if (i && Object.prototype.hasOwnProperty.call(D, k)) return D[k].replace(/\{(\d+)\}/g, function (m, j) { return nums[+j] !== undefined ? numero(nums[+j]) : m; });
    return null;
  }
  var SEP = /(\s+·\s+|\.\s+|:\s+|\s+—\s+|\s+–\s+|\s+\|\s+|;\s+|\s+\/\s+|\s*→\s*|\s*\(\s*|\s*\)\s*)/;
  function traducir(s) {
    var D = dict();
    if (!D || !s) return null;
    var core = s.replace(/\s+/g, ' ').trim();
    if (!core || !/[A-Za-zÁÉÍÓÚáéíóúñÑ]/.test(core)) return null;
    var r = exacta(D, core);
    if (r === null) {
      // Texto con viñeta o flecha inicial (→, ▸, •, ·, ✓, —): traducir la frase completa conservando el prefijo.
      var pf = core.match(/^([\u2192\u25B8\u2022\u00B7\u2713\u2014\u2013-]+\s*)([\s\S]+)$/);
      if (pf) { var rp = exacta(D, pf[2]); if (rp !== null) r = pf[1] + rp; }
    }
    if (r === null) {
      // Respaldo: traducir por partes (frases separadas por puntos, «·», dos puntos, etc.).
      var partes = core.split(SEP), alguna = false;
      if (partes.length > 1) {
        for (var i = 0; i < partes.length; i += 2) {
          var p = partes[i]; if (!p) continue;
          var t = exacta(D, p) || exacta(D, p + '.');
          if (t !== null) { partes[i] = t; alguna = true; }
        }
        if (alguna) r = partes.join('');
      }
    }
    if (r === null) return null;
    var pre = s.match(/^\s*/)[0], pos = s.match(/\s*$/)[0];
    return pre + r + pos;
  }

  var ocupado = false;
  function textoNodo(n) {
    var p = n.parentNode;
    if (!p || SKIP.test(p.nodeName) || (p.closest && p.closest('[data-no-i18n],[contenteditable="true"]'))) return;
    var v = n.nodeValue;
    if (n.__cvsTr !== undefined && v === n.__cvsTr) {
      // Ya traducido por esta capa: re-traducir desde el original (cambio de idioma).
    } else {
      // Texto nuevo puesto por la app (en español). Si llega ya traducido (p. ej. innerHTML +=), se recupera el original.
      var R = rev(), c = v.replace(/\s+/g, ' ').trim();
      n.__cvsEs = (R && c && Object.prototype.hasOwnProperty.call(R, c)) ? v.replace(c, R[c]) : v;
    }
    var t = lang === 'es' ? n.__cvsEs : traducir(n.__cvsEs);
    if (t === null) t = n.__cvsEs;
    if (t !== v) { n.nodeValue = t; }
    n.__cvsTr = t;
  }
  function atributos(el) {
    if (!el.getAttribute) return;
    if (el.closest && el.closest('[data-no-i18n]')) return;
    var o = el.__cvsA || (el.__cvsA = {}), u = el.__cvsU || (el.__cvsU = {});
    var lista = ATTRS.slice();
    if (el.tagName === 'INPUT' && /^(button|submit|reset)$/i.test(el.type)) lista.push('value');
    for (var i = 0; i < lista.length; i++) {
      var a = lista[i], v = el.getAttribute(a);
      if (v === null) continue;
      if (u[a] === undefined || v !== u[a]) o[a] = v;
      var t = lang === 'es' ? o[a] : traducir(o[a]);
      if (t === null) t = o[a];
      if (t !== v) el.setAttribute(a, t);
      u[a] = t;
    }
    if (el.tagName === 'A' && el.getAttribute('href')) {
      var h = el.__cvsH || (el.__cvsH = el.getAttribute('href'));
      var base = h.split('#')[0].split('/').pop();
      if (MANUAL[base]) {
        var nh = lang === 'es' ? h : h.replace(base, MANUAL[base][lang]);
        if (el.getAttribute('href') !== nh) el.setAttribute('href', nh);
      }
    }
  }
  function recorrer(raiz) {
    if (!raiz) return;
    if (raiz.nodeType === 3) { textoNodo(raiz); return; }
    if (raiz.nodeType !== 1 && raiz.nodeType !== 9 && raiz.nodeType !== 11) return;
    if (raiz.nodeType === 1) { if (SKIP.test(raiz.nodeName)) return; atributos(raiz); }
    var tw = d.createTreeWalker(raiz, 5, null), n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 3) textoNodo(n);
      else if (SKIP.test(n.nodeName)) continue;
      else atributos(n);
    }
  }
  function titulo() {
    var o = d.__cvsTitEs, cur = d.title;
    if (o === undefined || cur !== d.__cvsTitTr) o = d.__cvsTitEs = cur;
    var t = lang === 'es' ? o : (traducir(o) || o);
    if (t !== cur) d.title = t;
    d.__cvsTitTr = t;
  }
  function aplicarTodo() {
    ocupado = true;
    d.documentElement.setAttribute('lang', lang === 'pt' ? 'pt-BR' : lang);
    recorrer(d.body);
    titulo();
    marcarSelector();
    ocupado = false;
  }

  var mo = new MutationObserver(function (recs) {
    if (lang === 'es' && !d.__cvsAlgunaVez) return;
    for (var i = 0; i < recs.length; i++) {
      var r = recs[i];
      if (r.type === 'childList') { for (var j = 0; j < r.addedNodes.length; j++) recorrer(r.addedNodes[j]); }
      else if (r.type === 'characterData') textoNodo(r.target);
      else if (r.type === 'attributes') atributos(r.target);
    }
    if (d.title !== d.__cvsTitTr) titulo();
  });

  // Mensajes emergentes (alert / confirm / prompt) en el idioma elegido.
  function trMsg(m) {
    if (lang === 'es' || m === undefined || m === null) return m;
    var s = String(m), t = traducir(s);
    if (t !== null) return t;
    return s.split('\n').map(function (l) { return traducir(l) || l; }).join('\n');
  }
  ['alert', 'confirm', 'prompt'].forEach(function (f) {
    var orig = w[f];
    if (!orig) return;
    w[f] = function (m) { var a = Array.prototype.slice.call(arguments); a[0] = trMsg(m); return orig.apply(w, a); };
  });

  // Selector ES | PT | EN
  var CSS = '.lang-sel{display:inline-flex;align-items:center;gap:2px;margin-left:auto;flex:none;border:1px solid var(--line,#d0e8ed);border-radius:999px;background:var(--surface,#fff);padding:2px;font:600 .78rem/1 var(--body,system-ui,sans-serif)}' +
    '.lang-sel button{border:0;background:transparent;color:var(--ink-soft,#4a6274);padding:7px 8px;border-radius:999px;cursor:pointer;font:inherit;min-width:32px}' +
    '.lang-sel button[aria-pressed="true"]{background:var(--teal,#0b8e9f);color:var(--on-teal,#fff)}' +
    '.lang-sel + .btn-tema{margin-left:8px}' +
    '.topbar .lang-sel.lang-fin{margin-left:auto}';
  function selector() {
    if (d.querySelector('.lang-sel')) return;
    var st = d.createElement('style'); st.textContent = CSS; d.head.appendChild(st);
    var box = d.createElement('div');
    box.className = 'lang-sel'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Idioma · Language');
    box.setAttribute('data-no-i18n', '');
    box.innerHTML = LANGS.map(function (l) { return '<button type="button" data-lang="' + l + '" aria-pressed="false" lang="' + l + '">' + l.toUpperCase() + '</button>'; }).join('');
    var inst = d.getElementById('btn_instalar');
    if (inst && inst.parentNode) { box.style.marginLeft = 'auto'; box.style.marginRight = '6px'; inst.parentNode.insertBefore(box, inst); }
    else {
    var tema = d.getElementById('btnTema'), bar = d.querySelector('.app-shell > .topbar, body > .topbar, .topbar');
    if (tema && tema.parentNode) tema.parentNode.insertBefore(box, tema);
    else if (bar) { box.className += ' lang-fin'; bar.appendChild(box); }
    else return;
    }
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-lang]'); if (!b) return;
      cambiar(b.getAttribute('data-lang'));
    });
  }
  function marcarSelector() {
    var bs = d.querySelectorAll('.lang-sel [data-lang]');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(bs[i].getAttribute('data-lang') === lang));
  }
  function cambiar(l) {
    if (LANGS.indexOf(l) < 0 || l === lang) { marcarSelector(); return; }
    try { localStorage.setItem(KEY, l); localStorage.setItem('cavesal_lang', l); } catch (e) {}
    cargar(l, function () {
      lang = l; d.__cvsAlgunaVez = true;
      aplicarTodo();
      w.dispatchEvent(new CustomEvent('cvs:idioma', { detail: { lang: l } }));
    });
  }
  function tr(s) { var t = traducir(String(s || '')); return t === null ? '' : t; }

  function iniciar() {
    selector();
    if (lang !== 'es') d.__cvsAlgunaVez = true;
    marcarSelector();
    cargar(lang, aplicarTodo);
    mo.observe(d.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(['value']) });
  }
  w.CVS_I18N = { idioma: function () { return lang; }, cambiar: cambiar, tr: tr, t: function (s) { return tr(s) || s; } };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})(window, document);
