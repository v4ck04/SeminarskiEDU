#!/usr/bin/env python3
"""Search Openverse (CC-licensed, commercial-use OK) and download candidate thumbnails + a contact sheet.
usage: python3 tools/openverse_search.py key "query" [n]"""
import sys, json, urllib.request, urllib.parse, os, io
from PIL import Image, ImageDraw
key, q = sys.argv[1], sys.argv[2]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 8
UA = {'User-Agent': 'Mozilla/5.0 (video research script)'}
url = 'https://api.openverse.org/v1/images/?' + urllib.parse.urlencode({'q': q, 'page_size': n, 'license_type': 'commercial', 'aspect_ratio': 'wide,square', 'size': 'large,medium'})
d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60))
os.makedirs(f'broll/cand/{key}', exist_ok=True)
res, tiles = [], []
for i, r in enumerate(d.get('results', [])):
    info = {k: r.get(k) for k in ('id', 'title', 'url', 'thumbnail', 'license', 'license_version', 'creator', 'foreign_landing_url', 'width', 'height', 'source')}
    res.append(info)
    try:
        b = urllib.request.urlopen(urllib.request.Request(r['thumbnail'], headers=UA), timeout=30).read()
        im = Image.open(io.BytesIO(b)).convert('RGB'); im.thumbnail((300, 200))
        t = Image.new('RGB', (300, 220), 'black'); t.paste(im, (0, 0)); ImageDraw.Draw(t).text((4, 202), f"{i} {r.get('license')} {r.get('width')}x{r.get('height')}", fill='yellow'); tiles.append(t)
    except Exception as e:
        tiles.append(Image.new('RGB', (300, 220), 'gray'))
json.dump(res, open(f'broll/cand/{key}/results.json', 'w'), indent=1)
if tiles:
    cols = 4; rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGB', (300 * cols, 220 * rows)); [sheet.paste(t, ((k % cols) * 300, (k // cols) * 220)) for k, t in enumerate(tiles)]
    sheet.save(f'broll/cand/{key}/sheet.jpg', quality=80)
print(key, len(res), [ (k, r['title'][:40], r['source']) for k, r in enumerate(res)])
