#!/bin/bash
# Encode one style to MP4 (audio comes from the clip).
# usage: render.sh <workdir> <style-id> "<output.mp4>"
set -euo pipefail
WD="$1"; STYLE="$2"; OUT="$3"; cd "$WD"
mkdir -p "$(dirname "$OUT")"
npx remotion render src/index.tsx "$STYLE" "$OUT" --codec=h264 --crf=18 --log=error | tail -1
rm -f "$(dirname "$OUT")"/._* 2>/dev/null || true
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT" | xargs echo "duration:"
