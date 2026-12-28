# Chips on Seven (episode 106): every number said or shown, worked out exactly and checked by simulation.
#   python3 odds.py
# A. Craps. Two fair dice. "Any seven" is a one-roll bet that pays 4 to 1; the pass line pays 1 to 1 (standard rules:
#    the come-out wins on 7 or 11, loses on 2, 3 or 12; any other total becomes the point, which must come again before a 7).
# B. Fees. A fee charged on the whole position (its notional value), each way, at an example rate of 0.05%. A stake of
#    $100 at a leverage L moves a position of 100 x L dollars. No price move, no funding: the fee alone.
from fractions import Fraction as F
import random

# ---------------------------------------------------------------- A. the dice
ways = {s: sum(1 for a in range(1, 7) for b in range(1, 7) if a + b == s) for s in range(2, 13)}
p = {s: F(n, 36) for s, n in ways.items()}
p7 = p[7]
any7 = p7 * 4 - (1 - p7) * 1                                     # pays 4 to 1
fair7 = (1 - p7) / p7                                            # the payout that would break even: 5 to 1
pass_win = p[7] + p[11] + sum(p[s] * p[s] / (p[s] + p7) for s in (4, 5, 6, 8, 9, 10))
pass_ev = pass_win - (1 - pass_win)
hard68 = F(1, 11) * 9 - F(10, 11)                                # hard 6 or 8: 1 way to win, 10 to lose (5 ways of 7, 4 easy ways), pays 9 to 1
hard410 = F(1, 9) * 7 - F(8, 9)                                  # hard 4 or 10: 1 way to win, 8 to lose (6 ways of 7, 2 easy ways), pays 7 to 1
print("A. the dice")
print(f"  a seven: {ways[7]} ways in 36 = {p7} ({float(p7):.2%}); fair payout {fair7} to 1; 'any seven' pays 4 to 1")
print(f"  any seven keeps {float(-any7):.4%} of every dollar ({-any7} exactly): {float(-any7) * 100:.1f} cents")
print(f"  pass line wins {pass_win} = {float(pass_win):.5f}; keeps {float(-pass_ev):.4%} ({-pass_ev} exactly): {float(-pass_ev) * 100:.2f} cents")
print(f"  any seven / pass line = {float(any7 / pass_ev):.2f} times")
print(f"  hard 6 or 8 keeps {float(-hard68):.2%}, hard 4 or 10 keeps {float(-hard410):.2%}")
assert any7 == F(-1, 6) and pass_ev == F(-7, 495)

rnd = random.Random(106)
roll = lambda: rnd.randint(1, 6) + rnd.randint(1, 6)
N = 2_000_000
won = sum(4 if roll() == 7 else -1 for _ in range(N))
print(f"  simulated any seven, {N:,} one-dollar bets: {won / N:+.4f} a dollar")
def pass_line():
    s = roll()
    if s in (7, 11): return 1
    if s in (2, 3, 12): return -1
    while True:
        r = roll()
        if r == s: return 1
        if r == 7: return -1
M = 1_000_000
pl = sum(pass_line() for _ in range(M))
print(f"  simulated pass line, {M:,} one-dollar bets: {pl / M:+.4f} a dollar")

# ---------------------------------------------------------------- B. the fee on the whole position
fee = F(5, 10000)                                                # 0.05% each way, an example
stake = 100
print("\nB. the fee (0.05% of the position each way, an example; no price move, no funding)")
for L in (1, 10, 25, 50, 100):
    pos = stake * L
    rt = 2 * fee * pos
    print(f"  {L:>3}x: ${stake} moves ${pos:,}; a round trip costs ${float(rt):.2f} = {float(rt / stake):.1%} of the stake")
L = 100; rt = 2 * fee * stake * L
assert rt == 10 and rt / stake == F(1, 10)
print(f"  ten round trips at 100x: ${float(10 * rt):.0f} in fees = {float(10 * rt / stake):.0%} of the ${stake} stake")
print(f"  so at 100x the fee keeps {float(rt / stake) * 100:.0f} cents of every dollar of stake, every trade")
print(f"  (a craps bet that kept 10 cents a dollar would sit between hard 6/8 at {float(-hard68):.1%} and hard 4/10 at {float(-hard410):.1%})")
# a check by simulation: a price with no trend (fair coin moves of 0.5%), 10 round trips of $10,000 at 100x on a $100 stake,
# no liquidation: the average change of the stake is the fee alone
K = 200_000; tot = 0.0
for _ in range(K):
    bal = 0.0
    for _ in range(10):
        move = 0.005 if rnd.random() < 0.5 else -0.005
        bal += 10_000 * move - 10.0
    tot += bal
print(f"  simulated: 10 no-edge trades of $10,000, average change {tot / K:+.1f} dollars (the fees: -100)")
