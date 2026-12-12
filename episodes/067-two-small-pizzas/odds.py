# Two Small Pizzas (episode 67): the numbers said and shown, worked out exactly and checked by simulation.
# 1. Pizza: one 18-inch against two 12-inch (area = pi x radius squared).
# 2. Swings: up x% then down x% (or down then up) leaves (1 + x)(1 - x) = 1 - x squared: the loss is the swing times the swing.
# 3. Cross-check (not said): a price with no trend (each day up or down by the same % with equal chance, average daily move exactly 0)
#    still ends lower in the typical (median) case, because every up-and-down pair loses x squared; the mean stays where it started.
import math, random
r18, r12 = 9, 6
a18, a12 = math.pi * r18 ** 2, math.pi * r12 ** 2
print(f"18-inch: {a18:.1f} sq in | two 12-inch: {2 * a12:.1f} sq in | the big one has {a18 - 2 * a12:.1f} sq in more ({a18 / (2 * a12) - 1:.1%} more)")
print(f"width x{18 / 12:.2f} -> pizza x{a18 / a12:.2f}; twice the width -> x{(math.pi * 12 ** 2) / (math.pi * 6 ** 2):.0f} the pizza")
for x in (0.10, 0.20, 0.50):
    up_down, down_up = (1 + x) * (1 - x), (1 - x) * (1 + x)
    print(f"swing {x:.0%} each way: up then down {up_down:.4f}, down then up {down_up:.4f} -> loss {1 - up_down:.2%} = {x:.2f}^2; average of the two moves {(x - x) / 2:.0%}; slice on the money pizza {360 * (1 - up_down):.1f} degrees")
print(f"twice the swing, loss x{(0.2 ** 2) / (0.1 ** 2):.0f}")
# 3. no trend, +-5% a day, 100 days: exact median (50 up, 50 down) and a simulation of mean and median
x, n = 0.05, 100
print(f"+-{x:.0%} a day, {n} days, 50 up and 50 down in any order: {((1 + x) * (1 - x)) ** (n // 2):.4f} of the start")
rnd = random.Random(67); ends = []
for _ in range(200000):
    v = 1.0
    for _ in range(n): v *= (1 + x) if rnd.random() < 0.5 else (1 - x)
    ends.append(v)
ends.sort(); mean = sum(ends) / len(ends)
print(f"simulated (200,000 runs): mean {mean:.4f} (the average move is 0), median {ends[len(ends) // 2]:.4f}, ended below the start {sum(e < 1 for e in ends) / len(ends):.1%}")
