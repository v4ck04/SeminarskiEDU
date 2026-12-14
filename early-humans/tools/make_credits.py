#!/usr/bin/env python3
"""Write broll/CREDITS.md: every stock clip/photo used in edit/broll.json, with author, source and licence."""
import json
used = {c['a'] for c in json.load(open('edit/broll.json'))['cuts'] if c.get('a')} | {'gorilla_badge'}
rows = []
for line in open('broll/sources.tsv'):
    k, kind, url, author, page = line.rstrip('\n').split('\t')
    if k not in used:
        continue
    lic = 'CC BY 2.0 (attribution required)' if 'CC BY' in author else ('Pixabay Content License' if 'Pixabay' in author else 'Unsplash License')
    rows.append(f'| `{k}` | {kind} | {author.split(" (")[0]} | {lic} | {page} |')
open('broll/CREDITS.md', 'w').write(
    '# B-roll credits\n\nAll footage and photos in the v2 cut are stock media that is free for commercial use. '
    'Pixabay and Unsplash items need no attribution, but they are listed here anyway. '
    'The head-louse photo is CC BY 2.0 and must be credited wherever the video is published '
    '(for example in the YouTube description): "Head louse" by Eran Finkle, CC BY 2.0.\n\n'
    '| Key | Type | Author | Licence | Source |\n|---|---|---|---|---|\n' + '\n'.join(sorted(rows)) + '\n')
print(len(rows), 'credits')
