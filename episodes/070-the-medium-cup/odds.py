# The Medium Cup (episode 70): the numbers said or shown that we worked out ourselves.
#  1. Leverage: the drop that takes the margin is 1 / leverage (25x: 4%), before fees and the maintenance margin (which close it a little sooner).
#  2. How often a price with no trend that moves about 3% a day touches -4% within a week (and within a day): exact for a continuously
#     watched random walk (reflection principle), checked by simulation with 5-minute steps.
#  3. "Four percent of your drink is a sip": 4% of a medium soft drink, against Lawless et al. 2003 (Dysphagia): "a reasonable guide for cup
#     sipping is about 25 ml per sip for males and 20 ml for females".
import math, random

def Phi(z): return 0.5 * (1 + math.erf(z / math.sqrt(2)))

# 1. leverage -> the drop (in %) that takes everything you put in (isolated margin, before fees)
print("leverage -> drop that takes the margin:", "  ".join(f"{L}x: {100 / L:g}%" for L in (2, 5, 10, 20, 25, 50, 100)))
print("25 x 4% =", 25 * 4, "% of the margin")

# 2. touch probability for a driftless log-price with daily volatility s, barrier at -d, within T days (continuous monitoring)
def touch(d, s, T):
    a = math.log(1 - d)                       # e.g. ln(0.96) for a 4% drop
    return 2 * Phi(a / (s * math.sqrt(T)))
def sim(d, s, T, N=40000, steps_per_day=288, seed=70):  # 5-minute steps
    r = random.Random(seed); a = math.log(1 - d); dt = 1 / steps_per_day; sd = s * math.sqrt(dt); n = int(T * steps_per_day); hit = 0
    for _ in range(N):
        x = 0.0
        for _ in range(n):
            x += r.gauss(0.0, sd)
            if x <= a: hit += 1; break
    return hit / N
for s in (0.02, 0.03, 0.04):
    row = [f"{L}x (-{100 / L:g}%): day {touch(1 / L, s, 1):.0%}, week {touch(1 / L, s, 7):.0%}" for L in (5, 10, 25, 50)]
    print(f"moves {s:.0%} a day ->", " | ".join(row))
p_week = touch(0.04, 0.03, 7); p_day = touch(0.04, 0.03, 1)
print(f"\nON SCREEN: 25x, a coin that moves 3% a day: -4% touched within a week {p_week:.1%} (about six times in ten), within a day {p_day:.1%}")
print(f"simulation (5-minute steps; 20,000 weeks, 40,000 days): within a week {sim(0.04, 0.03, 7, N=20000):.1%}, within a day {sim(0.04, 0.03, 1):.1%}")
print(f"with fees and the maintenance margin the position closes a little sooner, e.g. at -3.5%: week {touch(0.035, 0.03, 7):.1%}")
print(f"the small on the same slider, 5x (-20%): week {touch(0.2, 0.03, 7):.1%}")

# 3. a sip
for oz in (16, 21, 32):
    ml = oz * 29.5735
    print(f"a {oz}-oz drink is {ml:.0f} ml; 4% of it is {0.04 * ml:.0f} ml (a cup sip: about 20-25 ml, Lawless et al. 2003)")
