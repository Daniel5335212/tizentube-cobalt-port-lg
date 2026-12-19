# TizenTube Cobalt para LG webOS (port nativo, em pausa)

> Esta pasta guarda o plano e as ferramentas do port nativo. O app que o repo compila hoje é o YouTube AdFree PT-BR, na raiz. Rode os comandos abaixo de dentro de `port-nativo/`.

Port nativo do [TizenTube Cobalt](https://github.com/reisxd/TizenTubeCobalt) para TVs **LG webOS** com root: YouTube sem anúncios, com SponsorBlock, DeArrow, controle de velocidade e escolha de codec.

> **Status: início do trabalho (M0).** Ainda **não existe build** e **nada foi testado em TV**. Este repo tem o plano, as ferramentas de levantamento e a estrutura. Veja [docs/PLANO.md](docs/PLANO.md).

## Próximo passo (precisa de você)

Rode na sua TV, com o YouTube aberto, e guarde o resultado:

```sh
ssh root@IP_DA_TV 'sh -s' < tools/probe-tv.sh > probe.txt 2>&1
```

O script só lê. Ele mostra se o userland é 32 ou 64 bits, a glibc, as libs de gráficos, Wayland e NDL, a RAM livre e como o YouTube oficial está instalado.

## Estrutura

```
overlay/   arquivos novos que vão por cima da árvore do TizenTubeCobalt
patches/   patches sobre arquivos existentes do upstream
tools/     probe-tv.sh, pull-sysroot.sh, fetch-upstream.sh
docs/      plano e marcos
```

## Baixar a árvore do upstream

```sh
tools/fetch-upstream.sh ../TizenTubeCobalt-src
```

Baixa o TizenTubeCobalt no commit `295b61e59a` e aplica o overlay e os patches deste repo.

## Licença

Código novo deste repo: Apache-2.0 (como o Starboard). O TizenTubeCobalt e o Cobalt têm as próprias licenças. Os mods do TizenTube (`reisxd/TizenTube`) são GPL-3.0; se forem incluídos no pacote final, o binário distribuído segue a GPL-3.0.

Este projeto não é afiliado ao YouTube, à Google nem à LG.
