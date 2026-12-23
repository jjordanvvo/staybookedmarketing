# Trims and resamples the two voice lines, writes vo_q1.wav / vo_q2.wav (48 kHz)
# and vo_env.js (speech loudness at 100 Hz on the video timeline) for the waveform.
import sys, json, wave, numpy as np, soundfile as sf
voice, starts = sys.argv[1], [float(sys.argv[2]), float(sys.argv[3])]
pitch = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0  # >1 raises pitch (and pace) slightly
SR = 48000; DUR = 20.0
env = np.zeros(int(DUR * 100)); info = {}
for key, t0 in zip(['q1', 'q2'], starts):
    a, sr = sf.read(f'../tts/{voice}_{key}.wav')
    if a.ndim > 1: a = a.mean(1)
    if pitch != 1.0: a = np.interp(np.arange(int(len(a) / pitch)) * pitch, np.arange(len(a)), a)
    thr = 0.02 * np.abs(a).max(); idx = np.where(np.abs(a) > thr)[0]
    a = a[max(0, idx[0] - int(.01 * sr)): idx[-1] + int(.06 * sr)]
    x = np.interp(np.arange(int(len(a) * SR / sr)) / SR, np.arange(len(a)) / sr, a)
    x = x / np.abs(x).max() * 0.95
    with wave.open(f'vo_{key}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
    h = SR // 100
    e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)])
    i0 = int(t0 * 100); env[i0:i0 + len(e)] = np.maximum(env[i0:i0 + len(e)], e[:len(env) - i0])
    info[key] = [t0, round(len(x) / SR, 3)]
env = env / env.max()
open('vo_env.js', 'w').write('window.VO_ENV=' + json.dumps([round(v, 3) for v in env]) + ';window.VO_INFO=' + json.dumps(info) + ';')
print(info)
