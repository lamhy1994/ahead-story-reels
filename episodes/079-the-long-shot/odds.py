# The Long Shot (episode 79): the small sums behind the numbers on screen. Everything else is quoted from the sources in sources.md.
# Run: python3 odds.py

# 1) The race on the cover is an example: the favourite at 2-1, the long shot at 100-1 (odds "a-1" pay a dollars of winnings per dollar,
#    plus the stake back). What a winning $1 ticket returns:
for name, a in (("favourite 2-1", 2), ("long shot 100-1", 100)):
    print(f"{name}: a winning $1 ticket returns ${1 + a}")          # 100-1 -> $101 (the board after the finish)

# 2) Snowberg & Wolfers (JPE 2010; NBER w15923, p. 1): all US horse race starts 1992-2001, win bets.
#    "betting the favorite in every race yields losses of only 5.5%"; "the rate of return to betting on horses with odds of 100/1 or
#    greater is about -61%". What comes back from each dollar, on average:
fav, ls = 1 - 0.055, 1 - 0.61
print(f"a dollar on the favourite came back {100 * fav:.1f} cents (said: ninety-five cents; board: 95¢)")
print(f"a dollar on 100-1 or longer came back {100 * ls:.0f} cents (said: thirty-nine; board: 39¢)")
print(f"so per dollar the favourite gave back {fav / ls:.1f} times as much")
#    What the odds alone would suggest, ignoring the track's take: a horse at 100-1 that wins 1 time in 101 breaks even (101 x 1/101 = 1).
#    A return of -61% at exactly 100-1 would mean it won about 1 time in 0.39/101 -> 1 in {101/0.39:.0f}. The -61% is for 100-1 OR LONGER, so
#    this is only a rough picture of the gap and is not said or shown.
print(f"(not used) break-even chance at 100-1: 1 in 101; chance implied by a 39-cent return at exactly 100-1: 1 in {101 / ls:.0f}")

# 3) Bali, Cakici & Whitelaw (JFE 2011; working paper Aug 2008, Section II.B): NYSE/AMEX/NASDAQ stocks, July 1962 - Dec 2005 (522 months),
#    sorted each month into ten groups by their biggest one-day return in that month (MAX); value-weighted returns in the next month.
#    Stated: decile 10 (biggest jumpers, average MAX about 24%) returned -0.02% a month; decile 10 minus decile 1 = -1.03% a month.
d10, gap = -0.02, -1.03
d1 = d10 - gap
print(f"calmest decile: {d1:.2f}% a month (= -0.02 - (-1.03); the paper says deciles 1-7 earned 1.00-1.16%) -> board '+1.0%'")
print(f"biggest jumpers: {d10:.2f}% a month -> board '0.0%' (rounded); the gap, said: 'about one percent a month'")
print(f"months in the sample: {(2005 - 1962) * 12 + 6} (Jul 1962 - Dec 2005)")
#    The chart on screen jumps +25% in a day: an example, close to the top decile's average MAX (about 24%, "a quarter" in the voice).
