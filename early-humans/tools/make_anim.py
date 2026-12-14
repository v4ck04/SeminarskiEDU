#!/usr/bin/env python3
"""Presenter animation data from the voiceover: visemes, blinks, head motion, brows, gestures.
Writes edit/anim.json (all times global seconds). Deterministic (seeded)."""
import json, random, subprocess, numpy as np
T = json.load(open('edit/timing.json'))
FPS = 24000 / 1001
rnd = random.Random(42)
def viseme(c):
    c = c.lower()
    if c in 'ah': return 'A'
    if c in 'eiy': return 'E'
    if c == 'o': return 'O'
    if c in 'uwq': return 'U'
    if c in 'mbp': return 'M'
    if c in 'fv': return 'F'
    if c.isalpha(): return 'B'
    return None
def rms_env(mp3):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True).stdout
    a = np.frombuffer(raw, np.int16).astype(float) / 32768
    hop = 8000 / FPS
    n = int(len(a) / hop)
    return np.array([np.sqrt(np.mean(a[int(i * hop):int((i + 1) * hop)] ** 2) + 1e-12) for i in range(n)])
vis, env_all = [], []
for part, off in (('hook', T['hook_start']), ('body', T['body_start'])):
    al = json.load(open(f'voiceover/{part}.alignment.json'))
    ch, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    env = rms_env(f'voiceover/{part}.mp3'); peak = np.percentile(env, 95)
    nf = len(env)
    frames = []
    for f in range(nf):
        t = f / FPS
        v = None
        for k in range(len(ch)):
            if st[k] <= t < en[k]: v = viseme(ch[k]); break
        if env[f] < peak * 0.08: v = None
        frames.append(v or 'X')
    # hold each shape >= 2 frames
    out = []
    for f, v in enumerate(frames):
        if out and f - out[-1][0] < 2: continue
        if not out or out[-1][1] != v: out.append((f, v))
    for f, v in out: vis.append([round(off + f / FPS, 3), v])
    vis.append([round(off + nf / FPS, 3), 'X'])
    env_all.append((off, env / peak))
# blinks
blinks, t = [], 0.8
while t < T['end_start']:
    blinks.append(round(t, 3)); t += rnd.uniform(2.2, 5.0)
# head motion: drift keys + nods on loudness peaks
head = []
words = json.load(open('edit/words_global.json'))
t = 0.0
while t < T['end_start'] + 1:
    head.append({'t': round(t, 3), 'rot': round(rnd.uniform(-3.5, 3.5), 2), 'x': round(rnd.uniform(-6, 6), 1), 'y': round(rnd.uniform(-3, 3), 1), 'look': round(rnd.uniform(-3, 3), 1)})
    t += rnd.uniform(0.9, 2.0)
nods = []
for off, e in env_all:
    sm = np.convolve(e, np.ones(5) / 5, 'same')
    last = -9
    for f in range(2, len(sm) - 2):
        if sm[f] > 0.75 and sm[f] == sm[f - 2:f + 3].max() and f - last > 14:
            nods.append(round(off + f / FPS, 3)); last = f
# sentences -> gestures
sents, cur = [], None
for i, w in enumerate(words):
    if cur is None: cur = {'s': w['s'], 'i0': i}
    if w['w'][-1:] in '.!?' or w['w'].endswith('...'):
        cur['e'] = w['e']; cur['i1'] = i; cur['text'] = ' '.join(x['w'] for x in words[cur['i0']:i + 1]); sents.append(cur); cur = None
cycle = ['open', 'explainL', 'rest', 'explainR', 'open', 'chopR', 'rest', 'explainL', 'shrugS', 'explainR']
OVR = [  # (substring in sentence, pose)  -- specific acting beats
    ('weird', 'shrug'), ('No!', 'fists'), ('sort of people', 'shrug'), ('God, no', 'facepalm'), ('possibility in my mind', 'chin'),
    ('clicking away', 'pointV'), ('dirty dog', 'pointV'), ('they called themselves', 'chest'), ('pumice stone', 'scrub'),
    ('subscribe', 'open'), ('Twitter', 'explainR'), ('see you next time', 'wave'), ('smoking jacket', 'chest'), ('sexy times', 'shrugS')]
gest = []
for k, s in enumerate(sents):
    pose = cycle[k % len(cycle)]
    for sub, p in OVR:
        if sub in s['text']: pose = p
    gest.append({'t': round(s['s'] - 0.15, 3), 'pose': pose, 'text': s['text'][:60]})
    if k + 1 < len(sents) and sents[k + 1]['s'] - s['e'] > 0.55:
        gest.append({'t': round(s['e'] + 0.1, 3), 'pose': 'rest'})
# brows up on questions/exclamations
brows = [round(s['s'], 3) for s in sents if s['text'].endswith(('!', '?'))]
json.dump({'fps': FPS, 'visemes': vis, 'blinks': blinks, 'head': head, 'nods': nods, 'gestures': gest, 'brows': brows}, open('edit/anim.json', 'w'))
print(len(vis), 'visemes', len(blinks), 'blinks', len(nods), 'nods', len(gest), 'gestures', len(sents), 'sentences')
