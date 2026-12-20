# Changelog

O histórico do projeto original (até a v0.5.3) está em [CHANGELOG.upstream.md](CHANGELOG.upstream.md).

## 0.8.0

- **ID do app agora é `youtube.leanback.v4`**, o mesmo do YouTube AdFree original: o app substitui o YouTube oficial da TV. Desinstale versões antigas com o ID `io.github.daniel5335212.ytadfreeptbr`.
- Novo indicador de carregamento no estilo Material 3 Expressive (forma que gira e se transforma), desenhado aqui sem ativos do Google. Opção **Indicador de carregamento Material 3 Expressive**.

## 0.7.0

- Nova entrada **Configurações do TizenTube** dentro de Configurações do YouTube TV, com todas as opções do app.
- Novo botão **Adicionar o canal na sidebar** nas páginas de canal e lista **Canais na sidebar** nas configurações.
- Animações completas agora também ligam as flags internas de animação e transição do YouTube TV.
- Animações completas agora aplicam o ajuste de `tectonicConfig` do TizenTube (animações de tela e lista, rolagem linear, sem modo de memória limitada).
- Técnica baseada no TizenTube (GPL-3.0), em `src/native/`.

## 0.6.0

Primeira versão do fork, baseada em `webosbrew/youtube-webos` v0.5.3.

- Interface, notificações e categorias do SponsorBlock em português do Brasil, com opção de idioma (automático, PT-BR ou inglês).
- Nova opção **Codec de vídeo**: Automático, H.264 / AVC ou VP9 (sem AV1).
- Nova opção **Animações completas** (liga ou desliga `env_forceFullAnimation`).
- Novo seletor na tela de configurações para opções com mais de dois valores.
- App renomeado para "YouTube AdFree PT-BR".

## 0.9.2

- Experimento: `userAgent` do appinfo passa de `_TV_O18` (TV de 2018) para `_TV_O22` (webOS 22), para o YouTube servir a interface de TV recente. Se der problema, volte para `_TV_O18`.

## 0.9.1

- Teclado de busca arredondado e opção para esconder o texto "Selecionado" (detecção por padrão; ainda não validado na TV).

## 0.9.0

- Relógio na tela e cores de fundo (portados do TizenTube), no painel verde e nas Configurações do TizenTube.
- "Animação de abertura" e "Carregamento M3" agora também no painel verde.
- `docs/TIZENTUBE-RECURSOS.md`: lista honesta do que já foi portado.
