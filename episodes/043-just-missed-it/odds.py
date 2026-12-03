# Just Missed It (episode 43): the numbers behind the video, worked out exactly where possible and checked by simulation.
# The mechanism both halves share: a wait you land in at a random moment is more likely to be a long one, because long waits
# take up more of the time (the inspection paradox, or waiting-time paradox: Masuda and Porter, Frontiers for Young Minds, 2021;
# Downey, Probably Overthinking It, ch. 2, 2023; VanderPlas, "The Waiting Time Paradox, or, Why Is My Bus Always Late?").
#
# 1) The bus stop. Buses bunch (a late bus picks up more people and falls further behind, the one behind catches up: Sound Transit;
#    Wikipedia "Bus bunching"; Cornell Tech). Example: buses that should come every 10 minutes come in pairs, 4 minutes apart, then 16.
#    You arrive at a random moment. Half the gaps are long, but how many people arrive in a long one, and how long do they wait?
# 2) The chart. A "coin-flip" price: every day it moves up or down by a random amount, up and down equally likely, each day independent
#    of the last (any continuous, symmetric size of move gives the same counts: Sparre Andersen's theorem; checked below with three
#    kinds of move). One year = day 0 plus 365 daily closes (crypto trades every day). A new high = a close above every earlier close of
#    that year. A gap = the days from one new high to the next; the stretch after the year's last new high counts as a gap too (the year
#    ends still waiting, so that gap is at least as long as counted). Each day of the year sits inside exactly one gap.
#    An illustration of how waiting works, not a model of any real market and not a forecast.
import math, random

# ---------- 1) the bus stop
G = [4, 16]                                            # minutes between buses, in turn (average 10)
L = sum(G)
p_long = max(G) / L                                    # share of the time inside the long gap = share of people who arrive in it
wait = sum(g * g / 2 for g in G) / L                   # average wait: inside a gap of g minutes the wait runs from g down to 0
print(f"bus, gaps {G}: half the gaps are long; share of people who arrive in a long one {p_long:.0%}; average wait {wait:.1f} min (evenly spaced: {L / len(G) / 2:.1f})")
r = random.Random(1); N = 400000; inl = 0; w = 0.0
for _ in range(N):
    t = r.random() * L
    if t < G[0]: w += G[0] - t
    else: inl += 1; w += L - t
print(f"  simulated, {N:,} people: {inl / N:.1%} in a long gap, average wait {w / N:.2f} min")

# ---------- 2) the chart: a coin-flip year
n = 365
# exact: expected number of records among day 0..n for continuous symmetric independent moves (Sparre Andersen):
# E[R_n] = (2n+1) * C(2n, n) / 4^n   (R counts day 0, so new highs after day 0 = E[R_n] - 1)
logc = math.lgamma(2 * n + 1) - 2 * math.lgamma(n + 1) - n * math.log(4)
print(f"\ncoin-flip year, exact: {(2 * n + 1) * math.exp(logc) - 1:.1f} new highs on average")

def year(r, step):
    p = 0.0; best = 0.0; highs = [0]
    for d in range(1, n + 1):
        p += step(r)
        if p > best: best = p; highs.append(d)
    return [b - a for a, b in zip(highs, highs[1:])] + ([n - highs[-1]] if highs[-1] < n else [])

def run(step, name, T=100000, seed=7):
    r = random.Random(seed); gaps_all = 0; short = 0; long_g = 0; long_d = 0; days = 0; sq = 0
    for _ in range(T):
        gaps = year(r, step)
        gaps_all += len(gaps); short += sum(1 for g in gaps if g <= 2); long_g += sum(1 for g in gaps if g > 30)
        long_d += sum(g for g in gaps if g > 30); days += sum(gaps); sq += sum(g * g for g in gaps)
    print(f"{name}: gaps of 1-2 days {short / gaps_all:.0%} of all gaps; gaps over 30 days {long_g / gaps_all:.1%} of all gaps; "
          f"days inside a gap over 30 days {long_d / days:.1%}; average gap {days / gaps_all:.1f} days, the gap seen from a random day {sq / days:.0f} days")
    return long_d / days

a = run(lambda r: r.gauss(0, 1), "normal daily moves")
b = run(lambda r: r.choice((-1.0, 1.0)) * r.expovariate(1.0), "two-sided exponential moves", seed=8)
c = run(lambda r: r.gauss(0, 1) / math.sqrt(r.gammavariate(1.5, 1 / 1.5)), "fat-tailed (Student t, 3 d.f.) moves", seed=9)
print(f"=> about {round((a + b + c) / 3 * 10)} days in 10 sit inside a stretch of over a month with no new high")

# ---------- 3) the year drawn on the billboard (scene.js PRICE = these closes rounded to 2 decimals; the same new highs survive the rounding)
r = random.Random(323); p = [0.0]
for d in range(n): p.append(p[-1] + r.gauss(0, 1))
best = p[0]; highs = [0]
for d in range(1, n + 1):
    if p[d] > best: best = p[d]; highs.append(d)
gaps = [b - a for a, b in zip(highs, highs[1:])] + ([n - highs[-1]] if highs[-1] < n else [])
print(f"\nthe drawn year: {len(highs) - 1} new highs, {len(gaps)} gaps, {sum(1 for g in gaps if g <= 2)} of them 1-2 days, "
      f"{sum(1 for g in gaps if g > 30)} over 30 days covering {sum(g for g in gaps if g > 30) / n:.0%} of the days; last new high on day {highs[-1]}")
