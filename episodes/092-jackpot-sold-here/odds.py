# Jackpot Sold Here (episode 92): the small sums behind what is shown on screen. Run: python3 odds.py
# 1) "Both tickets have exactly the same odds": a ticket's chance does not depend on which shop sold it, nor on whether that shop sold the
#    last winner. Exact: the draws are independent, so P(a ticket wins | its shop sold the last winner) = P(a ticket wins) = p.
#    Checked by simulation on a toy lottery (p = 1/2,000 a ticket so the simulation can see winners; the real Lotto Texas jackpot is far rarer).
# 2) The six-month bars on screen are drawn 74 px against 69 px: +7.2%, the paper's "average increase of 7.2% in trading volume over the
#    next six months" (Anagol, Balasubramaniam & Ramadorai, VoxEU column on their JFE 2021 paper). The paper gives no month-by-month numbers,
#    so the bars are flat; they illustrate the size of the gap, nothing more.
# 3) "+38%" is the top of Guryan & Kearney's 12-38% range (the week after a large-prize Texas Lotto win); it is quoted, not computed.
import random

p, n_a, n_b, draws = 1 / 2000, 300, 300, 2_000_000         # toy lottery: shop A and shop B each sell 300 tickets a draw
rnd = random.Random(92)
def sold_winner(n):                                        # did a shop that sold n tickets sell at least one winner?
    return rnd.random() < 1 - (1 - p) ** n
prevA = False; after_a_win = [0, 0]; other = [0, 0]        # [winning tickets, tickets] in the draw after shop A sold a winner, and in all other draws
for _ in range(draws):
    a = sum(rnd.random() < p for _ in range(20))           # sample 20 of A's tickets each draw (enough for a rate)
    b = sum(rnd.random() < p for _ in range(20))
    if prevA: after_a_win[0] += a; after_a_win[1] += 20
    else: other[0] += a; other[1] += 20
    prevA = sold_winner(n_a)
rate_after = after_a_win[0] / max(1, after_a_win[1]); rate_other = other[0] / max(1, other[1])
print(f"1) per-ticket chance, exact: {p:.6f} in every draw, whichever shop, whatever it sold last time")
print(f"   simulated ({draws:,} draws): draws right after shop A sold a winner {rate_after:.6f} ({after_a_win[1]:,} tickets), "
      f"other draws {rate_other:.6f} ({other[1]:,} tickets)")
print(f"2) bars: 74 / 69 = {74 / 69:.4f} -> +{(74 / 69 - 1) * 100:.1f}% (the paper: +7.2% over six months)")
print("3) +38%: the top of Guryan & Kearney's 12-38% (quoted)")
