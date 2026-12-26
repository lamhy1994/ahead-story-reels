# One Jam (episode 100): the numbers said in the video, worked out exactly and checked by simulation.
# Assumptions (also in the footnote): every day on a road, and every trade, is independent of the others; a road is "faster" or "slower"
# than your old road on a given day; a trade wins or loses the same amount; "behind" = more losses than wins so far (score below zero).
import random
from math import comb

# 1. A road that is faster seven days in ten: how often is your first day on it a slow (jammed) one?
P_ROAD = 0.7
print(f"road faster {P_ROAD:.0%} of days: day one is a slow day {1 - P_ROAD:.0%} of the time -> 'three times in ten'")

# 2. A strategy that wins six trades in ten, wins and losses the same size: how often does it fall behind (score below zero) at some point?
def behind_within(p, n):
    """Exact chance that the running score (+1 a win, -1 a loss) goes below zero within n trades (dynamic programming over the score)."""
    q = 1 - p; dist = {0: 1.0}; hit = 0.0
    for _ in range(n):
        nd = {}
        for s, pr in dist.items():
            nd[s + 1] = nd.get(s + 1, 0) + pr * p
            if s - 1 < 0: hit += pr * q
            else: nd[s - 1] = nd.get(s - 1, 0) + pr * q
        dist = nd
    return hit
def behind_ever(p):
    """Gambler's ruin: from 0, the chance of ever reaching -1 is q/p when p > q (and 1 when p <= q)."""
    q = 1 - p; return min(1.0, q / p)
def first_passage(p, n_max):
    """Check of behind_within by the closed form: the first time below zero is at trade 2k+1 with chance C(2k+1, k)/(2k+1) p^k q^(k+1)."""
    q = 1 - p; return sum(comb(2 * k + 1, k) / (2 * k + 1) * p ** k * q ** (k + 1) for k in range((n_max - 1) // 2 + 1))
def sim_behind(p, n, N=200000, seed=11):
    r = random.Random(seed); c = 0
    for _ in range(N):
        s = 0
        for _ in range(n):
            s += 1 if r.random() < p else -1
            if s < 0: c += 1; break
    return c / N
P = 0.6
for n in (1, 5, 10, 20, 50, 100, 500):
    print(f"win {P:.0%}: behind at some point within {n:>3} trades: {behind_within(P, n):.1%}  (closed form {first_passage(P, n):.1%}, sim {sim_behind(P, n):.1%})")
print(f"win {P:.0%}: behind at some point, ever: {behind_ever(P):.4f} = 2/3 -> 'two times in three'")
print(f"win {P:.0%}: loses its very first trade: {1 - P:.0%}")

# 3. The other side (the asymmetry): a strategy that wins only four trades in ten.
P_BAD = 0.4
print(f"win {P_BAD:.0%}: wins its first trade (a lucky start) {P_BAD:.0%} of the time; falls behind at some point: {behind_ever(P_BAD):.0%} "
      f"(within 20 trades {behind_within(P_BAD, 20):.1%}, within 50 {behind_within(P_BAD, 50):.1%}): a lucky start gets found out")
# If you quit a strategy the first time it falls behind, how many good (60%) and bad (40%) ones do you quit within 50 trades, and how many of
# the good ones you quit would have ended those 50 trades ahead (the ones thrown away)?
def thrown_away(p, n=50, N=200000, seed=5):
    r = random.Random(seed); quit_ = 0; would_be_ahead = 0
    for _ in range(N):
        s = 0; q_at = None
        for i in range(n):
            s += 1 if r.random() < p else -1
            if s < 0 and q_at is None: q_at = i
        if q_at is not None:
            quit_ += 1
            if s > 0: would_be_ahead += 1
    return quit_ / N, would_be_ahead / max(1, quit_)
for p in (P, P_BAD):
    a, b = thrown_away(p)
    print(f"win {p:.0%}: quit within 50 trades {a:.1%}; of those quit, {b:.1%} would have ended the 50 trades ahead")

# 4. The road version of the asymmetry: a road faster 7 days in 10 vs one faster 3 days in 10, compared day by day with your old road.
for p in (0.7, 0.3):
    print(f"road faster {p:.0%} of days: 'behind' your old road at some point: {behind_ever(p):.0%} (within 20 days {behind_within(p, 20):.1%})")
