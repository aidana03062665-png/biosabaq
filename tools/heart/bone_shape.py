# Бүкіл қаңқа: нақты сүйектер (BodyParts3D), өрісі bone_vox.py-дан; бас сүйегі – skull_shape.py өрісінен. Тек оң жағы, сол жағы JS-те айнадан салынады (skel3.js)
import numpy as np, math, json
from numba import njit
from kit import *
import skull_shape as SK
DIV = 3.; COST = 5.; MINC = 120; KEEP = {0: .03, 12: .1, 13: .1, 8: .1}
NM = dict(enumerate(['skull', 'mand', 'spine', 'disc', 'ribs', 'cart', 'scap', 'clav', 'hum', 'fore', 'hand', 'hip', 'femur', 'shank', 'foot', 'pat']))
JB = {int(k): v for k, v in json.load(open('/tmp/h/bones_bb.json')).items()}; FB = np.fromfile('/tmp/h/bones_f.bin', np.float32)
AA = np.zeros((16, 3)); NN = np.ones((16, 3), np.int64); HH = np.ones(16); OO = np.zeros(16, np.int64)
for k, v in JB.items(): AA[k] = v['a']; NN[k] = v['n']; HH[k] = v['h']; OO[k] = v['o']
TR = {0: 15000, 1: 5000, 2: 17000, 3: 2500, 4: 17000, 5: 3500, 6: 5000, 7: 1800, 8: 3200, 9: 4200, 10: 9500, 11: 7000, 12: 4800, 13: 4800, 14: 9500, 15: 600}
HV = {6: .0065, 0: .0075, 1: .0075, 10: .0068, 14: .0085}
BOX = {}
for p in range(2, 16): a = AA[p] + HH[p] * 3; b = AA[p] + HH[p] * (NN[p] - 4); BOX[p] = (tuple(a), tuple(b), HV.get(p, .0095), TR[p])
FC = np.fromfile('/tmp/h/skull_c.bin', np.float32).reshape(SK.N); Q = 3 / 3.4
_b = np.array(SK.BB); _u = _b[:12]; _lo = _u[:, 0].min(0) - [.04, 0, 0]; _hi = _u[:, 1].max(0) + [.04, 0, 0]
for p, lo, hi in ((0, _lo, _hi), (1, _b[12][0], _b[12][1])): BOX[p] = (tuple(np.array(lo) * Q + np.array([0, 7.2, -.15])), tuple(np.array(hi) * Q + np.array([0, 7.2, -.15])), HV[p], TR[p])
from scipy import ndimage as _nd
_m = SK.FU < .002; _X, _Y, _Z = np.meshgrid(SK.AX + SK.H * np.arange(SK.N[0]), SK.AY + SK.H * np.arange(SK.N[1]), SK.AZ + SK.H * np.arange(SK.N[2]), indexing='ij'); _bx = (((np.abs(_X) > .30) & (_Z < .52) & (_Y < .25)) | (_Z < -.2)) & (_Y > -.45)
_mp = np.pad(_m, 16); _c = (_nd.distance_transform_edt(_nd.distance_transform_edt(~_mp) < 11) > 11)[16:-16, 16:-16, 16:-16]  # самайдағы саңылау жабылады
_c = _nd.gaussian_filter((_c & _bx).astype(np.float32), 1.5); SKU = np.minimum(SK.FU, (.5 - _c) * .018 + .002 * (_c < .01)).astype(np.float32); SKU = _nd.gaussian_filter(np.where(_c > .02, SKU, SK.FU), .9).astype(np.float32)
@njit(**J)
def fld(x, y, z, p):
    h = HH[p]; u = (x - AA[p, 0]) / h; v = (y - AA[p, 1]) / h; w = (z - AA[p, 2]) / h; n0 = NN[p, 0]; n1 = NN[p, 1]; n2 = NN[p, 2]; a = cl(u, 0., n0 - 1.001); b = cl(v, 0., n1 - 1.001); c = cl(w, 0., n2 - 1.001); ou = h * math.sqrt((u - a) ** 2 + (v - b) ** 2 + (w - c) ** 2)
    i = int(a); j = int(b); k = int(c); u = a - i; v = b - j; w = c - k; s = 0.; o = OO[p]
    for e in range(2):
        for f in range(2):
            q = o + ((i + e) * n1 + j + f) * n2 + k; s += (FB[q] * (1 - w) + FB[q + 1] * w) * (u if e else 1 - u) * (v if f else 1 - v)
    return s + ou
@njit(**J)
def sk(x, y, z): return x / Q, (y - 7.2) / Q, (z + .15) / Q
@njit(**J)
def sdf(x, y, z, p):
    if p < 2:
        a, b, c = sk(x, y, z); o = max(0., abs(a) - .54, abs(b) - .6, abs(c + .05) - .78)
        if p == 1: return (SK.sdf(a, b, c, 12) + 0. * o) * Q
        d = SK.tri(SKU, a, b, c) + SK.rough(a, b, c) + .95 * max(0., -.536 - a, a - .531)
        g = max(.43 - abs(a), .0 - b); g2 = max(c + .38, b - .12); h = SK.tri(FC, a, b, c) + .95 * max(0., -.536 - a, a - .531); d = smin(d, max(abs(h + .018) - .018, min(g, g2)), .012); t = SK.teeth(a, b, c, 0) if b < -.43 else 9.
        if t < .08: d = min(smax(d, .003 - t, .004), t)
        return d * Q
    return fld(x, y, z, p) + .004 * (fbm(x * 9, y * 9, z * 9, 2) - .5)
