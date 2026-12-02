# The Twin Chart (episode 40): every number we worked out ourselves, exact where possible and checked by simulation.
# Run from the episode folder: python3 odds.py   (writes web/charts.js, the hundred charts the video shows)
# Assumptions: birthdays fall on 365 equally likely days (no 29 February; real birthdays are a little uneven, which only raises the chance of a match).
# Charts: each "coin" is a pure coin-flip walk (heads: up one step, tails: down one step), 60 days that we compare and 31 days that come next.
# "Alike" = the correlation of the two price lines over the 60 days is above 0.9 (what a lookalike overlay shows); "the same way" = both ended
# the next 31 days higher, or both lower (31 steps of one, so a walk never ends exactly flat).
import json, random
from fractions import Fraction
import numpy as np

def p_match(n, d=365):                                   # P(at least two of n people share a birthday), exact
    q = Fraction(1)
    for k in range(n): q *= Fraction(d - k, d)
    return 1 - q
pairs = lambda n: n * (n - 1) // 2
def sim_bday(n, N=200000, seed=1):
    r = np.random.default_rng(seed); b = r.integers(0, 365, size=(N, n)); b.sort(axis=1)
    return float(np.mean(np.any(b[:, 1:] == b[:, :-1], axis=1)))
print(f"23 people (22 players and a referee): {pairs(23)} pairs; at least one shared birthday {float(p_match(23)):.2%} exact, {sim_bday(23):.2%} simulated")
print(f"  the 22 players alone: {float(p_match(22)):.2%};  someone sharing YOUR birthday among 22 others: {1 - (364 / 365) ** 22:.1%} (the paradox is about any pair)")
print(f"  32 squads of 23: about {32 * float(p_match(23)):.1f} squads expected with a shared birthday (BBC counted 16 at the 2014 World Cup)")
print(f"100 coins on a watchlist: {pairs(100):,} pairs of charts")

L, F, N = 60, 31, 100
def draw(seed):
    r = np.random.default_rng(seed)
    steps = r.integers(0, 2, size=(N, L + F)) * 2 - 1
    return np.concatenate([np.zeros((N, 1), int), np.cumsum(steps, axis=1)], axis=1)    # N walks, L + F + 1 points
def twins(W, thr=0.9):
    C = np.corrcoef(W[:, :L + 1]); iu = np.triu_indices(N, 1); c = C[iu]; k = c > thr
    i, j = iu[0][k], iu[1][k]; nxt = W[:, L + F] - W[:, L]
    return list(zip(i.tolist(), j.tolist(), c[k].tolist(), (nxt[i] * nxt[j] > 0).tolist()))
runs = [twins(draw(s)) for s in range(2000)]
cnt = np.array([len(t) for t in runs]); same = sum(sum(x[3] for x in t) for t in runs); tot = int(cnt.sum())
print(f"twin pairs (over 90% alike) among 100 coin-flip charts, 2,000 draws: mean {cnt.mean():.1f}, median {np.median(cnt):.0f}, middle half {np.percentile(cnt, 25):.0f}-{np.percentile(cnt, 75):.0f}")
print(f"  what came next (31 days): the same way {same / tot:.1%} of {tot:,} twin pairs")
for thr in (0.8, 0.95):
    c2 = [len(twins(draw(s), thr)) for s in range(300)]
    print(f"  (over {thr:.0%} alike: mean {np.mean(c2):.1f} pairs)")
# a cross-check without numpy's corrcoef: plain Python on a few draws
def corr(a, b):
    ma, mb = sum(a) / len(a), sum(b) / len(b)
    sa = sum((x - ma) ** 2 for x in a) ** 0.5; sb = sum((y - mb) ** 2 for y in b) ** 0.5
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / (sa * sb) if sa and sb else 0.0
chk = []
for s in range(5):
    W = draw(s).tolist(); chk.append(sum(1 for i in range(N) for j in range(i + 1, N) if corr(W[i][:L + 1], W[j][:L + 1]) > 0.9) == len(runs[s]))
print("  plain-Python check of the first 5 draws:", "OK" if all(chk) else "MISMATCH")

# the draw the video shows: about thirty twins, the same way about half the time, one clear pair to overlay
best = None
for s in range(2000):
    t = runs[s]; n = len(t); sm = sum(x[3] for x in t)
    if 29 <= n <= 31 and abs(2 * sm - n) <= 1 and max(x[2] for x in t) >= 0.965:
        best = s; break
W = draw(best); t = twins(W)
def shape_gap(i, j):                                     # how different two charts look when each is drawn in its own box (min-max scaled), as on screen
    a, b = W[i, :L + 1].astype(float), W[j, :L + 1].astype(float); a = (a - a.min()) / max(1, a.max() - a.min()); b = (b - b.min()) / max(1, b.max() - b.min())
    return float(np.abs(a - b).max())
top = min(t, key=lambda x: shape_gap(x[0], x[1]))       # the twin pair that looks most alike: the one the video overlays
print(f"shown: draw {best}: {len(t)} twin pairs, {sum(x[3] for x in t)} went the same way; overlay pair {top[0]}-{top[1]} at {top[2]:.3f}, largest gap {shape_gap(top[0], top[1]):.2f} of the box ({'same' if top[3] else 'opposite'} way next)")
out = {"seed": best, "L": L, "F": F, "walks": W.tolist(), "twins": [[i, j, round(c, 3), int(sm)] for i, j, c, sm in t], "top": [top[0], top[1]], "topc": round(top[2], 3),
       "mean": round(float(cnt.mean()), 1), "same": round(same / tot, 3)}
open("web/charts.js", "w").write("// written by odds.py: a hundred coin-flip charts and their twin pairs (episode 40)\nexport const CH = " + json.dumps(out, separators=(",", ":")) + ";\n")
print("web/charts.js written")
