# Episode 88, Just in Case: the trading number, worked out exactly and checked by simulation.
#
# Said in the video: "By chance, the best of twenty is up a fifth most weeks."
# Model (an example, not a claim about real coins): a watchlist of 20 coins that move by pure chance.
#   - each coin's daily move is random: log-return normal, mean 0 (no trend), spread 4% a day (a typical altcoin day);
#   - coins move independently of each other; a week is 7 trading days (crypto trades every day); no fees.
# Exact: one coin's 7-day log-return is normal with spread 0.04 * sqrt(7) = 10.6%.
#   P(one coin up 20% or more in a week) = 1 - Phi(ln 1.2 / 0.106)
#   P(the best of 20 is up 20% or more)  = 1 - (1 - p)^20
#   the best of 20 in a typical (median) week = exp(0.106 * Phi^-1(0.5^(1/20))) - 1
# Robustness (not said): spreads of 3% and 5% a day, and coins that share half their moves (correlation 0.5).
import math, random
from statistics import NormalDist

N = NormalDist()
W, DAYS, UP = 20, 7, 0.20

def exact(sd_day):
    s = sd_day * math.sqrt(DAYS)
    p = 1 - N.cdf(math.log(1 + UP) / s)
    best = 1 - (1 - p) ** W
    med = math.exp(s * N.inv_cdf(0.5 ** (1 / W))) - 1
    return p, best, med

def simulate(sd_day, rho=0.0, weeks=60000, seed=88):
    r = random.Random(seed); hit = 0; bests = []
    a, b = math.sqrt(rho), math.sqrt(1 - rho)
    for _ in range(weeks):
        common = [r.gauss(0, sd_day) for _ in range(DAYS)]
        top = max(sum(a * c + b * r.gauss(0, sd_day) for c in common) for _ in range(W))
        g = math.exp(top) - 1; bests.append(g); hit += g >= UP
    bests.sort()
    return hit / weeks, bests[weeks // 2]

if __name__ == "__main__":
    p, best, med = exact(0.04)
    print(f"spread 4%/day: one coin up 20%+ in a week {p:.2%}; best of {W} up 20%+ {best:.1%} of weeks; best of {W} in a median week +{med:.1%}")
    sb, sm = simulate(0.04)
    print(f"  simulated (60,000 weeks, daily steps): best of {W} up 20%+ {sb:.1%}; median best +{sm:.1%}")
    for sd in (0.03, 0.05):
        p2, b2, m2 = exact(sd)
        print(f"spread {sd:.0%}/day (not said): best of {W} up 20%+ {b2:.1%} of weeks; median best +{m2:.1%}")
    cb, cm = simulate(0.04, rho=0.5, weeks=30000)
    print(f"spread 4%/day, correlation 0.5 (not said): best of {W} up 20%+ {cb:.1%} of weeks; median best +{cm:.1%}")
    # The everyday side has no computed number: about 19 households share a postcode on average (Kuhn et al., NBER w14035), said as "about twenty homes".
