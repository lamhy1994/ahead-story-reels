# The numbers on screen in "The Crossed-Out Price" (episode 31): all plain arithmetic, checked here.
# 1. The tag: WAS $200, NOW $80 -> 60% off.  2. The chart: an old high of 100, down 60% to 40, down 90% to 10.
# 3. From down 60% to down 90%, the price loses three quarters of what was left.  4. The wheel study: 45 against 25 is "almost twice".
# 5. "Every price that fell 90% was down 60% first": a price that moves from 100 to 10 has to pass 40 on the way (checked on random paths).
import random

off = lambda was, now: 1 - now / was
print(f"tag: $200 -> $80 is {off(200, 80):.0%} off")
high = 100; p60 = high * (1 - 0.60); p90 = high * (1 - 0.90)
print(f"chart: high {high}, down 60% = {p60:g}, down 90% = {p90:g}")
print(f"from down 60% ({p60:g}) to down 90% ({p90:g}) it loses {off(p60, p90):.0%} of what was left")
for a in (0.5, 0.6, 0.7, 0.8):          # the same sum for other "it's already down X%" levels
    print(f"  already down {a:.0%}: reaching -90% still takes another {1 - 0.1 / (1 - a):.0%}")
print(f"wheel study: median guesses 45 / 25 = {45 / 25:.2f} (almost twice)")

# random daily paths that start at a high of 100 and at some point close 90% below it: did every one of them close at or below 40 first?
def check(n=20000, seed=31):
    r = random.Random(seed); hit = ok = 0
    for _ in range(n):
        p, below60 = 100.0, False
        for _ in range(3000):
            p *= 1 + r.gauss(-0.002, 0.05)          # a daily move of about 5%, drifting down so that many paths get there
            if p <= 40: below60 = True
            if p <= 10: hit += 1; ok += below60; break
    return hit, ok
h, k = check()
print(f"simulation: {h} paths fell 90% from the high; {k} of them had been 60% below it first ({k / h:.0%})")
