#!/usr/bin/env python3
"""Write docs/scene-breakdown-v2.md from edit/broll.json and edit/cues_resolved.json (the character-free cut)."""
import json
cuts = json.load(open('edit/broll.json'))['cuts']
T = json.load(open('edit/timing.json'))
mv = {'in': 'slow push in', 'out': 'slow pull out', 'L': 'pan left', 'R': 'pan right', 'up': 'tilt up', 'down': 'tilt down', 'hold': 'hold'}
ts = lambda t: f'{int(t // 60)}:{t % 60:05.2f}'
rows = []
for i, c in enumerate(cuts[:-1]):
    end = cuts[i + 1]['t']
    if not c.get('a'):
        what = 'Curio Lab logo bumper' if c['note'] == 'bumper' else 'PUBIC LICE graphic card (full screen)'
        rows.append(f'| {ts(c["t"])} | {ts(end)} | {end - c["t"]:.2f} | {what} | — | {c["note"]} |')
        continue
    cam = mv[c.get('m', 'in')] + (f', punch-in x{c["z"]}' if c.get('z') else '')
    rows.append(f'| {ts(c["t"])} | {ts(end)} | {end - c["t"]:.2f} | `{c["a"]}` | {cam} | {c["note"]} |')
rows.append(f'| {ts(T["end_start"])} | {ts(T["end_start"] + T["end_dur"])} | {T["end_dur"]:.2f} | End card | — | subscribe card |')
open('docs/scene-breakdown-v2.md', 'w').write(
    '# Scene breakdown: v2 (no presenter, all B-roll)\n\n'
    'Every cut of `final/early-humans-recreation-v2.mp4`. The voiceover, text graphics, bumper, card, end card and sound '
    'effects are the same as v1 (see `scene-breakdown.md` for those cues); the presenter is replaced by stock footage '
    'cut on the same beats. Clip sources and licences: `broll/CREDITS.md`. Edit the cuts in `edit/broll.json`.\n\n'
    '| In | Out | Length (s) | Visual | Camera | Narration it covers |\n|---|---|---|---|---|---|\n' + '\n'.join(rows) + '\n')
print(len(rows), 'rows')
