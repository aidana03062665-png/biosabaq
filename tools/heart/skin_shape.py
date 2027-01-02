# Тері кесіндісі, координаталары skin.js-тегідей (W=3.4, DP=1.5, TOP=1.15, BOT=-1.35, ZF=.75)
import numpy as np, math
from numba import njit
from kit import *
DIV = 1.; TOP = 1.15; BOT = -1.35; ZF = .75; HX = -.72
NM = {0: 'block', 1: 'fol', 2: 'seb', 3: 'mus', 4: 'sweat', 5: 'pac', 6: 'mei', 7: 'hair'}
COIL = []
for i in range(91): t = i / 90; a = t * math.pi * 9; COIL.append((.95 + math.cos(a) * (.17 - .05 * math.sin(t * 9)) * (.7 + .3 * math.sin(t * 5)), -.81 + (.5 - t) * -.24 + math.sin(a * 1.5) * .07, ZF + .03 + math.sin(a) * .09, .040 + .005 * math.sin(i * 1.1)))
DU = [COIL[90][:3] + (.034,), (.97, -.5, ZF + .03, .030), (.92, -.1, ZF + .03, .030), (.98, .35, ZF + .03, .029), (.95, .75, ZF + .03, .028)] + [(.95 + math.sin(i * .9) * .026, .78 + i / 18 * .37, ZF + .02 + math.cos(i * .9) * .022, .024) for i in range(1, 19)]
SC = np.vstack([chain(COIL, 150), chain(DU, 110)])
MU = np.vstack([chain(P, 26) for P in ([(-.63, .12, .765, .030), (-.34, .43, .765, .040), (-.06, .79, .765, .034), (.08, .91, .760, .018)], [(-.62, .09, .78, .026), (-.33, .39, .79, .034), (-.04, .74, .78, .030), (.13, .84, .765, .014)], [(-.60, .14, .745, .026), (-.36, .47, .75, .032), (-.11, .82, .75, .026), (.0, .94, .75, .014)])])
HR = chain([(HX, -.25, .775, .030), (HX, .45, .775, .034), (HX, 1.15, .775, .034), (HX + .12, 1.60, .75, .031), (HX + .312, 1.9, .73, .024), (HX + .46, 2.06, .72, .010)], 60)
LB = np.array([(.15, -.52, .115), (.25, -.59, .10), (.17, -.67, .10), (.285, -.47, .088), (.215, -.40, .075), (.315, -.56, .075), (.10, -.61, .07), (.245, -.69, .075)])
SD = chain([(HX + .17, 1.15 - .46, .775, .045), (HX + .10, 1.15 - .36, .775, .038), (HX + .05, 1.15 - .28, .775, .034)], 10)
BOX = {0: ((-1.74, -1.39, -.79), (1.74, 1.21, .86), .0142, 95000), 1: ((-.93, -.42, .55), (-.50, 1.18, .80), .0062, 7000), 2: ((-.80, .34, .62), (-.27, .97, .96), .0058, 7000), 3: ((-.72, .0, .68), (.20, 1.0, .86), .0058, 4500), 4: ((.66, -1.14, .56), (1.24, 1.20, .97), .0066, 22000), 5: ((-.23, -1.2, .64), (.13, -.76, .86), .0052, 4500), 6: ((-.48, .61, .70), (-.32, .87, .84), .0036, 2500), 7: ((-.78, -.30, .68), (-.20, 2.10, .84), .0058, 4000)}; COST = 6.
def drop(c, n, p): return ((p == 0) & ((n[:, 1] < -.7) & (c[:, 1] < -1.3) | (n[:, 2] < -.5))) | ((p > 0) & (p < 7) & (n[:, 2] < -.35))
@njit(**J)
def epi(x): return TOP - .25 - .055 * math.sin(x * 15) - .02 * math.sin(x * 37)
@njit(**J)
def cor(x): return TOP - .075 - .012 * math.sin(x * 9)
@njit(**J)
def der(x): return -.62 + .07 * math.sin(x * 3.1) + .03 * math.sin(x * 8)
@njit(**J)
def lobe(x, y): a, b = worley(x * 8.5, y * 8.5, 3.); return a, b - a
@njit(**J)
def front(x, y):  # кесінді бетінің бедері
    e = epi(x); d = der(x); f = ss(d + .02, d - .05, y); h = 0.
    if f > 0: a, b = lobe(x, y); h += f * (.040 * ss(.0, .55, b) * (1 - .35 * a * a) - .012)
    k = ss(e - .012, e + .006, y); h += k * .010 + .012 * ss(cor(x) - .006, cor(x) + .006, y)
    if y > cor(x): h += .010 * (fbm(x * 3, y * 60, 1., 2) - .5)
    if f < 1 and k < 1: q = .5 + .5 * math.sin((y + .10 * fbm(x * 2.2, y * 2.2, 2., 2) + .03 * math.sin(x * 5)) * 46 + 6 * fbm(x * 3., y * 5., 7., 2)); h += (1 - f) * (1 - k) * (.011 * (q - .5) * ss(e, e - .25, y) + .010 * (fbm(x * 12, y * 12, 4., 2) - .5))
    return h
@njit(**J)
def rel(x, z):  # тері бетінің сайшалары
    w = .25 * fbm(x * 2, z * 2, 1., 2); a, b = worley((x + w) * 4.6, 1.5, (z + w) * 6.2); c, e = worley((x - z * .5 + w) * 10., 4.5, (z + x * .4) * 10.); return .020 * ss(0., .22, b - a) + .007 * ss(0., .3, e - c) + .012 * (fbm(x * 3, z * 3, 2., 2) - .5) - .022
@njit(**J)
def pits(x, z):
    d = 0.; 
    for q in ((-1.3, -.2), (-.2, -.35), (.5, -.1), (1.35, -.4), (-.95, -.5), (.95, .73)): r = math.hypot(x - q[0], z - q[1]); d += .045 * math.exp(-(r / .035) ** 2) - .012 * math.exp(-((r - .07) / .03) ** 2)
    return d
@njit(**J)
def prof(y):  # шаш қапшығының радиусы
    u = y - TOP; r = .088 + .012 * ss(-.3, 0., u); r += .085 * math.exp(-((u + 1.40) / .13) ** 2); return r
@njit(**J)
def folb(x, y, z): r = math.hypot(x - HX, (z - ZF) / .95); q = prof(y); d = (r - q) * .9; return max(d, smax(-9., TOP - 1.545 - y + .10 * ss(.1, .0, abs(x - HX)) * 0, .01))
@njit(**J)
def sebb(x, y, z):
    d = 9.
    for i in range(len(LB)): r = LB[i, 2]; w = .010 * (fbm(x * 9, y * 9, z * 9, 2) - .5); d = smin(d, math.sqrt((x - HX - LB[i, 0]) ** 2 + (y - TOP - LB[i, 1]) ** 2 + ((z - .775) / .85) ** 2) - r + w, .012)
    for i in range(len(SD)): d = smin(d, cap(x, y, z, SD, i)[0], .02)
    return d
@njit(**J)
def mny(x, y, z, S):
    d = 9.
    for i in range(len(S)): d = min(d, cap(x, y, z, S, i)[0])
    return d
@njit(**J)
def block(x, y, z):
    h = front(x, y) if z > .5 else 0.; d = max(max(abs(x) - W2, BOT - y), max(-ZF - z, z - ZF - h * .9)); d = smax(d, y - TOP - rel(x, z) + pits(x, z), .03)
    if z > .45:
        d = smax(d, -(folb(x, y, z) - .012), .012); d = smax(d, -ell(x - .95, y + .84, z - ZF, .245, .235, .17), .03); d = smax(d, -ell(x + .05, y + .98, z - ZF, .135, .185, .10), .02)
        if abs(x - HX - .2) < .3 and y > .3 and y < 1: d = smax(d, -(sebb(x, y, z) - .012), .012)
    return d
W2 = 1.7
@njit(**J)
def sdf(x, y, z, p):
    if p == 0: return block(x, y, z)
    if p == 1:
        d = smax(folb(x, y, z), z - .757, .008); cn = math.hypot(x - HX, z - .775) - .046 - .035 * ss(.95, 1.15, y); return smax(d, -max(cn, .62 - y), .008)
    if p == 2: return sebb(x, y, z)
    if p == 3: return mny(x, y, z, MU)
    if p == 4: return mny(x, y, z, SC)
    if p == 5:
        e = ell(x + .05, y + .98, z - .765, .118, .168, .10); return smax(e, z - .785 - .004 * math.sin(e * 420), .006)
    if p == 6: return ell(x + .4, y - .74, z - .768, .052, .092, .045) + .004 * math.sin(y * 260 + 2 * math.sin(x * 60))
    return mny(x, y, z, HR)
