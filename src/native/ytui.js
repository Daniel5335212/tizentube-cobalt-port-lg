/**
 * Construtores de renderers da interface do YouTube TV (listas, botões,
 * popups, categorias de configurações e itens da sidebar).
 *
 * Baseado em ui/ytUI.js do TizenTube (reisxd/TizenTube, GPL-3.0), reduzido ao
 * que este app usa.
 */

/** Executa um comando no YouTube TV (abre popup, navega, etc.). */
export function resolveCommand(cmd, _) {
  for (const key in window._yttv) {
    const inst = window._yttv[key]?.instance;
    if (inst?.resolveCommand) return inst.resolveCommand(cmd, _);
  }
}

export function showToast(title, subtitle) {
  resolveCommand({
    openPopupAction: {
      popupType: 'TOAST',
      popup: {
        overlayToastRenderer: {
          title: { simpleText: title },
          subtitle: { simpleText: subtitle }
        }
      }
    }
  });
}

export function overlayPanelItemListRenderer(items, selectedIndex) {
  return { overlayPanelItemListRenderer: { items, selectedIndex } };
}

/** Item de lista clicável (título, subtítulo, ícones) que executa `commands`. */
export function buttonItem(title, icon, commands) {
  const link = {
    serviceEndpoint: { commandExecutorCommand: { commands } }
  };
  if (title?.title) link.title = { simpleText: title.title };
  if (title?.subtitle) link.subtitle = { simpleText: title.subtitle };
  if (icon?.icon) link.icon = { iconType: icon.icon };
  if (icon?.secondaryIcon)
    link.secondaryIcon = { iconType: icon.secondaryIcon };
  return { compactLinkRenderer: link };
}

/** Popup em duas colunas (igual aos menus nativos de configurações). */
export function showModal(header, content, id, update) {
  const h = typeof header === 'string' ? { title: header } : header;
  const overlayPanelHeaderRenderer = { title: { simpleText: h.title } };
  if (h.subtitle)
    overlayPanelHeaderRenderer.subtitle = { simpleText: h.subtitle };

  const openPopupAction = {
    popupType: 'MODAL',
    popup: {
      overlaySectionRenderer: {
        overlay: {
          overlayTwoPanelRenderer: {
            actionPanel: {
              overlayPanelRenderer: {
                header: { overlayPanelHeaderRenderer },
                content
              }
            },
            backButton: {
              buttonRenderer: {
                accessibilityData: { accessibilityData: { label: 'Voltar' } },
                command: { signalAction: { signal: 'POPUP_BACK' } }
              }
            }
          }
        },
        dismissalCommand: { signalAction: { signal: 'POPUP_BACK' } }
      }
    },
    uniqueId: id
  };

  if (update) {
    openPopupAction.shouldMatchUniqueId = true;
    openPopupAction.updateAction = true;
  }

  resolveCommand({ openPopupAction });
}

/** Categoria na tela de Configurações do YouTube TV. */
export function SettingsCategory(categoryId, items) {
  return {
    settingCategoryCollectionRenderer: {
      items,
      categoryId,
      focused: false,
      trackingParams: 'null'
    }
  };
}

/** Item de Configurações que dispara um comando ao ser aberto. */
export function SettingActionRenderer(
  title,
  itemId,
  serviceEndpoint,
  summary,
  thumbnail
) {
  return {
    settingActionRenderer: {
      title: { runs: [{ text: title }] },
      serviceEndpoint,
      summary: { runs: [{ text: summary }] },
      trackingParams: 'null',
      actionLabel: { runs: [{ text: title }] },
      itemId,
      thumbnail: { thumbnails: [{ url: thumbnail }] }
    }
  };
}

/** Botão do cabeçalho de um canal. */
export function ButtonRenderer(disabled, text, iconType, command) {
  return {
    isDisabled: disabled,
    text: { runs: [{ text }] },
    icon: { iconType },
    command,
    trackingParams: null
  };
}

/** Entrada da sidebar (guia). */
export function GuideEntryRenderer(simpleText, navigationEndpoint, icon) {
  const guideEntryRenderer = {
    navigationEndpoint,
    trackingParams: null,
    formattedTitle: { simpleText }
  };
  if (icon) guideEntryRenderer.icon = { iconType: icon };
  return { guideEntryRenderer };
}
