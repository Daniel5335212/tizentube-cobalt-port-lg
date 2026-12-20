# Plano do port nativo: TizenTube Cobalt para LG webOS

Alvo: TVs LG **webOS 6 a 8** com root. Base: [`reisxd/TizenTubeCobalt`](https://github.com/reisxd/TizenTubeCobalt), commit `295b61e59a` (Cobalt 27, baseado em Chromium).

## O que já se sabe

1. **Não existe plataforma webOS na árvore.** A única plataforma Linux é a `linux-x64x11` (desktop). A plataforma `rdk-arm` (set-top box ARM com Wayland) vem como submódulo e é o modelo mais próximo.
2. **Não dá para reaproveitar o loader da LG.** O Cobalt 27 exige Starboard API **>= 18** (`SB_MINIMUM_API_VERSION` em `starboard/configuration.h`). Os YouTube nativos das TVs dessas gerações são de versões bem mais antigas do Cobalt. Isso precisa ser confirmado com `tools/probe-tv.sh`. Se for isso mesmo, o port tem que trazer a **sua própria camada Starboard** e rodar como app nativo.
3. **Há toolchain pronto.** O [`webosbrew/native-toolchain`](https://github.com/webosbrew/native-toolchain) tem um cross-compilador para webOS (buildroot, GCC 12). O sysroot de build deve usar as **libs da própria TV** (`tools/pull-sysroot.sh`), com os headers do toolchain.
4. **Vídeo por hardware existe, mas é API não oficial.** Projetos como Moonlight, Kodi e chiaki-lg usam o NDL (`ndl-webos4` e `ndl-webos5`), e o vídeo sai num plano de hardware **abaixo** da superfície do app. Isso casa com o modelo "punch-out" do Starboard.
5. **Wayland da LG é instável entre versões.** Os opcodes das extensões da webOS mudam de uma versão para outra sem mudar a versão da interface, então os stubs gerados numa TV chamam o opcode errado em outra. A solução da comunidade é resolver os opcodes em tempo de execução (`webosbrew/wayland-protocols`).
6. **libstdc++ da TV pode ser antiga.** Há relatos de apps nativos falhando por falta de `GLIBCXX_3.4.21`. O Cobalt usa a libc++ do próprio Chromium, então o plano é linkar estaticamente e não depender da libstdc++ da TV.

## Dados da TV de teste (probe de 19/12/2026)

| Item            | Valor                                                                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Modelo          | LG 55UQ7950PSB, webOS 7.6.0 (webOS 22)                                                                                               |
| SoC             | MediaTek MT5889, 4 núcleos                                                                                                           |
| RAM             | 1,5 GB (MemTotal 1,34 GB); só ~120 MB disponíveis com a TV ociosa, mais 921 MB de swap                                               |
| Kernel          | aarch64, mas o **userland é 32-bit ARM** (`lib32-starfish`)                                                                          |
| libc            | glibc 2.31, loader `/lib/ld-linux.so.3` (indica ABI **softfp**; conferir no M1)                                                      |
| Gráficos        | `libEGL`/`libGLESv2` (wrappers pequenos), Wayland com extensões `webos` e `starfish`, socket `/tmp/xdg/wayland-0` (grupo `composit`) |
| Vídeo           | `libNDL_directmedia`, `libNDL_media`, `libplayerAPIs`, GStreamer 1.18, FFmpeg 4.2 (libavcodec 58)                                    |
| Áudio e entrada | placa ALSA `mlpscardaudio`, libs PulseAudio, `/dev/input/event*`                                                                     |
| Armazenamento   | rootfs cheio (100%); ~490 MB livres na partição de apps                                                                              |

Confirmado na segunda rodada do probe:

- `libstdc++.so.6.0.28` (até `GLIBCXX_3.4.28`) e glibc 2.31: dá para linkar contra a libstdc++ da TV, ou usar a libc++ do Chromium.
- NDL completo: `libNDL_directmedia`, `libNDL_media`, `libplayerAPIs` e as `_impl`.
- O app Chromium do sarahahzub declara `requiredMemory: 700` (MB) no `appinfo.json`. É o mecanismo para o webOS liberar memória ao app na hora de abrir, e nosso `.ipk` nativo deve declarar também.
- Esse app ocupa ~312 MB na TV, dos quais ~100 MB são um arquivo `core.*` de um crash antigo. Há ~510 MB livres para apps.
- Nenhum arquivo do Cobalt foi encontrado. O YouTube instalado em `/media/developer` é o AdFree (app `web`, v0.5.3), que substitui o oficial. O oficial parece estar em `/mnt/lg/appstore/squashfs/apps/youtube.leanback.v4`, ainda não inspecionado.
- A TV tinha acabado de reiniciar (3 min ligada) e o YouTube não estava tocando, então a medição de memória ainda não vale.

Consequência: o alvo do build é **ARM 32-bit (armv7), glibc 2.31**, não arm64.

O probe ainda deixou lacunas, corrigidas em `tools/probe-tv.sh` (rodar de novo): onde está o Cobalt do YouTube (o app oficial é um `stub` em `/mnt/otncabi`), a `libstdc++` da TV e a memória com um vídeo tocando.

## Prior art: Chromium nativo no webOS

[`sarahahzub/WebOS-Chromium`](https://github.com/sarahahzub/WebOS-Chromium) é um Chromium nativo (151 na página que li) que roda como app normal do webOS. O que ele já provou, segundo o README:

- Janela via Ozone/Wayland com as extensões de shell do webOS, GPU pelo EGL/GLES2 direto, sem ANGLE.
- Vídeo por hardware via NDL DirectMedia, até 1080p60. Sem Widevine.
- ARMv7 softfp, sysroot da própria TV, `bin/run` em C que segura a conexão de mídia (o webOS só libera mídia ao executável principal do app).
- Cerca de 138 MB em uso ocioso, com ajustes de memória (`optimize_for_size`, modo lite).
- Sem sandbox do Chromium (`--no-sandbox`).

Limites para nós: o projeto diz que o código e os patches ainda **não foram publicados** e que a licença própria ainda **não foi definida**. Não podemos copiar nada dele enquanto isso. O caminho é usar como referência de que é possível, entender a arquitetura pelo README e, se fizer sentido, falar com o autor. Ele parte do `webOS-ports/chromium151`, a base de Chromium da própria LG para o webOS.

Outra referência útil para o lançamento e o registro do app nativo: [`Va7dimar/lg-tv-native-os`](https://github.com/Va7dimar/lg-tv-native-os), com achados de SAM e luna-service2 em um cliente Wayland nativo numa TV com root.

Diferença importante: o Chromium deles usa a pilha de mídia do próprio Chromium. O Cobalt usa o **SbPlayer do Starboard**, então o caminho de vídeo (M4) precisa ser reescrito sobre o NDL, não copiado.

## Marcos

Cada marco só fecha quando roda **na TV**. Nada aqui foi compilado ainda.

| #   | Marco           | Pronto quando                                                                                                                   |
| --- | --------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| M0  | Levantamento    | `probe.txt` da TV analisado: 32/64 bits, glibc, GPU, NDL, Wayland, RAM livre. Toolchain e sysroot escolhidos.                   |
| M1  | Build cruzado   | `gn gen` e `ninja` geram o binário `cobalt` para `webos-arm` linkando no sysroot da TV.                                         |
| M2  | Janela e GL     | Plataforma `webos-arm` com Wayland e EGL/GLES: aparece a splash do Cobalt na TV.                                                |
| M3  | Entrada e áudio | Teclas do controle, cursor (Magic Remote) e áudio (ALSA ou Pulse). Dá para navegar no YouTube TV, com vídeo desligado.          |
| M4  | Vídeo           | Primeiro por software (ffmpeg do Starboard) só para validar; depois NDL por hardware com punch-out. H.264 primeiro, depois VP9. |
| M5  | TizenTube       | `h5vcc_tizentube` ganha o ramo webOS: versão, arquitetura, marca e modelo, taxa de quadros, user agent.                         |
| M6  | Pacote          | `.ipk` nativo, `appinfo.json`, comando do `jailer`, DIAL, manifesto para o Homebrew Channel e CI.                               |

## Riscos principais

- **Memória.** Nesta TV só ~120 MB estavam disponíveis ociosa. Um Chromium nativo consegue ficar em torno de 138 MB ocioso em outra TV, com muito ajuste, então é possível mas apertado. Falta medir o Cobalt com vídeo tocando.
- **Vídeo por hardware** depende de APIs reverse-engineered que variam por SoC e por versão do webOS. Pode funcionar em um modelo e não em outro.
- **DRM (Widevine).** Fora do escopo inicial. Vídeos comuns do YouTube não precisam, mas parte do conteúdo precisa.
- **Build.** O Chromium não compila em máquina pequena: precisa de dezenas de GB de disco, bastante RAM e horas. O runner gratuito do GitHub Actions não serve. Será preciso uma máquina grande, local ou alugada.
- **Sandbox do Developer Mode.** Em alguns modelos o sandbox bloqueia dispositivos que o caminho de vídeo precisa. Com root e Homebrew Channel isso costuma não valer, mas precisa ser verificado.

## Como o repo funciona

O Cobalt é enorme, então o repo guarda só o que é nosso:

```
overlay/   arquivos novos (plataforma webOS, configs) copiados por cima da árvore
patches/   patches sobre arquivos que já existem no upstream
tools/     probe-tv.sh, pull-sysroot.sh, fetch-upstream.sh
docs/      este plano
```

`tools/fetch-upstream.sh` baixa o TizenTubeCobalt no commit travado e aplica o overlay e os patches.

## Revisão: partir do port RDK (achado no código do TizenTubeCobalt)

O Cobalt 27 do TizenTubeCobalt já traz um port real de Starboard para ARM com Wayland + GStreamer em
`starboard/contrib/rdk/src/third_party/starboard/rdk` (plataforma `rdk-arm`, Comcast, Apache-2.0).
Em vez de escrever uma plataforma do zero, a `webos-arm` parte dele. Há uma config pronta no tree
(`cobalt/build/configs/evergreen-arm-hardfp-rdk`) que serve de modelo.

### O que o port RDK usa e o que acontece na webOS

| Dependência do RDK                                    | Para quê                  | Na webOS (TV 55UQ7950PSB)                                           | Ação                                                         |
| ----------------------------------------------------- | ------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------ |
| Essos (`essos-app.h`)                                 | janela, EGL, teclado/ctrl | não existe; há socket Wayland `/tmp/xdg/wayland-0` + extensão webOS | **trocar** por cliente Wayland + shell webOS                 |
| GStreamer 1.18 (`gst/*`)                              | decodificar vídeo e áudio | existe, mas não se sabe se há decodificador de hardware             | **testar** pipelines; senão usar NDL (`libNDL_directmedia`)  |
| Thunder/WPEFramework (`core/JSON.h`, `JSONRPCLink.h`) | serviços RDK              | não existe                                                          | **remover/stubar** (`rdkservices.cc`, `platform_service.cc`) |
| OpenCDM, securityagent                                | DRM (Widevine via RDK)    | não existe                                                          | **remover** (YouTube sem DRM funciona; premium/filmes não)   |
| `rfcapi.h`                                            | flags remotas RDK         | não existe                                                          | **stubar**                                                   |

### Marcos revisados

1. **B0 - Pipeline de build.** Máquina de build alugada, checkout do Cobalt na versão fixada, toolchain
   ARM 32-bit (softfp) com sysroot puxado da TV (`tools/pull-sysroot.sh`). Meta: compilar `rdk-arm` sem
   alterações até linkar. Ainda não prova nada na TV.
2. **B1 - `webos-arm` compilando.** Cópia de `rdk/shared` sem Thunder/OpenCDM/rfc; janela e entrada
   ainda em stub. Meta: binário linka.
3. **B2 - Janela e entrada.** Cliente Wayland com a extensão webOS (`webos`/`starfish`), EGL/GLES,
   controle remoto. Meta: tela do YouTube aparece, navega, sem vídeo.
4. **B3 - Vídeo e áudio.** Primeiro GStreamer; se não houver decodificador de hardware utilizável,
   NDL via `SbPlayer`. É o marco mais arriscado. Meta: um vídeo toca.
5. **B4 - Empacotar.** IPK com `appinfo.json`, ID próprio, instalação por SSH.
6. **B5 - Mods do TizenTube.** Já vêm no TizenTubeCobalt; validar configurações, SponsorBlock, sidebar.

### Requisitos que dependem de você

- Uma VM de build (Linux, 32+ núcleos, 150+ GB de disco) por algumas horas por ciclo.
- A TV ligada e acessível por SSH para puxar o sysroot e instalar os testes.

## Achados do B0 (lidos no código, ainda sem compilar)

Lendo `rdk/shared/BUILD.gn`, `config_variables.gni` e `rdk_toolchain.gni` do TizenTubeCobalt:

1. **`RDK_HOME` é obrigatório.** O build faz `assert` se a variável não existir. Ela precisa ter:
   - compilador em `$RDK_HOME/sysroots/x86_64-rdksdk-linux/usr/bin/arm-rdkmllib32-linux-gnueabi/arm-rdkmllib32-linux-gnueabi-{gcc,g++,strip}`;
   - sysroot em `$RDK_HOME/sysroots/aarch64-rdk-linux` (o nome fixo diz aarch64 mesmo no `rdk-arm`).
     **Solução sem mexer no código:** montar um `RDK_HOME` falso, com links para o compilador cruzado `arm-linux-gnueabi-*` (a TV usa `ld-linux.so.3`, isto é, softfp) e o sysroot puxado da TV (`tools/pull-sysroot.sh`). Usar `rdk_arm_call_convention = "softfp"`.
2. **As chaves `rdk_enable_*` não bastam.** `securityagent`, `ocdm`, `wpecryptography` e `rdkservices` têm chave
   para desligar, mas `:wpeframework` (`WPEFrameworkCore`) é ligado sempre, e estes arquivos incluem
   cabeçalhos do Thunder: `rdkservices.cc`, `libcobalt.cc`, `linux_key_mapping.cc`, `accessibility_data.cc`,
   `system/system_properties_override.cc`, `system/system_sign_with_certification_secret_key.cc`.
   **B1 precisa de um patch** que isole esses usos (stub) e tire `:wpeframework` da lista de `configs`.
3. **Essos é ligado diretamente:** `libs = [ "essos", ... ]`, `application_rdk.h`, `system/system_egl.cc`,
   `ess_input.cc`, `graphics.cc` e a pasta `window/`. É a parte a reescrever em Wayland (B2).
4. **GStreamer, glib:** o BUILD usa `pkg-config` com o sysroot (`-s <sysroot> -a arm`). O sysroot da TV
   precisa trazer os `.pc` e os cabeçalhos de desenvolvimento, que o firmware **não** inclui. Será preciso
   obtê-los de um Linux ARM compatível (glibc 2.31, GStreamer 1.18) e, para o link final, usar as `.so` reais da TV.
5. **Compilador:** a toolchain RDK usa `is_clang = false` (GCC).

Próximo passo concreto: script que monta o `RDK_HOME` falso + patch do B1 + workflow que roda `gn gen` e
compila só a biblioteca da plataforma (falha rápido, antes do build completo).

## Resultado do B0 (Actions, 20/12/2026)

Rodando `.github/workflows/cobalt-b0.yml` num runner gratuito (código do TizenTubeCobalt `295b61e`):

- **Download:** `gclient sync` com hooks leva cerca de 5 min. O disco sobra (145 GB, 114 GB livres após limpeza).
- **`gn gen`: passa.** "Made 29809 targets from 4138 files", usando `cobalt/build/gn.py` com o `args.gn` do overlay.
  Foi preciso, via overlay (sem alterar o código do Cobalt):
  1. configuração modular ARM `softfp` (só existia `hardfp`);
  2. sysroots Debian do Chromium (`install-sysroot.py --arch=arm|amd64`);
  3. `BUILD.gn` do módulo `h5vcc_tizen_tube`, que dependia sempre do Starboard do Android;
  4. `.pc` do WPEFramework como stubs (com `Cflags`, senão o GN reclama);
  5. um sysroot armhf montado de `.deb` do Ubuntu (glib, GStreamer, EGL, GLES, Wayland).
- **Compilação das fontes da plataforma (`starboard_platform_sources`):** 41 s, **3 arquivos com erro**:
  | Arquivo | Erro | Causa | Marco |
  | ------------------------------------------ | ---------------------------- | ------------------ | ----- |
  | `rdk/shared/application_rdk.h` (9 inclusões) | `essos-app.h` não encontrado | janela/entrada Essos | B2 |
  | `rdk/shared/system/system_properties_override.cc` | `core/JSON.h` não encontrado | Thunder | B1 |
  | `rdk/shared/linux_key_mapping.cc` | `core/JSON.h` não encontrado | Thunder | B1 |
  São erros fatais de `#include`; ao corrigi-los, podem aparecer outros nos mesmos arquivos.

**Limites desta validação:** foi com ABI **hardfp** (armhf) só para validar o pipeline; a TV é softfp.
Usou `--no-check` (sem a checagem de cabeçalhos do GN) e compilou **só a biblioteca da plataforma**, não o
Cobalt inteiro, nada foi linkado e nada rodou na TV. O tempo de compilar o resto (Chromium/V8) não foi medido.
