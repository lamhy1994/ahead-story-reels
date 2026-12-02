# The Family-Size Bag (episode 39): every number said or shown that we worked out ourselves, exact, with a check.
# Assumptions: a coin's "bag" (what all of it is worth together) = its price x every coin there is; the number of coins stays the same
# while the price moves (no new coins made, none burnt). The coins are examples, not real coins: no coin is named.
# The numbers from the sweets study (a spoon four times bigger, about twice as much eaten) are the researchers', not ours (sources.md).
import random
from fractions import Fraction as F

def bag(price, coins): return price * coins                     # dollars

cent = F(1, 100)
TRILLION, HUNDRED_MILLION = 10 ** 12, 10 ** 8

# 1. "One cent times a trillion coins is ten billion dollars."
b1 = bag(cent, TRILLION)
print(f"1 cent x 1,000,000,000,000 coins = ${b1:,} (ten billion: {b1 == 10 ** 10})")

# 2. "So to reach one dollar, that bag must grow a hundred times."   (the same coins, priced at $1)
b2 = bag(F(1), TRILLION)
print(f"the same coins at $1 = ${b2:,} = {b2 / b1}x the bag at 1 cent (a trillion dollars: {b2 == 10 ** 12})")

# 3. Shown, not said: a $100 coin with a hundred million coins is the same ten-billion-dollar bag, and it needs the same x100 to reach $10,000.
b3 = bag(F(100), HUNDRED_MILLION)
print(f"$100 x 100,000,000 coins = ${b3:,} (same bag as the 1-cent coin: {b3 == b1}); at $10,000: x{bag(F(10000), HUNDRED_MILLION) / b3}")

# 4. The unit does not change the climb: for any price and any number of coins, going from price p to price P takes the bag
#    from p*N to P*N, i.e. x(P/p), whatever N is. Checked on random coins: the growth the bag needs equals the price's own growth.
rnd = random.Random(39); worst = 0.0
for _ in range(100_000):
    p = 10 ** rnd.uniform(-8, 4); N = int(10 ** rnd.uniform(6, 15)); P = p * 10 ** rnd.uniform(0, 3)
    need = bag(P, N) / bag(p, N); worst = max(worst, abs(need / (P / p) - 1))
print(f"random check, 100,000 coins: the bag must grow exactly as much as the price (largest relative difference {worst:.1e})")

# 5. Shown on screen beside the spoons: a spoon four times bigger, one scoop each time, about twice as much taken (the study's figures,
#    not ours); one scoop is one unit whatever its size, which is what "We take one unit, whatever its size" says.
print("spoon x4 (APS Observer, 2006), eaten about x2 (University of Pennsylvania, 21 Nov 2005): the researchers' figures")
