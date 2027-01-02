# Азу тістің кесіндісі мен жақ сүйегі (tooth3.js); өрістері tooth_fld.py
import numpy as np, math, json
from numba import njit
from kit import *
DIV = 1.; NM = {0: 'tooth', 1: 'jaw', 2: 'jawL'}; COST = 6.
D3 = np.fromfile('/tmp/h/tooth_d.bin', np.float32).reshape(166, 172, 92); D2 = np.fromfile('/tmp/h/tooth_2.bin', np.float32).reshape(332, 344); H = .008; H2 = .008 * 165 / 331; H3 = .008 * 171 / 343; AX, AY, AZ = -.66, -.78, -.66
RT = json.load(open('/tmp/h/tooth_rt.json')); CN = []
for k in (0, 1):
    r = RT[k]; l = r[-1]; CN.append(chain([(.085 if k else -.055, .09, 0., .034), (.075 if k else -.045, .02, 0., .032), (l[0] * .86, -.10, 0., .027)] + [(a[0], a[1], 0., .025 - .012 * i / len(r)) for i, a in enumerate(r[::-1])], 40))
CN = np.vstack(CN); AP = (RT[1][0][0], RT[1][0][1] - .03)
BOX = {0: ((-.60, -.55, -.62), (.60, .55, .02), .0062, 40000), 1: ((-.565, -.72, -.62), (.565, .33, .02), .0062, 60000), 2: ((-.565, -.72, -.62), (.565, .33, .02), .0062, 60000)}
def drop(c, n, p): return (n[:, 2] < -.5) | ((p > 0) & (n[:, 1] < -.7) & (c[:, 1] < -.68)) | ((p == 1) & (c[:, 2] < -.08) & (c[:, 1] < .0) & (abs(c[:, 0]) < .5))
@njit(**J)
def d3(x, y, z):
    u = cl((x - AX) / H, 0., 164.99); v = cl((y - AY) / H, 0., 170.99); w = cl((z - AZ) / H, 0., 90.99); i = int(u); j = int(v); k = int(w); u -= i; v -= j; w -= k; s = 0.
    for a in range(2):
        for b in range(2):
            for c in range(2): s += D3[i + a, j + b, k + c] * (u if a else 1 - u) * (v if b else 1 - v) * (w if c else 1 - w)
    return s
@njit(**J)
def d2(x, y):
    u = cl((x - AX) / H2, 0., 330.99); v = cl((y - AY) / H3, 0., 342.99); i = int(u); j = int(v); u -= i; v -= j; return (D2[i, j] * (1 - v) + D2[i, j + 1] * v) * (1 - u) + (D2[i + 1, j] * (1 - v) + D2[i + 1, j + 1] * v) * u
@njit(**J)
def canal(x, y):
    d = 9.
    for i in range(len(CN)): d = min(d, cap(x, y, 0., CN, i)[0])
    return d
@njit(**J)
def pulp(x, y): return smin(smax(.160 - d2(x, y), -.05 - y, .03), canal(x, y), .018)
@njit(**J)
def gtop(x, z, lo):  # қызыл иектің үсті
    r = math.hypot(x * .95, z); return .125 - .35 * lo * ss(.45, .25, r) + .10 * ss(.31, .5, abs(x)) - .02 * math.sin(x * 7) - .10 * ss(-.25, -.55, z) + .012 * (fbm(x * 9, z * 9, 2., 2) - .5)
@njit(**J)
def btop(x, lo): return -.02 - .26 * lo * ss(.55, .25, abs(x)) + .05 * ss(.33, .5, abs(x)) + .010 * (fbm(x * 9, 3., 1., 2) - .5)
@njit(**J)
def trab(x, y, z):  # кеуекті сүйек: теріс – қуыс
    w = .05 * (fbm(x * 5, y * 5, z * 5, 2) - .5); a, b = worley((x + w) * 11., (y - w) * 11., (z + .6) * 11.); c, e = worley(x * 21., y * 21., z * 21. + 7); return min((.25 - (b - a)) / 11. * .9 + .002, ((.34 - (e - c)) / 21. + .003))
@njit(**J)
def jaw(x, y, z, lo):
    d = max(max(abs(x) - .55, -.70 - y), max(-.60 - z, z)); o = d3(x, y, z); d = smax(d, y - gtop(x, z, lo), .03); g = .004 + (.030 * lo * ss(-.32, -.15, y) + .010 * ss(-.0, .1, y)); d = smax(d, -(o - g) if g > .0041 else -(o - .003), .008)
    b = btop(x, lo)
    if z > -.12 and y < b - .028 and o > .036: d = smax(d, -max(trab(x, y, z), -z - .055), .006)
    return d
@njit(**J)
def sdf(x, y, z, p):
    if p == 0:
        d = smax(d3(x, y, z), z, .004); f = pulp(x, y); q = math.hypot(max(0., .045 + f), z) - .045 if z > -.1 else 9.; return smax(d, -q, .005)
    return jaw(x, y, z, 0. if p == 1 else 1.)
