# Everyone's Number (episode 49): the arithmetic behind the numbers on screen. The counts come from the papers; this only checks the sums.
import random

# 1. Marathons (Allen, Dechow, Pope & Wu, NBER Working Paper 20343, 2014, p. 12): finishers in each one-minute bin.
before = {"3:57": 96099, "3:58": 98405, "3:59": 92970}
after = {"4:00": 71682, "4:01": 66630, "4:02": 65049}
r = before["3:59"] / after["4:00"] - 1
print(f"minute before 4:00 vs the minute after: {before['3:59']:,} vs {after['4:00']:,} -> {r:.1%} more (the paper prints 29.6%; we say 'thirty percent')")
print(f"three minutes before vs three minutes after: {sum(before.values()):,} vs {sum(after.values()):,} -> {sum(before.values()) / sum(after.values()) - 1:.1%} more")
print("bar heights on screen (tallest = 5.6 m):", {k: round(v / 98405 * 5.6, 2) for k, v in {**before, **after}.items()})

# 2. Orders (Osler, FRBNY Staff Report 125, 2001 = Journal of Finance 2003, pp. 14 and 18): 9.3% of take-profit orders executed exactly at prices
#    ending in 00; "Under the null hypothesis that requested execution rates are not clustered ... each frequency at about 1 percent".
share00 = 0.093
print(f"take-profits at a price ending in 00: {share00:.1%} = about 1 in {1 / share00:.1f} ('one in ten'; Staff Report 150: 9.9% by value, 'almost 10 percent')")
# if targets were spread evenly, every two-digit ending (00..99) would get the same share: exactly 1 in 100. A simulation as a cross-check:
rr = random.Random(49); N = 1_000_000
hits = sum(1 for _ in range(N) if rr.randrange(9_900_000, 10_100_000) % 100 == 0)      # random target prices, in price ticks: do the last two digits read 00?
print(f"spread evenly: exact 1/100 = 1.0%; simulated {hits / N:.2%} of {N:,} random targets end in 00")
print(f"so a price ending in 00 held about {share00 / 0.01:.0f} times its even share")
