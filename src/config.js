import { t } from './i18n';

const CONFIG_KEY = 'ytaf-configuration';

/**
 * Opções de configuração. A descrição exibida vem de i18n (`cfg.<chave>`).
 * Opções com `choices` são seletores (ciclam com o botão OK) em vez de checkbox.
 */
/** Cores predefinidas (fácil de escolher com o controle remoto). */
export const COLOR_VALUES = {
  default: '',
  black: '#000000',
  gray: '#212121',
  blue: '#0b1d3a',
  green: '#0c2a1a',
  purple: '#241238',
  red: '#3a0d0d'
};
const COLOR_CHOICES = Object.keys(COLOR_VALUES);

/** Opções vindas do TizenTube, exibidas no painel verde e no menu nativo. */
export const TIZENTUBE_KEYS = [
  'roundedKeyboard',
  'hideSelectedLabel',
  'enableClock',
  'isClock12HourFormat',
  'clockShowSeconds',
  'clockHideWhenVideoPlaying',
  'focusContainerColor',
  'routeColor'
];

const configOptions = new Map([
  ['enableAdBlock', { default: true }],
  ['upgradeThumbnails', { default: false }],
  ['removeShorts', { default: false }],
  ['enableSponsorBlock', { default: true }],
  ['enableSponsorBlockSponsor', { default: true }],
  ['enableSponsorBlockIntro', { default: true }],
  ['enableSponsorBlockOutro', { default: true }],
  ['enableSponsorBlockInteraction', { default: true }],
  ['enableSponsorBlockSelfPromo', { default: true }],
  ['enableSponsorBlockMusicOfftopic', { default: true }],
  ['enableSponsorBlockPreview', { default: false }],
  ['hideLogo', { default: false }],
  ['showWatch', { default: false }],
  ['forceHighResVideo', { default: false }],
  ['removeEndscreen', { default: false }],
  ['autoAccountSelect', { default: false }],
  [
    'videoCodec',
    { default: 'auto', choices: ['auto', 'h264', 'vp9'], reload: true }
  ],
  ['fullAnimation', { default: true, reload: true }],
  ['startupAnimation', { default: true, reload: true }],
  ['m3Spinner', { default: true, reload: true }],
  [
    'language',
    { default: 'auto', choices: ['auto', 'pt-BR', 'en'], reload: true }
  ],
  // Recursos portados do TizenTube
  ['roundedKeyboard', { default: true }],
  ['hideSelectedLabel', { default: true }],
  ['enableClock', { default: false }],
  ['isClock12HourFormat', { default: false }],
  ['clockShowSeconds', { default: false }],
  ['clockHideWhenVideoPlaying', { default: false }],
  [
    'focusContainerColor',
    { default: 'default', choices: COLOR_CHOICES, reload: false }
  ],
  ['routeColor', { default: 'default', choices: COLOR_CHOICES, reload: false }],
  // Canais fixados na sidebar: [{ browseId, title }]. Sem tela própria no
  // painel verde; é gerenciada pelas configurações nativas.
  ['sidebarChannels', { default: [], hidden: true }]
]);

const defaultConfig = (() => {
  let ret = {};
  for (const [k, v] of configOptions) {
    ret[k] = v.default;
  }
  return ret;
})();

/** @type {Record<string, DocumentFragment>} as const */
const configFrags = (() => {
  let ret = {};
  for (const k of configOptions.keys()) {
    ret[k] = new DocumentFragment();
  }
  return ret;
})();

function loadStoredConfig() {
  const storage = window.localStorage.getItem(CONFIG_KEY);

  if (storage === null) {
    console.info('Config not set; using defaults.');
    return null;
  }

  try {
    return JSON.parse(storage);
  } catch (err) {
    console.warn('Error parsing stored config:', err);
    return null;
  }
}

// Use defaultConfig as a prototype so writes to localConfig don't change it.
let localConfig = loadStoredConfig() ?? Object.create(defaultConfig);

function configExists(key) {
  return configOptions.has(key);
}

export function configGetDesc(key) {
  if (!configExists(key)) {
    throw new Error('tried to get desc for unknown config key: ' + key);
  }

  return t('cfg.' + key);
}

/** @returns {string[] | null} valores possíveis de uma opção de escolha */
export function configGetChoices(key) {
  if (!configExists(key)) {
    throw new Error('tried to get choices for unknown config key: ' + key);
  }

  return configOptions.get(key).choices ?? null;
}

export function configGetChoiceLabel(key, value) {
  return t(`choice.${key}.${value}`);
}

/** Opções com tela própria não aparecem na lista comum de opções. */
export function configIsHidden(key) {
  return configExists(key) && !!configOptions.get(key).hidden;
}

/** Se a mudança desta opção exige recarregar o app para valer. */
export function configNeedsReload(key) {
  return configExists(key) && !!configOptions.get(key).reload;
}

export function configRead(key) {
  if (!configExists(key)) {
    throw new Error('tried to read unknown config key: ' + key);
  }

  if (localConfig[key] === undefined) {
    console.warn(
      'Populating key',
      key,
      'with default value',
      defaultConfig[key]
    );

    localConfig[key] = defaultConfig[key];
  }

  return localConfig[key];
}

export function configWrite(key, value) {
  if (!configExists(key)) {
    throw new Error('tried to write unknown config key: ' + key);
  }

  const oldValue =
    localConfig[key] !== undefined ? localConfig[key] : defaultConfig[key];

  console.info('Changing key', key, 'from', oldValue, 'to', value);
  localConfig[key] = value;
  window.localStorage[CONFIG_KEY] = JSON.stringify(localConfig);

  configFrags[key].dispatchEvent(
    new CustomEvent('ytafConfigChange', {
      detail: { key, newValue: value, oldValue }
    })
  );
}

/**
 * Add a listener for changes in the value of a specified config option
 * @param {string} key Config option to monitor
 * @param {(evt: Event) => void} callback Function to be called on change
 */
export function configAddChangeListener(key, callback) {
  const frag = configFrags[key];

  frag.addEventListener('ytafConfigChange', callback);
}

/**
 * Remove a listener for changes in the value of a specified config option
 * @param {string} key Config option to monitor
 * @param {(evt: Event) => void} callback Function to be called on change
 */
export function configRemoveChangeListener(key, callback) {
  const frag = configFrags[key];

  frag.removeEventListener('ytafConfigChange', callback);
}
