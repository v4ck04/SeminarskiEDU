#!/usr/bin/env python3
"""Original synthesized music + SFX (no samples). Writes assets/audio/*.wav (44.1 kHz stereo)."""
import numpy as np, wave
SR = 44100
rng = np.random.default_rng(3)
def save(name, x, gain_db=-1.0):
    x = np.atleast_2d(x)
    if x.shape[0] == 1: x = np.vstack([x, x])
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (gain_db / 20)
    w = wave.open(f'assets/audio/{name}.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((x.T * 32767).astype(np.int16).tobytes()); w.close()
def t_(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def note(f): return 440 * 2 ** ((f - 69) / 12)
def pluck(f, d=0.5, dec=0.18, bright=3):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.6 for k in range(1, bright + 1)); return x * env(len(t), 0.003, dec)
def bell(f, d=1.2):
    t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t)) * env(len(t), 0.002, 0.45)
def noise_sweep(d, f0, f1, dec=None):
    n = int(SR * d); x = rng.normal(0, 1, n)
    # one-pole lowpass with moving cutoff
    fc = np.geomspace(f0, f1, n); y = np.zeros(n); a = np.exp(-2 * np.pi * fc / SR); s = 0
    for i in range(n): s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    shape = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5 if dec is None else env(n, 0.005, dec)
    return y * shape
def mix(total, items):
    out = np.zeros(int(SR * total))
    for start, x, g in items:
        i = int(start * SR); j = min(len(out), i + len(x))
        if j > i: out[i:j] += g * x[:j - i]
    return out
def kick(): t = t_(0.35); return np.sin(2 * np.pi * (50 + 110 * np.exp(-t * 30)) * t) * env(len(t), 0.001, 0.12)
def snare(): n = int(SR * .25); return rng.normal(0, 1, n) * env(n, 0.001, 0.06) * 0.6 + pluck(190, .25, .05, 1) * .4
def hat(): n = int(SR * .08); x = rng.normal(0, 1, n); x = np.diff(np.concatenate([[0], x])); return x * env(n, 0.001, 0.02)
# --- bumper sting 3.85 s: whoosh in, bubbly arpeggio, bell hit, splash, ring-out ---
it = [(0.0, noise_sweep(0.45, 300, 6000), 0.6)]
arp = [72, 76, 79, 84, 79, 83, 86, 91]
for k, m in enumerate(arp): it.append((0.35 + k * 0.11, pluck(note(m), 0.6, 0.16), 0.55))
for k, m in enumerate([60, 64, 67]): it.append((0.35, pluck(note(m - 12), 2.2, 0.9, 4), 0.35))
it += [(1.30, bell(note(96)), 0.35), (1.50, bell(note(91)), 0.25)]
for k in range(5): it.append((1.55 + k * 0.07, pluck(note(84 + 2 * k), .3, .08), 0.3))  # bubbles
it += [(2.55, noise_sweep(0.5, 4000, 400), 0.45), (2.6, pluck(note(55), 1.0, .4, 5), .5)]
for k, m in enumerate([79, 84, 88]): it.append((2.75 + k * 0.06, bell(note(m), 1.1), 0.3))
it += [(0.35, kick(), .7), (1.3, kick(), .6), (2.6, kick(), .8)]
save('bumper_sting', mix(3.85, it), -1)
# --- end card music 11.4 s, 120 bpm, I-V-vi-IV in C, fades out ---
bt = 0.5; items = []
chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
for bar in range(6):
    ch = chords[bar % 4]
    for b in range(4):
        t0 = bar * 2 + b * bt
        items.append((t0, kick() if b % 2 == 0 else snare(), 0.45))
        items.append((t0 + bt / 2, hat(), 0.18)); items.append((t0, hat(), 0.12))
        for m in ch: items.append((t0 + (bt / 2 if b % 2 else 0), pluck(note(m), 0.4, 0.12, 3), 0.18))
        items.append((t0, pluck(note(ch[0] - 24), 0.45, 0.2, 2), 0.5))
    mel = [ch[2] + 12, ch[1] + 12, ch[2] + 12, ch[0] + 24]
    for k, m in enumerate(mel): items.append((bar * 2 + k * bt + 0.25, bell(note(m), 0.6), 0.12))
m = mix(11.4, items); fade = np.ones(len(m)); n = int(SR * 2.5); fade[-n:] = np.linspace(1, 0, n) ** 2; fade[:int(SR * .05)] = np.linspace(0, 1, int(SR * .05))
save('endcard_music', m * fade, -1)
# --- SFX ---
save('whoosh_in', noise_sweep(0.32, 500, 7000), -6)
save('whoosh_out', noise_sweep(0.30, 6000, 400), -8)
t = t_(0.12); save('pop', np.sin(2 * np.pi * (300 + 900 * np.exp(-t * 40)) * t) * env(len(t), 0.001, 0.04), -6)
n = int(SR * .05); save('tick', rng.normal(0, 1, n) * env(n, 0.0005, 0.008) + pluck(2400, .05, .01, 1) * .5, -10)
save('thump', mix(0.35, [(0, kick(), 1), (0, noise_sweep(0.2, 2000, 200), 0.3)]), -4)
save('swipe', noise_sweep(0.22, 1500, 9000), -9)
t = t_(0.5); save('boing', np.sin(2 * np.pi * (180 + 60 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4)) * t) * env(len(t), 0.002, 0.18), -6)
save('slide', noise_sweep(0.45, 800, 3000), -10)
print('audio ok')
