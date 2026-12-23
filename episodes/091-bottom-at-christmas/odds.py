# Numbers for episode 91 (Bottom at Christmas). Exact where possible, checked by simulation.
#   python3 odds.py
# Football (sourced, not modelled): 34 completed Premier League seasons (1992-93 to 2025-26); the team bottom on Christmas Day went down
# 30 times and stayed up 4 times (Opta Analyst 21 Dec 2026, Sports Mole 21 Dec 2026, PA via the Irish News 20 Dec 2026). In 2026
# Manchester United are bottom with 11 points from 16 games (Opta Analyst, Sports Mole). A season is 38 games.
# Traders (sourced): of the individuals who began day trading Brazilian equity futures in 2013-2015 and persisted for at least 300 days,
# 97% lost money (Chague, De-Losso & Giovannetti, 'Day trading for a living?', 2019 and 2020 versions); Quantpedia quotes the paper's table:
# 1,551 individuals traded more than 300 days, 3.0% of them had a positive net profit.
# The on-screen example for "time only helps the side with the edge" is a coin, not a study: each trade wins or loses the same amount,
# trades are independent, a win comes 52 times in 100 (an edge of 4 points) or 48 times in 100 (the same edge against you).
# "Ahead" means more wins than losses after n trades (a tie is not ahead).
import math, random

GAMES, PLAYED = 38, 16
print(f"games left: {GAMES} - {PLAYED} = {GAMES - PLAYED} (more than the {PLAYED} played: {GAMES - PLAYED > PLAYED})")
print(f"bottom at Christmas: stayed up 4 of 34 = {4 / 34:.1%}, went down 30 of 34 = {30 / 34:.1%}")
print(f"day traders, 300+ days: 3.0% ahead -> {100 - 3.0:.0f} in 100 lost money (abstract: 97%); 3.0% of 1,551 = about {round(0.03 * 1551)} people")

def p_ahead(n, p):
    # exact: P(wins > n/2) for wins ~ Binomial(n, p); summed in log space so n = 1,000 does not overflow
    lp, lq = math.log(p), math.log(1 - p); tot = 0.0
    for k in range(n // 2 + 1, n + 1):
        tot += math.exp(math.lgamma(n + 1) - math.lgamma(k + 1) - math.lgamma(n - k + 1) + k * lp + (n - k) * lq)
    return tot

def sim(n, p, runs, seed):
    r = random.Random(seed); ahead = 0
    for _ in range(runs):
        w = sum(1 for _ in range(n) if r.random() < p)
        ahead += w * 2 > n
    return ahead / runs

print("\nchance of being ahead after n trades (exact; simulated)")
for p in (0.52, 0.48):
    row = []
    for n, runs in ((10, 200000), (100, 100000), (1000, 20000)):
        row.append(f"n={n}: {p_ahead(n, p):.1%} ({sim(n, p, runs, 91 + n):.1%})")
    print(f"  wins {p:.0%}: " + " | ".join(row))
