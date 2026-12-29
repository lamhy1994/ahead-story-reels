# Still No Six (episode 109): every number in the video, exact (fractions / a Markov chain) and checked by simulation.
# Assumptions: a fair six-sided die, throws independent. The strategy is our example: it wins one trade in six (p = 1/6), trades independent,
# no fees; real trades are not independent and no strategy has a fixed win rate (the footnote says it is an illustration).
import random
from fractions import Fraction as F

p = F(1, 6); q = 1 - p
# 1. one player: ten throws without a six
no6_10 = q ** 10
# 2. a table of four: at least one player throws ten times without a six (each player's throws independent)
table4 = 1 - (1 - no6_10) ** 4
# 3. the example strategy: at least one run of ten or more losses within n trades (exact, a Markov chain on the current losing run)
def run_prob(pw, k, n):
    ql = 1 - pw; st = [F(1)] + [F(0)] * (k - 1); hit = F(0)
    for _ in range(n):
        ns = [F(0)] * k
        for j, pr in enumerate(st):
            ns[0] += pr * pw
            if j + 1 == k: hit += pr * ql
            else: ns[j + 1] += pr * ql
        st = ns
    return hit
r100 = run_prob(p, 10, 100)

def sim(N=200000, seed=109):
    rnd = random.Random(seed); a = b = c = 0
    for _ in range(N):
        a += all(rnd.randrange(6) != 5 for _ in range(10))
        b += any(all(rnd.randrange(6) != 5 for _ in range(10)) for _ in range(4))
        run = best = 0
        for _ in range(100):
            run = 0 if rnd.randrange(6) == 5 else run + 1; best = max(best, run)
        c += best >= 10
    return a / N, b / N, c / N

if __name__ == "__main__":
    s = sim()
    print(f"a six comes once every {1 / p} throws on average (mean of the geometric distribution, 1/p)")
    print(f"one player, 10 throws with no six: {float(no6_10):.2%}  (simulated {s[0]:.2%})")
    print(f"table of four, someone throws 10 times with no six: {float(table4):.2%}  (simulated {s[1]:.2%})  -> 'half the games'")
    print(f"example strategy, wins 1 in 6: a run of 10+ losses within 100 trades: {float(r100):.2%}  (simulated {s[2]:.2%})  -> '98%'")
    for n in (30, 50, 200): print(f"   within {n} trades: {float(run_prob(p, 10, n)):.1%}")
    mw = (1 - q ** 10) / (p * q ** 10); print(f"   on average the first run of 10 losses comes after {float(mw):.1f} trades")
    ex = [2, 9, 1, 4, 13, 7]; print(f"the strip on screen (throws to the first six in six games, our example): {ex}, average {sum(ex) / len(ex):.0f}")
