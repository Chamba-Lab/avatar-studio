// Generates the Heroes frames: `node design/themes/heroes/frames.cjs <output folder>`.
// Both share a gunmetal band (r 166–200). Hard parts get the ink outline; light gets none and is
// built from a wide blurred layer, a medium layer and a white-hot core.
// blast-ring: one red energy arc running round the band, with a burst where it ends.
// ruby-ring: twelve ruby segments set in the band, glowing onto its inner edge.
// storm-ring: blue lightning crackling round a dark band.
const fs = require('fs');
const path = require('path');

const out = process.argv[2];
const INK = '#111';
const f1 = (n) => n.toFixed(1);
const svg = (defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><defs>${defs}<clipPath id="c"><circle cx="200" cy="200" r="200"/></clipPath></defs><g clip-path="url(#c)">${body}</g></svg>\n`;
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

// Small seeded random so the generated frames are the same on every run.
let seed = 11;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// storm-ring: dark band with blue lightning crackling round it (light: no outline). Each bolt is
// built by midpoint displacement of the radius, so it zigzags irregularly like real lightning.
function stormRing() {
  const bolt = (from, to, amp) => {
    let pts = [
      [from, 182],
      [to, 182],
    ];
    let a = amp;
    for (let level = 0; level < 5; level++) {
      const next = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [a0, r0] = pts[i - 1];
        const [a1, r1] = pts[i];
        const r = Math.min(196, Math.max(168, (r0 + r1) / 2 + (rand() * 2 - 1) * a));
        next.push([(a0 + a1) / 2, r], pts[i]);
      }
      pts = next;
      a *= 0.55;
    }
    return pts
      .map(([deg, r], i) => {
        const [x, y] = pt(r, deg);
        return `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`;
      })
      .join('');
  };
  const main = [
    [-20, 95, 16],
    [120, 215, 16],
    [235, 330, 16],
  ]
    .map(([a, b, amp]) => bolt(a, b, amp))
    .join('');
  const thin = [
    [60, 140, 12],
    [190, 260, 12],
    [300, 380, 12],
  ]
    .map(([a, b, amp]) => bolt(a, b, amp))
    .join('');
  // Short jagged forks jutting in and out of the main bolts, so they read as lightning, not wire.
  const forks = [
    [30, 1],
    [70, -1],
    [160, 1],
    [270, -1],
    [300, 1],
  ]
    .map(([deg, dir]) => {
      const steps = [
        [0, 0],
        [3, 6],
        [1, 11],
        [5, 16],
      ];
      return steps
        .map(([da, dr], i) => {
          const r = Math.min(198, Math.max(164, 182 + dir * dr));
          const [x, y] = pt(r, deg + da);
          return `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`;
        })
        .join('');
    })
    .join('');
  const flashes = [95, 215, 330]
    .map((a) => {
      const [x, y] = pt(182, a);
      return `<circle cx="${f1(x)}" cy="${f1(y)}" r="20" fill="url(#flash)"/>`;
    })
    .join('');
  const light = (d, w) =>
    `<path d="${d}" fill="none" stroke="#00B0FF" stroke-width="${w * 2.6}" stroke-linejoin="miter" stroke-linecap="round" opacity=".55" filter="url(#w)"/>` +
    `<path d="${d}" fill="none" stroke="#40C4FF" stroke-width="${w}" stroke-linejoin="miter" stroke-linecap="round" filter="url(#m)"/>` +
    `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${w * 0.4}" stroke-linejoin="miter" stroke-linecap="round"/>`;
  const defs =
    blur('w', 6) +
    blur('m', 1.2) +
    `<radialGradient id="flash"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#E1F5FE"/><stop offset=".65" stop-color="#40C4FF" stop-opacity=".7"/><stop offset="1" stop-color="#00B0FF" stop-opacity="0"/></radialGradient>`;
  return svg(
    defs,
    `<circle cx="200" cy="200" r="183" fill="none" stroke="${INK}" stroke-width="34"/>` +
      `<circle cx="200" cy="200" r="182" fill="none" stroke="#1B2433" stroke-width="24"/>` +
      `<circle cx="200" cy="200" r="191" fill="none" stroke="#2C3A50" stroke-width="3"/>` +
      light(thin, 2.4) +
      light(forks, 2.6) +
      light(main, 4.5) +
      flashes,
  );
}

fs.writeFileSync(path.join(out, 'blast-ring.svg'), blastRing());
fs.writeFileSync(path.join(out, 'ruby-ring.svg'), rubyRing());
fs.writeFileSync(path.join(out, 'storm-ring.svg'), stormRing());
