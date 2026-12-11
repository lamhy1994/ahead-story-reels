# Nobody Called (episode 63): how often a chart drawn by a coin makes a new one-month high.
# Model: every day a coin picks up or down, and the size of the move is random (any continuous size: the answer does not depend on it).
# "A new one-month high" on day t: the close is higher than every close of the 30 days before it.
# Exact: for a random walk with symmetric, continuous steps, P(S_t > S_{t-k} for k = 1..n) = P(all n partial sums of the reversed steps > 0)
#        = C(2n, n) / 4^n (Sparre Andersen 1954; Feller, Vol. II, XII.7). n = 30: 10.26% of days, about 3.1 days in every 30.
# Checked by simulation below (Gaussian sizes and coin-times-uniform sizes give the same rate).
from math import comb
import random

def exact(n): return comb(2 * n, n) / 4 ** n

def simulate(days=1_000_000, n=30, seed=63, size=lambda r: r.random()):
    r = random.Random(seed); px = [0.0]; hits = 0; counted = 0
    for d in range(days):
        px.append(px[-1] + (1 if r.random() < 0.5 else -1) * size(r))
        if len(px) > n + 1:
            counted += 1
            if px[-1] > max(px[-n - 1:-1]): hits += 1
            if len(px) > 4 * n: px = px[-n - 1:]
    return hits / counted

if __name__ == "__main__":
    p = exact(30)
    print(f"exact: a new 30-day high on {p:.4f} of days = 1 day in {1/p:.1f}; {30*p:.2f} days in every 30 (about three days a month)")
    s1 = simulate(); s2 = simulate(seed=64, size=lambda r: abs(r.gauss(0, 1)))
    print(f"simulated, 1,000,000 days: coin x uniform size {s1:.4f} ({30*s1:.2f} a month); coin x |gauss| size {s2:.4f} ({30*s2:.2f} a month)")
    for n in (20, 30, 60): print(f"  new {n}-day high: {exact(n):.4f} of days ({30*exact(n):.2f} in 30 days)")
    # the chart on the board (made up, drawn by this coin): 90 days, seed 6363; which days are new 30-day highs

def coin_chart(seed, days=60, n=30):
    """The coin's chart on the board (made up): 60 days, each day a coin picks up or down, the size is random (0.4-1.6).
    Returns the closes (day 0 = 100) and the days 31..60 that are new 30-day highs."""
    r = random.Random(seed); px = [100.0]
    for d in range(days): px.append(px[-1] + (1 if r.random() < 0.5 else -1) * (0.4 + 1.2 * r.random()))
    highs = [d for d in range(n + 1, days + 1) if px[d] > max(px[d - n:d])]
    return px, highs

def pick_chart():
    """A seed whose second month has exactly three new 30-day highs, spread out (near days 38, 45 and 54), so they land on the words."""
    for seed in range(1, 200000):
        px, h = coin_chart(seed)
        if len(h) == 3 and 37 <= h[0] <= 39 and 44 <= h[1] <= 46 and 53 <= h[2] <= 55: return seed, px, h

if __name__ == "__main__":
    seed, px, h = pick_chart()
    print(f"board chart: seed {seed}, new 30-day highs on days {h} of 31-60 (3 in 30 days, as the exact rate says: 3.08)")
    print("closes:", [round(x, 2) for x in px])
