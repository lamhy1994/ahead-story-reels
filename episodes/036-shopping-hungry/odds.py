# Episode 36 (Shopping Hungry): the numbers on screen that we worked out ourselves (SKILL.md §0).
# 1. "+70%": Xu, Schwarz and Wyer 2015 (PNAS 112(9): 2688-2692), study 4: after four hours without food, participants who did the
#    binder-clip task before eating took 3.93 clips on average, those who had just eaten 2.31 (F(1,59) = 6.24, P < 0.02). The paper
#    gives the two means and no percentage; the percentage is our arithmetic.
# 2. "Down $100, risk $200 to win it back, miss: down $300": an example of one trade that risks what it can win (1:1).
# 3. "Same odds": for independent trades, the chance that the next trade wins is the same after a loss as after a win (simulated
#    for a strategy that wins 55% of the time; any win rate gives the same picture). Real trades are not independent and no strategy
#    has a fixed win rate: this is an illustration, not a claim about any market.
import random

hungry, ate = 3.93, 2.31
print(f"1. hungry {hungry} clips vs just ate {ate}: {100 * (hungry / ate - 1):.1f}% more (said: seventy percent; on screen 3.9 and 2.3)")

down = 100; risk = 2 * down
print(f"2. down ${down}, then risk ${risk}: a win ends at {-down + risk:+d}, a miss at {-down - risk:+d}, {(down + risk) // down}x the first loss")

random.seed(36); p = 0.55; n = 2_000_000; prev = None; after = {True: [0, 0], False: [0, 0]}
for _ in range(n):
    w = random.random() < p
    if prev is not None: after[prev][0] += w; after[prev][1] += 1
    prev = w
print(f"3. a strategy that wins {p:.0%} of independent trades: win rate after a win {after[True][0] / after[True][1]:.4f}, after a loss {after[False][0] / after[False][1]:.4f} (same odds)")
