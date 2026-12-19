# Plano do port nativo: TizenTube Cobalt para LG webOS

Alvo: TVs LG **webOS 6 a 8** com root. Base: [`reisxd/TizenTubeCobalt`](https://github.com/reisxd/TizenTubeCobalt), commit `295b61e59a` (Cobalt 27, baseado em Chromium).

## O que já se sabe

1. **Não existe plataforma webOS na árvore.** A única plataforma Linux é a `linux-x64x11` (desktop). A plataforma `rdk-arm` (set-top box ARM com Wayland) vem como submódulo e é o modelo mais próximo.
2. **Não dá para reaproveitar o loader da LG.** O Cobalt 27 exige Starboard API **>= 18** (`SB_MINIMUM_API_VERSION` em `starboard/configuration.h`). Os YouTube nativos das TVs dessas gerações são de versões bem mais antigas do Cobalt. Isso precisa ser confirmado com `tools/probe-tv.sh`. Se for isso mesmo, o port tem que trazer a **sua própria camada Starboard** e rodar como app nativo.
3. **Há toolchain pronto.** O [`webosbrew/native-toolchain`](https://github.com/webosbrew/native-toolchain) tem um cross-compilador para webOS (buildroot, GCC 12). O sysroot de build deve usar as **libs da própria TV** (`tools/pull-sysroot.sh`), com os headers do toolchain.
4. **Vídeo por hardware existe, mas é API não oficial.** Projetos como Moonlight, Kodi e chiaki-lg usam o NDL (`ndl-webos4` e `ndl-webos5`), e o vídeo sai num plano de hardware **abaixo** da superfície do app. Isso casa com o modelo "punch-out" do Starboard.
5. **Wayland da LG é instável entre versões.** Os opcodes das extensões da webOS mudam de uma versão para outra sem mudar a versão da interface, então os stubs gerados numa TV chamam o opcode errado em outra. A solução da comunidade é resolver os opcodes em tempo de execução (`webosbrew/wayland-protocols`).
6. **libstdc++ da TV pode ser antiga.** Há relatos de apps nativos falhando por falta de `GLIBCXX_3.4.21`. O Cobalt usa a libc++ do próprio Chromium, então o plano é linkar estaticamente e não depender da libstdc++ da TV.

## Marcos

Cada marco só fecha quando roda **na TV**. Nada aqui foi compilado ainda.

| # | Marco | Pronto quando |
| --- | --- | --- |
| M0 | Levantamento | `probe.txt` da TV analisado: 32/64 bits, glibc, GPU, NDL, Wayland, RAM livre. Toolchain e sysroot escolhidos. |
| M1 | Build cruzado | `gn gen` e `ninja` geram o binário `cobalt` para `webos-arm` linkando no sysroot da TV. |
| M2 | Janela e GL | Plataforma `webos-arm` com Wayland e EGL/GLES: aparece a splash do Cobalt na TV. |
| M3 | Entrada e áudio | Teclas do controle, cursor (Magic Remote) e áudio (ALSA ou Pulse). Dá para navegar no YouTube TV, com vídeo desligado. |
| M4 | Vídeo | Primeiro por software (ffmpeg do Starboard) só para validar; depois NDL por hardware com punch-out. H.264 primeiro, depois VP9. |
| M5 | TizenTube | `h5vcc_tizentube` ganha o ramo webOS: versão, arquitetura, marca e modelo, taxa de quadros, user agent. |
| M6 | Pacote | `.ipk` nativo, `appinfo.json`, comando do `jailer`, DIAL, manifesto para o Homebrew Channel e CI. |

## Riscos principais

- **Memória.** O Cobalt 27 é baseado em Chromium. TVs mais simples têm pouca RAM, e o `probe.txt` mostra o que sobra com o YouTube aberto.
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
