# торды (үшбұрыштарды) вокселге толтыру: brain_vox.py, skull_vox.py
import numpy as np
from numba import njit
@njit
def fill(V, t, a, h, lab, dtype_dummy=0):
    nx, ny, nz = V.shape; C = np.zeros((nx, ny, nz + 1), np.uint8)
    for q in range(len(t)):
        p0, p1, p2 = t[q]; x0 = min(p0[0], p1[0], p2[0]); x1 = max(p0[0], p1[0], p2[0]); y0 = min(p0[1], p1[1], p2[1]); y1 = max(p0[1], p1[1], p2[1]); D = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0])
        if abs(D) < 1e-14: continue
        for i in range(max(0, int((x0 - a[0]) / h)), min(nx, int((x1 - a[0]) / h) + 2)):
            x = a[0] + i * h + 1.3e-5
            for j in range(max(0, int((y0 - a[1]) / h)), min(ny, int((y1 - a[1]) / h) + 2)):
                y = a[1] + j * h + 2.1e-5; u = ((x - p0[0]) * (p2[1] - p0[1]) - (y - p0[1]) * (p2[0] - p0[0])) / D; v = ((p1[0] - p0[0]) * (y - p0[1]) - (p1[1] - p0[1]) * (x - p0[0])) / D
                if u >= 0 and v >= 0 and u + v <= 1:
                    z = p0[2] + u * (p1[2] - p0[2]) + v * (p2[2] - p0[2]); k = int((z - a[2]) / h) + 1
                    if 0 <= k <= nz: C[i, j, k] ^= 1
    for i in range(nx):
        for j in range(ny):
            s = 0
            for k in range(nz):
                s ^= C[i, j, k]
                if s: V[i, j, k] = lab
