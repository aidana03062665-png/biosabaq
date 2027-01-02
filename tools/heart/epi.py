# көп қабатты жалпақ эпителий: s – бойымен (жасуша саны), t – тереңдігі 0 (беті)…1 (негізі)
import math
from numba import njit
from kit import *
from paint import mixc
@njit(**J)
def strat(s, t, n): return worley(s + .25 * math.sin(t * 9.), n * max(t, 0.) ** .62, 3.)
@njit(**J)
def ecol(s, t, n, S, S2):
    a, b = strat(s, t, n); q = mixc((.72, .44, .41), (.90, .69, .62), .5 * S + .5 * S2); q = mixc(q, (.93, .78, .70), .75 * ss(.20, .02, t)); q = mixc(q, (.62, .36, .38), .45 * ss(.80, 1., t)); q = mixc(q, (.50, .27, .28), .75 * ss(.10, .02, b - a)); r = .20 + .07 * t; return mixc(q, mixc((.32, .23, .36), (.50, .40, .52), S2), (.95 - .45 * ss(.2, .0, t)) * ss(r + .03, r - .03, a))
@njit(**J)
def ehgt(s, t, n): a, b = strat(s, t, n); return ss(.0, .16, b - a) + .5 * ss(.28, .16, a)
@njit(**J)
def fib(x, y): return noise(x * 2. + 2 * noise(x * 1.2, y * 1.6, 1.), y * 18 + 9 * noise(x * 1.4, y * 1.2, 3.), 2.)
@njit(**J)
def conn(x, y, S):  # дәнекер ұлпа
    f = fib(x, y); q = mixc((.62, .36, .33), (.90, .70, .63), .75 * f + .25 * S); a, b = worley(x * 3.6 + 2 * noise(x, y, 5.), y * 6.5, 4.); return mixc(q, (.34, .23, .38), .9 * ss(.17, .11, a))
