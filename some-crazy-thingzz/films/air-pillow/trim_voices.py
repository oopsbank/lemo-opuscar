# Trim the breath/release tail that Kokoro leaves after a few short lines (Whisper hears it as an extra word).
# python trim_voices.py <voices_dir>   — run after core/tts/tts.py, before asr_check.py and timing.py. Fill CUT only if asr_check reports a tail.
import sys, os, numpy as np, soundfile as sf
CUT = {}   # line id → keep this many seconds, then a 40 ms fade ("Let's test it." needed it; its replacement doesn't)
VD = sys.argv[1]
for k, keep in CUT.items():
    p = os.path.join(VD, k + '.wav'); x, sr = sf.read(p, dtype='float32'); n = int(keep * sr)
    if len(x) <= n: continue
    x = x[:n].copy(); f = int(.04 * sr); x[-f:] *= np.linspace(1, 0, f)
    pad = np.zeros(int(.12 * sr), np.float32); sf.write(p, np.concatenate([x, pad]), sr); print('trimmed', k, f'{(n + len(pad)) / sr:.2f}s')
