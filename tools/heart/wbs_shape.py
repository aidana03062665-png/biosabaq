# Ақ қан жасушалары: g/wb (immune3.js → wbc). Бөлік: 0 нейтрофил, 1 эозинофил, 2 базофил, 3 лимфоцит, 4 моноцит, 5 плазмалық, 6 бүтін (қатпарлы беті). Радиусы 1, DIV .5
import numpy as np, math
from numba import njit
from kit import *
DIV = .5; COST = 4.; MINC = 80
TY = 'neblmpf'.replace(' ', '')
NM = {}
for i, k in enumerate(TY): NM[10 + i] = k + 'mem'; NM[20 + i] = k + 'nu'; NM[30 + i] = k + 'gr'
BOX = {i: ((-.56, -.56, -.56), (.56, .56, .10 if i < 6 else .56), .0070, [24000, 26000, 26000, 20000, 24000, 24000, 16000][i]) for i in range(7)}
# ядро бөліктері: x, y, радиус; көрші бөліктері арасындағы дәнекердің жуандығы
NU = np.zeros((6, 4, 3)); NC = np.array([4, 2, 3, 1, 3, 1]); BR = np.array([.045, .07, .17, 0., .30, 0.])
for i, l in enumerate([[[-.40, .16, .26], [-.10, .42, .24], [.28, .24, .26], [.26, -.20, .24]], [[-.34, .14, .36], [.34, .04, .36]], [[-.28, .26, .30], [.02, -.04, .27], [.28, -.28, .30]], [[.04, .0, .70]], [[-.14, .42, .32], [-.38, .02, .34], [-.10, -.40, .32]], [[.36, .12, .42]]]):
    for j, e in enumerate(l): NU[i, j] = e
@njit(**J)
def nuc(x, y, z, p):
    m = 9.; k = .05 if p == 0 else .10
    for i in range(NC[p]):
        m = smin(m, math.sqrt((x - NU[p, i, 0]) ** 2 + (y - NU[p, i, 1]) ** 2 + (z * 1.1) ** 2) - NU[p, i, 2], k)
        if i: 
            ax = NU[p, i - 1, 0]; ay = NU[p, i - 1, 1]; bx = NU[p, i, 0] - ax; by = NU[p, i, 1] - ay; h = cl(((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by), 0., 1.); m = smin(m, math.sqrt((x - ax - h * bx) ** 2 + (y - ay - h * by) ** 2 + z * z) - BR[p], k)
    return m + .035 * (fbm(x * 5 + p, y * 5, z * 5, 2) - .5)
rg = np.random.default_rng(5); GR = np.zeros((6, 150, 4)); GN = np.zeros(6, np.int64); MI = np.zeros((6, 7, 4)); MN = np.zeros(6, np.int64)
RA = [(.022, .036), (.046, .066), (.050, .078), (0, 0), (.018, .032), (.016, .028)]; CT = [150, 105, 82, 0, 60, 30]; MC = [3, 3, 2, 3, 7, 5]
def nud(x, y, p): return min(float(nuc(x, y, a, p)) for a in (-.05, .0, .05))
for p in range(6):
    k = 0
    while MN[p] < MC[p] and k < 9000:
        k += 1; x, y = rg.uniform(-.85, .85, 2); l = rg.uniform(.05, .10) if p != 3 else .035
        if math.hypot(x, y) > .84 - l * .3 or nud(x, y, p) < l + .05 or any(math.hypot(x - q[0], y - q[1]) < l + q[3] + .08 for q in MI[p, :MN[p]]): continue
        a = math.atan2(y, x) + 1.57 + rg.uniform(-.4, .4); MI[p, MN[p]] = [x, y, a, l]; MN[p] += 1
    k = 0
    while GN[p] < CT[p] and k < 60000:
        k += 1; x, y = rg.uniform(-.9, .9, 2); r = rg.uniform(*RA[p])
        if math.hypot(x, y) > .885 - r or nud(x, y, p) < r + .012 or any(math.hypot(x - q[0], y - q[1]) < r + q[3] * .8 for q in GR[p, :GN[p]]) or any(math.hypot(x - q[0], y - q[1]) < r + q[3] + .03 for q in MI[p, :MN[p]]): continue
        GR[p, GN[p]] = [x, y, rg.uniform(-.035, .0), r]; GN[p] += 1
@njit(**J)
def gran(x, y, z, p):
    m = 9.; k = 0
    for i in range(GN[p]):
        X = x - GR[p, i, 0]; Y = y - GR[p, i, 1]
        if abs(X) > .12 or abs(Y) > .12: continue
        d = math.sqrt(X * X + Y * Y + (z - GR[p, i, 2]) ** 2) - GR[p, i, 3]
        if d < m: m = d; k = i
    return m, k
@njit(**J)
def mit(x, y, z, p):
    m = 9.; U = 0.
    for i in range(MN[p]):
        X = x - MI[p, i, 0]; Y = y - MI[p, i, 1]; c = math.cos(MI[p, i, 2]); s = math.sin(MI[p, i, 2]); u = X * c + Y * s; v = -X * s + Y * c; h = max(abs(u) - MI[p, i, 3], 0.); d = math.sqrt(h * h + v * v + (z + .01) ** 2) - .045
        if d < m: m = d; U = u
    return m, U
@njit(**J)
def dep(x, y, z, p):
    r = math.sqrt(x * x + y * y + z * z); k = 1 / (r + 1e-4); X = x * k; Y = y * k; Z = z * k; a = .055 if p == 3 or p == 5 else .09
    if p == 6: a = .15
    n = 1 - abs(noise(X * 4 + p, Y * 4, Z * 4) * 2 - 1); n2 = 1 - abs(noise(X * 8.5, Y * 8.5 + p, Z * 8.5) * 2 - 1); return .955 - r + a * (n ** 3 - .35) + a * .42 * (n2 ** 3 - .3)
@njit(**J)
def het(x, y, z, p): return fbm(x * 9 + p * 3, y * 9, z * 9, 3)  # тығыз хроматин
@njit(**J)
def cell(x, y, z, p):
    t = dep(x, y, z, p)
    if p == 6 or t < -.12: return -t
    n = nuc(x, y, z, p); A, B = worley(x * 24, y * 24, z * 24 + p); fl = z + .050 - .035 * (fbm(x * 4, y * 4, p * 1., 3) - .5) - .012 * ss(.36, .14, A)
    if p == 5: w = math.sin(n * 82 + 1.5 * (noise(x * 5, y * 5, 2.) - .5)); fl -= .030 * ss(.1, .8, w) * ss(.02, .05, n) * ss(.55, .48, n) * ss(.16, .22, math.hypot(x + .02, y - .05)) * ss(.40, .55, noise(x * 9, y * 9, 7.) + .35)
    d = smin(max(z - .012, t - .042), fl, .025)
    d = max(d, -n); d = min(d, max(n, z - .040)); d = max(d, -max(n + .030, -(z + .030 - .050 * ss(.50, .60, het(x, y, z, p)) - .03 * ss(-.085, -.04, n))))
    g, k = gran(x, y, z, p); d = min(d, g); m, u = mit(x, y, z, p); d = min(d, max(m, z - .025)); w = math.sin(u * 95); return max(-t, d) if m > .02 else max(-t, max(d, -max(m + .012, -(z + .012 - .025 * ss(.1, .5, w)))))
@njit(**J)
def sdf(x, y, z, p): return max(-.02, cell(x * 2, y * 2, z * 2, p) * .42)
