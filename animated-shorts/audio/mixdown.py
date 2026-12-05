"""Deterministic soundtrack mixer: voice (from the preview) + one music bed (looped, ducked under the voice) + ambience
beds + story SFX placed on word times. Real CC0 recordings only; levels set against the voice; two-pass loudnorm to
-14 LUFS / -1.5 dBTP; then mux onto the picture (video stream copied).
usage: python3 mixdown.py <design.json>"""
import sys, json, subprocess, os, numpy as np
SR = 48000
D = json.load(open(sys.argv[1])); base = os.path.dirname(os.path.abspath(sys.argv[1]))
A = lambda p: p if os.path.isabs(p) else os.path.join(base, p)
def load(p, ch=2):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', A(p), '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).copy()
def movavg(x, w):
    w = max(1, int(w)); c = np.concatenate([[0.0], np.cumsum(x, dtype=np.float64)]); h = w // 2
    i = np.arange(len(x)); a = np.clip(i - h, 0, len(x)); b = np.clip(i - h + w, 0, len(x)); return ((c[b] - c[a]) / w).astype(np.float32)
db = lambda x: 10 ** (x / 20)
SRC = D.get('video') or D['voice']   # the picture (voice in its audio) or the voice file alone (+ tail)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', A(SRC)])) + (0 if D.get('video') else D.get('tail', 0.1))
N = int(dur * SR); mix = np.zeros((N, 2), np.float32)
voice = load(SRC)[:N]; voice = np.pad(voice, ((0, N - len(voice)), (0, 0)))
vpk = np.abs(voice).max(); vrms = np.sqrt(np.mean(voice[np.abs(voice).max(1) > vpk * 0.05] ** 2))
# voice activity envelope (for ducking)
env = np.abs(voice).max(1); w = int(0.05 * SR); env = movavg(env, w); act = (env > vpk * 0.04).astype(np.float32)
sm = int(0.25 * SR); act = movavg(act, sm)
def fade(x, fi, fo):
    n = len(x); a = min(n, int(fi * SR)); b = min(n, int(fo * SR))
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x
def onset(x):
    e = np.abs(x).max(1); pk = e.max(); i = int(np.argmax(e > pk * 0.06)); return max(0, i - int(0.008 * SR))
def place(x, t, gain_db=0.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    x = x[:N - i] * db(gain_db); l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    mix[i:i + len(x), 0] += x[:, 0] * l * 1.414; mix[i:i + len(x), 1] += x[:, 1] * r * 1.414
# ---- SFX: peak set relative to the voice peak (default 8 dB under), trimmed from the first onset
for s in D['sfx']:
    x = load(s['file']); st = onset(x) if s.get('from_onset', True) else 0
    st += int(s.get('start', 0) * SR); x = x[st:st + int(s.get('len', 2.0) * SR)]
    if s.get('rate'): x = np.stack([np.interp(np.arange(0, len(x), s['rate']), np.arange(len(x)), x[:, c]) for c in (0, 1)], 1).astype(np.float32)
    x = fade(x, 0.004, s.get('fade', 0.06)); pk = np.abs(x).max() or 1
    place(x / pk * vpk, s['t'], s.get('db', -8), s.get('pan', 0))
# ---- beds (ambience): RMS set relative to the voice RMS
for b in D['beds']:
    x = load(b['file']); x = x[int(b.get('start', 0) * SR) % max(1, len(x)):]; L = int((b['t1'] - b['t0']) * SR)
    while len(x) < L: x = np.concatenate([x, x])
    x = fade(x[:L].copy(), b.get('fi', 0.6), b.get('fo', 0.8)); r = np.sqrt(np.mean(x ** 2)) or 1
    place(x / r * vrms, b['t0'], b.get('db', -22))
# ---- music: looped with a crossfade, RMS = voice RMS + db, ducked under the voice, faded at the end
m = D['music']; x = load(m['file'])[int(m.get('start', 0) * SR):]
if m.get('end'): x = x[:int((m['end'] - m.get('start', 0)) * SR)]
xf = int(m.get('xfade', 1.0) * SR); out = x.copy()
while len(out) < N:
    ramp = np.linspace(0, 1, xf)[:, None]; out = np.concatenate([out[:-xf], out[-xf:] * (1 - ramp) + x[:xf] * ramp, x[xf:]])
out = out[:N]; r = np.sqrt(np.mean(out ** 2)) or 1; out = out / r * vrms * db(m.get('db', -14))
duck = 1 - (1 - db(m.get('duck', -3))) * np.clip(act, 0, 1); out *= duck[:, None]
for a, b2, g in m.get('dips', []):   # [t0, t1, dB]: music dips (e.g. the stamp, the prison door)
    i0, i1 = int(a * SR), int(b2 * SR); k = np.ones(N); k[i0:i1] = db(g); k = movavg(k, 4800); out *= k[:, None]
t0, t1 = m.get('fade_out', [dur - 2, dur]); i0, i1 = int(t0 * SR), min(N, int(t1 * SR)); out[i0:i1] *= np.linspace(1, 0, i1 - i0)[:, None]; out[i1:] = 0
out[:int(m.get('fade_in', 0.3) * SR)] *= np.linspace(0, 1, int(m.get('fade_in', 0.3) * SR))[:, None]
mix += out + voice
pre = A(D['out_wav'] + '.pre.wav'); open(pre, 'wb').write(b'')
import wave
with wave.open(pre, 'wb') as wf:
    wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((np.clip(mix / max(1.0, np.abs(mix).max()), -1, 1) * 32767).astype('<i2').tobytes())
# two-pass loudnorm -> -14 LUFS, -1.5 dBTP
j = subprocess.run(['ffmpeg', '-hide_banner', '-i', pre, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
s = json.loads(j[j.rindex('{'):j.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=9:measured_I={s['input_i']}:measured_TP={s['input_tp']}:measured_LRA={s['input_lra']}:measured_thresh={s['input_thresh']}:offset={s['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pre, '-af', af, '-ar', str(SR), A(D['out_wav'])], check=True); os.remove(pre)
if not D.get('video'):
    m2 = subprocess.run(['ffmpeg', '-hide_banner', '-i', A(D['out_wav']), '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s2 = json.loads(m2[m2.rindex('{'):m2.rindex('}') + 1]); print('FINAL  I', s2['input_i'], 'LUFS  TP', s2['input_tp'], 'dBTP'); sys.exit(0)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A(D['video']), '-i', A(D['out_wav']), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', A(D['out_mp4'])], check=True)
m2 = subprocess.run(['ffmpeg', '-hide_banner', '-i', A(D['out_mp4']), '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
s2 = json.loads(m2[m2.rindex('{'):m2.rindex('}') + 1]); print('FINAL  I', s2['input_i'], 'LUFS  TP', s2['input_tp'], 'dBTP  LRA', s2['input_lra'])
