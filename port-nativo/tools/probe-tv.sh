#!/bin/sh
# probe-tv.sh - levantamento da TV LG (webOS, com root) para o port nativo.
# SOMENTE LEITURA: nao altera nada na TV. Compativel com busybox (sem bashismos).
#
# Uso, com o YouTube aberto na TV:
#   ssh root@IP_DA_TV 'sh -s' < tools/probe-tv.sh > probe.txt 2>&1

sec() { echo; echo "=== $* ==="; }
have() { command -v "$1" >/dev/null 2>&1; }

# Le byte da classe ELF (32/64 bits) e da maquina de um arquivo, sem readelf.
elf_info() {
  f="$1"; [ -r "$f" ] || return
  cls=$(dd if="$f" bs=1 skip=4 count=1 2>/dev/null | od -An -tu1 | tr -d ' ')
  mach=$(dd if="$f" bs=1 skip=18 count=1 2>/dev/null | od -An -tx1 | tr -d ' ')
  case "$cls" in 1) cls=32bit;; 2) cls=64bit;; esac
  case "$mach" in 28) mach=ARM;; b7) mach=AARCH64;; esac
  echo "$f -> $cls $mach"
}

sec "webOS / kernel"
uname -a
cat /etc/os-release 2>/dev/null
cat /var/run/nyx/os_info.json 2>/dev/null
cat /var/run/nyx/device_info.json 2>/dev/null

sec "CPU / memoria / disco"
grep -E 'model name|Hardware|CPU (implementer|architecture|part)|Features' /proc/cpuinfo 2>/dev/null | sort -u | head -12
echo "nproc: $(nproc 2>/dev/null)"
grep -E 'MemTotal|MemAvailable|SwapTotal' /proc/meminfo
df -h / /tmp /media/developer 2>/dev/null

sec "Memoria em detalhe (rode com o YouTube TOCANDO um video)"
free -m 2>/dev/null
cat /proc/swaps 2>/dev/null
cat /proc/pressure/memory 2>/dev/null
echo "-- maiores consumidores"
top -b -n 1 2>/dev/null | head -30
echo "-- /media/developer"
readlink -f /media/developer 2>/dev/null
df -h /media/developer /media/developer/apps 2>/dev/null

echo "-- RSS por processo (top 20, em kB)"
for p in /proc/[0-9]*; do
  n=$(awk '/^Name/{print $2}' "$p/status" 2>/dev/null)
  r=$(awk '/^VmRSS/{print $2}' "$p/status" 2>/dev/null)
  [ -n "$r" ] && echo "$r $n"
done | sort -rn | head -20
echo "-- /proc/meminfo completo"
cat /proc/meminfo
echo "-- requiredMemory declarado por apps do sistema (MB, contagem)"
grep -h '"requiredMemory"' /usr/palm/applications/*/appinfo.json /mnt/otncabi/usr/palm/applications/*/appinfo.json 2>/dev/null | tr -d ' ,' | sort | uniq -c | sort -rn | head -10

sec "Userland: 32 ou 64 bits, ABI"
elf_info /bin/sh
elf_info /bin/busybox
elf_info /lib/libc.so.6
ls -la /lib/ld-* /lib/libc-* /lib/libc.so* /lib/libgcc_s.so* /lib/libstdc++* /usr/lib/libstdc++* 2>/dev/null
echo "-- versoes GLIBCXX (limite de libstdc++ da TV)"
for l in /lib/libstdc++.so.6 /usr/lib/libstdc++.so.6; do
  [ -r "$l" ] && { echo "$l"; strings "$l" 2>/dev/null | grep '^GLIBCXX_' | sort -V | tail -3; }
done
echo "-- versoes GLIBC"
strings /lib/libc.so.6 2>/dev/null | grep -E '^GLIBC_[0-9]' | sort -V | tail -3

sec "Graficos: EGL / GLES / Wayland / DRM"
ls -la /usr/lib/libEGL* /usr/lib/libGLES* /usr/lib/libwayland* /usr/lib/libgbm* \
       /usr/lib/libdrm* /usr/lib/libxkbcommon* 2>/dev/null
echo "XDG_RUNTIME_DIR=$XDG_RUNTIME_DIR"
ls -la /tmp/xdg /run/user 2>/dev/null
ls /tmp/xdg/wayland-* /run/wayland-* 2>/dev/null

sec "Midia: NDL / Starfish / GStreamer / ffmpeg"
ls -la /usr/lib/libNDL* /usr/lib/libplayerAPIs* /usr/lib/libSMP* /usr/lib/libmedia* \
       /usr/lib/libgst* /usr/lib/libav* /usr/lib/libsw* 2>/dev/null
ls /usr/lib/gstreamer-1.0 2>/dev/null | head -40

sec "GPU: qual driver esta por tras do libEGL"
ls -la /usr/lib | grep -i -E 'mali|powervr|pvr|gpu|vendor|egl|gles' | head -30
strings /usr/lib/libEGL.so.1.4 2>/dev/null | grep -i -E '\.so|mali|pvr' | head -10
find /usr/lib /lib /usr/lib/mali* /vendor -maxdepth 2 \( -iname '*mali*' -o -iname '*pvr*' -o -iname '*gbm*' \) 2>/dev/null | head -20
ls -la /dev/mali* /dev/dri /dev/pvr* /dev/dma_heap /dev/ion 2>/dev/null

sec "Audio / entrada"
cat /proc/asound/cards 2>/dev/null
ls -la /usr/lib/libpulse* /usr/lib/libasound* 2>/dev/null
ls -la /dev/input 2>/dev/null

sec "Jailer / apps nativos"
ls -la /usr/bin/jailer 2>/dev/null
id
ls /media/developer/apps/usr/palm/applications 2>/dev/null | head -30

sec "Apps homebrew: tamanhos e o app Chromium"
du -sk /media/developer/apps/usr/palm/applications/* 2>/dev/null | sort -n | tail -8
for a in io.github.sarahahzub.chromium io.github.devic021.openhome; do
  d=/media/developer/apps/usr/palm/applications/$a
  [ -d "$d" ] && { echo "--- $a"; cat "$d/appinfo.json" 2>/dev/null; ls -la "$d" | head -30; }
done

sec "Apps YouTube instalados"
for d in /usr/palm/applications/youtube* \
         /media/developer/apps/usr/palm/applications/youtube* \
         /mnt/otncabi/usr/palm/applications/youtube*; do
  [ -d "$d" ] || continue
  echo "--- $d"; ls -la "$d"; cat "$d/appinfo.json" 2>/dev/null
  echo "-- conteudo (3 niveis)"; find "$d" -maxdepth 3 2>/dev/null | head -60
done
echo "-- app oficial do YouTube instalado pela loja (squashfs)"
ls -la /mnt/lg/appstore/squashfs/apps/youtube.leanback.v4 /mnt/lg/appstore/squashfs/work/youtube.leanback.v4 2>/dev/null | head -40
cat /mnt/lg/appstore/squashfs/apps/youtube.leanback.v4/appinfo.json 2>/dev/null | head -40
echo "-- servicos/apps relacionados a YouTube/Cobalt em qualquer lugar"
find /usr /mnt /opt -maxdepth 6 -iname '*youtube*' 2>/dev/null | head -40

sec "Cobalt: binarios, libs e versao"
CSEARCH="/usr /mnt /opt /media /var /home"
find $CSEARCH -maxdepth 8 \( -name 'libcobalt*' -o -name 'cobalt' -o -name 'loader_app*' -o -name '*evergreen*' -o -name 'libstarboard*' \) 2>/dev/null | head -40
for f in $(find $CSEARCH -maxdepth 8 \( -name 'libcobalt.so*' -o -name 'cobalt' \) -type f 2>/dev/null | head -4); do
  echo "--- $f"; ls -la "$f"; elf_info "$f"
  strings "$f" 2>/dev/null | grep -Ei 'cobalt/[0-9]|[0-9]+\.lts\.[0-9]+|SB_API|starboard.*version|evergreen' | sort -u | head -15
done

sec "Processos"
ps 2>/dev/null | grep -i -E 'cobalt|youtube|WebAppMgr|surface' | grep -v grep

sec "Ferramentas na TV"
for t in readelf strings file ldd gdb strace tar ssh; do have $t && echo "tem: $t" || echo "falta: $t"; done
