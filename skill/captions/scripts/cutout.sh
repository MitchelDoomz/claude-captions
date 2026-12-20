#!/bin/bash
# Speaker cut-out for behind-the-subject styles (real-estate, 3D-behind).
# Makes public/subj/00000.png ... (RGBA) at the project fps. Remotion's transparent-webm path did NOT composite; PNGs do.
# usage: cutout.sh <workdir>
set -euo pipefail
WD="$1"; cd "$WD"
FPS=$(python3 -c "import json;print(json.load(open('src/layout.json'))['fps'])")
npx hyperframes remove-background public/clip.mp4 -o public/subject.webm --quality best 2>&1 | grep -v "\.env" | tail -2
mkdir -p public/subj
ffmpeg -y -loglevel error -c:v libvpx-vp9 -i public/subject.webm -vf "fps=$FPS" -pix_fmt rgba -start_number 0 public/subj/%05d.png
echo "frames: $(ls public/subj | wc -l)"
