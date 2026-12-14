#!/usr/bin/env bash
# Loudness-master the raw render (two-pass EBU R128 to -16 LUFS, -1.5 dBTP), re-encode video at CRF 21 (keeps files under GitHub's 100 MB limit).
# Also exports the full-length voiceover stem. Run from the project folder.
set -euo pipefail
IN=${1:-renders/raw_render.mp4}; OUT=${2:-final/early-humans-recreation.mp4}
mkdir -p final
J=$(ffmpeg -hide_banner -i "$IN" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$IN" -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -c:a aac -b:a 192k -movflags +faststart "$OUT"
# voiceover stem on the film timeline
H=$(python3 -c "import json;print(json.load(open('edit/timing.json'))['hook_start'])"); B=$(python3 -c "import json;print(json.load(open('edit/timing.json'))['body_start'])")
ffmpeg -v error -y -i voiceover/hook.mp3 -i voiceover/body.mp3 -filter_complex "[0]adelay=$(python3 -c "print(int($H*1000))")|$(python3 -c "print(int($H*1000))")[a];[1]adelay=$(python3 -c "print(int($B*1000))")|$(python3 -c "print(int($B*1000))")[b];[a][b]amix=inputs=2:normalize=0" -ar 48000 voiceover/voiceover_full.wav
echo "mastered -> $OUT"
