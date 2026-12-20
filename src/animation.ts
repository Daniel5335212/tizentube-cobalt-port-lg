/**
 * Animações completas do YouTube TV.
 *
 * O launcher (index.js) sempre abre o YouTube com `env_forceFullAnimation=1`,
 * que faz o app usar a interface animada completa mesmo em TVs que ele
 * classifica como "fracas". Como o launcher roda em outra origem e não enxerga
 * a config, esta checagem acontece aqui, já dentro do youtube.com: se o usuário
 * desligou a opção, removemos o parâmetro e recarregamos uma vez.
 */
import { configRead } from './config.js';

const PARAM = 'env_forceFullAnimation';

function syncAnimationParam() {
  const want = configRead('fullAnimation') as boolean;
  const url = new URL(window.location.href);
  const has = url.searchParams.get(PARAM) === '1';

  if (want === has) return;

  if (want) url.searchParams.set(PARAM, '1');
  else url.searchParams.delete(PARAM);

  console.info('[animation] syncing', PARAM, '->', want);
  window.location.replace(url.toString());
}

try {
  syncAnimationParam();
} catch (err) {
  console.error('[animation] failed to sync:', err);
}

/**
 * Chaves de animação do `tectonicConfig` do YouTube TV.
 *
 * É o mesmo ajuste que o TizenTube (reisxd/TizenTube, GPL-3.0) faz: o app
 * trata a TV como "fraca" (memória limitada, animações desligadas) e estas
 * chaves devolvem a interface animada completa: transições de tela, listas
 * animadas e rolagem linear suave.
 *
 * `isLimitedMemory = false` pode aumentar o uso de memória; se a TV travar,
 * desligue "Animações completas".
 */
function applyTectonicAnimation(attempt = 0) {
  if (!configRead('fullAnimation')) return;

  type Tectonic = {
    clientData?: Record<string, unknown>;
    featureSwitches?: Record<string, unknown>;
  };
  const cfg = (window as unknown as { tectonicConfig?: Tectonic })
    .tectonicConfig;

  if (!cfg?.clientData || !cfg.featureSwitches) {
    if (attempt < 120)
      setTimeout(() => applyTectonicAnimation(attempt + 1), 250);
    return;
  }

  cfg.featureSwitches.isLimitedMemory = false;
  cfg.clientData.legacyApplicationQuality = 'full-animation';
  cfg.featureSwitches.enableAnimations = true;
  cfg.featureSwitches.enableOnScrollLinearAnimation = true;
  cfg.featureSwitches.enableListAnimations = true;
  console.info('[animation] tectonicConfig animation switches enabled');
}

try {
  applyTectonicAnimation();
} catch (err) {
  console.error('[animation] failed to apply tectonicConfig:', err);
}
