import { configAddChangeListener, configRead } from './config.js';

// Relógio na tela (recurso do TizenTube, reescrito).
let timer: number | undefined;
let el: HTMLDivElement | null = null;

function update() {
  if (!el) return;
  const now = new Date();
  const h12 = configRead('isClock12HourFormat');
  let hours = now.getHours();
  if (h12) hours = hours % 12 || 12;
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  el.textContent =
    `${String(hours).padStart(2, '0')}:${mm}` +
    (configRead('clockShowSeconds') ? `:${ss}` : '') +
    (h12 ? (now.getHours() >= 12 ? ' PM' : ' AM') : '');

  let hide = false;
  if (configRead('clockHideWhenVideoPlaying')) {
    const watch = document.querySelector('ytlr-watch-default');
    hide = watch?.getAttribute('hybridnavfocusable') === 'true';
  }
  el.style.display = hide ? 'none' : 'block';
}

function apply() {
  const on = configRead('enableClock');
  if (on && !el) {
    el = document.createElement('div');
    el.id = 'af-clock';
    el.style.cssText =
      'position:fixed;top:2%;right:4%;z-index:9999;font-size:1.5em;' +
      'color:#fff;text-shadow:0 0 6px #000;pointer-events:none;';
    document.body.appendChild(el);
    update();
    timer = window.setInterval(update, 1000);
  } else if (!on && el) {
    window.clearInterval(timer);
    el.remove();
    el = null;
  } else {
    update();
  }
}

for (const k of [
  'enableClock',
  'isClock12HourFormat',
  'clockShowSeconds',
  'clockHideWhenVideoPlaying'
])
  configAddChangeListener(k, apply);

if (document.body) apply();
else document.addEventListener('DOMContentLoaded', apply);
