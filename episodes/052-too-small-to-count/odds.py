# Too Small to Count (episode 52): the numbers said or shown that are our own sums.
# Assumptions (an example, not any platform's prices): a $1,000 trade, a fee of 0.1% of the order value on the way in and
# again on the way out (fees are charged on every order as a percentage of its value; real rates run from about 0.02% to 1%
# or more depending on where and how you trade), aiming to make $5 before fees (a 0.5% move).
# The everyday half's percentages (68% and 29%) are from Tversky & Kahneman 1981 / Kahneman & Tversky 1984, not from here.
from fractions import Fraction as F
import random

FEE = F(1, 1000)            # 0.1% of the order value, each order
TRADE = F(1000)             # dollars put into the trade
AIM = F(5)                  # dollars hoped for before fees

# 1. The same five dollars next to three different prices (what the pictures show)
for price in (15, 125, 1000):
    print(f"$5 next to ${price}: {float(F(5) / price):.1%} of the price")
print(f"$1 next to $1,000: {float(F(1) / 1000):.1%}")

# 2. One trade that makes the $5 it aimed for: fee in, fee out
fee_in = TRADE * FEE                      # $1.00
fee_out = (TRADE + AIM) * FEE             # $1.005
fees = fee_in + fee_out
print(f"fee in ${float(fee_in):.3f}, fee out ${float(fee_out):.3f}, together ${float(fees):.3f}")
print(f"share of the $5 that goes to fees: {float(fees / AIM):.1%}  -> 'two of every five dollars you make'")
print(f"kept: ${float(AIM - fees):.3f} of ${float(AIM)}")

# 3. The same trade going $5 the wrong way: the fees make the loss bigger
fee_out_loss = (TRADE - AIM) * FEE        # $0.995
loss = AIM + fee_in + fee_out_loss
print(f"a $5 loss becomes ${float(loss):.3f} (fees ${float(fee_in + fee_out_loss):.3f})")

# 4. Check by simulation: 100,000 trades that make or lose $5 at fifty-fifty (break-even before fees)
random.seed(52)
n = 100_000; total = 0.0; fee_total = 0.0
for _ in range(n):
    move = 5.0 if random.random() < 0.5 else -5.0
    f = 1000 * 0.001 + (1000 + move) * 0.001
    total += move - f; fee_total += f
print(f"simulated {n:,} trades at fifty-fifty: average result ${total / n:.3f} a trade, fees ${fee_total / n:.3f} a trade")
print(f"twenty such trades: about ${20 * total / n:.0f} after fees, though they break even before fees")
