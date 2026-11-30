# The Broken Shuffle (episode 34): the numbers said and shown, worked out exactly and checked by simulation.
# 1. A fair shuffle of a playlist: how often does one singer play twice in a row somewhere?   (said: "Out of a hundred fair shuffles, ninety-eight have a repeat.")
# 2. Fair coin flips: how often do 100 flips hold five heads in a row?                          (said: "A hundred coin flips do that eight times in ten.")
# Assumptions: every order of the playlist is equally likely (a "perfectly random" shuffle, as Spotify describes its old Fisher-Yates shuffle);
# the playlist on screen has 50 songs by 10 singers, 5 songs each; flips are fair and independent. Real playlists and real prices are not these models:
# the point is only what chance alone produces.
from fractions import Fraction
from math import comb, factorial
import random

def no_repeat_orders(k, n):
    """Orders of k singers x n songs each (songs by one singer counted alike) with no singer twice in a row.
    Inclusion-exclusion: glue each singer's n songs into j blocks; sum over j of (-1)^(n-j) C(n-1, j-1), then arrange the blocks."""
    one = [Fraction(0)] + [Fraction((-1) ** (n - j) * comb(n - 1, j - 1), factorial(j)) for j in range(1, n + 1)]
    poly = [Fraction(1)]
    for _ in range(k):                                   # poly = (sum_j c_j x^j / j!)^k
        new = [Fraction(0)] * (len(poly) + n)
        for a, pa in enumerate(poly):
            if pa:
                for j in range(1, n + 1): new[a + j] += pa * one[j]
        poly = new
    return sum(c * factorial(m) for m, c in enumerate(poly))

def p_repeat(k, n):
    total = factorial(k * n) // factorial(n) ** k
    return 1 - Fraction(no_repeat_orders(k, n), total)

def sim_repeat(k, n, N=200000, seed=34):
    r = random.Random(seed); L = [s for s in range(k) for _ in range(n)]; c = 0
    for _ in range(N):
        r.shuffle(L)
        if any(L[i] == L[i + 1] for i in range(len(L) - 1)): c += 1
    return c / N

def p_heads_run(flips, run):
    """Exact chance that `flips` fair flips contain at least one run of `run` heads (a Markov chain on the current run length)."""
    st = [Fraction(1)] + [Fraction(0)] * (run - 1); hit = Fraction(0)
    for _ in range(flips):
        ns = [Fraction(0)] * run
        for j, p in enumerate(st):
            ns[0] += p / 2                                # tails: the run starts again
            if j + 1 == run: hit += p / 2                 # heads completes the run
            else: ns[j + 1] += p / 2
        st = ns
    return hit

def sim_heads_run(flips, run, N=200000, seed=7):
    r = random.Random(seed); c = 0
    for _ in range(N):
        cur = 0
        for _ in range(flips):
            cur = cur + 1 if r.random() < 0.5 else 0
            if cur >= run: c += 1; break
    return c / N

if __name__ == "__main__":
    p = p_repeat(10, 5)
    print(f"50 songs, 10 singers x 5: a fair shuffle puts one singer back to back {float(p):.2%} of the time (exact); simulated {sim_repeat(10, 5):.2%}")
    print(f"  expected back-to-back pairs per shuffle: 49 x 4/49 = {49 * Fraction(4, 49)}")
    for k, n in ((5, 4), (10, 3), (15, 2), (20, 2)):
        print(f"  {k * n} songs, {k} singers x {n}: {float(p_repeat(k, n)):.1%}")
    q = p_heads_run(100, 5)
    print(f"100 fair flips hold five heads in a row {float(q):.1%} of the time (exact); simulated {sim_heads_run(100, 5):.1%}")
    for run in (4, 6, 7):
        print(f"  {run} heads in a row within 100 flips: {float(p_heads_run(100, run)):.1%}")
    print(f"  five heads in a row within 32 flips (the chart on screen): {float(p_heads_run(32, 5)):.1%}")
    # The pictures on screen are real seeded draws, made in web/scene.js with the kit's rng(seed): the first seed that gives the picture wanted
    # (a wall with four pairs, 100 shuffles with 98 repeats, a 32-flip chart with a run of exactly five heads, ten 100-flip runs with eight hits).
    # The seeds are printed by the page (window.SEEDS) and listed in sources.md. The odds above, not the samples, carry the numbers said.
