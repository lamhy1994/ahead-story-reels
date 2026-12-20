# The Award Curse (episode 83): the trading half's numbers, exact and checked by simulation.
# Assumptions (an example, said as one): a trader who wins 12 trades in 20 in a normal month (each trade wins with probability 0.6,
# trades independent), 12 months a year, months independent, skill unchanged all year. Nothing here is market data.
from math import comb
import random

n, p, M = 20, 0.6, 12
pmf = [comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n + 1)]
cdf = [sum(pmf[:k + 1]) for k in range(n + 1)]
pbest = [cdf[k]**M - (cdf[k - 1]**M if k else 0) for k in range(n + 1)]      # the best month of the year: the largest of 12 months

E_month = n * p                                                              # 12 wins: a normal month, and the month after the best one
E_best = sum(k * pbest[k] for k in range(n + 1))                             # 15.46 wins: the best month of the year
P_worse = sum(pbest[k] * cdf[k - 1] for k in range(1, n + 1))                 # the month after the best month has fewer wins: 88.5%
P_tie = sum(pbest[k] * pmf[k] for k in range(n + 1))                          # the same number of wins: 6.3%
P_smooth = M / (M + 1)                                                       # any smooth, independent monthly result (no ties): 12 in 13 = 92.3%

if __name__ == "__main__":
    print(f"normal month: {E_month:.1f} wins of {n}")
    print(f"best month of {M}: {E_best:.2f} wins on average (most often {max(range(n + 1), key=lambda k: pbest[k])}); 15 or more {sum(pbest[15:]):.1%}")
    print(f"the luck in the best month: {E_best - E_month:.2f} wins above normal")
    print(f"the month after the best is worse {P_worse:.1%}, the same {P_tie:.1%}, better {1 - P_worse - P_tie:.1%}")
    print(f"with a smooth monthly result instead of a count of wins: worse {P_smooth:.1%} (the next month would have to be the best of 13)")
    random.seed(83); N = 200_000; sb = worse = 0
    for _ in range(N):
        best = max(sum(random.random() < p for _ in range(n)) for _ in range(M)); nxt = sum(random.random() < p for _ in range(n))
        sb += best; worse += nxt < best
    print(f"simulated, {N:,} years: best month {sb / N:.2f} wins, the month after worse {worse / N:.1%}")
