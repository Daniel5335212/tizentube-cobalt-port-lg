/**
 * Indicador de carregamento no estilo Material 3 Expressive.
 *
 * Uma forma arredondada que gira e se transforma entre "biscoito", trevo,
 * círculo e estrela suave, em vez do círculo girando do YouTube. As formas são
 * geradas aqui (r(θ) = 1 + amp·cos(n·θ)); nenhum ativo do Google é copiado.
 *
 * O YouTube TV é minificado e não temos o HTML da TV à mão, então o spinner é
 * detectado pelo nome (tag ou classe contendo "spinner"). Se algum não for
 * trocado, a lista fica em `window.__afSpinnerSeen` para ajustar o seletor.
 */
import { configRead } from './config.js';

const SAMPLES = 72;
const SIZE = 48;
const MARK = 'data-af-m3';

// [lóbulos, amplitude]: biscoito, trevo, círculo, estrela suave, "sol".
const SHAPES: Array<[number, number]> = [
  [7, 0.13],
  [4, 0.12],
  [0, 0],
  [5, 0.15],
  [9, 0.08]
];

// Raios de cada forma (um valor por amostra), em unidades do viewBox.
const COS: number[] = [];
const SIN: number[] = [];
for (let i = 0; i < SAMPLES; i++) {
  const a = (i / SAMPLES) * Math.PI * 2;
  COS.push(Math.cos(a));
  SIN.push(Math.sin(a));
}
const RADII: number[][] = SHAPES.map(([lobes, amp]) => {
  const base = SIZE * 0.34;
  return COS.map((_, i) => {
    const a = (i / SAMPLES) * Math.PI * 2;
    return base * (1 + amp * Math.cos(lobes * a));
  });
});

const SEGMENT_MS = 900;
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Caminho SVG da forma no instante `ms` (interpola entre duas formas). */
function pathAt(ms: number): string {
  const n = RADII.length;
  const pos = (ms / SEGMENT_MS) % n;
  const from = RADII[Math.floor(pos) % n] as number[];
  const to = RADII[(Math.floor(pos) + 1) % n] as number[];
  const t = easeInOut(pos - Math.floor(pos));
  const c = SIZE / 2;
  let d = '';
  for (let i = 0; i < SAMPLES; i++) {
    const f = from[i] as number;
    const r = f + ((to[i] as number) - f) * t;
    d += `${i === 0 ? 'M' : 'L'}${(c + r * (COS[i] as number)).toFixed(1)} ${(c + r * (SIN[i] as number)).toFixed(1)}`;
  }
  return d + 'Z';
}

function buildSvg(): string {
  return (
    `<svg class="af-m3" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}" aria-hidden="true">` +
    `<g class="af-m3-rot"><path fill="currentColor" d="${pathAt(0)}"/></g></svg>`
  );
}

// Um único laço de animação atualiza todos os indicadores ainda na página.
const active = new Set<SVGPathElement>();
let rafId = 0;
function tick(now: number) {
  const d = pathAt(now);
  for (const path of active) {
    if (path.isConnected) path.setAttribute('d', d);
    else active.delete(path);
  }
  rafId = active.size ? requestAnimationFrame(tick) : 0;
}
function track(path: SVGPathElement) {
  active.add(path);
  if (!rafId) rafId = requestAnimationFrame(tick);
}

const CSS = `
[${MARK}] { position: relative; }
[${MARK}] > *:not(.af-m3-wrap) { display: none !important; }
[${MARK}]::before, [${MARK}]::after { display: none !important; }
[${MARK}] { background-image: none !important; border: 0 !important; animation: none !important; }
.af-m3-wrap { display: flex; align-items: center; justify-content: center;
  width: 100%; height: 100%; min-width: ${SIZE}px; min-height: ${SIZE}px; color: #ff5a52; }
.af-m3-rot { transform-origin: 50% 50%; animation: af-m3-spin 1.8s linear infinite; }
@keyframes af-m3-spin { to { transform: rotate(360deg); } }
`;

const SELECTOR = '[class*="spinner" i]';

function looksLikeSpinner(el: Element): boolean {
  return /spinner/i.test(el.tagName) || el.matches(SELECTOR);
}

function replace(el: Element) {
  if (el.hasAttribute(MARK) || el.closest(`[${MARK}]`)) return;
  // evita trocar contêineres grandes que só têm "spinner" no nome de um filho
  if (el.querySelectorAll('*').length > 40) return;
  el.setAttribute(MARK, '1');
  const wrap = document.createElement('div');
  wrap.className = 'af-m3-wrap';
  wrap.innerHTML = buildSvg();
  el.appendChild(wrap);
  const path = wrap.querySelector('path');
  if (path) track(path as SVGPathElement);
  const seen = ((
    window as unknown as { __afSpinnerSeen?: string[] }
  ).__afSpinnerSeen ||= []);
  if (seen.length < 20)
    seen.push(`${el.tagName.toLowerCase()}.${el.className}`);
}

function scan(root: Element) {
  if (looksLikeSpinner(root)) replace(root);
  root.querySelectorAll('*').forEach((el) => {
    if (looksLikeSpinner(el)) replace(el);
  });
}

function start() {
  if (!configRead('m3Spinner')) return;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  scan(document.documentElement);
  new MutationObserver((muts) => {
    for (const m of muts) {
      m.addedNodes.forEach((n) => {
        if (n.nodeType === 1) scan(n as Element);
      });
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
}

try {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
} catch (err) {
  console.error('[spinner] failed to start:', err);
}
