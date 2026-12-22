# Sintetizovana podloga: tamni dron + udarci na ključnim trenucima. Deterministički.
import numpy as np, wave, sys
SR = 44100; DUR = 485.2; N = int(SR * DUR)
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
lvl = env_segments([(0,0),(1,.9),(13,.9),(20.7,.55),(54,.5),(105.9,.6),(106.5,1.0),(126,1.0),(159.4,.9),(160.5,.25),(190,.25),(191,.55),(339,.55),(340,.7),(378,.8),(389.5,.55),(454.5,.6),(455.5,1.0),(480,1.0),(485.2,0)])
bed = (dr + wind) * lvl

# --- udarci (sub boom + šum)
hits = [(0.0,1),(3.7,.8),(6.6,1),(13.5,.8),(16.0,.6),(108.6,1),(112.9,.9),(122.4,.7),(122.95,.6),(123.5,.6),(124.05,.5),
        (159.8,.7),(194.0,.6),(200.5,.7),(207.4,.5),(302.4,.5),(303.3,.5),(304.3,.5),(309.4,.8),(365.3,.8),(378.1,.9),(454.8,.8),(480.5,1)]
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
