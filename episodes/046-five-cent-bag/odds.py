# The arithmetic behind the numbers on screen in episode 46 (The Five-Cent Bag). Nothing here is simulated: every input is a published figure.
# 1) The bag charge (Homonoff, "Can Small Incentives Have Large Effects?", AEJ: Economic Policy 10(4), 2018, Table 2, p. 188, and p. 179):
#    Montgomery County, Maryland, 5-cent tax on disposable bags from 1 Jan 2012; share of customers using at least one disposable bag per trip.
pre, post = 81.7, 39.6                      # Table 2 (the text rounds them to 82 and 40 percent)
print(f"charge: {pre}% -> {post}%  = {pre - post:.1f} points fewer, {1 - post / pre:.0%} fewer shoppers taking a bag ('about half')")
print("        difference-in-differences estimate in the paper: -41.7 points (Table 3, p. 189)")
# 2) The 5-cent bonus for a reusable bag, before the tax (p. 179: '82 versus 84 percent', stores with the bonus vs stores without)
no_bonus, bonus = 84, 82
print(f"reward: {no_bonus}% without -> {bonus}% with = {no_bonus - bonus} points ('almost nothing'; the paper: 'almost no impact')")
# 3) Selling winners, keeping losers (Odean, "Are Investors Reluctant to Realize Their Losses?", Journal of Finance 53(5), 1998;
#    10,000 accounts at a large discount broker, 1987-1993). Table I, the whole year:
PGR, PLR = 0.148, 0.098
print(f"PGR/PLR = {PGR / PLR:.2f}: a stock that is up is {PGR / PLR - 1:.0%} more likely to be sold than one that is down (paper: 'more than 50 percent')")
# Table VI: average return above the CRSP value-weighted index after the sale, winners sold vs losers not sold ('paper losses')
for days, w, l in ((84, 0.0047, -0.0056), (252, 0.0235, -0.0106), (504, 0.0645, 0.0287)):
    print(f"  {days:3d} trading days: winners sold {w:+.2%}, losers kept {l:+.2%}, gap {w - l:.2%}")
print("on screen: the 252-day gap, 3.41 points ('3.4%'; the text: 'the average excess return over the following year is 3.4 percent more')")
print("the chart is a drawing through the 0, 84 and 252-day points (4 and 12 months), not a monthly series")
