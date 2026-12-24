// Generates the Heroes frames: `node design/themes/heroes/frames.cjs <output folder>`.
// action-ring: comic speed lines on a cream band with a red rim.
// beam-ring: a red energy ring with a crackling zigzag and sparks.
const fs = require('fs');
const path = require('path');

const out = process.argv[2];
const INK = '#111';
const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">${body}</svg>\n`;
const f1 = (n) => n.toFixed(1);
const pt = (r, a) => [200 + r * Math.cos(a), 200 + r * Math.sin(a)];

// Small seeded random so the frames are the same on every run.
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const spark = (x, y, s, fill) =>
  `<path d="M${f1(x)} ${f1(y - s)}l${f1(s * 0.3)} ${f1(s * 0.7)} ${f1(s * 0.7)} ${f1(s * 0.3)}-${f1(s * 0.7)} ${f1(s * 0.3)}-${f1(s * 0.3)} ${f1(s * 0.7)}-${f1(s * 0.3)}-${f1(s * 0.7)}-${f1(s * 0.7)}-${f1(s * 0.3)} ${f1(s * 0.7)}-${f1(s * 0.3)}z" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;

function actionRing() {
  let lines = '';
  const n = 56;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand() * 0.03;
    const inner = 168 + rand() * 18;
    const w = 0.018 + rand() * 0.02;
    const [x1, y1] = pt(196, a - w);
    const [x2, y2] = pt(196, a + w);
    const [x3, y3] = pt(inner, a);
    lines += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}L${f1(x3)} ${f1(y3)}z`;
  }
  return svg(
    `<circle cx="200" cy="200" r="181" fill="none" stroke="${INK}" stroke-width="38"/>` +
      `<circle cx="200" cy="200" r="181" fill="none" stroke="#FCF6E8" stroke-width="28"/>` +
      `<path d="${lines}" fill="${INK}"/>` +
      `<circle cx="200" cy="200" r="166" fill="none" stroke="${INK}" stroke-width="9"/>` +
      `<circle cx="200" cy="200" r="166" fill="none" stroke="#E53935" stroke-width="4"/>` +
      `<circle cx="200" cy="200" r="196" fill="none" stroke="#E53935" stroke-width="5"/>` +
      spark(58, 86, 22, '#F9A825') +
      spark(346, 318, 18, '#F9A825') +
      spark(338, 76, 13, '#42A5F5'),
  );
}

function beamRing() {
  let zig = '';
  const n = 64;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 182 + (i % 2 ? 7 : -7) * (0.6 + rand() * 0.6);
    const [x, y] = pt(r, a);
    zig += `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`;
  }
  const sparks = [0.4, 1.5, 2.6, 3.9, 5.2]
    .map((a, i) => {
      const [x, y] = pt(182, a);
      return spark(x, y, i % 2 ? 12 : 16, '#FCF6E8');
    })
    .join('');
  return svg(
    `<circle cx="200" cy="200" r="182" fill="none" stroke="#E53935" stroke-width="34" opacity=".18"/>` +
      `<circle cx="200" cy="200" r="182" fill="none" stroke="${INK}" stroke-width="24"/>` +
      `<circle cx="200" cy="200" r="182" fill="none" stroke="#E53935" stroke-width="16"/>` +
      `<path d="${zig}z" fill="none" stroke="#FF8A80" stroke-width="4" stroke-linejoin="round"/>` +
      `<circle cx="200" cy="200" r="182" fill="none" stroke="#FCF6E8" stroke-width="2.5"/>` +
      sparks,
  );
}

fs.writeFileSync(path.join(out, 'action-ring.svg'), actionRing());
fs.writeFileSync(path.join(out, 'beam-ring.svg'), beamRing());
