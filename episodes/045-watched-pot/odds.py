# The Watched Pot (episode 45): how often a fund looks "down" depends on how often you look.
# Model (an illustration, not a forecast): a stock fund whose value follows a geometric random walk with an average
# return of 8% a year (arithmetic) and swings of 16% a year (volatility), 252 trading days a year, no fees.
# Exact odds from the normal distribution of log returns; a simulation of 100,000 years (25.2 million days) as a cross-check.
import math
import numpy as np
MU, SIG, DAYS = 0.08, 0.16, 252
m = math.log(1 + MU) - SIG ** 2 / 2                     # mean log return a year (so that the average yearly gain is 8%)
Phi = lambda z: 0.5 * (1 + math.erf(z / math.sqrt(2)))
def p_down(years):                                       # chance the fund is lower at the end of a stretch than at its start
    return Phi(-m * years / (SIG * math.sqrt(years)))
for name, y in [("a day", 1 / DAYS), ("a week", 5 / DAYS), ("a month", 21 / DAYS), ("a year", 1), ("five years", 5), ("ten years", 10)]:
    print(f"down over {name:10s}: {p_down(y):6.1%}")
g = np.random.default_rng(45); md, sd = m / DAYS, SIG / math.sqrt(DAYS); dd = dn = yd = yn = 0
for _ in range(20):
    x = g.normal(md, sd, size=(5000, DAYS))              # 5,000 years of daily log returns
    dd += int((x < 0).sum()); dn += x.size; yd += int((x.sum(axis=1) < 0).sum()); yn += x.shape[0]
print(f"simulated: down days {dd / dn:.1%} of {dn:,}, down years {yd / yn:.1%} of {yn:,}")
# What the video says: checked every day, down about half the days (49%); checked once a year, down about one year in three (34%).
