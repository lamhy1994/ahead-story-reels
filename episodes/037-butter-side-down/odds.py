# Butter Side Down (episode 37): the numbers we work out ourselves. Exact where possible, checked by simulation.
# 1) Leverage is the height of your table: with leverage L, your margin is 1/L of the position, so a move of about 1/L against you takes it all
#    (the bankruptcy price is entry x (1 - 1/L) for a long). Real positions are closed a little sooner (maintenance margin) and fees take a little more,
#    so the video says "about".
# 2) The race between the floor and the turn: a price that is as likely to go up as down (a random walk with no drift). Your floor is f below the entry,
#    the rise you are waiting for is t above it. Which comes first? For a driftless random walk this is the gambler's-ruin answer:
#    P(the rise first) = f / (f + t) (price steps added), or ln(1/(1-f)) / (ln(1+t) + ln(1/(1-f))) (price steps multiplied). No volatility assumption
#    is needed: how fast the price moves changes when it happens, not which comes first. Fees, funding and maintenance margin are left out (they only
#    move the floor closer).
import math, random

def floor_drop(lev):            # the drop that takes the whole margin
    return 1.0 / lev

def p_rise_first_add(f, t):     # arithmetic (additive) driftless walk, exact
    return f / (f + t)

def p_rise_first_mult(f, t):    # multiplicative driftless walk in log price, exact
    a, b = math.log(1 + t), math.log(1 / (1 - f))
    return b / (a + b)

def sim(f, t, step=0.0005, n=40000, seed=11, mult=False):
    """Fair coin steps of +-step (added to the price, or as log-price steps) until the price is t above or f below the start."""
    r = random.Random(seed); up = 0
    hi = math.log(1 + t) if mult else t
    lo = math.log(1 - f) if mult else -f
    for _ in range(n):
        x = 0.0
        while lo < x < hi:
            x += step if r.random() < 0.5 else -step
        up += x >= hi
    return up / n

if __name__ == "__main__":
    for lev in (2, 5, 10, 20, 50, 100):
        print(f"leverage {lev:>3}x: the floor is a drop of about {floor_drop(lev):.1%}")
    print()
    t = 0.10
    for lev in (10, 20, 50, 100):
        f = floor_drop(lev)
        pa, pm = p_rise_first_add(f, t), p_rise_first_mult(f, t)
        s = sim(f, t, step=min(0.0005, f / 10), n=20000 if lev >= 50 else 6000, seed=lev)
        print(f"waiting for +{t:.0%} at {lev}x (floor -{f:.0%}): floor first {1 - pa:.1%} exact (added steps), {1 - pm:.1%} exact (multiplied steps), "
              f"{1 - s:.1%} simulated | the rise first: 1 in {1 / pa:.1f}")
    print()
    print("100x, waiting for +10%: the floor first about ten times in eleven =", f"{10 / 11:.1%}")
    print("10x, waiting for +10%: a coin flip =", f"{1 - p_rise_first_add(0.10, 0.10):.0%}")
    print("100x, waiting for +1% (same distance as the floor): a coin flip =", f"{1 - p_rise_first_add(0.01, 0.01):.0%}")
