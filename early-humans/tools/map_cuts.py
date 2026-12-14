#!/usr/bin/env python3
"""Map the reference video's shots onto the new voiceover by word alignment.
Reads analysis/shots.json + analysis/ref_words.json + voiceover/*.words.json + edit/timing.json
Writes edit/shots.json: [{i, t (global seconds), frame, ref_t, words}]"""
import json, re, difflib
T = json.load(open('edit/timing.json'))
ref = json.load(open('analysis/ref_words.json'))
shots = json.load(open('analysis/shots.json'))
mine = []
for part, off in (('hook', T['hook_start']), ('body', T['body_start'])):
    for w in json.load(open(f'voiceover/{part}.words.json')):
        mine.append({'w': w['w'], 's': w['s'] + off, 'e': w['e'] + off})
norm = lambda s: re.sub(r'[^a-z]', '', s.lower().replace('-', ''))
A = [norm(w['w']) for w in ref]; B = [norm(w['w']) for w in mine]
sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
amap = {}
for a, b, n in sm.get_matching_blocks():
    for k in range(n): amap[a + k] = b + k
def ref_to_mine(t):
    # nearest matched reference word at/after t, carry the offset
    cand = [i for i, w in enumerate(ref) if w['s'] >= t - 0.08 and i in amap]
    if not cand: return None
    i = cand[0]; off = max(-0.6, min(0.3, t - ref[i]['s']))
    return mine[amap[i]]['s'] + off
FRAMES = T['frames']  # reference shot index -> framing label
out = []
for s in shots:
    lab = FRAMES.get(str(s['i']))
    if lab is None: continue
    if s['i'] == 0: t = 0.0
    elif lab in ('BUMPER',): t = T['bumper_start']
    elif lab == 'END': t = T['end_start']
    else: t = ref_to_mine(s['s'])
    out.append({'i': s['i'], 't': round(t, 3), 'frame': lab, 'ref_t': s['s'], 'words': s['words'][:70]})
json.dump(out, open('edit/shots.json', 'w'), indent=1)
json.dump(mine, open('edit/words_global.json', 'w'))
for o in out: print(f"{o['i']:2d} ref {o['ref_t']:7.2f} -> {o['t']:7.2f} {o['frame']:6s} {o['words'][:60]}")
