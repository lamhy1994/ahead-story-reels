# Found Money (episode 55): the numbers on screen that we worked out ourselves. Exact where possible, checked by simulation.
#  1. "people spent over four times as much of a bonus as of a rebate": Epley's lab study as the NSF release (28 Feb 2008) and Yale SOM (2020) give it:
#     the same $25, $11.16 spent when it was called a bonus, $2.43 when it was called a rebate.
#  2. "Say you risk ten dollars a trade, and win six in ten. Ten trades leave you about twenty dollars."
#     Model: every trade wins or loses $10 (1:1), wins 6 times in 10, trades independent, no fees. An illustration, not a claim about any real strategy.
#  3. "The twenty from trading took ten trades": on average it takes 10 such trades to be $20 up for the first time (Wald's identity: 2 steps / 0.2 drift).
import random
from math import comb

bonus, rebate, given = 11.16, 2.43, 25.0
print(f"1. bonus ${bonus} vs rebate ${rebate} of ${given}: {bonus / rebate:.2f} times as much ({bonus / given:.0%} vs {rebate / given:.0%} of the money)")

p, stake, n = 0.6, 10, 10
ev = n * (p * stake - (1 - p) * stake)
dist = {k: comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(n + 1)}           # k wins out of 10
pl = lambda k: (2 * k - n) * stake                                                      # profit with k wins
print(f"2. after {n} trades: average ${ev:.2f}; exactly +$20 (6 wins): {dist[6]:.1%}; +$20 or more: {sum(v for k, v in dist.items() if pl(k) >= 20):.1%};"
      f" down: {sum(v for k, v in dist.items() if pl(k) < 0):.1%}; even: {dist[5]:.1%}")
r = random.Random(55); N = 200000; tot = 0.0; down = 0
for _ in range(N):
    s = sum(stake if r.random() < p else -stake for _ in range(n)); tot += s; down += s < 0
print(f"   simulated ({N:,} runs): average ${tot / N:.2f}, down {down / N:.1%}")

def first_up(target=20, N=200000, seed=7):
    """trades until the running total first reaches +target (it always does, since the drift is positive)"""
    rr = random.Random(seed); ts = []
    for _ in range(N):
        s = t = 0
        while s < target: s += stake if rr.random() < p else -stake; t += 1
        ts.append(t)
    ts.sort(); return sum(ts) / N, ts[N // 2], sum(x <= 10 for x in ts) / N
m, med, by10 = first_up()
print(f"3. trades until first $20 up: exact average {20 / (stake * (2 * p - 1)):.1f}; simulated average {m:.2f}, median {med}, within 10 trades {by10:.1%}")

# The proof picture on screen: ten trade tiles, six green (+$10) and four red (-$10); four green-red pairs cancel and two greens are left: +$20.
SEQ = "GGRGRGGRGR"
assert SEQ.count("G") == 6 and len(SEQ) == 10
run = 0; path = []
for c in SEQ: run += stake if c == "G" else -stake; path.append(run)
print("4. the board's ten trades:", SEQ, "running total", path, "-> +$%d" % path[-1])
