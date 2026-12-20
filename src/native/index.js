/**
 * Configurações dentro do menu nativo do YouTube TV
 * ("Configurações > Configurações do TizenTube"), canais fixados na sidebar e
 * ativação dos recursos de animação do YouTube moderno.
 *
 * A técnica (alterar as respostas JSON do YouTube TV e interceptar o
 * resolveCommand do app) vem do TizenTube (reisxd/TizenTube, GPL-3.0).
 *
 * Nada aqui roda sem `window._yttv`, o objeto que o próprio bundle do YouTube
 * TV expõe. Se o YouTube mudar essa estrutura, os recursos deste módulo param
 * de aparecer, mas o resto do app continua funcionando (tudo é protegido por
 * try/catch e checagens).
 */
import {
  configRead,
  configWrite,
  configGetChoices,
  configGetChoiceLabel,
  configGetDesc,
  configNeedsReload,
  TIZENTUBE_KEYS
} from '../config.js';
import { t } from '../i18n';
import {
  showToast,
  showModal,
  buttonItem,
  overlayPanelItemListRenderer,
  SettingsCategory,
  SettingActionRenderer,
  ButtonRenderer,
  GuideEntryRenderer
} from './ytui.js';

const PREFIX = 'AF_';
const MODAL_ID = 'af-settings-modal';
const SIDEBAR_MODAL_ID = 'af-sidebar-modal';
const CATEGORY_ID = 'af_settings_category';
const SETTINGS_ICON = 'https://www.gstatic.com/ytlr/img/parent_code.png';

// Ordem e agrupamento das opções na tela nativa.
const OPTION_KEYS = [
  'enableAdBlock',
  'enableSponsorBlock',
  'enableSponsorBlockSponsor',
  'enableSponsorBlockIntro',
  'enableSponsorBlockOutro',
  'enableSponsorBlockInteraction',
  'enableSponsorBlockSelfPromo',
  'enableSponsorBlockMusicOfftopic',
  'enableSponsorBlockPreview',
  'videoCodec',
  'fullAnimation',
  'startupAnimation',
  'm3Spinner',
  'forceHighResVideo',
  'upgradeThumbnails',
  'removeShorts',
  'removeEndscreen',
  'hideLogo',
  'showWatch',
  'autoAccountSelect',
  'language',
  ...TIZENTUBE_KEYS
];

function getChannels() {
  const v = configRead('sidebarChannels');
  return Array.isArray(v) ? v : [];
}

// ---------------------------------------------------------------------------
// Tela de opções
// ---------------------------------------------------------------------------

function optionItem(key) {
  const choices = configGetChoices(key);
  const value = configRead(key);
  const command = [
    { customAction: { action: PREFIX + 'OPTION', parameters: { key } } }
  ];

  if (choices) {
    return buttonItem(
      { title: configGetDesc(key), subtitle: configGetChoiceLabel(key, value) },
      { icon: 'SETTINGS' },
      command
    );
  }
  return buttonItem(
    { title: configGetDesc(key) },
    {
      icon: 'SETTINGS',
      secondaryIcon: value ? 'CHECK_BOX' : 'CHECK_BOX_OUTLINE_BLANK'
    },
    command
  );
}

function showSettings(update, selectedIndex) {
  const items = OPTION_KEYS.map(optionItem);
  items.push(
    buttonItem(
      {
        title: t('native.sidebar.title'),
        subtitle: t('native.sidebar.summary')
      },
      { icon: 'PERSON' },
      [{ customAction: { action: PREFIX + 'SIDEBAR_LIST', parameters: {} } }]
    )
  );

  const splash = window.__afSplashFlags;
  items.push(
    buttonItem(
      {
        title: t('native.splash.title'),
        subtitle:
          splash && splash.length
            ? t('native.splash.found', splash.join(', '))
            : t('native.splash.none')
      },
      { icon: 'INFO' },
      [{ signalAction: { signal: 'POPUP_BACK' } }]
    )
  );

  showModal(
    { title: t('native.title'), subtitle: t('native.modalSubtitle') },
    overlayPanelItemListRenderer(items, selectedIndex),
    MODAL_ID,
    update
  );
}

function onOption({ key }) {
  const choices = configGetChoices(key);
  const current = configRead(key);
  let next;
  if (choices) {
    next = choices[(choices.indexOf(current) + 1) % choices.length];
  } else {
    next = !current;
  }
  configWrite(key, next);

  if (configNeedsReload(key)) {
    showToast(t('native.title'), t('native.reloading'));
    setTimeout(() => window.location.reload(), 1200);
    return;
  }
  showSettings(true, OPTION_KEYS.indexOf(key));
}

// ---------------------------------------------------------------------------
// Canais na sidebar
// ---------------------------------------------------------------------------

function showSidebarList(update) {
  const channels = getChannels();
  const items = channels.map((ch) =>
    buttonItem(
      { title: ch.title, subtitle: t('native.sidebar.remove') },
      { icon: 'PERSON' },
      [
        {
          customAction: {
            action: PREFIX + 'SIDEBAR_TOGGLE',
            parameters: {
              browseId: ch.browseId,
              title: ch.title,
              fromList: true
            }
          }
        }
      ]
    )
  );
  if (items.length === 0) {
    items.push(
      buttonItem({ title: t('native.sidebar.empty') }, { icon: 'PERSON' }, [
        { signalAction: { signal: 'POPUP_BACK' } }
      ])
    );
  }
  showModal(
    {
      title: t('native.sidebar.title'),
      subtitle: t('native.sidebar.summary')
    },
    overlayPanelItemListRenderer(items),
    SIDEBAR_MODAL_ID,
    update
  );
}

function onSidebarToggle({ browseId, title, fromList }) {
  if (!browseId) return;
  const channels = getChannels().slice();
  const idx = channels.findIndex((c) => c.browseId === browseId);
  if (idx === -1) channels.push({ browseId, title });
  else channels.splice(idx, 1);
  configWrite('sidebarChannels', channels);

  showToast(t('native.sidebar.updated'), t('native.sidebar.updatedSub'));
  if (fromList) showSidebarList(true);
  reloadGuide();
}

/** Pede ao YouTube TV que recarregue a sidebar (se achar como). */
function reloadGuide() {
  try {
    for (const key in window._yttv) {
      const mod = window._yttv[key];
      if (
        mod &&
        mod.getInstance &&
        mod.toString().includes('ytlrActionRouter')
      ) {
        // Achar o executor exigiria mais engenharia reversa do bundle; o
        // YouTube relê a sidebar ao reabrir o app, e o aviso já diz isso.
        return;
      }
    }
  } catch (err) {
    console.warn('[native] reloadGuide:', err);
  }
}

// ---------------------------------------------------------------------------
// Interceptação do resolveCommand
// ---------------------------------------------------------------------------

const ACTIONS = {
  OPEN: () => showSettings(false),
  OPTION: onOption,
  SIDEBAR_LIST: () => showSidebarList(false),
  SIDEBAR_TOGGLE: onSidebarToggle
};

function runAction(customAction) {
  const name = String(customAction.action).slice(PREFIX.length);
  const fn = ACTIONS[name];
  try {
    if (fn) fn(customAction.parameters || {});
  } catch (err) {
    console.error('[native] action failed:', name, err);
  }
}

const isMine = (ca) =>
  ca && typeof ca.action === 'string' && ca.action.startsWith(PREFIX);

let patched = false;

function patchResolveCommand() {
  if (patched) return true;
  if (!window._yttv) return false;

  for (const key in window._yttv) {
    const inst = window._yttv[key]?.instance;
    if (!inst || typeof inst.resolveCommand !== 'function') continue;

    const orig = inst.resolveCommand;
    inst.resolveCommand = function (cmd, _) {
      try {
        if (isMine(cmd?.customAction)) {
          runAction(cmd.customAction);
          return true;
        }
        if (isMine(cmd?.signalAction?.customAction)) {
          runAction(cmd.signalAction.customAction);
          return true;
        }

        const commands = cmd?.commandExecutorCommand?.commands;
        if (
          Array.isArray(commands) &&
          commands.some((c) => isMine(c?.customAction))
        ) {
          for (const c of commands) {
            if (isMine(c?.customAction)) runAction(c.customAction);
            else orig.call(this, c, _);
          }
          return true;
        }
      } catch (err) {
        console.error('[native] resolveCommand hook failed:', err);
      }
      return orig.call(this, cmd, _);
    };
    patched = true;
    console.info('[native] resolveCommand patched');
    return true;
  }
  return false;
}

function waitAndPatch() {
  if (!patchResolveCommand()) setTimeout(waitAndPatch, 250);
}

// ---------------------------------------------------------------------------
// Alteração das respostas JSON do YouTube TV
// ---------------------------------------------------------------------------

function patchSettingsResponse(r) {
  // Tela de Configurações: objeto com title.runs e lista de categorias em items.
  if (!r?.title?.runs || !Array.isArray(r.items)) return;
  const already = r.items.some(
    (i) => i?.settingCategoryCollectionRenderer?.categoryId === CATEGORY_ID
  );
  if (already) return;

  const entry = SettingActionRenderer(
    t('native.title'),
    'af_open_action',
    {
      customAction: { action: PREFIX + 'OPEN', parameters: [] }
    },
    t('native.summary'),
    SETTINGS_ICON
  );
  r.items.unshift(SettingsCategory(CATEGORY_ID, [entry]));
}

function patchGuideResponse(r) {
  const section = r?.items?.[0]?.guideSectionRenderer;
  if (!section || !Array.isArray(section.items)) return;

  const present = new Set(
    section.items
      .map(
        (i) =>
          i.guideEntryRenderer?.navigationEndpoint?.browseEndpoint?.browseId
      )
      .filter(Boolean)
  );
  for (const ch of getChannels()) {
    if (present.has(ch.browseId)) continue;
    section.items.push(
      GuideEntryRenderer(
        ch.title,
        { browseEndpoint: { browseId: ch.browseId } },
        'PERSON'
      )
    );
  }
}

function patchChannelHeader(r) {
  const header =
    r?.contents?.tvBrowseRenderer?.content?.tvSurfaceContentRenderer?.header
      ?.channelHeaderRenderer;
  if (!header || !Array.isArray(header.buttons)) return;

  let browseId = null;
  for (const service of r.responseContext?.serviceTrackingParams ?? []) {
    for (const param of service.params ?? []) {
      if (param.key === 'browse_id') browseId = param.value;
    }
    if (browseId) break;
  }
  const title = header.title?.simpleText;
  if (!browseId || !title) return;

  const inSidebar = getChannels().some((c) => c.browseId === browseId);
  header.buttons.push({
    buttonRenderer: ButtonRenderer(
      false,
      inSidebar ? t('native.sidebar.removeBtn') : t('native.sidebar.add'),
      inSidebar ? 'REMOVE' : 'ADD',
      {
        customAction: {
          action: PREFIX + 'SIDEBAR_TOGGLE',
          parameters: { browseId, title }
        }
      }
    )
  });
}

const prevParse = JSON.parse;
JSON.parse = function () {
  const r = prevParse.apply(this, arguments);
  try {
    if (r && typeof r === 'object') {
      patchSettingsResponse(r);
      patchGuideResponse(r);
      patchChannelHeader(r);
    }
  } catch (err) {
    console.error('[native] failed to patch response:', err);
  }
  return r;
};
window.JSON.parse = JSON.parse;

// ---------------------------------------------------------------------------
// Animações do YouTube moderno
// ---------------------------------------------------------------------------

// O YouTube TV decide animações/transições por flags internas que ficam em um
// Map dentro de `window._yttv` (o mesmo onde está ENABLE_PREVIEWS_WITH_SOUND).
// Como a TV é classificada como "fraca", várias flags de movimento nascem
// desligadas. Ligamos as que parecem de animação, ignorando qualquer nome que
// indique "desativar/reduzir", para não inverter o efeito.
const ANIM_RE = /ANIMAT|TRANSITION|MOTION|SMOOTH/i;
const NEGATIVE_RE = /DISABLE|REDUCE|SKIP|NO_|LOW_END|LEGACY/i;

function enableAnimationFlags(attempt = 0) {
  if (!configRead('fullAnimation')) return;
  const maps = window._yttv
    ? Object.values(window._yttv).filter(
        (v) => v instanceof Map && v.has('ENABLE_PREVIEWS_WITH_SOUND')
      )
    : [];
  if (maps.length === 0) {
    if (attempt < 80) setTimeout(() => enableAnimationFlags(attempt + 1), 250);
    return;
  }

  const changed = [];
  for (const map of maps) {
    for (const [k, v] of map) {
      if (typeof k !== 'string' || typeof v !== 'boolean') continue;
      if (!ANIM_RE.test(k) || NEGATIVE_RE.test(k)) continue;
      if (v === false) {
        map.set(k, true);
        changed.push(k);
      }
    }
  }
  window.__afAnimFlags = changed;
  console.info('[native] animation flags enabled:', changed);
}

if (document.readyState === 'complete') enableAnimationFlags();
else window.addEventListener('load', () => enableAnimationFlags());

waitAndPatch();
