/**
 * Traduções mínimas (pt-BR / en) para a interface do app.
 *
 * O idioma é lido direto do localStorage (mesma chave de config.js) para evitar
 * dependência circular com config.js. 'auto' segue o idioma da TV.
 */

export type Lang = 'pt-BR' | 'en';
export type LangPref = 'auto' | Lang;

const CONFIG_KEY = 'ytaf-configuration';

const STRINGS: Record<Lang, Record<string, string>> = {
  'pt-BR': {
    // Painel
    'ui.title': 'YouTube AdFree PT-BR - Configurações',
    'ui.sponsor': 'Pulo de segmentos patrocinados - https://sponsor.ajay.app',
    'ui.pressGreen': 'Pressione [VERDE] para abrir as configurações',
    'ui.audioOnly': 'Modo somente áudio',
    'ui.enabled': 'Ativado',
    'ui.disabled': 'Desativado',
    'ui.audioOnlyBanner':
      'Modo somente áudio ativado - Pressione [AZUL] para alternar',
    'ui.applying': 'Aplicando e recarregando...',

    // Notificações
    'quality.selected': '{0} selecionada (máx. {1})',
    'sb.skipping': 'Pulando {0}',

    // Categorias do SponsorBlock
    'sb.cat.sponsor': 'trecho patrocinado',
    'sb.cat.intro': 'introdução',
    'sb.cat.outro': 'encerramento',
    'sb.cat.interaction': 'pedido de interação',
    'sb.cat.selfpromo': 'autopromoção',
    'sb.cat.music_offtopic': 'trecho sem música',
    'sb.cat.preview': 'recapitulação ou prévia',

    // Opções
    'cfg.enableAdBlock': 'Bloquear anúncios',
    'cfg.upgradeThumbnails': 'Melhorar qualidade das miniaturas',
    'cfg.removeShorts': 'Remover Shorts das inscrições',
    'cfg.enableSponsorBlock': 'Ativar SponsorBlock',
    'cfg.enableSponsorBlockSponsor': 'Pular trechos patrocinados',
    'cfg.enableSponsorBlockIntro': 'Pular introduções',
    'cfg.enableSponsorBlockOutro': 'Pular encerramentos',
    'cfg.enableSponsorBlockInteraction': 'Pular pedidos de interação',
    'cfg.enableSponsorBlockSelfPromo': 'Pular autopromoção',
    'cfg.enableSponsorBlockMusicOfftopic':
      'Pular partes sem música em vídeos musicais',
    'cfg.enableSponsorBlockPreview': 'Pular recapitulações e prévias',
    'cfg.hideLogo': 'Ocultar logo do YouTube',
    'cfg.showWatch': 'Mostrar relógio na interface',
    'cfg.forceHighResVideo': 'Forçar a maior resolução disponível',
    'cfg.removeEndscreen': 'Remover telas finais dos vídeos',
    'cfg.autoAccountSelect': 'Pular a seleção de conta ao abrir',
    'cfg.videoCodec': 'Codec de vídeo',
    'cfg.fullAnimation': 'Animações completas (interface mais recente)',
    'cfg.startupAnimation': 'Animação e som de abertura do YouTube',
    'cfg.m3Spinner': 'Indicador de carregamento Material 3 Expressive',
    'cfg.roundedKeyboard': 'Teclado de busca arredondado',
    'cfg.hideSelectedLabel': 'Esconder o texto "Selecionado"',
    'cfg.enableClock': 'Relógio na tela',
    'cfg.isClock12HourFormat': 'Relógio em formato 12 horas',
    'cfg.clockShowSeconds': 'Mostrar segundos no relógio',
    'cfg.clockHideWhenVideoPlaying': 'Esconder o relógio durante o vídeo',
    'cfg.focusContainerColor': 'Cor de fundo da sidebar',
    'cfg.routeColor': 'Cor de fundo das telas',
    'choice.focusContainerColor.default': 'Padrão',
    'choice.focusContainerColor.black': 'Preto',
    'choice.focusContainerColor.gray': 'Cinza',
    'choice.focusContainerColor.blue': 'Azul',
    'choice.focusContainerColor.green': 'Verde',
    'choice.focusContainerColor.purple': 'Roxo',
    'choice.focusContainerColor.red': 'Vermelho',
    'choice.routeColor.default': 'Padrão',
    'choice.routeColor.black': 'Preto',
    'choice.routeColor.gray': 'Cinza',
    'choice.routeColor.blue': 'Azul',
    'choice.routeColor.green': 'Verde',
    'choice.routeColor.purple': 'Roxo',
    'choice.routeColor.red': 'Vermelho',
    'cfg.language': 'Idioma',

    // Escolhas
    'choice.videoCodec.auto': 'Automático',
    'choice.videoCodec.h264': 'H.264 / AVC',
    'choice.videoCodec.vp9': 'VP9 (sem AV1)',
    'choice.language.auto': 'Automático',
    'choice.language.pt-BR': 'Português (Brasil)',
    'choice.language.en': 'English',

    // Configurações nativas do YouTube
    'native.title': 'Configurações do TizenTube',
    'native.summary': 'Anúncios, SponsorBlock, codec, animações e sidebar',
    'native.modalSubtitle': 'YouTube AdFree PT-BR',
    'native.on': 'Ativado',
    'native.off': 'Desativado',
    'native.reloading': 'Recarregando o app para aplicar...',
    'native.sidebar.title': 'Canais na sidebar',
    'native.sidebar.summary':
      'Para adicionar: abra um canal e use o botão "Adicionar o canal na sidebar".',
    'native.sidebar.empty': 'Nenhum canal adicionado ainda',
    'native.sidebar.remove': 'OK para remover da sidebar',
    'native.sidebar.add': 'Adicionar o canal na sidebar',
    'native.sidebar.removeBtn': 'Remover o canal da sidebar',
    'native.sidebar.updated': 'Sidebar atualizada',
    'native.sidebar.updatedSub': 'Se não aparecer, saia e abra o app de novo.',
    'native.animFlags': 'Animações: {0} recursos internos ativados',
    'native.splash.title': 'Diagnóstico da animação de abertura',
    'native.splash.found': 'Chaves encontradas: {0}',
    'native.splash.none':
      'Nenhuma chave de abertura encontrada nesta versão do YouTube',

    // Avisos
    'hint.videoCodec':
      'H.264 costuma limitar a 1080p. A mudança de codec recarrega o app.'
  },
  en: {
    'ui.title': 'YouTube AdFree PT-BR - Settings',
    'ui.sponsor': 'Sponsor segments skipping - https://sponsor.ajay.app',
    'ui.pressGreen': 'Press [GREEN] to open the configuration screen',
    'ui.audioOnly': 'Audio-Only mode',
    'ui.enabled': 'Enabled',
    'ui.disabled': 'Disabled',
    'ui.audioOnlyBanner': 'Audio-Only Mode Enabled - Press [BLUE] to toggle',
    'ui.applying': 'Applying and reloading...',

    'quality.selected': '{0} selected (Max {1})',
    'sb.skipping': 'Skipping {0}',

    'sb.cat.sponsor': 'sponsored segment',
    'sb.cat.intro': 'intro',
    'sb.cat.outro': 'outro',
    'sb.cat.interaction': 'interaction reminder',
    'sb.cat.selfpromo': 'self-promotion',
    'sb.cat.music_offtopic': 'non-music part',
    'sb.cat.preview': 'recap or preview',

    'cfg.enableAdBlock': 'Enable ad blocking',
    'cfg.upgradeThumbnails': 'Upgrade thumbnail quality',
    'cfg.removeShorts': 'Remove Shorts from subscriptions',
    'cfg.enableSponsorBlock': 'Enable SponsorBlock',
    'cfg.enableSponsorBlockSponsor': 'Skip sponsor segments',
    'cfg.enableSponsorBlockIntro': 'Skip intro segments',
    'cfg.enableSponsorBlockOutro': 'Skip outro segments',
    'cfg.enableSponsorBlockInteraction': 'Skip interaction reminder segments',
    'cfg.enableSponsorBlockSelfPromo': 'Skip self promotion segments',
    'cfg.enableSponsorBlockMusicOfftopic':
      'Skip non-music segments in music videos',
    'cfg.enableSponsorBlockPreview': 'Skip recaps and previews',
    'cfg.hideLogo': 'Hide YouTube logo',
    'cfg.showWatch': 'Display time in UI',
    'cfg.forceHighResVideo': 'Force max resolution video playback',
    'cfg.removeEndscreen': 'Remove end screens from video',
    'cfg.autoAccountSelect': 'Bypass initial account selection on startup',
    'cfg.videoCodec': 'Video codec',
    'cfg.fullAnimation': 'Full animations (latest UI)',
    'cfg.startupAnimation': 'YouTube startup animation and sound',
    'cfg.m3Spinner': 'Material 3 Expressive loading indicator',
    'cfg.roundedKeyboard': 'Rounded search keyboard',
    'cfg.hideSelectedLabel': 'Hide the "Selected" text',
    'cfg.enableClock': 'On-screen clock',
    'cfg.isClock12HourFormat': '12-hour clock format',
    'cfg.clockShowSeconds': 'Show seconds on the clock',
    'cfg.clockHideWhenVideoPlaying': 'Hide the clock while playing video',
    'cfg.focusContainerColor': 'Sidebar background color',
    'cfg.routeColor': 'Screen background color',
    'choice.focusContainerColor.default': 'Default',
    'choice.focusContainerColor.black': 'Black',
    'choice.focusContainerColor.gray': 'Gray',
    'choice.focusContainerColor.blue': 'Blue',
    'choice.focusContainerColor.green': 'Green',
    'choice.focusContainerColor.purple': 'Purple',
    'choice.focusContainerColor.red': 'Red',
    'choice.routeColor.default': 'Default',
    'choice.routeColor.black': 'Black',
    'choice.routeColor.gray': 'Gray',
    'choice.routeColor.blue': 'Blue',
    'choice.routeColor.green': 'Green',
    'choice.routeColor.purple': 'Purple',
    'choice.routeColor.red': 'Red',
    'cfg.language': 'Language',

    'choice.videoCodec.auto': 'Automatic',
    'choice.videoCodec.h264': 'H.264 / AVC',
    'choice.videoCodec.vp9': 'VP9 (no AV1)',
    'choice.language.auto': 'Automatic',
    'choice.language.pt-BR': 'Português (Brasil)',
    'choice.language.en': 'English',

    'native.title': 'TizenTube Settings',
    'native.summary': 'Ads, SponsorBlock, codec, animations and sidebar',
    'native.modalSubtitle': 'YouTube AdFree PT-BR',
    'native.on': 'On',
    'native.off': 'Off',
    'native.reloading': 'Reloading the app to apply...',
    'native.sidebar.title': 'Channels in sidebar',
    'native.sidebar.summary':
      'To add one: open a channel and use the "Add channel to sidebar" button.',
    'native.sidebar.empty': 'No channels added yet',
    'native.sidebar.remove': 'Press OK to remove from the sidebar',
    'native.sidebar.add': 'Add channel to sidebar',
    'native.sidebar.removeBtn': 'Remove channel from sidebar',
    'native.sidebar.updated': 'Sidebar updated',
    'native.sidebar.updatedSub': 'If it does not show up, restart the app.',
    'native.animFlags': 'Animations: {0} internal features enabled',
    'native.splash.title': 'Startup animation diagnostics',
    'native.splash.found': 'Keys found: {0}',
    'native.splash.none': 'No startup keys found in this YouTube version',

    'hint.videoCodec':
      'H.264 usually caps playback at 1080p. Changing codec reloads the app.'
  }
};

function readLangPref(): LangPref {
  try {
    const raw = window.localStorage.getItem(CONFIG_KEY);
    const pref = raw
      ? (JSON.parse(raw) as { language?: unknown }).language
      : null;
    if (pref === 'pt-BR' || pref === 'en') return pref;
  } catch {
    // config corrompida: cai no automático
  }
  return 'auto';
}

export function getLang(): Lang {
  const pref = readLangPref();
  if (pref !== 'auto') return pref;
  const nav = (typeof navigator !== 'undefined' && navigator.language) || '';
  return /^pt/i.test(nav) ? 'pt-BR' : 'en';
}

/** Traduz `key`, substituindo {0}, {1}... pelos argumentos. */
export function t(key: string, ...args: (string | number | undefined)[]) {
  const lang = getLang();
  const str = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
  return str.replace(/\{(\d+)\}/g, (_m, i: string) =>
    String(args[Number(i)] ?? '')
  );
}
