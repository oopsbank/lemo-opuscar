# Score for "Flatty": pizzicato + xylophone, playful (C major, 112 BPM) → a sleepy night version → wide awake for the boast →
# a harp sweep for the sunrise, cut dead by the power cut → lazy noon pizz over a low drone → rising strings and a quickening pulse
# for the pressure → frantic xylophone for the pinball fall → one silent beat → (BOOM is foley) → a warm xylophone note and soft strings
# for the truth, vibraphone on each stacking click → cheerful brass for the rebirth → the theme again, cut dead on the stare.
# Writes $OUT/score.wav. Run with LIB=<library root> OUT=<folder>.
import os, sys, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); OUT = os.environ.get('OUT', os.path.join(os.path.dirname(__file__), '..', 'out'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR

S.seed(9)
DUR = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'story.json')))['dur']
B = 60 / 112
ev = []
def n(t, inst, p, d, v, pan=0): ev.append((t, inst, p, d, v, pan, 1))

CH = {'C': ['C3', 'G3', 'E4'], 'F': ['F2', 'C3', 'A3'], 'G': ['G2', 'D3', 'B3'], 'Am': ['A2', 'E3', 'C4'], 'Dm': ['D3', 'A3', 'F4']}
ARP = {'C': ['C5', 'E5', 'G5', 'E5'], 'F': ['F4', 'A4', 'C5', 'A4'], 'G': ['G4', 'B4', 'D5', 'B4'], 'Am': ['A4', 'C5', 'E5', 'C5'], 'Dm': ['D5', 'F5', 'A5', 'F5']}

def playful(t0, t1, prog, xy=.3, pizz=.28, busy=1, beat=B):
    t, i = t0, 0
    while t < t1 - 1e-6:
        c = prog[i % len(prog)]
        for b in range(4):
            tb = t + b * beat
            if tb >= t1: break
            n(tb, 'cellos_pizz', CH[c][0] if b % 2 == 0 else CH[c][1], beat, pizz * (1 if b == 0 else .7), -.25)
            for k in range(2 if busy else 1):
                tk = tb + k * beat / 2
                if tk >= t1: break
                n(tk, 'xylophone', ARP[c][(b * 2 + k) % 4], beat / 2, xy * (1 if k == 0 else .7), .25)
            if busy and b in (1, 3): n(tb, 'violins_pizz', CH[c][2], beat / 2, pizz * .6, .1)
        t += 4 * beat; i += 1

# 0 – 2.05: the hook — a low drone and a rising tremolo under the creaking (cut by the burst)
n(0.0, 'contrabass', 'C2', 2.1, .45, -.1); n(0.0, 'cellos', 'C3', 2.1, .35, -.2)
n(0.0, 'violins_trem', 'G4', 1.0, .2, .25); n(1.0, 'violins_trem', 'G#4', 1.05, .26, .25)
# 4.3 – 11.1: the sleeping city, soft and slow, glockenspiel twinkles
playful(4.35, 11.1, ['C', 'Am', 'F', 'G'], xy=.18, pizz=.16, busy=0, beat=B * 1.25)
for k, p in enumerate(['E6', 'G6', 'C7', 'G6', 'E6', 'C7']): n(4.6 + k * 1.1, 'glockenspiel', p, .8, .1, .4 - k * .12)
# 11.1 – 20: awake, cheeky
playful(11.15, 20.0, ['C', 'F', 'G', 'C'], xy=.3, pizz=.28, busy=1)
# 20 – 21: the timelapse — a harp sweep up; the power cut kills it
for k, p in enumerate(['C3', 'E3', 'G3', 'C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6']): n(20.05 + k * .09, 'harp', p, .9, .28, -.3 + k * .06)
# 21.6 – 28: hot, lazy noon over a low drone that grows
playful(21.7, 28.0, ['F', 'C', 'F', 'G'], xy=.16, pizz=.2, busy=0, beat=B * 1.4)
n(24.0, 'contrabass', 'C2', 4.1, .3, -.1); n(26.0, 'cellos', 'C3', 2.1, .22, -.2)
# 28 – 36: the pressure — strings climb, a pulse quickens
for t0, p, v in [(28.0, 'C2', .38), (30.0, 'C#2', .42), (32.0, 'D2', .48), (34.0, 'D#2', .55)]:
    n(t0, 'contrabass', p, 2.05, v, -.1); n(t0, 'cellos', p.replace('2', '3'), 2.05, v * .8, -.2)
for t0, p in [(28.5, 'G4'), (30.5, 'G#4'), (32.5, 'A4'), (34.5, 'A#4')]: n(t0, 'violins_trem', p, 1.95, .22, .25)
tk, iv = 28.2, .62
while tk < 36.0: n(tk, 'timpani', 'C2', .5, .16 + (tk - 28) * .02, 0); tk += iv; iv = max(.28, iv * .95)
# 36 – 42: the pinball fall — a frantic xylophone run over fast pizzicato
RUN = ['C5', 'D5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5']
t = 36.2
while t < 42.0: n(t, 'xylophone', RUN[int((t - 36.2) / (B / 4)) % len(RUN)], B / 4, .22, .25); t += B / 4
playful(36.2, 42.0, ['C', 'G', 'Am', 'G'], xy=0, pizz=.3, busy=1, beat=B * .8)
# 42 – 44.85: tension again, then a silent beat before the BOOM
n(42.1, 'contrabass', 'C2', 2.75, .45, -.1); n(42.1, 'cellos', 'C3', 2.75, .35, -.2); n(42.6, 'violins_trem', 'B4', 2.25, .25, .25)
# 48 – 56: the truth — one warm xylophone note, soft strings; vibraphone on each stacking click
n(48.4, 'xylophone', 'C5', 1.5, .32, 0); n(48.42, 'vibraphone', 'C4', 3, .2, 0)
n(48.6, 'violas', 'E3', 7.2, .19, -.2); n(48.6, 'cellos', 'C3', 7.2, .21, .2); n(51.0, 'violins', 'G4', 5, .12, .1)
for k in range(8): n(49.0 + k * B * 1.5, 'vibraphone', ['C5', 'E5', 'G5', 'E5', 'F5', 'A5', 'G5', 'D5'][k], B * 1.4, .16, .15 - k * .04)
for t0, p in [(53.55, 'C5'), (54.17, 'E5'), (54.79, 'G5'), (55.41, 'C6')]: n(t0, 'vibraphone_hard', p, 1.2, .3, .1)
# 56 – 65: the rebirth — cheerful brass, bouncing pizzicato
FAN = [('C4', 'E4', 'G4'), ('F4', 'A4', 'C5'), ('G4', 'B4', 'D5'), ('C4', 'E4', 'G4')]
for k in range(16):
    t0 = 56.05 + k * B; ch = FAN[(k // 4) % 4]
    if t0 > 64.9: break
    for j, p in enumerate(ch): n(t0, ['horn', 'trumpet', 'trumpet'][j], p, B * .55, .22 if k % 4 == 0 else .14, -.2 + j * .2)
    n(t0, 'tuba_stac', {'C4': 'C2', 'F4': 'F2', 'G4': 'G2'}[ch[0]], B * .5, .3, 0)
MEL = [('E5', 1), ('G5', .5), ('C6', .5), ('B5', 1), ('G5', 1), ('A5', .5), ('B5', .5), ('C6', 2), ('G5', 1), ('E5', 1), ('D5', 1), ('C5', 2)]
t = 60.4
for p, d in MEL:
    if t > 64.9: break
    n(t, 'trumpet', p, d * B * .9, .26, .1); t += d * B
# 65 – 68.3: the theme again; cut dead on the stare
playful(65.05, 68.3, ['C', 'F', 'G', 'C'], xy=.3, pizz=.28, busy=1)

mix = S.render(ev, dur=DUR + .3)
mix = S.room(mix, size=.45, mix=.18)
tt = np.arange(len(mix)) / SR
gate = np.ones_like(tt)
gate *= np.where((tt >= 2.05) & (tt < 4.3), 0, 1)                     # the burst and the freeze: silence under the foley
gate *= np.where((tt >= 21.0) & (tt < 22.0), np.clip(1 - (tt - 21.0) / .04, 0, 1) + np.clip((tt - 21.7) / .3, 0, 1), 1)   # the power cut kills the music
gate *= np.where((tt >= 44.85) & (tt < 48.0), 0, 1)                   # the silent beat, then the BOOM and the fizz
gate *= np.where(tt >= 68.3, np.clip(1 - (tt - 68.3) / .04, 0, 1), 1)  # cut dead on the stare
mix *= gate[:, None]
os.makedirs(OUT, exist_ok=True)
sf.write(os.path.join(OUT, 'score.wav'), mix.astype(np.float32), SR)
print('score →', os.path.join(OUT, 'score.wav'), f'{len(mix) / SR:.1f}s')
