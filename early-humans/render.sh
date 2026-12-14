#!/usr/bin/env bash
# Rebuild and render the whole video from source. Run from early-humans/.
# 1) (optional, uses ElevenLabs credits) python3 tools/make_voiceover.py && python3 tools/words_from_alignment.py
# 2) python3 tools/map_cuts.py && python3 tools/make_anim.py
set -euo pipefail
HF="node ../.agents/skills/hyperframes/scripts/plugin-cli.mjs"
python3 tools/make_backdrop.py
node tools/make_globes.mjs
python3 tools/make_audio.py
python3 tools/prep_broll.py   # needs broll/raw/ (see broll/sources.tsv)
node tools/build.mjs          # MODE=host for the v1 presenter cut
$HF check
$HF render --quality delivery -o renders/raw_render_v2.mp4
bash tools/master.sh renders/raw_render_v2.mp4 final/early-humans-recreation-v2.mp4
python3 tools/make_srt.py && python3 tools/make_breakdown_v2.py && python3 tools/make_credits.py
