# Two Beeps in Three (episode 101): how often is a signal right when it fires, if the thing it hunts is rare?  Bayes' rule, exact, plus a
# simulation as a cross-check. An example of how chance works, not a claim about any real detector or trading signal.
#
# Assumptions (the example said in the video):
#   - one dip in twenty is the real bottom (base rate 5%); the other nineteen are ordinary dips
#   - the signal catches nine real bottoms in ten (it fires on 90% of them)
#   - it stays quiet on nine ordinary dips in ten (it fires on 10% of them)
#   so it is "right nine times in ten" on every dip it looks at
from fractions import Fraction as F
import random

def ppv(base, hit, false_alarm):
    """P(real | the signal fires) by Bayes' rule."""
    real = base * hit; junk = (1 - base) * false_alarm
    return real / (real + junk)

def sim(base, hit, false_alarm, n=2_000_000, seed=101):
    r = random.Random(seed); fires = right = 0
    for _ in range(n):
        real = r.random() < base
        if r.random() < (hit if real else false_alarm):
            fires += 1; right += real
    return right / fires, fires / n

base, hit, fa = F(1, 20), F(9, 10), F(1, 10)
acc = base * hit + (1 - base) * (1 - fa)
p = ppv(base, hit, fa)
print(f"right on every dip it looks at: {float(acc):.1%} (exact {acc})")
print(f"one dip in twenty is the bottom: when it fires, right {float(p):.1%}, wrong {float(1 - p):.1%} (exact right {p})")
s, f = sim(float(base), float(hit), float(fa))
print(f"  simulation: right {s:.1%} of the {f:.1%} of dips where it fires")

# per twenty dips: how many beeps, how many real (the panel in the video shows 20 dips, 1 real, 3 beeps)
print(f"per 20 dips: {float(20 * (base * hit + (1 - base) * fa)):.2f} beeps, {float(20 * base * hit):.2f} of them real")

# the rarer the bottom, the more the beeps lie (same signal)
for b in (F(1, 5), F(1, 10), F(1, 20), F(1, 50), F(1, 100)):
    q = ppv(b, hit, fa)
    print(f"bottom 1 dip in {int(1 / b):>3}: right {float(q):5.1%} of the time it fires, wrong {float(1 - q):5.1%}")

# the beach (the same arithmetic; the video says only that the sand holds far more tabs than rings and gives no beach figure):
# with nineteen pull tabs for every gold ring and a detector that tells them apart nine times in ten, two beeps in three are tabs
print(f"beach, 1 ring per 19 tabs, detector right 9 in 10: {float(1 - ppv(F(1, 20), hit, fa)):.0%} of beeps are junk")
