# Episode 47 (The Picture on the Box): the trading half's numbers, exact and checked by simulation.
# Assumptions (said in the footnote): a strategy that wins 6 trades in 10; every win and every loss is the same size (one unit);
# trades are independent. You are three trades' worth down ("three good trades, and you're even").
# 1) The plan: three wins in a row, right away:         0.6^3 = 21.6%  ("about one time in five")
# 2) The average way back: trades until you are even:   E[T] = 3 / (0.6 - 0.4) = 15  (Wald's identity: the walk climbs 0.2 a trade on average and ends exactly at +3)
# 3) The example path drawn on the box: 15 trades, 9 wins and 6 losses (60%), even for the first time at trade 15.
import random
from fractions import Fraction

P = Fraction(3, 5); NEED = 3

def first_even_dist(n_max=400):
    """P(first time back to even is at trade n), exact, by dynamic programming over the distance still to climb."""
    dist = {NEED: Fraction(1)}; out = []
    for n in range(1, n_max + 1):
        new = {}; hit = Fraction(0)
        for d, pr in dist.items():
            if d - 1 == 0: hit += pr * P
            else: new[d - 1] = new.get(d - 1, 0) + pr * P
            new[d + 1] = new.get(d + 1, 0) + pr * (1 - P)
        out.append(hit); dist = new
    return out

dist = first_even_dist()
p3 = dist[2]                                            # back to even at trade 3 = three wins in a row
mean_trunc = sum((i + 1) * float(p) for i, p in enumerate(dist))
cum = 0.0; median = None; within = {}
for i, p in enumerate(dist):
    cum += float(p)
    if median is None and cum >= 0.5: median = i + 1
    if i + 1 in (3, 5, 10, 15, 20, 30): within[i + 1] = cum
print(f"three wins in a row (back at trade 3): {float(p3):.1%}  (exact {p3})")
print(f"average trades to get back: exact 3/(0.6-0.4) = {3 / (0.6 - 0.4):.1f}; sum over the first 400 trades = {mean_trunc:.2f}")
print(f"median: {median} trades; back within " + ", ".join(f"{k}: {v:.1%}" for k, v in within.items()))

def sim(N=200000, seed=47):
    r = random.Random(seed); tot = 0; three = 0; ts = []
    for _ in range(N):
        d = NEED; n = 0
        while d > 0:
            n += 1; d += -1 if r.random() < 0.6 else 1
        tot += n; three += (n == 3); ts.append(n)
    ts.sort()
    return tot / N, three / N, ts[N // 2]
m, t3, med = sim()
print(f"simulation (200,000 runs): average {m:.2f} trades, three in a row {t3:.1%}, median {med}")

PATH = "WLLWWLWLWWLWLWW"                                  # the example drawn on the box
lvl = -NEED; first = None
for i, c in enumerate(PATH):
    lvl += 1 if c == "W" else -1
    if lvl == 0 and first is None: first = i + 1
print(f"example path: {PATH.count('W')} wins, {PATH.count('L')} losses ({PATH.count('W') / len(PATH):.0%}), even for the first time at trade {first}")
