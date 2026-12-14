#!/usr/bin/env python3
"""Cut the B-roll clips named in edit/broll.json out of broll/raw/ into assets/broll/.

  python3 tools/prep_broll.py        (run from the project folder)

Each video cut becomes its own short 1600x900 H.264 clip (23.976 fps, a keyframe every
6 frames so the renderer seeks fast), cut from `src` for exactly as long as the cut lasts.
Photos are copied once, resized to at most 2400 px wide. Clips already made are kept.
"""
import json
import os
import subprocess
import sys

from PIL import Image

EDIT = json.load(open('edit/broll.json'))['cuts']
SRC = {}
for line in open('broll/sources.tsv'):
    k, kind, *_ = line.rstrip('\n').split('\t')
    SRC[k] = kind
os.makedirs('assets/broll', exist_ok=True)
CROP = {'head_louse': 0.03}  # trim the photo's own black frame

out = []
for i, c in enumerate(EDIT):
    if not c.get('a'):
        continue
    end = EDIT[i + 1]['t']
    dur = round(end - c['t'], 3)
    k = c['a']
    if SRC[k] == 'photo':
        dst = f'assets/broll/{k}.jpg'
        if not os.path.exists(dst):
            im = Image.open(f'broll/raw/{k}.jpg').convert('RGB')
            f = CROP.get(k, 0)
            if f:
                w, h = im.size
                im = im.crop((int(w * f), int(h * f), int(w * (1 - f)), int(h * (1 - f))))
            if im.width > 2400:
                im = im.resize((2400, round(im.height * 2400 / im.width)), Image.LANCZOS)
            im.save(dst, quality=90)
        out.append(dst)
        continue
    dst = f'assets/broll/c{i:02d}_{k}.mp4'
    if not os.path.exists(dst):
        cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', str(c['src']), '-i', f'broll/raw/{k}.mp4', '-t', str(dur + 0.1),
               '-vf', 'scale=1600:900:force_original_aspect_ratio=increase,crop=1600:900,fps=24000/1001,format=yuv420p',
               '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-g', '6', '-movflags', '+faststart', dst]
        subprocess.run(cmd, check=True)
    out.append(dst)
print(f'{len(out)} cuts ready in assets/broll/', file=sys.stderr)
