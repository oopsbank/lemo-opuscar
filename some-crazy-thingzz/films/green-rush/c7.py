# C7 check for "The Green Rush": every text layer on screen ≤ 6 words and held ≥ max(1.0, words/3 + 0.3) s.
# Reads story.json. Before 3.3 s the story captions are not drawn: the headline (0–1.5 s) and the phone post (1.6–3.75 s) carry lines 1–2.
# Run: python3 c7.py
import json, os
s = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'story.json')))
need = lambda n: max(1.0, n / 3 + .3)
fails = 0
def row(t0, t1, text, words=None, note=''):
    global fails
    n = words if words is not None else len(text.split()); hold = t1 - t0; ok = n <= 6 and hold >= need(n) - 1e-3
    fails += not ok
    print(('OK  ' if ok else 'FAIL'), f'{t0:6.2f}–{t1:5.2f}  hold {hold:4.2f} ≥ {need(n):4.2f}  {n}w  {text}{note}')
print(f"C7 check, story.json ({s['dur']} s): ≤ 6 words a layer, on screen ≥ max(1.0, words/3 + 0.3) s")
print('-- text layers in the first 3.3 s (one at a time)')
row(0.0, 1.5, 'BLACK SQUARE = CHEMICALS?', 3, '   (headline; "=" not counted)')
row(1.6, 3.75, 'TOOTHPASTE CODE · NATURAL · CHEMICALS', 4, '   (the phone post)')
print('-- burned captions (from 3.3 s)')
caps = [c for c in s['caps'] if c['t0'] >= 3.3]
for c in caps: row(c['t0'], c['t1'], c['text'])
ov = [(a['text'], b['text']) for a, b in zip(caps, caps[1:]) if b['t0'] < a['t1'] - 1e-3]
print('-- overlapping captions:', len(ov))
print('-- not burned (voice only, carried by the layers above):', ' | '.join(c['text'] for c in s['caps'] if c['t0'] < 3.3))
print('TOTAL FAIL:', fails)
