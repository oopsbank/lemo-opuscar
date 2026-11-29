# Mix for "Flatty": no voices. Score + synthesised foley for every event + the machine's room tone.
# Reads $OUT/score.wav and $OUT/events.json (core/render/events.mjs); writes $OUT/mix.wav. Run with LIB=<library root> OUT=<folder>.
import os, sys, json
LIB = os.environ.get('LIB', '/home/user/lemo-opuscar'); OUT = os.environ.get('OUT', os.path.join(os.path.dirname(__file__), 'out'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from core.audio.sfx import SR, add, t_, env_exp, noise, bp, lp, hp, norm, brown, whoosh, thump, pop, click, clack, ding, creak, limit

E = json.load(open(os.path.join(OUT, 'events.json'))); DUR = E['dur']; EVS = E.get('events', E.get('ev', []))
rng = np.random.default_rng(5)
N = int((DUR + .3) * SR); buf = np.zeros((N, 2), np.float32)
score, sr = sf.read(os.path.join(OUT, 'score.wav'), dtype='float32'); assert sr == SR
add(buf, score[:, 0], 0, .85, -1); add(buf, score[:, 1], 0, .85, 1)

def fade(x, a=.01, b=.05): tt = t_(len(x) / SR); return x * np.minimum(1, tt / a) * np.minimum(1, (tt[-1] - tt + 1e-4) / b)
def tone(f0, f1, d, harm=(1, .5, .25)):
    tt = t_(d); f = np.linspace(f0, f1, len(tt)); ph = 2 * np.pi * np.cumsum(f) / SR
    return sum(np.sin(ph * (k + 1)) * a for k, a in enumerate(harm))
def bell(f, d=1.0, v=1.0, inh=(1, 2.76, 5.4)):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * (3 + r * 2)) / (1 + i) for i, r in enumerate(inh)); return norm(x * np.minimum(1, tt / .002)) * v
def sweep_bp(x, f0, f1, w=.3):   # a band-pass whose centre glides
    y = np.zeros_like(x)
    for k in range(0, len(x), 1024): c = f0 + (f1 - f0) * k / len(x); y[k:k + 1024] = bp(x[k:k + 1024], c * (1 - w), c * (1 + w))
    return y
def groan(d):   # metal groaning "kẽo kẹt": a chain of creaks, slowing and lowering
    x = np.zeros(int(d * SR)); t0 = 0
    while t0 < d - .1: c = creak(1); s = int(t0 * SR); x[s:s + len(c)] += c[:len(x) - s] * rng.uniform(.6, 1); t0 += rng.uniform(.18, .38)
    return lp(x, 4000)
def hiss(d): x = hp(noise(d), 1500) * np.linspace(.55, 1, int(round(d * SR))) ** 1.5; return fade(norm(sweep_bp(x, 2500, 7000, .5)), .05, .02)
def heart(d):
    x = np.zeros(int(d * SR)); t0 = 0; iv = .62
    while t0 < d - .05: h = thump(1, 52); s = int(t0 * SR); x[s:s + len(h)] += h[:len(x) - s]; h2 = thump(.7, 48); s2 = s + int(.2 * SR); x[s2:s2 + len(h2)] += h2[:max(0, len(x) - s2)]; t0 += iv; iv = max(.3, iv * .88)
    return x
def boom(big=False):
    d = 2.6 if big else 1.6; tt = t_(d)
    sub = np.sin(2 * np.pi * 42 * tt * (1 - .2 * tt)) * env_exp(d, .5 if big else .35)
    body = lp(noise(d), 900) * env_exp(d, .18 if big else .12)
    x = sub * 1.1 + body
    for _ in range(140 if big else 70):   # foam popping "lốp bốp"
        s = int(rng.uniform(.05, d * .8) * SR); p = pop(rng.uniform(.3, 1)); p = p * rng.uniform(.05, .2); x[s:s + len(p)] += p[:len(x) - s]
    return norm(x)
def scratch():
    d = .35; tt = t_(d); f = 600 + 2500 * np.sin(tt / d * np.pi); y = np.zeros(len(tt)); x = noise(d)
    for k in range(0, len(x), 512): c = f[k]; y[k:k + 512] = bp(x[k:k + 512], c * .7, c * 1.3)
    return fade(norm(y), .003, .05)
def crickets(d):
    x = np.zeros(int(d * SR))
    for k in range(int(d * 3)):
        t0 = rng.uniform(0, d - .3); f = rng.uniform(4200, 5200); tt = t_(.22); ch = np.sin(2 * np.pi * f * tt) * (np.sin(2 * np.pi * 45 * tt) > 0) * np.sin(np.pi * tt / .22)
        s = int(t0 * SR); x[s:s + len(ch)] += ch[:len(x) - s] * rng.uniform(.3, 1)
    return norm(x) * .6
def hum(d): tt = t_(d); x = np.sin(2 * np.pi * 60 * tt) * .5 + np.sin(2 * np.pi * 120 * tt) * .3 + lp(brown(d), 300) * .4; return fade(norm(x), .5, .05)
def door_creak(): tt = t_(.7); x = tone(260, 180, .7, (1, .6, .4, .3)) * (1 + .5 * np.sin(2 * np.pi * 31 * tt)); return fade(norm(bp(x, 300, 3000)), .02, .15)
def servo(d): tt = t_(d); f = 420 + 160 * np.sin(np.pi * tt / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(4 * np.pi * np.cumsum(f) / SR) + bp(noise(d), 800, 3000) * .3; return fade(norm(x) * .7, .08, .1)
def clang(v=1.0, f=330):   # "CẠNG": an inharmonic metal ring with an echo
    x = bell(f, 1.8, 1, (1, 2.71, 4.13, 5.9)); th = thump(1, 95); x[:len(th)] += th * .8
    y = x.copy()
    for dl, g in [(.18, .45), (.36, .25), (.54, .12)]: s = int(dl * SR); y[s:] += x[:len(x) - s] * g
    return norm(y) * v
def tabs(d):   # dozens of tabs flicking up: "tách tách tách"
    x = np.zeros(int((d + .1) * SR))
    for k in range(int(d * 60)): c = click(rng.uniform(1.4, 2.2), rng.uniform(.3, 1)); s = int(rng.uniform(0, d) * SR); x[s:s + len(c)] += c[:len(x) - s]
    return norm(x)
def ting(): return bell(3520, 1.2, 1)
def mixin(a, b, g=1.0): n = min(len(a), len(b)); a[:n] += b[:n] * g; return a
def bong(): return norm(mixin(bell(520, .7, 1, (1, 1.9, 3.1)), thump(1, 140), .4))
def psst(d):   # giggles made of gas: short hissy puffs in a laughing rhythm
    x = np.zeros(int(d * SR))
    for k in range(int(d / .13)): dd = .09; p = hp(noise(dd), 2500) * np.sin(np.pi * t_(dd) / dd) ** 2; s = int((k * .13 + rng.uniform(0, .03)) * SR); x[s:s + len(p)] += p[:len(x) - s] * rng.uniform(.5, 1)
    return norm(x) * .7
def gurgle(): tt = t_(.4); f = 160 + 60 * np.sin(2 * np.pi * 9 * tt); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / .4) + lp(noise(.4), 500) * .2) * .7
def rise(d): return norm(sweep_bp(noise(d), 300, 4000, .4) * np.linspace(.2, 1, int(round(d * SR)))) * .7
def winddown(): d = 1.4; tt = t_(d); f = 120 * np.exp(-tt * 1.6) + 20; x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(f) / SR); return fade(norm(x) * env_exp(d, .6), .005, .2)
def cicadas(d): tt = t_(d); x = bp(noise(d), 4500, 7500) * (.6 + .4 * np.sin(2 * np.pi * 37 * tt)) * (.7 + .3 * np.sin(2 * np.pi * .3 * tt)); return fade(norm(x), 1.0, 1.0) * .5
def gauge(d): tt = t_(d); f = 300 + 900 * tt / d; return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * (np.sin(2 * np.pi * 14 * tt) > 0) * .4), .02, .05) * .5
def boil(d):   # gas boiling inside every can: low "lục bục" pops getting busier
    x = np.zeros(int(d * SR))
    for k in range(int(d * 14)): u = rng.uniform(0, 1) ** .6; s = int(u * d * SR); f = rng.uniform(120, 300); tt = t_(.06); b = np.sin(2 * np.pi * f * tt * (1 + 3 * tt)) * env_exp(.06, .02); x[s:s + len(b)] += b[:len(x) - s] * rng.uniform(.3, 1)
    return norm(lp(x, 1500)) * .6
def flap(d): tt = t_(d); x = bp(noise(d), 400, 2500) * (np.abs(np.sin(2 * np.pi * 4.2 * tt)) ** 4); return fade(norm(x), .02, .1) * .6
def scan(): d = .6; tt = t_(d); return fade(norm(np.sin(2 * np.pi * np.cumsum(600 + 2400 * tt / d) / SR) * .4 + sweep_bp(noise(d), 1000, 6000, .2) * .6), .01, .1) * .5
def crowd(d):   # bubbles jostling: dense fizz with tiny pops
    x = hp(noise(d), 3000) * .3
    for _ in range(int(d * 90)): p = pop(rng.uniform(.4, 1)) * rng.uniform(.05, .25); s = int(rng.uniform(0, d - .2) * SR); x[s:s + len(p)] += p[:len(x) - s]
    return fade(norm(x), .1, .2) * .7
def poc(): tt = t_(.12); f = 900 - 500 * tt / .12; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(.12, .03) + hp(noise(.12), 3000) * env_exp(.12, .004) * .5)
def boing(): tt = t_(.4); f = 170 + 280 * np.exp(-tt * 9) * (1 + .35 * np.sin(tt * 60)); ph = 2 * np.pi * np.cumsum(f) / SR; return norm(np.sin(ph) * env_exp(.4, .16))
def wobble(d):
    x = np.zeros(int(d * SR)); t0 = 0
    while t0 < d - .15: c = creak(1) * .6; s = int(t0 * SR); x[s:s + len(c)] += c[:len(x) - s]; t0 += .3
    return x
def keng(): x = bell(2200, .9, 1, (1, 2.4, 3.9)) + hp(noise(.9), 4000) * env_exp(.9, .01) * .4; return norm(x)
def bumper(): return norm(mixin(bell(1760, .8, 1, (1, 2, 3)) + bell(2637, .8, .7, (1, 2)) * .7, boing(), .5))
def fizz(d): tt = t_(d); x = hp(noise(d), 2500) * env_exp(d, d * .4); x += crowd(d)[:len(x)] * .5; return norm(x) * .8
def drip(): tt = t_(.25); f = 900 + 1400 * tt / .25; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / .25) ** 2)
def snap(): return norm(click(1.0, 1) + clack(1.3, .6)[:int(.06 * SR)])
def truck(d): tt = t_(d); x = lp(brown(d), 160) + .3 * np.sin(2 * np.pi * 38 * tt) * (1 + .3 * np.sin(2 * np.pi * 7 * tt)); return fade(norm(x), .2, .3)
def crush():
    x = np.zeros(int(.4 * SR))
    for k in range(24): c = clack(rng.uniform(.5, 1.0), rng.uniform(.4, 1)); s = int(rng.uniform(0, .3) * SR); x[s:s + len(c)] += c[:len(x) - s]
    x[:int(.35 * SR)] += thump(1, 70)[:int(.35 * SR)] * .8; return norm(x)
def sizzle(): d = .9; return norm(hp(noise(d), 2000) * env_exp(d, .35)) * .8
def furnace(d): x = lp(brown(d), 500) + bp(noise(d), 200, 900) * .4; return fade(norm(x), .1, .2)
def stamp(): x = thump(1, 80).copy(); b = bell(640, .35, 1, (1, 2.3, 3.6)); x[:len(b)] += b * .9; return norm(x)
def spray(d): return fade(norm(hp(noise(d), 3500)), .02, .05) * .6
def turn():
    x = np.zeros(int(.45 * SR))
    for _ in range(40): c = click(rng.uniform(.8, 1.5), rng.uniform(.3, 1)); s = int(rng.uniform(0, .25) * SR); x[s:s + len(c)] += c[:len(x) - s]
    return norm(x)
def stress():   # the first frame: a can's walls straining — a loud metal groan over a deep thump
    d = .9; tt = t_(d); x = groan(d) * 1.0; x += np.sin(2 * np.pi * 47 * tt * (1 - .2 * tt)) * env_exp(d, .25) * .9; x += bp(noise(d), 300, 1800) * env_exp(d, .12) * .5
    return norm(x)
def riser(d):   # under the frozen question: a reversed-cymbal swell that leads into the night
    tt = t_(d); x = hp(noise(d), 3000) * (tt / d) ** 2.2 + np.sin(2 * np.pi * 55 * tt) * .25 * (tt / d)
    return fade(norm(x), .2, .02) * .8
def ring(d): tt = t_(d); return fade(norm(np.sin(2 * np.pi * 3100 * tt) * .6 + np.sin(2 * np.pi * 3107 * tt) * .4) * np.exp(-tt / (d * .7)), .2, .3) * .5
def room(d): x = lp(brown(d), 150) * .8 + bp(noise(d), 200, 700) * .05; return norm(x) * .6

for e in EVS:
    ty, t, d, v = e['type'], e['t'], e.get('dur', .5), e.get('v', 1)
    if ty == 'room': add(buf, room(d), t, .07, 0)
    elif ty == 'stress': add(buf, stress(), t, .75, 0)
    elif ty == 'ring': add(buf, ring(d), t, .12, 0)
    elif ty == 'riser': add(buf, riser(d), t, .35, 0)
    elif ty == 'creak': add(buf, groan(d), t, .42, .15)
    elif ty == 'hiss': add(buf, hiss(d), t, .3, -.1)
    elif ty == 'heart': add(buf, heart(d), t, .5, 0)
    elif ty == 'boom': add(buf, boom(), t, .9, 0)
    elif ty == 'boomBig': add(buf, boom(True), t, 1.0, 0)
    elif ty == 'scratch': add(buf, scratch(), t, .45, 0)
    elif ty == 'switch' or ty == 'click': add(buf, click(.8, 1), t, .5, .1)
    elif ty == 'crickets': add(buf, crickets(d), t, .12, .4)
    elif ty == 'hum': add(buf, hum(d), t, .1, -.2)
    elif ty == 'door': add(buf, door_creak(), t, .35, -.3)
    elif ty == 'servo': add(buf, servo(d), t, .25, .3)
    elif ty == 'clang': add(buf, clang(1, 330), t, .6, 0)
    elif ty == 'clink': add(buf, clang(1, 520), t, .35, .1)
    elif ty == 'clangSq': add(buf, clang(1, 250), t, .55, -.1); add(buf, thump(1, 70), t, .4, 0)
    elif ty == 'tabs': add(buf, tabs(d), t, .4, 0)
    elif ty == 'whoosh': add(buf, whoosh(.4), t, .35, .2)
    elif ty == 'ting': add(buf, ting(), t, .25, .2)
    elif ty == 'scoot': add(buf, clack(.7, 1), t, .2, -.2); add(buf, clack(.8, 1), t + .2, .2, -.2)
    elif ty == 'tipover': add(buf, clang(.6, 420)[:int(.6 * SR)], t, .3, -.3)
    elif ty == 'bong': add(buf, bong(), t, .55, -.2)
    elif ty == 'psst': add(buf, psst(d), t, .35, .3)
    elif ty == 'gurgle': add(buf, gurgle(), t, .35, -.3)
    elif ty == 'rise': add(buf, rise(d), t, .3, 0)
    elif ty == 'winddown': add(buf, winddown(), t, .35, -.2)
    elif ty == 'cicadas': add(buf, cicadas(d), t, .1, .3)
    elif ty == 'gauge': add(buf, gauge(d), t, .25, .3)
    elif ty == 'boil': add(buf, boil(d), t, .3, -.2)
    elif ty == 'flap': add(buf, flap(d), t, .3, 0)
    elif ty == 'scan': add(buf, scan(), t, .35, 0)
    elif ty == 'crowd': add(buf, crowd(d), t, .3, 0)
    elif ty == 'poc': add(buf, poc(), t, .5, .2)
    elif ty == 'cach': add(buf, clack(1.2, 1), t, .35, rng.uniform(-.6, .6))
    elif ty == 'hop': add(buf, thump(1, 120), t, .4, 0)
    elif ty == 'boing': add(buf, boing(), t, .4, .1)
    elif ty == 'wobble': add(buf, wobble(d), t, .3, .1)
    elif ty == 'keng': add(buf, keng(), t, .45, .3)
    elif ty == 'bumper': add(buf, bumper(), t, .45, -.2)
    elif ty == 'fizz': add(buf, fizz(d), t, .45, 0)
    elif ty == 'drip': add(buf, drip(), t, .4, 0)
    elif ty == 'thunk': add(buf, thump(1, 110), t, .45, 0)
    elif ty == 'snap': add(buf, snap(), t, .55, 0)
    elif ty == 'truck': add(buf, truck(d), t, .4, 0)
    elif ty == 'crush': add(buf, crush(), t, .55, 0)
    elif ty == 'sizzle': add(buf, sizzle(), t, .4, .1)
    elif ty == 'furnace': add(buf, furnace(d), t, .45, 0)
    elif ty == 'stamp': add(buf, stamp(), t, .7, 0)
    elif ty == 'spray': add(buf, spray(d), t, .3, .2)
    elif ty == 'turn': add(buf, turn(), t, .3, 0)

# even out the quiet stretches (the night city, the truth): a gentle lift before the limiter
tt = np.arange(N) / SR
def lift(t0, t1, db, r=.6): return 1 + (10 ** (db / 20) - 1) * np.clip(np.minimum((tt - t0) / r, (t1 - tt) / r), 0, 1)
buf *= (lift(4.3, 11.0, 2.5) * lift(2.5, 4.3, 3.0) * lift(48.0, 53.4, 6.0))[:, None]
for c in range(2): buf[:, c] = limit(buf[:, c], .62)
sf.write(os.path.join(OUT, 'mix.wav'), buf, SR)
print('mix →', os.path.join(OUT, 'mix.wav'), f'{len(buf) / SR:.1f}s, peak {np.abs(buf).max():.2f}')
