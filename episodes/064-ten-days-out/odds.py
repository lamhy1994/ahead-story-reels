# Ten Days Out (episode 64): how often a price target lands near the price, the further away it is.
# Model: a coin's price moves by a random daily step; the daily log-returns are independent, normal, mean 0, standard deviation
# SIGMA (3%: "a coin that moves about 3% on a normal day"; an example, not any real coin). Crypto trades every day: a year = 365 days.
# After T days the log of the price is normal with standard deviation SIGMA * sqrt(T): the spread grows with the square root of time
# (365 days: 19.1 times the spread of one day). "Lands within 10%": the price ends between 0.9 and 1.1 times the target.
# The best target for that test is the middle of where the price can go (the median, nudged by 0.5% because the band is not
# symmetric in logs); "even the best possible target" means that one. Exact (normal CDF), then checked by simulation.
from math import log, sqrt, erf, exp
import random

SIGMA = 0.03
Phi = lambda z: 0.5 * (1 + erf(z / sqrt(2)))

def p_within(T, sigma=SIGMA, band=0.10):
    """Chance that the price T days ahead ends within +-band of the best possible target (exact)."""
    s = sigma * sqrt(T); lo, hi = log(1 - band), log(1 + band)
    mid = -(lo + hi) / 2            # the best target sits where the band is centred on the median in log terms
    return Phi((hi + mid) / s) - Phi((lo + mid) / s), exp(mid)

def p_within_median(T, sigma=SIGMA, band=0.10):
    """Same, with the target exactly at the median (today's price, no trend)."""
    s = sigma * sqrt(T); return Phi(log(1 + band) / s) - Phi(log(1 - band) / s)

def simulate(T, sigma=SIGMA, band=0.10, N=200_000, seed=64):
    """Walk N coins T days, each day a normal log-step; count how many end within +-band of the best target."""
    r = random.Random(seed); _, tgt = p_within(T, sigma, band); hit = 0
    for _ in range(N):
        x = 0.0
        for _ in range(T): x += r.gauss(0, sigma)
        if (1 - band) * tgt <= exp(x) <= (1 + band) * tgt: hit += 1
    return hit / N

if __name__ == "__main__":
    print(f"daily move {SIGMA:.0%}; spread after 365 days = {sqrt(365):.1f} x one day's spread ({SIGMA*sqrt(365):.1%} in log terms)")
    for T, name in ((1, "tomorrow"), (7, "a week"), (30, "a month"), (90, "three months"), (365, "a year")):
        p, tgt = p_within(T)
        print(f"{name:>13} ({T:3d} days): within 10% of the best target {p:6.1%} = 1 in {1/p:4.1f}; at the median {p_within_median(T):6.1%}")
    for T in (7, 365):
        print(f"simulated, {T} days, 200,000 coins: {simulate(T, N=200_000 if T < 100 else 40_000):.1%}")
    print("other daily moves, a year out:", "  ".join(f"{s:.1%}: {p_within(365, s)[0]:.1%}" for s in (0.02, 0.025, 0.03, 0.035, 0.04, 0.05)))
