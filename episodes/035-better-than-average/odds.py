# Everyone's Above Average (episode 35): the small arithmetic behind what is shown. The study figures themselves are quoted (sources.md).
from fractions import Fraction as F

# Svenson 1981: 93% of the US students put themselves above the median driver of their group.
# By the definition of the median, at most half of a group can be above it, so at least 93 - 50 = 43 in 100 placed themselves wrongly.
claim, room = 93, 50
print(f"93 in 100 claim the top half; at most {room} fit; at least {claim - room} in 100 must be wrong (the red dots)")

# The yard: 13 of the 14 learners raise a hand (an illustration of 93%).
print(f"13 of 14 hands = {float(F(13, 14)):.1%} (the study: 93%)")

# Barber and Odean 2000: the most active fifth earned 11.4% a year after costs; the market 17.9%; the least active fifth 18.5%; the average household 16.4%.
most, market, least_active, avg = 11.4, 17.9, 18.5, 16.4
print(f"gap to the market: {market - most:.1f} points a year; the busiest earned {most / market:.0%} of the market's return")
# Not shown in the video, context only: six years compounded (1991-1996) on 10,000.
for name, r in (("traded most", most), ("market", market), ("traded least", least_active)):
    print(f"  {name:12s} {r:4.1f}% a year -> 10,000 grows to {10000 * (1 + r / 100) ** 6:,.0f} in six years")
# The bars on the board: lengths proportional to the returns (17.9% = 500 px).
print("bar lengths (px):", {k: round(v / market * 500) for k, v in (("traded most", most), ("market", market))})
