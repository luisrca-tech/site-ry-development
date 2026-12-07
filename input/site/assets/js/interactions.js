(function () {
  /* ao recarregar, sempre volta ao topo */
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  window.scrollTo(0, 0);
  window.addEventListener('load', function () { window.scrollTo(0, 0); setTimeout(function () { window.scrollTo(0, 0); }, 120); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) window.scrollTo(0, 0); });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  var ORDER = ['home-3'];
  var LABEL = { 'home-1': 'Home Version 01', 'approach-1': 'Approach Version 01', 'home-2': 'Home Version 02', 'approach-2': 'Approach Version 02',
    'home-3': 'Home Version 03', 'approach-3': 'Approach Version 03', 'sg-1': 'Styleguide Version 01', 'sg-2': 'Styleguide Version 02', 'sg-3': 'Styleguide Version 03' };
  var introHold = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = null, curEl = null;

  /* ============ GLOBAIS (valem para todas as páginas) ============ */

  /* texto roll: letra a letra, a cópia entra por baixo */
  $$('[data-roll]').forEach(function (el) {
    var txt = el.textContent.trim();
    el.setAttribute('aria-label', txt);
    var w = document.createElement('span');
    w.className = 'roll'; w.setAttribute('aria-hidden', 'true');
    Array.from(txt).forEach(function (ch, i) {
      var s = document.createElement('span');
      s.className = 'c'; s.textContent = ch; s.setAttribute('data-c', ch);
      s.style.setProperty('--i', i);
      w.appendChild(s);
    });
    var keep = Array.prototype.slice.call(el.children);
    el.textContent = ''; el.appendChild(w); keep.forEach(function (k) { el.appendChild(k); });
  });

  /* copiar e-mail */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      try { navigator.clipboard.writeText(b.getAttribute('data-copy')); } catch (e) {}
      b.classList.add('done'); setTimeout(function () { b.classList.remove('done'); }, 1500);
    });
  });

  /* links sem destino não pulam a página */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  });

  /* cursor personalizado */
  if (fine && !reduce) { /* ponto branco (blend exclusion) como na referência; seta nativa mantida */
    root.classList.add('has-cursor');
    var cu = $('.cursor'), cw = $('.cursor.cw'), lbl = cw.querySelector('.cl');
    var tx = -100, ty = -100, x = tx, y = ty;
    var lc = 0;
    function lightOn(e) {
      var n = document.elementFromPoint(e.clientX, e.clientY), light = true;
      while (n && n !== document.documentElement) {
        if (/^(IMG|VIDEO|SVG|CANVAS)$/i.test(n.tagName) || n.classList.contains('ph') || n.classList.contains('im')) { light = false; break; }
        var c = getComputedStyle(n).backgroundColor, m = c.match(/[\d.]+/g);
        if (m && (m.length < 4 || +m[3] > 0.5)) { light = (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) > 128; break; }
        n = n.parentElement;
      }
      return !light;
    }
    window.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; cu.classList.remove('hide'); cw.classList.remove('hide'); var t = performance.now(); if (t - lc > 60) { lc = t;  } }, { passive: true });
    document.addEventListener('pointerleave', function () { cu.classList.add('hide'); cw.classList.add('hide'); });
    (function loop() { x += (tx - x) * 0.35; y += (ty - y) * 0.35; cu.style.transform = cw.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', function (e) {
      var v = e.target.closest('[data-cursor]');
      var l = e.target.closest('a,button,[role=button]');
      cw.classList.toggle('view', !!v);
      if (v) {
        lbl.textContent = v.getAttribute('data-cursor');
        var n = e.target, dk = false;
        while (n && n !== document.documentElement) {
          if (/^(IMG|VIDEO|SVG|CANVAS)$/i.test(n.tagName) || n.classList.contains('ph') || n.classList.contains('im')) break;
          var cc = getComputedStyle(n).backgroundColor, mm = cc.match(/[\d.]+/g);
          if (mm && (mm.length < 4 || +mm[3] > 0.5)) { dk = (0.299 * mm[0] + 0.587 * mm[1] + 0.114 * mm[2]) < 128; break; }
          n = n.parentElement;
        }
        cw.classList.toggle('ondk', dk);
      }
    });
  }

  /* dropdowns do First Look */
  var dds = $$('.dd');
  function closeAll(except) { dds.forEach(function (d) { if (d !== except) { d.classList.remove('open'); d.querySelector('u').setAttribute('aria-expanded', 'false'); } }); }
  dds.forEach(function (d) {
    var u = d.querySelector('u'), suf = d.getAttribute('data-suffix') || '';
    var lis = $$('li', d);
    function toggle() { var o = d.classList.contains('open'); closeAll(d); d.classList.toggle('open', !o); u.setAttribute('aria-expanded', String(!o)); }
    function pick(li) {
      u.textContent = li.textContent + suf; d.setAttribute('data-val', li.textContent);
      lis.forEach(function (z) { z.setAttribute('aria-selected', String(z === li)); });
      d.classList.remove('open'); u.setAttribute('aria-expanded', 'false'); u.focus();
    }
    u.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
    u.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    lis.forEach(function (li) {
      li.addEventListener('click', function (e) { e.stopPropagation(); pick(li); });
      li.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(li); }
        else if (e.key === 'ArrowDown' && li.nextElementSibling) { e.preventDefault(); li.nextElementSibling.focus(); }
        else if (e.key === 'ArrowUp' && li.previousElementSibling) { e.preventDefault(); li.previousElementSibling.focus(); }
        else if (e.key === 'Escape') { d.classList.remove('open'); u.focus(); }
      });
    });
    lis[0].setAttribute('aria-selected', 'true');
  });
  document.addEventListener('click', function () { closeAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  $$('a.cta').forEach(function (cta) {
    cta.addEventListener('click', function () {
      var sec = cta.closest('section'), mail = sec.querySelector('input.mail');
      var v = function (k, f) { var d = sec.querySelector('.dd[data-key=' + k + ']'); return d.getAttribute('data-val') || f; };
      var body = 'I’m ' + v('who', 'Buying a Home') + ' and looking for ' + v('beds', '4 Bedrooms') + ' within ' + v('when', '6 Months') + '.\n\nMy email: ' + (mail.value || '');
      cta.href = 'mailto:hello@ry.development?subject=' + encodeURIComponent('First look') + '&body=' + encodeURIComponent(body);
    });
  });

  /* ============ TÍTULOS: linhas sobem de baixo para cima dentro de um quadro ============ */
  function unsplit(el) {
    $$(':scope>.ln', el).forEach(function (ln) {
      var inner = ln.firstElementChild, br = ln.hasAttribute('data-br'), sp = ln.hasAttribute('data-sp');
      while (inner.firstChild) el.insertBefore(inner.firstChild, ln);
      if (sp) el.insertBefore(document.createTextNode(' '), ln);
      if (br) el.insertBefore(document.createElement('br'), ln);
      el.removeChild(ln);
    });
    el.normalize();
    el.classList.remove('sp');
  }
  function mkLine(nodes, i, el, flags) {
    var ln = document.createElement('span'), inn = document.createElement('span');
    ln.className = 'ln'; inn.style.setProperty('--i', i);
    nodes.forEach(function (n) { inn.appendChild(n); });
    if (flags && flags.br) ln.setAttribute('data-br', '1');
    if (flags && flags.sp) ln.setAttribute('data-sp', '1');
    ln.appendChild(inn); el.appendChild(ln);
  }
  function split(el) {
    if (el.classList.contains('sp')) unsplit(el);
    var kids = el.getAttribute('data-lines') === 'kids';
    if (kids) {
      var cs = Array.prototype.slice.call(el.children);
      cs.forEach(function (c, i) { el.removeChild(c); mkLine([c], i, el); });
      el.classList.add('sp'); return;
    }
    var units = [], fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.textContent.split(/\s+/).forEach(function (w) {
          if (!w) return;
          var s = document.createElement('span'); s.className = 'w'; s.textContent = w; units.push({ w: s, node: s.firstChild, txt: true });
        });
      } else if (n.nodeName === 'BR') { units.push({ br: true }); }
      else { units.push({ w: n, node: n, el: true }); }
    });
    el.textContent = '';
    units.forEach(function (u, i) {
      if (u.br) { el.appendChild(document.createElement('br')); return; }
      el.appendChild(u.w); el.appendChild(document.createTextNode(' '));
    });
    var lines = [], curL = [], lastC = null, brNext = false;
    units.forEach(function (u) {
      if (u.br) { if (curL.length) lines.push({ u: curL, br: true }); curL = []; lastC = null; return; }
      var r = u.w.getBoundingClientRect(), c = r.top + r.height / 2;
      if (lastC !== null && Math.abs(c - lastC) > fs * 0.5) { lines.push({ u: curL }); curL = []; }
      curL.push(u); lastC = c;
    });
    if (curL.length) lines.push({ u: curL });
    el.textContent = '';
    lines.forEach(function (L, i) {
      var nodes = [];
      L.u.forEach(function (u, j) {
        if (u.el) nodes.push(u.node); else nodes.push(document.createTextNode(u.node.textContent));
        if (j < L.u.length - 1) nodes.push(document.createTextNode(' '));
      });
      mkLine(nodes, i, el, { br: L.br, sp: !L.br && i < lines.length - 1 });
    });
    el.classList.add('sp');
  }
  function splitAll(pg) { $$('.ttl', pg).forEach(split); pg._dirty = false; }

  var titleIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target; titleIO.unobserve(t);
      t.classList.add('go');
      setTimeout(function () { t.classList.add('done'); }, 2600);
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' }) : null;
  /* hero V1: o segundo título nasce alinhado à esquerda, logo abaixo do primeiro, e depois desliza para o seu lugar no layout */
  function heroTitle(pg) {
    var t = $('.hero-t', pg); if (!t) return;
    clearTimeout(t._t1); clearTimeout(t._t2);
    $$('.hw', t).forEach(function (e) { e.style.transition = ''; e.style.transform = ''; });
    t.classList.remove('hgo', 'moved');
    if (reduce) { t.classList.add('hgo', 'moved'); return; }
    if (introHold) return;
    t._t1 = setTimeout(function () { t.classList.add('hgo'); }, 120);
    t._t2 = setTimeout(function () { heroMove(t); }, 1400);
  }
  /* "YOU'LL LIVE WITH" e "ALL OF IT." saem da esquerda e vão para a extrema direita do grid (FLIP) */
  function heroMove(t) {
    var els = $$('.hw.mv', t);
    var f = els.map(function (e) { return e.getBoundingClientRect().left; });
    t.classList.add('moved');
    els.forEach(function (e, i) {
      e.style.transition = 'none';
      e.style.transform = 'translateX(' + (f[i] - e.getBoundingClientRect().left) + 'px)';
    });
    void t.offsetWidth;
    els.forEach(function (e) {
      e.style.transition = 'transform 1.5s cubic-bezier(.7,0,.2,1)'; e.style.transform = 'none';
    });
  }
  function armTitles(pg) {
    heroTitle(pg);
    $$('.ttl', pg).forEach(function (t) {
      t.classList.remove('go', 'done');
      if (reduce || !titleIO) { t.classList.add('go', 'done'); return; }
      if (t.closest('.hero')) {
        if (introHold) return;
        t.style.setProperty('--hd', '0');
        setTimeout(function () { t.classList.add('go'); setTimeout(function () { t.classList.add('done'); }, 2600); }, 120);
      } else { titleIO.unobserve(t); titleIO.observe(t); }
    });
  }

  /* ============ REVELAR AO ROLAR ============ */
  var LEGACY = '.eyebrow,.why .copy p,.why .wl,.homes .home,.quote .pager,.quote .qwrap,.quote .pil,' +
    '.look h2,.inv h2,.inv li,.inv .card,.inv .btns,.build h2,.fig,.foot h2,.fcol,.fbot,.stamp,.hero .lede,.hero .scroll';
  var revIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target; revIO.unobserve(t); t.classList.add('in');
      var dl = parseFloat(t.style.getPropertyValue('--d')) || 0;
      setTimeout(function () { t.classList.remove('rv', 'in'); t.style.removeProperty('--d'); }, dl + 1700);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  var revIO0 = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var t = e.target; revIO0.unobserve(t); t.classList.add('in');
      var dl = parseFloat(t.style.getPropertyValue('--d')) || 0;
      setTimeout(function () { t.classList.remove('rv', 'in'); t.style.removeProperty('--d'); }, dl + 1700);
    });
  }, { threshold: 0 }) : null;
  /* V3: bordas viram linhas que se desenham ao entrar na tela */
  var lnIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; lnIO.unobserve(el);
      el._lns.forEach(function (l) { l.n.classList.add('in'); });
      setTimeout(function () {
        el._lns.forEach(function (l) { l.n.remove(); el.style[l.p] = ''; });
        if (el._lpos) el.style.position = '';
        el._lns = null;
      }, 1300 + (el._ld || 0) + 120);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -4% 0px' }) : null;
  function armLines(pg) {
    if (reduce || !lnIO || pg.getAttribute('data-fx') !== '3') return;
    $$('.st,.n3,.prow,.rrow,.srow,.tl,.ilist li', pg).forEach(function (el) {
      if (el._lns) return;
      var cs = getComputedStyle(el), lns = [];
      [['t', 'borderTop', 'borderTopColor'], ['b', 'borderBottom', 'borderBottomColor']].forEach(function (s) {
        var w = parseFloat(cs[s[1] + 'Width']);
        if (!(w >= 1) || cs[s[1] + 'Style'] === 'none') return;
        var col = cs[s[2]]; if (/rgba\(.*,\s*0\)$/.test(col)) return;
        var n = document.createElement('i'); n.className = 'rln ' + s[0]; n.style.setProperty('--lc', col);
        lns.push({ n: n, p: s[2] });
      });
      if (!lns.length) return;
      var sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      el._ld = (sib % 5) * 90;
      if (cs.position === 'static') { el.style.position = 'relative'; el._lpos = true; }
      lns.forEach(function (l) { l.n.style.setProperty('--ld', el._ld + 'ms'); el.appendChild(l.n); el.style[l.p] = 'transparent'; });
      el._lns = lns; lnIO.observe(el);
    });
  }
  /* V3: entrada de imagens (máscara que revela de baixo p/ cima + zoom out) */
  var imPend = [], imK = 0, imT = 0;
  function imGo(el) {
    el.style.setProperty('--id', (imK++ % 4 * 140) + 'ms');
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('iin'); }); });
    setTimeout(function () { el.classList.remove('irv', 'iin'); el.style.removeProperty('--id'); }, 3200);
  }
  function imScan() {
    if (!imPend.length) return;
    var H = window.innerHeight, W = window.innerWidth;
    imPend = imPend.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return true;
      if (r.top < H * 0.9 && r.bottom > 0 && r.left < W * 0.96 && r.right > 0) { imGo(el); return false; }
      return true;
    });
  }
  window.addEventListener('scroll', imScan, { passive: true });
  window.addEventListener('resize', imScan); setInterval(imScan, 250);
  function armImages(pg) {
    if (reduce || pg.getAttribute('data-fx') !== '3') return;
    $$('.fig2 .ph, .a3pic, .a3pi', pg).forEach(function (el) {
      if (el._irv) return; el._irv = true; el.classList.add('irv'); imPend.push(el);
    });
    clearTimeout(imT); imT = setTimeout(imScan, 60);
  }
  /* V3: distância título → conteúdo = 80px (u) em todas as seções */
  var GAPS = {};  /* produção: alturas e espaços seguem o Figma (CSS), não o ajuste automático */
  function gapFix(pg) {
    if (!pg || pg.getAttribute('data-fx') !== '3') return;
    var pr = pg._probe;
    if (!pr) { pr = pg._probe = document.createElement('i'); pr.setAttribute('aria-hidden', 'true'); pr.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;width:calc(80*var(--u));height:1px'; pg.appendChild(pr); }
    var u80 = pr.offsetWidth; if (!u80) return;
    Object.keys(GAPS).forEach(function (k) {
      $$('section.' + k, pg).forEach(function (s) {
        var t = $('.ttl, .big', s), c = $(GAPS[k], s); if (!t || !c) return;
        var top = t.offsetTop + t.offsetHeight + u80;
        c.style.top = top + 'px'; c.style.bottom = 'auto';
        var h = Math.round(top + c.offsetHeight + u80);
        s.style.height = h + 'px';
        var pt = s.closest('.pintrack'); if (pt) pt.style.setProperty('--need', (h / (u80 / 80)).toFixed(1));
      });
    });
    if (document.documentElement.hasAttribute('data-sp02')) $$('section.look2.s3', pg).forEach(function (s) {
      var h2 = $('h2', s); if (!h2) return;
      s.style.height = Math.round(h2.offsetTop + h2.offsetHeight + u80 * 2) + 'px';
    });
  }
  function armReveal(pg) {
    var els = $$(LEGACY + ',.rvh', pg).filter(function (el, i, a) { return a.indexOf(el) === i && !el.closest('[data-clone]'); });
    els.forEach(function (el) {
      el.classList.remove('in'); el.classList.add('rv');
      var d = 0, sib = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      if (el.matches('.hero .lede')) d = 650;
      else if (el.matches('.hero .scroll')) d = 800;
      else if (el.matches('.inv li,.quote .pil')) d = sib * 110;
      else if (el.matches('.fcol')) d = $$('.fcol', el.parentNode).indexOf(el) * 120;
      else if (el.matches('.st,.stp,.pc,.n3,.prow,.rrow,.srow,.acc-i,.fig2,.tl,.tl2,.gi,.ilist li')) d = (sib % 4) * 100;
      el.style.setProperty('--d', d + 'ms');
      if (reduce || !revIO) { el.classList.add('in'); return; }
      if (el.closest('.hero')) {
        if (introHold) return;
        setTimeout(function () { el.classList.add('in'); setTimeout(function () { el.classList.remove('rv', 'in'); el.style.removeProperty('--d'); }, d + 1700); }, 60);
      } else { var io = el.closest('footer') ? revIO0 : revIO; io.unobserve(el); io.observe(el); }
    });    armLines(pg); armImages(pg); gapFix(pg);
  }

  /* contagem dos números */
  var cntIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; cntIO.unobserve(el);
      var m = el._m, to = parseFloat(m[2]), t0 = performance.now(), dur = 1500;
      el._run = t0;
      (function step(t) {
        var p = Math.min(1, (t - t0) / dur), k = 1 - Math.pow(1 - p, 4);
        el.textContent = m[1] + Math.round(to * k) + m[3];
        if (p < 1 && el._run === t0) requestAnimationFrame(step); else el.textContent = el._o;
      })(t0);
    });
  }, { threshold: 0.6 }) : null;
  function armCount(pg) {
    $$('[data-count]', pg).forEach(function (el) {
      if (!el._o) { el._o = el.textContent; el._m = el._o.match(/^(\D*)([\d.]+)(.*)$/); }
      el._run = 0; el.textContent = el._o;
      if (reduce || !cntIO || !el._m) return;
      el.textContent = el._m[1] + '0' + el._m[3];
      cntIO.unobserve(el); cntIO.observe(el);
    });
  }

  /* ============ SLIDERS ============ */
  /* troca com timer de 10s + barra de progresso (Why Ry, depoimentos, passos) */
  function slider(sec, items, apply, swapSel) {
    if (!sec) return null;
    var pg = $('.pager', sec), rule = $('.rule', pg), cnt = $('.cnt', pg);
    var btns = $$('button', pg), sw = $(swapSel, sec), i = 0, busy = false;
    function restart() { rule.classList.remove('run'); void rule.offsetWidth; rule.classList.add('run'); }
    function go(n) {
      if (busy) return; busy = true;
      i = (n + items.length) % items.length;
      restart();
      sw.classList.add('sw-out');
      setTimeout(function () {
        apply(items[i], i); cnt.textContent = pad(i + 1) + '/' + pad(items.length);
        sw.classList.remove('sw-out'); sw.classList.add('sw-pre'); void sw.offsetWidth; sw.classList.remove('sw-pre');
        setTimeout(function () { busy = false; }, 450);
      }, reduce ? 0 : 350);
    }
    btns[0].addEventListener('click', function () { go(i - 1); });
    btns[1].addEventListener('click', function () { go(i + 1); });
    rule.addEventListener('animationend', function () { go(i + 1); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { rule.classList.toggle('paused', !es[0].isIntersecting); }, { threshold: 0.2 }).observe(sec);
    }
    return { reset: function () { i = 0; busy = false; sw.classList.remove('sw-out', 'sw-pre'); apply(items[0], 0); cnt.textContent = pad(1) + '/' + pad(items.length); restart(); } };
  }

  /* depoimentos em faixa horizontal (Home V2/V3) e linha do tempo (Approach) */
  function hslider(sec, o) {
    var view = $(o.track, sec), cards = $$(o.card, sec), N = cards.length, i = 0;
    var cnt = $('.tcnt', sec) || $('.cnt', sec), prev = $('.tprev', sec), next = $('.tnext', sec) || null;
    var pgr = $('.pager', sec), rule = $('.trule', sec) || (pgr && $('.rule', pgr));
    if (pgr) { var b = $$('button', pgr); prev = b[0]; next = b[1]; }
    var sep = o.sep || '-', visible = o.visible || 1;
    function step() { return cards[0].offsetWidth + (parseFloat(getComputedStyle(view).columnGap) || 0); }
    function show() {
      cards.forEach(function (c, k) { c.classList.toggle('on', k === i); });
      view.style.transform = 'translateX(' + (-(o.noClamp ? i : Math.min(i, Math.max(0, N - visible))) * step()) + 'px)';
      if (cnt) cnt.textContent = pad(i + 1) + sep + pad(N);
      sec.classList.toggle('at0', i === 0); sec.classList.toggle('atend', i >= Math.max(0, N - visible));
    }
    function restart() { if (!rule || o.noTimer) return; var r = rule.classList.contains('rule') ? rule : rule; r.classList.remove('run'); void r.offsetWidth; r.classList.add('run'); }
    function go(n) { i = (n + N) % N; show(); restart(); }
    if (prev) prev.addEventListener('click', function () { go(i - 1); });
    if (next) next.addEventListener('click', function () { go(i + 1); });
    if (rule && !o.noTimer) {
      rule.addEventListener('animationend', function () { go(i + 1); });
      new IntersectionObserver(function (es) { rule.classList.toggle('paused', !es[0].isIntersecting); }, { threshold: 0.2 }).observe(sec);
    }
    if (o.hover) cards.forEach(function (c, k) { c.addEventListener('click', function () { go(k); }); });
    if (o.drag) {
      var vw = view.parentNode, dx0 = 0, dn = false, mv = false, base = 0;
      vw.setAttribute('data-cursor', 'Drag'); vw.setAttribute('tabindex', '0');
      function maxI() { return Math.max(0, N - visible); }
      vw.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; dn = true; mv = false; dx0 = e.clientX; base = -i * step(); });
      window.addEventListener('pointermove', function (e) {
        if (!dn) return; var d = e.clientX - dx0;
        if (!mv && Math.abs(d) > 6) { mv = true; vw.classList.add('drag'); }
        if (mv) {
          var mn = -maxI() * step(), t = Math.max(mn - 70, Math.min(70, base + d));
          view.style.transform = 'translateX(' + t + 'px)';
          var s = window.getSelection && window.getSelection(); if (s && s.rangeCount) s.removeAllRanges();
        }
      });
      function endDrag(e) {
        if (!dn) return; dn = false; vw.classList.remove('drag');
        if (mv) { var d = e.clientX - dx0, n = i; if (Math.abs(d) > step() * .15) n = d < 0 ? i + 1 : i - 1; i = Math.max(0, Math.min(maxI(), n)); show(); restart(); }
      }
      window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
      vw.addEventListener('click', function (e) { if (mv) { e.preventDefault(); e.stopPropagation(); mv = false; } }, true);
      vw.addEventListener('dragstart', function (e) { e.preventDefault(); });
      vw.addEventListener('selectstart', function (e) { if (dn) e.preventDefault(); });
      vw.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { i = Math.min(maxI(), i + 1); show(); restart(); e.preventDefault(); } else if (e.key === 'ArrowLeft') { i = Math.max(0, i - 1); show(); restart(); e.preventDefault(); } });
    }
    window.addEventListener('resize', show);
    return { reset: function () { i = 0; view.style.transition = 'none'; show(); void view.offsetWidth; view.style.transition = ''; restart(); }, show: show };
  }

  /* lista com item ativo (hover/foco/clique) */
  function actList(box, sel, onAct, hoverOnly) {
    var items = $$(sel, box);
    function set(i) {
      items.forEach(function (it, k) { it.classList.toggle('act', k === i); });
      if (hoverOnly) box.classList.toggle('hov', i >= 0);
      if (onAct) onAct(i, items[i]);
    }
    items.forEach(function (it, k) {
      it.addEventListener('mouseenter', function () { set(k); });
      it.addEventListener('focus', function () { set(k); });
      it.addEventListener('click', function () { set(k); });
    });
    if (hoverOnly) box.addEventListener('mouseleave', function () { set(-1); });
    set(hoverOnly ? -1 : 0);
    return { reset: function () { set(hoverOnly ? -1 : 0); }, set: set };
  }
  function pick(list, i, cls) { $$(list).forEach(function (el, k) { el.classList.toggle(cls || 'on', k === i); }); }


  /* ============ BLOCOS FIXOS: o scroll troca os passos (e só então libera a página) ============ */
  var PK = 1.12;
  function pinSteps(track, n, fn) {
    var last = -1, box = track.firstElementChild;
    function prog() {
      var r = track.getBoundingClientRect(), span = Math.max(1, track.offsetHeight - box.offsetHeight);
      return Math.min(1, Math.max(0, -r.top / span));
    }
    function idxOf(p) { return Math.min(n - 1, Math.floor(p * n * PK)); }
    return {
      update: function () { var i = idxOf(prog()); if (i !== last) { last = i; fn(i); } },
      reset: function () { last = -1; this.update(); },
      goto: function (i) {
        var r = track.getBoundingClientRect(), span = Math.max(1, track.offsetHeight - box.offsetHeight);
        var y = window.scrollY + r.top + ((i + 0.5) / (n * PK)) * span;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    };
  }

  /* troca de itens conforme a posição da seção na tela (sem pin, sem travar o scroll) */
  function flowSteps(sec, n, fn) {
    var last = -1;
    function prog() {
      var r = sec.getBoundingClientRect(), vh = window.innerHeight;
      return Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height * 0.7 + vh * 0.3)));
    }
    return {
      update: function () { var i = Math.min(n - 1, Math.floor(prog() * n)); if (i !== last) { last = i; fn(i); } },
      reset: function () { last = -1; this.update(); },
      goto: function () {}
    };
  }

  /* ============ CARROSSEL INFINITO ============ */
  var dragging = 0, lockY = 0;
  window.addEventListener('scroll', function () { if (dragging && Math.abs(window.scrollY - lockY) > 0.5) window.scrollTo({ top: lockY, behavior: 'instant' }); }, { passive: true });
  window.addEventListener('wheel', function (e) { if (dragging || introHold) e.preventDefault(); }, { passive: false });
  window.addEventListener('touchmove', function (e) { if (introHold) e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', function (e) {
    if ((dragging || introHold) && /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key)) e.preventDefault();
  });
  function loopTrack(t) {
    var kids = Array.prototype.slice.call(t.children);
    if (!kids.length) return;
    var before = document.createDocumentFragment(), after = document.createDocumentFragment();
    kids.forEach(function (k) {
      [before, after].forEach(function (f) {
        var c = k.cloneNode(true); c.setAttribute('data-clone', ''); c.setAttribute('aria-hidden', 'true');
        c.classList.remove('rv', 'in'); f.appendChild(c);
      });
    });
    t.insertBefore(before, t.firstChild); t.appendChild(after);
    var padL = function () { return parseFloat(getComputedStyle(t).paddingLeft) || 0; };
    var s0 = function () { return kids[0].offsetLeft; };
    var W = function () { return t.children[kids.length * 2].offsetLeft - kids[0].offsetLeft; };
    t._home = function () { return s0() - padL(); };
    /* mantém a posição sempre dentro do conjunto do meio */
    function wrap() {
      var w = W(), lo = s0() - padL(), x = t.scrollLeft, d = 0;
      if (x < lo) d = w; else if (x >= lo + w) d = -w;
      if (d) t.scrollLeft = x + d;
      return d;
    }
    t.addEventListener('scroll', wrap, { passive: true });
    t.addEventListener('dragstart', function (e) { e.preventDefault(); });

    var down = false, sx = 0, sl = 0, lx = 0, lt = 0, vel = 0, raf = 0, moved = false;
    function glide() {
      if (Math.abs(vel) < 0.04) return;
      t.scrollLeft += vel * 16; wrap(); vel *= 0.94;
      raf = requestAnimationFrame(glide);
    }
    t.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = t.scrollLeft; lx = e.clientX; lt = performance.now(); vel = 0;
      cancelAnimationFrame(raf);
    });
    t.addEventListener('pointermove', function (e) {
      if (!down) return;
      if (!moved && Math.abs(e.clientX - sx) > 4) {
        moved = true; if (!dragging) lockY = window.scrollY; dragging++; t.classList.add('drag');
        try { t.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (!moved) return;
      var now = performance.now(), dt = Math.max(1, now - lt);
      vel = vel * 0.6 + ((lx - e.clientX) / dt) * 0.4; lx = e.clientX; lt = now;
      t.scrollLeft = sl - (e.clientX - sx);
      var d = wrap(); if (d) sl += d;
    });
    function up() {
      if (!down) return; down = false;
      if (moved) {
        dragging = Math.max(0, dragging - 1); t.classList.remove('drag');
        if (performance.now() - lt > 90) vel = 0;
        raf = requestAnimationFrame(glide);
      }
    }
    t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
    window.addEventListener('pointerup', up);
    t.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }

  /* ============ INICIALIZAÇÃO POR PÁGINA (uma vez) ============ */
  function initPage(pg) {
    var st = pg._st, id = pg.getAttribute('data-page');
    st.sliders = [];
    st.hero = $('.hero .ph', pg);

    /* carrosséis arrastáveis — infinitos (looping) */
    $$('.track', pg).forEach(function (t) { loopTrack(t); });

    /* Home V1 */
    var why = $('.why', pg);
    if (why) {
      var stat = $('.stat', why);
      st.sliders.push(slider(why, [
        ['$200M', 'in development completed'], ['87%', 'of our first 100 homes sold before listing']
      ], function (d) { $('b', stat).textContent = d[0]; $('span', stat).textContent = d[1]; }, '.stat'));
    }
    var quote = $('.quote', pg);
    if (quote) {
      var qin = $('.qin', quote);
      st.sliders.push(slider(quote, QUOTES, function (d) { $('blockquote', qin).textContent = d[0]; $('.who', qin).textContent = d[1]; }, '.qin'));
    }

    /* Approach V1 */
    var a1q = $('#a1q', pg);
    if (a1q) {
      var q2 = $('.qin', a1q);
      st.sliders.push(slider(a1q, QUOTES.slice(0, 3), function (d) { $('blockquote', q2).textContent = d[0]; $('.who', q2).textContent = d[1]; }, '.qin'));
    }
    st.pins = [];
    var wt = $('#a1wt', pg);
    if (wt) {
      var wp = $$('.a1pic .ph', wt), wl = -1;
      st.pins.push(flowSteps(wt, wp.length, function (i) {
        wp.forEach(function (p, k) { p.classList.remove('prev'); if (k === wl && k !== i) p.classList.add('prev'); p.classList.toggle('on', k === i); });
        wl = i;
      }));
    }
    var acc = $('#acc', pg), pt = $('#a1pt', pg);
    if (acc && pt) {
      var apics = $$('.accpic .ph', pg), last = -1, aitems = $$('.acc-i', acc);
      var pin = pinSteps(pt, aitems.length, function (i) {
        aitems.forEach(function (it, k) { it.classList.toggle('act', k === i); });
        apics.forEach(function (p, k) { p.classList.remove('prev'); if (k === last && k !== i) p.classList.add('prev'); p.classList.toggle('on', k === i); });
        last = i;
      });
      st.pins.push(pin);
      aitems.forEach(function (it, k) { it.addEventListener('click', function () { pin.goto(k); }); });
    } else if (acc) {
      var apics2 = $$('.accpic .ph', pg), last2 = 0;
      st.lists = (st.lists || []);
      st.lists.push(actList(acc, '.acc-i', function (i) {
        apics2.forEach(function (p, k) { p.classList.remove('prev'); if (k === last2 && k !== i) p.classList.add('prev'); p.classList.toggle('on', k === i); });
        last2 = i;
      }));
    }
    var tl1 = $('#tl1', pg);
    if (tl1) st.sliders.push(hslider(tl1, { track: '.tltrack', card: '.tl', sep: '/', visible: 3, drag: true }));
    var a3pw = $('#a3pw', pg), a3pt = $('#a3pt', pg);
    if (a3pw && a3pt) {
      var pcs = $$('.pc', a3pw), pis = $$('.a3pi .ph', a3pw);
      st.pins.push(pinSteps(a3pt, pcs.length, function (i) {
        pcs.forEach(function (c, k) { c.classList.toggle('on', k === i); });
        pis.forEach(function (c, k) { c.classList.toggle('on', k === i); });
      }));
    }
    var tl3 = $('#tl3', pg);
    if (tl3) st.sliders.push(hslider(tl3, { track: '.tltrack', card: '.tl', sep: '-', visible: 4, noTimer: true, drag: true }));

    /* Approach V2 */
    var a2 = $('#a2st', pg);
    if (a2) {
      var cap = $('.a2cap', a2), apic = $$('.a2pic2 .ph', a2);
      st.sliders.push(slider(a2, STEPS, function (d, i) { $('b', cap).textContent = d[0]; $('p', cap).textContent = d[1]; apic.forEach(function (p, k) { p.classList.toggle('on', k === i); }); }, '.a2view'));
    }

    /* Approach V3 */
    var a3 = $('#a3st', pg);
    if (a3) {
      st.lists = (st.lists || []);
      st.lists.push(actList($('.a3sl', a3), '.srow', function (i) { $$('.a3d p', a3).forEach(function (p, k) { p.classList.toggle('on', k === i); }); }));
    }

    /* Home V2/V3: depoimentos */
    $$('.tst2,.tst3', pg).forEach(function (sec) {
      st.sliders.push(hslider(sec, { track: '.ttrack', card: '.tq', sep: '-', visible: sec.classList.contains('tst2') ? 2 : 1, noClamp: sec.classList.contains('tst2') }));
    });

    /* Home V3: Now releasing */
    var rel = $('#rel', pg);
    if (rel) {
      var rp = $$('.rpic .ph', pg), rd = $$('.rdesc p', pg);
      st.lists = (st.lists || []);
      st.lists.push(actList(rel, '.rrow', function (i) { rp.forEach(function (p, k) { p.classList.toggle('on', k === i); }); rd.forEach(function (p, k) { p.classList.toggle('on', k === i); }); }));
    }

    /* páginas internas (Buyers / Investors) */
    var xq = $('.pilH.pcq', pg);
    if (xq) { var xqin = $('.qin', xq); st.sliders.push(slider(xq, QUOTES.slice(0, 2), function (d) { $('blockquote', xqin).textContent = d[0]; $('.who', xqin).textContent = d[1]; }, '.qin')); }
    $$('.xl', pg).forEach(function (box) {
      var rows = $$('.xr', box), cur = 0;
      rows.forEach(function (r) { var t = document.createElement('span'); t.className = 'xtm'; t.setAttribute('aria-hidden', 'true'); r.insertBefore(t, r.firstChild); });
      function run() { box.classList.remove('run'); void box.offsetWidth; if (!reduce) box.classList.add('run'); }
      var xsec = box.closest('.xs'), ximgs = xsec ? $$('.xmulti img', xsec) : [], trk = xsec && xsec.parentElement.classList.contains('xpt') ? xsec.parentElement : null, lockT = 0;
      function set(i, keep) { cur = i; rows.forEach(function (r, k) { r.classList.toggle('act', k === i); }); ximgs.forEach(function (m, k) { m.classList.toggle('on', k === i); }); if (!keep) run(); }
      box.addEventListener('animationend', function (e) { if (e.animationName === 'xtm') set((cur + 1) % rows.length); });
      rows.forEach(function (r, k) {
        r.addEventListener('pointerenter', function () { box.classList.add('hold'); });
        r.addEventListener('click', function () { set(k); });
        r.setAttribute('tabindex', '0'); r.addEventListener('focus', function () { if (cur !== k) set(k); });
      });
      box.addEventListener('pointermove', function (e) { var r = e.target.closest && e.target.closest('.xr'); if (r) { var k = rows.indexOf(r); if (k >= 0 && k !== cur) set(k); } });
      box.addEventListener('pointerleave', function () { box.classList.remove('hold'); });
      new IntersectionObserver(function (es) { box.classList.toggle('off', !es[0].isIntersecting); if (es[0].isIntersecting && !box.classList.contains('run')) run(); }, { threshold: 0.4 }).observe(box);
      set(0, true); st.lists = (st.lists || []); st.lists.push({ reset: function () { set(0); } });
      /* seção presa (pin): o scroll percorre todos os tópicos antes de liberar a página */
      if (trk) {
        var n = rows.length, last = -1, extra = 0, T = 0;
        function pinOn() { return window.innerWidth >= 1024; }
        function measure() {
          if (!pinOn()) { trk.style.height = ''; xsec.style.top = ''; extra = 0; return; }
          var vh = window.innerHeight, kids = $$(':scope > .xl, :scope > .xim', xsec), bot = 0;
          kids.forEach(function (c) { bot = Math.max(bot, c.offsetTop + c.offsetHeight); });
          T = Math.min(0, Math.round(vh - bot - 24));
          extra = Math.round(n * Math.max(280, vh * 0.42));
          xsec.style.top = T + 'px'; trk.style.height = (xsec.offsetHeight + extra) + 'px';
        }
        function sOf() { return T - trk.getBoundingClientRect().top; }
        var pin = {
          update: function () {
            if (!pinOn() || !extra) return;
            var i = Math.max(0, Math.min(n - 1, Math.floor(sOf() / extra * n)));
            if (i !== last) { last = i; if (performance.now() > lockT && i !== cur) set(i); }
          },
          reset: function () { last = -1; measure(); this.update(); },
          goto: function (k) {
            if (!pinOn() || !extra) return;
            lockT = performance.now() + 900; last = k;
            var y = window.scrollY + trk.getBoundingClientRect().top - T + ((k + 0.5) / n) * extra;
            window.scrollTo({ top: y, behavior: reduce ? 'instant' : 'smooth' });
          }
        };
        rows.forEach(function (r, k) { r.addEventListener('click', function () { pin.goto(k); }); });
        st.pins.push(pin);
        window.addEventListener('resize', measure); window.addEventListener('load', measure);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
        measure();
      }
    });
    /* galeria do Portfolio: dois tamanhos (grande/pequeno) em ciclo de 5 linhas de 3 */
    $$('.xgrid', pg).forEach(function (g) {
      var P = 'LLS SLL SSL LSS LLS'.replace(/ /g, '');
      $$('.fig2', g).forEach(function (f, k) { f.classList.add(P.charAt(k % P.length) === 'L' ? 'lg' : 'sm'); });
    });
    $$('.xtrk', pg).forEach(function (sec) { st.sliders.push(hslider(sec, { track: '.xtk', card: '.xit', sep: '/', visible: 3, noClamp: true, drag: true })); });
    /* pilares da home (hover troca o item ativo) */
    $$('.pils2', pg).forEach(function (box) { st.lists = (st.lists || []); st.lists.push(actList(box, '.pr')); });
    /* linhas de pilares (número / miniatura) */
    $$('.prows', pg).forEach(function (box) {
      var th = $('.pthumb', box), tp = th ? $$('.ph', th) : [];
      st.lists = (st.lists || []);
      var hov3 = pg.getAttribute('data-fx') === '3';
      st.lists.push(actList(box, '.prow', function (i, row) {
        if (!th) return;
        if (i < 0) { th.classList.remove('vis'); return; }
        if (hov3 && !th.classList.contains('vis')) {
          th.style.transition = 'none'; th.style.transform = 'translateY(' + row.offsetTop + 'px)'; void th.offsetWidth; th.style.transition = '';
          th.classList.add('vis');
        } else th.style.transform = 'translateY(' + row.offsetTop + 'px)';
        tp.forEach(function (p, k) { p.classList.toggle('on', k === i); });
      }, hov3));
    });
  }

  /* ============ FAIXA PINADA, STICKY, PARALLAX ============ */
  var bands = [], stackEl = null;
  function bandMeasure() {
    bands.forEach(function (b) {
      if (reduce) return;
      var ps = $$('p', b), over = 0;
      ps.forEach(function (p) { over = Math.max(over, p.scrollWidth - Math.min(window.innerWidth, 1920)); });
      b._over = Math.max(0, over);
      if (!b.classList.contains('flow')) b.style.height = (window.innerHeight + b._over) + 'px';
    });
    bandUpdate();
  }
  function bandUpdate() {
    if (reduce) return;
    bands.forEach(function (b) {
      var r = b.getBoundingClientRect(), p, o = b._over || 0;
      if (b.classList.contains('flow')) {
        /* começa a andar quando a faixa aparece na base da tela e segue contínuo até sair pelo topo */
        p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
      } else {
        var span = r.height - window.innerHeight;
        p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      }
      var r1 = $('.r1', b), r2 = $('.r2', b);
      if (r1 && r2 && b.classList.contains('b3')) {
        /* entra por uma ponta, atravessa a tela e sai pela outra */
        var Wb = Math.min(window.innerWidth, 1920), t1 = r1.offsetWidth, t2 = r2.offsetWidth;
        r1.style.setProperty('--bx', (Wb - p * (Wb + t1)) + 'px');
        r2.style.setProperty('--bx2', (-t2 + p * (Wb + t2)) + 'px');
      }
      else if (r1 && r2) { r1.style.setProperty('--bx', (-p * o) + 'px'); r2.style.setProperty('--bx2', (-(1 - p) * o) + 'px'); }
      else { var el = $('p', b); if (el) el.style.setProperty('--bx', (-p * o) + 'px'); }
    });
  }
  function stickyFix() { if (stackEl) stackEl.style.top = Math.min(0, window.innerHeight - stackEl.offsetHeight) + 'px'; }
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      if (curEl && curEl._st && curEl._st.pins) curEl._st.pins.forEach(function (p) { p.update(); });
      bandUpdate(); fxScroll();
      sw.classList.toggle('up', y + window.innerHeight >= document.documentElement.scrollHeight - 120);
      ticking = false;
    });
  }
  if (!reduce) window.addEventListener('scroll', onScroll, { passive: true });
  var rz;
  window.addEventListener('resize', function () { if (curEl) gapFix(curEl);
    bandMeasure(); stickyFix();
    clearTimeout(rz);
    rz = setTimeout(function () {
      if (!curEl) return;
      $$('.ttl.sp', curEl).forEach(split);
      ORDER.forEach(function (k) { var p = document.getElementById(k); if (p !== curEl) p._dirty = true; });
      bandMeasure(); stickyFix();
    }, 160);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (curEl) { $$('.ttl.sp', curEl).forEach(split); bandMeasure(); stickyFix(); gapFix(curEl); } });
  window.addEventListener('load', function () { bandMeasure(); stickyFix(); });

  /* ============ MONTAR PÁGINA (cada vez que ela é aberta) ============ */
  function mount(pg) {
    var st = pg._st || (pg._st = {});
    if (!st.init) { st.init = true; initPage(pg); }
    var hero = $('.hero', pg);
    if (hero) { hero.classList.remove('go'); void hero.offsetWidth; if (!introHold) requestAnimationFrame(function () { hero.classList.add('go'); }); }
    if (st.hero) st.hero.style.setProperty('--hy', '0px');
    splitAll(pg);
    armTitles(pg); armReveal(pg); armCount(pg);
    $$('.track', pg).forEach(function (t) {
      var s = parseFloat(t.getAttribute('data-start') || 0) * (t.clientWidth / 1440), n = parseFloat(t.getAttribute('data-startn') || 0);
      if (n && t.firstElementChild) s += n * (t.firstElementChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(t).columnGap) || 0));
      t.scrollLeft = (t._home ? t._home() : 0) + s;
    });
    (st.sliders || []).forEach(function (s) { if (s) s.reset(); });
    (st.pins || []).forEach(function (p) { p.reset(); });
    (st.lists || []).forEach(function (l) { l.reset(); });
    bands = $$('.band', pg); stackEl = $('.stack>:first-child', pg);
    bandMeasure(); stickyFix();
  }


  /* ============ MICROINTERAÇÕES POR VERSÃO ============ */
  var fxBar = $('#fxbar'), pv = $('#pv'), pvS = $$('span', pv), pvx = -999, pvy = -999, pvtx = -999, pvty = -999;
  var wipeIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { (e.target._wp || []).forEach(function (w) { w.classList.add('in'); }); wipeIO.unobserve(e.target); } });
  }, { threshold: 0.18 }) : null;
  var scrIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { scrIO.unobserve(e.target); scramble(e.target); } });
  }, { threshold: 0.6 }) : null;
  function scramble(el) {
    var n = el.lastChild; if (!n || n.nodeType !== 3) return;
    var fin = n.nodeValue, t0 = performance.now(), dur = 900, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    (function f(t) {
      var p = Math.min(1, (t - t0) / dur), out = '';
      for (var i = 0; i < fin.length; i++) {
        var c = fin[i];
        out += (c === ' ' || i < p * fin.length) ? c : A[Math.floor(Math.random() * 26)];
      }
      n.nodeValue = out;
      if (p < 1) requestAnimationFrame(f); else n.nodeValue = fin;
    })(t0);
  }
  var navfix = document.createElement('header'); navfix.className = 'nav navfix'; navfix.setAttribute('aria-hidden', 'true'); navfix.inert = true;
  document.body.appendChild(navfix);
  var lastY = 0;
  function navSize() { var p = $('.page'); if (!p) return; navfix.style.setProperty('--W', p.clientWidth + 'px'); navfix.style.setProperty('--u', p.clientWidth < 1024 ? '1px' : (p.clientWidth / 1440) + 'px'); var l = p.getBoundingClientRect().left; navfix.style.left = l + 'px'; navfix.style.right = 'auto'; navfix.style.width = p.clientWidth + 'px'; }
  window.addEventListener('resize', navSize);
  function navBuild(pg) {
    navSize();
    var src = $('.nav', pg); if (!src) { navfix.innerHTML = ''; return; }
    navfix.innerHTML = src.innerHTML; navfix.classList.remove('on'); navfix.classList.toggle('sent', src.classList.contains('sent')); navfix.classList.toggle('nv', src.classList.contains('nv'));
    $$('[id]', navfix).forEach(function (n) { n.removeAttribute('id'); });
  }
  /* menu fixo só aparece a partir da metade da 2ª seção (some antes de chegar ao hero, onde o menu estático já aparece) */
  function navMin() { var p = $('.page'), h = p && $('.hero', p), s = h && h.nextElementSibling; if (!s) return 240; return s.getBoundingClientRect().top + window.scrollY + s.offsetHeight / 2; }
  function navScroll(y) {
    var dy = y - lastY; lastY = y;
    if (introHold || y < navMin()) { navfix.classList.remove('on'); navfix.inert = true; return; }
    if (ss.snapping) return;
    if (dy < -4) { navfix.classList.add('on'); navfix.inert = false; }
    else if (dy > 4) { navfix.classList.remove('on'); navfix.inert = true; }
  }
  function fxScan(pg) {
    navBuild(pg); lastY = window.scrollY;
    var fx = pg.getAttribute('data-fx');
    if (fx === '1' && wipeIO && !reduce) {
      $$('.home .ph', pg).forEach(function (el) {
        var host = el.parentElement; if (!host) return;
        el.classList.add('wipe'); el.classList.remove('in');
        host._wp = (host._wp || []).filter(function (x) { return x !== el; }); host._wp.push(el);
        wipeIO.unobserve(host); wipeIO.observe(host);
      });
    }
    if (fx === '3' && scrIO && !reduce) $$('.eyebrow', pg).forEach(function (el) { scrIO.unobserve(el); scrIO.observe(el); });
    var st = pg._st || (pg._st = {});
    if (st.fx) return; st.fx = true;
    if (fx === '2' && fine) {
      var idx = 0;
      $$('.prow', pg).forEach(function (it, k) {
        it.addEventListener('mouseenter', function () {
          idx = k % pvS.length; pvS.forEach(function (x, j) { x.classList.toggle('on', j === idx); });
          pv.classList.add('on');
        });
        it.addEventListener('mouseleave', function () { pv.classList.remove('on'); });
      });
    }
  }
  if (fine && !reduce) {
    window.addEventListener('pointermove', function (e) { pvtx = e.clientX; pvty = e.clientY; }, { passive: true });
    (function pl() {
      pvx += (pvtx - pvx) * 0.16; pvy += (pvty - pvy) * 0.16;
      var w = pv.offsetWidth, h = pv.offsetHeight;
      pv.style.transform = 'translate3d(' + ((window.innerWidth - w) / 2) + 'px,' + ((window.innerHeight - h) / 2) + 'px,0) scale(' + (pv.classList.contains('on') ? 1 : .86) + ')';
      requestAnimationFrame(pl);
    })();
  }
  /* V3: a seção de baixo empurra os textos da hero até a metade da tela; depois cobre */
  function heroPush(y) {
    if (!curEl) return;
    var on = curEl.getAttribute('data-fx') === '3', H = window.innerHeight;
    $$('.hero .hs, .hero .hero-t, .hero .scroll, .hero .lede, .hero .xpb', curEl).forEach(function (el) {
      if (!on || reduce) { el.style.translate = ''; return; }
      var top0 = el.offsetTop, bot0 = top0 + el.offsetHeight, host = el.offsetParent;
      if (host && host !== curEl.querySelector('.hero')) { return; }
      var max = Math.max(0, top0 - H * 0.5), sh = Math.max(0, Math.min(max, y * 0.5));
      el.style.translate = '0 ' + (-sh) + 'px';
    });
  }
  /* V3: ao ser coberta pela seção seguinte, "Now releasing" escurece (#000, 20% -> 60%) */
  function relDim() {
    if (!curEl || curEl.getAttribute('data-fx') !== '3') return;
    var rel = $('.rel3', curEl), nx = $('.pil3', curEl); if (!rel || !nx) return;
    var H = window.innerHeight, rr = rel.getBoundingClientRect(), nt = nx.getBoundingClientRect().top;
    var p = Math.max(0, Math.min(1, (rr.bottom - nt) / Math.max(1, rr.height)));
    rel.style.setProperty('--dim', p <= 0 ? 0 : (Math.min(1, p / 0.08) * 0.2 + 0.4 * p).toFixed(3));
  }
  /* V3: o footer já está posicionado atrás da última seção; uma máscara escura esmaece até 0% */
  function footDim() {
    if (!curEl || curEl.getAttribute('data-fx') !== '3') return;
    var hr = $('.hero', curEl); if (hr) hr.style.visibility = window.scrollY > window.innerHeight * 1.05 ? 'hidden' : '';
    var f = $('.foot', curEl); if (!f || !f.previousElementSibling) return;
    var H = window.innerHeight, slot = f.previousElementSibling.getBoundingClientRect().bottom;
    var p = Math.max(0, Math.min(1, (H - slot) / Math.max(1, Math.min(f.offsetHeight, H))));
    f.style.setProperty('--fd', (0.6 * (1 - p)).toFixed(3));
  }
  function fxScroll() {
    var y = window.scrollY; navScroll(y); heroPush(y); relDim(); footDim();
    var  max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (fxBar.classList.contains('on')) fxBar.style.transform = 'scaleX(' + Math.min(1, y / max) + ')';
    if (curEl && /^[123]$/.test(curEl.getAttribute('data-fx') || '')) {
      $$('.fullimg', curEl).forEach(function (f) {
        var r = f.getBoundingClientRect();
        if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
        var lim = r.height * (curEl.getAttribute('data-fx') === '2' ? 0.16 : 0.08), py = (r.top + r.height / 2 - window.innerHeight / 2) * -0.15;
        f.style.setProperty('--py', Math.max(-lim, Math.min(lim, py)) + 'px');
      });
    }
  }

  /* ============ SCROLL SUAVE + ENCAIXE NAS SEÇÕES (Home V01) ============ */
  var ss = { cur: 0, tgt: 0, raf: 0, snapT: 0, dir: 1, snapping: false };
  function ssActive() { return fine && !reduce && curEl && /^(home|approach)-[123]$/.test(curEl.id) && !introHold && !dragging; }
  function ssMax() { return document.documentElement.scrollHeight - window.innerHeight; }
  function ssLoop() {
    if (!ssActive()) { ss.raf = 0; return; }
    var d = ss.tgt - ss.cur;
    if (Math.abs(d) < 0.4) {
      ss.snapping = false; ss.cur = ss.tgt; window.scrollTo({ top: ss.cur, behavior: 'instant' }); ss.raf = 0;
      if (false && curEl.id === 'home-3' && !ss.relDone) { var rr3 = ss3Targets().rel; if (rr3 !== null && Math.abs(ss.cur - rr3) <= 2) { ss.relDone = true; ss.holdUntil = performance.now() + 1000; } }
      return;
    }
    ss.cur += d * (/^(home|approach)-3$/.test(curEl.id) ? 0.075 : 0.1);
    window.scrollTo({ top: ss.cur, behavior: 'instant' });
    ss.raf = requestAnimationFrame(ssLoop);
  }
  /* V3: alvos de encaixe = cada seção centralizada na tela (ou alinhada ao topo se for mais alta) */
  function ss3Targets() {
    var H = window.innerHeight, max = ssMax(), out = [], sy = window.scrollY;
    var stack = $('.stack', curEl), rel = $('.rel3', curEl), relY = null;
    $$('.hero, section, footer, .fullimg, .pintrack', curEl).forEach(function (el) {
      if (el.closest('.pintrack') && !el.classList.contains('pintrack')) return;
      var h = el.offsetHeight, top, y;
      if (el === rel && stack) { top = stack.getBoundingClientRect().top + sy; y = top - (H - h) / 2; relY = Math.max(0, Math.min(max, Math.round(y))); }
      else { top = el.getBoundingClientRect().top + sy; y = h < H - 2 ? top + h / 2 - H / 2 : top; if (el.classList.contains('hero')) y = 0; }
      out.push(Math.max(0, Math.min(max, Math.round(y))));
    });
    return { t: out, rel: relY };
  }
  function ssSnap() {
    if (!ssActive()) return;
    if (/^(home|approach)-3$/.test(curEl.id)) {
      var T = ss3Targets().t, y3 = ss.raf ? ss.tgt : window.scrollY, H3 = window.innerHeight, ahead = null, behind = null;
      T.forEach(function (t) {
        var d = (t - y3) * ss.dir;
        if (d >= -1 && (ahead === null || d < ahead[0])) ahead = [d, t];
        if (d < -1 && (behind === null || -d < behind[0])) behind = [-d, t];
      });
      var pick = ahead && ahead[0] < H3 * 0.5 ? ahead : (behind && behind[0] < H3 * 0.15 ? behind : null);
      if (pick && Math.abs(pick[1] - y3) > 2) {
        if (!ss.raf) { ss.cur = window.scrollY; ss.raf = requestAnimationFrame(ssLoop); }
        ss.tgt = pick[1]; ss.snapping = true;
      }
      return;
    }
    if (curEl.id !== 'home-1' && curEl.id !== 'approach-1') return;
    var y = ss.raf ? ss.tgt : window.scrollY, max = ssMax(), best = null, bd = 1e9, thr = window.innerHeight * 0.3;
    $$('section, footer, .pintrack', curEl).forEach(function (s) {
      if (s.closest('.pintrack') && !s.classList.contains('pintrack')) return;
      var top = Math.min(max, Math.max(0, Math.round(s.getBoundingClientRect().top + window.scrollY)));
      var sd = (top - y) * ss.dir;           /* só encaixa na direção em que o usuário está rolando */
      if (sd >= -2 && sd < bd) { bd = sd; best = top; }
    });
    if (best !== null && bd > 2 && bd < thr) {
      if (!ss.raf) { ss.cur = window.scrollY; ss.raf = requestAnimationFrame(ssLoop); }
      ss.tgt = best; ss.snapping = true;
    }
  }
  window.addEventListener('wheel', function (e) {
    if (!ssActive() || e.ctrlKey || e.metaKey) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (!ss.raf) { ss.cur = window.scrollY; ss.tgt = ss.cur; }
    var d = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
    ss.dir = d >= 0 ? 1 : -1; ss.snapping = false;
    var nt = Math.max(0, Math.min(ssMax(), ss.tgt + d));
    if (false) {
      var rY = ss3Targets().rel, now = performance.now();
      if (rY !== null) {
        if (Math.abs(ss.cur - rY) > window.innerHeight * 0.6) ss.relDone = false;   /* saiu da região: pode segurar de novo */
        if (now < (ss.holdUntil || 0)) { return; }                                  /* pausa em andamento */
        var crosses = (ss.cur < rY - 2 && nt > rY + 1) || (ss.cur > rY + 2 && nt < rY - 1);
        if (!ss.relDone && Math.abs(ss.cur - rY) <= 6) { ss.relDone = true; ss.holdUntil = now + 1000; ss.tgt = rY; return; }
        if (!ss.relDone && crosses) nt = rY;
      }
    }
    ss.tgt = nt;
    clearTimeout(ss.snapT); if (!/^(home|approach)-3$/.test(curEl.id)) ss.snapT = setTimeout(ssSnap, 170);
    if (!ss.raf) ss.raf = requestAnimationFrame(ssLoop);
  }, { passive: false });

  /* ============ INTRO ============ */
  var intro_skip, introT = [], introBusy = false;
  function later(fn, ms) { introT.push(setTimeout(fn, ms)); }
  function introFinish() {
    introT.forEach(clearTimeout); introT = [];
    var intro = $('#intro'), il = $('#il');
    intro.classList.remove('on', 'wipe'); il.classList.remove('on', 'in', 'ctr');
    root.classList.remove('ih-logo', 'ih-nav');
    var wasHold = introHold; introHold = false; introBusy = false;
    if (curEl) {
      var hero = $('.hero', curEl); if (hero) hero.classList.add('go');
      if (wasHold) { armTitles(curEl); armReveal(curEl); }
    }
  }
  function runIntro() {
    var pg = curEl, real = pg && $('.nav .logo', pg), intro = $('#intro'), il = $('#il'), ic = null;
    if (!real || reduce) { introFinish(); return; }
    if (pg.getAttribute('data-fx') === '3') { runIntro3(pg, real, intro, il); return; }
    introBusy = true; introHold = true;
    window.scrollTo({ top: 0, behavior: 'instant' });
    var hero = $('.hero', pg); if (hero) hero.classList.remove('go');
    armTitles(pg); armReveal(pg);
    il.innerHTML = ''; il.appendChild(real.querySelector('svg').cloneNode(true));
    var rr = real.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    var fw = rr.width, fh = rr.height, S = Math.min(vw * 0.42, 760) / fw;
    il.style.width = fw + 'px'; il.style.height = fh + 'px'; il.style.color = '';
    il.classList.remove('ctr', 'in');
    il.style.transform = 'translate(' + ((vw - fw * S) / 2) + 'px,' + ((vh - fh * S) / 2) + 'px) scale(' + S + ')';
    root.classList.add('ih-logo', 'ih-nav');
    intro.classList.remove('wipe'); intro.classList.add('on'); il.classList.add('on');
    var t0 = performance.now();
    var ib = null;
    (function cnt(t) { var p = Math.min(1, (t - t0) / 1400);  if (p < 1 && introBusy) requestAnimationFrame(cnt); })(t0);
    later(function () { il.classList.add('in'); }, 150);
    later(function () { intro.classList.add('wipe'); if (hero) hero.classList.add('go'); il.style.color = getComputedStyle(real).color; il.classList.add('ctr'); }, 1600);
    later(function () { il.style.transform = 'translate(' + ((vw - fw) / 2) + 'px,' + rr.top + 'px) scale(1)'; }, 2900);
    later(function () { il.style.transform = 'translate(' + rr.left + 'px,' + rr.top + 'px) scale(1)'; }, 3900);
    later(function () { root.classList.remove('ih-logo'); il.classList.remove('on'); root.classList.remove('ih-nav'); }, 4850);
    later(introFinish, 5400);
  }
  /* intro V3 (ref. ironhill.au): só um número grande 000→100; a cortina sobe; o logo só aparece depois */
  /* imagens das outras páginas carregam em segundo plano, sem competir com o loading */
  var bgDone = false;
  function bgRest() {
    if (bgDone) return; bgDone = true;
    var q = ["/assets/img/fullimg-new.jpg", "/assets/img/hero-home.jpg", "/assets/img/home-1.jpg", "/assets/img/home-2.jpg", "/assets/img/home-3.jpg", "/assets/img/interior-1.jpg", "/assets/img/interior-2.jpg", "/assets/img/interior-3.jpg", "/assets/img/interior-4.jpg"], ric = window.requestIdleCallback || function (f) { setTimeout(f, 600); };
    function nx() { var u = q.shift(); if (!u) return; var im = new Image(); try { im.fetchPriority = 'low'; } catch (_) {} im.decoding = 'async'; im.onload = im.onerror = function () { setTimeout(nx, 120); }; im.src = u; }
    ric(function () { nx(); nx(); });
  }
  function runIntro3(pg, real, intro, il) {
    introBusy = true; introHold = true;
    window.scrollTo({ top: 0, behavior: 'instant' });
    var hero = $('.hero', pg); if (hero) hero.classList.remove('go');
    armTitles(pg); armReveal(pg);
    intro.innerHTML = '<span class="ic" aria-hidden="true"><span class="dg"><i></i></span><span class="dg"><i></i></span><span class="dg"><i></i></span></span><span class="ib"></span>';
    var strips = $$('.dg i', intro), cur3 = [-1, -1, -1], d, k;
    strips.forEach(function (st) { var h = ''; for (d = 0; d < 10; d++) h += '<b>' + d + '</b>'; st.innerHTML = h; });
    function setN(n) {
      var t = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
      for (k = 0; k < 3; k++) if (t[k] !== cur3[k]) { cur3[k] = t[k]; strips[k].style.transform = 'translateY(' + (-t[k] * 10) + '%)'; }
    }
    setN(0);
    var ib3 = $('.ib', intro);
    il.innerHTML = ''; il.appendChild(real.querySelector('svg').cloneNode(true));
    il.style.width = real.getBoundingClientRect().width + 'px'; il.style.height = real.getBoundingClientRect().height + 'px';
    il.classList.remove('ctr', 'in', 'on'); il.style.color = getComputedStyle(real).color;
    root.classList.add('ih-logo', 'ih-nav');
    intro.classList.remove('wipe'); intro.classList.add('on');
    var DUR = 2400, MAXW = 15000, t0 = performance.now(), loaded = 0, ended = false;
    var IMGS = []; $$('img', pg).forEach(function (m) { var u = m.getAttribute('src'); if (u && IMGS.indexOf(u) < 0) IMGS.push(u); });
    var TOT = IMGS.length + 1;
    function tick() { loaded++; }
    IMGS.forEach(function (u) { var im = new Image(); im.decoding = 'async'; im.onload = im.onerror = function () { (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(tick); }; im.src = u; });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(tick, tick);
    (function cnt(t) {
      var tp = Math.min(1, (t - t0) / DUR), lp = Math.min(1, loaded / TOT), timeout = (t - t0) > MAXW;
      var p = timeout ? 1 : Math.min(tp, lp), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      setN(Math.round(e * 100)); ib3.style.transform = 'scaleX(' + e + ')';
      if (p < 1 && introBusy) { requestAnimationFrame(cnt); return; }
      if (!introBusy || ended) return; ended = true;
      bgRest();
      later(function () { intro.classList.add('wipe'); if (hero) hero.classList.add('go'); }, 350);
      later(function () {
        var rr = real.getBoundingClientRect();
        il.style.transform = 'translate(' + rr.left + 'px,' + rr.top + 'px)';
        il.classList.add('on'); void il.offsetWidth; il.classList.add('in');
        root.classList.remove('ih-nav');
      }, 350 + 800);
      later(function () { root.classList.remove('ih-logo'); il.classList.remove('on'); }, 350 + 800 + 1300);
      later(introFinish, 350 + 800 + 1500);
    })(t0);
  }
  intro_skip = function () { if (introBusy) { var il = $('#il'); introFinish(); } };

  document.addEventListener('click', function (e) { var t = e.target.closest ? e.target : null; if (!t) return; if (t.closest('[data-menu]')) root.classList.add('menu-open'); if (t.closest('[data-menu-close],.mnav a')) root.classList.remove('menu-open'); });
  /* ============ ROTEADOR + MENU FLUTUANTE ============ */
  var sw = $('#sw'), swb = $('#swb'), swl = $('.swl', swb), cv = $('.cv'), busy = false;
  function setOpen(o) { sw.classList.toggle('open', o); swb.setAttribute('aria-expanded', String(o)); }
  swb.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!sw.classList.contains('open')); });
  document.addEventListener('click', function (e) { if (!sw.contains(e.target)) setOpen(false); });
  var gov = $('#gridov'), swg = $('#swg');
  function gridU() {
    var W = $('.page').clientWidth;
    if (W < 601) { gov.setAttribute('data-c', '4'); gov.style.setProperty('--gmp', '16px'); gov.style.setProperty('--gtp', '16px'); return; }
    if (W < 1024) { gov.setAttribute('data-c', '6'); gov.style.setProperty('--gmp', '32px'); gov.style.setProperty('--gtp', W < 768 ? '32px' : '24px'); return; }
    gov.setAttribute('data-c', '12');
    gov.style.setProperty('--gmp', Math.max(64 * W / 1440, 64 + (W - 1440) * .1167) + 'px');
    gov.style.setProperty('--gtp', Math.max(32 * W / 1440, 24, 32 + (W - 1440) * 0.03334) + 'px');
  }
  function gridToggle() { gridU(); var on = gov.classList.toggle('on'); swg.classList.toggle('on', on); swg.firstChild.nodeValue = on ? 'Hide grid ' : 'Show grid '; }
  swg.addEventListener('click', function (e) { e.stopPropagation(); gridToggle(); });
  var swpz = $('#swpz'), swi = $('#swi');
  function pauseToggle() { var on = root.classList.toggle('paused'); swpz.classList.toggle('on', on); swpz.firstChild.nodeValue = on ? 'Resume motion ' : 'Pause motion '; }
  swpz.addEventListener('click', function (e) { e.stopPropagation(); pauseToggle(); });
  swi.addEventListener('click', function (e) { e.stopPropagation(); setOpen(false); runIntro(); });
  document.addEventListener('click', function () { if (introBusy) intro_skip(); }, true);
  window.addEventListener('resize', gridU);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
    if ((e.key === 'p' || e.key === 'P') && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) pauseToggle();
    if ((e.key === 'i' || e.key === 'I') && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) { setOpen(false); runIntro(); }
    if ((e.key === 'g' || e.key === 'G') && !e.metaKey && !e.ctrlKey && !e.altKey && !/^(INPUT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) gridToggle();
    var t = e.target && e.target.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= ORDER.length) go(ORDER[n - 1]);
  });
  function show(id) {
    var pg = document.getElementById(id); if (!pg) return;
    if (curEl) curEl.classList.remove('on');
    cur = id; curEl = pg;
    pg.classList.add('on');
    window.scrollTo({ top: 0, behavior: 'instant' });
    swl.textContent = LABEL[id];
    $$('.swp a').forEach(function (a) { a.classList.toggle('cur', a.getAttribute('data-pg') === id); });
    if (id === 'home-3' && $('.pg').getAttribute('data-page') === 'home') document.title = 'Ry Development — Home';
    mount(pg);
    fxBar.classList.toggle('on', /^[123]$/.test(pg.getAttribute('data-fx') || ''));
    fxScan(pg);
  }
  function go(id) {
    if (id === cur || busy) { setOpen(false); return; }
    setOpen(false);
    
    if (reduce || !cur) { show(id); return; }
    busy = true;
    cv.classList.remove('out'); cv.classList.add('in');
    setTimeout(function () {
      introHold = true; show(id);
      cv.classList.add('out');
      setTimeout(function () {
        cv.classList.add('rst'); cv.classList.remove('in', 'out'); void cv.offsetWidth; cv.classList.remove('rst'); busy = false;
        introHold = false;
        var h = $('.hero', curEl); if (h) h.classList.add('go');
        armTitles(curEl); armReveal(curEl); armCount(curEl);
      }, 1050);
    }, 950);
  }
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('.logo, a[href^="#/home-"]'); if (!l || introBusy || $('.pg').getAttribute('data-page') !== 'home') return;
    e.preventDefault(); e.stopPropagation();
    if (/^home-/.test(cur)) { ss.snapping = false; window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' }); }
    else go(ORDER[0]);
  }, true);
  $$('.swp a').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); go(a.getAttribute('data-pg')); }); });
  window.addEventListener('hashchange', function () { var h = location.hash.replace(/^#\/?/, ''); if (ORDER.indexOf(h) > -1) go(h); });

  var QUOTES = [
    ['“We waited a year for their next building instead of buying something else. We’d do it again.”', 'Buyer · 84 Manhattan Avenue'],
    ['“Our agent told us to walk it while it was framed. The floors already felt different.”', 'Buyer · 47 Hancock Avenue'],
    ['“When the city held up our inspection, they told us before we had to ask, and told us why.”', 'Buyer · 17 Duncan Avenue']
  ];
  var STEPS = [['Find the site', 'Every lot is underwritten before we commit to it.'], ['Design it on paper', 'Layout, materials, light and storage are settled before the plans are drawn.'],
    ['Get it approved', 'Zoning, the planning board, the building department. We stay a step ahead of code changes.'], ['Build it ourselves', 'We’re our own general contractor: one standard from drawings to site.'],
    ['Walk it first', 'Every unit is walked and checked by us before a buyer ever sees it.'], ['Look after it', 'On our rental buildings we stay on, from sourcing to asset management.']];

  /* transição entre páginas: cortina escura sobe, troca de página, cortina desce (igual ao protótipo) */
  var viaCv = false;
  try { viaCv = sessionStorage.getItem('ry-cv') === '1'; sessionStorage.removeItem('ry-cv'); } catch (_) {}
  if (reduce) { viaCv = false; root.classList.remove('cv-on'); }
  /* loading em toda entrada no site (qualquer página); navegação interna usa a cortina */
  if (viaCv) introHold = true;      /* segura o hero até a cortina sair */
  function cvEnter() {
    var c = $('.cv'); void c.offsetWidth;
    c.classList.remove('rst'); c.classList.add('in', 'out'); root.classList.remove('cv-on');
    setTimeout(function () {
      c.classList.add('rst'); c.classList.remove('in', 'out'); void c.offsetWidth; c.classList.remove('rst');
      introHold = false;
      var h = $('.hero', curEl); if (h) h.classList.add('go');
      armTitles(curEl); armReveal(curEl); armCount(curEl);
    }, 1050);
  }
  var PAGE_RE = /^(index|buyers|investors|about|portfolio|news|contact)\.html(#.*)?$/;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    var h = a.getAttribute('href'); if (!PAGE_RE.test(h)) return;
    var here = (location.pathname.split('/').pop() || 'index.html');
    e.preventDefault(); e.stopPropagation();
    if (h.split('#')[0] === here) { setOpenMenu(false); window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' }); return; }
    if (reduce) { location.href = h; return; }
    try { sessionStorage.setItem('ry-cv', '1'); } catch (_) {}
    var c = $('.cv'); c.classList.remove('out', 'rst'); c.classList.add('in');
    setTimeout(function () { location.href = h; }, 950);
  }, true);
  function setOpenMenu(o) { root.classList.toggle('menu-open', o); }
  window.addEventListener('pageshow', function (ev) {
    if (ev.persisted) { var c = $('.cv'); c.classList.add('rst'); c.classList.remove('in', 'out'); void c.offsetWidth; c.classList.remove('rst'); root.classList.remove('cv-on'); }
  });
  var start = location.hash.replace(/^#\/?/, '');
  var first = ORDER.indexOf(start) > -1 ? start : ORDER[0];
  if (first.indexOf('sg-') === 0) introHold = false;
  go(first);
  if (viaCv) { cvEnter(); bgRest(); } else if (introHold) runIntro(); else bgRest();
})();

/* relógio de New Jersey (menu do topo, todas as páginas) */
(function () {
  function tick() {
    var t = ''; try { t = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()); } catch (e) {}
    if (!t) return;
    var n = document.querySelectorAll('[data-nj-clock] span'); for (var i = 0; i < n.length; i++) n[i].textContent = t;
  }
  tick(); setInterval(tick, 1000);
})();
/* menu do topo: esmaece conforme a próxima seção sobe e cobre o hero (evita o item cortado pela borda) */
(function () {
  var nav = document.querySelector('.nav:not(.navfix)'), hero = document.querySelector('.hero');
  if (!nav || !hero) return;
  function upd() {
    var H = hero.offsetHeight, y = window.pageYOffset || 0;
    var from = H - 330, p = (y - from) / 170; p = p < 0 ? 0 : p > 1 ? 1 : p;
    nav.style.opacity = p ? String(1 - p) : '';
    nav.style.pointerEvents = p > .6 ? 'none' : '';
  }
  window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
})();
