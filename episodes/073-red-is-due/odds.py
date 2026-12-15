# Red Is Due (episode 73): our own sums, exact where possible and checked by simulation.
# 1. The wheel. A single-zero wheel has 37 pockets: 18 red, 18 black, 1 green. Every spin is independent of the
#    ones before (the wheel has no memory), so red is 18/37 = 48.6% on every spin, after five blacks or after 26.
# 2. The price. An example, not a real coin: a price with no trend that goes up or down each day at fifty-fifty,
#    independently, for 365 days (crypto trades every day). How many separate runs of 5 or more down days does a
#    year have, on average? And after five down days, how often is day six up?
import random
from fractions import Fraction

# 1. the wheel
p_red = Fraction(18, 37)
print(f"red on any spin: {float(p_red):.4f} (18 of 37), the same after any run of blacks")
print(f"black 26 times in a row: 1 in {1 / float(p_red) ** 26:,.0f}; one colour 26 times in a row (either): 1 in {1 / float(p_red) ** 25:,.0f}")

# 2. the price: expected number of maximal runs of >= 5 down days in n days, p = 1/2
n, p, k = 365, Fraction(1, 2), 5
E = p ** k + (n - k) * (1 - p) * p ** k          # a run that starts on day 1, or one that starts right after an up day (days 2..n-4)
print(f"runs of {k}+ down days in a year: {float(E):.3f} on average (exact)")
# chance that a year has at least one such run (dynamic programming over the length of the current down run)
dist = [Fraction(1)] + [Fraction(0)] * (k - 1); hit = Fraction(0)
for _ in range(n):
    new = [Fraction(0)] * k
    for L, q in enumerate(dist):
        if not q: continue
        new[0] += q * (1 - p)                       # an up day ends the run
        if L + 1 >= k: hit += q * p                 # the fifth down day in a row
        else: new[L + 1] += q * p
    dist = new
print(f"a year with at least one run of {k}+ down days: {float(hit):.4f}")
print("after 5 down days, day 6 is up: 0.5 exactly (independent days)")

# simulation check
r = random.Random(1913); Y = 40_000; runs = 0; after5 = up6 = 0
for _ in range(Y):
    d = [r.random() < 0.5 for _ in range(n)]        # True = a down day
    L = 0
    for i, down in enumerate(d):
        if down:
            L += 1
            if L == k: runs += 1
            if L == k and i + 1 < n: after5 += 1; up6 += not d[i + 1]
        else: L = 0
print(f"sim: {runs / Y:.3f} runs a year; day 6 up after 5 down: {up6 / after5:.4f} ({after5:,} cases)")
spins = 2_000_000; reds = sum(1 for _ in range(spins) if r.randrange(37) < 18)
print(f"sim wheel: red {reds / spins:.4f}")
