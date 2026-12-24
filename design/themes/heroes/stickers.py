# Generates the Heroes "lightning" and "web-splat" stickers:
# `python design/themes/heroes/stickers.py src/themes/heroes/stickers`. Seeded, so runs are stable.
import math, os, sys, random
out = sys.argv[1]
def svg(defs, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">\n<defs>\n{defs}\n</defs>\n{body}\n</svg>\n'
f = lambda n: (f'{n:.1f}').rstrip('0').rstrip('.')
# userSpaceOnUse: the bolt is cut into thin pieces whose own boxes would clip the blur.
BLUR = lambda i, sd: f'<filter id="{i}" filterUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><feGaussianBlur stdDeviation="{sd}"/></filter>'

def displace(p, q, depth, rough, rnd):
    if depth == 0: return [p, q]
    mx, my = (p[0]+q[0])/2, (p[1]+q[1])/2
    dx, dy = q[0]-p[0], q[1]-p[1]
    L = math.hypot(dx, dy)
    off = rnd.uniform(-1, 1) * rough * L
    m = (mx - dy/L*off, my + dx/L*off)
    a = displace(p, m, depth-1, rough, rnd)
    return a[:-1] + displace(m, q, depth-1, rough, rnd)

def ribbon(pts, w0, w1):
    n = len(pts); left = []; right = []
    for i, (x, y) in enumerate(pts):
        a = pts[max(i-1, 0)]; b = pts[min(i+1, n-1)]
        dx, dy = b[0]-a[0], b[1]-a[1]; L = math.hypot(dx, dy) or 1
        w = (w0 + (w1-w0)*i/(n-1)) / 2
        left.append((x - dy/L*w, y + dx/L*w)); right.append((x + dy/L*w, y - dx/L*w))
    poly = left + right[::-1]
    return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in poly) + 'z'

rnd = random.Random(21)
main = displace((148, 12), (66, 176), 5, 0.28, rnd)
br1 = displace(main[9], (main[9][0]-48, main[9][1]+22), 3, 0.3, rnd)
br2 = displace(main[18], (main[18][0]+46, main[18][1]+30), 3, 0.3, rnd)
br3 = displace(main[24], (main[24][0]-40, main[24][1]+6), 3, 0.3, rnd)
def path_of(pts):
    return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in pts)
def layers(pts, w0, w1, pieces=4):
    out_ = ''
    n = len(pts) - 1
    for k in range(pieces):
        a = round(n * k / pieces); b = round(n * (k + 1) / pieces)
        seg = path_of(pts[a:b + 1])
        w = w0 + (w1 - w0) * k / (pieces - 1)
        j = 'stroke-linejoin="miter" stroke-miterlimit="6" stroke-linecap="round" fill="none"'
        out_ += (f'<path d="{seg}" stroke="#00B0FF" stroke-width="{f(w*2.4)}" opacity=".5" filter="url(#w)" {j}/>'
                 f'<path d="{seg}" stroke="#40C4FF" stroke-width="{f(w)}" filter="url(#m)" {j}/>'
                 f'<path d="{seg}" stroke="#FFFFFF" stroke-width="{f(w*.42)}" {j}/>')
    return out_
defs = BLUR('w', 7) + BLUR('m', 1.4) + '<radialGradient id="flash"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#E1F5FE"/><stop offset=".65" stop-color="#40C4FF" stop-opacity=".7"/><stop offset="1" stop-color="#00B0FF" stop-opacity="0"/></radialGradient>'
body = layers(br1, 4.4, 2.6, 2) + layers(br2, 4.4, 2.6, 2) + layers(br3, 4, 2.4, 2) + layers(main, 7, 4.5) + '<circle cx="66" cy="176" r="20" fill="url(#flash)"/>'
open(os.path.join(out, 'lightning.svg'), 'w').write(svg(defs, body))

# Web shot: a thrown net. Irregular spokes, sagging rings, a clump at the hub, three splats.
rnd = random.Random(4)
n = 9
rot = math.radians(12)
ang = [rot + 2*math.pi*i/n + rnd.uniform(-.2, .2) for i in range(n)]
lens = [rnd.uniform(55, 82) for _ in range(n)]
rings = [18, 34, 52]
paths = []
for a, L in zip(ang, lens):
    paths.append(f'M100 100L{f(100+L*math.cos(a))} {f(100+L*math.sin(a))}')
for r0 in rings:
    ring = [min(r0 * rnd.uniform(.85, 1.12), L - 6) for L in lens]
    for i in range(n):
        j = (i+1) % n
        a1, a2 = ang[i], ang[j] + (2*math.pi if j == 0 else 0)
        r1, r2 = ring[i], ring[j]
        x1, y1 = 100+r1*math.cos(a1), 100+r1*math.sin(a1)
        x2, y2 = 100+r2*math.cos(a2), 100+r2*math.sin(a2)
        am = (a1+a2)/2; rc = (r1+r2)/2 * rnd.uniform(.66, .76)
        paths.append(f'M{f(x1)} {f(y1)}Q{f(100+rc*math.cos(am))} {f(100+rc*math.sin(am))} {f(x2)} {f(y2)}')
d = ''.join(paths)
body = (f'<path d="{d}" fill="none" stroke="#111" stroke-width="6.6" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<path d="{d}" fill="none" stroke="#F4F6FA" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>')
hub = []
for i in range(10):
    a = 2*math.pi*i/10
    r = 8 * rnd.uniform(.75, 1.15)
    hub.append((100 + r*math.cos(a), 100 + r*math.sin(a)))
hd = 'M' + ' '.join(f'{f(x)} {f(y)}' for x, y in hub[:1])
for i in range(1, 11):
    p0 = hub[i-1]; p1 = hub[i % 10]
    hd += f'Q{f(p0[0] + (p0[0]-100)*.25)} {f(p0[1] + (p0[1]-100)*.25)} {f((p0[0]+p1[0])/2)} {f((p0[1]+p1[1])/2)}'
body += f'<path d="{hd}z" fill="#F4F6FA" stroke="#111" stroke-width="3.2" stroke-linejoin="round"/>'
for i in (1, 4, 7):
    a, L = ang[i], lens[i]
    x, y = 100+L*math.cos(a), 100+L*math.sin(a)
    deg = math.degrees(a)
    body += (f'<path d="M-6 0C-6-3.5-2-5 1-4.2 4-3.4 7-1.6 7 0S4 3.4 1 4.2-6 3.5-6 0z" '
             f'transform="translate({f(x)} {f(y)}) rotate({f(deg)})" fill="#F4F6FA" stroke="#111" stroke-width="2.6" stroke-linejoin="round"/>')
open(os.path.join(out, 'web-splat.svg'), 'w').write(svg('', body))
