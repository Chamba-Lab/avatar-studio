// Generates the Heroes frames: `node design/themes/heroes/frames.cjs <output folder>`.
// Both share a gunmetal band (r 166–200). Hard parts get the ink outline; light gets none and is
// built from a wide blurred layer, a medium layer and a white-hot core.
// blast-ring: one red energy arc running round the band, with a burst where it ends.
// ruby-ring: twelve ruby segments set in the band, glowing onto its inner edge.
const fs = require('fs');
const path = require('path');

const out = process.argv[2];
const INK = '#111';
const f1 = (n) => n.toFixed(1);
const svg = (defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><defs>${defs}<clipPath id="c"><circle cx="200" cy="200" r="199"/></clipPath></defs><g clip-path="url(#c)">${body}</g></svg>\n`;
const blur = (id, sd) =>
  `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
const pt = (r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [200 + r * Math.cos(a), 200 + r * Math.sin(a)];
};
const arc = (r, from, to) => {
  const [x1, y1] = pt(r, from);
  const [x2, y2] = pt(r, to);
  return `M${f1(x1)} ${f1(y1)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${f1(x2)} ${f1(y2)}`;
};
const band =
  `<circle cx="200" cy="200" r="183" fill="none" stroke="${INK}" stroke-width="34"/>` +
  `<circle cx="200" cy="200" r="182" fill="none" stroke="#2B2B33" stroke-width="24"/>` +
  `<circle cx="200" cy="200" r="191" fill="none" stroke="#4A4752" stroke-width="3"/>`;
const star = (x, y, s) =>
  `<path d="M${f1(x)} ${f1(y - s)}l${f1(s * 0.16)} ${f1(s * 0.84)} ${f1(s * 0.84)} ${f1(s * 0.16)}-${f1(s * 0.84)} ${f1(s * 0.16)}-${f1(s * 0.16)} ${f1(s * 0.84)}-${f1(s * 0.16)}-${f1(s * 0.84)}-${f1(s * 0.84)}-${f1(s * 0.16)} ${f1(s * 0.84)}-${f1(s * 0.16)}z" fill="#FFFFFF"/>`;

function blastRing() {
  const from = 150;
  const to = 400;
  const tail = 80;
  const [bx, by] = pt(182, to);
  const defs =
    blur('w', 7) +
    blur('m', 1.6) +
    `<radialGradient id="burst"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".3" stop-color="#FFF3F0"/><stop offset=".6" stop-color="#FF1744" stop-opacity=".85"/><stop offset="1" stop-color="#E53935" stop-opacity="0"/></radialGradient>`;
  // The arc grows out of nothing: its first `tail` degrees are short pieces that fade in.
  const layers = (d, o) =>
    `<path d="${d}" fill="none" stroke="#E53935" stroke-width="22" opacity="${f1(0.6 * o)}" filter="url(#w)"/>` +
    `<path d="${d}" fill="none" stroke="#FF1744" stroke-width="10" opacity="${f1(o)}" filter="url(#m)"/>` +
    `<path d="${d}" fill="none" stroke="#FFF3F0" stroke-width="3.5" opacity="${f1(o)}"/>`;
  let body = '';
  const steps = 8;
  for (let i = 0; i < steps; i++) {
    const a = from + (tail * i) / steps;
    body += layers(arc(182, a, a + tail / steps + 0.6), (i + 1) / (steps + 1));
  }
  body += layers(arc(182, from + tail, to), 1);
  return svg(
    defs,
    band +
      body +
      `<circle cx="${f1(bx)}" cy="${f1(by)}" r="30" fill="url(#burst)"/>` +
      star(bx, by, 24),
  );
}

function rubyRing() {
  const n = 12;
  const gap = 9;
  let segs = '';
  let shine = '';
  for (let i = 0; i < n; i++) {
    const from = (i * 360) / n + gap / 2;
    const to = ((i + 1) * 360) / n - gap / 2;
    segs += arc(182, from, to);
    shine += arc(185, from + 4, from + 12);
  }
  const defs = blur('g', 4);
  return svg(
    defs,
    band +
      `<circle cx="200" cy="200" r="166" fill="none" stroke="#FF1744" stroke-width="6" opacity=".45" filter="url(#g)"/>` +
      `<path d="${segs}" fill="none" stroke="#FF1744" stroke-width="18" opacity=".55" filter="url(#g)"/>` +
      `<path d="${segs}" fill="none" stroke="${INK}" stroke-width="15"/>` +
      `<path d="${segs}" fill="none" stroke="#FF1744" stroke-width="9"/>` +
      `<path d="${shine}" fill="none" stroke="#FF8A80" stroke-width="2.5" stroke-linecap="round"/>`,
  );
}

fs.writeFileSync(path.join(out, 'blast-ring.svg'), blastRing());
fs.writeFileSync(path.join(out, 'ruby-ring.svg'), rubyRing());
