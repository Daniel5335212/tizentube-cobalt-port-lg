import { COLOR_VALUES, configAddChangeListener, configRead } from './config.js';

// Cores de fundo personalizadas (recurso do TizenTube, reescrito).
const style = document.createElement('style');
style.id = 'af-theme';

function update() {
  const colors = COLOR_VALUES as Record<string, string>;
  const focus = colors[configRead('focusContainerColor') as string] ?? '';
  const route = colors[configRead('routeColor') as string] ?? '';
  let css = '';
  if (focus)
    css += `ytlr-guide-response yt-focus-container{background-color:${focus};}`;
  if (route) css += `#container{background-color:${route} !important;}`;
  style.textContent = css;
}

configAddChangeListener('focusContainerColor', update);
configAddChangeListener('routeColor', update);
update();
(document.head ?? document.documentElement).appendChild(style);
