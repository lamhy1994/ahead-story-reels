# Episode 114 (Rigged for You): the numbers on screen. Exact where possible, each checked by simulation.
import random
def miss_at_least_once(p_hit, n):          # chance of at least one miss in n independent tries
    return 1 - p_hit ** n
def run_within(p_win, k, n):               # exact (Markov chain): at least one run of k losses in a row within n trades
    q = 1 - p_win; st = [1.0] + [0.0] * (k - 1); hit = 0.0
    for _ in range(n):
        ns = [0.0] * k
        for j, pr in enumerate(st):
            ns[0] += pr * p_win
            if j + 1 == k: hit += pr * q
            else: ns[j + 1] += pr * q
        st = ns
    return hit
def sim_run(p_win, k, n, N=400000, seed=11):
    r = random.Random(seed); c = 0
    for _ in range(N):
        run = 0
        for _ in range(n):
            if r.random() < p_win: run = 0
            else:
                run += 1
                if run >= k: c += 1; break
    return c / N
def sim_miss(p, n, N=400000, seed=5):
    r = random.Random(seed); return sum(any(r.random() >= p for _ in range(n)) for _ in range(N)) / N
print("GAME: at least one miss")
for p in (0.9, 0.95):
    print(f"  {p:.0%} shots: " + "  ".join(f"n={n}: {miss_at_least_once(p,n):.1%} (sim {sim_miss(p,n):.1%})" for n in (10, 20, 30)))
print("MARKET: two losses in a row within n trades")
for p in (0.76, 0.8, 0.9, 0.95):
    print(f"  win {p:.0%}: " + "  ".join(f"n={n}: {run_within(p,2,n):.1%} (sim {sim_run(p,2,n):.1%})" for n in (20, 50, 100)))
print("MARKET: three losses in a row within n trades, win 90%:", "  ".join(f"n={n}: {run_within(0.9,3,n):.1%}" for n in (100, 200)))
