/* TizenTube LG: o botão Voltar do controle da LG envia keyCode 461.
 * Com a identidade de Cobalt, o YouTube espera Esc (27). Converte 461 -> 27. */
(function () {
  function fire(type, src) {
    var e = document.createEvent('Event');
    e.initEvent(type, true, true);
    var props = {
      keyCode: 27,
      which: 27,
      charCode: 0,
      key: 'Escape',
      code: 'Escape'
    };
    for (var k in props) {
      try {
        Object.defineProperty(e, k, {
          get: (function (v) {
            return function () {
              return v;
            };
          })(props[k])
        });
      } catch (err) {}
    }
    e.__afBack = true;
    (src.target || document.activeElement || document.body).dispatchEvent(e);
  }
  function onKey(e) {
    if (e.__afBack || e.keyCode !== 461) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    fire(e.type, e);
  }
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('keyup', onKey, true);
})();
