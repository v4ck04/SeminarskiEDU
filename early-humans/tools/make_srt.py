#!/usr/bin/env python3
"""SRT subtitles from the voiceover word timings (edit/words_global.json) -> subtitles/early-humans.en.srt"""
import json, re
words = json.load(open('edit/words_global.json'))
FIX = {'Neander-thals,': 'Neanderthals,', 'Neander-tals.': 'Neandertals.', 'Neander-tal.': 'Neandertal.', 'Neander-thal.': 'Neanderthal.'}
def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
NUM = [('two hundred thousand', '200,000'), ('one hundred forty thousand', '140,000'), ('three hundred fifty thousand', '350,000'),
       ('forty thousand', '40,000'), ('three point three million', '3.3 million'), ('one and four percent', '1 and 4 percent')]
merged, k = [], 0
while k < len(words):
    for phrase, rep in NUM:
        n = len(phrase.split())
        seq = ' '.join(re.sub(r'[^a-z]', '', x['w'].lower()) for x in words[k:k + n])
        if seq == phrase.replace(' ', ' '):
            last = words[k + n - 1]['w']; tail = re.sub(r'^[A-Za-z]+', '', last)
            if rep.endswith('percent'): rep2 = rep.split()
            merged.append({'w': rep + tail, 's': words[k]['s'], 'e': last and words[k + n - 1]['e']}); k += n; break
    else:
        merged.append(words[k]); k += 1
words = merged
cues, cur = [], []
for k, w in enumerate(words):
    w = dict(w, w=FIX.get(w['w'], w['w']))
    cur.append(w)
    text = ' '.join(x['w'] for x in cur)
    nxt = words[k + 1] if k + 1 < len(words) else None
    end_punct = re.search(r'[.!?]$|\.\.\.$', w['w'])
    soft = re.search(r'[,;:]$', w['w']) and len(text) > 24
    gap = nxt and nxt['s'] - w['e'] > 0.45
    if not nxt or end_punct or soft or gap or len(text) > 36:
        cues.append((cur[0]['s'], w['e'], text)); cur = []
out = []
for i, (s, e, t) in enumerate(cues):
    e2 = max(e + 0.15, s + 0.8)
    if i + 1 < len(cues): e2 = min(e2, cues[i + 1][0] - 0.02)
    out.append(f"{i + 1}\n{ts(s)} --> {ts(e2)}\n{t}\n")
open('subtitles/early-humans.en.srt', 'w').write('\n'.join(out))
print(len(out), 'cues; longest', max(len(c[2]) for c in cues), 'chars')
