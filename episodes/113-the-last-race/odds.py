# The Last Race (episode 113): the small sums behind what is said and shown. Every input is a sourced figure (sources.md); nothing is simulated.
# 1. McKenzie, Sher, Müller-Trede, Lin, Liersch & Rawstron, "Are Longshots Only for Losers? A New Look at the Last Race Effect",
#    Journal of Behavioral Decision Making 29 (2016) 25-36. Experiment 3 (real horses' names and posted odds from a real racing day,
#    paid in US dollars, N = 224): the long shot in race 8 was chosen by 65% when race 8 was the last race and by 50% when it was the
#    eighth of ten races (chi2(1, N = 224) = 5.24, p = .022). Experiment 2 (a points game, N = 254): 69% against 56%.
#    Said: "Told race eight was the last, 65 in 100 took the long shot. With two more to come, half did." (and "half pass" in the hit).
# 2. "It trades all 365 days": crypto markets never close; 2026 and 2027 are not leap years (365 days, 8,760 hours each).
# 3. "In two days": from 31 December 2026 (the day the video is posted) to 2 January 2027, the date on the last card's check line.
import calendar, datetime as dt
exp3_last, exp3_not_last, n3 = 0.65, 0.50, 224
exp2_last, exp2_not_last, n2 = 0.69, 0.56, 254
print(f"Exp. 3: last race {exp3_last:.0%} vs eighth of ten {exp3_not_last:.0%}: +{(exp3_last - exp3_not_last) * 100:.0f} points (N = {n3}); half = {exp3_not_last:.0%}")
print(f"Exp. 2: last round {exp2_last:.0%} vs eighth of ten {exp2_not_last:.0%}: +{(exp2_last - exp2_not_last) * 100:.0f} points (N = {n2})")
assert exp3_not_last == 0.5                                   # "half did", "half pass"
for y in (2026, 2027):
    days = 366 if calendar.isleap(y) else 365
    print(f"{y}: {days} days, {days * 24:,} hours")
    assert days == 365
print("31 Dec 2026 -> 2 Jan 2027:", (dt.date(2027, 1, 2) - dt.date(2026, 12, 31)).days, "days")
assert (dt.date(2027, 1, 2) - dt.date(2026, 12, 31)).days == 2
# the screen's dots: 100 a grid, the first 65 (then 50) magenta; the clock rolls from 23:59:58 to 00:00:00 at "It trades" (scene.js T.mid)
