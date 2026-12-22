# It'll Even Out (episode 87): how long does a fair coin game stay one-sided? Exact sums (the arcsine law for the last tie) + a simulation.
# A fair coin: +1 or -1 with chance 1/2 each, every flip independent. The score is the running total. "Level" (even) means the total is 0.
#   u(m) = P(score is 0 after m flips) = C(m, m/2) / 2^m for even m (0 for odd m).
#   P(the last time the score is 0, within N flips, is at flip 2k) = u(2k) * P(no 0 in the N-2k flips after) and
#   P(no 0 in r flips after a 0) = u(2*floor(r/2))   (Grinstead & Snell, Introduction to Probability, 12.3, alpha_{2k,2m} = u_{2k} u_{2m-2k}; Feller vol. 1 ch. III)
from math import comb
import random

def u(m): return comb(m, m // 2) / 2 ** m if m % 2 == 0 else 0.0
def last_tie_by(N, K):                     # P(the score is never level again after flip K, within N flips): the last tie is at or before K
    return sum(u(2 * k) * u(2 * ((N - 2 * k) // 2)) for k in range(0, K // 2 + 1))
def behind_from(N, K):                     # P(you are behind at every flip from K+1 to N): the last tie at or before K, and the score below 0 after it (half of the cases, by symmetry)
    return last_tie_by(N, K) / 2
def behind_at_least(N2, k2):               # P(the score is below 0 for at least N2-k2 of N2 flips): the discrete arcsine law for time on one side (N2 even; a step counts as 'ahead' when the path lies above 0 on it)
    return sum(u(2 * j) * u(N2 - 2 * j) for j in range(0, k2 // 2 + 1))

# simulation (cross-check)
def sim(N, test, runs=200000, seed=87):
    r = random.Random(seed); hit = 0
    for _ in range(runs):
        s = 0; path = []
        for _ in range(N): s += 1 if r.random() < 0.5 else -1; path.append(s)
        hit += test(path)
    return hit / runs
def never_level_after(K): return lambda p: all(x != 0 for x in p[K:])          # no tie on flips K+1..N
def behind_after(K): return lambda p: all(x < 0 for x in p[K:])                # behind on every flip K+1..N

if __name__ == "__main__":
    print("THE COFFEE TOSS: one flip a day for a year")
    a = last_tie_by(365, 181); print(f"  365 days, never level again after 30 June (day 181): exact {a:.2%}  (sim {sim(365, never_level_after(181)):.2%})")
    b = last_tie_by(364, 182); print(f"  52 weeks, never level again in the last 26 weeks:      exact {b:.2%}")
    c = last_tie_by(365, 9);   print(f"  365 days, never level again after day 9:               exact {c:.2%}  (Feller's 'one game in ten': the last tie in the first 9 days)")
    print("YOUR ACCOUNT: a hundred trades with no edge (each one a fair coin: win or lose the same amount)")
    d = behind_from(100, 50);  print(f"  behind at every trade from 51 to 100 (the whole second half): exact {d:.2%}  (sim {sim(100, behind_after(50)):.2%})")
    e = behind_at_least(100, 10); print(f"  behind for 90 or more of the 100 trades: exact {e:.2%}")
    f = last_tie_by(100, 50);  print(f"  never back to even after trade 50, ahead or behind: exact {f:.2%}")
    # fees make it worse: the same coin, but every trade also pays a fee of a fifth of the move (0.1% in and 0.1% out on a 1% move)
    def sim_fee(N, K, fee, runs=200000, seed=88):
        r = random.Random(seed); hit = 0
        for _ in range(runs):
            s = 0.0; ok = True
            for i in range(N):
                s += (1 if r.random() < 0.5 else -1) - fee
                if i >= K and s >= 0: ok = False
            hit += ok
        return hit / runs
    print(f"  with a fee of a fifth of the move on every trade: behind the whole second half {sim_fee(100, 50, 0.2):.1%} (simulation)")
