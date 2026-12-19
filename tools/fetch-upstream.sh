#!/bin/sh
# fetch-upstream.sh - baixa o TizenTubeCobalt na versao travada e aplica o overlay.
#
# Este repo NAO copia a arvore do Cobalt (e enorme). Guardamos so o que e nosso:
#   overlay/  arquivos novos (plataforma webOS, configs de build), copiados por cima
#   patches/  patches (git format-patch) para arquivos que ja existem no upstream
#
# Uso: tools/fetch-upstream.sh [pasta_destino]
set -eu

UPSTREAM="https://github.com/reisxd/TizenTubeCobalt.git"
PIN="295b61e59a11716d0e2050a018b0ae7ac2b90c90"

HERE="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${1:-$HERE/../TizenTubeCobalt-src}"

if [ ! -d "$DEST/.git" ]; then
  mkdir -p "$DEST"
  git -C "$DEST" init -q
  git -C "$DEST" remote add origin "$UPSTREAM"
fi

git -C "$DEST" fetch --depth 1 origin "$PIN"
git -C "$DEST" checkout -q --detach FETCH_HEAD

# Overlay: arquivos novos por cima da arvore.
cp -a "$HERE/overlay/." "$DEST/"
rm -f "$DEST/.gitkeep"

# Patches sobre arquivos existentes do upstream, em ordem.
if [ -d "$HERE/patches" ]; then
  for p in "$HERE"/patches/*.patch; do
    [ -e "$p" ] || continue
    echo "aplicando $(basename "$p")"
    git -C "$DEST" apply --index "$p"
  done
fi

echo "Arvore pronta em: $DEST"
echo "Proximo passo: siga cobalt/site/docs/development/setup-linux.md (gclient/depot_tools)."
