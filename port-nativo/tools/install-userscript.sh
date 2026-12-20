#!/bin/sh
# Roda NA TV (SSH). Anexa o TizenTube ao userScript.js do YouTube oficial.
# Uso: sh install-userscript.sh /tmp/tizentube-userScript.js
# Desfazer: sh install-userscript.sh --restore
set -e
APP=/media/cryptofs/apps/usr/palm/applications/youtube.leanback.v4
US="$APP/webOSUserScripts/userScript.js"
BK=/media/developer/yt-backup/userScript.js.orig
mkdir -p /media/developer/yt-backup
[ -f "$BK" ] || cp "$US" "$BK"
if [ "$1" = "--restore" ]; then cp "$BK" "$US"; echo "Restaurado."; exit 0; fi
[ -f "$1" ] || { echo "Arquivo não encontrado: $1"; exit 1; }
cp "$BK" "$US"
printf '\n;/* ---- TizenTube ---- */\n' >> "$US"
cat "$1" >> "$US"
ls -l "$US"
echo "Pronto. Feche e abra o YouTube."
