# Voice → timing data: caption word groups from Whisper word timestamps, and mouth envelopes for lip sync.
# python timing.py <voices_dir>   (reads lines.json, <voices_dir>/words.json and <id>.wav; writes story.json "caps"/"lines" and voices.json next to this file)
# Run it whenever the voice lines change; the page reads story.json and voices.json, mix.py reads lines.json for placement.
import os, sys, json
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); VD = sys.argv[1]
lines = json.load(open(os.path.join(D, 'lines.json')))
words = json.load(open(os.path.join(VD, 'words.json')))
story = json.load(open(os.path.join(D, 'story.json')))
caps, subs, env = [], [], {}
for L in lines:
    W = words[L['id']]; shown = (L.get('cap') or L['text']).split()
    if len(W) != len(shown): sys.exit(f"{L['id']}: whisper heard {len(W)} words, the caption has {len(shown)}: {W}")
    x, sr = sf.read(os.path.join(VD, L['id'] + '.wav'), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    dur = len(x) / sr; at = L['at']; i = 0; gs = []
    for g, n in enumerate(L['groups']):
        hw = L.get('hw') if L.get('hw') in shown[i:i + n] else None   # the punch word: the only yellow word (STYLE §4)
        gs.append({'t0': round(at + max(0, W[i][1] - .04), 3), 'text': ' '.join(shown[i:i + n]), 'hw': hw, 'who': L['who']}); i += n
    for a, b in zip(gs, gs[1:]): a['t1'] = b['t0']
    nw = len(shown)   # Clarity C7: a line stays up for at least words/3 + 0.3 s, never under 1 s
    gs[-1]['t1'] = round(max(at + dur + .35, gs[0]['t0'] + nw / 3 + .3, gs[0]['t0'] + 1.0, gs[-1]['t0'] + .55) + .0015, 3)
    # lines.json may pin the caption to the picture: capFrom / capTo (e.g. end it at a cut so it isn't read as the next speaker's line); C7 still holds
    if 'capFrom' in L: gs[0]['t0'] = L['capFrom']
    if 'capTo' in L: gs[-1]['t1'] = L['capTo']
    if gs[-1]['t1'] - gs[0]['t0'] < max(1.0, nw / 3 + .3) - 1e-6: sys.exit(f"{L['id']}: capFrom/capTo leave {gs[-1]['t1'] - gs[0]['t0']:.2f} s, C7 needs {max(1.0, nw / 3 + .3):.2f}")
    caps += [{k: v for k, v in c.items() if v is not False and v is not None} for c in gs]
    subs.append({'t0': gs[0]['t0'], 't1': gs[-1]['t1'], 'text': L.get('cap') or L['text']})
    hop = sr // 24; rms = [float(np.sqrt(np.mean(x[k:k + hop] ** 2))) for k in range(0, len(x), hop)]
    m = max(rms) or 1; env[L['id']] = {'at': at, 'who': L['who'], 'rate': 24, 'v': [round(v / m, 3) for v in rms]}
for a, b in zip(caps, caps[1:]):   # a caption never overlaps the next one
    if a['t1'] > b['t0']: a['t1'] = b['t0']
story['caps'] = caps; story['lines'] = subs
json.dump(story, open(os.path.join(D, 'story.json'), 'w'), indent=1)
json.dump(env, open(os.path.join(D, 'voices.json'), 'w'))
for c in caps: print(f"{c['t0']:6.2f}–{c['t1']:6.2f} {c['text']}{'  [' + c['hw'] + ']' if c.get('hw') else ''}")
# Clarity C7: no caption under 1 s. Within a line, a short group holds longer and the next group starts a little later (≤ 0.3 s lag).
story = json.load(open(os.path.join(D, 'story.json')))
cs = story['caps']
for a, b in zip(cs, cs[1:]):
    if a['t1'] - a['t0'] < 1.0 and abs(a['t1'] - b['t0']) < 1e-6 and a['who'] == b['who']:
        a['t1'] = b['t0'] = round(a['t0'] + 1.0, 3)
for c in cs: c['t1'] = max(c['t1'], round(c['t0'] + 1.0, 3))
for a, b in zip(cs, cs[1:]):
    if a['t1'] > b['t0']: a['t1'] = b['t0']
json.dump(story, open(os.path.join(D, 'story.json'), 'w'), indent=1)
print('min hold', min(c['t1'] - c['t0'] for c in cs))
