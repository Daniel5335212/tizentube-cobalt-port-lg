# YouTube AdFree PT-BR (LG webOS)

YouTube sem anúncios para TVs **LG webOS**, em português do Brasil, com **seleção de codec de vídeo** e controle das **animações da interface**.

É um fork do [`webosbrew/youtube-webos`](https://github.com/webosbrew/youtube-webos) (YouTube AdFree), baseado no commit `f1b3b72` (v0.5.3). Licença **GPL-3.0**, como o projeto original.

> **Status:** as mudanças foram testadas só em um Chromium de desenvolvimento (filtro de codec e parâmetro de animação).
> **Ainda não foi testado em uma TV LG.** Ao testar, abra uma issue com o modelo, a versão do webOS e o que funcionou ou não.

## O que tem de diferente do original

| Recurso                   | Detalhe                                                                                                               |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Interface em PT-BR        | Tela de configurações, notificações e categorias do SponsorBlock. O idioma segue a TV, ou você escolhe em **Idioma**. |
| **Codec de vídeo**        | `Automático`, `H.264 / AVC` ou `VP9 (sem AV1)`. Veja abaixo.                                                          |
| **Animações completas**   | Liga ou desliga o modo de animação completa da interface do YouTube TV (padrão: ligado).                              |
| **Carregamento M3**       | Troca o círculo de carregamento do YouTube por uma forma que gira e se transforma (Material 3 Expressive).            |
| **Configurações nativas** | Entrada **Configurações do TizenTube** dentro de _Configurações_ do próprio YouTube TV, com todas as opções.          |
| **Canais na sidebar**     | Botão **Adicionar o canal na sidebar** na página de cada canal; a lista é gerenciada nas configurações nativas.       |

Todo o resto (bloqueio de anúncios, SponsorBlock, miniaturas melhores, remover Shorts, modo somente áudio) continua igual ao original.

### Como o codec funciona

O YouTube escolhe o formato de acordo com os codecs que o navegador diz suportar. O app intercepta `MediaSource.isTypeSupported`, `canPlayType` e `mediaCapabilities.decodingInfo` e esconde os que você não quer:

| Opção         | O que esconde | Resultado                                      |
| ------------- | ------------- | ---------------------------------------------- |
| Automático    | nada          | comportamento original                         |
| H.264 / AVC   | VP9 e AV1     | usa AVC (normalmente até 1080p)                |
| VP9 (sem AV1) | AV1           | usa VP9 quando o vídeo tem; senão cai para AVC |

Notas:

- **H.264 e AVC são o mesmo codec**, por isso é uma opção só.
- Não há opção "forçar AV1": muitos vídeos não têm AV1 e o player falharia. Em `Automático` a TV já usa AV1 se ela decodificar.
- Mudar o codec **recarrega o app**, porque o YouTube só consulta os codecs no início.
- Codec com mais de 1080p (4K) costuma exigir VP9 ou AV1.

### Configurações dentro do YouTube

Abra **Configurações** do YouTube TV: a primeira categoria é **Configurações do TizenTube**. Lá ficam todas as opções (anúncios, SponsorBlock, codec, animações, idioma...) e **Canais na sidebar**. O painel antigo do botão verde continua funcionando.

Para fixar um canal na sidebar, abra a página do canal e use **Adicionar o canal na sidebar**. A sidebar é relida quando o app abre; se o canal não aparecer na hora, saia e entre de novo.

Esse recurso intercepta as respostas internas do YouTube TV (técnica do TizenTube). Se o YouTube mudar a estrutura interna, a entrada pode sumir das configurações; o resto do app segue funcionando e o painel do botão verde serve de reserva.

### Animações

O app abre o YouTube TV com `env_forceFullAnimation=1`, que força a interface animada completa mesmo em TVs que o YouTube considera fracas. Com a opção ligada, o app também faz o mesmo ajuste do TizenTube no `tectonicConfig` do YouTube: tira o modo de memória limitada e liga as animações de tela, as animações de lista e a rolagem linear suave. Isso pode usar mais memória; se a TV travar, desligue a opção. Além disso, o app ativa as flags internas de animação e transição do YouTube TV que vêm desligadas em TVs "fracas" (o console registra quais em `window.__afAnimFlags`). Em **Animações completas** você pode desligar tudo se a interface estiver pesada. O app recarrega ao mudar.

## Baixar o IPK

O GitHub Actions compila a cada push para `main`. Para pegar o `.ipk` pronto:

1. Aba **Actions** do repo, abra a execução mais recente de **Build & Test**.
2. Em **Artifacts**, baixe `youtube_adfree_ipk` (um `.zip` com o `.ipk` dentro).

Releases (com o `.ipk` anexado) saem ao criar uma tag, por exemplo `git tag v0.6 && git push origin v0.6`.

## Instalação

Pré-requisito: TV LG com **root** e [Homebrew Channel](https://github.com/webosbrew/webos-homebrew-channel).

1. Este app usa o mesmo ID do YouTube da TV (`youtube.leanback.v4`), igual ao YouTube AdFree original: ao instalar, ele **substitui o YouTube oficial** e aparece como **YouTube AdFree PT-BR**. Para voltar ao oficial, é só desinstalar este app. Se você instalou versões anteriores com o ID `io.github.daniel5335212.ytadfreeptbr`, desinstale-as antes.
2. Baixe o `.ipk` mais recente em **Releases**.
3. Instale por um destes caminhos:
   - [Device Manager](https://github.com/webosbrew/dev-manager-desktop): adicione a TV e arraste o `.ipk`.
   - Linha de comando: `ares-install youtube.leanback.v4_*_all.ipk` (com o `ares-cli` configurado para a TV).
4. Abra **YouTube AdFree PT-BR** na lista de apps.

Para abrir as configurações dentro do app, aperte o botão **VERDE** do controle. O botão **AZUL** liga e desliga o modo somente áudio.

## Compilar

Requer Node.js e [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm run build      # gera ./dist
pnpm run package    # gera youtube.leanback.v4_<versão>_all.ipk
pnpm run deploy     # instala na TV configurada no ares-cli
```

O GitHub Actions compila em todo push para `main`. Para publicar uma release, crie uma tag, por exemplo `git tag v0.6 && git push origin v0.6`.

## Diagnóstico da TV

`tools/probe-tv.sh` coleta (somente leitura) a versão do webOS, o SoC e informações dos apps YouTube instalados:

```sh
ssh root@IP_DA_TV 'sh -s' < tools/probe-tv.sh > probe.txt 2>&1
```

## Créditos

- [webosbrew/youtube-webos](https://github.com/webosbrew/youtube-webos) e colaboradores, pela base.
- [reisxd/TizenTube](https://github.com/reisxd/TizenTube) (GPL-3.0), de onde vem a técnica das configurações nativas e da sidebar (`src/native/`).
- [SponsorBlock](https://sponsor.ajay.app), pelos dados de segmentos.

Este projeto não é afiliado ao YouTube, à Google nem à LG.

## Port nativo do TizenTube Cobalt

O trabalho de port nativo do [TizenTube Cobalt](https://github.com/reisxd/TizenTubeCobalt) para webOS está em pausa e documentado em [`port-nativo/`](port-nativo/README.md). Ele não é compilado pelo Actions: o build do Chromium/Cobalt precisa de uma máquina grande.

## Créditos do ícone

O ícone do app "TizenTube LG" é o ícone do projeto [TizenTube](https://github.com/reisxd/TizenTube) (GPL-3.0, Reis Can), com o texto "webOS TV" acrescentado. Este projeto não é afiliado ao TizenTube, à LG nem ao Google.
