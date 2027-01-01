# Signs Point to Yes (episode 118): the numbers on screen, exact (fractions) and checked by simulation.
# Assumptions: the Magic 8 Ball's die shows each of its 20 faces equally often (10 yes, 5 "ask again", 5 no: Wikipedia, Mental Floss, Toytales,
# UCSD Math 180A); "sources that know nothing" each answer yes or no at random, half and half, independently of each other.
import random
from fractions import Fraction as F

YES, NEUTRAL, NO = 10, 5, 5
FACES = YES + NEUTRAL + NO

# 1. The ball, asked again whenever it says "ask again" (its own instruction), until it gives a yes or a no.
p_yes_ends = F(YES, YES + NO)                       # the neutral faces only postpone the answer
print(f"one shake: yes {F(YES, FACES)} = {YES / FACES:.1%}, no {F(NO, FACES)}, ask again {F(NEUTRAL, FACES)}")
print(f"asked again when it says so, it ends on yes {p_yes_ends} = {float(p_yes_ends):.1%} (yes twice as often as no)")

# 2. Asking until you hear a yes, at most n times, when each answer is a coin flip (a yes half the time).
def search_ends_yes(n, p=F(1, 2)):
    return 1 - (1 - p) ** n
for n in (1, 2, 3, 4, 5, 10):
    e = search_ends_yes(n); print(f"up to {n:>2} sources that know nothing: the search ends on a yes {e} = {float(e):.2%}")

# the ball itself, shaken up to 5 times until it says yes (any non-yes face, neutral or no, means shake again): a yes is half the faces
print(f"the ball shaken up to 5 times for a yes: {search_ends_yes(5, F(YES, FACES))} = {float(search_ends_yes(5, F(YES, FACES))):.2%} (the same 31 in 32)")
print(f"asks needed on average for the first yes at a coin's odds: {1 / F(1, 2)}")

# simulations
r = random.Random(118)
N = 400_000
def shake():
    f = r.randrange(FACES); return "yes" if f < YES else ("again" if f < YES + NEUTRAL else "no")
def ball_until_answer():
    while True:
        a = shake()
        if a != "again": return a
sim_ball = sum(ball_until_answer() == "yes" for _ in range(N)) / N
def search(n):
    return any(r.random() < 0.5 for _ in range(n))
sim5 = sum(search(5) for _ in range(N)) / N
sim3 = sum(search(3) for _ in range(N)) / N
def ball5():
    return any(shake() == "yes" for _ in range(5))
simb5 = sum(ball5() for _ in range(N)) / N
print(f"simulation ({N:,} runs): ball ends on yes {sim_ball:.2%} | up to 5 coin-flip sources end on yes {sim5:.2%} | up to 3: {sim3:.2%} | ball up to 5 shakes: {simb5:.2%}")
assert abs(sim_ball - 2 / 3) < 0.005 and abs(sim5 - 31 / 32) < 0.003 and abs(sim3 - 7 / 8) < 0.004 and abs(simb5 - 31 / 32) < 0.003

# the grid on screen: 100 traders, each asks up to 5 sources that know nothing and stops at the first yes. Which of them end on a yes?
rg = random.Random(1180)
grid = []
while True:                      # a seed-stable grid with exactly 97 yes and 3 five-no searches, like the expectation (96.9)
    g = []
    for _ in range(100):
        asks = []
        for k in range(5):
            y = rg.random() < 0.5; asks.append("Y" if y else "N")
            if y: break
        g.append("".join(asks))
    if sum(s.endswith("Y") for s in g) == 97: grid = g; break
print("grid (one search per trader, N = a no, Y = the yes they stopped at):", " ".join(grid))
print("asks in the grid:", sum(len(s) for s in grid), "| searches that stopped at the 1st/2nd/3rd/4th/5th ask with a yes:", [sum(s == "N" * k + "Y" for s in grid) for k in range(5)], "| all five no:", sum(s == "NNNNN" for s in grid))
