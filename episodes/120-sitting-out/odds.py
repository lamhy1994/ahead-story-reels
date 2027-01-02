# Sitting Out (episode 120): the numbers on screen, worked out here. Run: python3 odds.py
# 1) Blackjack: how often does a six-deck shoe turn good for the player? Hi-Lo count (2-6 = +1, 7-9 = 0, 10-A = -1),
#    true count = running count / decks left, read before each round; the shoe is shuffled after 75% is dealt (4.5 of 6 decks).
#    A round is taken as 5.4 cards (one player and the dealer). The pivot: a basic-strategy game starts about 0.5% to the house
#    and the player gains about 0.5% per true count (a common rule of thumb, not from our sources), so the player is ahead above a
#    true count of about +1. Wikipedia's 'Card counting' gives the sourced range: a count positive enough to raise bets 10-35% of the time.
import random
def shoe_counts(decks=6, pen=0.75, rounds_cards=5.4, shoes=20000, seed=11):
    r = random.Random(seed); tcs = []
    base = [+1] * 20 + [0] * 12 + [-1] * 20          # per 52 cards: 2-6 low (+1), 7-9 (0), 10-A high (-1)
    for _ in range(shoes):
        cards = base * decks; r.shuffle(cards); n = len(cards); cut = int(n * pen)
        rc = 0; pos = 0.0; i = 0
        while pos < cut:
            tcs.append(rc / ((n - i) / 52.0))
            pos += rounds_cards; j = int(pos)
            while i < min(j, n): rc += cards[i]; i += 1
    return tcs
tcs = shoe_counts()
N = len(tcs)
for thr in (0.5, 1.0, 1.5, 2.0, 3.0):
    print(f"rounds with true count above +{thr}: {sum(t > thr for t in tcs) / N:.1%}")
print(f"(rounds simulated: {N:,})")
# 2) The trading half (an example, not a claim about any real setup): the market fits your setup one day in five.
#    On those days it wins 60 trades in 100; on the others 45. Same-size wins and losses, no fees.
fit, p_fit, p_else = 0.2, 0.60, 0.45
mix = fit * p_fit + (1 - fit) * p_else
print(f"trade every day: {mix:.0%} of trades win; only the days that fit: {p_fit:.0%}")
# same check by simulation
r = random.Random(5); W = 0; T = 400000
for _ in range(T):
    W += r.random() < (p_fit if r.random() < fit else p_else)
print(f"simulated: {W / T:.2%}")
# 3) What that does over 100 trades of the same size (a win +1, a loss -1): average result and chance to be ahead.
from math import comb
def ahead(p, n=100):
    return sum(comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n // 2 + 1, n + 1))
for p in (mix, p_fit):
    print(f"win rate {p:.0%}: average after 100 trades {100 * (2 * p - 1):+.0f} units, ahead after 100 trades {ahead(p):.1%}")
# 4) Double or zero at 10% of the account a trade (the /ig/ calculator's third tab): gambler's ruin, 10 units to 20 or 0.
def dz(p, units=10):
    if abs(p - 0.5) < 1e-12: return 0.5
    q = (1 - p) / p; return (1 - q**units) / (1 - q**(2 * units))
for p in (mix, p_fit):
    print(f"double before zero at {p:.0%}, risking 10% a trade: {dz(p):.1%}")
