# The Silly T-Shirt (episode 72): the numbers said or shown that we worked out ourselves.
# The trading half is an example, never a claim about a real coin: a price that moves about 3% a day (the standard deviation of its daily
# log return), with no trend, every moment independent of the last (a random walk, log returns). Real prices are not random walks: they have
# fat tails, calm and wild spells, and trends.
#  1. How often the price falls at least 1% below the price you bought at, at some moment in the 24 hours after you buy.
#     Exact for a continuous random walk (the reflection principle): P = 2 * Phi(-a / sigma), a = -ln(0.99); checked by simulation
#     with a price every minute (a little lower, because a minute's checks miss some dips between them).
#  2. Out of 10 buys on 10 different days, how many see that dip on average, and how often 7 or more of the 10 do.
# The T-shirt numbers are not ours: Gilovich, Medvec & Savitsky, JPSP 2000 (Study 1): the wearers guessed about half the room would remember
# the shirt; about a quarter did (NBC News, Dahl 2018: "only about a quarter"; Psychology Today, Walsh 2022: "50 percent", "only 23 percent").
import math, random

sigma, dip = 0.03, 0.01
a = -math.log(1 - dip)
Phi = lambda x: 0.5 * (1 + math.erf(x / math.sqrt(2)))
p_exact = 2 * Phi(-a / sigma)
print(f"1. falls {dip:.0%} or more below your entry within a day (continuous, exact): {p_exact:.4f}  (about {round(p_exact * 4)} days in 4)")

r = random.Random(72); N, steps = 40000, 1440; hit = 0; s = sigma / math.sqrt(steps)
for _ in range(N):
    x = 0.0
    for _ in range(steps):
        x += r.gauss(0, s)
        if x <= -a: hit += 1; break
p_sim = hit / N
print(f"   simulation, a price every minute, {N:,} days: {p_sim:.4f}")

k = 10; mean = k * p_exact
p7 = sum(math.comb(k, j) * p_exact ** j * (1 - p_exact) ** (k - j) for j in range(7, k + 1))
print(f"2. 10 buys on 10 different days: {mean:.1f} see the dip on average; 7 or more of the 10: {p7:.1%}")
print(f"   (with the minute-by-minute figure {p_sim:.3f}: {k * p_sim:.1f} on average)")
print("\nON SCREEN: a price that moves 3% a day, no trend: it dips 1% under where you bought within a day about 3 days in 4 (whoever bought)")
