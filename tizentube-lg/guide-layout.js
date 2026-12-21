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

  // Diagnóstico temporário: mostra a estrutura do menu por 20 s.
  var shown = false;
  function diag(r) {
    if (shown) return;
    shown = true;
    try {
      var out = r.items
        .map(function (it, i) {
          var keys = Object.keys(it);
          var s = it.guideSectionRenderer;
          if (!s) return i + ': ' + keys.join(',');
          var skeys = Object.keys(s).filter(function (k) {
            return k !== 'items' && k !== 'originalItems';
          });
          var titles = s.items.map(function (x) {
            var k = Object.keys(x)[0];
            return k === 'guideEntryRenderer' ? titleOf(x) : '<' + k + '>';
          });
          return i + ': [' + skeys.join(',') + '] ' + titles.join(' | ');
        })
        .join('\n');
      var d = document.createElement('pre');
      d.style.cssText =
        'position:fixed;left:2%;bottom:2%;right:2%;z-index:2147483647;background:rgba(0,0,0,.85);color:#fff;font:20px monospace;padding:12px;white-space:pre-wrap;word-break:break-all;';
      d.textContent = out.slice(0, 1800);
      if (typeof console !== 'undefined' && false) console.log(out);
      document.documentElement.appendChild(d);
      setTimeout(function () {
        d.parentNode && d.parentNode.removeChild(d);
      }, 20000);
    } catch (e) {}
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
        var raw = prev.call(JSON, JSON.stringify(r));
        var res = layout(r);
        diag(raw);
        return res;
      }
    } catch (e) {}
    return r;
  };
})();
