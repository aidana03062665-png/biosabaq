# Ауа мен қан жолдары (lung3.js ішіндегі LP): түтік бетінің алдыңғы жағымен
import json, sys, numpy as np, lung_shape as S
def pack(P, n=12):
    P = S.spline(np.array(P, float), n)
    return [int(round(v)) for p in P for v in (p[0] / S.DIV * 1000, p[1] / S.DIV * 1000, (p[2] + p[3] * .96) / S.DIV * 1000)]
nA = sum(len(q) for q in S.Q); nB = sum(len(q) for q in S.Q2); W = S.WAY
def pick(a, b, lift, mains, k):
    o = []; ws = W[a:b]; g = [[] for _ in mains]
    for w in ws: g[int(np.argmin([np.hypot(w[0][0] - m[-1][0], w[0][1] - m[-1][1]) for m in mains]))].append(w)
    for m, q in zip(mains, g):
        for w in q[::max(1, len(q) // k)][:k]: o.append(pack(list(map(tuple, m)) + [(x, y, S.ZC - .35 * r + lift + .004, r) for x, y, r in w[1:]], 16))
    return o
M = S.MAIN; A = S.AM; V = S.VM
air = pick(0, nA, 0, [M[0] + M[1][1:3] + M[3][1:], M[0] + M[1][1:], M[0] + M[2][1:] + M[4][1:], M[0] + M[2][1:] + M[5][1:]], 4)
art = pick(nA, nA + nB, .022, [A[0] + A[1][1:3] + A[3][1:], A[0] + A[1][1:], A[0] + A[2][1:3] + A[4][1:], A[0] + A[2][1:]], 3)
ven = pick(nA + nB, len(W), .018, [[q for q in v if abs(q[0]) > .14] for v in V], 3)
open(sys.argv[1], 'w').write(json.dumps({'A': air, 'P': art, 'V': ven}, separators=(',', ':')))
if len(sys.argv) > 2:  # ашық альвеолалардың ортасы (la)
    import alv_shape as B; open(sys.argv[2], 'w').write(json.dumps([int(round(v / B.DIV * 1000)) for a in B.AL if abs(a[0]) < .52 and a[2] - a[3] < -.02 and a[2] > -.34 and a[1] < .5 for v in a]))
