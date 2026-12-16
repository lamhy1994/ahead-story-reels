# Somebody Has to Win (episode 76): the sums behind the numbers on screen. Exact where possible, checked by simulation.
# 1) One Powerball play: 5 white balls from 69 and 1 red Powerball from 26; the jackpot needs all six.
# 2) "With enough tickets, it comes up for somebody" (the law of truly large numbers, Diaconis & Mosteller 1989): the chance that at least
#    one of N tickets hits the jackpot in one draw, if every ticket is an independent random pick (quick picks). Real players pick numbers
#    (birthdays, patterns), so real draws differ a little; this is an illustration, shown on the board as "tickets" and "somebody".
# 3) Small arithmetic used on screen: a hundred times your money is +9,900%; one ticket every draw, three draws a week.
import math, random
from math import comb

combos = comb(69, 5) * 26
print(f"jackpot combinations: C(69,5) x 26 = {comb(69, 5):,} x 26 = {combos:,}  (the official odds: 1 in 292,201,338)")
assert combos == 292_201_338
p = 1 / combos

def somebody(n):                       # exact: 1 - (1 - p)^n
    return -math.expm1(n * math.log1p(-p))
for n in (1, 1_000_000, 10_000_000, 100_000_000, 292_201_338, 500_000_000, 1_000_000_000):
    print(f"{n:>13,} random tickets: somebody hits the jackpot {somebody(n):8.3%}   (your ticket: 1 in {combos:,})")

# simulation check: number of jackpot hits among n random tickets is Binomial(n, p); draw it many times
def sim(n, runs=200_000, seed=76):
    r = random.Random(seed); lam = n * p; hit = 0
    for _ in range(runs):                                   # Poisson(lam) is the binomial's limit here (n huge, p tiny); count runs with >= 1 hit
        k, s, L = 0, 1.0, math.exp(-lam)
        while True:
            s *= r.random()
            if s < L: break
            k += 1
        hit += k > 0
    return hit / runs
for n in (100_000_000, 292_201_338, 1_000_000_000):
    print(f"   simulated, {n:>13,} tickets: {sim(n):.3%} (exact {somebody(n):.3%})")

# the board counts tickets up to a billion; the counter's values and the matching chance for somebody
BOARD_STEPS = [1, 10_000, 1_000_000, 10_000_000, 100_000_000, 300_000_000, 1_000_000_000]
for n in BOARD_STEPS: print(f"   board: {n:>13,} tickets -> somebody {somebody(n):.1%}")

print(f"a hundred times your money: x100 = +{(100 - 1) * 100:,}%")
draws_year = 3 * 365.25 / 7
print(f"one ticket every draw (3 draws a week, {draws_year:.1f} a year): expected wait {combos / draws_year:,.0f} years for a jackpot")
