# The Away Stand (episode 86): small checks behind the pictures. No number in the video is our own estimate: the fans' picks come from
# Massey, Simmons & Armor 2011 and the futures identity from the CFTC. This file checks the two pictures built on them.
import random

# 1) The stadium: both stands give their own team six chances in ten for the same game. One game has one winner (no draw counted here),
#    so the two beliefs add up to more than certainty. (Massey et al. 2011: fans picked their own team to win at least 60% of games;
#    their favourite teams won exactly 50%.)
home, away = 0.6, 0.6
print(f"two stands at 6 in 10 each: {home + away:.1f} in 1 for a game only one side can win (draws would make it worse)")
print(f"fans' picks against results: {0.6:.0%} picked, {0.5:.0%} won -> one game in ten over-picked")

# 2) Futures: a position is opened only when a buyer and a seller meet, so total long open interest always equals total short open interest
#    (CFTC: "The aggregate of all long open interest is equal to the aggregate of all short open interest"). A toy market: 1,000 traders,
#    100,000 random trades; each trade moves one contract from a seller to a buyer (a seller with a long sells it off, otherwise goes short).
def toy_market(n_traders=1000, n_trades=100_000, seed=86):
    r = random.Random(seed); pos = [0] * n_traders; worst = 0
    for _ in range(n_trades):
        b, s = r.sample(range(n_traders), 2)
        pos[b] += 1; pos[s] -= 1
        longs = sum(p for p in pos if p > 0); shorts = -sum(p for p in pos if p < 0)
        worst = max(worst, abs(longs - shorts))
    return longs, shorts, worst
L, S_, worst = toy_market(n_trades=20_000)
print(f"toy market after 20,000 trades: longs {L}, shorts {S_}, largest gap at any step {worst}")
