# Аш ішек ілмектері: моншақ тізбегі бір-бірін итеріп, іш қуысына жайғасады. Нәтижесі – dig_coil.npy
import numpy as np, os
from numba import njit
@njit(cache=False)
def relax(P, R, it, seed, L0):
    np.random.seed(seed); n = len(P)
    for k in range(it):
        F = np.zeros_like(P); t = 1 - k / it
        for i in range(n):
            for j in range(i + 4, n):
                d = P[i] - P[j]; q = (d * d).sum()
                if q < R * R * 4.1: l = q ** .5 + 1e-9; f = d / l * (R * 2.02 - l) * .5; F[i] += f; F[j] -= f
        for i in range(n - 1): d = P[i + 1] - P[i]; l = (d * d).sum() ** .5 + 1e-9; f = d / l * (l - L0) * .45; F[i] += f; F[i + 1] -= f
        for i in range(2, n - 2): F[i] += .10 * ((P[i - 1] + P[i + 1]) * .5 - P[i]) + .05 * ((P[i - 2] + P[i + 2]) * .5 - P[i])
        for i in range(n):
            x, y, z = P[i]; a = x / .60; b = (y + .76) / .43; q = (abs(a) ** 3 + abs(b) ** 3) ** (1 / 3.)
            if q > 1: F[i, 0] -= (x - x / q) * .5; F[i, 1] -= (y + .76 - (y + .76) / q) * .5
            zf = .15 - .10 * (x * x + (y + .76) ** 2); F[i, 2] += .004  # алға қарай жиналады
            if z > zf: F[i, 2] += (zf - z) * .6
            if z < -.16: F[i, 2] += (-.16 - z) * .6
            F[i] += (np.random.random(3) - .5) * .010 * t * t
        F[0] = 0; F[n - 1] = 0; P += F
    return P
if __name__ == '__main__':
    R = .070; L0 = .05; n = 370; u = np.linspace(0, 1, n); rows = 8; s = u * rows; k = np.floor(s).clip(0, rows - 1); f = s - k; x = np.where(k % 2 == 0, .5 - f, f - .5); y = -.40 - .72 * (k + .5 * f) / rows + .05 * np.sin(f * 22); z = .05 * np.sin(f * 15 + k); P = np.stack([x * 1.0, y, z], 1); g = np.random.default_rng(8); w = np.cumsum(g.normal(size=(n, 3)), 0); w = w - np.linspace(0, 1, n)[:, None] * w[-1]; P += w * (.016, .012, .006); P[0] = (.22, -.36, -.06); P[-1] = (-.58, -1.02, .0)
    P = relax(P, R, 2600, 3, L0); d = np.linalg.norm(P[:, None] - P[None], axis=2); i, j = np.triu_indices(n, 5); print('ең жақын', d[i, j].min() / (2 * R)); np.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dig_coil.npy'), P.astype(np.float32))
