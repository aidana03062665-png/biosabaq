import os, tempfile; os.environ["NUMBA_CACHE_DIR"] = os.environ.get("NUMBA_CACHE_DIR") or tempfile.mkdtemp()
import sys, numpy as np, math; from numba import njit, prange; from kit import *; import os, importlib; sdf = importlib.import_module(os.environ.get('PART', '') + 'shape').sdf; from PIL import Image
@njit(parallel=True, fastmath=True)
def render(W, H, cx, cy, s, ry, P):
    im = np.zeros((H, W, 3), np.float32); cr = math.cos(ry); sr = math.sin(ry); dx = -sr; dz = -cr
    for j in prange(H):
        for i in range(W):
            u = cx + (i / W - .5) * s * W / H; v = cy - (j / H - .5) * s; x = u * cr + sr * 2; z = -u * sr + cr * 2; y = v; t = 0.; hit = -1
            for k in range(130):
                d = 9.
                for p in P:
                    q = sdf(x + dx * t, y, z + dz * t, p)
                    if q < d: d = q; hp = p
                if d < .0012: hit = hp; break
                t += d * .75
                if t > 3.6: break
            if hit < 0: im[j, i] = .32; continue
            X = x + dx * t; Z = z + dz * t; e = .003; a = sdf(X + e, y, Z, hit); b = sdf(X, y + e, Z, hit); c = sdf(X, y, Z + e, hit); o = sdf(X, y, Z, hit); nx = a - o; ny = b - o; nz = c - o; l = math.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9; nx /= l; ny /= l; nz /= l
            ao = 0.
            for k in range(1, 5):
                h = .035 * k * k ** .5; m = 9.
                for p in P: m = min(m, sdf(X + nx * h, y + ny * h, Z + nz * h, p))
                ao += max(0., h - m) / h * .22
            f = max(0., (-.45 * nx + .6 * ny + .66 * nz)); f = (.25 + .85 * f) * max(.12, 1 - ao * 1.15)
            C = (.72, .42, .40) if hit in (0, 4) else (.88, .82, .74) if hit == 1 else (.76, .36, .30) if hit == 2 else (.45, .55, .66)
            for k in range(3): im[j, i, k] = C[k] * f
    return im
a = [float(v) for v in sys.argv[2:6]]; P = np.array([int(c, 36) for c in sys.argv[6]]); S = int(sys.argv[7]) if len(sys.argv) > 7 else 600
im = render(int(S * .9), S, a[0], a[1], a[2], a[3], P); Image.fromarray((np.clip(im, 0, 1) ** .8 * 255).astype(np.uint8)).save(sys.argv[1])
