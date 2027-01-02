# Dead Last (episode 119): the arithmetic behind the trading half.
# A long position with leverage L loses its whole margin when the price falls by 1/L of the entry (the bankruptcy price,
# entry x (1 - 1/L)). Exchanges close it a little earlier, at the liquidation price, because they keep a maintenance margin;
# fees are left out. So "gone near ninety" at 10x from 100, and "near sixty-seven" at 3x.
import random

def wipe(entry, L, mm=0.0):
    """Price at which a long at leverage L is closed: the bankruptcy price when mm = 0, the liquidation price with a maintenance margin mm."""
    return entry * (1 - 1 / L + mm)

print("drop that takes the whole margin, by leverage (100 / L %):")
for L in (2, 3, 5, 10, 20, 25, 50, 100):
    print(f"  {L:>3}x: {100 / L:5.1f}%   a long bought at 100 is gone near {wipe(100, L):6.2f} (with a 0.5% maintenance margin: {wipe(100, L, 0.005):6.2f})")

# The pack: 1,000 example traders who all bought between 100 and 102. At 10x their wipe-out points sit in one narrow band;
# at 3x the same entries sit far below it.
r = random.Random(119)
entries = [100 + 2 * r.random() for _ in range(1000)]
for L in (10, 3):
    w = [wipe(e, L) for e in entries]
    print(f"1,000 traders bought at 100-102, all at {L}x: wipe-out points between {min(w):.1f} and {max(w):.1f} (a band {max(w) - min(w):.1f} wide)")
# Everyone at 10x is closed by the time the price reaches 90.0; a trader at 3x from the same entries still stands until about 66.7-68.0.
band10 = max(wipe(e, 10) for e in entries); top3 = max(wipe(e, 3) for e in entries)
assert abs(band10 - 91.8) < 0.05 and abs(top3 - 68.0) < 0.05
print(f"when the price reaches 90.0, all 1,000 at 10x are closed; at 3x nobody is (their points start at {min(wipe(e, 3) for e in entries):.1f})")

# The line on screen: "At ten times, buy at a hundred and you're gone near ninety" / "At three times, you'd fall near sixty-seven".
assert round(wipe(100, 10)) == 90 and round(wipe(100, 3)) == 67
# Runnable on aheadlearn.app/ig (the fees tab shows "the move that takes the margin (1 / leverage)" for 1x to 100x): 10x -> 10%, 3x -> 33%.
print("10x: 10% move takes the margin; 3x: 33.3%  (the /ig/ calculator's 1 / leverage)")
