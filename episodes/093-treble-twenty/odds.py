# odds.py for episode 93, The Treble Twenty. Every number the video says or shows that is not quoted from a source is worked out here.
# Run: python3 odds.py   (numpy + scipy; about 20 s)
#
# 1. Darts. The board from the British Darts Organisation rules as Tibshirani, Price & Taylor give it ("A statistician plays darts",
#    JRSS A 174(1), 2011, Appendix A.1): centre to the double bull wire 6.35 mm, single bull 15.9, treble ring 99-107, double ring 162-170.
#    Numbers clockwise from the top: 20 1 18 4 13 6 10 15 2 17 3 19 7 16 8 11 14 9 12 5. A throw lands at (aim + noise), the noise a round
#    normal spread with standard deviation sigma on each axis (the paper's simple model). Expected score = the score map convolved with
#    that spread (FFT on a 0.5 mm grid), read at the aim point. Checked against the paper: a dart landing at random on the board averages
#    370619.8075 / 28900 = 12.82 (the paper's own figure); the best aim leaves the treble 20 for the treble 19 near sigma 16.4 mm (the paper:
#    "a single jump at sigma = 16.4"); at 60 mm, aiming at the treble 20 averages 10.25 (Kendall in The Conversation, after Tibshirani:
#    "A poor player aiming for treble 20 would average 10.2 points per throw, worse than the 12.8 points from just throwing randomly").
#    "A finger's width": the treble 20 bed is 18 degrees wide; at its middle (103 mm out) half of it is 103 sin 9 = 16.1 mm, so a miss of
#    about 1.6 cm sideways from its centre is in the 1 or the 5. "Stray less than a finger's width" = a spread (sd) under the paper's 16.4 mm.
# 2. The top. A sell order at your best guess of the top, where "best guess" means as likely to be too high as too low (the median of where
#    the top lands). Then the top is below the order half the time, whatever the shape of the miss: the price turns before the order fills.
#    Example for the footnote (not said in the video): the guess is +20%, the top lands around it with a normal spread of 5 points, and when
#    the order is missed the price falls back to where you bought. Aim at +20%: sold 1 time in 2, +10% on average; aim at +15% (one usual
#    miss lower): sold 84 times in 100, +12.6% on average. Checked by simulation.
import numpy as np
from math import erf, sqrt
from scipy.signal import fftconvolve

ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]
R_DB, R_SB, R_T1, R_T2, R_D1, R_D2 = 6.35, 15.9, 99, 107, 162, 170
def score(x, y):
    r = np.hypot(x, y); th = (np.degrees(np.arctan2(x, y)) + 9) % 360
    seg = np.array(ORDER)[(th // 18).astype(int) % 20]
    s = np.where(r <= R_DB, 50, np.where(r <= R_SB, 25, seg))
    s = np.where((r > R_T1) & (r <= R_T2), 3 * seg, s); s = np.where((r > R_D1) & (r <= R_D2), 2 * seg, s)
    return np.where(r > R_D2, 0, s).astype(float)
h = 0.5; L = 400; ax = np.arange(-L, L + h, h); X, Y = np.meshgrid(ax, ax); S = score(X, Y)
def emap(sig):
    k = np.arange(-4 * sig, 4 * sig + h, h); KX, KY = np.meshgrid(k, k); G = np.exp(-(KX ** 2 + KY ** 2) / (2 * sig ** 2)); G /= G.sum()
    return fftconvolve(S, G, mode="same")
at = lambda E, x, y: E[int(round((y + L) / h)), int(round((x + L) / h))]
T20 = (0.0, 103.0)

if __name__ == "__main__":
    inb = np.hypot(X, Y) <= R_D2
    print(f"a dart landing at random on the board: {S[inb].mean():.2f} a dart (paper: 12.82)")
    print(f"half the treble 20 bed at 103 mm: {103 * np.sin(np.radians(9)):.1f} mm")
    for sig in (5, 10, 16.4, 26.9, 40, 60, 64.6):
        E = emap(sig); m = np.hypot(X, Y) <= 200; i = np.argmax(np.where(m, E, -1))
        print(f"spread {sig:5.1f} mm: aim treble 20 {at(E, *T20):5.2f} | aim bull {at(E, 0, 0):5.2f} | best {E.flat[i]:5.2f} at ({X.flat[i]:6.1f}, {Y.flat[i]:6.1f}) mm")
    # simulation check at 60 mm: 200,000 darts aimed at the treble 20, and 200,000 landing uniformly on the board
    rg = np.random.default_rng(93); n = 200_000
    xs, ys = rg.normal(T20[0], 60, n), rg.normal(T20[1], 60, n); sc = score(xs, ys)
    print(f"simulated, 60 mm at the treble 20: {sc.mean():.2f} a dart; in the 20's slice (any ring): {np.mean(np.isin(score(xs, ys) / np.maximum(1, 1), [20, 40, 60]) & (np.hypot(xs, ys) > R_SB)):.0%}; off the board {np.mean(np.hypot(xs, ys) > R_D2):.0%}")
    tt = rg.uniform(0, 2 * np.pi, n); rr = R_D2 * np.sqrt(rg.uniform(0, 1, n)); print(f"simulated, random on the board: {score(rr * np.sin(tt), rr * np.cos(tt)).mean():.2f} a dart")
    for sig in (10, 16.4):
        xs, ys = rg.normal(T20[0], sig, n), rg.normal(T20[1], sig, n); print(f"simulated, {sig} mm at the treble 20: in the treble 20 bed {np.mean(score(xs, ys) == 60):.0%}, average {score(xs, ys).mean():.1f}")
    xs, ys = rg.normal(T20[0], 60, n), rg.normal(T20[1], 60, n); print(f"simulated, 60 mm at the treble 20: in the treble 20 bed {np.mean(score(xs, ys) == 60):.1%}")
    # the top: a best guess is a coin flip; the footnote example
    Phi = lambda z: 0.5 * (1 + erf(z / sqrt(2)))
    for aim in (20, 15, 10):
        p = 1 - Phi((aim - 20) / 5); print(f"top ~ N(+20%, 5): sell order at +{aim}%: filled {p:.0%}, average +{aim * p:.1f}% (a miss falls back to +0%)")
    tops = rg.normal(20, 5, n); print(f"simulated: order at the guess filled {np.mean(tops >= 20):.1%}; order at +15% filled {np.mean(tops >= 15):.1%}, average +{np.mean(np.where(tops >= 15, 15, 0)):.2f}%")
    tops2 = 20 + rg.laplace(0, 4, n); print(f"any symmetric miss (Laplace): order at the guess filled {np.mean(tops2 >= 20):.1%}")
