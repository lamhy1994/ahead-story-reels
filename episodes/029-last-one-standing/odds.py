# The Last One Standing (episode 29): the numbers behind the heads-or-tails game and the "trader with ten wins in a row".
# Assumptions (said in the footnote): every player just guesses, each call is right with chance 1/2, independently of the others
# and of earlier calls. In the game everyone who guessed wrong sits down; if a toss would leave nobody standing, it is tossed again
# (how event hosts usually run it), so the game always ends with exactly one person standing.
import random
from math import comb

N = 1000
print("1) a thousand guessers: expected still standing after k tosses (exact, N / 2^k)")
print("   " + "  ".join(f"{k}:{N / 2 ** k:.2f}" for k in range(11)))
p_left = 1 - (1 - 1 / 2 ** 10) ** N
print(f"   after 10 tosses: {N / 2 ** 10:.3f} expected; chance at least one has called all 10: {p_left:.1%}")
print(f"   people needed for one to be expected after 10 tosses: 2^10 = {2 ** 10:,}")

# 2) the game played to the end: how many tosses has the last one standing called right? (exact, by recursion on the number standing)
def winner_streak_dist(n, kmax=40):
    """dist[k] = P(the game that starts with n standing ends after exactly k counted tosses). A toss that would leave 0 standing is repeated."""
    from functools import lru_cache
    @lru_cache(None)
    def f(m):           # distribution of tosses still to come with m standing
        if m == 1: return {0: 1.0}
        out = {}; norm = 1 - 0.5 ** m          # condition on at least one standing (the all-out toss is repeated)
        for j in range(1, m + 1):
            pj = comb(m, j) * 0.5 ** m / norm
            if j == m:                          # nobody sat down: still m standing, one more toss counted
                continue
            for k, q in f(j).items(): out[k + 1] = out.get(k + 1, 0) + pj * q
        # nobody sat down with probability pm: geometric repeat of the same state, each adding one toss
        pm = 0.5 ** m / norm
        res = {}
        for k, q in out.items():
            # number of extra "nobody sat" tosses r >= 0 with prob pm^r (1-pm)/... : out already excludes j=m, so out sums to 1-pm
            for r in range(0, kmax):
                w = pm ** r
                if w < 1e-15: break
                res[k + r] = res.get(k + r, 0) + q * w
        return res
    return f(n)
d = winner_streak_dist(N)
mean = sum(k * q for k, q in d.items())
print(f"2) heads-or-tails with {N} players, played until one is left: the winner has called on average {mean:.2f} tosses in a row;")
print("   " + "  ".join(f"{k}:{d.get(k, 0):.1%}" for k in range(7, 16)) + f"   (at least 10: {sum(q for k, q in d.items() if k >= 10):.1%})")

def sim_game(n, trials=20000, seed=29):
    r = random.Random(seed); tot = 0; ge10 = 0
    for _ in range(trials):
        m = n; k = 0
        while m > 1:
            j = sum(1 for _ in range(m) if r.random() < 0.5)
            if j == 0: continue                 # everybody wrong: toss again
            m = j; k += 1
        tot += k; ge10 += k >= 10
    return tot / trials, ge10 / trials
sm, sg = sim_game(N)
print(f"   simulation, 20,000 games: average {sm:.2f} tosses, at least 10: {sg:.1%}")

# 3) a million people just guessing up or down, ten trades each: how many win all ten?
M = 1_000_000
print(f"3) a million guessers: expected with ten wins in a row = {M / 2 ** 10:,.1f}  (1 in {2 ** 10:,})")
def sim_million(seed=7):
    r = random.Random(seed)
    return sum(1 for _ in range(M) if r.getrandbits(10) == 1023)    # ten fair calls all right
print(f"   simulation of one million: {sim_million():,} had all ten right")
sd = (M * (1 / 1024) * (1 - 1 / 1024)) ** 0.5
print(f"   spread: about {M / 1024:,.0f} +- {sd:.0f} (one standard deviation), so 'about a thousand'")

# 4) Buffett's coin-flipping contest (1984): 225 million Americans
B = 225_000_000
print(f"4) Buffett's contest: {B / 2 ** 10:,.0f} left after 10 flips (he says about 220,000), {B / 2 ** 20:,.0f} after 20 (he says 215)")

# 5) the same luck over a longer record: one guesser, 50 trades: the chance of a run of 10 wins somewhere (exact, Markov chain)
def run_prob(n, k, p=0.5):
    st = [1.0] + [0.0] * (k - 1); hit = 0.0
    for _ in range(n):
        ns = [0.0] * k
        for j, pr in enumerate(st):
            ns[0] += pr * (1 - p)
            if j + 1 == k: hit += pr * p
            else: ns[j + 1] += pr * p
        st = ns
    return hit
for n in (10, 50, 100):
    print(f"5) one guesser, {n} trades: a run of 10 wins somewhere {run_prob(n, 10):.3%}  -> in a million guessers about {M * run_prob(n, 10):,.0f}")
