#!/bin/bash
# Render stills at given seconds for one or more styles and tile them into out/check_<style>.png. Read the PNG before encoding.
# usage: check.sh <workdir> "<style ids>" <sec> [sec...]
#   e.g. check.sh ~/job "slide-up viral-3d" 0.8 3 5 8.5
set -euo pipefail
WD="$1"; STYLES="$2"; shift 2; cd "$WD"; mkdir -p out
FPS=$(python3 -c "import json;print(json.load(open('src/layout.json'))['fps'])")
for s in $STYLES; do
  ins=()
  for t in "$@"; do
    fr=$(python3 -c "print(int($t*$FPS))")
    npx remotion still src/index.tsx "$s" "out/s_${s}_${fr}.png" --frame="$fr" --log=error >/dev/null
    ins+=(-i "out/s_${s}_${fr}.png")
  done
  if [ "$#" -gt 1 ]; then stack="hstack=$#,"; else stack=""; fi
  ffmpeg -y -loglevel error "${ins[@]}" -filter_complex "${stack}scale=$(( 450 * $# )):-1" -frames:v 1 "out/check_${s}.png"
  echo "$WD/out/check_${s}.png"
done
