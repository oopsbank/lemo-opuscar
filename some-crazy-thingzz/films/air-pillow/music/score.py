# Score for "Air Pillow" (60 s; Toon on Set): a 120 BPM comedy band of sampled instruments (VSCO 2 CE + VCSL + FreePats, CC0).
# Ukulele, pizzicato, tuba, marimba. It stops dead before each punchline and never resolves (the film loops):
# 0.5 a bouncy party riff → silence inside the bag (only its echo) → a determined tuba march for "I'll fix it", the party wide and the squash
# montage (stabs on the three PFFFTs) → a proud march under the lunchbox → the bumpy wagon polka → "ta-da" and the party tune → the DJ's
# scratch kills it (16.7) → silence through the tears and WRONG → the channel's "Actually…" sting (20.95) → a curious marimba bed →
# Gus's bassoon "hm?" → the fair test → a drum roll (in mix.py) under the slide that stops dead at the THUD → a little fanfare → a light
# marimba/harp bed under the explanation, glock shimmer on the x-ray, a drooping bassoon and a xylophone snap for "1 month later" →
# no music for the answer (44.55–50.0) → the tuba lumbers in with the giant bag → silence for "greedy" (the rimshot is foley) →
# the party tune again (55.25), mellow, cut by the pop. mix.py also drops it for 0.25 s before every hit.
# Writes $OUT/score.wav. Run with LIB=<library root> OUT=<folder>.
import os, sys, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); OUT = os.environ.get('OUT', os.path.join(os.path.dirname(__file__), '..', 'out'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR

S.seed(47)
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUR = json.load(open(os.path.join(D, 'story.json')))['dur']
B = .5
ev = []
def n(t, inst, p, d, v, pan=0, g=1): ev.append((t, inst, p, d, v, pan, g))
CH = {'C': ('C2', ['C4', 'E4', 'G4', 'C5']), 'F': ('F1', ['C4', 'F4', 'A4', 'C5']), 'G': ('G1', ['D4', 'G4', 'B4', 'D5']), 'Am': ('A1', ['C4', 'E4', 'A4', 'C5']),
      'G7': ('G1', ['D4', 'F4', 'B4', 'D5']), 'Dm': ('D2', ['D4', 'F4', 'A4', 'D5']), 'E7': ('E2', ['D4', 'E4', 'G#4', 'B4'])}
up = lambda r: r[:-1] + str(int(r[-1]) + 1)

def strum(t, ch, v=.5, down=True, pan=.25):
    _, notes = CH[ch]
    for k, p in enumerate(notes if down else notes[::-1]): n(t + k * .012, 'ukulele', p, .3, v * (1 - .08 * k), pan)
def uke(t0, t1, prog, v=.55, beats=4):
    """island strum: down, down-up, up-down-up per bar (eighths), chord per bar"""
    pat = [(0, 1, 1), (1, 1, .7), (1.5, 0, .5), (2.5, 0, .55), (3, 1, .7), (3.5, 0, .5)]
    bar, t = 0, t0
    while t < t1 - 1e-6:
        ch = prog[bar % len(prog)]
        for b, dn, a in pat:
            tt = t + b * B
            if tt < t1 - 1e-6: strum(tt, ch, v * a, dn)
        t += beats * B; bar += 1
def oompah(t0, t1, prog, v=.6, step=B):
    t, i = t0, 0
    while t < t1 - 1e-6:
        root, chord = CH[prog[(i // 4) % len(prog)]]
        if i % 2 == 0: n(t, 'tuba_stac', root if (i // 2) % 2 == 0 else up(root), .25, v * .85, -.1)
        else:
            for k, p in enumerate(chord[:3]): n(t + k * .008, 'violins_pizz', p, .18, v * .4, .25)
        t += step; i += 1
def melody(t0, notes, inst, v, pan=0, dur=.22):
    t = t0
    for p, d in notes:
        if p: n(t, inst, p, dur if d < 1 else d * B * .9, v, pan)
        t += d * B

# —— 0.5–1.5: the bouncy party riff (C major), cut when we go inside the bag ——
uke(.5, 1.5, ['C'], .5)
n(.5, 'contrabass_pizz', 'C2', .3, .5, -.15); n(1.0, 'contrabass_pizz', 'G1', .3, .45, -.15)
melody(.5, [('E5', .5), ('G5', .5), ('C6', .5), ('G5', .5)], 'xylophone', .34, .3)
# —— 1.5–3.0: inside the bag: silence (the plink and its echo are foley) ——
# —— 3.0: the angry tuba "bwomp", then a determined march (C → G7) under "It's a scam! I'll fix it.", the party wide and the squash montage ——
n(3.02, 'tuba', 'C2', .55, .9, 0); n(3.02, 'trombone', 'Gb2', .5, .55, .1)
oompah(3.5, 7.95, ['C', 'G7', 'C', 'G7', 'F', 'C', 'G7', 'C'], v=.62)
for t, (a, b) in [(5.3, ('C3', 'G2')), (6.3, ('E3', 'B2')), (7.3, ('G3', 'D3'))]:   # stabs with each PFFFT, each higher
    n(t, 'trombone_stac', a, .25, .6, .1); n(t, 'trumpet_stac', up(a), .2, .45, -.1); n(t, 'timpani', b, .5, .55, 0)
melody(4.0, [('G4', .5), ('C5', .5), ('E5', 1), ('D5', .5), ('G4', .5), ('B4', 1), ('C5', .5), ('E5', .5), ('G5', 1)], 'clarinet_stac', .38, -.25)
# —— 7.95–10.55: the proud march under the lunchbox; a cymbal on the CLACK (9.30), glock for the twins' yay ——
oompah(7.95, 10.55, ['C', 'F', 'G7', 'C'], v=.6)
melody(8.0, [('C5', 1), ('E5', .5), ('G5', .5), ('C6', 1), ('G5', 1), ('A5', .5), ('G5', .5), ('E5', 1), ('C5', 1)], 'trumpet_stac', .32, .1)
n(9.55, 'crash', None, None, .3, .2)
for k, p in enumerate(['C6', 'E6', 'G6']): n(9.8 + k * .06, 'glockenspiel', p, .5, .3, .25)
# —— 10.55–12.5: the bumpy wagon polka (double-time tuba, xylophone runs); dead stop on the crack insert ——
oompah(10.55, 11.1, ['C', 'G7'], v=.64, step=B / 2)
oompah(11.4, 12.45, ['C', 'G7', 'C', 'F'], v=.64, step=B / 2)
for k, t in enumerate(np.arange(10.58, 11.05, .125)): n(t, 'xylophone', ['C5', 'E5', 'G5', 'E5'][k % 4], .1, .3, .3)
for k, t in enumerate(np.arange(11.42, 12.4, .125)): n(t, 'xylophone', ['G5', 'E5', 'C5', 'E5', 'F5', 'D5', 'B4', 'D5'][k % 8], .1, .3, .3)
# —— 12.5–16.7: "ta-da!" and the party tune (the DJ's), killed by the scratch at 16.7 ——
for p in ['C4', 'E4', 'G4']: n(12.85, 'trumpet', p, .18, .55, 0)
for p in ['C4', 'E4', 'G4', 'C5']: n(13.03, 'trumpet', p, .45, .55, 0)
uke(12.95, 16.7, ['C', 'Am', 'F', 'G7'], .46)
for k, t in enumerate(np.arange(12.95, 16.7, B)): n(t, 'contrabass_pizz', CH[['C', 'Am', 'F', 'G7'][(k // 4) % 4]][0], .3, .45 if k % 2 == 0 else .3, -.15)
for k, t in enumerate(np.arange(12.95, 16.7, B / 2)):
    if k % 2: n(t, 'shaker', None, None, .14, .3)
melody(13.45, [('E5', .5), ('G5', .5), ('A5', .5), ('G5', .5), ('E5', 1), ('C5', 1), ('D5', .5), ('E5', .5), ('C5', 1), ('A4', 1), ('G4', 2)], 'marimba', .32, -.2)
# —— 16.7–20.8: silence (the tears, the sneeze, WRONG) ——
# —— 20.95: the "Actually…" sting (bassoon + bells) ——
n(20.77, 'bassoon_stac', 'G2', .2, .7, -.1); n(20.97, 'bassoon_stac', 'D3', .3, .7, -.1)
n(20.97, 'glockenspiel', 'D6', .6, .5, .25); n(20.97, 'vibraphone', 'G4', .8, .5, .1); n(20.97, 'xylophone', 'G5', .4, .4, -.2); n(20.97, 'sus_cymbal', 'bell', .8, .2, .1)
# —— 21.7–29.6: a light, curious bed under Nana (marimba + pizz bass); the pat; Gus's bassoon "hm?" (24.82); the test ——
for k, t in enumerate(np.arange(21.7, 24.75, B)):
    n(t, 'marimba', ['G4', 'B4', 'D5', 'B4'][k % 4], .25, .24, .2)
    if k % 2 == 0: n(t, 'contrabass_pizz', ['G1', 'C2'][(k // 2) % 2], .4, .36, -.15)
n(22.95, 'glockenspiel', 'G6', .4, .26, .3)   # the pat on the pillow
n(24.82, 'bassoon', 'F3', .14, .55, -.1); n(24.98, 'bassoon', 'A3', .22, .55, -.1)
for k, t in enumerate(np.arange(25.5, 29.6, B)):
    n(t, 'marimba', ['C5', 'E5', 'G5', 'E5'][k % 4], .25, .22, .2)
    if k % 2 == 0: n(t, 'contrabass_pizz', ['C2', 'G1'][(k // 2) % 2], .4, .34, -.15)
n(27.3, 'trombone_stac', 'C3', .25, .5, .1); n(27.3, 'timpani', 'G2', .5, .5, 0)   # the squeeze
# —— 29.6–32.85: the drum roll is foley (mix.py); a tension pedal under it, cut dead at the THUD ——
for t in np.arange(29.6, 32.75, 1.0): n(t, 'contrabass', 'G1', .95, .3, -.1)
n(31.0, 'violins_trem', 'G5', 1.8, .14, .2)
# —— 33.35: a tiny fanfare for the bounce; 35.15–44.55: a light bed under the explanation; shimmer on the x-ray; the proof ——
for k, p in enumerate(['C5', 'E5', 'G5', 'C6']): n(33.35 + k * .09, 'xylophone', p, .2, .36, .2)
for k, t in enumerate(np.arange(35.15, 41.55, B)):
    ch = ['C', 'C', 'Am', 'Am', 'F', 'F', 'G', 'G'][k % 8]; root, chord = CH[ch]
    n(t, 'harp', chord[k % 4], .6, .26, .2)
    if k % 2 == 0: n(t, 'contrabass_pizz', root, .4, .3, -.15)
    if k % 4 == 1: n(t, 'marimba', up(chord[1]), .3, .2, -.1)
for k, p in enumerate(['G5', 'C6', 'E6', 'G6', 'C7', 'E7']): n(38.6 + k * .08, 'glockenspiel', p, .8, .3, .3)
n(38.6, 'vibraphone_bowed', 'C5', 2.5, .3, 0); n(38.6, 'vibraphone_bowed', 'G5', 2.5, .26, .2)
for k, p in enumerate(['C5', 'D5', 'E5', 'G5', 'A5', 'C6']): n(41.6 + k * .05, 'harp', p, .5, .26, .2)   # "1 month later"
n(42.5, 'bassoon', 'Ab3', .25, .5, -.1); n(42.8, 'bassoon', 'G3', .25, .5, -.1); n(43.1, 'bassoon', 'Gb3', .5, .5, -.1)   # the AIR chip tastes stale: a sour droop
for k, p in enumerate(['G5', 'C6', 'E6', 'G6']): n(44.12 + k * .06, 'xylophone', p, .2, .34, .2)   # SNAP: crunchy
# —— 44.55–50.0: no music (the answer: birds and a breeze only) ——
# —— 50.0–52.8: the tuba lumbers in with the giant bag ——
melody(50.1, [('C2', 1), ('G1', 1), ('C2', 1), ('E2', 1)], 'tuba_stac', .6, 0, .35)
for t in np.arange(50.1, 52.7, B): n(t + B / 2, 'woodblock', 'a', None, .2, .3)
# —— 52.8–55.25: silence for "greedy" (the rimshot is foley) ——
# —— 55.25–60: the party tune again; mellow under the pillow; no cadence: cut by the pop (59.6) ——
uke(55.25, 59.6, ['C', 'Am', 'F', 'G7'], .46)
for k, t in enumerate(np.arange(55.25, 59.6, B)): n(t, 'contrabass_pizz', CH[['C', 'Am', 'F', 'G7'][(k // 4) % 4]][0], .3, .45 if k % 2 == 0 else .3, -.15)
for k, t in enumerate(np.arange(55.25, 57.1, B / 2)):
    if k % 2: n(t, 'shaker', None, None, .14, .3)
melody(55.6, [('E5', .5), ('G5', .5), ('A5', .5), ('G5', .5), ('E5', 1), ('C5', 1), ('D5', .5), ('E5', .5)], 'marimba', .28, -.2)
melody(57.6, [('C6', 1), ('B5', 1), ('A5', 1), ('G5', 2)], 'glockenspiel', .2, .3, .6)

mix = S.render(ev, dur=DUR + .3)
def cut(a, b):
    i, j = int(a * SR), int(b * SR); f = int(.012 * SR)
    mix[i:i + f] *= np.linspace(1, 0, f)[:, None]; mix[i + f:j] = 0
mix = S.room(mix, size=.25, mix=.12)
cut(1.5, 3.0)        # inside the bag
cut(11.1, 11.4)      # the crack insert
cut(16.7, 20.75)     # the scratch kills the party tune; silence through WRONG
cut(32.83, 33.3)     # the dead stop at the THUD
cut(44.55, 50.0)     # the answer
cut(52.8, 55.25)     # greedy
cut(59.6, DUR + .3)  # the loop cut: no tail
os.makedirs(OUT, exist_ok=True)
sf.write(os.path.join(OUT, 'score.wav'), mix.astype(np.float32), SR)
print('score →', os.path.join(OUT, 'score.wav'), f'{len(mix) / SR:.1f}s')
