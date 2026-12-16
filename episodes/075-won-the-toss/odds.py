# Won the Toss (episode 75): the numbers that are ours, worked out exactly and checked by simulation.
# The coin's lean itself is not ours: Bartoš et al., JASA 2025 (arXiv 2310.04153): 178,079 same-side landings in 350,757 caught flips.
import random
from math import comb, sqrt

# 1. The study's figure, for the board (not computed by us, only divided): the side that started face up landed face up 50.8% of the time.
same, flips = 178079, 350757
print(f"study: {same:,} of {flips:,} flips landed on the starting side = {same / flips:.4f} ({same / flips:.1%})")

# 2. Twenty trades, each a fair coin flip (no edge, a win pays what a loss costs): how often 12 or more wins?
def p_at_least(k, n, p=0.5):
    return sum(comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(k, n + 1))
exact = p_at_least(12, 20)
print(f"fair coin, 20 flips, 12+ wins: exact {sum(comb(20, j) for j in range(12, 21)):,} / {2 ** 20:,} = {exact:.4f} ({exact:.1%}): one time in four")
r = random.Random(75); N = 1_000_000
sim = sum(sum(r.random() < 0.5 for _ in range(20)) >= 12 for _ in range(N)) / N
print(f"  simulated ({N:,} runs of 20): {sim:.4f}")

# 3. A coin with the study's lean (50.8%) looks almost the same over 20 flips: 20 flips can't tell a real lean from none.
lean = same / flips
print(f"coin with the study's lean ({lean:.3f}), 20 flips, 12+ on the starting side: {p_at_least(12, 20, lean):.1%} (a fair coin: {exact:.1%})")
# For scale only (not said): flips needed before a lean of 0.8 points sits two standard errors away from 50% (normal approximation).
n95 = (1.96 * 0.5 / (lean - 0.5)) ** 2
print(f"flips needed for the lean to be 1.96 standard errors from 50%: about {n95:,.0f} (and about {((1.96 + 0.84) * 0.5 / (lean - 0.5)) ** 2:,.0f} to see it 8 times in 10)")

# 3b. "luck in 20 = ±11": one standard deviation of the win rate over 20 fair flips, in percentage points (the board and the screen)
print(f"win rate over 20 fair flips: 50% ± {100 * sqrt(0.25 / 20):.1f} points (one standard deviation); the coin's lean is {100 * (lean - 0.5):.1f} points")

# 4. The picture of a hundred fair coins, twenty flips each: about a quarter end on 12 or more. One fixed draw for the screen, chosen to show 25.
def draw(seed):
    rr = random.Random(seed); return [sum(rr.random() < 0.5 for _ in range(20)) for _ in range(100)]
seed = next(s for s in range(1000) if sum(w >= 12 for w in draw(s)) == 25)
wins = draw(seed)
print(f"100 fair coins x 20 flips (seed {seed}): {sum(w >= 12 for w in wins)} end on 12+ wins; best {max(wins)}, worst {min(wins)}")
print("  12+ at positions:", [i for i, w in enumerate(wins) if w >= 12])
print("  wins per coin:", wins)

# 5. Your twenty trades on the board: one fixed sequence with 12 wins and 8 losses (an example, not a real record).
SEQ = "WWWLWWLWWLLWLWWLWLLW"
assert len(SEQ) == 20 and SEQ.count("W") == 12
print("your 20 trades:", SEQ, f"= {SEQ.count('W')} wins, {SEQ.count('L')} losses, {SEQ.count('W') / 20:.0%}")
