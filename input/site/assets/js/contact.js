/* Contato: select customizado + envio do formulário */
(function () {
  'use strict';
  var sel = document.querySelector('[data-select]'); if (!sel) return;
  var btn = sel.querySelector('.cs-b'), val = sel.querySelector('.cs-v'), list = sel.querySelector('ul'),
      inp = sel.querySelector('input[type=hidden]'), opts = [].slice.call(list.querySelectorAll('li'));
  function open(o) {
    sel.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false');
    if (o) { var cur = list.querySelector('[aria-selected="true"]') || opts[0]; cur.focus(); }
  }
  function pick(li) {
    opts.forEach(function (x) { x.removeAttribute('aria-selected'); });
    li.setAttribute('aria-selected', 'true'); val.textContent = li.textContent; inp.value = li.getAttribute('data-v');
    sel.classList.add('has'); sel.classList.remove('err'); open(false); btn.focus();
  }
  btn.addEventListener('click', function () { open(!sel.classList.contains('open')); });
  btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(true); } });
  opts.forEach(function (li, i) {
    li.addEventListener('click', function () { pick(li); });
    li.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(li); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); (opts[i + 1] || opts[0]).focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); (opts[i - 1] || opts[opts.length - 1]).focus(); }
      else if (e.key === 'Escape') { open(false); btn.focus(); }
    });
  });
  document.addEventListener('click', function (e) { if (!sel.contains(e.target)) open(false); });

  var form = document.querySelector('.cform'), msg = form.querySelector('.cmsg'), ta = form.querySelector('textarea');
  function grow() { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
  ta.addEventListener('input', grow);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = 0;
    [].forEach.call(form.querySelectorAll('input[required],textarea[required]'), function (f) {
      var host = f.closest('.cf'), ok = f.value.trim() && (f.type !== 'email' || /^\S+@\S+\.\S+$/.test(f.value.trim()));
      if (host) host.classList.toggle('err', !ok); if (!ok) bad++;
    });
    msg.className = 'cmsg';
    if (bad) { msg.textContent = 'Please complete the highlighted fields.'; msg.classList.add('bad'); var f = form.querySelector('.err input, .err textarea, .err .cs-b'); if (f) f.focus(); return; }
    var d = new FormData(form);
    var body = 'Name: ' + d.get('name') + '\nEmail: ' + d.get('email') + '\nSubject: ' + d.get('subject') + '\n\n' + d.get('message');
    msg.textContent = 'Opening your email app to send your message…';
    location.href = 'mailto:contact@rydev.com?subject=' + encodeURIComponent('Website · ' + d.get('subject')) + '&body=' + encodeURIComponent(body);
  });
  [].forEach.call(form.querySelectorAll('input,textarea'), function (f) { f.addEventListener('input', function () { var h = f.closest('.cf'); if (h) h.classList.remove('err'); }); });
})();
