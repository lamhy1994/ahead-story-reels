# Picked for Luck (episode 115): the arithmetic behind the numbers on screen. Every number is from a source (sources.md); this file only
# checks the conversion and the ratios, so nothing on screen is rounded the wrong way.
# 1. Bhattacharya, Kuo, Lin & Zhao (Management Science 2018): individual investors' limit orders end in 8 with ratio 0.098, in 4 with 0.063.
# 2. The same paper: the most superstitious fifth lose 105,341 TWD a year more than the least ("roughly 3,200 USD"); AI-CIO converts it to US$3,507.
# 3. Kabatek & Ribar (2018), IZA newsroom: by the ninth anniversary 19% of same-number-date marriages had ended, 16% of ordinary-date marriages.
r8, r4 = 0.098, 0.063
print(f"orders at 8 vs 4: {r8:.1%} vs {r4:.1%} -> {r8 / r4:.2f} times as many; of 100 orders about {round(r8 * 100)} and {round(r4 * 100)}")
twd = 105_341
for rate, src in ((32.9, "paper's 'roughly 3,200 USD' implies about 32.9 TWD per USD"), (30.04, "AI-CIO's US$3,507 implies about 30.0 TWD per USD")):
    print(f"TWD {twd:,} at {rate} = US${twd / rate:,.0f}  ({src})")
print("both conversions are over US$3,000: the voice says 'over three thousand dollars a year more'; the panel shows the paper's US$3,200")
sp, od = 0.19, 0.16
print(f"divorce by year nine: special {sp:.0%} vs ordinary {od:.0%} -> {sp / od:.2f} times, {sp - od:.0%} points; shown as 19 and 16 of 100 hearts")
