# The numbers behind "The Mug You Won't Sell" (episode 33). Plain arithmetic on the published figures, plus one check:
# could the mug-or-chocolate result be chance? Exact binomial tails, cross-checked by simulation.
import math, random

# Kahneman, Knetsch and Thaler 1990, experiment 6 (p. 1339): 77 Simon Fraser students, randomly assigned to three groups.
SELL, BUY, CHOOSE = 7.12, 2.87, 3.12                 # median valuations of the same mug: sellers (owners), buyers, choosers
print(f"owners vs buyers:   {SELL / BUY:.2f}x   ('more than double')")
print(f"owners vs choosers: {SELL / CHOOSE:.2f}x")
print(f"said in the video: about seven ({SELL:.2f} -> 7) and about three ({BUY:.2f}, {CHOOSE:.2f} -> 3)")
EXP_TRADES, TRADES = 12.5, 3                          # trades expected if a mug meant the same to owners and buyers, and trades that happened
print(f"trades: {TRADES} of {EXP_TRADES} expected = {TRADES / EXP_TRADES:.0%} (the paper's V/V* = .24)")

# Knetsch 1989 (AER 79, p. 1277): three classes at the University of Victoria.
GROUPS = {"handed a mug, kept the mug": (76, 0.89), "handed chocolate, kept the chocolate": (87, 0.90), "free choice, took the mug": (55, 0.56)}
for k, (n, p) in GROUPS.items(): print(f"{k}: {p:.0%} of {n} = about {p * n:.0f} people")
print("'nine in ten kept whatever they got': 89% and 90% both round to 9 in 10")

# Could that be chance? If being handed something changed nothing, each class would keep its item about as often as the
# free-choice class chose it: the mug 56% of the time, the chocolate 44%. How likely are 68 of 76 and 78 of 87 then?
def tail(n, k, p):                                     # P(X >= k), X ~ Binomial(n, p), exact
    return sum(math.comb(n, i) * p ** i * (1 - p) ** (n - i) for i in range(k, n + 1))
k1, k2 = round(0.89 * 76), round(0.90 * 87)
e1, e2 = tail(76, k1, 0.56), tail(87, k2, 0.44)
print(f"chance alone: P(>= {k1} of 76 keep the mug | 56%) = {e1:.1e};  P(>= {k2} of 87 keep the chocolate | 44%) = {e2:.1e}")
def sim(n, k, p, N=200000, seed=33):
    r = random.Random(seed); return sum(1 for _ in range(N) if sum(r.random() < p for _ in range(n)) >= k) / N
print(f"simulated (200,000 classes each): {sim(76, k1, 0.56):.6f} and {sim(87, k2, 0.44):.6f}  (0 = never once)")

# On screen: a class of 20 (illustration): 10 owners in the first study; in the second, two classes of 10 with one swap each = 9 in 10 kept.
print("on screen: 10 of 20 handed a mug; then 2 classes of 10, 1 swap each -> 9 of 10 kept (an illustration of 89% / 90%)")
