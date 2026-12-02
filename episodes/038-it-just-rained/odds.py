# It Just Rained (episode 38): every number said or shown, worked out exactly and checked by simulation.
# Assumptions: each day with a "30% chance of rain" forecast gets rain with probability 0.3, independently of the other days (the forecast is
# right, i.e. calibrated); each trade of a plan wins with a fixed probability (0.7 for "your plan", 0.5 for "a coin flip"), independently.
# Fees, sizes and how much a win or a loss is worth are left out: the video is about grading a plan by its last result, not about profit.
import random
from math import comb

def binom(n, k, p): return comb(n, k) * p ** k * (1 - p) ** (n - k)

# 1. "Thirty percent means that on ten days like this one, about three get rain."
p_rain = 0.3
exp_wet = 10 * p_rain
dist = [binom(10, k, p_rain) for k in range(11)]
print(f"ten 30% days: expected wet days {exp_wet:.1f}; exactly 3: {dist[3]:.1%}; 2 to 4: {sum(dist[2:5]):.1%}; none at all: {dist[0]:.1%}")

# 2. "Say yours wins seven trades in ten. Three still lose."  (0.3 x 10 = 3 losing trades expected in ten)
p_plan, p_coin = 0.7, 0.5
print(f"seven-in-ten plan: losing trades expected in ten {10 * (1 - p_plan):.1f}")

# 3. "Judge a plan on one trade, and a coin flip passes half the time. Your seven-in-ten plan fails three times in ten."
print(f"one-trade test: a coin flip passes {p_coin:.0%}; the seven-in-ten plan fails {1 - p_plan:.0%}")

# 4. "One trade can't tell them apart": if you started 50/50 on which of the two plans you hold, one losing trade moves it only to
#    37.5% / 62.5% (Bayes), far from proof; one winning trade to 58.3% / 41.7%.
post_loss = 0.5 * (1 - p_plan) / (0.5 * (1 - p_plan) + 0.5 * (1 - p_coin))
post_win = 0.5 * p_plan / (0.5 * p_plan + 0.5 * p_coin)
print(f"after one loss: P(the seven-in-ten plan) = {post_loss:.1%}; after one win: {post_win:.1%}")
#    and over ten trades the two still overlap: the coin flip shows 7+ wins in ten {P1}, the seven-in-ten plan 6 or fewer {P2}
P1 = sum(binom(10, k, p_coin) for k in range(7, 11)); P2 = sum(binom(10, k, p_plan) for k in range(0, 7))
print(f"over ten trades: a coin flip wins 7 or more {P1:.1%}; the seven-in-ten plan wins 6 or fewer {P2:.1%}")

# Simulation check
rnd = random.Random(38); N = 200_000
wet = [sum(rnd.random() < p_rain for _ in range(10)) for _ in range(N // 4)]
coin_pass = sum(rnd.random() < p_coin for _ in range(N)) / N
plan_fail = sum(rnd.random() >= p_plan for _ in range(N)) / N
print(f"simulated: wet days in ten {sum(wet) / len(wet):.2f} (exactly 3: {wet.count(3) / len(wet):.1%}); coin flip passes {coin_pass:.1%}; plan fails {plan_fail:.1%}")
