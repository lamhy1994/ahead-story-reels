# Episode 107, Not Fifty-Fifty: the numbers on screen, worked out exactly and checked by simulation.
# 1) The coin game: your one chip against nine, a fair coin, one chip a flip, until one side has all ten.
#    Gambler's ruin, fair game: P(you end with all N) = n / N (Lehman, Leighton & Meyer, MIT, Theorem 20.1.1; Sigman, Columbia, P_i = i/N).
# 2) The account: $100 of margin chasing $1,000 on a price with no trend (an arithmetic random walk), a fixed position of leverage x $100,
#    held until the account reaches $1,000 or zero (liquidation). With no fees the account is a fair game too, so P = 100 / 1000 at every
#    leverage; leverage changes only how long it takes. An example fee of 0.05% each way on the position pushes the chance under 1 in 10.
import random
import numpy as np

def ruin_exact(n, N):            # fair coin, one unit a flip: chance of reaching N before 0 from n
    return n / N

def ruin_sim(n, N, runs=200_000, seed=107):
    r = random.Random(seed); wins = 0
    for _ in range(runs):
        x = n
        while 0 < x < N: x += 1 if r.random() < 0.5 else -1
        wins += x == N
    return wins / runs

print("COIN GAME (fair coin, one chip a flip)")
for n in (1, 2):
    print(f"  {n} chip(s) against {10-n}: all ten {ruin_exact(n, 10):.3f} exact, {ruin_sim(n, 10):.4f} simulated")
print("  the first flip: lose it and the game is over (1/2); win it and it is 2 v 8 (then 2/10): 1/2 x 2/10 = 1/10")

def account(lev, fee=0.0, runs=4000, step=0.001, seed=7, max_steps=5_000_000):
    """Price with no trend: each step the price moves +step or -step (of the entry price) with equal chance.
    Account = 100 + lev*100*(price move); stops at <= 0 (liquidation) or when the account, after the exit fee, reaches 1,000.
    fee = share of the position paid on the way in and on the way out (0.0005 = 0.05%)."""
    rng = np.random.default_rng(seed); notional = lev * 100.0
    start = 100.0 - fee * notional                     # entry fee comes off the margin
    up_steps = int(round((1000.0 + fee * notional * 1.0 - start) / (notional * step)))   # target in steps (exit fee about fee x notional)
    dn_steps = int(round(start / (notional * step)))
    wins = 0; total = 0
    for _ in range(runs):
        pos = 0; t = 0
        while -dn_steps < pos < up_steps and t < max_steps:
            k = 4096
            moves = rng.integers(0, 2, size=k) * 2 - 1
            path = pos + np.cumsum(moves)
            hit = np.nonzero((path <= -dn_steps) | (path >= up_steps))[0]
            if hit.size: pos = path[hit[0]]; t += hit[0] + 1; break
            pos = path[-1]; t += k
        wins += pos >= up_steps; total += t
    return wins / runs, total / runs, dn_steps / (dn_steps + up_steps)

print("ACCOUNT: $100 chasing $1,000, price with no trend (steps of 0.1% of the entry price)")
for lev, st, sd in ((10, 0.01, 11), (20, 0.005, 22), (100, 0.001, 33)):     # coarser steps for low leverage keep the runs short; the walls are whole steps
    p, t, ex = account(lev, step=st, seed=sd, runs=20000)
    print(f"  {lev:>3}x, no fees: reaches $1,000 first {p:.3f} (exact {ex:.3f}); the price must rise {900/lev:.0f}% before it falls {100/lev:.0f}%")
print("  1x, no fees: the price must rise 900% before it falls 100%: exact 100/1000 = 0.100 (same formula, too slow to simulate)")
for lev in (100,):
    p, t, ex = account(lev, fee=0.0005, step=0.0001, seed=44, runs=6000)    # $1 steps, so the $5 fees show
    print(f"  {lev:>3}x, fee 0.05% each way on the position ($5 in, about $5 out): {p:.3f} (exact for these walls {ex:.3f}: under 1 in 10)")

# how fast: expected number of steps to the end is (steps to zero) x (steps to target); in units of the price's own wiggle,
# 10x leverage needs moves 10 times as big as 100x, so about 100 times as many wiggles: same odds, slower ending.
for lev in (10, 100):
    dn, up = 100 / lev, 900 / lev                      # percent moves of the price to zero and to $1,000
    print(f"  {lev:>3}x: walls at -{dn:.0f}% and +{up:.0f}%; in 0.1% wiggles the average game lasts {dn/0.1 * up/0.1:,.0f} wiggles")

# any strategy in a fair game: bold play (bet everything that is needed, never more) also gives exactly 1/10
def bold(n=100, N=1000, runs=200_000, seed=3):
    r = random.Random(seed); w = 0
    for _ in range(runs):
        x = n
        while 0 < x < N:
            b = min(x, N - x); x += b if r.random() < 0.5 else -b
        w += x >= N
    return w / runs
print(f"ANY STRATEGY, fair game: bold play from $100 to $1,000 reaches it {bold():.4f} of the time (exact 0.1: the average result of fair bets stays $100)")
