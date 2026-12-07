# The Second Visit (episode 53): the numbers said or shown that are our own sums.
# Everyday half (an illustration of regression to the mean, after Barnett's coin picture in The Conversation, 2017:
# "A great experience is like tossing a coin and getting a long run of heads"): a perfect night needs four things to go
# your way (the table, the food, the waiter, your mood), each one half the time, each independent of the others.
# Trading half (an example, not any real trader): a trader who wins 6 trades in 10, 20 trades a month, every win and
# every loss the same size (1 unit), trades and months independent. A "normal" month is the average (and the median)
# month; "their best month in a year" is the best of 12 such months.
from fractions import Fraction as F
from math import comb
import random

# 1. Four things, each right half the time: all four at once
p_all = F(1, 2) ** 4
print(f"all four go right: {p_all} -> 'one night in sixteen'")
print(f"next visit, at least one thing off: {1 - p_all} = {float(1 - p_all):.1%}")

# 2. The trader: one month of 20 trades at 6 wins in 10
N, P = 20, F(6, 10)
pmf = [comb(N, k) * P ** k * (1 - P) ** (N - k) for k in range(N + 1)]       # chance of k wins in a month
cdf = [sum(pmf[:k + 1]) for k in range(N + 1)]
profit = lambda wins: 2 * wins - N                                             # units made in a month with that many wins
normal = N * (P - (1 - P))                                                     # average month: +4 units
med = next(k for k in range(N + 1) if cdf[k] >= F(1, 2))
print(f"normal month: +{float(normal):.0f} units (median month: {profit(med):+d})")

# 3. The best month in a year (best of 12), exact
M = 12
best_pmf = [cdf[k] ** M - (cdf[k - 1] ** M if k else 0) for k in range(N + 1)]
e_best = sum(profit(k) * best_pmf[k] for k in range(N + 1))
med_best = next(k for k in range(N + 1) if cdf[k] ** M >= F(1, 2))
p_double = sum(best_pmf[k] for k in range(N + 1) if profit(k) >= 2 * normal)
print(f"best month in a year: {float(e_best):.2f} units on average = {float(e_best / normal):.2f} x a normal month; median best {profit(med_best):+d} = {profit(med_best) / float(normal):.2f} x")
print(f"chance the best month in a year makes at least double a normal one: {float(p_double):.1%} -> 'over double'")
print(f"the month after it is a normal month: average +{float(normal):.0f}, i.e. {float(normal / e_best):.0%} of the best one")

# 4. Check by simulation
random.seed(53)
T = 200_000
four = sum(all(random.random() < 0.5 for _ in range(4)) for _ in range(T)) / T
print(f"simulated nights: all four right {four:.4f} (1/16 = {1 / 16:.4f})")
yrs = 20_000; best_sum = 0; dbl = 0; after_lower = 0
for _ in range(yrs):
    months = [2 * sum(random.random() < 0.6 for _ in range(N)) - N for _ in range(M)]
    b = max(months); best_sum += b; dbl += b >= 8
    nxt = 2 * sum(random.random() < 0.6 for _ in range(N)) - N
    after_lower += nxt < b
print(f"simulated years: best month {best_sum / yrs:.2f} units ({best_sum / yrs / 4:.2f} x normal), at least double in {dbl / yrs:.1%}, the next month lower than the best in {after_lower / yrs:.1%}")
