# Builds the Rapho "drums of liberation" cue: a heartbeat that splits open into a carnival drum
# pattern. All synthesised here, so the cue is our own. Run: python3 tools/make-rapho-drums.py
import pathlib, subprocess, math
import numpy as np

SR = 44100
R = pathlib.Path(__file__).resolve().parent.parent
OUT = R / 'assets/sounds'
OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


def env(n, attack, decay):
    """Percussive envelope: short attack, exponential tail."""
    a = max(1, int(SR * attack))
    e = np.empty(n)
    e[:a] = np.linspace(0, 1, a)
    e[a:] = np.exp(-np.arange(n - a) / (SR * decay))
    return e


def drum(f0, f1, dur, noise=0.25, decay=0.18, body=1.0):
    """A tuned drum: pitch sweeping f0 -> f1 over the hit, plus a noise transient for the skin."""
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / (dur * 0.28))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * body
    nz = rng.normal(0, 1, n) * np.exp(-t / 0.012) * noise
    return (tone + nz) * env(n, 0.0015, decay)


def click(dur=0.06, hp=0.6, amp=0.5):
    """A rim or tamborim tick: filtered noise, very short."""
    n = int(SR * dur)
    x = rng.normal(0, 1, n)
    x = np.diff(np.concatenate([[0.0], x])) * hp + x * (1 - hp)   # crude high pass
    return x * env(n, 0.0008, dur * 0.3) * amp


def shaker(dur=0.09, amp=0.22):
    n = int(SR * dur)
    x = rng.normal(0, 1, n)
    x = np.diff(np.concatenate([[0.0], x]))
    return x * env(n, 0.004, dur * 0.35) * amp


TOTAL = 3.4
buf = np.zeros(int(SR * TOTAL) + SR)


def put(sig, at, gain=1.0):
    i = int(SR * at)
    buf[i:i + len(sig)] += sig * gain


# --- the heartbeat: lub-dub, twice, low and close ------------------------------------------
for k, t0 in enumerate((0.00, 0.72)):
    g = 0.85 + k * 0.15
    put(drum(96, 52, 0.42, noise=0.10, decay=0.085, body=1.0), t0, 0.95 * g)
    put(drum(84, 46, 0.46, noise=0.08, decay=0.105, body=0.9), t0 + 0.235, 0.78 * g)

# --- the third beat cracks open into the pattern -------------------------------------------
put(drum(110, 54, 0.55, noise=0.3, decay=0.14), 1.44, 1.15)
put(click(0.09, 0.75, 0.55), 1.44)
for k in range(4):
    put(click(0.05, 0.8, 0.22 + k * 0.07), 1.50 + k * 0.055)

# --- full pattern: 100 BPM in 2/4, surdo on the low beat, ticks off it ----------------------
BEAT = 60.0 / 100
START = 1.72
for bar in range(5):
    b0 = START + bar * BEAT * 2
    if b0 > TOTAL - 0.1:
        break
    put(drum(100, 50, 0.5, noise=0.22, decay=0.13), b0, 1.0)            # surdo, downbeat
    put(drum(150, 92, 0.3, noise=0.3, decay=0.08), b0 + BEAT, 0.6)      # mid answer
    put(drum(150, 92, 0.26, noise=0.3, decay=0.07), b0 + BEAT * 1.5, 0.42)
    for k, off in enumerate((0.0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75)):
        put(shaker(), b0 + off * BEAT, 0.9 if k % 2 == 0 else 0.55)
    for off in (0.5, 1.25, 1.75):                                        # the syncopated ticks
        put(click(0.055, 0.8, 0.4), b0 + off * BEAT)

# --- shape, soften and save -----------------------------------------------------------------
buf = buf[:int(SR * TOTAL)]
buf *= np.minimum(1.0, np.linspace(0, 1, len(buf)) * 40)                 # tiny fade in
tail = int(SR * 0.45)
buf[-tail:] *= np.linspace(1, 0, tail)                                   # fade out
buf = np.tanh(buf * 1.1) * 0.82                                          # soft clip
buf /= max(1e-9, np.abs(buf).max())
buf *= 0.9

pcm = (buf * 32767).astype('<i2')
wav = OUT / 'rapho-drums.wav'
with open(wav, 'wb') as f:
    d = pcm.tobytes()
    f.write(b'RIFF' + (36 + len(d)).to_bytes(4, 'little') + b'WAVEfmt ' + (16).to_bytes(4, 'little')
            + (1).to_bytes(2, 'little') + (1).to_bytes(2, 'little') + SR.to_bytes(4, 'little')
            + (SR * 2).to_bytes(4, 'little') + (2).to_bytes(2, 'little') + (16).to_bytes(2, 'little')
            + b'data' + len(d).to_bytes(4, 'little') + d)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(wav),
                '-codec:a', 'libmp3lame', '-b:a', '96k', str(OUT / 'rapho-drums.mp3')], check=True)
wav.unlink()
print('ok: assets/sounds/rapho-drums.mp3', round(TOTAL, 2), 's')
