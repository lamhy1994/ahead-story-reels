# Episode 51 (Saw It Coming): "A chart of coin flips makes about a dozen new highs a year. Only one is the top."
# Assumptions: a price that moves one step up or one step down each day with even odds (a coin flip), 365 days (crypto trades
# every day), starting from its first price. A "new high" is a day that closes above every earlier day, the start included.
# For such a walk every new high is exactly one step above the last one, so the number of new highs in a year equals the
# year's maximum M, and by the reflection principle P(M >= m) = P(S_n >= m) + P(S_n > m) (S_n = the walk after n days).
# Exact numbers below, then a simulation as a check. An illustration of chance, not a model of any real market.
from math import comb
import random

def new_high_dist(n):
    ps = {k: comb(n, (n + k) // 2) / 2 ** n for k in range(-n, n + 1, 2)}          # P(S_n = k)
    ge = lambda m: sum(p for k, p in ps.items() if k >= m)
    tail = [ge(m) + ge(m + 1) for m in range(n + 2)]                                 # P(M >= m)
    return [tail[m] - tail[m + 1] for m in range(n + 1)]                             # P(M = m)

def stats(pm):
    mean = sum(m * p for m, p in enumerate(pm)); c = 0
    for m, p in enumerate(pm):
        c += p
        if c >= 0.5: return mean, m

if __name__ == "__main__":
    for n in (365, 250):
        pm = new_high_dist(n); mean, med = stats(pm)
        print(f"{n} days: new highs median {med}, average {mean:.2f}; no new high at all {pm[0]:.1%}; "
              f"at least 6: {sum(pm[6:]):.1%}; 20 or more: {sum(pm[20:]):.1%}")
    # simulation check (365 days, 100,000 years)
    rnd = random.Random(51); N = 100_000; tot = []; tops = 0
    for _ in range(N):
        s = hi = 0; k = 0
        for _ in range(365):
            s += 1 if rnd.random() < 0.5 else -1
            if s > hi: hi = s; k += 1
        tot.append(k)
    tot.sort()
    print(f"simulated 365 days: median {tot[N // 2]}, average {sum(tot) / N:.2f}; "
          f"share of all new highs that turned out to be the year's top {sum(1 for k in tot if k) / sum(tot):.1%}")
# Printed on 7 Dec 2026:
# 365 days: new highs median 12, average 14.75; no new high at all 4.2%; at least 6: 75.4%; 20 or more: 29.5%
# 250 days: new highs median 10, average 12.13; no new high at all 5.0%; at least 6: 70.5%; 20 or more: 20.7%
# simulated 365 days: median 12, average 14.79; share of all new highs that turned out to be the year's top 6.5%
