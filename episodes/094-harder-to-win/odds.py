# Harder to Win (episode 94): every number said or shown that is worked out rather than quoted.
# Run: python3 odds.py
from math import comb
import random

# 1. Powerball jackpot odds before and after the change of October 2015 (pick 5 white balls, plus 1 red Powerball).
#    Sources give the odds (CNBC, Jan 2016: 1 in 175,223,510 -> 1 in 292,201,338; AP/CBS, Feb 2016; CNN, Jan 2016) and the ball counts
#    (white 59 -> 69; red: CBS and CNBC say 35 -> 26, CNN says "down from 39"). The arithmetic settles the red count: only 35 gives 175,223,510.
old = comb(59, 5) * 35
new = comb(69, 5) * 26
print(f"old jackpot odds: 1 in {old:,}  (C(59,5) x 35)")
print(f"with 39 red balls it would be 1 in {comb(59, 5) * 39:,}: not the published figure, so CNN's 39 is a slip")
print(f"new jackpot odds: 1 in {new:,}  (C(69,5) x 26)")
print(f"the jackpot became {new / old:.2f} times harder to hit; white balls +{69 - 59} (the drum in the video gets ten more)")

# 2. Tickets: CNN (3 Sep 2025): at the $20 million minimum, 'fewer than six million tickets were initially sold'; for the $1.1 billion
#    drawing, 'more than 111 million tickets'. Both drawings had the same odds (1 in 292,201,338).
lo_bound = 111e6 / 6e6
print(f"tickets at $1.1 billion / tickets at $20 million > {lo_bound:.1f} (said: 'eighteen times', a floor); the drawn stacks use 18.5")

# 3. Taiwan: Gao & Lin (RFS 2015) use jackpots above NT$500 million; Lin (HKU AsiaGlobal Online, 2018) gives 'US$15 million'.
#    A check at 32-34 Taiwan dollars to the US dollar (the range of 2002-2009):
for fx in (32, 33, 34):
    print(f"NT$500 million at {fx} TWD/USD = US${500 / fx:.1f} million")

# 4. The odds do not change with the size of the jackpot: one ticket's chance is the same at $20 million and at $2.04 billion.
#    A quick simulation of single tickets against the new game (a million draws: expect about 0 jackpots, as it should be).
random.seed(94)
hits = sum(1 for _ in range(1_000_000) if random.randrange(new) == 0)
print(f"a million random tickets: {hits} jackpot(s); expected {1_000_000 / new:.4f}")
