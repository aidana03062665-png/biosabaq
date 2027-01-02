# Мүсіндеу құралдары: шу, пішіндерді біріктіру, сәуле түсіріп алдын ала қарау (numba)
import numpy as np, math
from numba import njit, prange
J = dict(cache=True, fastmath=True, inline='never')
@njit(**J)
def h3(i, j, k):
    n = (i * 374761393 + j * 668265263 + k * 1274126177) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffff) / 16777215.0
@njit(**J)
def noise(x, y, z):
    i = math.floor(x); j = math.floor(y); k = math.floor(z); a = x - i; b = y - j; c = z - k
    a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c); i = int(i); j = int(j); k = int(k)
    p = (h3(i, j, k) * (1 - a) + h3(i + 1, j, k) * a) * (1 - b) + (h3(i, j + 1, k) * (1 - a) + h3(i + 1, j + 1, k) * a) * b
    q = (h3(i, j, k + 1) * (1 - a) + h3(i + 1, j, k + 1) * a) * (1 - b) + (h3(i, j + 1, k + 1) * (1 - a) + h3(i + 1, j + 1, k + 1) * a) * b
    return p * (1 - c) + q * c
@njit(**J)
def fbm(x, y, z, o):
    s = 0.; a = .5; t = 0.
    for i in range(o): s += a * noise(x, y, z); t += a; a *= .5; x = x * 2.03 + 17.3; y = y * 2.03 + 5.1; z = z * 2.03 + 9.7
    return s / t
@njit(**J)
def worley(x, y, z):
    i0 = int(math.floor(x)); j0 = int(math.floor(y)); k0 = int(math.floor(z)); a = 9.; b = 9.
    for i in range(i0 - 1, i0 + 2):
        for j in range(j0 - 1, j0 + 2):
            for k in range(k0 - 1, k0 + 2):
                dx = i + h3(i, j, k) - x; dy = j + h3(i + 71, j, k) - y; dz = k + h3(i, j + 37, k) - z; d = dx * dx + dy * dy + dz * dz
                if d < a: b = a; a = d
                elif d < b: b = d
    return math.sqrt(a), math.sqrt(b)
@njit(**J)
def cl(x, a, b): return a if x < a else b if x > b else x
@njit(**J)
def ss(a, b, x): t = cl((x - a) / (b - a), 0., 1.); return t * t * (3 - 2 * t)
@njit(**J)
def smin(a, b, k): h = cl(.5 + .5 * (b - a) / k, 0., 1.); return b * (1 - h) + a * h - k * h * (1 - h)
@njit(**J)
def smax(a, b, k): return -smin(-a, -b, k)
@njit(**J)
def ell(x, y, z, a, b, c):
    k0 = math.sqrt((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2); k1 = math.sqrt((x / a / a) ** 2 + (y / b / b) ** 2 + (z / c / c) ** 2)
    return k0 * (k0 - 1) / max(k1, 1e-6)
@njit(**J)
def cap(x, y, z, S, i):
    ax = S[i, 0]; ay = S[i, 1]; az = S[i, 2]; bx = S[i, 4] - ax; by = S[i, 5] - ay; bz = S[i, 6] - az; px = x - ax; py = y - ay; pz = z - az
    h = cl((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9), 0., 1.)
    return math.sqrt((px - bx * h) ** 2 + (py - by * h) ** 2 + (pz - bz * h) ** 2) - (S[i, 3] * (1 - h) + S[i, 7] * h), h
def spline(P, n):
    P = np.asarray(P, float); m = len(P); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(n + 1):
        u = i / n * (m - 1); k = min(int(u), m - 2); t = u - k; a, b, c, d = Q[k:k + 4]
        o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o)
def chain(P, n=24): Q = spline(P, n); return np.hstack([Q[:-1], Q[1:]])
def mk_shade(sdf, col, hgt, iscut, own=False, TN=(.75, 1.25, 1.2)):  # әр нүктенің түсі, нормалі, көлеңкесі
    @njit(parallel=True, fastmath=True)
    def shade(P, N, part, ALL, k):  # ALL[i] – көлеңке түсіретін бөліктер
        n = len(P); C = np.zeros((n, 3), np.float32); M = np.zeros((n, 3), np.float32)
        for i in prange(n):
            x, y, z = P[i, 0], P[i, 1], P[i, 2]; p = part[i]; e = .003
            gx = sdf(x + e, y, z, p) - sdf(x - e, y, z, p); gy = sdf(x, y + e, z, p) - sdf(x, y - e, z, p); gz = sdf(x, y, z + e, p) - sdf(x, y, z - e, p); l = math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9; gx /= l; gy /= l; gz /= l
            if gx * N[i, 0] + gy * N[i, 1] + gz * N[i, 2] < .2: gx, gy, gz = N[i, 0], N[i, 1], N[i, 2]
            cut = iscut(x, y, z, gz, p); e = .0018; h = hgt(x, y, z, p, cut); hx = (hgt(x + e, y, z, p, cut) - h) / e; hy = (hgt(x, y + e, z, p, cut) - h) / e; hz = (hgt(x, y, z + e, p, cut) - h) / e; d = hx * gx + hy * gy + hz * gz
            a = gx - k * (hx - d * gx); b = gy - k * (hy - d * gy); c = gz - k * (hz - d * gz); l = math.sqrt(a * a + b * b + c * c); M[i] = (a / l, b / l, c / l)
            ao = 0.; w = 1.; s = 0.
            for q in range(5):
                r = .012 * 2.1 ** q; m = 9.
                for t in range(len(ALL)):
                    if ALL[t] == p or (ALL[t] < 2 and not own): m = min(m, sdf(x + gx * r, y + gy * r, z + gz * r, ALL[t]))
                ao += w * max(0., r - m) / r; s += w; w *= .85
            ao = cl(1 - ao / s * 1.05, 0., 1.); u = col(x, y, z, gx, gy, gz, p, cut); f = .34 + .66 * ao
            C[i] = (u[0] * f ** TN[0], u[1] * f ** TN[1], u[2] * f ** TN[2])
        return C, M
    return shade
