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
