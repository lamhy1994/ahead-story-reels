# The Button That Did Nothing (episode 30): the sums behind the numbers on screen, and one check on the "it went green right after I pressed" feeling.
import random

# 1. "Three crossing buttons in four did nothing" (New York, 2004). The New York Times, 27 Feb 2004: "More than 2,500 of the 3,250 walk buttons
#    that still exist function essentially as mechanical placebos, city figures show." More than 2,500 of 3,250 is at least 76.9%: about three in four.
dead, total = 2500, 3250
print(f"walk buttons that did nothing: more than {dead:,} of {total:,} = at least {dead / total:.1%} (three in four = 75%)")

# 2. The timer in the picture (drawn, not a real junction): the walk before the video ended at 1.5 s, the next one starts at 43.3 s, walks last 10 s.
red, walk2, walk_len = 1.5, 43.3, 10.0
period = walk2 - (red - walk_len)
print(f"the drawn timer: a {period:.1f} s cycle, {walk_len / period:.1%} of it walk; your presses never move it")

# 3. Why pressing feels like it works. A light on a timer always changes after you press, as long as you press while it is red: every press is
#    followed by green sooner or later (100%). A price that moves at random goes up in the next tick about half the time, so about half of all
#    presses are followed by a green candle by chance alone, and those are the ones we remember. Simulation: a fair coin for every tick.
rnd = random.Random(30); N = 200000
after = sum(rnd.random() < 0.5 for _ in range(N)) / N
print(f"a random price: the next tick is up after {after:.1%} of presses (exact: 50% for a fair coin)")
# two presses in a row, both followed by green right away (the rehook): 1 in 4 by chance
both = sum((rnd.random() < 0.5) and (rnd.random() < 0.5) for _ in range(N)) / N
print(f"two presses, both followed by a green tick: {both:.1%} (exact 25%): it happens about once every four tries")
