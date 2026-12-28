# The Biggest Swing (episode 105): every number the video says or shows, worked out exactly where possible and checked by simulation.
# Run: python3 odds.py
from fractions import Fraction as F
from math import comb
import random

print("A. Single-zero roulette: every standard bet loses the same on average")
# 37 pockets (0-36). A bet covering n numbers pays (36/n - 1) to 1, so n x (payout + 1) = 36 for every standard bet.
BETS = {"one number": (1, 35), "split": (2, 17), "street": (3, 11), "corner": (4, 8), "six line": (6, 5), "dozen": (12, 2), "red": (18, 1)}
for k, (n, pay) in BETS.items():
    ev = F(n, 37) * pay - F(37 - n, 37)
    print(f"  {k:10s} covers {n:2d}, pays {pay:2d}:1 -> average per chip {ev} = {float(ev) * 100:.2f}%")
# 37 spins of one chip, as the board shows them: one number wins once (+35) and loses 36 times; red wins 18 and loses 19 (an even split
# of the 37 pockets, the way the averages count it). Both end one chip down.
print("  37 spins: one number +35 - 36 =", 35 - 36, "; red +18 - 19 =", 18 - 19, "-> one chip in 37 each")

print("\nB. One table, one night: 4 players bet red, 4 bet one number each (different numbers), one chip a spin, 100 spins")
REDS = {1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36}
def night(r, spins=100):
    nums = r.sample(range(1, 37), 4); tot = [0] * 8
    for _ in range(spins):
        x = r.randrange(37)
        for i in range(4): tot[i] += 1 if x in REDS else -1
        for j in range(4): tot[4 + j] += 35 if x == nums[j] else -1
    return tot
r = random.Random(105); R = 200000; top = bot = 0.0
for _ in range(R):
    t = night(r); m, mi = max(t), min(t); w = [i for i, v in enumerate(t) if v == m]; l = [i for i, v in enumerate(t) if v == mi]
    top += sum(i >= 4 for i in w) / len(w); bot += sum(i >= 4 for i in l) / len(l)                     # ties shared
print(f"  biggest winner bets one number: {top / R * 100:.1f}% of nights; biggest loser: {bot / R * 100:.1f}%  ({R:,} simulated nights)")
print("  -> said: 'The biggest winner here bets single numbers, nine nights in ten. So does the biggest loser.'")
# with fewer one-number players at the table the share falls, but each one-number player still tops far more nights than a red player
r = random.Random(7); R2 = 50000; per_one = per_red = 0.0
for _ in range(R2):
    t = night(r); m = max(t); w = [i for i, v in enumerate(t) if v == m]
    per_one += sum(i >= 4 for i in w) / len(w) / 4; per_red += sum(i < 4 for i in w) / len(w) / 4
print(f"  per player: a one-number player tops {per_one / R2 * 100:.1f}% of nights, a red player {per_red / R2 * 100:.1f}%")

print("\nC. A hundred example traders, the same odds: every trade a coin flip that moves the price 2% for or against them,")
print("   20 trades (about a month of one a trading day), no fees, the whole balance as margin each trade (compounding).")
print("   50 use 2x leverage (each trade +4% or -4% of the account), 50 use 20x (+40% or -40%).")
N, P = 20, 0.5
pk = [comb(N, k) / 2 ** N for k in range(N + 1)]
def end(L, k): return (1 + L * 0.02) ** k * (1 - L * 0.02) ** (N - k)
for L in (2, 20):
    ev = sum(pk[k] * end(L, k) for k in range(N + 1))
    half = sum(pk[k] for k in range(N + 1) if end(L, k) < 0.5)
    ahead = sum(pk[k] for k in range(N + 1) if end(L, k) > 1)
    cum = 0
    for k in range(N + 1):
        cum += pk[k]
        if cum >= 0.5: med = end(L, k); break
    print(f"  {L:2d}x: average end {ev:.3f} of the start (the same for both), median {med:.3f}, lost more than half {half * 100:.1f}%, ended ahead {ahead * 100:.1f}%")
# who tops the list of 100: the best of each group is the one with the most wins (the end value rises with k)
def maxdist(n=50):                                    # P(max wins among n traders = m)
    Fk = [sum(pk[:m + 1]) for m in range(N + 1)]
    return [Fk[m] ** n - (Fk[m - 1] ** n if m else 0) for m in range(N + 1)]
md = maxdist(50); p20 = 0.0
for a in range(N + 1):
    for b in range(N + 1):
        if end(20, a) > end(2, b): p20 += md[a] * md[b]
        elif end(20, a) == end(2, b): p20 += md[a] * md[b] / 2
print(f"  the top spot goes to a 20x trader: {p20 * 100:.2f}% of months (exact)")
r = random.Random(20); R3 = 20000; hits = 0
for _ in range(R3):
    b2 = max(end(2, sum(r.random() < P for _ in range(N))) for _ in range(50)); b20 = max(end(20, sum(r.random() < P for _ in range(N))) for _ in range(50))
    hits += b20 > b2
print(f"  simulation check: {hits / R3 * 100:.2f}% of {R3:,} months")
print("  -> said: 'A twenty-times trader tops the list almost every time. Three in four of them lost more than half.'")
# the board draws each group at the quantiles of the distribution (trader i of 50 gets the k at quantile (i + 0.5) / 50):
KQ = []
for i in range(50):
    q = (i + 0.5) / 50; k = 0
    while sum(pk[:k + 1]) < q: k += 1
    KQ.append(k)
print(f"  board: 20x lost more than half {sum(end(20, k) < 0.5 for k in KQ)} of 50, ahead {sum(end(20, k) > 1 for k in KQ)}; top 20x {end(20, max(KQ)) - 1:+.0%}, top 2x {end(2, max(KQ)) - 1:+.0%}")
print("\nAssumptions: the roulette wheel is fair and single-zero, no la partage or en prison rule (which would halve the edge on even-money")
print("bets only); the traders are an example, not real ones: fair coin-flip trades, the same size every time, no fees or funding, no")
print("liquidation before the 40% loss of a 20x trade; fees would make every leveraged result worse, the 20x ones most.")
