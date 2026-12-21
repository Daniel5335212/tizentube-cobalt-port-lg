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

  var marked = null;
  // Acha o item "Música" do menu pelo TEXTO (não depende do nome da tag do YouTube).
  function findMusicItem() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = walker.nextNode())) {
      var t = (n.nodeValue || '').trim().toLowerCase();
      if (t !== 'música' && t !== 'music') continue;
      var el = n.parentElement;
      if (!el) continue;
      var r = el.getBoundingClientRect();
      if (r.width === 0 || r.left > 700) continue;
      // sobe até o filho direto de um contêiner com vários itens parecidos
      var node = el;
      while (node.parentElement && node.parentElement !== document.body) {
        var parent = node.parentElement;
        if (parent.children.length >= 6) return node;
        node = parent;
      }
    }
    return null;
  }
  function drawDivider() {
    try {
      var el = findMusicItem();
      if (marked && marked !== el) {
        marked.classList.remove('af-div-on');
        marked = null;
      }
      if (el && !el.classList.contains('af-div-on')) {
        el.classList.add('af-div-on');
        marked = el;
      } else if (el) {
        marked = el;
      }
    } catch (e) {}
  }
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
