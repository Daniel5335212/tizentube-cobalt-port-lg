#!/bin/sh
# Roda NA TV (SSH). Anexa o TizenTube ao userScript.js do YouTube oficial.
#   Instalar:  sh install-userscript.sh
#   Desfazer:  sh install-userscript.sh --restore
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
APP=/media/cryptofs/apps/usr/palm/applications/youtube.leanback.v4
US="$APP/webOSUserScripts/userScript.js"
BK=/media/developer/yt-backup/userScript.js.orig
[ -f "$US" ] || { echo "YouTube oficial não encontrado em $APP"; exit 1; }
mkdir -p /media/developer/yt-backup
[ -f "$BK" ] || cp "$US" "$BK"
if [ "$1" = "--restore" ]; then cp "$BK" "$US"; echo "Restaurado."; exit 0; fi
cp "$BK" "$US"
printf '\n;/* ---- TizenTube ---- */\n' >> "$US"
cat "$HERE/tizentube-userScript.js" >> "$US"
ls -l "$US"
echo "Pronto. Feche e abra o YouTube."
