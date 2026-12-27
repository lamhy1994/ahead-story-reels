# Wind at Your Back (episode 102): how often does a buy on a random day win, in a month that rises (or falls) a fifth?
# An example of how a shared push works, never a claim about a real coin or a real month.
# Model (the assumptions, also in the footnote): daily log returns are independent and normal, with a drift that makes the month
# end 20% up (or 20% down) and a daily swing (volatility) of 3%; a "trade" buys at the close of a random day and sells 7 days later.
# A trade wins if the price is higher when it sells. Exact (normal distribution) and checked by simulation.
import math, random
def Phi(z): return 0.5 * (1 + math.erf(z / math.sqrt(2)))
def p_win(month=0.20, vol=0.03, hold=7, days=30):
    mu = math.log(1 + month) / days                       # daily drift
    return Phi(mu * hold / (vol * math.sqrt(hold)))
def sim(month=0.20, vol=0.03, hold=7, days=30, N=400000, seed=11):
    r = random.Random(seed); mu = math.log(1 + month) / days; w = 0
    for _ in range(N):
        if sum(r.gauss(mu, vol) for _ in range(hold)) > 0: w += 1
    return w / N
def sim_paths(month=0.20, vol=0.03, hold=7, days=30, N=60000, seed=5):
    # whole 30-day paths: buy on a random day 0..days-hold, sell hold days later (the trade stays inside the month)
    r = random.Random(seed); mu = math.log(1 + month) / days; w = n = 0
    for _ in range(N):
        x = [0.0]
        for _ in range(days): x.append(x[-1] + r.gauss(mu, vol))
        d = r.randrange(0, days - hold + 1); n += 1
        if x[d + hold] > x[d]: w += 1
    return w / n
up, dn = p_win(0.20), p_win(-0.20)
print(f"month +20%, daily swing 3%, hold 7 days: a random buy wins {up:.1%} (sim {sim(0.20):.1%}, whole paths {sim_paths(0.20):.1%})  -> 'about seven in ten'")
print(f"month -20%, same: {dn:.1%} (sim {sim(-0.20):.1%}, whole paths {sim_paths(-0.20):.1%})  -> 'three'")
print(f"no drift: {p_win(0.0):.1%}")
print("sensitivity (month +20%):")
for vol in (0.025, 0.03, 0.04):
    print("  daily swing %.1f%%: " % (vol * 100) + "  ".join(f"hold {h} d: {p_win(0.20, vol, h):.0%}/{p_win(-0.20, vol, h):.0%}" for h in (3, 7, 10)))
# Out of 10 such trades, the most likely count of winners (binomial) and the chance of 7 or more
from math import comb
for p, lab in ((up, "rising"), (dn, "falling")):
    dist = [comb(10, k) * p**k * (1 - p)**(10 - k) for k in range(11)]
    print(f"{lab} month, 10 random buys: most likely {max(range(11), key=lambda k: dist[k])} winners; 7 or more: {sum(dist[7:]):.0%}; 3 or fewer: {sum(dist[:4]):.0%}")
# The golf side (sourced, not modelled): a 450-yard par-4 and a 515-yard drive: the ball finished 515 - 450 = 65 yards past the hole's length.
print("515 - 450 =", 515 - 450, "yards")
