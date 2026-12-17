# Don't Wash It (episode 78): every number said or shown that we worked out ourselves. Exact where possible, checked by simulation.
# Assumptions (also in the footnote): a team that wins half its games, game results independent of each other and of the shirt;
# a trading setting with no edge wins half its trades (target and stop the same distance away, fees left out), trades independent.
import random
from math import comb

R = random.Random(78)
N = 1_000_000

# 1. three wins in a row for a team that wins half its games ("one time in eight")
p = 0.5
exact3 = p ** 3
sim3 = sum(all(R.random() < p for _ in range(3)) for _ in range(N)) / N
print(f"three wins in a row at {p:.0%} a game: exact {exact3:.4f} = 1 in {1/exact3:.0f}  (simulated {sim3:.4f})")
# for comparison (not said): a team that wins 40% of its games (football has draws)
print(f"  at 40% a game: {0.4**3:.4f} = 1 in {1/0.4**3:.1f};  at 60%: {0.6**3:.3f} = 1 in {1/0.6**3:.1f}")

# 2. eight new shirts (eight fans), the next three games each: how many look lucky (won all three)?
k = 8
mean_lucky = k * exact3
p_atleast1 = 1 - (1 - exact3) ** k
p_exactly1 = comb(k, 1) * exact3 * (1 - exact3) ** (k - 1)
cnt = [0] * (k + 1)
for _ in range(200_000):
    c = sum(all(R.random() < p for _ in range(3)) for _ in range(k)); cnt[c] += 1
sim_mean = sum(i * n for i, n in enumerate(cnt)) / 200_000
print(f"eight shirts (or eight settings with no edge), three results each: on average {mean_lucky:.2f} win all three "
      f"(simulated {sim_mean:.3f}); at least one {p_atleast1:.1%} (sim {1 - cnt[0]/200_000:.1%}); exactly one {p_exactly1:.1%} (sim {cnt[1]/200_000:.1%})")

# 3. the one that won three in a row: its next trades are still coin flips (no edge carried forward)
nxt_w = nxt_n = 0; picked = 0
for _ in range(200_000):
    seq = [R.random() < p for _ in range(13)]
    if all(seq[:3]):
        picked += 1; nxt_w += sum(seq[3:]); nxt_n += 10
print(f"settings that won their first three trades ({picked} of 200,000 runs, {picked/200_000:.1%}): their next 10 trades win {nxt_w/nxt_n:.1%}")

# 4. (not said, for sources.md) the best of eight no-edge settings over ten trades looks good too
best = []
for _ in range(100_000):
    best.append(max(sum(R.random() < p for _ in range(10)) for _ in range(k)))
print(f"the best of eight no-edge settings over ten trades wins on average {sum(best)/len(best):.2f} of 10; "
      f"7 or more of 10: {sum(b >= 7 for b in best)/len(best):.1%}")
# 5. (not said) one shirt or one setting in eight looks lucky on the first three: the chance a given one does is 1 in 8 either way
print("same number on both sides: shirt 1 in 8, setting 1 in 8 (both 0.5^3 under the assumptions above)")
