# Score for "The Green Rush" (45.7 s cut; Toon on Set): a 120 BPM comedy band of sampled instruments (VSCO 2 CE + VCSL, CC0).
# 0.5 tense pizzicato ostinato → panic polka after the scratch (3.9–7.95) with a rising DUN on each ripped box → a heavenly organ + bells
# when the shelf lamp comes on over the last green tube (8.35) → double-time polka for the race (10.05–11.15) → a snare roll and timpani
# under the tug that stop dead before SPLAT (12.6) → silence through WRONG → the channel's "Actually…" sting (14.35) → a light curious bed
# under Nana (15.55–17.3) → the factory groove (marimba + woodblock clockwork, 17.4–25.85) → chaos (25.85–27.1) → wah-wah-wahhh →
# the groove back, glock on every beep (27.9–30.15) → silence for the answer (30.2–35.3) → a gentle harp/marimba bed, no cadence, cut at the loop.
# Writes $OUT/score.wav. Run with LIB=<library root> OUT=<folder>.
import os, sys, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); OUT = os.environ.get('OUT', os.path.join(os.path.dirname(__file__), '..', 'out'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio import sampler as S
from core.audio.sfx import SR

S.seed(31)
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUR = json.load(open(os.path.join(D, 'story.json')))['dur']
B = .5
ev = []
def n(t, inst, p, d, v, pan=0, g=1): ev.append((t, inst, p, d, v, pan, g))
CH = {'Dm': ('D2', ['D4', 'F4', 'A4']), 'A7': ('A1', ['C#4', 'E4', 'G4']), 'Gm': ('G1', ['D4', 'G4', 'Bb4']), 'Bb': ('Bb1', ['D4', 'F4', 'Bb4']),
      'D': ('D2', ['D4', 'F#4', 'A4']), 'G': ('G1', ['D4', 'G4', 'B4']), 'A': ('A1', ['C#4', 'E4', 'A4']), 'Em': ('E2', ['E4', 'G4', 'B4'])}
up = lambda r: r[:-1] + str(int(r[-1]) + 1)

def polka(t0, t1, prog, v=.7, step=B):
    """oom-pah: tuba on the beat (root / fifth), pizz chord + snare on the off-beat"""
    t, i = t0, 0
    while t < t1 - 1e-6:
        root, chord = CH[prog[(i // 4) % len(prog)]]
        if i % 2 == 0: n(t, 'tuba_stac', root if (i // 2) % 2 == 0 else up(root), .25, v * .85, -.1)
        else:
            for k, p in enumerate(chord): n(t + k * .008, 'violins_pizz', p, .18, v * .42, .25)
            n(t, 'snare', 'off', None, v * .26, .1)
        t += step; i += 1
def groove(t0, t1, v=.7, prog=('D', 'G', 'A', 'D')):
    for k, t in enumerate(np.arange(t0, t1 - 1e-6, B / 2)):
        n(t, 'woodblock', 'abca'[k % 4], None, v * (.3 if k % 2 == 0 else .18), .35)
        ch = prog[(k // 8) % len(prog)]; root, chord = CH[ch]
        if k % 2 == 0: n(t, 'marimba', (chord + [up(chord[0])])[(k // 2) % 4].replace('4', '5'), .22, v * .36, .15)
        if k % 4 == 0: n(t, 'contrabass_pizz', root, .35, v * .58, -.15)
        if k % 8 == 6: n(t, 'claves', None, None, v * .28, -.3)

# —— 0.5–3.75: tense pizzicato ostinato (D minor) ——
for k, t in enumerate(np.arange(.5, 3.7, B / 2)):
    n(t, 'violins_pizz', ['D4', 'D4', 'F4', 'D4', 'E4', 'D4', 'C#4', 'D4'][k % 8], .12, .48 + .14 * (k % 2 == 0), .2)
    if k % 2 == 0: n(t, 'contrabass_pizz', 'D2', .3, .52, -.15)
n(.5, 'sus_cymbal', 'roll', 3.1, .16, 0)
# —— 3.95–9.45: panic polka (the scratch at 3.75 is foley); a rising DUN on each ripped box ——
polka(3.95, 9.45, ['Dm', 'A7', 'Dm', 'A7', 'Gm', 'Dm', 'A7', 'Dm'], v=.7)
for b, p, d in [(0, 'A5', .5), (1, 'F5', .5), (1.5, 'D5', .5), (2, 'E5', .5), (2.5, 'C#5', .5), (3, 'A4', 1)]:
    n(4.35 + b * B, 'clarinet_stac', p, d * B, .46, -.25)
for k, (t, p) in enumerate([(5.55, 'D3'), (6.2, 'A3')]):
    n(t, 'tuba_stac', p.replace('3', '2'), .3, .85, 0); n(t, 'timpani', ['D3', 'A2'][k], .5, .7, 0); n(t, 'trombone_stac', p, .3, .6, .1)
# —— 9.8: the heavenly chord as the lamp comes on over the last tube ——
for p in ['D4', 'F#4', 'A4', 'D5']: n(9.8, 'organ_soft', p, .95, .38, 0)
for p in ['D5', 'A5']: n(9.8, 'vibraphone_bowed', p, .9, .36, .2)
for k, p in enumerate(['A5', 'D6', 'F#6', 'A6', 'D7']): n(9.8 + k * .07, 'glockenspiel', p, .7, .34, .25)
# —— 10.75–11.85: double-time polka for the race ——
polka(10.75, 11.85, ['Dm', 'A7'], v=.74, step=B / 2)
for k, p in enumerate(['D5', 'E5', 'F5', 'G5', 'A5', 'Bb5', 'C#6', 'D6']): n(10.8 + k * .13, 'piccolo', p, .1, .36, -.2)
# —— 11.85–13.3: the tug: a snare roll and timpani that build, then a dead stop ——
n(11.9, 'gran_cassa', 'hit', None, .6, 0)
for t in np.arange(12.2, 13.25, .2): n(t, 'snare', 'roll', .21, .25 + .45 * (t - 12.2) / 1.05, 0)
for k, t in enumerate(np.arange(12.2, 13.25, B / 2)): n(t, 'timpani', ['D2', 'Eb2', 'E2', 'F2', 'F#2'][min(4, k)], .3, .5 + .08 * k, 0)
# —— 15.25: the "Actually…" sting (bassoon + bells) ——
n(15.17, 'bassoon_stac', 'E3', .2, .7, -.1); n(15.37, 'bassoon_stac', 'B3', .3, .7, -.1)
n(15.37, 'glockenspiel', 'B6', .6, .5, .25); n(15.37, 'vibraphone', 'E5', .8, .5, .1); n(15.37, 'xylophone', 'E6', .4, .4, -.2); n(15.37, 'sus_cymbal', 'bell', .8, .2, .1)
# —— 16.65–18.6: a light, curious bed under Nana ——
for k, t in enumerate(np.arange(16.7, 18.55, B)):
    n(t, 'marimba', ['D5', 'F#5', 'A5', 'F#5'][k % 4], .25, .24, .2)
    if k % 2 == 0: n(t, 'contrabass_pizz', ['D2', 'G1'][(k // 2) % 2], .4, .38, -.15)
for k, p in enumerate(['A5', 'B5', 'C#6', 'D6']): n(18.3 + k * .07, 'xylophone', p, .1, .33, .2)   # into the whip
# —— 18.75–29.0: the factory groove ——
groove(18.75, 27.55, .68, ('D', 'G', 'A', 'D'))
n(27.6, 'bassoon', 'F3', .12, .55, -.1); n(27.72, 'bassoon', 'A3', .18, .55, -.1)   # Gus's "hm?"
groove(28.0, 29.0, .45, ('A',))
# —— 29.0–30.3: chaos: chromatic runs, a timpani roll, brass stabs ——
for k, t in enumerate(np.arange(29.0, 30.15, .1)): n(t, 'xylophone', S.name(S.midi('C5') + (k * 5) % 19), .08, .34, (-1) ** k * .3)
for t in np.arange(29.15, 30.15, .17): n(t, 'timpani', 'D2', .22, .5, 0)
for t, ps in [(29.45, ['C4', 'F#4']), (29.75, ['C#4', 'G4']), (30.05, ['D4', 'G#4'])]:
    for p in ps: n(t, 'trumpet_stac', p, .15, .5, 0)
# —— 30.4: wah-wah-wahhh under "No square? A crooked mess!" ——
for t, p, d in [(30.4, 'Bb3', .22), (30.65, 'A3', .22), (30.9, 'Ab3', .22), (31.15, 'G3', .5)]: n(t, 'trombone', p, d, .55, .1)
# —— 32.1–34.4: the groove back, tighter; glock on every beep ——
groove(32.2, 34.4, .62, ('D', 'Em', 'A', 'D'))
for i in range(5): n(32.1 + i * .5 + .2, 'glockenspiel', ['D6', 'F#6', 'A6', 'B6', 'D7'][i], .3, .3, .25)
# —— 34.45–40.75: no music (the answer) ——
# —— 40.75–45.62: gentle harp + marimba, warm, no final cadence (ends on A into the loop cut) ——
for k, t in enumerate(np.arange(40.8, 45.62, B)):
    ch = ['D', 'D', 'G', 'G', 'D', 'D', 'A', 'A', 'A', 'A'][k % 10]; root, chord = CH[ch]
    n(t, 'harp', (chord + [up(chord[0])])[k % 4], .6, .32, .2)
    if k % 2 == 0: n(t, 'contrabass_pizz', root, .4, .36, -.15)
    if k % 4 == 1: n(t, 'marimba', up(chord[1]), .3, .24, -.1)
n(43.45, 'glockenspiel', 'A6', .6, .38, .3)   # the wink

mix = S.render(ev, dur=DUR + .3)
def cut(a, b):
    i, j = int(a * SR), int(b * SR); f = int(.012 * SR)
    mix[i:i + f] *= np.linspace(1, 0, f)[:, None]; mix[i + f:j] = 0
mix = S.room(mix, size=.25, mix=.12)
cut(13.28, 15.15)     # the dead stop before SPLAT, through WRONG, until the sting
cut(34.4, 40.75)      # silence for the answer
cut(45.62, DUR + .3)  # the loop cut: no tail
os.makedirs(OUT, exist_ok=True)
sf.write(os.path.join(OUT, 'score.wav'), mix.astype(np.float32), SR)
print('score →', os.path.join(OUT, 'score.wav'), f'{len(mix) / SR:.1f}s')
