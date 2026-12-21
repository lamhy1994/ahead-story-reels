# The Lucky Nine (episode 85): the numbers said or shown, worked out.
# 1) The jackpot split: Philippine Grand Lotto 6/55, draw of 1 Oct 2022 (Inquirer, GMA, Interaksyon): jackpot 236,091,188.40 pesos, 433 winners.
# 2) The odds of one ticket: 6 numbers from 55, order not counted.
# 3) How many people "should" share a jackpot if picks were random: with N tickets, the expected number holding the winning six is N / C(55,6).
#    For hundreds to share it, picks cannot be random: they crowd onto patterns (PCSO: bettors hold on to 9 and its multiples).
# 4) Osler (FRBNY Staff Report 150, 2002): executed stop-loss buy orders, 14.3% in the ten prices just above a round number (ending 01-10)
#    against 6.9% in the ten just below (ending 90-99): about twice as many just past the round number as just before it.
import math, random

jackpot, winners = 236_091_188.40, 433
print(f"1) {jackpot:,.2f} / {winners} = {jackpot / winners:,.2f} pesos each (the news reports: 545,245)")

combos = math.comb(55, 6)
print(f"2) C(55,6) = {combos:,}: one ticket wins 1 time in {combos:,} (reported as 1 in 28,989,675; GMA: about 1 in 30 million)")

# 3) random picks: how many tickets would it take for 433 winners on average? And with, say, 10 million random tickets, how many share it?
for n in (1_000_000, 10_000_000, 30_000_000):
    lam = n / combos
    lg = (-lam + 433 * math.log(lam) - math.lgamma(434)) / math.log(10)       # Poisson: chance that exactly 433 hold it, as a power of ten
    print(f"3) {n:>11,} random tickets: expected winners {lam:.2f}; chance that exactly 433 hold it: about 1 in 10^{-lg:.0f}")
print(f"   433 winners on random picks would need about {433 * combos / 1e9:.1f} billion tickets in one draw")

# a check by simulation: random tickets vs a crowd that bets one lucky pattern
random.seed(85)
pattern = (9, 18, 27, 36, 45, 54)
def holders(n_random, n_pattern, draw):
    hit = n_pattern if draw == pattern else 0
    # random tickets: each matches the draw with p = 1/C(55,6); sample the count as binomial via Poisson for speed
    lam = n_random / combos; k = 0; L = math.exp(-lam); p = 1.0
    while True:
        p *= random.random()
        if p <= L: break
        k += 1
    return hit + k
draws_pattern = [holders(5_000_000, 433, pattern) for _ in range(2000)]
print(f"   simulation: 5 million random tickets plus 433 on the pattern, when the pattern is drawn: {sum(draws_pattern) / len(draws_pattern):.1f} winners on average")

# 4) Osler 2002, Table/text p. 8: executed stop-loss buy orders by the last two digits of their trigger price
above, below = 14.3, 6.9
print(f"4) stops just past a round number vs just before: {above}% / {below}% = {above / below:.2f}x ('twice as many')")
print(f"   if orders were spread evenly over the 100 endings, ten endings would hold 10% each side")
