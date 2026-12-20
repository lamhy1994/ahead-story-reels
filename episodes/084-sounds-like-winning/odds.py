# Sounds Like Winning (episode 84): the sums behind the numbers on screen. Exact arithmetic, with a simulation as a cross-check.
import random

# ── the slot machine: how many of the spins that "sing" lost money?
# Dixon et al., Addiction 2010, Table 1: Lucky Larry's Lobstermania, all 259,440,000 possible outcomes, percent of spins
# (regular wins, losses disguised as wins = LDWs, regular losses). Figure 1: 15 lines x 5 credits = 75 bet, 25 won (a net loss of 50).
TABLE1 = {1: (5.1, 0.0, 94.9), 3: (8.1, 3.8, 88.1), 5: (11.9, 6.0, 82.1), 10: (13.3, 13.8, 72.9), 15: (14.2, 18.4, 67.4)}
for lines, (w, ldw, loss) in TABLE1.items():
    sing = w + ldw
    print(f"{lines:2d} lines: the machine celebrates {sing:4.1f}% of spins; losses among them {ldw / sing:5.1%}" if sing else f"{lines:2d} lines: celebrates {sing}%")
print("lab study (40 novices, 15 lines): wins 15.6%, LDWs 17.1% ->", f"{17.1 / (15.6 + 17.1):.1%} of the celebrated spins were losses")
print("Dixon et al. 2013 design (9 lines): 28 LDWs and 28 wins per 200 spins ->", f"{28 / 56:.0%}")
print("Scarfe, Stange & Dixon 2020, Experiment 1: 39 LDWs, 17 small and 10 large wins per 200 spins ->", f"{39 / (39 + 27):.1%}")
bet, back = 15 * 5, 25
print(f"Figure 1: bet {bet}, won {back} = {back / bet:.0%} of the bet back, net {back - bet}")

# ── the trades: DailyFX Research (David Rodriguez, 26 Jun 2015), 43 million real trades by FXCM clients, 1 Mar 2014 - 31 Mar 2015.
# EUR/USD: 61% of trades closed at a profit; average winner 48 pips, average loser 83 pips. GBP/USD: 59%, 43 and 83.
def per_trade(p, w, l): return p * w - (1 - p) * l
def breakeven(w, l): return l / (w + l)
for pair, p, w, l in (("EUR/USD", 0.61, 48, 83), ("GBP/USD", 0.59, 43, 83)):
    print(f"{pair}: won {p:.0%} of trades, average trade {per_trade(p, w, l):+.2f} pips, {100 * per_trade(p, w, l):+.0f} pips per 100 trades;"
          f" to break even at these sizes: win {breakeven(w, l):.1%}; losses {l / w:.2f} times the wins")

# cross-check by simulation: 100 trades at EUR/USD's rate and sizes, many times over
def sim(p=0.61, w=48, l=83, n=100, runs=200000, seed=84):
    r = random.Random(seed); below = 0; tot = 0.0; winrate_above_half_and_down = 0
    for _ in range(runs):
        wins = sum(r.random() < p for _ in range(n)); pnl = wins * w - (n - wins) * l
        tot += pnl; below += pnl < 0; winrate_above_half_and_down += (wins > n / 2 and pnl < 0)
    return tot / runs / n, below / runs, winrate_above_half_and_down / runs
avg, below, both = sim()
print(f"simulated EUR/USD, 100 trades: average {avg:+.2f} pips a trade; behind after 100 trades {below:.1%};"
      f" more than half the trades green AND behind {both:.1%}")
