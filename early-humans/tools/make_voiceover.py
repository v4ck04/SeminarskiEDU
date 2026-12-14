#!/usr/bin/env python3
"""Generate the voiceover with ElevenLabs (with character timestamps).
Usage: python3 tools/make_voiceover.py   (run from the project folder)
Writes voiceover/<part>.mp3 and voiceover/<part>.alignment.json for each part in voiceover/script.json.
The ElevenLabs key is supplied by the environment proxy; set ELEVENLABS_API_KEY to use your own elsewhere."""
import json, os, base64, urllib.request, sys
cfg = json.load(open('voiceover/script.json'))
v = cfg['voice']
key = os.environ.get('ELEVENLABS_API_KEY', 'proxy-injected')
only = sys.argv[1:]
for p in cfg['parts']:
    if only and p['id'] not in only: continue
    body = {'text': p['text'], 'model_id': v['model_id'], 'voice_settings': v['settings'], 'output_format': 'mp3_44100_128'}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{v['voice_id']}/with-timestamps?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers={'xi-api-key': key, 'Content-Type': 'application/json', 'User-Agent': 'curl/8'})
    with urllib.request.urlopen(req, timeout=600) as r:
        d = json.load(r)
    open(f"voiceover/{p['id']}.mp3", 'wb').write(base64.b64decode(d['audio_base64']))
    json.dump(d['alignment'], open(f"voiceover/{p['id']}.alignment.json", 'w'))
    print(p['id'], 'ok', d['alignment']['character_end_times_seconds'][-1])
