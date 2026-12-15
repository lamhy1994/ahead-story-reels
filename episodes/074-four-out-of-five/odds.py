# Four Out of Five (episode 74): our own sums, exact where possible and checked by simulation.
# 1. The slip. An example, not a real fixture list: five teams on one betting slip (an accumulator), each one winning its game
#    8 times in 10, independently. The slip pays only if all five win. How often does it pay, how often does it lose by exactly one
#    team, and how often by two or more?
# 2. The trade. An example, not a real strategy: a trade with three legs that must all come in (the direction, the timing, and a stop
#    the wicks don't reach), each one right 7 times in 10, independently. How often do all three hold, and how often is exactly one wrong?
# 3. The marbles (Bar-Hillel 1973, in Tversky & Kahneman, Science 1974): a red marble seven times in a row from a bag that is 90% red,
#    against one red from a bag that is half red. Most people bet on the seven in a row.
import random
from fractions import Fraction
from math import comb

def legs(n, p):
    """P(all n legs come in), P(exactly one fails), P(two or more fail) for n independent legs that each come in with probability p."""
    p = Fraction(p); q = 1 - p
    allin = p ** n; one = comb(n, 1) * p ** (n - 1) * q
    return allin, one, 1 - allin - one

def sim(n, p, N=400_000, seed=74):
    r = random.Random(seed); c = [0, 0, 0]
    for _ in range(N):
        miss = sum(r.random() >= p for _ in range(n)); c[min(miss, 2)] += 1
    return [x / N for x in c]

for name, n, p in (("slip: 5 teams, each wins 8 in 10", 5, Fraction(8, 10)), ("trade: 3 legs, each right 7 in 10", 3, Fraction(7, 10))):
    a, o, m = legs(n, p); s = sim(n, float(p))
    print(f"{name}: all come in {float(a):.4f} (1 in {1 / float(a):.2f}); exactly one fails {float(o):.4f}; two or more fail {float(m):.4f}")
    print(f"   of the losses, lost by exactly one: {float(o / (1 - a)):.3f}; sim: {s[0]:.4f} / {s[1]:.4f} / {s[2]:.4f}")
    print(f"   exactly one fails is likelier than all coming in: {o > a} ({float(o):.3f} vs {float(a):.3f})")

# what one leg alone looks like, and how fast the chain falls
for n in range(1, 8): print(f"   {n} teams at 8 in 10: all win {float(Fraction(8, 10) ** n):.3f}")
print(f"marbles: seven reds from a 90% bag {0.9 ** 7:.3f} vs one red from a 50% bag 0.500; at least one red in seven from a 10% bag {1 - 0.9 ** 7:.3f}")
