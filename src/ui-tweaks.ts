import { configRead } from './config.js';

// Ajustes visuais do YouTube novo:
//  - tecladinho de busca com teclas/foco arredondados;
//  - some com o texto "Selecionado" (rótulo de acessibilidade do YouTube antigo).
// Não conheço os nomes exatos dos elementos do teclado na TV, então detecto
// por padrão (/key/) e registro o que achei em window.__afKeyTags.
const SELECTED_RE = /^(selecionad[oa]|selected)$/i;
const KEY_TAG_RE = /^ytlr-[a-z-]*key[a-z-]*$/i;

const style = document.createElement('style');
style.id = 'af-ui-tweaks';
const keyTags = new Set<string>();

function rebuildCss() {
  const sel = [...keyTags].flatMap((t) => [t, `${t} yt-focus-container`]);
  style.textContent = sel.length
    ? `${sel.join(',')}{border-radius:999px !important;}`
    : '';
  (window as unknown as { __afKeyTags: string[] }).__afKeyTags = [...keyTags];
}

function scan(root: ParentNode) {
  if (configRead('roundedKeyboard')) {
    let added = false;
    root.querySelectorAll('*').forEach((el) => {
      const tag = el.tagName.toLowerCase();
      if (KEY_TAG_RE.test(tag) && !keyTags.has(tag)) {
        keyTags.add(tag);
        added = true;
      }
    });
    if (added) rebuildCss();
  }
  if (configRead('hideSelectedLabel')) {
    const walker = document.createTreeWalker(
      root as Node,
      NodeFilter.SHOW_TEXT
    );
    let n: Node | null;
    while ((n = walker.nextNode())) {
      const text = n.nodeValue?.trim() ?? '';
      if (text && SELECTED_RE.test(text) && n.parentElement)
        n.parentElement.style.display = 'none';
    }
  }
}

let pending = false;
function schedule() {
  if (pending) return;
  pending = true;
  setTimeout(() => {
    pending = false;
    if (document.body) scan(document.body);
  }, 300);
}

(document.head ?? document.documentElement).appendChild(style);
new MutationObserver(schedule).observe(document.documentElement, {
  childList: true,
  subtree: true
});
schedule();
