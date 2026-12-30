# The Sneaker Wave (episode 111): the longest losing streak you have seen depends on how many trades you have watched.
# An example strategy that wins p of its trades, every trade independent (an illustration: real trades are not independent and no strategy has a
# fixed win rate). Exact sums by dynamic programming over the length of the current losing run, cross-checked by simulation.
import random

def p_longest_at_most(p_win, n, k):
    """P(no run of more than k losses in a row within n trades)."""
    q = 1 - p_win; st = [1.0] + [0.0] * k          # st[j] = P(the current losing run is j and no run has passed k yet)
    for _ in range(n):
        ns = [0.0] * (k + 1)
        for j, pr in enumerate(st):
            ns[0] += pr * p_win
            if j + 1 <= k: ns[j + 1] += pr * q
        st = ns
    return sum(st)
def p_run_at_least(p_win, n, k): return 1 - p_longest_at_most(p_win, n, k - 1)
def longest(seq):
    best = run = 0
    for w in seq:
        run = 0 if w else run + 1; best = max(best, run)
    return best
def sim(p_win, n, test, runs=200000, seed=111):
    r = random.Random(seed); return sum(test([r.random() < p_win for _ in range(n)]) for _ in range(runs)) / runs

if __name__ == "__main__":
    p = 0.6
    print("A strategy that wins 6 trades in 10 (independent trades)")
    a = p_longest_at_most(p, 20, 3); print(f"  worst streak of the first 20 trades is 3 or fewer: exact {a:.1%}  (sim {sim(p, 20, lambda s: longest(s) <= 3):.1%})")
    for n in (20, 50, 100, 200):
        print(f"  5 losses in a row within {n:>3} trades: exact {p_run_at_least(p, n, 5):.1%}  (sim {sim(p, n, lambda s: longest(s) >= 5, runs=100000):.1%})"
              f"   | 6 in a row {p_run_at_least(p, n, 6):.1%} | 4 in a row {p_run_at_least(p, n, 4):.1%}")
    med = lambda n: next(k for k in range(60) if p_longest_at_most(p, n, k) >= 0.5)
    print(f"  the usual worst streak (median): 20 trades {med(20)}, 200 trades {med(200)}")
    # runnable on aheadlearn.app/ig (losing streak: win rate 5-95%, 10-200 trades, streak 2-15): 60%, 200 trades, 5 -> the same 71.4%
    # the strip on screen (our example, drawn from this model): 200 trades, the worst of the first 20 is 3, a run of 5 comes later, nothing longer
    for seed in range(1, 100000):
        r = random.Random(seed); s = [r.random() < p for _ in range(200)]
        if longest(s[:20]) == 3 and longest(s) == 5:
            first5 = next(i for i in range(196) if not any(s[i:i + 5]) and (i == 0 or s[i - 1]))
            if 90 <= first5 <= 150:
                print(f"  strip: seed {seed}, first run of 5 starts at trade {first5 + 1}, wins {sum(s)} of 200")
                print("  " + "".join("w" if w else "L" for w in s)); break
