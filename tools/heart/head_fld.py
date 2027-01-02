# Бас кесіндісінің сұлбалары (head_ex.js → /tmp/h/head_ops.json, head3.js-тегі мм өлшемдер) → 2D қашықтық өрістері /tmp/h/head_f.bin
import json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
O = json.load(open('/tmp/h/head_ops.json')); R = 5; Z1, Z0, Y1, Y0 = 220, -32, 1650, 1326; W, Hh = (Z1 - Z0) * R, (Y1 - Y0) * R
K = {}
def put(k, *r):
    for a in r:
        for i in (range(a[0], a[1] + 1) if isinstance(a, tuple) else [a]): K[i] = k
put(1, 0); put(2, 1, (18, 21), 157); put(3, 29); put(4, 31); put(5, 158); put(6, 160); put(3, *range(161, 195, 2)); put(7, *range(195, 209, 2)); put(3, 209, 211, 213, 214, 244); put(8, 210, 212); put(9, 215); put(10, 221); put(11, 222); put(12, 224); put(13, (228, 240)); put(14, 242); put(15, 243); put(16, 246, 247); put(17, 248, 250); put(18, 249, 251); put(19, 254, 255)
I = Image.new('L', (W, Hh), 0); D = ImageDraw.Draw(I)
for i, e in [*enumerate(O), (158, O[158])]:
    if i not in K: continue
    P = [((Z1 - p[0]) * R, (Y1 - p[1]) * R) for p in e['P']]
    if e['t'] == 'F': D.polygon(P, fill=K[i])
    else:
        w = e['w'] * R
        if e['cls']: P = P + P[:2]
        D.line(P, fill=K[i], width=max(1, round(w)), joint='curve')
        for p in P: D.ellipse([p[0] - w / 2, p[1] - w / 2, p[0] + w / 2, p[1] + w / 2], fill=K[i])
out = Image.new('L', (W, Hh), 0); ImageDraw.Draw(out).polygon([((Z1 - p[0]) * R, (Y1 - p[1]) * R) for p in O[0]['P']], fill=1)
L = np.array(I); o = np.array(out) > 0; L[~o] = 0; q = L[1438:1500, 672:775]; q[q == 6] = 3; F = []
for k in range(20):
    m = o if k == 0 else L == k
    f = nd.gaussian_filter(m.astype(np.float32), 2.) > .5; d = nd.distance_transform_edt(~f) - nd.distance_transform_edt(f); F.append(nd.gaussian_filter(d, 1.5)[::2, ::2] / R / 40)
F = np.stack(F).astype(np.float32); print(F.shape, [int((L == k).sum() / R / R) for k in range(20)]); F.tofile('/tmp/h/head_f.bin'); Image.fromarray(L * 12).save('/tmp/h/head_l.png')
