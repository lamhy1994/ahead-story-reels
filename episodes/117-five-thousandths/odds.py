# Five Thousandths (episode 117): every number in the video that is not quoted from a source. Exact sums, checked by simulation.
# Assumptions (footnote): two strategies win 53 and 52 of every 100 trades; wins and losses are the same size; trades are independent;
# "a month" is 40 trades for each. The numbers are an example, not a claim about any real strategy.
import math, random
from scipy.stats import binom

PA, PB = 0.53, 0.52          # the better and the weaker strategy

def duel(n, pa=PA, pb=PB):
    """P(weaker strictly ahead), P(level), over n trades each (exact: sum over the better one's wins)."""
    ahead = level = 0.0
    for k in range(n + 1):                       # k = the better one's wins
        pk = binom.pmf(k, n, pa)
        ahead += pk * binom.sf(k, n, pb)         # weaker wins more than k
        level += pk * binom.pmf(k, n, pb)
    return ahead, level

def sim_duel(n, N=200000, seed=117):
    r = random.Random(seed); ahead = level = 0
    for _ in range(N):
        a = sum(r.random() < PA for _ in range(n)); b = sum(r.random() < PB for _ in range(n))
        ahead += b > a; level += b == a
    return ahead / N, level / N

def better_strictly_ahead(n):
    """P(the better one has more wins than the weaker one) after n trades each (exact, O(n))."""
    return sum(binom.pmf(k, n, PA) * binom.cdf(k - 1, n, PB) for k in range(n + 1))

if __name__ == "__main__":
    # 1. one month, 40 trades each: the weaker one does as well or better about half the time
    a, l = duel(40); sa, sl = sim_duel(40)
    print(f"40 trades each: weaker ahead {a:.4f}, level {l:.4f}, ahead or level {a + l:.4f}  (simulation {sa:.4f}, {sl:.4f}, {sa + sl:.4f})")
    for n in (20, 100, 400, 1000):
        a, l = duel(n); print(f"  {n} trades each: weaker ahead or level {a + l:.3f}")
    # 2. how many trades before the better one comes out ahead nine times in ten
    lo, hi = 1000, 20000
    while lo < hi:                                # smallest n with P(better strictly ahead) >= 0.9 (it rises with n)
        mid = (lo + hi) // 2
        if better_strictly_ahead(mid) >= 0.9: hi = mid
        else: lo = mid + 1
    n90 = lo
    r = random.Random(9); N = 4000; hits = 0
    for _ in range(N):                            # simulation at n90 (normal draws for speed, same mean and spread as the binomials)
        a = r.gauss(n90 * PA, math.sqrt(n90 * PA * (1 - PA))); b = r.gauss(n90 * PB, math.sqrt(n90 * PB * (1 - PB))); hits += round(a) > round(b)
    print(f"better one strictly ahead 9 times in 10 from n = {n90} trades each (exact {better_strictly_ahead(n90):.4f}; simulation {hits / N:.3f}); said 'about eight thousand', shown 8,200")
    print(f"  at 40 trades a month: {n90 / 40:.0f} months = {n90 / 40 / 12:.1f} years")
    # 3. five thousandths of a second as a distance at the line
    for v in (100 / 9.784, 11.5, 12.0):
        print(f"0.005 s at {v:.2f} m/s = {0.005 * v * 100:.1f} cm")
    print("  shown '≈ 6 cm': near the line a sprinter runs about 11.5-12 m/s (our assumption; the race average is 10.2 m/s, which gives 5.1 cm)")
    # 4. the replay panel draws a torso about 30 cm deep as 120 px, so 6 cm is 24 px: the two chests sit 12 px either side of the line
