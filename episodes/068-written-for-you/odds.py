# Written for You (episode 68): the numbers said and shown. None is worked out here: both come from sources (sources.md).
# This file only checks what the screen does with them.
# 1. Forer's class: 39 students, one reading for all, rated 0 to 5; the mean was 4.26 (Wikipedia 'Bertram Forer', SciTechDaily 2022,
#    Psychology Today 2010) or 4.30 (Wikipedia 'Forer effect'). We say "4.3 out of 5" and the stars fill to 4.26.
# 2. Bailey, Borwein, Salehipour & Lopez de Prado: 6,627 forecasts by 68 forecasters (CXO Advisory's data, S&P 500), 48% correct.
#    The screen draws it as 100 squares with 48 ticks; the bar stops at 48% of its width, short of the HALF mark.
mean_low, mean_high = 4.26, 4.30
assert round(mean_low, 1) == 4.3 and round(mean_high, 1) == 4.3
print(f"Forer: {mean_low} and {mean_high} both round to 4.3 out of 5; stars filled: {int(mean_low)} full + {mean_low - int(mean_low):.2f} of the fifth")
calls, share = 6627, 0.48
print(f"Bailey et al.: {share:.0%} of {calls:,} calls is about {calls * share:,.0f} right and {calls * (1 - share):,.0f} wrong")
grid = [1] * 48 + [0] * 52
print(f"the grid: {sum(grid)} of {len(grid)} squares ticked = {sum(grid) / len(grid):.0%}; HALF would be {len(grid) // 2}")
# 3. "Big move coming" is our example of a call that fits any outcome: whichever way the board goes, it is stamped CALLED IT.
#    "Up 10% by Friday" is our example of a call that can be wrong. Neither is a claim about anyone's calls.
