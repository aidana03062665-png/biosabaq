# Асқазан қабырғасы: 0 сау, 1 жара (шырышты қабық пен шырыш асты негізі жойылған)
import numpy as np, math
from numba import njit, prange
from kit import *
DIV = 2.2; NM = {0: 'wall', 1: 'ulcer'}; BOX = {0: ((-1.32, -.90, -.95), (1.32, .80, .05), .0072, 34000)}; BOX[1] = BOX[0]
@njit(**J)
def top(x, z): return .50 + .055 * math.sin(x * 5.2 + .8 * math.sin(z * 3)) + .02 * math.sin(z * 7 + x * 2)
@njit(**J)
def crat(x, z): r = math.sqrt(x * x + (z * 1.05) ** 2); return r + .05 * (fbm(x * 5, z * 5, 1., 2) - .5) * 2
@njit(**J)
def floor_(x, z): return -.34 + .05 * (fbm(x * 9, z * 9, 4., 3) - .5) * 2
@njit(**J)
def surf(x, z, p):
    t = top(x, z)
    if p == 1: r = crat(x, z); t = t + .09 * math.exp(-((r - .66) / .13) ** 2); k = ss(.58, .40, r); t = t * (1 - k) + floor_(x, z) * k
    return t
@njit(**J)
def pit(x, z): a, b = worley(x * 13, z * 13, 2.); return a
@njit(**J)
def sdf(x, y, z, p):
    t = surf(x, z, p); k = 1. if p == 0 else ss(.52, .66, crat(x, z)); d = (y - t) * (.9 if p == 0 else .5); d += k * .030 * ss(.30, .10, pit(x, z)); zc = 0.
    if p == 1: m = math.sqrt((x - .10) ** 2 + (y + .33) ** 2); d = smin(d, math.sqrt((x - .10) ** 2 + (z + .17) ** 2 + ((y + .36) * .8) ** 2) - .055, .03); d = smax(d, -(math.sqrt((x - .10) ** 2 + (z + .17) ** 2) - .026), .008) if y > -.345 else d  # мүжілген тамыр
    d = smax(d, z - zc, .006); return max(max(d, abs(x) - 1.24), max(-y - .82, -z - .90))
