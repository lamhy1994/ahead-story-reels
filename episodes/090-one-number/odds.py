# One Number (episode 90): the numbers behind the video, exact where possible and checked by simulation.
# Run: python3 odds.py
#
# 1. The village (Spain's Christmas lottery, El Gordo): 100,000 numbers (00000-99999), each printed in about 200 copies
#    (193 series in 2024, 198 in 2025; a shop can sell all of them: Wikipedia, dpa 2025, Irish Times 2025). A village that holds every
#    copy of one number has one number's chance of the top prize, 1 in 100,000, the same as one ticket: it wins together or not at all.
#    Spread over 200 different numbers instead, someone in the village would win 200 times as often, each time 1/200 as much: the same
#    average, far less all-or-nothing.
# 2. The coins: N coins of equal size and equal swings, each pair correlated r, have the swings of N / (1 + (N - 1) r) independent bets
#    (the variance of an equal-weight average is s^2 (r + (1 - r) / N)). Ten coins: r = 0.5 -> 1.8 bets, r = 0.8 -> 1.2, r = 0 -> 10.
#    "Ten coins that move this closely add up to one or two bets" holds for r between 0.5 and 0.9.
#    Why that range: 90-day correlation with bitcoin as of October 2026, ether about 0.88 and solana about 0.83 (CryptoBriefing, 8 Oct
#    2026); the average correlation of the top 30 coins with bitcoin, Dec 2018 - Mar 2019, about 0.78 (Binance Research, 20 Mar 2019).
#    In a one-factor model a pair of coins is correlated about the product of their correlations with the factor: 0.83 x 0.88 = 0.73,
#    0.78 x 0.78 = 0.61. Correlations swing: a 14-day measure turned negative in October 2026 (CryptoBriefing), and in 2014-2018 four
#    coins (BTC, DASH, XMR, XRP) averaged about 0.2 (Aslanidis et al. 2019). So the video says "most coins" and "move this closely".
# 3. One bad day: in the same model, on the market's worst day in twenty (the factor below its 5% quantile), 97.5% of the coins fall at
#    r = 0.5 (all ten on 78% of those days) and all of them at r = 0.8: one bad day can hit them all. For comparison, ten independent
#    coins all fall on the same day 1 time in 1,024, (1/2)^10.
import math, numpy as np
rng = np.random.default_rng(20261223)

print("1. The village")
NUMBERS = 100_000
print(f"   one number, top prize: 1 in {NUMBERS:,}; a village holding every copy of it: still 1 in {NUMBERS:,}")
for copies in (193, 198, 200):
    print(f"   {copies} copies x 10 tenths = {copies * 10:,} tenths of the same number")
print(f"   the same village spread over 200 different numbers: someone wins 1 time in {NUMBERS // 200:,}, each time 1/200 as much")
sims = 2_000_000; draws = rng.integers(0, NUMBERS, sims)
print(f"   check, {sims:,} draws: number 27315 came up {np.mean(draws == 27315) * NUMBERS:.2f} times per {NUMBERS:,} (expect 1.00);"
      f" any of 200 numbers {np.mean(draws < 200) * NUMBERS / 200:.2f} times per {NUMBERS // 200:,} (expect 1.00)")

print("2. Ten coins: how many independent bets")
N = 10
neff = lambda r, n=N: n / (1 + (n - 1) * r)
for r in (0.0, 0.3, 0.5, 0.6, 0.7, 0.73, 0.8, 0.88, 0.9):
    print(f"   r = {r:.2f}: {neff(r):5.2f} bets; swings left {math.sqrt(r + (1 - r) / N) * 100:3.0f}% of one coin's")
# simulation: one common factor, pairwise correlation r
def sim(r, days=400_000):
    m = rng.standard_normal(days); e = rng.standard_normal((days, N))
    x = math.sqrt(r) * m[:, None] + math.sqrt(1 - r) * e
    return x, m
for r in (0.5, 0.8):
    x, m = sim(r)
    v1 = x[:, 0].var(); vp = x.mean(1).var(); emp = np.corrcoef(x[:, 0], x[:, 1])[0, 1]
    print(f"   simulated r = {r}: pair correlation {emp:.3f}, {v1 / vp:.2f} bets (exact {neff(r):.2f})")

print("3. One bad day")
from statistics import NormalDist
q = NormalDist().inv_cdf(0.05)
for r in (0.5, 0.8):
    x, m = sim(r)
    bad = m < q
    share = (x[bad] < 0).mean(); all10 = (x[bad] < 0).all(1).mean()
    print(f"   r = {r}: on the worst day in twenty, {share * 100:.1f}% of coins fall; all ten fall on {all10 * 100:.0f}% of those days")
print(f"   ten independent coins all falling on the same day: (1/2)^10 = 1 in {2 ** 10:,}")
