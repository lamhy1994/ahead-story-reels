# Episode 89, Double Bust: the numbers behind the script (SKILL.md §0: exact where possible, checked by simulation).
#
# 1) Blackjack, "copy his every move": the player draws by the dealer's rule (hit to 16, stand on every 17), never doubles, splits,
#    surrenders or takes insurance. Infinite deck (each rank 1/13, ten-valued cards 4/13). A natural pays 3 to 2; natural against natural
#    pushes; a dealer natural beats any other hand. The player acts first, so a player bust loses even if the dealer then busts.
#    Published figures for this strategy: Baldwin, Cantey, Maisel & McDermott (JASA 1956) -5.6%, Thorp -5.73% (both via Las Vegas Advisor,
#    Question of the Day, 7 Dec 2011, which also gives "about 8%" for the double bust and about 2.3% back for the 3:2 natural);
#    Cornell (Math Explorers' Club, Blackjack) and Duke: "about 6%". This script works it out for an infinite deck.
#
# 2) Trading, "ten times leverage on a coin moving three percent a day": the price is a random walk with no trend (log price: Brownian
#    motion, 3% standard deviation a day, no drift), watched all the time (crypto trades every minute of every day). At 10x the margin is
#    gone after a dip of 10% (S <= 0.9 * entry; maintenance margin, fees and funding left out). "A month you call right" = the price
#    ends 30 days later above the entry. Question: of those months, how many touched -10% on the way (the 10x long was liquidated)?
#    Exact by the reflection principle: P(min <= b and end >= 0) = P(end <= 2b) for driftless Brownian motion, so the share is
#    Phi(2b / (s sqrt T)) / Phi(0) with b = ln 0.9. Checked by simulation (5-minute steps, with the Brownian-bridge chance of touching the
#    line between two steps), and with two variants: no trend in the price itself (a martingale: log drift -s^2/2) and a liquidation at
#    -9.5% (a 0.5% maintenance margin).
from fractions import Fraction as F
from functools import lru_cache
import math, random

# ---------- 1) blackjack, mimic the dealer, infinite deck
CARD = {v: F(1, 13) for v in range(1, 10)}; CARD[10] = F(4, 13)          # 1 = ace

@lru_cache(None)
def finish(total, soft):
    """Distribution of the final total of a hand that draws to 17 (stands on soft 17), from (hard total, has a usable ace)."""
    best = total + 10 if soft and total + 10 <= 21 else total
    if best >= 17: return {best: F(1)}
    out = {}
    for v, p in CARD.items():
        t = total + v; s = soft or v == 1
        if t > 21: out['bust'] = out.get('bust', 0) + p; continue
        for k, q in finish(t, s).items(): out[k] = out.get(k, 0) + p * q
    return out

def hand():
    out = {}
    for a, pa in CARD.items():
        for b, pb in CARD.items():
            p = pa * pb
            if {a, b} == {1, 10}: out['BJ'] = out.get('BJ', 0) + p; continue
            for k, q in finish(a + b, a == 1 or b == 1).items(): out[k] = out.get(k, 0) + p * q
    return out

D = hand()                                    # the dealer's final hand; the player's is the same distribution, drawn independently
assert sum(D.values()) == 1
ev = F(0); double_bust = F(0)
for pk, pp in D.items():
    for dk, dp in D.items():
        p = pp * dp
        if pk == 'BJ': ev += p * (0 if dk == 'BJ' else F(3, 2))
        elif dk == 'BJ': ev -= p
        elif pk == 'bust': ev -= p; double_bust += p if dk == 'bust' else 0      # the player acts first: a bust loses, whatever the dealer does
        elif dk == 'bust': ev += p
        else: ev += p * (1 if pk > dk else -1 if pk < dk else 0)
print("dealer's final hand (infinite deck, stands on all 17s):", {k: f"{float(v) * 100:.1f}%" for k, v in sorted(D.items(), key=lambda kv: str(kv[0]))})
print(f"copy the dealer: {float(ev) * 100:+.2f}% a hand  (both bust {float(double_bust) * 100:.1f}% of hands; "
      f"natural bonus {float(D['BJ'] * (1 - D['BJ']) * F(3, 2) - D['BJ'] * (1 - D['BJ'])) * 100:+.1f} points over even money)")
print(f"  -> 'almost six cents a dollar' (published: -5.6%, -5.73%, 'about 6%')")

random.seed(89)
def sim_bj(n=400_000):                                                        # a quick check of the exact value
    def draw(): r = random.randrange(13) + 1; return 10 if r >= 10 else r
    def play():
        cards = [draw(), draw()]
        if sorted(cards) == [1, 10]: return 'BJ'
        while True:
            t = sum(cards); best = t + 10 if 1 in cards and t + 10 <= 21 else t
            if best >= 17: return best if best <= 21 else 'bust'
            cards.append(draw())
    tot = 0.0
    for _ in range(n):
        a, b = play(), play()
        if a == 'BJ': tot += 0 if b == 'BJ' else 1.5
        elif b == 'BJ': tot -= 1
        elif a == 'bust': tot -= 1
        elif b == 'bust': tot += 1
        else: tot += (a > b) - (a < b)
    return tot / n
print(f"  simulation, {400_000:,} hands: {sim_bj() * 100:+.2f}%")

# ---------- 2) trading: 10x on a coin moving 3% a day, no trend, a month of 30 days
s, T = 0.03, 30.0
Phi = lambda x: 0.5 * (1 + math.erf(x / math.sqrt(2)))
def exact(dip):
    b = math.log(1 - dip); sd = s * math.sqrt(T)
    up = 0.5                                                                    # driftless log price: half the months end up
    out_and_up = Phi(2 * b / sd)                                                # reflection principle
    touch = 2 * Phi(b / sd)
    return touch, out_and_up, out_and_up / up
for dip in (0.10, 0.095):
    touch, both, share = exact(dip)
    print(f"exact, liquidation at -{dip * 100:.1f}%: touched within the month {touch * 100:.1f}%; touched and still ended up {both * 100:.1f}% of months; "
          f"share of the up months {share * 100:.1f}%")

def sim(dip, drift=0.0, paths=40_000, steps_per_day=288, seed=1):
    rnd = random.Random(seed); n = int(T * steps_per_day); dt = 1 / steps_per_day; sd = s * math.sqrt(dt); b = math.log(1 - dip)
    up = out_up = 0
    for _ in range(paths):
        x = 0.0; out = False
        for _ in range(n):
            y = x + drift * dt + rnd.gauss(0, sd)
            if not out:
                if y <= b: out = True
                else:                                                           # Brownian-bridge chance of touching b between two steps
                    pr = math.exp(-2 * (x - b) * (y - b) / (sd * sd))
                    if rnd.random() < pr: out = True
            x = y
        if x > 0:
            up += 1; out_up += out
    return up / paths, out_up / up

try:
    import numpy as np
    def sim_np(dip, drift=0.0, paths=200_000, steps_per_day=288, seed=1, chunk=20_000):
        g = np.random.default_rng(seed); n = int(T * steps_per_day); dt = 1 / steps_per_day; sd = s * math.sqrt(dt); b = math.log(1 - dip)
        up = out_up = 0
        for _ in range(paths // chunk):
            x = np.zeros(chunk); out = np.zeros(chunk, bool)
            for _ in range(n):
                y = x + drift * dt + g.normal(0, sd, chunk)
                pr = np.where((x > b) & (y > b), np.exp(-2 * (x - b) * (y - b) / (sd * sd)), 1.0)
                out |= (y <= b) | (g.random(chunk) < pr)
                x = y
            m = x > 0; up += m.sum(); out_up += (out & m).sum()
        return up / paths, out_up / up
    runner, label = sim_np, "numpy, 200,000 paths"
except ImportError:
    runner, label = sim, "pure Python, 40,000 paths"

for dip, drift, name in ((0.10, 0.0, "no trend in the log price"), (0.10, -s * s / 2, "no trend in the price (martingale)"), (0.095, 0.0, "liquidation at -9.5%")):
    up, share = runner(dip, drift)
    print(f"simulation ({label}, 5-minute steps), {name}: up months {up * 100:.1f}%, of which liquidated on the way {share * 100:.1f}%")
print("  -> 'of the months you call right, one in five took you out first'")
