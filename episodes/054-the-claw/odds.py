# The Claw (episode 54): our own sums for the trading half. Python 3, no packages.
# Model (an example, not any real market): the price is a fair coin-flip walk, one tick up or down each step; the trade's
# target and its stop sit the same distance from the entry (N ticks each way, e.g. +2% and -2% in 0.1% ticks); no fees.
# Question: of the trades that end at the stop, how many first got at least halfway to the target? (a "near miss")
from fractions import Fraction as F
import random

def exact(N, k):
    """Gambler's ruin. Start at 0, stop at -N, target at +N. Reach +k before -N: N/(N+k). From +k, hit -N before +N: (N-k)/(2N).
    Returns (P(loss), P(touch +k and then lose), share of losing trades that touched +k first)."""
    p_loss = F(1, 2)
    p_near = F(N, N + k) * F(N - k, 2 * N)
    return p_loss, p_near, p_near / p_loss

N = 20
for k, name in [(N // 2, "halfway"), (3 * N // 4, "three quarters"), (4 * N // 5, "80% of the way"), (9 * N // 10, "90% of the way")]:
    pl, pn, sh = exact(N, k)
    print(f"{name:>15}: P(lose after touching it) = {pn} = {float(pn):.4f}; share of losing trades = {sh} = {float(sh):.4f} (1 in {float(1 / sh):.1f})")

# halfway, for any N: (N - N/2) / (N + N/2) = 1/3 exactly; the continuous limit (Brownian motion) gives the same (1-a)/(1+a) at a = 1/2
pl, pn, sh = exact(N, N // 2)
reach = F(N, N + N // 2)
print(f"P(a trade ever gets halfway to the target) = {reach} = {float(reach):.4f}; of those, the share that still ends at the stop = {pn / reach} = {float(pn / reach):.4f}")

# simulation check
random.seed(54)
trials, losses, near = 200_000, 0, 0
for _ in range(trials):
    x, top = 0, 0
    while -N < x < N:
        x += 1 if random.random() < 0.5 else -1
        if x > top: top = x
    if x == -N:
        losses += 1
        if top >= N // 2: near += 1
print(f"simulated {trials:,} trades (N = {N}): losing {losses / trials:.4f}; losing trades that got halfway first {near / losses:.4f} (exact 1/3 = {1/3:.4f})")
