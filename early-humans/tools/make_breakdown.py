#!/usr/bin/env python3
"""docs/scene-breakdown.md: reference shot list vs. the recreation's shot list, with graphics and audio cues."""
import json
ref = json.load(open('analysis/shots.json')); res = json.load(open('edit/cues_resolved.json')); T = json.load(open('edit/timing.json'))
FRN = {'W': 'Wide (waist-up, centred)', 'W2': 'Wide, looser', 'WL': 'Wide, host left (graphics right)', 'WR': 'Wide, host right (graphics left)', 'WR2': 'Wide, host right, punched in',
       'C': 'Close-up, centred', 'CL': 'Close-up, host left', 'CR': 'Close-up, host right', 'C2': 'Tight close-up'}
GFX = {
 0: 'Cold open, no graphics', 5: 'Orange flask bug wiggles bottom-right', 7: '"HOMO SAPIENS" drops in (white) + spear-carrying figure walks',
 8: 'Globe pops in, star on Africa, "AFRICA" (yellow) flies in, "200,000" (orange) + "YEARS" (black, big Y, spins in) + "AGO"',
 11: '"1 → 140 → 140,000" orange typewriter top-left', 12: '"YEARS" white spins in under the number', 15: '"NEANDERTHAL" white + small figure walks',
 16: 'Pronunciation gag, no graphics', 18: '"3 → 350 → 350,000" yellow typewriter', 19: '"YEARS" spins in', 21: 'Rustling bushes ("getting it on?")',
 24: '"1 → 1 - 4" yellow + "PERCENT" orange', 26: '"NEANDERTHAL" white top-right', 30: '"DENIS → DENISOVANS" + figure walking', 32: 'Globe (Asia) pops in',
 37: 'Gorilla badge with orbiting yellow dot, collapses to a point; "LICE" orange slams in', 41: 'Mint card: "PUBIC" / "LICE", gorilla badge, three figures, "?" pops, "ON GORILLAS"',
 47: 'Facepalm reaction', 49: '"AUSTRALOPITHECUS" yellow typewriter bottom-left', 51: 'Lower thirds TWITTER / FACEBOOK slide in from right', 53: 'End card: SUBSCRIBE button, two thumbnails, page-curl logo'}
mine = {s['i']: s for s in res['shots']}
rows = []
for k, s in enumerate(ref):
    i = s['i']
    if i in (1, 2, 4, 9, 42, 43, 44, 45, 46, 52): continue
    if i == 3: new, nf = T['bumper_start'], 'Logo bumper (original "Curio Lab" sting)'
    elif i == 41: new, nf = res['card'][0], 'Full-screen mint card'
    elif i == 53: new, nf = T['end_start'], 'End card'
    elif i in mine: new, nf = mine[i]['t'], FRN[mine[i]['frame']]
    else: continue
    rows.append((s['s'], new, nf, GFX.get(i, ''), s['words'][:80]))
def mmss(t): return f"{int(t // 60)}:{t % 60:05.2f}"
L = ['# Scene-by-scene breakdown', '', 'Reference: *The Sex Lives of Early Humans* (1280×720, 23.976 fps, 3:57). Recreation: same format, 3:51.85.',
     'Reference times come from frame-difference cut detection; recreation times come from mapping each cut to the same word in the new voiceover.', '',
     '| # | Ref time | New time | Framing / scene | Graphics & motion | Narration at the cut |', '|---|---|---|---|---|---|']
for n, (a, b, f, g, w) in enumerate(rows, 1): L.append(f"| {n} | {mmss(a)} | {mmss(b)} | {f} | {g} | {w} |")
L += ['', '## Audio cues', '', '| Time | Sound |', '|---|---|', f"| {mmss(T['hook_start'])} | Voiceover part 1 (hook) |", f"| {mmss(T['bumper_start'])} | Bumper sting (synth arpeggio, bells, whoosh) |",
      f"| {mmss(T['body_start'])} | Voiceover part 2 (body) |"] + [f"| {mmss(x['t'])} | SFX `{x['name']}` |" for x in sorted(res['sfx'], key=lambda x: x['t'])] + [f"| {mmss(T['end_start'])} | End-card music (120 bpm, fades out) |"]
open('docs/scene-breakdown.md', 'w').write('\n'.join(L) + '\n'); print(len(rows), 'rows')
