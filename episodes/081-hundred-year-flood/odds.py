# Episode 81, The Hundred-Year Flood: the numbers said or shown (exact, then checked by simulation).
# Assumptions: a "100-year flood" has a 1-in-100 chance in any given year and each year starts with the same chance (USGS FAQ);
# years are independent. The trading half is an example said to "you": a move that wipes you out once in a hundred trades, each trade
# independent of the last. No market data and no study: only the arithmetic of a small chance that comes back every time.
import random

p = 0.01
def at_least_once(n, p=p): return 1 - (1 - p) ** n

print("1 - 0.99^n (exact):")
for n in (1, 2, 10, 30, 50, 69, 100, 300):
    print(f"  n = {n:3d}: {at_least_once(n):6.1%}")
# 30 years (a mortgage) or 30 trades: 26.0%  -> "about one in four" (USGS and FEMA print 26%)
# 100 trades: 63.4%                         -> "over six in ten"
# two in a row: a flood this year leaves next year's chance at 1% (independence): the chance of floods in two given years is 0.01%,
# but in a 30-year stretch the chance of two or more floods is:
two_plus_30 = 1 - (1 - p) ** 30 - 30 * p * (1 - p) ** 29
print(f"two or more in 30 years (exact): {two_plus_30:.1%}")
# a flood right after a flood: at any point, the next year is still 1% (no memory), so 'last year' changes nothing
print("next year after a flood: 1.0% (the same as any year)")

# simulation: 1,000,000 houses (or traders), 100 years (or trades) each
random.seed(20261220)
N = 200_000
hit30 = hit100 = 0
for _ in range(N):
    first = None
    for k in range(1, 101):
        if random.random() < p: first = k; break
    if first is not None:
        hit100 += 1
        if first <= 30: hit30 += 1
print(f"simulated, {N:,} houses: at least once in 30 = {hit30 / N:.1%}, in 100 = {hit100 / N:.1%}")

# the picture: a town of 100 houses (100 accounts in the trading half), each floods at random; the counts shown are the expected ones
print(f"of 100 houses: {round(100 * at_least_once(30))} flooded at least once by year 30, {round(100 * at_least_once(100))} by year 100")
