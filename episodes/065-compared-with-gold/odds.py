# Compared With Gold (episode 65): after you sell, how often does the price close above your sale price within the next n days?
# Model: daily closes, a coin with no trend: the daily moves are independent and symmetric (up and down equally likely, the same sizes).
# Exact: Sparre Andersen (1953/54): for any symmetric continuous i.i.d. steps, P(all of the first n partial sums < 0) = C(2n, n) / 4^n,
# so P(at least one of the next n closes is above the day you sold) = 1 - C(2n, n) / 4^n, whatever the size of the moves.
# Cross-check by simulation: normal moves (3% a day) and fat-tailed moves (Student t, 3 degrees of freedom), plus what a small trend does.
import math, random

def exact(n):
    return 1 - math.comb(2 * n, n) / 4 ** n

def sim(n, N=200000, seed=65, kind="normal", sd=0.03, drift=0.0):
    r = random.Random(seed); hit = 0
    for _ in range(N):
        s = 0.0
        for _ in range(n):
            if kind == "normal":
                x = r.gauss(0, sd)
            else:                                   # Student t with 3 degrees of freedom, scaled to the same spread
                z = r.gauss(0, 1); c = sum(r.gauss(0, 1) ** 2 for _ in range(3))
                x = z / math.sqrt(c / 3) * sd / math.sqrt(3)
            s += x + drift
            if s > 0: hit += 1; break
    return hit / N

if __name__ == "__main__":
    print("P(at least one close above the day you sold, within n days), no trend")
    for n in (1, 3, 7, 14, 30):
        print(f"  n={n:2d}: exact {exact(n):.4f} ({exact(n):.1%})")
    print("simulated, 7 days:")
    print(f"  normal, 3% a day:      {sim(7):.4f}")
    print(f"  normal, 1% a day:      {sim(7, sd=0.01, seed=66):.4f}   (the size of the moves does not matter)")
    print(f"  fat tails (t, 3 df):   {sim(7, kind='t', seed=67, N=120000):.4f}")
    print(f"  falling 0.3% a day:    {sim(7, drift=-0.003, seed=68):.4f}   (a trend down, 3% moves)")
    print(f"  rising 0.3% a day:     {sim(7, drift=+0.003, seed=69):.4f}   (a trend up, 3% moves)")
    print(f"simulated, 30 days, normal 3%: {sim(30, seed=70, N=100000):.4f} (exact {exact(30):.4f})")
    # the ten example weeks on screen (illustration only): ten seeded 7-day paths of 3% moves; how many close above the sale at least once
    r = random.Random(6505); paths = []
    while len(paths) < 10:
        s = [0.0]
        for _ in range(7): s.append(s[-1] + r.gauss(0, 0.03))
        paths.append(s)
    up = sum(any(v > 0 for v in p[1:]) for p in paths)
    print(f"the ten example weeks (seed 6505): {up} of 10 close above the sale at least once")
