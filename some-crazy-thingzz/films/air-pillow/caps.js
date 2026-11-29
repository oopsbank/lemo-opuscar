// caps.js — word-by-word Shorts captions: heavy rounded sans, white with a thick black outline and a short hard drop shadow, centred lower-middle.
// groups: [{ t0, t1, text, hw? }] — `hw` is the punch word: the only word drawn yellow (STYLE §4: white captions, yellow only on the punch word).
// A cue too wide for one line at full size wraps to two lines (≤ 3 words each) instead of shrinking (phone legibility).
import { clamp, back } from '/core/lib.js';
export const CAP = { font: 'Baloo2', size: 92, y: .64, outline: 13, hot: '#ffd84a' };

export function capAt(groups, t) { for (const c of groups) if (t >= c.t0 && t < c.t1) return c; return null; }

const WEAK = new Set(['a', 'an', 'the', 'that', 'this', 'for', 'to', 'of', 'my', 'on', 'is', "it's", 'if', 'what', 'so']);
// the two-line split: both halves ≤ 3 words, balanced, preferring a break after punctuation and never after a small word
export function splitCap(text) {
  const w = text.split(' '); let best = null;
  for (let k = 1; k < w.length; k++) {
    const a = w.slice(0, k), b = w.slice(k); if (a.length > 3 || b.length > 3) continue;
    const last = a[a.length - 1], sa = a.join(' '), sb = b.join(' ');
    const score = Math.abs(sa.length - sb.length) - (/[!?.,:]$/.test(last) ? 20 : 0) + (WEAK.has(last.toLowerCase().replace(/[^a-z']/g, '')) ? 6 : 0);
    if (!best || score < best.score) best = { score, rows: [sa, sb] };
  }
  return best ? best.rows : [text];
}

export function drawCaps(g, groups, t, W, H) {
  const c = capAt(groups, t); if (!c) return null;
  const k = clamp((t - c.t0) / .12), s = 1.18 - .18 * back(k, 2.2);
  const x = W / 2, y = H * CAP.y, maxW = W * .86, lh = CAP.size * 1.04;
  g.save();
  g.font = `800 ${CAP.size}px ${CAP.font}`;
  const wOf = r => g.measureText(r).width + CAP.outline * 2;
  const rows = wOf(c.text) > maxW ? splitCap(c.text) : [c.text];
  const fit = Math.min(1, ...rows.map(r => maxW / wOf(r)));   // only if a row still overflows
  g.translate(x, y); g.scale(s * fit, s * fit);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.miterLimit = 2;
  g.lineWidth = CAP.outline * 2; g.strokeStyle = '#000';
  const ry = i => (i - (rows.length - 1) / 2) * lh;
  rows.forEach((r, i) => { g.save(); g.translate(0, ry(i) + 7); g.fillStyle = '#000'; g.strokeText(r, 0, 0); g.fillText(r, 0, 0); g.restore(); });   // hard drop shadows first
  rows.forEach((r, i) => { g.strokeText(r, 0, ry(i));
    const sp = g.measureText(' ').width; let x = -g.measureText(r).width / 2; g.textAlign = 'left';
    for (const w of r.split(' ')) { g.fillStyle = c.hw && w === c.hw ? CAP.hot : '#fff'; g.fillText(w, x, ry(i)); x += g.measureText(w).width + sp; }
    g.textAlign = 'center'; });
  const w = Math.max(...rows.map(r => g.measureText(r).width));
  g.restore();
  const hh = (rows.length * lh) / 2;
  return { id: 'cap', text: c.text, x0: x - w / 2 - CAP.outline, x1: x + w / 2 + CAP.outline, y0: y - hh, y1: y + hh };
}
