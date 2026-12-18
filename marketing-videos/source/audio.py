# Builds the soundtrack: sound effects only (no music) at the cue times the page exports.
# Typing uses keystrokes cut from the reference video (keys.wav + keys.json).
import json, wave, sys
import numpy as np

SR = 48000
DUR = 19.56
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

sfx = np.zeros(N)
BEAT = 60 / 100

# ---- SFX ----
import os
_kd = os.path.dirname(os.path.abspath(__file__))
with wave.open(os.path.join(_kd, 'keys.wav')) as _w:
    _kx = np.frombuffer(_w.readframes(_w.getnframes()), np.int16).reshape(-1, 2).mean(1) / 32768
KEYS = [_kx[o:o + n] for o, n in json.load(open(os.path.join(_kd, 'keys.json')))]
_ki = [0]
def s_key():
    k = KEYS[rng.integers(len(KEYS))]
    return k.copy()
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

GEN = {'key': (s_key, .3), 'click': (s_click, .5), 'pop': (s_pop, .55), 'tick': (s_tick, .35), 'send': (s_send, .45),
       'whoosh': (s_whoosh, .45), 'thud': (s_thud, .5), 'chime': (s_chime, .2), 'boom': (s_boom, .3)}
def load_file(src):
    with wave.open(os.path.join(_kd, src)) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).mean(1) / 32768
    return x if sr == SR else np.interp(np.arange(int(len(x) * SR / sr)) / SR, np.arange(len(x)) / sr, x)
vo = np.zeros(N); vo_spans = []
for c in cues:
    if c['type'] == 'sfx':
        add(sfx, load_file(c['src']), c['t'], c['v']); continue
    if c['type'] == 'file':
        x = load_file(c['src']); add(vo, x, c['t'], c['v']); vo_spans.append((c['t'], c['t'] + len(x) / SR)); continue
    fn, g = GEN[c['type']]
    add(sfx, fn(), c['t'], g * c['v'] * (0.8 + 0.4 * rng.random() if c['type'] == 'key' else 1))

# ---- reverb (FFT convolution with a decaying noise tail) ----
def reverb(x, dec=1.8, mix=0.22):
    ir_t = t_(dec * 1.5); ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t / (dec / 6.9)); ir = lp_fast(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + len(ir); nf = 1 << (L - 1).bit_length()
    wet = np.fft.irfft(np.fft.rfft(x, nf) * np.fft.rfft(ir, nf), nf)[: len(x)]
    return x + mix * wet
sfx = reverb(sfx, 1.0, 0.12)
mixd = sfx
# optional music bed: audio.py cues.json out.wav music.wav <offset_s> <end_s>
if len(sys.argv) > 3:
    with wave.open(sys.argv[3]) as mw:
        assert mw.getframerate() == SR
        m = np.frombuffer(mw.readframes(mw.getnframes()), np.int16).reshape(-1, mw.getnchannels()).mean(1) / 32768
    off, stop = float(sys.argv[4]), float(sys.argv[5])
    seg = m[int(off * SR):int(stop * SR)].copy()
    # optional: repeat one bar of the music at a video time (audio.py ... <insert_at_s> <bar_s>)
    if len(sys.argv) > 7:
        i0, bl = int(float(sys.argv[6]) * SR), int(float(sys.argv[7]) * SR); xf = int(.012 * SR)
        first = seg[:i0 + bl].copy(); rest = seg[i0:].copy()
        ramp = np.linspace(0, 1, xf); rest[:xf] = rest[:xf] * ramp + first[-xf:] * (1 - ramp)
        seg = np.concatenate([first[:-xf], rest])
    fo = int(0.35 * SR); seg[-fo:] *= np.linspace(1, 0, fo) ** 2
    bed = np.zeros(N); bed[:min(N, len(seg))] = seg[:N]
    # upward compression: lift the quiet stretches between the track's hits
    win = int(.08 * SR); env = np.sqrt(np.convolve(bed ** 2, np.ones(win) / win, 'same')) + 1e-6
    ref = np.percentile(env[env > 1e-4], 95)
    g = np.clip((ref / env) ** 0.55, 1.0, 4.0)
    sm = int(.25 * SR); g = np.convolve(g, np.ones(sm) / sm, 'same')
    bed = bed * g
    sfx_rms = np.sqrt((sfx ** 2).mean()); bed_rms = np.sqrt((bed[bed != 0] ** 2).mean())
    # duck the music under the voice
    duck = np.ones(N); tt = np.arange(N) / SR
    for a0, a1 in vo_spans:
        duck = np.minimum(duck, 1 - 0.5 * np.clip(np.minimum((tt - (a0 - .15)) / .12, ((a1 + .25) - tt) / .2), 0, 1))
    mixd = bed * duck * (3.2 * sfx_rms / bed_rms) + sfx * 0.6
vo_rms = np.sqrt((vo[vo != 0] ** 2).mean()) if vo.any() else 1
mixd = mixd + vo * (np.sqrt((mixd ** 2).mean()) * 1.9 / vo_rms)
# fade in/out
fi = int(0.05 * SR); mixd[:fi] *= np.linspace(0, 1, fi)
fo = int(0.6 * SR); mixd[-fo:] *= np.linspace(1, 0, fo) ** 2
# gentle soft-clip + normalise
mixd = mixd * (10 ** (-13 / 20) / np.sqrt((mixd ** 2).mean())); mixd = 0.95 * np.tanh(mixd / 0.95)
mixd *= min(1.0, 0.95 / np.max(np.abs(mixd)))
st = np.stack([mixd, mixd], 1)
pcm = (np.clip(st, -1, 1) * 32767).astype(np.int16)
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', out, 'rms dB', 20 * np.log10(np.sqrt((mixd ** 2).mean())))
