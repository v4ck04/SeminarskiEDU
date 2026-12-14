#!/usr/bin/env bash
# Rebuild and render the whole video from source. Run from early-humans/.
# 1) (optional, uses ElevenLabs credits) python3 tools/make_voiceover.py && python3 tools/words_from_alignment.py
# 2) python3 tools/map_cuts.py && python3 tools/make_anim.py
set -euo pipefail
HF="node ../.agents/skills/hyperframes/scripts/plugin-cli.mjs"
python3 tools/make_backdrop.py
node tools/make_globes.mjs
python3 tools/make_audio.py
node tools/build.mjs
$HF check
$HF render --quality delivery -o renders/raw_render.mp4
bash tools/master.sh renders/raw_render.mp4 final/early-humans-recreation.mp4
python3 tools/make_srt.py && python3 tools/make_breakdown.py
