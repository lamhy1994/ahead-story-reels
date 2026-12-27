# Batted Once (episode 103): the numbers said or shown that we worked out ourselves. Exact where possible, then checked by simulation.
# A trader "with no edge" here is a fair coin: every trade a win with probability 1/2, independent of the others. An illustration of
# how chance works, not a model of any real trader or list.
import random
from math import comb

def tail(n, k, p=0.5):            # P(at least k wins in n trades)
    return sum(comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(k, n + 1))

print("five for five:", f"{tail(5, 5):.4%}", "= 1 in", round(1 / tail(5, 5)))                       # 1 in 32
for k in (550, 551):
    print(f"a thousand flips, at least {k} wins ({k / 10:.1f}%):", f"{tail(1000, k):.4%}", "= about 1 in", round(1 / tail(1000, k)))
for n in (5, 10, 20, 50, 100, 1000):
    k = -(-8 * n // 10)                                                                                   # 80% or better
    print(f"{n:>5} trades: a coin shows 80%+ {tail(n, k):.3%} of the time;  middle 95% of win rates: ", end="")
    lo = next(j for j in range(n + 1) if 1 - tail(n, j + 1) >= 0.025); hi = next(j for j in range(n, -1, -1) if tail(n, j) >= 0.025)
    print(f"{100 * lo / n:.0f}% to {100 * hi / n:.0f}%")

# The cricket arithmetic (figures from ESPNcricinfo, see sources.md): 6,996 runs, 80 innings, 10 not out -> 70 dismissals.
print("Bradman:", round(6996 / 70, 2), "| with four more runs and out:", round(7000 / 70, 2), "| Ganteaume 112 / 1 =", 112 / 1, "| Patterson 144 / 1 =", 144 / 1)

# A list of 1,000 traders, none with an edge, whose records run from 3 to 1,000 trades (spread evenly on a log scale), sorted by win rate.
def one_list(r, N=1000, lo=3, hi=1000):
    rows = []
    for _ in range(N):
        n = int(round(lo * (hi / lo) ** r.random()))
        w = sum(r.random() < 0.5 for _ in range(n))
        rows.append((w / n, n))
    rows.sort(key=lambda x: (-x[0], x[1]))
    return rows
r = random.Random(103); L = 400
top1, top10_short, top10_med, best_long, bottom10_short, long_over55 = [], [], [], [], [], []
for _ in range(L):
    rows = one_list(r)
    top1.append(rows[0][1]); t10 = sorted(n for _, n in rows[:10]); top10_med.append(t10[4] / 2 + t10[5] / 2)
    top10_short.append(sum(n < 10 for _, n in rows[:10])); bottom10_short.append(sum(n < 10 for _, n in rows[-10:]))
    best_long.append(max(w for w, n in rows if n >= 500)); long_over55.append(sum(w > 0.55 for w, n in rows if n >= 500))
med = lambda v: sorted(v)[len(v) // 2]
print(f"lists of 1,000 no-edge traders ({L} lists): the top record's length, median {med(top1)} trades; "
      f"of the top 10, {sum(top10_short) / L:.1f} have under 10 trades (median length {med(top10_med):.0f}); of the bottom 10, {sum(bottom10_short) / L:.1f}")
print(f"  traders with 500+ trades: the best win rate, median {100 * med(best_long):.1f}%; above 55% on {sum(x > 0 for x in long_over55) / L:.0%} of the lists")
share = sum(1 for _ in range(1)) and None
# share of the list with under 10 trades, for comparison
r2 = random.Random(7); rows = one_list(r2); print(f"  share of a list with under 10 trades: {sum(n < 10 for _, n in rows) / len(rows):.0%}")
