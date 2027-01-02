# Аш ішек қабырғасы: бүрлер (алдыңғы қатары ортасынан кесілген), крипталар, шырыш асты, бұлшықет, сірлі қабық
import numpy as np, math
from numba import njit, prange
from kit import *
DIV = 2.2; NM = {0: 'villi'}; BOX = {0: ((-1.32, -.98, -.95), (1.32, .95, .05), .0072, 52000)}
g = np.random.default_rng(6); V_ = []
for r in range(4):
    for i in range(-5, 6):
        x = i * .33 + (.165 if r % 2 else 0) + g.uniform(-.03, .03); z = -.27 * r + (0 if r == 0 else g.uniform(-.03, .03))
        if abs(x) < 1.22: V_.append([x, z, .78 + g.uniform(-.10, .10) + .02 * r, .112 + g.uniform(-.008, .012), g.uniform(-.10, .10), g.uniform(-.08, .0) if r else 0.])
V_ = np.array(V_); BY = -.12
@njit(**J)
def vil(x, y, z):  # ең жақын бүр: қашықтығы, нөмірі, ортасынан ауытқуы, биіктігі
    d = 9.; k = 0; u0 = 0.; h0 = 0.
    for i in range(len(V_)):
        v = V_[i]; h = cl((y - BY) / v[2], -.1, 1.); cx = v[0] + v[4] * h * h; cz = v[1] + v[5] * h * h; dx = x - cx; dz = z - cz; top = BY + v[2] - v[3]; r = v[3] * (1.06 - .12 * h); dy = max(0., y - top); q = math.sqrt(dx * dx + dz * dz + dy * dy) - r
        if q < d: d = q; k = i; u0 = dx; h0 = h
    return d, k, u0, h0
@njit(**J)
def crypt(x, y, z):  # бүрлер арасындағы шұңқырлар
    i = round(x / .165); cx = i * .165 + .02 * math.sin(i * 7.); return math.sqrt((x - cx - .012 * math.sin(y * 22 + i)) ** 2 + (z / 1.) ** 2) - .017 if abs(i) % 2 == 1 else 9.
@njit(**J)
def sdf(x, y, z, p):
    d, k, u, h = vil(x, y, z)
    b = y - BY - .03 * noise(x * 5, z * 5, 1.); d = smin(d, b, .05); d += .008 * (noise(x * 22, y * 22, z * 22) - .5)
    if y > BY - .28 and y < BY + .06: d = smax(d, -crypt(x, y, z), .012)
    zc = .0
    if y > BY and d < 0: zc -= .016 * ss(.030, .015, abs(u - .0)) * ss(.05, .15, h) * ss(.93, .85, h)  # лимфа қылтамыры – арық
    d = smax(d, z - zc, .006); return max(max(d, abs(x) - 1.24), max(-y - .90, -z - .90))
