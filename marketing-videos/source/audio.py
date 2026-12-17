# Synthesizes the soundtrack: warm music bed + SFX at the cue times the page exports.
import json, wave, sys
import numpy as np

SR = 48000
DUR = 32.0
N = int(SR * DUR)
rng = np.random.default_rng(3)
cues = json.load(open(sys.argv[1]))
out = sys.argv[2]

def t_(d): return np.arange(int(SR * d)) / SR
def env(n, a, r):  # attack/exponential release
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    return e * np.exp(-np.arange(n) / (r * SR))
def lp(x, a):  # one-pole lowpass, a in (0,1): lower = darker
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
def lp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / cutoff) ** 4), len(x))
def bp_fast(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X * ((f > lo) & (f < hi)), len(x))
def add(buf, sig, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(sig)); buf[i:j] += sig[: j - i] * g
def midi(m): return 440 * 2 ** ((m - 69) / 12)

music = np.zeros(N); sfx = np.zeros(N)
BEAT = 60 / 100

# ---- pad chords (A minor-ish, warm) ----
chords = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 59, 64, 67], [55, 59, 62, 66, 69]]  # Am9 Fmaj7 Cmaj7 G
seg = BEAT * 8
for k in range(int(np.ceil(DUR / seg)) + 1):
    start = k * seg
    if start >= 27.3: break
    ch = chords[k % 4]; d = seg + 1.5; tt = t_(d)
    sig = np.zeros(len(tt))
    for m in ch:
        for det in (-0.12, 0.12):
            f = midi(m) * 2 ** (det / 12)
            sig += np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt) + 0.12 * np.sin(6 * np.pi * f * tt)
    e = np.minimum(1, tt / 1.2) * np.minimum(1, np.maximum(0, (d - tt) / 1.5))
    add(music, sig * e, start, 0.018)
# final chord on the end card (A major-ish lift: Fmaj7 -> C/E brightness)
tt = t_(4.8); sig = np.zeros(len(tt))
for m in [48, 55, 60, 64, 67, 71, 74]:
    for det in (-0.1, 0.1):
        f = midi(m) * 2 ** (det / 12); sig += np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)
add(music, sig * np.minimum(1, tt / 0.08) * np.exp(-tt / 2.2), 27.75, 0.02)

# ---- bass (root on each bar) ----
roots = [45, 41, 36, 43]
for b in range(int(DUR / (BEAT * 4))):
    at = b * BEAT * 4
    if at < 3.1 or at >= 27.3: continue
    r = roots[(int(at / seg)) % 4]; tt = t_(BEAT * 4)
    sig = np.sin(2 * np.pi * midi(r) * tt) + 0.2 * np.sin(4 * np.pi * midi(r) * tt)
    add(music, sig * env(len(tt), 0.01, 0.9), at, 0.16)

# ---- drums ----
def kick():
    tt = t_(0.45); f = 48 + 90 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)
def hat():
    n = rng.standard_normal(int(SR * 0.06)); n = np.diff(n, prepend=0)
    return n * np.exp(-np.arange(len(n)) / (SR * 0.012))
K, Hh = kick(), hat()
b = 0
while True:
    at = 3.1 + b * BEAT
    if at >= 27.0: break
    add(music, K, at, 0.5 if b % 2 == 0 else 0.32)
    if at >= 11.5: add(music, Hh, at + BEAT / 2, 0.07)
    if at >= 17.7 and b % 2 == 1: add(music, Hh, at + BEAT * 0.75, 0.04)
    b += 1
# riser into the end card
tt = t_(2.2); nz = bp_fast(rng.standard_normal(len(tt)), 2000, 9000)
add(music, nz * (tt / 2.2) ** 3, 27.75 - 2.2, 0.05)

# ---- SFX ----
def s_key():
    n = int(SR * 0.025); x = bp_fast(rng.standard_normal(n), 1500, 7000)
    return x * np.exp(-np.arange(n) / (SR * 0.004))
def s_click():
    tt = t_(0.08); return (np.sin(2 * np.pi * 1800 * tt) * 0.5 + bp_fast(rng.standard_normal(len(tt)), 1000, 6000)) * np.exp(-tt * 70)
def s_pop():
    tt = t_(0.12); f = 520 + 600 * np.exp(-tt * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30)
def s_tick():
    tt = t_(0.1); return np.sin(2 * np.pi * 1320 * tt) * np.exp(-tt * 45)
def s_send():
    tt = t_(0.18); f = 500 + 900 * (tt / 0.18)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 18)
def s_whoosh():
    d = 0.75; tt = t_(d); x = rng.standard_normal(len(tt)); out = np.zeros(len(tt))
    # sweep a band by mixing a few fixed bands with moving gains
    for lo, hi, c in [(200, 600, .2), (600, 1500, .45), (1500, 4000, .7), (4000, 9000, .9)]:
        g = np.exp(-((tt / d - c) ** 2) / 0.03)
        out += bp_fast(x, lo, hi) * g
    return out * np.sin(np.pi * tt / d) ** 1.5
def s_thud():
    tt = t_(0.9); f = 40 + 60 * np.exp(-tt * 12)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4) + lp_fast(rng.standard_normal(len(tt)), 300) * np.exp(-tt * 25) * 0.6
def s_chime():
    tt = t_(2.0); x = np.zeros(len(tt))
    for f, a, dcy in [(1046.5, 1, 1.4), (1568, .6, 1.0), (2093, .35, .7), (2637, .2, .5)]:
        x += a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / dcy)
    x2 = np.zeros(len(tt)); sh = int(0.09 * SR)
    for f, a, dcy in [(1318.5, .8, 1.3), (1975.5, .4, .8)]:
        x2[sh:] += a * np.sin(2 * np.pi * f * tt[: len(tt) - sh]) * np.exp(-tt[: len(tt) - sh] / dcy)
    return (x + x2) * np.minimum(1, tt / 0.003)
def s_boom():
    tt = t_(2.5); f = 38 + 50 * np.exp(-tt * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.6) + lp_fast(rng.standard_normal(len(tt)), 900) * np.exp(-tt * 6) * 0.5

GEN = {'key': (s_key, .22), 'click': (s_click, .35), 'pop': (s_pop, .28), 'tick': (s_tick, .2), 'send': (s_send, .25),
       'whoosh': (s_whoosh, .16), 'thud': (s_thud, .5), 'chime': (s_chime, .2), 'boom': (s_boom, .55)}
for c in cues:
    fn, g = GEN[c['type']]
    add(sfx, fn(), c['t'], g * c['v'] * (0.8 + 0.4 * rng.random() if c['type'] == 'key' else 1))

# ---- reverb (FFT convolution with a decaying noise tail) ----
def reverb(x, dec=1.8, mix=0.22):
    ir_t = t_(dec * 1.5); ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t / (dec / 6.9)); ir = lp_fast(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + len(ir); nf = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(ir, nf), nf)[: len(x)]
    return x + mix * wet
music = reverb(music, 2.4, 0.35)
sfx = reverb(sfx, 1.2, 0.18)
mixd = music + sfx
# fade in/out
fi = int(0.05 * SR); mixd[:fi] *= np.linspace(0, 1, fi)
fo = int(1.2 * SR); mixd[-fo:] *= np.linspace(1, 0, fo) ** 2
# gentle soft-clip + normalise
mixd = np.tanh(mixd * 1.3) / np.tanh(1.3)
mixd *= 0.89 / np.max(np.abs(mixd))
st = np.stack([mixd, mixd], 1)
# tiny stereo width on music via delay
d = int(0.012 * SR); st[d:, 1] = 0.85 * st[d:, 1] + 0.15 * mixd[:-d]
pcm = (np.clip(st, -1, 1) * 32767).astype(np.int16)
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', out, 'rms dB', 20 * np.log10(np.sqrt((mixd ** 2).mean())))
