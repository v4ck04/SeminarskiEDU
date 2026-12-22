# Sintetizovana podloga: tamni dron + udarci na ključnim trenucima. Deterministički.
import numpy as np, wave, sys
SR = 44100; DUR = 436.4; N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)

def env_segments(points):
    # linearna anvelopa kroz (vreme, nivo) tačke
    xs, ys = zip(*points); return np.interp(t, xs, ys)

# --- dron: D1/D2/A2/F3 sa sporim LFO-om
lfo = 0.5 + 0.5 * np.sin(2 * np.pi * t / 23.0)
dr = (0.50 * np.sin(2*np.pi*36.71*t) + 0.40 * np.sin(2*np.pi*73.42*t + 0.3*np.sin(2*np.pi*0.07*t))
      + 0.22 * np.sin(2*np.pi*110.0*t) * (0.6 + 0.4*lfo) + 0.10 * np.sin(2*np.pi*174.6*t) * lfo
      + 0.06 * np.sin(2*np.pi*220.0*t + 1.0) * (1 - lfo))
# filtrirani šum (vetar)
noise = rng.standard_normal(N)
k = int(SR * 0.004); kern = np.ones(k) / k
wind = np.convolve(noise, kern, mode='same'); wind = np.convolve(wind, kern, mode='same')
wind *= 0.6 * (0.5 + 0.5 * np.sin(2*np.pi*t/17.0 + 1))
# nivo po delovima filma (noć tamnije/glasnije, žalost skoro tišina)
lvl = env_segments([(0,0),(1.5,.5),(15,.5),(15.6,.8),(30,.8),(30.6,.45),(62,.45),(62.3,.9),(71.6,.7),(246,.6),(246.5,.95),(333,.8),(333.4,.5),(378,.5),(378.5,.65),(411,.65),(411.1,.4),(431,.35),(436.4,0)])
bed = (dr + wind) * lvl

# --- udarci (sub boom + šum)
hits = [(15.6,.7),(62.0,1),(71.6,.8),(80.7,.9),(133.6,.6),(178.6,.6),(246.5,1),(312.3+1.2,.7),(333.4,.6),(371.1,.8),(378.5,.6)]
fx = np.zeros(N)
for at, g in hits:
    i0 = int(at * SR); L = int(SR * 2.2); i1 = min(N, i0 + L); n = i1 - i0
    tt = np.arange(n) / SR
    f = 55 * np.exp(-tt * 2.2) + 30
    ph = 2 * np.pi * np.cumsum(f) / SR
    boom = np.sin(ph) * np.exp(-tt * 2.4)
    nz = rng.standard_normal(n) * np.exp(-tt * 18) * 0.25
    fx[i0:i1] += g * (boom + nz)

mix = 0.22 * bed / np.max(np.abs(bed)) + 0.55 * fx / np.max(np.abs(fx))
fade = np.clip(t / 0.3, 0, 1) * np.clip((DUR - t) / 1.2, 0, 1)
mix *= fade
st = np.stack([mix * (1 - 0.08*np.sin(2*np.pi*t/31)), mix * (1 + 0.08*np.sin(2*np.pi*t/31))], 1)
st = np.clip(st / np.max(np.abs(st)) * 0.9, -1, 1)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok')
