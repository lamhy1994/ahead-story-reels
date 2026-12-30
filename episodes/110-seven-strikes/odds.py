# Seven Strikes (episode 110): the numbers said or shown that we worked out ourselves (SKILL.md §0: exact where possible, checked by simulation).
# The trading half is an example, never a claim about a real coin: a price that moves about 3% a day (the standard deviation of its daily
# log return), with no trend, every moment independent of the last (a random walk in log price, watched all the time: crypto trades every
# minute of every day). Real prices are not random walks: they have fat tails, calm and wild spells, and trends.
#  1. Leverage: the move that takes everything you put in is 1 / leverage (50x: 2%), before fees and the maintenance margin, which close the
#     position a little sooner (episode 70's convention; the same figure the fees calculator on aheadlearn.app/ig shows).
#  2. How often that coin comes 2% at you (against your side) at some moment within one day, starting from where you opened: exact for a
#     continuously watched driftless random walk (reflection principle), P = 2 * Phi(-a / sigma) with a = -ln(0.98) for a long and ln(1.02)
#     for a short; checked by simulation with a price every minute (a little lower, because a minute's checks miss some touches between them).
#  3. No memory: each day starts again from where you reopen, and the days are independent, so the chance on the day after a strike is the
#     same as on any day (checked by simulating pairs of days).
#  4. The month on screen: 30 days drawn with a fixed seed (strike = the day's walk touched -2%); how many strikes, which days, and how
#     often two days running are both struck. Plus the average over many months.
#  5. The lightning numbers are not ours: Guinness World Records ("Most lightning strikes survived": 7, Roy C. Sullivan, 1942-1977);
#     NWS ("How Dangerous is Lightning?", averages for 2009-2018): lifetime odds of being struck 1 in 15,300.
import math, random

def Phi(z): return 0.5 * (1 + math.erf(z / math.sqrt(2)))
sigma, L = 0.03, 50
move = 1 / L
print(f"1. {L}x: the move that takes the margin = 1/{L} = {move:.0%}  (100x: 1%, 25x: 4%, 10x: 10%)")

a_long, a_short = -math.log(1 - move), math.log(1 + move)
p_long, p_short = 2 * Phi(-a_long / sigma), 2 * Phi(-a_short / sigma)
print(f"2. comes {move:.0%} at you within a day (continuous, exact): long {p_long:.4f}, short {p_short:.4f}  -> about half the days")
for lv in (100, 25):
    d = 1 / lv; print(f"   for comparison, {lv}x ({d:.0%}): long {2 * Phi(math.log(1 - d) / sigma):.3f}")

def day(r, steps=1440):
    s = sigma / math.sqrt(steps); x = 0.0
    for _ in range(steps):
        x += r.gauss(0, s)
        if x <= -a_long: return True
    return False
r = random.Random(110); N = 20000
hits = [day(r) for _ in range(N)]
p_sim = sum(hits) / N
print(f"   simulation, a price every minute, {N:,} days: {p_sim:.4f}")

# 3. no memory: pairs of consecutive days (independent by construction of the walk; reopened each day at that day's price)
both = sum(1 for i in range(0, N - 1, 2) if hits[i] and hits[i + 1]); first = sum(1 for i in range(0, N - 1, 2) if hits[i])
print(f"3. struck again the next day, given struck today: {both / first:.3f}  (any day: {p_sim:.3f})")

# 4. one month on screen (a fixed seed), and the average month
def month(seed, steps=288):
    rr = random.Random(seed); return [day(rr, steps) for _ in range(30)]
SEED = 61                                   # picked from seeds 1-199: the first with 15 strikes (the average), 3-6 back-to-back pairs, no run over 3
m = month(SEED)
runs = sum(1 for i in range(29) if m[i] and m[i + 1])
print(f"4. the month on screen (seed {SEED}): {sum(m)} strikes in 30 days, days {[i + 1 for i, h in enumerate(m) if h]}")
print(f"   string for scene.js: {''.join('X' if h else '.' for h in m)}  ({runs} pairs of days struck back to back)")
print(f"   the average month: {30 * p_long:.1f} strikes in 30 days; two days running both struck: {p_long ** 2:.0%} of day pairs")

print(f"\nON SCREEN: 50x: a 2% move takes it all · an example coin that moves 3% a day, no trend: comes 2% at you within a day {p_long:.0%} of days")
print("SAID: 'a coin moving 3% a day comes 2% at you half the days'; 'a field that's hit every other day'")
print("Lightning (not ours): 7 strikes, 1942-1977 (Guinness); lifetime odds 1 in 15,300 (NWS, 2009-2018 averages)")
