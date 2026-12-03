# The Eighth Fold (episode 41): every number in the video, worked out. Run: python3 odds.py
# 1) Paper: each fold in half doubles the layers (and the thickness); the size halves every fold (alternating directions).
# 2) Doubling after every loss: stakes 1, 2, 4, ... ; what is lost, what is on the line, what is won.
# 3) How often a fair coin (a trade that wins half the time) gives at least one run of k tails (losses) within n flips: exact (Markov chain) and simulated.
import math, random

print("1) Paper")
t = 0.1                                   # mm, ordinary 80 g/m2 printer paper is about 0.1 mm thick (assumption)
w, h = 297.0, 210.0                       # A4 in mm
for n in range(1, 9):
    if w >= h: w /= 2
    else: h /= 2
    print(f"  fold {n}: {2**n:4d} layers, {2**n * t:5.1f} mm thick, about {max(w,h):5.1f} x {min(w,h):5.1f} mm")
print("  Baird's rule of thumb for alternating folds, n = 0.96 ln(w/t): letter paper 8.5 in wide, 0.1 mm thick ->", round(0.96 * math.log(215.9 / 0.1), 2), "folds")
print("  A4 after 7 folds: 128 layers, 12.8 mm thick on a piece about 26 x 19 mm; an eighth fold would bend a 12.8 mm block over about 13 mm")

print("\n2) Doubling after every loss (first trade = 1)")
for k in range(0, 9):
    lost, nxt = 2**k - 1, 2**k
    print(f"  after {k} losses: lost {lost:4d}, next trade {nxt:4d}, put on the line in all once it is placed {lost + nxt:4d}, a win now nets +1")
print("  After seven losses: lost 127, next trade 128 (128 times the first), 255 put on the line to win back 1")

print("\n3) At least one run of k losses within n trades that each win half the time (independent)")
def exact(p_loss, k, n):
    st = [1.0] + [0.0] * (k - 1); hit = 0.0          # st[j] = P(current losing run = j, no run of k yet)
    for _ in range(n):
        ns = [0.0] * k
        for j, pr in enumerate(st):
            ns[0] += pr * (1 - p_loss)
            if j + 1 == k: hit += pr * p_loss
            else: ns[j + 1] += pr * p_loss
        st = ns
    return hit
def sim(p_loss, k, n, N=100000, seed=41):
    r = random.Random(seed); c = 0
    for _ in range(N):
        run = 0
        for _ in range(n):
            if r.random() < p_loss:
                run += 1
                if run >= k: c += 1; break
            else: run = 0
    return c / N
for n in (50, 100, 128, 150, 200, 300, 500, 1000):
    print(f"  k=7, n={n:4d}: exact {exact(0.5, 7, n):.4f}   simulated {sim(0.5, 7, n):.4f}")
lo = next(n for n in range(1, 2000) if exact(0.5, 7, n) >= 0.5)
print("  smallest n where a run of 7 losses is more likely than not:", lo, f"({exact(0.5, 7, lo):.4f}; n-1: {exact(0.5, 7, lo - 1):.4f})")
print("  expected trades until the first run of 7 losses (fair coin): ", (1 - 0.5**7) / (0.5 * 0.5**7))
# the 200 flips drawn on screen: one fixed draw (seed) that has exactly one run of 7 tails, so the picture matches the sentence
def draw(seed):
    r = random.Random(seed); s = ''.join('T' if r.random() < 0.5 else 'H' for _ in range(200))
    runs = [len(x) for x in s.split('H') if x]; return s, runs
for seed in range(1, 400):
    s, runs = draw(seed)
    if max(runs) == 7 and runs.count(7) == 1:
        i = s.index('T' * 7); 
        if s[i + 7: i + 8] != 'T' and 60 < i < 150:
            print("\nscreen draw: seed", seed, "run of 7 tails at flips", i + 1, "to", i + 7, "| tails", s.count('T'), "heads", s.count('H'))
            print(" ", s); break
