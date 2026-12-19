#!/bin/sh
# pull-sysroot.sh - copia as bibliotecas da PROPRIA TV para montar o sysroot de build.
#
# O Cobalt precisa linkar contra as libs reais da TV (EGL, Wayland, NDL, libc).
# Os headers NAO vem da TV: use os do toolchain nativo do webOS
# (https://github.com/webosbrew/native-toolchain) por cima deste sysroot.
#
# Uso: tools/pull-sysroot.sh IP_DA_TV [pasta_destino]
set -eu

TV="${1:?uso: $0 IP_DA_TV [pasta_destino]}"
OUT="${2:-sysroot-tv}"

mkdir -p "$OUT"
echo "Copiando /lib e /usr/lib de root@$TV para $OUT ..."

# tar via SSH preserva symlinks; links absolutos sao reescritos depois.
ssh "root@$TV" 'tar -C / -cf - lib usr/lib' | tar -C "$OUT" -xf -

# Reescreve symlinks absolutos para relativos dentro do sysroot.
find "$OUT" -type l | while read -r link; do
  target=$(readlink "$link")
  case "$target" in
    /*)
      rel=$(realpath -m --relative-to="$(dirname "$link")" "$OUT$target")
      ln -sf "$rel" "$link"
      ;;
  esac
done

echo "Pronto: $OUT ($(du -sh "$OUT" | cut -f1))"
