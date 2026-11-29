# Mix for "Air Pillow": voices (+ a few uncaptioned reactions) + score (ducked ~8 dB under speech) + synthesised foley on the action +
# a backyard bed (a soft breeze and birds; alone under the answer). Reads $OUT/score.wav, $OUT/events.json (core/render/events.mjs),
# lines.json, extras.json and $OUT/voices, $OUT/extras; writes $OUT/mix.wav. Run with LIB=<library root> OUT=<folder>.
import os, sys, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); OUT = os.environ.get('OUT', os.path.join(os.path.dirname(__file__), 'out'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d
from core.audio.sfx import SR, add, t_, env_exp, noise, bp, lp, hp, norm, brown, whoosh, thump, pop, click, clack, ding, creak, limit, compress

D = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(OUT, 'events.json'))); DUR = E['dur']
rng = np.random.default_rng(11)
N = int((DUR + .3) * SR); buf = np.zeros((N, 2), np.float32)

# —— voices: compressed, RMS-matched, placed at their `at`; the music ducks under them ——
score, sr = sf.read(os.path.join(OUT, 'score.wav'), dtype='float32'); assert sr == SR
duck = np.zeros(N, np.float32); vbuf = np.zeros((N, 2), np.float32)
PAN = {'gus': -.1, 'nana': .1, 'girl': .15, 'dad': .2, 'twins': -.15}
SKIP = {'x_whoa'}   # it would step on line 1
def place(L, vdir, rms=.16):
    if L['id'] in SKIP: return
    v, vsr = sf.read(os.path.join(vdir, L['id'] + '.wav'), dtype='float32')
    if v.ndim > 1: v = v.mean(1)
    if vsr != SR: v = resample_poly(v, SR, vsr).astype(np.float32)
    v = hp(v, 90); v = compress(v / (np.abs(v).max() + 1e-9) * .9, thr=.22, ratio=3.2)
    v = v / (np.sqrt(np.mean(v[np.abs(v) > .02] ** 2)) + 1e-9) * rms
    add(vbuf, v, L['at'], 1.0, PAN.get(L['who'], 0))
    s0 = int(L['at'] * SR); duck[s0:s0 + len(v)] = 1
for L in json.load(open(os.path.join(D, 'lines.json'))): place(L, os.path.join(OUT, 'voices'))
for L in json.load(open(os.path.join(D, 'extras.json'))): place(L, os.path.join(OUT, 'extras'), .11)
duck = np.clip(uniform_filter1d(duck, int(.25 * SR)) * 1.6, 0, 1)
mg = 10 ** (-8 * duck / 20)
# silence before the punchline (STYLE §7): the music drops out for ~0.25 s before every hit and comes back after it
for e in E['ev']:
    if not e.get('hit'): continue
    a, b, f = int((e['t'] - .27) * SR), int((e['t'] + .1) * SR), int(.03 * SR)
    a = max(a, 0); b = min(b, N)
    if b - a < 2 * f: continue
    w = np.ones(b - a, np.float32); w[:f] = np.linspace(1, 0, f); w[f:-f] = 0; w[-f:] = np.linspace(0, 1, f); mg[a:b] *= w
add(buf, score[:, 0] * mg[:len(score)], 0, .9, -1); add(buf, score[:, 1] * mg[:len(score)], 0, .9, 1)

# —— foley (synthesised) ——
def env(d, a=.005, r=.05): tt = t_(d); return np.minimum(1, tt / max(a, 1e-4)) * np.minimum(1, (d - tt) / max(r, 1e-4)).clip(0)
def sweep(f0, f1, d, shape='sin', vib=0, vf=6):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d) * (1 + vib * np.sin(2 * np.pi * vf * tt)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if shape == 'sin' else np.sign(np.sin(ph)) * .6 + np.sin(ph) * .4 if shape == 'sq' else (2 * ((ph / (2 * np.pi)) % 1) - 1)
def rip():
    d = .35; x = bp(noise(d), 900, 6000) * (.5 + .5 * (rng.random(int(d * SR)) > .7)); return norm(x * env(d, .005, .08) * (1 + 2 * np.exp(-t_(d) / .05)))
def pffft(p=1.0, d=.75):   # air rushing out of a bag: a band of hiss sweeping up with a flutter, a little whistle on top
    tt = t_(d); c = (900 + 2600 * (tt / d) ** .6) * p
    x = np.zeros(len(tt)); nz = noise(d)
    for k in range(0, len(tt), 512): s_ = nz[k:k + 1024]; x[k:k + len(s_)] += bp(s_, max(200, c[k] * .5), min(16000, c[k] * 1.8))[:len(x[k:k + 1024])] * np.hanning(len(s_))
    fl = 1 + .35 * np.sin(2 * np.pi * (28 + 20 * tt / d) * tt)
    wh = sweep(700 * p, 1900 * p, d) * .12
    return norm((x * fl + wh) * env(d, .006, .25) * np.exp(-tt * 1.6))
def plink():   # a crumb landing inside an empty bag, with a long cave echo
    tt = t_(.2); b = np.sin(2 * np.pi * 2400 * (1 - .25 * tt) * tt) * env_exp(.2, .03); x = np.zeros(int(1.4 * SR)); x[:len(b)] += b
    for k in range(1, 6): i = int(k * .19 * SR); x[i:i + len(b)] += b * (.55 ** k)
    return norm(lp(x, 6000))
def bwomp(): d = .5; return norm(lp(sweep(140, 70, d, 'saw'), 900) * env(d, .02, .2))
def stab():   # a fork through foil: a tink and a tear
    x = np.zeros(int(.25 * SR)); tk = np.sin(2 * np.pi * 3200 * t_(.08)) * env_exp(.08, .015); x[:len(tk)] += tk * .6
    tr = hp(noise(.12), 2500) * env_exp(.12, .04); i = int(.02 * SR); x[i:i + len(tr)] += tr; return norm(x)
def roll(d=.55): return norm(lp(brown(d), 500) * (1 + .3 * np.sin(2 * np.pi * 9 * t_(d))) * env(d, .05, .1)) * .8
def crinkle(d=1.2):   # foil rustle: sparse crackles in a hiss
    x = hp(noise(d), 2000) * .25; m = (rng.random(int(d * SR)) > .985).astype(float); m = uniform_filter1d(m, 40) * 30
    return norm((x + hp(noise(d), 3000) * m) * env(d, .05, .2))
def clonk(): x = thump(1, 95); c = clack(1.1, .9); y = np.zeros(max(len(x), len(c))); y[:len(x)] += x; y[:len(c)] += c * .8; return norm(y)
def wheels(d):
    x = np.zeros(int(d * SR))
    for t in np.arange(0, d, 1 / 11):
        c = clack(1.3 + rng.random() * .5, .5); i = int((t + rng.random() * .015) * SR); x[i:i + len(c)] += c[:len(x[i:i + len(c)])] * (.4 + .4 * rng.random())
    return norm(hp(x, 200) + lp(brown(d), 300) * .4)
def crack(p=1.0):   # chips snapping: a dense dry crunchy burst, brighter each time
    d = .32; tt = t_(d); x = bp(noise(d), 1500 * p, 9000) * (rng.random(int(d * SR)) > .25) * env_exp(d, .08)
    th = thump(1, 120 * p)[:len(x)]; x[:len(th)] += th * .35; return norm(np.tanh(norm(x) * 2.5))   # saturated: dense and loud
def sprinkler(d):
    x = np.zeros(int(d * SR))
    for t in np.arange(0, d, .09): b = hp(noise(.05), 3500) * env_exp(.05, .015); i = int(t * SR); x[i:i + len(b)] += b[:len(x) - i]
    return norm(x * .7 + hp(noise(d), 4000) * .3)
def bump(): x = thump(1, 80); c = clack(1.0, .6); y = np.zeros(max(len(x), len(c))); y[:len(x)] += x; y[:len(c)] += c * .5; return norm(y)
def sand(d):   # crumbs pouring like sand: a dense, grainy shhh
    x = bp(noise(d), 2500, 9000) * .6 + (rng.random(int(d * SR)) > .93) * hp(noise(d), 4000) * .8
    return norm(x * env(d, .15, .3) * (1 + .15 * np.sin(2 * np.pi * 3 * t_(d))))
def scratch():   # the DJ's record scratch, then the turntable winding down
    d = .45; tt = t_(d); c = 1500 + 1200 * np.sin(2 * np.pi * 5 * tt) * np.exp(-tt * 2); x = np.zeros(len(tt)); nz = noise(d)
    for k in range(0, len(tt), 256): s_ = nz[k:k + 512]; x[k:k + len(s_)] += bp(s_, max(200, c[k] * .6), c[k] * 1.4)[:len(x[k:k + 512])] * np.hanning(len(s_))
    wind = sweep(220, 40, .5, 'saw') * env(.5, .01, .1) * .5
    y = np.zeros(int(1.0 * SR)); y[:len(x)] += x * env(d, .01, .1); y[int(.35 * SR):int(.35 * SR) + len(wind)] += lp(wind, 1200); return norm(y)
def buzzer():
    d = .6; tt = t_(d); ph = 2 * np.pi * 110 * tt; x = np.sign(np.sin(ph)) + .5 * np.sign(np.sin(ph * 1.5))
    return norm(lp(x, 2500) * np.minimum(1, tt / .01) * np.minimum(1, (d - tt) / .05))
def boing(p=1.0): d = .55; tt = t_(d); return norm(np.sin(2 * np.pi * np.cumsum((180 + 120 * np.sin(2 * np.pi * 14 * tt) * np.exp(-tt * 5)) * p) / SR) * env_exp(d, .25))
def drumroll(d):   # a snare roll that grows, cut dead
    x = np.zeros(int(d * SR))
    for k, t in enumerate(np.arange(0, d - .03, 1 / 28)):
        b = bp(noise(.03), 1500, 7000) * env_exp(.03, .008) + np.sin(2 * np.pi * 190 * t_(.03)) * env_exp(.03, .01) * .4
        i = int(t * SR); x[i:i + len(b)] += b[:len(x) - i] * (.35 + .65 * t / d) * (.8 + .2 * rng.random())
    return norm(x)
def slidewhoosh(d=1.5): return norm(lp(noise(d), 900) * env(d, .3, .2) * (1 + .2 * np.sin(2 * np.pi * 2 * t_(d)))) * .8
def heavythud():
    x = thump(1, 60); c = crack(.8)[:len(x)]; y = np.zeros(len(x)); y += x; y[:len(c)] += c * .5; return norm(y)
def crunch():
    d = .28; x = bp(noise(d), 1800, 10000) * (rng.random(int(d * SR)) > .55) * env_exp(d, .07); return norm(x + lp(noise(d), 600) * env_exp(d, .03) * .4)
def shimmer(d=1.6):
    x = np.zeros(int(d * SR))
    for k in range(18): f = 2500 + rng.random() * 5000; b = np.sin(2 * np.pi * f * t_(.35)) * env_exp(.35, .1); i = int(rng.random() * (d - .35) * SR); x[i:i + len(b)] += b * .5
    return norm(x * env(d, .2, .5))
def rattle3():   # three chips rattling in a huge bag
    x = np.zeros(int(.45 * SR))
    for k in range(5): c = clack(1.7 + rng.random() * .5, .45); i = int((k * .07 + rng.random() * .02) * SR); x[i:i + len(c)] += c[:len(x) - i] * (.5 + .5 * rng.random())
    return norm(hp(x, 600) + lp(noise(.45), 500) * env(.45, .02, .2) * .3)
def rimshot():   # ba-dum-tss
    x = np.zeros(int(1.1 * SR))
    for t, f in [(0, 140), (.2, 110)]: b = np.sin(2 * np.pi * f * t_(.18)) * env_exp(.18, .06) + bp(noise(.18), 300, 2000) * env_exp(.18, .03) * .4; i = int(t * SR); x[i:i + len(b)] += b
    c = hp(noise(.8), 5000) * env_exp(.8, .25) * .9; i = int(.4 * SR); x[i:i + len(c)] += c[:len(x) - i]
    s = bp(noise(.12), 1500, 8000) * env_exp(.12, .03); x[i:i + len(s)] += s; return norm(x)
def blow(): d = .5; return norm(lp(noise(d), 1500) * env(d, .05, .3)) * .8
def bagpop():
    x = np.zeros(int(.4 * SR)); b = hp(noise(.05), 800) * env_exp(.05, .01) + np.sin(2 * np.pi * 90 * t_(.05)) * env_exp(.05, .015); x[:len(b)] += b; return norm(x)
def bird(f0=3200):
    d = .16; tt = t_(d); return np.sin(2 * np.pi * np.cumsum(f0 * (1 + .25 * np.sin(2 * np.pi * 22 * tt))) / SR) * env(d, .01, .05)

def chew():   # a stale chip chewed: two soft, damp, low munches (no crunch at all)
    x = np.zeros(int(.6 * SR))
    for k, t0 in enumerate((0, .26)): d = .16; m = lp(brown(d), 380 + 60 * k) * env(d, .02, .08); i = int(t0 * SR); x[i:i + len(m)] += m
    return norm(x) * .8
def bend(): d = .7; tt = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(300 * (1 - .4 * tt / d) * (1 + .03 * np.sin(2 * np.pi * 9 * tt))) / SR) * env(d, .05, .2)) * .5   # a soft rubbery squeak
def snap():   # a big crisp snap: a click, then a loud crunch
    x = np.zeros(int(.4 * SR)); c = hp(click(3.5, 1), 1500); x[:len(c)] += c[:len(x)]; k = crunch(); x[:len(k)] += k[:len(x)] * 1.2; return norm(x)
HIT = 2.0   # +6 dB on a hit over its usual level
for e in E['ev']:
    t, ty, p = e['t'], e['type'], e.get('p', 1.0)
    if e.get('hit'): add_ = lambda x, t, g, pan=0: add(buf, x, t, min(.62, g * HIT), pan)
    else: add_ = lambda x, t, g, pan=0: add(buf, x, t, g, pan)
    H = (lambda x: norm(np.tanh(norm(x) * 2.5))) if e.get('hit') else (lambda x: x)   # a hit on a spiky sound is saturated: denser, so it lands over the voice before it
    HK = (lambda x: x * np.interp(t + np.arange(len(x)) / SR, [0, .05, .1, 9], [1, 1, .12, .12])) if t < .1 else (lambda x: x)   # frame 0: the blast drops 18 dB before line 1's first word (0.16)
    if ty == 'rip': add_(HK(rip()), t, .24, (rng.random() - .5) * .3)
    elif ty == 'pffft': add_(HK(pffft(p)), t, .3, 0)
    elif ty == 'plink': add_(plink(), t, .16, .1)
    elif ty == 'bwomp': add_(bwomp(), t, .14, 0)
    elif ty == 'stab': add_(stab(), t, .2, .1)
    elif ty == 'roll': add_(roll(), t, .2, 0)
    elif ty == 'rustle': add_(crinkle(1.2), t, .12, .15)
    elif ty == 'clack': add_(H(clack(1.0, 1.0)), t, .32, 0)
    elif ty == 'wheels': add_(wheels(e.get('d', 3)), t, .1, .1)
    elif ty == 'clonk': add_(clonk(), t, .32, 0)
    elif ty == 'crack': add_(crack(p), t, .4, 0)
    elif ty == 'sprinkler': add_(sprinkler(e.get('d', 1.5)), t, .05, .35)
    elif ty == 'bump': add_(bump(), t, .3, 0)
    elif ty == 'rip2': add_(rip(), t, .2, .1)
    elif ty == 'sand': add_(sand(e.get('d', 1.7)), t, .12, .05)
    elif ty == 'scratch': add_(scratch(), t, .3, .1)
    elif ty == 'buzzer': add_(buzzer(), t, .3, 0)
    elif ty == 'stamp': add_(thump(1, 70), t, .4, 0)
    elif ty == 'boing': add_(boing(p), t, .24 if p > .9 else .16, .05)
    elif ty == 'drumroll': add_(drumroll(e.get('d', 3)), t, .26, 0)
    elif ty == 'slide': add_(slidewhoosh(), t, .18, -.1)
    elif ty == 'thud': add_(heavythud(), t, .4, -.1)
    elif ty == 'crunch': add_(H(crunch()), t, .36, .1)
    elif ty == 'shimmer': add_(shimmer(), t, .08, .2)
    elif ty == 'rattle': add_(rattle3(), t, .2, .15)
    elif ty == 'rimshot': add_(H(rimshot()), t, .3, 0)
    elif ty == 'blow': add_(blow(), t, .16, 0)
    elif ty == 'pop': add_(H(bagpop()), t, .36, 0)
    elif ty == 'bend': add_(bend(), t, .1, .1)
    elif ty == 'chew': add_(chew(), t, .16, -.1)
    elif ty == 'snap': add_(H(snap()), t, .42, .1)
    elif ty in ('tada', 'hmm', 'giggle', 'birds'): pass   # in the score, the extras or the bed below

# —— the backyard bed: a soft breeze and birds all through; alone (a little louder) under the answer ——
def bed(a, b, x, gain, pan=0):
    n0 = int((b - a) * SR); x = x[:n0]; f = int(.08 * SR); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); add(buf, x, a, gain, pan)
air = lp(brown(DUR + .3), 600) * (1 + .3 * np.sin(2 * np.pi * .13 * t_(DUR + .3)))
inside = [(1.5, 3.0), (11.1, 11.4)]   # inside a bag: no garden
segs, a0 = [], 0
for a, b in inside: segs.append((a0, a)); a0 = b
segs.append((a0, DUR))
for a, b in segs:
    g = .05
    bed(a, b, air[int(a * SR):].copy(), g, -.2); bed(a, b, air[::-1][int(a * SR):].copy(), g, .2)
birds = np.zeros(N)
for t in np.arange(.3, DUR, .9):
    if any(a <= t < b for a, b in inside): continue
    for k in range(int(1 + rng.random() * 3)):
        b = bird(2600 + rng.random() * 1800); i = int((t + rng.random() * .6 + k * .12) * SR); birds[i:i + len(b)] += b[:max(0, N - i)] * (.4 + .6 * rng.random())
ans = np.zeros(N); ans[int(44.55 * SR):int(50.0 * SR)] = 1; ans = uniform_filter1d(ans, int(.3 * SR))   # the answer: birds and a breeze only
add(buf, birds * (.018 + .03 * ans), 0, 1.0, .25)
add(buf, air * ans[:len(air)] * .05, 0, 1.0, 0)

buf += vbuf
for c in range(2): buf[:, c] = limit(buf[:, c], .62)
sf.write(os.path.join(OUT, 'mix.wav'), buf, SR)
print('mix →', os.path.join(OUT, 'mix.wav'), f'{len(buf) / SR:.1f}s, peak {np.abs(buf).max():.2f}')
