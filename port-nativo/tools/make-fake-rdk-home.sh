#!/bin/sh
# make-fake-rdk-home.sh - monta um RDK_HOME falso para compilar o port RDK do
# Cobalt fora da SDK da RDK.
#
# O build do TizenTubeCobalt exige RDK_HOME com:
#   $RDK_HOME/sysroots/x86_64-rdksdk-linux/usr/bin/arm-rdkmllib32-linux-gnueabi/arm-rdkmllib32-linux-gnueabi-{gcc,g++,strip,...}
#   $RDK_HOME/sysroots/aarch64-rdk-linux   (o sysroot; o nome fixo diz aarch64 mesmo no rdk-arm)
# Aqui os dois apontam para um compilador cruzado ARM comum e para um sysroot ARM.
#
# Uso: make-fake-rdk-home.sh PASTA_RDK_HOME PREFIXO_DO_COMPILADOR PASTA_SYSROOT
#   ex: make-fake-rdk-home.sh "$HOME/fake-rdk" arm-linux-gnueabi- /usr/arm-linux-gnueabi
# softfp (TV LG, ld-linux.so.3): prefixo arm-linux-gnueabi-
# hardfp (so para testar o pipeline):  prefixo arm-linux-gnueabihf-
set -eu

HOME_DIR="${1:?uso: $0 PASTA_RDK_HOME PREFIXO_COMPILADOR PASTA_SYSROOT}"
PREFIX="${2:?falta o prefixo do compilador, ex: arm-linux-gnueabi-}"
SYSROOT="${3:?falta a pasta do sysroot}"

BIN="$HOME_DIR/sysroots/x86_64-rdksdk-linux/usr/bin/arm-rdkmllib32-linux-gnueabi"
mkdir -p "$BIN"

for tool in gcc g++ strip ar ld nm objdump objcopy readelf ranlib; do
  src="$(command -v "${PREFIX}${tool}" || true)"
  if [ -z "$src" ]; then
    echo "AVISO: ${PREFIX}${tool} nao encontrado (instale o compilador cruzado)" >&2
    continue
  fi
  ln -sf "$src" "$BIN/arm-rdkmllib32-linux-gnueabi-${tool}"
done

ln -sfn "$SYSROOT" "$HOME_DIR/sysroots/aarch64-rdk-linux"

echo "RDK_HOME pronto em: $HOME_DIR"
echo "Use: export RDK_HOME=$HOME_DIR"
ls -l "$BIN" | tail -n +2
