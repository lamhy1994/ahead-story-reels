# Half the Points (episode 104): the numbers said or shown that are our own arithmetic. Exact where possible, checked by simulation.
#
# 1. Tennis: a player who wins 54% of the points (Federer's own career figure, Dartmouth, 9 Jun 2024). In a model match where every
#    point is won with the same chance p, independently (no serve or return difference), how often does he win the match?
#    Exact recursion over games, tiebreaks and sets (advantage games, a 7-point tiebreak at 6-6 in every set), then a simulation.
#    A variant with serve and return apart (65% of points won on his own serve, 43% on the other's: 54% on average) for comparison.
# 2. Trading: an example trader who wins 54% of trades, wins and losses the same size, no fees. "Ahead" means more wins than losses.
#    After n trades the wins are Binomial(n, 0.54): exact sums, then a simulation.
from math import comb
from functools import lru_cache
import random

P = 0.54

def game(p):                       # chance the server wins a game when he wins each point with chance p (advantage scoring)
    q = 1 - p
    deuce = p * p / (1 - 2 * p * q)
    return p**4 * (1 + 4 * q + 10 * q * q) + 20 * p**3 * q**3 * deuce

def tiebreak(p, r):                # first to 7, two clear; the player serves 1 point, then 2 each, alternating (p on serve, r on return)
    @lru_cache(None)
    def f(a, b):
        if a >= 7 and a - b >= 2: return 1.0
        if b >= 7 and b - a >= 2: return 0.0
        if a >= 6 and b >= 6 and a == b:        # level at 6-6 or later: two points, one on each serve, decide or return to level
            w2 = p * r; l2 = (1 - p) * (1 - r)
            return w2 / (w2 + l2)
        k = a + b                                 # point number k (0-based): server for point k is the player when k % 4 in (0, 3)
        mine = (k % 4) in (0, 3)
        pw = p if mine else r
        return pw * f(a + 1, b) + (1 - pw) * f(a, b + 1)
    return f(0, 0)

def set_(p, r):                    # the player serves the first game; games alternate; tiebreak at 6-6
    gs, gr = game(p), 1 - game(1 - r)            # wins a game on his serve / on the other's serve
    @lru_cache(None)
    def f(a, b):
        if a >= 6 and a - b >= 2: return 1.0
        if b >= 6 and b - a >= 2: return 0.0
        if a == 7: return 1.0
        if b == 7: return 0.0
        if a == 6 and b == 6:
            return tiebreak(p, r)
        mine = (a + b) % 2 == 0
        g = gs if mine else gr
        return g * f(a + 1, b) + (1 - g) * f(a, b + 1)
    return f(0, 0)

def match(p, r, best):             # best of 3 or 5 sets (who serves first in each set is ignored: it barely matters here)
    s = set_(p, r); need = best // 2 + 1
    return sum(comb(need - 1 + k, k) * s**need * (1 - s)**k for k in range(need))

def sim_match(p, r, best, rng):
    pts = 0; sets = [0, 0]; srv = 0
    while max(sets) < best // 2 + 1:
        g = [0, 0]
        while True:
            if g[0] == 6 and g[1] == 6:          # tiebreak
                a = b = 0; k = 0
                while not ((a >= 7 or b >= 7) and abs(a - b) >= 2):
                    mine = ((k % 4) in (0, 3)) == (srv == 0)
                    pw = p if mine else r
                    if rng.random() < pw: a += 1
                    else: b += 1
                    k += 1; pts += 1
                w = 0 if a > b else 1; srv ^= 1; break
            pw = p if srv == 0 else r
            a = b = 0
            while not ((a >= 4 or b >= 4) and abs(a - b) >= 2):
                if rng.random() < pw: a += 1
                else: b += 1
                pts += 1
            g[0 if a > b else 1] += 1; srv ^= 1
            if (g[0] >= 6 or g[1] >= 6) and abs(g[0] - g[1]) >= 2: w = 0 if g[0] > g[1] else 1; break
            if g[0] == 7 or g[1] == 7: w = 0 if g[0] > g[1] else 1; break
        sets[w] += 1
    return sets[0] > sets[1], pts

def binom_tail(n, p):              # P(more wins than losses), P(level), P(fewer)
    pmf = [comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n + 1)]
    ahead = sum(pmf[k] for k in range(n + 1) if 2 * k > n)
    level = sum(pmf[k] for k in range(n + 1) if 2 * k == n)
    return ahead, level, 1 - ahead - level

if __name__ == "__main__":
    rng = random.Random(104)
    print("1. TENNIS, every point won with p = 0.54 (exact):")
    print(f"   game {game(P):.4f}   tiebreak {tiebreak(P, P):.4f}   set {set_(P, P):.4f}")
    m3, m5 = match(P, P, 3), match(P, P, 5)
    print(f"   match, best of 3: {m3:.4f}   best of 5: {m5:.4f}")
    N = 40000; w3 = [sim_match(P, P, 3, rng) for _ in range(N)]; w5 = [sim_match(P, P, 5, rng) for _ in range(N // 2)]
    print(f"   simulated ({N:,} and {N//2:,} matches): best of 3 {sum(a for a, _ in w3)/N:.4f}, best of 5 {sum(a for a, _ in w5)/(N//2):.4f}")
    print(f"   points a match, simulated: best of 3 {sum(b for _, b in w3)/N:.0f} on average, best of 5 {sum(b for _, b in w5)/(N//2):.0f}")
    ps, pr = 0.65, 0.43
    print(f"   variant: {ps:.0%} of points on his serve, {pr:.0%} on the other's (54% on average): best of 3 {match(ps, pr, 3):.4f}, best of 5 {match(ps, pr, 5):.4f}")
    print("   Federer's record (ATP): 1,251 wins in 1,526 matches = %.1f%%; he said 'almost 80%%' and 'only 54%%' of points." % (1251 / 1526 * 100))
    print()
    print("2. TRADING: an example trader who wins 54% of trades, wins and losses the same size, no fees (exact):")
    for n in (10, 20, 50, 100, 200, 1000):
        a, l, b = binom_tail(n, P)
        print(f"   after {n:>4} trades: ahead {a:.4f}  level {l:.4f}  behind {b:.4f}")
    for n in (10, 100):
        S = 200000 if n == 10 else 50000
        ahead = sum(1 for _ in range(S) if 2 * sum(rng.random() < P for _ in range(n)) > n)
        print(f"   simulated, {S:,} runs of {n} trades: ahead {ahead / S:.4f}")
    print("   losses in every 100 trades: 46 on average (100 x 0.46), the same share as the points Federer lost (46%).")
