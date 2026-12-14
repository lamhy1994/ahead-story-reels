# The New Manager (episode 71): the numbers said or shown that we worked out ourselves.
# The trading half is an example, never a claim about a real strategy: a strategy whose trades win 6 times in 10, every trade independent of
# the others, 10 trades a week, 52 weeks a year. Real trades are not independent and no strategy has a fixed win rate.
#  1. How often a week has 3 wins or fewer (exact, binomial), and so how many such weeks a year.
#  2. What the week after such a week averages: with independent trades, 6 (the same as any week); checked by simulation.
#  3. How often the week after a 3-win week is better (has 4 or more wins).
# The football numbers are not ours: Besters, van Ours & van Tuijl, De Economist 164(3), 2016, Table 2 (dismissals only): points a match
# +0.28 after a sacking, +0.26 for the same clubs in a season with a dip as bad and no change ("about a quarter of a point").
import math, random

p, n = 0.6, 10
pmf = [math.comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(n + 1)]
le3 = sum(pmf[:4])
print("wins in a week of 10 trades at 6 in 10:", "  ".join(f"{k}:{pmf[k]:.3f}" for k in range(n + 1)))
print(f"1. a week with 3 wins or fewer: {le3:.4f} (one week in {1 / le3:.1f}); in 52 weeks about {52 * le3:.2f} such weeks")
print(f"   at least one such week in a year: {1 - (1 - le3) ** 52:.1%}")
print(f"   the average week: {n * p:.1f} wins; the average week with 3 or fewer: {sum(k * pmf[k] for k in range(4)) / le3:.2f} wins")
gt3 = 1 - le3
print(f"3. the week after a 3-win week has 4 or more wins: {gt3:.1%} (about 19 times in 20)")

# 2. simulation: 200,000 years of 52 weeks; after every week with 3 or fewer wins, the wins of the next week (same strategy, nothing changed)
r = random.Random(71); after = []; bad = 0
for _ in range(200000):
    wk = [sum(r.random() < p for _ in range(n)) for _ in range(53)]
    for i in range(52):
        if wk[i] <= 3: bad += 1; after.append(wk[i + 1])
print(f"2. simulation: {bad / 200000:.2f} weeks a year with 3 or fewer wins; the week after them averages {sum(after) / len(after):.2f} wins "
      f"({len(after):,} weeks); better than 3 in {sum(a > 3 for a in after) / len(after):.1%}")
print("\nON SCREEN: a 6-in-10 strategy: about 3 weeks a year with 3 wins or fewer; the week after averages 6, with nothing changed")
