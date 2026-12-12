# Five More Minutes (episode 66): what "snoozing" a stop-loss does to a trade, for a coin with no trend.
# The trade: a target 5% above the entry, a stop 5% below. "Snooze": every time the price reaches the stop, you move the stop 5% further down,
# k times (k = 4: the stop ends 25% below). Moving the stop never changes the path, only where it ends, so the trade ends at the first of
# +5% or -(5 + 5k)%. For a price that is a fair game (no trend: on average it goes nowhere) and moves without gaps, the chance of reaching
# the target first is exactly b / (a + b) (gambler's ruin / optional stopping): a = 5, b = 5(k+1). k = 4: 25 / 30 = 5 in 6, and the average
# result is exactly zero (5/6 x 5% - 1/6 x 25% = 0), the same zero as never snoozing (1/2 x 5% - 1/2 x 5%).
# Checked by simulation: (1) a fair price in small steps of 0.25% (nearly exact boundaries; no step cap); (2) daily moves of 1% and 3% with gaps past the stop;
# (3) a price whose logarithm has no trend (then the target is a little closer in log terms: about 6 in 7).
import random, math
A = 5.0
def exact(k, a=A, step=5.0):
    b = step * (k + 1); return b / (a + b), b
def sim(k, sd, n=200000, seed=66, logp=False, a=A, step=5.0, cap=20000):
    r = random.Random(seed); lo = -step * (k + 1); win = 0; loss_sum = 0.0; tot = 0.0
    for _ in range(n):
        x = 0.0; lp = 0.0; d = 0
        while True:
            if logp: lp += r.gauss(0, sd / 100); x = (math.exp(lp) - 1) * 100
            else: x += r.gauss(0, sd)
            d += 1
            if x >= a: win += 1; tot += x; break
            if x <= lo: loss_sum += x; tot += x; break
            if d > cap: tot += x; break
    return win / n, -loss_sum / max(1, n - win), tot / n
print("snoozes  stop   P(target first)  exact   | sim 0.25% steps (no gaps) | sim 1%/day (gaps) | sim 3%/day (gaps): win, avg loss | log-price 3%/day")
for k in range(5):
    p, b = exact(k)
    s01 = sim(k, 0.25, n=4000, cap=10**7)
    s1 = sim(k, 1.0); s3 = sim(k, 3.0); sl = sim(k, 3.0, logp=True)
    print(f"  {k}      -{b:>4.0f}%   {p:6.1%} ({b:.0f}/{A + b:.0f})  | {s01[0]:6.1%} avg {s01[2]:+.2f}% | {s1[0]:6.1%} loss {s1[1]:.1f}% avg {s1[2]:+.2f}% | {s3[0]:6.1%} loss {s3[1]:.1f}% avg {s3[2]:+.2f}% | {sl[0]:6.1%} avg {sl[2]:+.2f}%")
p4, b4 = exact(4)
print(f"\nk = 4: wins {p4:.4f} = 5/6; average {p4 * A - (1 - p4) * b4:+.4f}% (exact); six trades on average: 5 x +5% and 1 x -25% = {5 * A - b4:+.0f}%")
print(f"log-price with no trend: P(+5% before -25%) = ln(0.75)/(ln(0.75) - ln(1.05)) = {math.log(0.75) / (math.log(0.75) - math.log(1.05)):.4f} (about 6 in 7)")
