# Mix for "The Green Rush": voices (+ a few uncaptioned reaction sounds) + score (ducked ~8 dB under speech) + synthesised foley on the
# action + room beds (supermarket: fluorescent hum and far chatter; the lamp's buzz while the last tube is lit; the fridge hum under the answer;
# factory: machine hum and belt rattle). Reads $OUT/score.wav, $OUT/events.json (core/render/events.mjs), lines.json, extras.json and
# $OUT/voices, $OUT/extras; writes $OUT/mix.wav. Run with LIB=<library root> OUT=<folder>.
import os, sys, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); OUT = os.environ.get('OUT', os.path.join(os.path.dirname(__file__), 'out'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d
from core.audio.sfx import SR, add, t_, env_exp, noise, bp, lp, hp, norm, brown, whoosh, thump, pop, click, clack, ding, creak, limit, compress

D = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(OUT, 'events.json'))); DUR = E['dur']
rng = np.random.default_rng(7)
N = int((DUR + .3) * SR); buf = np.zeros((N, 2), np.float32)
FACTORY = (18.7, 34.45)

# —— voices: compressed, RMS-matched, placed at their `at`; the music ducks under them ——
score, sr = sf.read(os.path.join(OUT, 'score.wav'), dtype='float32'); assert sr == SR
duck = np.zeros(N, np.float32); vbuf = np.zeros((N, 2), np.float32)
PAN = {'gus': -.12, 'nana': .12, 'teen': .2, 'gym': -.2, 'mom': .1, 'kid': .15}
def place(L, vdir, rms=.16):
    v, vsr = sf.read(os.path.join(vdir, L['id'] + '.wav'), dtype='float32')
    if v.ndim > 1: v = v.mean(1)
    if vsr != SR: v = resample_poly(v, SR, vsr).astype(np.float32)
    v = hp(v, 90); v = compress(v / (np.abs(v).max() + 1e-9) * .9, thr=.22, ratio=3.2)
    v = v / (np.sqrt(np.mean(v[np.abs(v) > .02] ** 2)) + 1e-9) * rms
    if L['who'] == 'gus' and L['id'] == 'g3': v *= .75   # the whisper
    add(vbuf, v, L['at'], 1.0, PAN.get(L['who'], 0))
    s0 = int(L['at'] * SR); duck[s0:s0 + len(v)] = 1
for L in json.load(open(os.path.join(D, 'lines.json'))): place(L, os.path.join(OUT, 'voices'))
for L in json.load(open(os.path.join(D, 'extras.json'))): place(L, os.path.join(OUT, 'extras'), .12)
duck = np.clip(uniform_filter1d(duck, int(.25 * SR)) * 1.6, 0, 1)
mg = 10 ** (-8 * duck / 20)
add(buf, score[:, 0] * mg[:len(score)], 0, .9, -1); add(buf, score[:, 1] * mg[:len(score)], 0, .9, 1)

# —— foley (synthesised) ——
def env(d, a=.005, r=.05): tt = t_(d); return np.minimum(1, tt / max(a, 1e-4)) * np.minimum(1, (d - tt) / max(r, 1e-4)).clip(0)
def sweep(f0, f1, d, shape='sin', vib=0, vf=6):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d) * (1 + vib * np.sin(2 * np.pi * vf * tt)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if shape == 'sin' else np.sign(np.sin(ph)) * .6 + np.sin(ph) * .4 if shape == 'sq' else (2 * ((ph / (2 * np.pi)) % 1) - 1)
def metal(fs, d=1.2, tau=.35):
    tt = t_(d); return norm(sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / (tau * (1.2 - .15 * i))) for i, (f, a) in enumerate(fs)) + lp(noise(d), 4000) * env_exp(d, .02) * .6)
def clang(): return metal([(523, 1), (1307, .7), (2141, .5), (3712, .35), (811, .5)], 1.0, .3)
def boxes():
    x = np.zeros(int(.7 * SR))
    for k in range(5):
        d = .12; b = lp(noise(d), 700 + 300 * k) * env_exp(d, .025) + np.sin(2 * np.pi * (120 + 30 * k) * t_(d)) * env_exp(d, .03) * .6
        i = int((.05 + k * .11 + rng.random() * .04) * SR); x[i:i + len(b)] += b * (1 - k * .12)
    return norm(x)
def ting(): tt = t_(.5); return norm((np.sin(2 * np.pi * 1760 * tt) * env_exp(.5, .12) + .7 * np.sin(2 * np.pi * 2637 * tt) * env_exp(.5, .1) * (tt > .09)))
def plink(): tt = t_(.25); return norm(np.sin(2 * np.pi * 2200 * (1 - .3 * tt) * tt) * env_exp(.25, .05))
def scratch():
    d = .45; tt = t_(d); c = 1500 + 1200 * np.sin(2 * np.pi * 5 * tt) * np.exp(-tt * 2); x = np.zeros(len(tt)); nz = noise(d)
    for k in range(0, len(tt), 256): seg_ = nz[k:k + 512]; x[k:k + len(seg_)] += bp(seg_, max(200, c[k] * .6), c[k] * 1.4)[:len(x[k:k + 512])] * np.hanning(len(seg_))
    return norm(x * env(d, .01, .1))
def rip():
    d = .35; x = bp(noise(d), 900, 6000) * (.5 + .5 * (rng.random(int(d * SR)) > .7)); return norm(x * env(d, .005, .08) * (1 + 2 * np.exp(-t_(d) / .05)))
def boing(): d = .55; tt = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(180 + 120 * np.sin(2 * np.pi * 14 * tt) * np.exp(-tt * 5)) / SR) * env_exp(d, .25))
def flicker():
    d = .45; tt = t_(d); g = (np.sin(2 * np.pi * 9 * tt + 2 * np.sin(2 * np.pi * 3 * tt)) > .2).astype(float)
    x = (np.sign(np.sin(2 * np.pi * 120 * tt)) * .4 + bp(noise(d), 2000, 6000) * .3) * g
    return norm(lp(x, 5000) * env(d, .005, .05))
def lampbuzz(d): tt = t_(d); return lp(np.sign(np.sin(2 * np.pi * 120 * tt)) * .5 + np.sin(2 * np.pi * 240 * tt) * .3, 1800) * (1 + .1 * np.sin(2 * np.pi * .7 * tt))
def vrrm(d=.7): return norm(lp(sweep(140, 360, d, 'saw'), 2500) * env(d, .05, .15))
def rattle(d):
    x = np.zeros(int(d * SR))
    for t in np.arange(0, d, 1 / 15):
        c = clack(1.6 + rng.random() * .8, .5); i = int((t + rng.random() * .01) * SR); x[i:i + len(c)] += c[:len(x[i:i + len(c)])] * (.5 + .5 * rng.random())
    return norm(hp(x, 300))
def slide(d=.7): return norm(sweep(500, 1900, d) * env(d, .03, .1) + .2 * sweep(1000, 3800, d) * env(d, .03, .1))
def stretch(d=1.4): tt = t_(d); return norm(sweep(260, 900, d, 'saw') * (.6 + .4 * np.sin(2 * np.pi * 31 * tt)) * env(d, .1, .05)) * .8
def splat():
    d = .7; tt = t_(d); x = lp(noise(d), 1400) * env_exp(d, .08) * 1.2 + np.sin(2 * np.pi * 70 * tt) * env_exp(d, .06)
    for k in range(7): b = sweep(900 + 400 * rng.random(), 300, .06) * env_exp(.06, .015); i = int((.08 + rng.random() * .45) * SR); x[i:i + len(b)] += b * .4
    return norm(x)
def drip():
    x = np.zeros(int(1.4 * SR))
    for k, t in enumerate([0, .35, .62, 1.05]): b = sweep(1400, 600, .07) * env_exp(.07, .02); i = int(t * SR); x[i:i + len(b)] += b * (1 - k * .15)
    return norm(x)
def buzzer():
    d = .6; tt = t_(d); ph = 2 * np.pi * 110 * tt; x = np.sign(np.sin(ph)) + .5 * np.sign(np.sin(ph * 1.5))
    return norm(lp(x, 2500) * np.minimum(1, tt / .01) * np.minimum(1, (d - tt) / .05))
def crack(): d = .3; return norm(hp(noise(d), 2500) * (rng.random(int(d * SR)) > .85) * env_exp(d, .07))
def squeak():
    x = np.zeros(int(1.2 * SR))
    for k, t in enumerate([0, .4, .8]): b = sweep(2100, 2400, .14, vib=.03, vf=40) * env(.14, .02, .04); i = int(t * SR); x[i:i + len(b)] += b
    return norm(x)
def plop(): return norm(sweep(420, 140, .14) * env_exp(.14, .05))
def kachunk(): x = np.zeros(int(.4 * SR)); a = thump(1, 55); c = clack(.8, 1); x[:len(a)] += a[:len(x)]; i = int(.09 * SR); x[i:i + len(c)] += c[:len(x) - i] * .9; return norm(x)
def hiss(d=.9): return norm(hp(noise(d), 3000) * env(d, .05, .4))
def servo(d=.3): tt = t_(d); return norm(lp(np.sign(np.sin(2 * np.pi * (260 + 80 * tt / d) * tt)), 3000) * env(d, .01, .05)) * .6
def blip(f=1500, d=.07): return norm(np.sin(2 * np.pi * f * t_(d)) * env(d, .002, .02))
def beep(f=2000, d=.13): return norm((np.sign(np.sin(2 * np.pi * f * t_(d))) * .5 + np.sin(2 * np.pi * f * t_(d)) * .5) * env(d, .003, .02))
def squish(): d = .3; return norm(lp(noise(d), 900) * env(d, .02, .1) * (1 + np.sin(2 * np.pi * 18 * t_(d))))
def whirr(d=.4): return norm(lp(sweep(380, 760, d, 'saw'), 2200) * env(d, .03, .08)) * .7
def snip():
    x = np.zeros(int(.18 * SR)); a = hp(click(3.0, 1), 2000); x[:len(a)] += a[:len(x)]; i = int(.07 * SR); x[i:i + len(a)] += a[:len(x) - i] * .8; return norm(x)
def beepq(): x = np.zeros(int(.4 * SR)); a = beep(1500, .1); b = beep(2100, .12); x[:len(a)] += a; i = int(.16 * SR); x[i:i + len(b)] += b; return x
def spin(d=1.0): return norm(lp(sweep(300, 1600, d, 'saw'), 4000) * env(d, .05, .1)) * .7
def krunch():
    d = .3; x = lp(noise(d), 2500) * (rng.random(int(d * SR)) > .6) * env_exp(d, .08); th = thump(1, 80)[:len(x)]; x[:len(th)] += th * .5; return norm(x)
def splurt(): d = .5; tt = t_(d); return norm(lp(noise(d), 600) * (1 + np.sign(np.sin(2 * np.pi * (40 + 30 * tt) * tt))) * env(d, .01, .15))
def alarm(d): tt = t_(d); f = np.where((tt * 2) % 1 < .5, 880, 660); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, .02, .1))
def tok(): return norm(clack(1.4, 1))
def flash(): return norm(sweep(1800, 6500, .3) * env(.3, .01, .02) * .5) * .6
def squelch(): d = .35; return norm(lp(noise(d), 1200) * env(d, .03, .1) * (1 + np.sin(2 * np.pi * 25 * t_(d))))
def hum(d, f=55): tt = t_(d); return (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * 2 * f * tt) + .25 * np.sin(2 * np.pi * 3 * f * tt)) * (1 + .15 * np.sin(2 * np.pi * 1.3 * tt))

def cycle(e):   # one tube through the machine: the same clock as jobState() in main.js
    a, Dw, fast = e['t0'], e['dwell'], e.get('fast', 1)
    T1 = a + .6 / fast; T2 = T1 + .5 / fast; T3 = T2 + .5 / fast; T4 = T3 + Dw; T5 = T4 + .5 / fast
    add(buf, squish(), T1, .22, -.2)
    add(buf, whirr(min(.4, Dw * .35)), T3, .12, .1)
    add(buf, beep(), T3 + Dw * .42, .2, 0)
    add(buf, kachunk(), T3 + Dw * .55, .3, .1)
    add(buf, snip(), T3 + Dw * .8, .25, .15)
    add(buf, ding(), T5 + .35, .14, .3)

def hero(e):
    add(buf, whirr(.35), 24.27, .12, .1); add(buf, beep(), 24.95, .2, 0); add(buf, kachunk(), 26.0, .3, .1); add(buf, snip(), 26.53, .25, .15)

for e in E['ev']:
    t, ty = e['t'], e['type']
    if ty == 'clang': add(buf, clang(), t, .32, .2)
    elif ty == 'boxes': add(buf, boxes(), t, .3, .25)
    elif ty == 'whoosh': add(buf, whoosh(.3), t, .14, 0)
    elif ty == 'ting': add(buf, ting(), t, .14, .2)
    elif ty == 'pop': add(buf, pop(), t, .2, .15)
    elif ty == 'plink': add(buf, plink(), t, .14, .2)
    elif ty == 'scratch': add(buf, scratch(), t, .22, 0)
    elif ty == 'rip': add(buf, rip(), t, .26, (rng.random() - .5) * .4)
    elif ty == 'boing': add(buf, boing(), t, .22, -.1)
    elif ty == 'flicker': add(buf, flicker(), t, .12, .2)
    elif ty == 'vrrm': add(buf, vrrm(), t, .16, .3)
    elif ty == 'race': add(buf, rattle(2.3), t, .16, 0); add(buf, vrrm(2.3), t, .08, .2)
    elif ty == 'slide': add(buf, slide(), t, .1, -.2)
    elif ty == 'thud': add(buf, thump(1, 90), t, .3, 0)
    elif ty == 'thud3':
        x = np.zeros(int(.5 * SR))
        for k in range(3): th = thump(1, 85 + 10 * k); i = int(k * .08 * SR); x[i:i + len(th)] += th[:len(x) - i]
        add(buf, norm(x), t, .32, 0)
    elif ty == 'qbeep': add(buf, beep(2200, .1), t, .1, 0)
    elif ty == 'squish': add(buf, squish(), t, .22, -.2)
    elif ty == 'hero': hero(e)
    elif ty == 'stretch': add(buf, stretch(), t, .1, 0)
    elif ty == 'creak': add(buf, creak(), t, .2, 0); add(buf, stretch(1.4), t, .07, 0)
    elif ty == 'splat': add(buf, splat(), t, .42, 0)
    elif ty == 'drip': add(buf, drip(), t, .12, .1)
    elif ty == 'buzzer': add(buf, buzzer(), t, .3, 0)
    elif ty == 'stamp': add(buf, thump(1, 70), t, .4, 0)
    elif ty == 'crack': add(buf, crack(), t, .2, .1)
    elif ty == 'squeak': add(buf, squeak(), t, .07, .3)
    elif ty == 'ding': add(buf, ding(), t, .16, .2)
    elif ty == 'plop': add(buf, plop(), t, .16, -.1)
    elif ty == 'machine': add(buf, whirr(1.0), t, .1, 0)
    elif ty == 'kachunk': add(buf, kachunk(), t, .36, -.2)
    elif ty == 'hiss': add(buf, hiss(), t, .08, .3)
    elif ty == 'servo': add(buf, servo(), t, .12, 0)
    elif ty == 'blip': add(buf, blip(), t, .12, 0)
    elif ty == 'cycle': cycle(e)
    elif ty == 'beepq': add(buf, beepq(), t, .18, 0)
    elif ty == 'spin': add(buf, spin(), t, .12, .1)
    elif ty == 'krunch': add(buf, krunch(), t, .3, .1)
    elif ty == 'splurt': add(buf, splurt(), t, .3, .1)
    elif ty == 'alarm': add(buf, alarm(e.get('d', 1.5)), t, .09, -.3)
    elif ty == 'tok': add(buf, tok(), t, .2, -.1)
    elif ty == 'flash': add(buf, flash(), t, .1, .2)
    elif ty == 'squelch': add(buf, squelch(), t, .22, 0)
    elif ty == 'fridge': pass
    elif ty in ('eep', 'dundun', 'dun', 'shriek', 'choir', 'western', 'twang', 'hmm', 'wahwah', 'giggle'): pass   # in the score or the extras

# —— beds ——
def bed(a, b, x, gain, pan=0):
    n0 = int((b - a) * SR); x = x[:n0]; f = int(.08 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); add(buf, x, a, gain, pan)
store = lp(brown(DUR + .3), 900) * .5 + bp(noise(DUR + .3), 300, 2500) * .05   # air and far chatter
for a, b in [(0, FACTORY[0]), (FACTORY[1], DUR)]: bed(a, b, store[int(a * SR):].copy(), .05, -.1); bed(a, b, store[::-1][int(a * SR):].copy(), .05, .1)
for a, b in [(0, 9.45), (13.35, FACTORY[0]), (40.75, DUR)]: bed(a, b, lampbuzz(b - a), .006, .2)
bed(9.45, 13.35, lampbuzz(3.9), .018, .25)             # the shelf lamp over the last tube
bed(34.45, 40.75, hum(6.3, 100) * .5 + lp(noise(6.3), 300) * .3, .02, 0)   # the fridges under the answer
fac = hum(FACTORY[1] - FACTORY[0] + .1, 55) * .6 + lp(noise(FACTORY[1] - FACTORY[0] + .1), 400) * .4
bed(FACTORY[0], FACTORY[1], fac, .05, 0)
belt = np.zeros(int((FACTORY[1] - FACTORY[0]) * SR))
for t in np.arange(.6, FACTORY[1] - FACTORY[0], .25):
    c = hp(clack(2.0 + rng.random() * .4, .4), 800); i = int(t * SR); belt[i:i + len(c)] += c[:len(belt) - i]
bed(FACTORY[0], FACTORY[1], belt, .025, .3)

buf += vbuf
for c in range(2): buf[:, c] = limit(buf[:, c], .62)
sf.write(os.path.join(OUT, 'mix.wav'), buf, SR)
print('mix →', os.path.join(OUT, 'mix.wav'), f'{len(buf) / SR:.1f}s, peak {np.abs(buf).max():.2f}')
