# Episode 50, Everyone Else Is Winning: the numbers behind the picture (SKILL.md §0: our own sums, with their assumptions).
# 1. The friendship paradox, checked by simulation: a random network whose friend counts look like Facebook's in May 2011
#    (mean about 190, median 99: Ugander, Karrer, Backstrom & Marlow 2011). Nothing in the video depends on this; it only
#    shows that the paper's 92.7% and its "635" come out of the mechanism (the popular are counted again and again).
# 2. The feed example said in the video: you and a friend both win five trades in ten; you see all ten of yours, and of his only
#    what he posts. An example with stated assumptions, not data.
import numpy as np

def paradox(n=40000, mean=190.0, median=99.0, cap=5000, seed=50):
    """Configuration model: each person gets a lognormal friend count (median and mean as given, capped at Facebook's
    5,000), friendships are made by pairing 'stubs' at random. Returns the share of people with fewer friends than the
    average of their friends, the share with fewer than the median of their friends, the mean count, and the mean count
    of a friend (averaged over friendships)."""
    r = np.random.default_rng(seed)
    mu = np.log(median); sig = np.sqrt(2 * (np.log(mean) - mu))
    k = np.clip(np.round(r.lognormal(mu, sig, n)), 1, cap).astype(int)
    k = np.minimum(k, n - 1)
    if k.sum() % 2: k[0] += 1
    stubs = np.repeat(np.arange(n), k); r.shuffle(stubs)
    a, b = stubs[0::2], stubs[1::2]
    keep = a != b                                   # drop self-pairs (multi-edges are rare at this size and kept)
    a, b = a[keep], b[keep]
    deg = np.bincount(np.concatenate([a, b]), minlength=n)
    nb_sum = np.bincount(a, weights=deg[b], minlength=n) + np.bincount(b, weights=deg[a], minlength=n)
    has = deg > 0
    nb_mean = nb_sum[has] / deg[has]
    fewer_mean = np.mean(deg[has] < nb_mean)
    # median of friends' counts, for a sample of people (a full pass is slow in pure numpy)
    order = np.argsort(np.concatenate([a, b]), kind="stable")
    src = np.concatenate([a, b])[order]; dst = np.concatenate([b, a])[order]
    starts = np.searchsorted(src, np.arange(n)); ends = np.searchsorted(src, np.arange(n), side="right")
    idx = r.choice(np.flatnonzero(has), 4000, replace=False)
    fewer_med = np.mean([deg[i] < np.median(deg[dst[starts[i]:ends[i]]]) for i in idx])
    friend_mean = (deg[has] ** 2).sum() / deg[has].sum()   # the average friend count at the end of a random friendship
    return fewer_mean, fewer_med, deg[has].mean(), np.median(deg[has]), friend_mean

fm, fmed, m, md, f = paradox()
print(f"simulated network (lognormal friend counts, mean about 190, median 99): mean {m:.0f}, median {md:.0f}")
print(f"  fewer friends than the AVERAGE of their friends: {fm:.1%}   (Facebook, May 2011: 92.7%)")
print(f"  fewer friends than the MEDIAN of their friends:  {fmed:.1%}   (Facebook, May 2011: 83.6%)")
print(f"  average friend count of a friend (over friendships): {f:.0f}   (Facebook, May 2011: <k^2>/<k> = 635)")

# a party of 12: one popular guest knows everyone, the rest know two or three people. How many guests have fewer
# friends than their friends do, on average?  (the picture in the first seconds; no number from it is said)
party = {0: list(range(1, 12))}                       # guest 0 knows all 11 others
extra = [(1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 7), (7, 8), (8, 9), (9, 10), (10, 11), (11, 1)]
for g in range(1, 12): party[g] = [0]
for x, y in extra: party[x].append(y); party[y].append(x)
deg = {g: len(v) for g, v in party.items()}
fewer = sum(deg[g] < np.mean([deg[h] for h in v]) for g, v in party.items())
print(f"party of 12 (one guest knows everyone, the others know 3): {fewer} of 12 have fewer friends than their friends' average")

# 2. the feed example: both win 5 trades in 10
def seen_win_share(wins, losses, post_win, post_loss):
    w, l = wins * post_win, losses * post_loss
    return w / (w + l), w + l
mine, n_mine = seen_win_share(5, 5, 1.0, 1.0)      # you see every one of your own trades
his, n_his = seen_win_share(5, 5, 1.0, 0.0)        # he posts his wins and none of his losses (the example in the video)
print(f"you: you see {n_mine:.0f} trades, {mine:.0%} wins | him: you see {n_his:.0f} trades, {his:.0%} wins")
for pl in (0.2, 0.4):
    s, nn = seen_win_share(5, 5, 1.0, pl)
    print(f"  if he posts every win and {pl:.0%} of his losses: you see {nn:.0f} trades, {s:.0%} of them wins")
