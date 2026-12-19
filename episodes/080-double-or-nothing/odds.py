# Double or Nothing (episode 80): the numbers behind the script. Exact where possible, checked by simulation.
# 1) Double or nothing on a fair coin: say yes n times and you keep the money only if you win all n flips (1/2^n); the average stays the stake.
# 2) Haghani & Dewey (2016): $25, a coin that lands heads 60% of the time, up to about 300 flips in 30 minutes, payout capped at $250,
#    "bust" = under $2 (their footnote 7). What a constant bet size does: all in every flip, or a steady fraction of what you have.
#    The authors report (by simulation) that steady bets of 10%, 15% or 20% reach the $250 cap about 95% of the time, 5% or 40% about 70%.
# 3) The same all-in rule on trades that win 6 times in 10: you are still there after n trades only if every one won (0.6^n).
import random
from fractions import Fraction

print("1) double or nothing, fair coin")
for n in range(1, 7):
    keep = Fraction(1, 2 ** n)
    print(f"   say yes {n} times: keep the money {keep} = {float(keep):.2%}; if you keep it, it is {2 ** n}x the stake; average = {float(keep * 2 ** n):.0f}x (fair)")
def sim_don(n, N=400000, seed=80):
    r = random.Random(seed); kept = 0; tot = 0.0
    for _ in range(N):
        m = 1.0
        for _ in range(n):
            m = 2 * m if r.random() < 0.5 else 0.0
            if m == 0: break
        kept += m > 0; tot += m
    return kept / N, tot / N
k4, a4 = sim_don(4); print(f"   simulation, 4 yeses: kept {k4:.2%}, average {a4:.3f}x the stake")

print("\n2) the biased coin: $25, heads 60%, 300 flips at most, stop at $250 (the cap), bust = under $2")
def play(f, r, flips=300, start=25.0, cap=250.0, p=0.6):
    m = start
    for _ in range(flips):
        if m >= cap or m < 2.0: break
        b = min(m * f, m)                     # bet a fraction f of what you have (f = 1: all in)
        b = min(b, cap - m) if m + b > cap else b   # nobody needs to bet past the cap (it does not change the bust odds)
        m = m + b if r.random() < p else m - b
    return min(m, cap)
def run(f, N=40000, seed=1701):
    r = random.Random(seed); out = [play(f, r) for _ in range(N)]
    return sum(x >= 250 for x in out) / N, sum(x < 2 for x in out) / N, sum(out) / N
for f in (1.0, 0.6, 0.4, 0.2, 0.15, 0.10, 0.05):
    cap, bust, avg = run(f)
    print(f"   bet {f:>4.0%} of what you have each flip: reach $250 {cap:6.1%} | bust {bust:6.1%} | average payout ${avg:6.1f}")
print("   all in, flip after flip: still in after k flips = 0.6^k:", ", ".join(f"k={k}: {0.6 ** k:.1%}" for k in (1, 2, 3, 4, 5, 10)))
print("   what the players did (Haghani & Dewey): 28% bust, 21% reached $250, average payout $91, 18 of 61 bet everything on one flip")

print("\n3) trades that win 6 times in 10, all in on each one: still trading after n trades = 0.6^n")
for n in (1, 2, 3, 4, 5, 10):
    print(f"   {n:>2} trades: {0.6 ** n:.1%}")
# what a quarter of 61 is, for the picture: 28% of 61 players
print("\n   28% of 61 players =", round(0.28 * 61, 1), "-> 17 figures on screen")
