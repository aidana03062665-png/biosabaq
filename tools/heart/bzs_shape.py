# Ірі жеке сүйектер: ауыз омыртқа, білік омыртқа, кеуде және бел омыртқасы, ортан жіліктің кесіндісі (сау / остеопороз), сары кемік (skel3.js); өрісі bone_vox.py
import numpy as np, math, json
from numba import njit
from kit import *
DIV = 1.; COST = 5.; MINC = 200
NM = dict(enumerate(['atlas', 'axis', 'thor', 'lumb', 'fem', 'femO', 'marrow']))
JB = {int(k): v for k, v in json.load(open('/tmp/h/bz_bb.json')).items()}; FB = np.fromfile('/tmp/h/bz_f.bin', np.float32)
AA = np.array([JB[k]['a'] for k in range(5)]); NN = np.array([JB[k]['n'] for k in range(5)], np.int64); H = .0125; OO = np.array([JB[k]['o'] for k in range(5)], np.int64)
F4 = FB[OO[4]:].reshape(NN[4]); _i = np.argwhere(F4 < 0) * H + AA[4]; _s = _i[_i[:, 1] < -.6]; _h = _i[_i[:, 1] > 1.0]
XS, ZS = _s[:, 0].mean(), _s[:, 2].mean(); _q = _i[(_i[:, 0] > _i[:, 0].max() - .35)]; XH, ZH, YH = _q[:, 0].mean(), _q[:, 2].mean(), _q[:, 1].mean(); KZ = (ZH - ZS) / (XH - XS)
from scipy import ndimage as _nd
_in = F4 < 0; _n = _in.sum(2); _z = np.where(_n > 0, (_in * np.arange(_in.shape[2])).sum(2) / np.maximum(_n, 1), 0.) * H + AA[4, 2]; _k = _nd.distance_transform_edt(_n < 4, return_distances=False, return_indices=True); ZM = _nd.gaussian_filter(_z[_k[0], _k[1]], 5).astype(np.float64)  # кесінді беті жіліктің ортасымен жүреді
if __name__ == '__main__': print(XS, ZS, XH, YH, ZH)
BOX = {p: (tuple(AA[p] + 3 * H), tuple(AA[p] + H * (NN[p] - 4)), .0085, t) for p, t in ((0, 9000), (1, 11000), (2, 13000), (3, 15000))}
_a = tuple(AA[4] + 3 * H); _b = tuple(AA[4] + H * (NN[4] - 4)); BOX[4] = (_a, _b, .0065, 52000); BOX[5] = (_a, _b, .0065, 40000); BOX[6] = (_a, (_b[0], .1, _b[2]), .009, 5000)
@njit(**J)
def fld(x, y, z, p):
    u = (x - AA[p, 0]) / H; v = (y - AA[p, 1]) / H; w = (z - AA[p, 2]) / H; n0 = NN[p, 0]; n1 = NN[p, 1]; n2 = NN[p, 2]; a = cl(u, 0., n0 - 1.001); b = cl(v, 0., n1 - 1.001); c = cl(w, 0., n2 - 1.001); ou = H * math.sqrt((u - a) ** 2 + (v - b) ** 2 + (w - c) ** 2)
    i = int(a); j = int(b); k = int(c); u = a - i; v = b - j; w = c - k; s = 0.; o = OO[p]
    for e in range(2):
        for f in range(2): q = o + ((i + e) * n1 + j + f) * n2 + k; s += (FB[q] * (1 - w) + FB[q + 1] * w) * (u if e else 1 - u) * (v if f else 1 - v)
    return s + ou
@njit(**J)
def plane(x, y, z):
    u = cl((x - AA[4, 0]) / H, 0., NN[4, 0] - 1.001); v = cl((y - AA[4, 1]) / H, 0., NN[4, 1] - 1.001); i = int(u); j = int(v); u -= i; v -= j; return (z - ((ZM[i, j] * (1 - v) + ZM[i, j + 1] * v) * (1 - u) + (ZM[i + 1, j] * (1 - v) + ZM[i + 1, j + 1] * v) * u)) * .9
@njit(**J)
def cort(x, y, z, p):  # тығыз заттың қалыңдығы
    k = ss(-.15, .25, y); t = .078 * (1 - k) + .024 * k; return t * (.55 if p == 5 else 1.)
@njit(**J)
def foam(x, y, z, p):  # кеуекті заттың қабырғалары: <0 – сүйек
    s = 21. if p == 4 else 13.; a = -.55 * ss(XS, XH, x); c = math.cos(a); q = math.sin(a); u = x * c - y * q; v = x * q + y * c; a, b = worley(u * s, v * s * .62, z * s); return ((b - a) - (.30 if p == 4 else .17)) / s * .55
@njit(**J)
def cav(x, y, z): return ss(.02, -.22, y + .25 * (noise(x * 9, y * 9, z * 9) - .5))  # сүйек қуысы
@njit(**J)
def sdf(x, y, z, p):
    if p < 4: return fld(x, y, z, p) + .006 * (fbm(x * 5, y * 5, z * 5, 2) - .5)
    d = fld(x, y, z, 4) + .006 * (fbm(x * 5, y * 5, z * 5, 2) - .5); pl = plane(x, y, z); bot = -1.10 - y
    if p == 6: return max(d + .070, pl + .028 + .012 * noise(x * 26, y * 26, z * 26), bot - .0 , y + .30 + .12 * noise(x * 8, 3., 1.))
    b = max(d, pl, bot); i = d + cort(x, y, z, p)
    if i < .03 and pl > -.20:
        k = cav(x, y, z); void = -foam(x, y, z, p) if k < .5 else -9.; void = void * (1 - k) * 1.
        if k > .5: void = -.05
        v = max(i, void if k < .5 else i, -pl - .11)   # қуыс: ішінде және ұяшық ішінде
        b = smax(b, -v, .004)
    return b
