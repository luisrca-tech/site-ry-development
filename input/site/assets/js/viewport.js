/* Menu flutuante de resoluções (ferramenta de revisão) — mostra a página em Mobile/Tablet/Laptop/Desktop/Wide
   usando um iframe com a largura real, para que os breakpoints respondam como no dispositivo. */
(function () {
  var embed = window.top !== window;
  if (embed) {
    window.addEventListener('message', function (e) {
      if (e.data && e.data.ry === 'grid') { var b = document.getElementById('swg'); if (b) b.click(); }
    });
    return;
  }
  var P = [
    { w: 375, n: 'Mobile', g: '4 col · margem 16 · gutter 16 · vert. 56' },
    { w: 768, n: 'Tablet', g: '6 col · margem 32 · gutter 32 · vert. 96' },
    { w: 1280, n: 'Laptop', g: '12 col · margem 57 · gutter 14 (fluido)' },
    { w: 1440, n: 'Desktop', g: '12 col · margem 64 · gutter 16' },
    { w: 1920, n: 'Wide', g: '12 col · margem 120 · gutter 24' }
  ];
  var q = new URLSearchParams(location.search), vp = parseInt(q.get('vp'), 10) || 0;
  var base = location.href.split('#')[0].split('?')[0];
  var CSS = '.vpm,.vpm *{box-sizing:border-box;font-family:"Archivo",system-ui,sans-serif;letter-spacing:0;text-transform:none}' +
    '.vpm{position:fixed;right:20px;bottom:20px;z-index:2147483000;color:#f5f5ed}' +
    '.vpb{display:flex;align-items:center;gap:10px;height:46px;padding:0 18px 0 16px;border-radius:23px;background:#1f1202;border:1px solid rgba(245,245,237,.18);color:#f5f5ed;font-size:13px;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.25)}' +
    '.vpb i{width:8px;height:8px;border-radius:50%;background:#ff5a18}' +
    '.vpp{position:absolute;right:0;bottom:58px;width:300px;padding:12px;border-radius:18px;background:rgba(31,18,2,.97);border:1px solid rgba(245,245,237,.14);box-shadow:0 20px 50px rgba(0,0,0,.35);display:none}' +
    '.vpm.open .vpp{display:block}' +
    '.vpp h6{font-size:11px;letter-spacing:.2em!important;text-transform:uppercase!important;color:rgba(245,245,237,.5);padding:4px 8px 10px;font-weight:500}' +
    '.vpp button{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;text-align:left;padding:10px;border-radius:12px;background:none;border:0;color:#f5f5ed;font-size:14px;cursor:pointer}' +
    '.vpp button:hover{background:rgba(245,245,237,.08)}' +
    '.vpp button small{display:block;font-size:11px;color:rgba(245,245,237,.5);margin-top:3px;line-height:1.3}' +
    '.vpp button b{font-weight:500;font-size:12px;color:rgba(245,245,237,.7)}' +
    '.vpp button.cur{background:rgba(255,90,24,.16)}' +
    '.vpp hr{border:0;border-top:1px solid rgba(245,245,237,.12);margin:8px 0}';
  function ui() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var m = document.createElement('div'); m.className = 'vpm';
    var items = '<button type="button" data-w="0"' + (!vp ? ' class="cur"' : '') + '><span>Automático<small>Largura real da janela do navegador</small></span><b id="vpw"></b></button>';
    P.forEach(function (p) {
      items += '<button type="button" data-w="' + p.w + '"' + (vp === p.w ? ' class="cur"' : '') + '><span>' + p.n + '<small>' + p.g + '</small></span><b>' + p.w + '</b></button>';
    });
    m.innerHTML = '<div class="vpp" role="menu"><h6>Resolução</h6>' + items + '<hr><button type="button" data-g="1"><span>Mostrar / ocultar grade</span><b>G</b></button></div>' +
      '<button type="button" class="vpb" aria-expanded="false"><i></i><span class="vpl"></span></button>';
    document.body.appendChild(m);
    var lab = m.querySelector('.vpl'), vpw = m.querySelector('#vpw');
    function label() {
      var cur = P.filter(function (p) { return p.w === vp; })[0];
      var w = vp || window.innerWidth;
      lab.textContent = (cur ? cur.n : (w <= 600 ? 'Mobile' : w <= 1023 ? 'Tablet' : 'Desktop')) + ' · ' + w;
      if (vpw) vpw.textContent = window.innerWidth;
    }
    label(); window.addEventListener('resize', label);
    m.querySelector('.vpb').addEventListener('click', function (e) { e.stopPropagation(); var o = m.classList.toggle('open'); this.setAttribute('aria-expanded', o); });
    document.addEventListener('click', function (e) { if (!m.contains(e.target)) m.classList.remove('open'); });
    window.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement && document.activeElement.id === 'vpf') m.classList.remove('open'); }, 0); });
    m.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-w],button[data-g]'); if (!b) return;
      if (b.hasAttribute('data-g')) {
        var f = document.getElementById('vpf');
        if (f) f.contentWindow.postMessage({ ry: 'grid' }, '*');
        else { var s = document.getElementById('swg'); if (s) s.click(); }
        return;
      }
      var w = parseInt(b.getAttribute('data-w'), 10);
      location.href = w ? base + '?vp=' + w : base;
    });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'g' || e.key === 'G') && document.getElementById('vpf') && !e.metaKey && !e.ctrlKey) document.getElementById('vpf').contentWindow.postMessage({ ry: 'grid' }, '*');
    });
  }
  if (vp) {
    document.open();
    document.write('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + (document.title || 'Ry Development') + ' · ' + vp + 'px</title>' +
      '<style>html,body{margin:0;height:100%;background:#2b2b29;overflow:hidden}#cmt,.cm-ui{display:none!important}#stage{height:100%;display:flex;justify-content:center;overflow:hidden}' +
      '#vpf{border:0;background:#f5f5ed;transform-origin:top left;display:block}#wr{overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 20px 80px rgba(0,0,0,.5)}</style></head>' +
      '<body><div id="stage"><div id="wr"><iframe id="vpf" src="' + base + '?embed=1" title="Pré-visualização ' + vp + 'px"></iframe></div></div></body></html>');
    document.close();
    var f = document.getElementById('vpf'), wr = document.getElementById('wr');
    function fit() {
      var s = Math.min(1, window.innerWidth / vp);
      f.style.width = vp + 'px'; f.style.height = (window.innerHeight / s) + 'px';
      f.style.transform = 'scale(' + s + ')';
      wr.style.width = (vp * s) + 'px'; wr.style.height = window.innerHeight + 'px';
    }
    fit(); window.addEventListener('resize', fit);
    ui();
  } else {
    document.addEventListener('DOMContentLoaded', ui);
  }
})();
