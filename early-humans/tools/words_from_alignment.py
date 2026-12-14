#!/usr/bin/env python3
"""Turn ElevenLabs character alignment into word timings: voiceover/<part>.words.json"""
import json, re, sys
for part in ['hook', 'body']:
    a = json.load(open(f'voiceover/{part}.alignment.json'))
    ch, st, en = a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']
    words, cur = [], None
    for c, s, e in zip(ch, st, en):
        if c.isspace():
            if cur: words.append(cur); cur = None
            continue
        if cur is None: cur = {'w': '', 's': s, 'e': e}
        cur['w'] += c; cur['e'] = e
    if cur: words.append(cur)
    for w in words: w['s'] = round(w['s'], 3); w['e'] = round(w['e'], 3)
    json.dump(words, open(f'voiceover/{part}.words.json', 'w'), indent=0)
    print(part, len(words), 'words')
