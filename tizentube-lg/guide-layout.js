/* TizenTube LG: deixa o menu lateral (guide) na mesma ordem do TizenTube.
 * Roda por cima do JSON.parse do TizenTube. Só reordena; não cria nem remove itens. */
(function () {
  var TOP = ['pesquisar', 'início', 'inscrições', 'biblioteca'];
  var REST = [
    'música',
    'filmes e tv',
    'ao vivo',
    'jogos',
    'notícias',
    'esportes',
    'podcasts',
    'shorts'
  ];
  var LAST = ['configurações'];

  function titleOf(item) {
    var e = item && item.guideEntryRenderer;
    var t = e && e.formattedTitle;
    if (!t) return '';
    var s = t.simpleText || (t.runs && t.runs[0] && t.runs[0].text) || '';
    return String(s).toLowerCase().trim();
  }
  function rank(list, title) {
    return list.indexOf(title);
  }

  function layout(r) {
    var secs = r.items;
    var all = [];
    var others = [];
    var base = null;
    for (var i = 0; i < secs.length; i++) {
      var s = secs[i] && secs[i].guideSectionRenderer;
      if (!s) {
        others.push(secs[i]);
        continue;
      }
      if (!base) base = s;
      for (var j = 0; j < s.items.length; j++) all.push(s.items[j]);
    }
    if (!base) return r;

    var top = [],
      rest = [],
      unknown = [],
      last = [];
    all.forEach(function (it) {
      var t = titleOf(it);
      if (rank(TOP, t) >= 0) top.push(it);
      else if (rank(REST, t) >= 0) rest.push(it);
      else if (rank(LAST, t) >= 0) last.push(it);
      else unknown.push(it);
    });
    top.sort(function (a, b) {
      return rank(TOP, titleOf(a)) - rank(TOP, titleOf(b));
    });
    rest.sort(function (a, b) {
      return rank(REST, titleOf(a)) - rank(REST, titleOf(b));
    });

    // Sem os itens-base, não mexe (ex.: perfil Kids com menu diferente).
    if (top.length < 2) return r;

    var first = {};
    for (var k in base) first[k] = base[k];
    first.items = top;
    first.originalItems = top.slice();
    var second = {};
    for (var k2 in base) second[k2] = base[k2];
    second.items = rest.concat(unknown, last);
    second.originalItems = second.items.slice();

    var out = [{ guideSectionRenderer: first }];
    if (second.items.length) out.push({ guideSectionRenderer: second });
    r.items = out.concat(others);
    return r;
  }

  // A linha divisória do menu não vem nos dados do YouTube para este app:
  // desenha uma linha antes do 5º item (depois de Biblioteca).
  // Linha só com o menu aberto (largo): classe af-div-on no 5º item.
  var css = document.createElement('style');
  css.textContent =
    '.af-div-on{position:relative!important;margin-top:40px!important;}' +
    '.af-div-on::before{content:"";position:absolute;left:0;right:0;top:-21px;height:2px;background:rgba(255,255,255,.35);pointer-events:none;}';
  (document.head || document.documentElement).appendChild(css);

  function drawDivider() {
    try {
      var all = document.querySelectorAll('*');
      var entries = [];
      for (var i = 0; i < all.length; i++) {
        var tag = all[i].tagName.toLowerCase();
        if (
          /^ytlr-guide-entry/.test(tag) &&
          !/^ytlr-guide-entry/.test(
            (all[i].parentElement || { tagName: '' }).tagName.toLowerCase()
          )
        ) {
          entries.push(all[i]);
        }
      }
      if (entries.length < 6) return;
      var el = entries[4];
      var open = entries[0].offsetWidth > 250;
      var has = el.classList.contains('af-div-on');
      if (open && !has) el.classList.add('af-div-on');
      else if (!open && has) el.classList.remove('af-div-on');
    } catch (e) {}
  }
  // Diagnóstico temporário (40 s): tags relacionadas ao menu e suas larguras.
  function showDiag() {
    try {
      var d = document.createElement('pre');
      d.style.cssText =
        'position:fixed;left:2%;top:2%;right:2%;z-index:2147483647;background:rgba(0,0,0,.88);color:#fff;font:18px monospace;padding:10px;white-space:pre-wrap;word-break:break-all;max-height:60%;overflow:hidden;';
      document.documentElement.appendChild(d);
      var n = 0;
      var iv = setInterval(function () {
        n++;
        var seen = {};
        var all = document.querySelectorAll('*');
        for (var i = 0; i < all.length; i++) {
          var t = all[i].tagName.toLowerCase();
          if (/guide|entry|nav|menu|drawer|sidebar/.test(t)) {
            if (!seen[t])
              seen[t] = { c: 0, w: all[i].offsetWidth, h: all[i].offsetHeight };
            seen[t].c++;
          }
        }
        var lines = Object.keys(seen).map(function (k) {
          return k + ' x' + seen[k].c + ' ' + seen[k].w + 'x' + seen[k].h;
        });
        d.textContent = '[' + n + 's] ' + lines.join('\n');
        if (n >= 40) {
          clearInterval(iv);
          d.parentNode && d.parentNode.removeChild(d);
        }
      }, 1000);
    } catch (e) {}
  }
  setTimeout(showDiag, 6000);

  var divTimer = null;
  function scheduleDivider() {
    if (divTimer) return;
    divTimer = setTimeout(function () {
      divTimer = null;
      drawDivider();
    }, 400);
  }
  if (typeof MutationObserver !== 'undefined') {
    var start = function () {
      new MutationObserver(scheduleDivider).observe(document.documentElement, {
        childList: true,
        subtree: true
      });
      scheduleDivider();
    };
    if (document.documentElement) start();
    else document.addEventListener('DOMContentLoaded', start);
  }

  var prev = JSON.parse;
  JSON.parse = function () {
    var r = prev.apply(this, arguments);
    try {
      if (
        r &&
        Array.isArray(r.items) &&
        r.items[0] &&
        r.items[0].guideSectionRenderer &&
        Array.isArray(r.items[0].guideSectionRenderer.items)
      ) {
        return layout(r);
      }
    } catch (e) {}
    return r;
  };
})();
