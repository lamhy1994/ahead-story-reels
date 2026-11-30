# The numbers behind "The Way Out" (episode 32) that we worked out ourselves. Run: python3 odds.py
# 1. The car park (an illustration, not a measurement): 600 cars, one gate that lets 10 cars a minute through.
#    Coming in spread over an hour, nobody waits; leaving all at once, the last car waits an hour.
#    A deterministic bottleneck queue (TU Delft, "Chapter 7 Queuing analysis": no queue while demand D is below the capacity C;
#    when D exceeds C a queue forms and grows with D - C), checked by a small simulation with random gaps.
# 2. XMR1 on 20 Nov 2026 (CoinDesk; Decrypt citing Bitquery): about 364,000 tokens sold for $13.5 million, from about $500 (CoinDesk: "nearly $488")
#    to about $1 in roughly half an hour. What those tokens were worth at the price on the screen, and what share of that the buyers paid.
import random

CARS, RATE = 600, 10.0                        # cars, cars a minute through the gate

def waits(arrivals, rate=RATE):
    """First come, first served through one gate that takes 1/rate minutes a car. Returns each car's wait in minutes."""
    free, out = 0.0, []
    for a in sorted(arrivals):
        start = max(a, free); out.append(start - a); free = start + 1.0 / rate
    return out

spread = [i * 60.0 / CARS for i in range(CARS)]          # coming in: one car every 6 seconds, over an hour
at_once = [0.0] * CARS                                     # going out: everybody in the same minute
w_in, w_out = waits(spread), waits(at_once)
print(f"in over an hour : longest wait {max(w_in):.1f} min, average {sum(w_in) / CARS:.1f} min")
print(f"out all at once : longest wait {max(w_out):.1f} min (the last car), average {sum(w_out) / CARS:.1f} min")
print(f"  exact: last car {CARS / RATE:.0f} min = {CARS} cars / {RATE:.0f} a minute (the first car goes at once, so {(CARS - 1) / RATE:.1f} min of waiting)")

# simulation: random arrivals over an hour (a Poisson stream) and random gate times (exponential, mean 6 s), 2,000 runs
r = random.Random(32)
def sim(spread_minutes, runs=2000):
    lw = 0.0
    for _ in range(runs):
        arr = sorted(r.uniform(0, spread_minutes) for _ in range(CARS)); free = 0.0; last = 0.0
        for a in arr:
            start = max(a, free); last = start - a; free = start + r.expovariate(RATE)
        lw += last
    return lw / runs
print(f"simulated, random gaps: last car's wait when all {CARS} leave within 1 minute: {sim(1.0):.0f} min; when they arrive over 60 minutes: {sim(60.0):.1f} min")
print("  (over an hour, 600 cars at 10 a minute is exactly the gate's pace, so random bunching still makes short queues: a few minutes, not an hour)")

# 2. XMR1
SOLD, PAID = 364_000, 13.5e6
for p in (488.0, 500.0):
    print(f"XMR1: {SOLD:,} tokens x ${p:.0f} = ${SOLD * p / 1e6:.1f}M at the price on screen; paid ${PAID / 1e6:.1f}M = {PAID / (SOLD * p):.1%} of it")
print(f"XMR1: average price the buyers paid ${PAID / SOLD:.2f} a token; $500 -> $1 is a fall of {1 - 1 / 500:.1%}; sold {SOLD / 5.2e6:.1%} of the 5.2 million tokens the account was sent")
