# Episode 116 (One Week of Fifty-Two): the numbers said or shown, worked out here (exact where possible, checked by simulation).
# 1) Football: two EQUAL teams, goals at random (a Poisson process, each team scoring at the same rate, m goals a game in total).
#    Given that one side scores the first goal, how often does it win, draw, lose? (Haigh, "On the ball", Plus Magazine, May 2002:
#    W = 0.717 at m = 2.0 down to 0.646 at m = 3.4; draws about 1/5.) Real data: the team scoring first won "just below 70%" in
#    92 top divisions, 2015-2019 (CIES Football Observatory, Weekly Post 293, 27 Apr 2020); 66.31 / 20.70 / 12.99% in the Chinese
#    Super League 2014-18 (Liu et al., Frontiers in Psychology 2021).
# 2) Trading: a year of 52 weekly results that are independent and average zero (no edge). Given a winning first week, how often is
#    the whole year up? Exact for normal weeks: 1/2 + arcsin(1/sqrt(52))/pi. Checked by simulation with normal and fat-tailed weeks,
#    and with weeks made of 10 trades of random size.
import math, random
from math import exp, factorial

def i0(x, terms=60):                      # modified Bessel I0: P(two iid Poisson(mu) are equal) = exp(-2mu) I0(2mu)
    return sum((x / 2) ** (2 * k) / factorial(k) ** 2 for k in range(terms))
def pois(k, mu): return exp(-mu) * mu ** k / factorial(k)
def first_scorer(m, n=20000):
    """Exact (numerical integral over the time of the first goal). Returns (win, draw, lose) for the side that scored first."""
    W = D = L = 0.0; Z = 1 - exp(-m)      # condition on at least one goal
    for i in range(n):
        t = (i + 0.5) / n                 # time of the first goal, as a share of the match
        dens = m * exp(-m * t) / Z / n
        mu = m / 2 * (1 - t)              # each side's expected goals in the time left
        pd = sum(pois(k, mu) * pois(k + 1, mu) for k in range(40))          # the other side scores exactly one more: draw
        pe = exp(-2 * mu) * i0(2 * mu)                                        # equal numbers after the first goal: the first scorer wins by one
        pw = pe + (1 - pe) / 2                                                # ahead after the first goal unless the other side outscores it by 1+
        pl = 1 - pw - pd
        W += dens * pw; D += dens * pd; L += dens * pl
    return W, D, L
def sim_first(m, n=400000, rr=random.Random(116)):
    w = d = l = k = 0
    for _ in range(n):
        g = []
        t = rr.expovariate(m)
        while t < 1: g.append(rr.random() < 0.5); t += rr.expovariate(m)
        if not g: continue
        k += 1; a = sum(g); b = len(g) - a; f = g[0]
        mine, other = (a, b) if f else (b, a)
        if mine > other: w += 1
        elif mine == other: d += 1
        else: l += 1
    return w / k, d / k, l / k

print("1) Two equal teams, random goals: the side that scores first  (win / draw / lose)")
for m in (2.0, 2.5, 2.7, 3.0, 3.4):
    W, D, L = first_scorer(m); sw, sd, sl = sim_first(m, 200000)
    print(f"   {m:.1f} goals a game: exact {W:.3f} / {D:.3f} / {L:.3f}   simulated {sw:.3f} / {sd:.3f} / {sl:.3f}   one goal = {1/m:.2f} of the goals")
print("   Haigh 2002 (Plus): W 0.717 at m=2.0, 0.646 at m=3.4; draws about 1/5 -> 'about two in three'")

print("\n2) A year of 52 independent weeks that average zero (no edge)")
rho = 1 / math.sqrt(52)
p = 0.5 + math.asin(rho) / math.pi
print(f"   exact (normal weeks): P(year up | first week up) = {p:.4f}; P(year up | first week down) = {1 - p:.4f}")
print(f"   (a match with ~3 goals: the first goal is ~1/3 of the score; a week is 1/52 of the year: correlation with the total {rho:.3f})")
def sim_year(draw, n=300000, rr=random.Random(52)):
    up_up = up = dn_up = dn = 0
    for _ in range(n):
        w = [draw(rr) for _ in range(52)]; y = sum(w) > 0
        if w[0] > 0: up += 1; up_up += y
        elif w[0] < 0: dn += 1; dn_up += y
    return up_up / up, dn_up / dn
norm = lambda rr: rr.gauss(0, 1)
def tdist(rr, nu=3):                       # fat tails (Student t, 3 degrees of freedom)
    z = rr.gauss(0, 1); c = sum(rr.gauss(0, 1) ** 2 for _ in range(nu)); return z / math.sqrt(c / nu)
def trades(rr):                             # a week = 10 trades, each a coin flip with a random size (exponential), no edge
    return sum((1 if rr.random() < 0.5 else -1) * rr.expovariate(1) for _ in range(10))
for nm, f in (("normal weeks", norm), ("fat-tailed weeks (t, 3 df)", tdist), ("weeks of 10 coin-flip trades of random size", trades)):
    a, b = sim_year(f, 120000)
    print(f"   simulated, {nm}: after a winning first week {a:.3f}, after a losing one {b:.3f}")

print("\n   for comparison, a trader WITH an edge (years up 60% of the time, normal weeks):")
mu = 0.2533 / math.sqrt(52)                 # weekly mean so that P(year up) = 0.60: 52*mu / sqrt(52) = 0.2533
def edge(rr): return rr.gauss(mu, 1)
a, b = sim_year(edge, 120000)
print(f"   simulated: after a winning first week {a:.3f}, after a losing one {b:.3f} (unconditional 0.60)")
