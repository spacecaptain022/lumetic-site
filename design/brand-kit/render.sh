#!/usr/bin/env bash
# Render every artboard in templates/ to export/ as PNG, and the guidelines to PDF.
# Each template declares its size and output path in two meta tags:
#   <meta name="artboard" content="1080x1350">  <meta name="export" content="instagram/01-name">
# Usage: ./render.sh            (everything)
#        ./render.sh 03 story   (only templates whose filename contains one of the words)
# Needs: Google Chrome. Fonts and images are local, so it works offline.
set -euo pipefail
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

render_one() {
  local f="$1" work="$2" chrome="$3"
  local size out w h id
  size=$(grep -oE 'name="artboard" content="[0-9]+x[0-9]+"' "$f" | grep -oE '[0-9]+x[0-9]+')
  out=$(grep -oE 'name="export" content="[^"]+"' "$f" | sed -E 's/.*content="([^"]+)"/\1/')
  w=${size%x*}; h=${size#*x}; id=$(basename "$f" .html)
  # One template can render several slides: <meta name="variants" content="1,2,3"> and {v} in the export path.
  local variants
  variants=$(grep -oE 'name="variants" content="[^"]+"' "$f" | sed -E 's/.*content="([^"]+)"/\1/' | tr ',' ' ')
  for v in ${variants:-_}; do
    local path="${out//\{v\}/$v}" query=""
    [ "$v" != "_" ] && query="?v=$v"
    mkdir -p "export/$(dirname "$path")"
    "$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
      --window-size="$w,$h" --virtual-time-budget=6000 --allow-file-access-from-files \
      --user-data-dir="$work/$id-$v" --screenshot="$PWD/export/$path.png" "file://$PWD/$f$query" >/dev/null 2>&1
    echo "  $path.png  ${w}×${h}"
  done
}
export -f render_one

files=()
for f in templates/*.html; do
  if [ $# -eq 0 ]; then files+=("$f"); continue; fi
  for word in "$@"; do [[ "$f" == *"$word"* ]] && { files+=("$f"); break; }; done
done

if [ ${#files[@]} -gt 0 ]; then
  echo "Rendering ${#files[@]} artboards"
  printf '%s\n' "${files[@]}" | xargs -P 6 -I{} bash -c 'render_one "$@"' _ {} "$work" "$CHROME"
fi

if [ $# -eq 0 ] || [[ " $* " == *" guidelines "* ]]; then
  mkdir -p export/guidelines
  pages=$(grep -c 'class="page' guidelines.html)
  for p in $(seq 1 "$pages"); do
    "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
      --window-size=1920,1080 --virtual-time-budget=6000 --allow-file-access-from-files \
      --user-data-dir="$work/g$p" --screenshot="$PWD/export/guidelines/page-$(printf %02d "$p").png" \
      "file://$PWD/guidelines.html?p=$p" >/dev/null 2>&1 &
  done
  wait
  "$CHROME" --headless=new --disable-gpu --allow-file-access-from-files --virtual-time-budget=8000 \
    --no-pdf-header-footer --user-data-dir="$work/pdf" \
    --print-to-pdf="$PWD/export/Lumetic-Brand-Guidelines.pdf" "file://$PWD/guidelines.html" >/dev/null 2>&1
  echo "  guidelines: $pages pages + Lumetic-Brand-Guidelines.pdf"
fi
