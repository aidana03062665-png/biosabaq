# Құлақ: 1 бірлік ≈ 2 см (ортаңғы және ішкі құлақ сәл үлкейтілген). Сырты −x жақта, көрермен +z жақта, кесінді жазықтығы z = 0. Құлақ қалқаны – нақты түсірілім (ear_vox.py)
import numpy as np, math
from numba import njit, prange
from kit import *
DIV = 2.05
NM = {0: 'body', 1: 'pinna', 2: 'drum', 3: 'malleus', 4: 'incus', 5: 'stapes', 6: 'laby', 7: 'nerve', 8: 'pus'}
CN = chain([(-1.55, -.06, .02, .17), (-1.25, .0, .0, .165), (-.95, .05, 0, .155), (-.6, .06, 0, .135), (-.25, .01, 0, .140), (.0, -.03, 0, .175), (.10, -.03, 0, .18)], 16)
DC = (.045, -.025); DT = .52; DR = .205  # дабыл жарғағы: ортасы, көлбеуі, радиусы
ET = chain([(.40, -.16, -.03, .095), (.50, -.34, -.035, .060), (.72, -.58, -.035, .036), (1.0, -.82, -.035, .040), (1.25, -1.02, -.035, .058), (1.42, -1.15, -.03, .085)], 16)
def spiral():
    P = []; n = 76
    for i in range(n + 1):
        t = i / n * 15.9; r = .268 * math.exp(-.098 * t); a = math.pi * .93 + t; P.append((1.0 + r * math.cos(a), -.10 + r * math.sin(a), -.06 + .26 * (i / n) ** .9, .078 * math.exp(-.068 * t)))
    P = np.array(P); return np.hstack([P[:-1], P[1:]])
CO = spiral()
def loop(c, u, v, r, a0, a1, tb, amp):
    u = np.array(u, float); u /= np.linalg.norm(u); v = np.array(v, float); v -= u * (u @ v); v /= np.linalg.norm(v); P = []
    for i in range(23):
        k = i / 22; a = a0 + (a1 - a0) * k; p = np.array(c) + r * (u * math.cos(a) + v * math.sin(a)); P.append((*p, tb + amp * math.exp(-((k - .07) / .07) ** 2)))
    P = np.array(P); return np.hstack([P[:-1], P[1:]])
LP = np.vstack([loop((.86, .33, -.06), (.92, 0, -.30), (0, 1, 0), .20, -2.5, 2.6 + .9, .027, .034), loop((.66, .31, -.18), (.45, 0, .85), (.1, 1, 0), .17, -2.0, 3.6, .026, .030), loop((.60, .17, -.02), (1, .12, .1), (-.05, .30, .95), .165, -.5, 3.9, .026, .032)])
NV = np.vstack([chain([(1.0, -.10, -.06, .07), (1.15, -.06, -.14, .060), (1.40, -.01, -.13, .066), (1.70, -.03, -.09, .082), (2.02, -.10, -.06, .088)], 12), chain([(.78, .16, -.10, .030), (.95, .17, -.17, .036), (1.20, .10, -.16, .050), (1.50, .06, -.11, .062), (2.02, -.04, -.06, .066)], 12)])
NB = chain([(.70, .24, -.06, .014), (.82, .22, -.13, .020), (.95, .17, -.17, .026)], 6); NV = np.vstack([NV, NB])
MH = np.vstack([chain([(.155, .235, -.03, .035), (.140, .15, -.02, .026), (.125, .07, -.01, .022), (.118, -.02, -.005, .018), (.125, -.085, -.005, .020)], 10), chain([(.14, .135, -.02, .016), (.10, .13, .02, .010), (.07, .125, .05, .006)], 4)])
IN = np.vstack([chain([(.27, .265, -.05, .052), (.285, .18, -.045, .032), (.305, .08, -.035, .021), (.325, .005, -.025, .016), (.355, -.012, -.02, .016)], 10), chain([(.27, .27, -.06, .050), (.36, .30, -.11, .030), (.43, .31, -.15, .014)], 5)])
SA = np.vstack([chain([(.385, -.012, -.02, .017), (.415, .012, -.02, .013)], 2), chain([(.41, .01, -.02, .012), (.455, .052, -.02, .0105), (.53, .058, -.02, .012)], 8), chain([(.41, -.03, -.02, .012), (.455, -.068, -.02, .0105), (.53, -.074, -.02, .012)], 8), chain([(.385, -.012, -.02, .017), (.415, -.03, -.02, .013)], 2)])
PG = np.array([(-1.13, 1.04), (-.66, 1.12), (-.52, .74), (-.1, .63), (.45, .62), (.84, .76), (1.15, .62), (1.74, .34), (1.78, -.30), (1.35, -.50), (1.0, -.48), (.7, -.52), (.3, -.58), (-.1, -.72), (-.5, -.95), (-.9, -1.06), (-1.13, -.98)])
PG = np.vstack([PG[:1], spline(PG[1:], 46)])
H = .0125; A = (-.42, -1.06, -.92); N = (70, 170, 148); PI = np.fromfile('/tmp/h/ear_p.bin', np.float32).reshape(N)
PS = 1.24; PR = .92; PC = (-1.25, -.02, .02); EC = (.10, -.13, .12)  # қалқан: өлшемі, көрерменге бұрылуы, орны; EC – түсірілімдегі есту жолының аузы
BOX = {0: ((-1.20, -1.30, -.66), (1.82, 1.16, .01), .0105, 52000), 1: ((-2.35, -1.25, -.95), (-.70, 1.30, 1.1), .0110, 26000), 2: ((-.16, -.26, -.24), (.24, .22, .24), .0036, 5000), 3: ((.04, -.13, -.10), (.24, .34, .08), .0030, 4500), 4: ((.18, -.05, -.20), (.47, .35, .03), .0032, 4500),
  5: ((.35, -.14, -.13), (.57, .12, .09), .0026, 5000), 6: ((.38, -.46, -.42), (1.34, .60, .26), .0060, 26000), 7: ((.66, -.22, -.28), (2.04, .28, .05), .0066, 9000), 8: ((.08, -.36, -.26), (.60, .46, .01), .0060, 7000)}
COST = 3.
@njit(**J)
def many(x, y, z, S, k):  # тізбектер: бір тізбек ішінде – min, тізбектер арасы – жұмсақ
    d = 9.; c = 9.
    for i in range(len(S)):
        if i and abs(S[i, 0] - S[i - 1, 4]) + abs(S[i, 1] - S[i - 1, 5]) + abs(S[i, 2] - S[i - 1, 6]) > 1e-6: d = smin(d, c, k) if k > 0 else min(d, c); c = 9.
        c = min(c, cap(x, y, z, S, i)[0])
    return smin(d, c, k) if k > 0 else min(d, c)
@njit(**J)
def poly(x, y):
    d = 1e9; s = 1.; n = len(PG); j = n - 1
    for i in range(n):
        ex = PG[j, 0] - PG[i, 0]; ey = PG[j, 1] - PG[i, 1]; wx = x - PG[i, 0]; wy = y - PG[i, 1]; t = cl((wx * ex + wy * ey) / (ex * ex + ey * ey), 0., 1.); bx = wx - ex * t; by = wy - ey * t; d = min(d, bx * bx + by * by); a = y >= PG[i, 1]; b = y < PG[j, 1]; c = ex * wy > ey * wx
        if (a and b and c) or (not a and not b and not c): s = -s
        j = i
    return s * math.sqrt(d)
@njit(**J)
def canal(x, y, z): return many(x, y, z, CN, 0.)
@njit(**J)
def drumc(x, y, z):  # жарғақ координаттары: a – ішке қарай, b – бойымен төмен
    px = x - DC[0]; py = y - DC[1]; c = math.cos(DT); s = math.sin(DT); return px * c + py * s, px * s - py * c, z
@njit(**J)
def cav(x, y, z):
    d = smin(ell(x - .335, y + .035, z + .02, .215, .25, .22), ell(x - .24, y - .265, z + .03, .185, .165, .19), .10); d = smin(d, ell(x - .40, y + .22, z + .02, .12, .11, .14), .06); return d + .012 * (fbm(x * 11, y * 11, z * 11, 2) - .5)
@njit(**J)
def cavd(x, y, z):  # жарғақтың ішкі жағында ғана
    a, b, w = drumc(x, y, z); return smax(cav(x, y, z), -a - .0, .01)
@njit(**J)
def cand(x, y, z): a, b, w = drumc(x, y, z); return smax(canal(x, y, z), a - .03, .01)
@njit(**J)
def tube(x, y, z): return many(x, y, z, ET, 0.)
@njit(**J)
def coch(x, y, z):
    d = 9.; e = 9.
    for i in range(len(CO)):
        q = cap(x, y, z, CO, i)[0]
        if q < d: d = q
    return d
@njit(**J)
def semi(x, y, z): return many(x, y, z, LP, 0.)
@njit(**J)
def laby(x, y, z):
    d = smin(coch(x, y, z), ell(x - .665, y - .035, z + .05, .105, .15, .11), .05); d = smin(d, semi(x, y, z), .022); r = math.hypot(x - 1.0, y + .10); q = smax(r - .20, abs(z + .06) - .05, .02); return smin(d, q, .03)
@njit(**J)
def ner(x, y, z): return many(x, y, z, NV, .012)
@njit(**J)
def xb(y): return -.70 + .05 * noise(y * 3, 1., 2.) + .10 * ss(-.25, -.8, y)  # сүйектің сыртқы шегі
@njit(**J)
def lay(x, y, z):  # сүйекке дейінгі: + сүйек ішінде
    return x - xb(y)
@njit(**J)
def solid(x, y, z):
    d = poly(x, y) - .03 * fbm(x * 4, y * 4, z * 4, 3); e = tube(x, y, z) - .085
    if x > .35: d = smin(d, e + .16 * ss(.80, .45, x), .06)
    d = smax(d, (x - 1.41) * .795 - (y + 1.145) * .607, .012)  # түтік мұрын-жұтқыншаққа ашылады
    return smax(d, -.52 - .12 * fbm(x * 3, y * 3, 4., 3) - z, .10)
@njit(**J)
def feat(x, y, z):  # ең жақын қуыс
    return min(min(cand(x, y, z), cavd(x, y, z)), min(tube(x, y, z), laby(x, y, z) - .02))
@njit(**J)
def cells(x, y, z):  # емізікше өсіндінің ауа ұяшықтары мен кеуекті сүйек
    g = 1. + 1.2 * ss(.1, .7, x); f = 7.5 * g; w = .03 * (fbm(x * 9, y * 9, z * 9, 2) - .5); a, b = worley((x + w) * f, (y - w) * f, z * f + 3.); return (a - .30 - .12 * ss(.35, .65, fbm(x * 3, y * 3, 7., 2))) / f
@njit(**J)
def body(x, y, z):
    s = solid(x, y, z); d = smax(s, -cand(x, y, z), .012); d = smax(d, -cavd(x, y, z), .012); d = smax(d, -tube(x, y, z), .01)
    if x > .2: d = smax(d, -(laby(x, y, z) - .022), .012); d = smax(d, -(max(ner(x, y, z), 1.05 - x) - .035), .015)
    if x > -.75 and z > -.16:
        q = min(min(feat(x, y, z) - .055, -s - .05), lay(x, y, z) - .05); q = min(q, (ner(x, y, z) - .08) if x > 1. else 9.)
        if q > -.02 and not (x > .7 and y < -.46): d = smax(d, -max(cells(x, y, z), -q), .008)
    return d
@njit(**J)
def pin(x, y, z):  # түсірілім өрісі
    px = (x - PC[0]) / PS; py = (y - PC[1]) / PS; pz = (z - PC[2]) / PS; c = math.cos(PR); s = math.sin(PR); qx = px * c - pz * s + EC[0]; qz = px * s + pz * c + EC[2]; qy = py + EC[1]
    u = (qx - A[0]) / H; v = (qy - A[1]) / H; w = (qz - A[2]) / H; u = cl(u, 0., N[0] - 1.001); v = cl(v, 0., N[1] - 1.001); w = cl(w, 0., N[2] - 1.001); i = int(u); j = int(v); k = int(w); u -= i; v -= j; w -= k; r = 0.
    for a in range(2):
        for b in range(2):
            for e in range(2): r += PI[i + a, j + b, k + e] * (u if a else 1 - u) * (v if b else 1 - v) * (w if e else 1 - w)
    return r * PS, qx, qy, qz
@njit(**J)
def pinna(x, y, z):
    d, qx, qy, qz = pin(x, y, z); e = math.hypot((qy + .04) / .78, (qz + .10 + .22 * qy) / .56); d = smax(d, (e - 1.) * .5, .03); d = smax(d, qx - .20 + .22 * ss(.55, .85, e), .03); d = smax(d, qz - .375, .04)
    return smax(d, -(canal(x, y, z) + .035), .04)
@njit(**J)
def drum(x, y, z):
    a, b, w = drumc(x, y, z); r = math.hypot(b, w); t = cl(r / DR, 0., 1.); s = .055 * (1 - t) ** 1.25 + .012 * math.sin(3.14159 * t); m = smax(abs(a - s) * .8 - .0052, r - DR, .005); q = math.hypot(r - DR, a) - .014; return smin(m, q, .01)
@njit(**J)
def sdf(x, y, z, p):
    if p == 0: return smax(body(x, y, z), z, .005)
    if p == 1: return pinna(x, y, z)
    if p == 2: return drum(x, y, z)
    if p == 3: return smin(ell(x - .165, y - .262, z + .03, .050, .056, .048), many(x, y, z, MH, .012), .02)
    if p == 4: return smax(many(x, y, z, IN, .014), -(ell(x - .165, y - .262, z + .03, .055, .061, .053)), .01)
    if p == 5: px = (x - .538); q = smax(abs(px) - .010, math.hypot((y + .008) / 1., (z + .02) / .62) - .088, .008); return smin(smin(many(x, y, z, SA, .006), ell(x - .385, y + .012, z + .02, .024, .022, .022), .008), q, .010)
    if p == 6: return laby(x, y, z)
    if p == 7: return smax(smax(ner(x, y, z), .9 * (x - 2.0), .01), -(laby(x, y, z) + .01), .01)
    return smax(smax(cavd(x, y, z) + .006, z + .012 + .01 * noise(x * 8, y * 8, 1.), .02), y - .13 - .03 * noise(x * 6, 2., 1.), .03)
