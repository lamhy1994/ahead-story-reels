# The Green Zero (episode 77): the numbers behind the video. Exact where possible, each checked by simulation.
# Run: python3 odds.py
#
# 1. Roulette (single-zero wheel: 37 pockets, 18 red, 18 black, one zero; an even-money bet pays 1 to 1 and loses on the zero).
#    - Red and black together: on red or black the two bets cancel (0); on the zero both lose (-2). You never come out ahead.
#    - One even bet: win 18/37, lose 19/37, expected -1/37 = -2.70% of the stake (the house edge).
#    - Playing red every spin: the chance of being ahead after n spins (exact binomial), for the board's "one spin / a thousand".
# 2. A trade with no edge (the trading half). Assumptions, all stated in the footnote:
#    - the price has no trend: from your entry it reaches +T before -T half the time (checked below with a random walk);
#    - you close at the target or at the stop, both T away from your entry (T = 1% in the video);
#    - a fee of f = 0.1% of the trade's value to get in and again to get out (an example; the spread is left out, so the real cost is higher).
#    Win: +T - 2f (minus a hair: the exit fee is on 1.01 of the entry value); loss: -T - 2f. Expected: -2f per trade.
#    Per unit of the move you play for (T), that is -2f/T. A roulette wheel with z zeros and 36 coloured pockets loses z/(36+z) per unit
#    on an even bet. Same expected loss when z/(36+z) = 2f/T, so z = 36 * 2f / (T - 2f): with T = 1% and f = 0.1%, z = 9 (exactly, to
#    first order). The spread of results is almost the same too (shown below), so "a wheel with nine zeros" is a fair picture, not a pun.
#    The win rate you need to break even: p (T - 2f) = (1 - p)(T + 2f), p = (T + 2f) / (2T) = 60% for T = 1%, f = 0.1%.
from math import comb, log, sqrt, lgamma, exp
import random

# ---------- 1. roulette
P_RED = 18 / 37
print("ROULETTE, single zero")
print(f"  an even bet wins {P_RED:.4f} of spins; house edge 1/37 = {1/37:.4%}")
outs = {"red": 0, "black": 0, "zero": -2}
ev_both = (18 * 0 + 18 * 0 + 1 * (-2)) / 37
print(f"  red AND black, one unit each: results {sorted(set(outs.values()))}, never above 0; expected {ev_both:+.4f} units per spin (2 units bet: {ev_both/2:+.4%})")

def p_ahead(n, p=P_RED):
    """P(more wins than losses after n even-money bets)."""
    need = n // 2 + 1
    return sum(pmf(n, k, p) for k in range(need, n + 1))
def pmf(n, k, p):
    """binomial probability, computed in logs so that 10,000 spins do not overflow"""
    return exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1) + k * log(p) + (n - k) * log(1 - p))
for n in (1, 10, 100, 1000, 10000):
    print(f"  red every spin, ahead after {n:>5} spins: {p_ahead(n):.1%}")
# simulation check for 1,000 spins
r = random.Random(77); N = 20000; c = 0
for _ in range(N):
    w = sum(1 for _ in range(1000) if r.random() < P_RED)
    if w > 500: c += 1
print(f"  (simulated, {N:,} players x 1,000 spins: ahead {c / N:.1%})")

# ---------- 2. the trade with no edge
def zeros(T, f):
    return 36 * 2 * f / (T - 2 * f)
def breakeven(T, f):
    return (T + 2 * f) / (2 * T)
print("\nA TRADE WITH NO EDGE: target and stop both T from entry, fee f in and f out")
for T in (0.005, 0.01, 0.02, 0.05, 0.10):
    f = 0.001
    print(f"  T = {T:>5.1%}, f = 0.1%: expected {-2*f/T:+.1%} of the move per trade  ->  like a wheel with {zeros(T, f):5.2f} zeros; break-even win rate {breakeven(T, f):.1%}")
T, f = 0.01, 0.001
# exact, with the exit fee on the exit value and the barrier odds of a price that moves in percentage steps (log random walk, no drift)
up, dn = log(1 + T), -log(1 - T)                      # distances in log price
p_up = dn / (up + dn)                                 # gambler's-ruin odds of reaching +T before -T for a driftless walk in log price
win = T - f - f * (1 + T); loss = -T - f - f * (1 - T)
ev = p_up * win + (1 - p_up) * loss
print(f"  exact for T = 1%, f = 0.1%: +1% first {p_up:.4f} of the time; win {win:+.4%}, loss {loss:+.4%}; expected {ev:+.4%} per trade = {ev / T:+.2%} of the move")
z_exact = 36 * (-ev / T) / (1 + ev / T)
print(f"  -> wheel with {z_exact:.2f} zeros (first-order 9.00); break-even win rate {(-loss) / (win - loss):.2%}")
# the spread of results: a 9-zero wheel vs the trade (both per unit)
pw9 = 18 / 45
sd_wheel = sqrt(1 - (2 * pw9 - 1) ** 2)
sd_trade = sqrt(0.25 * ((win - loss) / T) ** 2 * 4 * p_up * (1 - p_up))
print(f"  per unit: 9-zero wheel expected {2*pw9-1:+.3f}, spread {sd_wheel:.3f}; the trade expected {ev/T:+.3f}, spread {sd_trade:.3f}")
# simulation: a price that moves 0.05% a step up or down in log terms at 50/50 (no trend), until it is 1% up or 1% down
r = random.Random(7); N = 40000; tot = 0.0; ups = 0; step = 0.0005
for _ in range(N):
    x = 0.0
    while up > x > -dn:
        x += step if r.random() < 0.5 else -step
    if x >= up: ups += 1; tot += win
    else: tot += loss
print(f"  (simulated, {N:,} trades on a driftless random walk: +1% first {ups / N:.1%}, average result {tot / N:+.4%} per trade)")
# 100 trades: how often a trader with no edge is ahead after fees, against the same trader with no fees
def ahead_after(n, w, l, p=0.5):
    return sum(pmf(n, k, p) for k in range(n + 1) if k * w + (n - k) * l > 1e-12)
print(f"  ahead after 100 such trades: {ahead_after(100, win, loss):.1%} with the fees; after 1,000: {ahead_after(1000, win, loss):.1%}")
print(f"  (without fees, ahead after 100: {ahead_after(100, T, -T):.1%}; the rest is exactly even or behind)")
