# Episode 69 (One Extra Pack): the two numbers behind the script, worked out.
# 1. Is "everyone grabbed one extra pack" the right size for "sales jumped 845%" (NCSolutions, 11-12 March 2020, via AP and AdExchanger)?
#    A household uses about 409 rolls a year (CBS News Minnesota, 14 Apr 2020, citing IRI and Census data). If it buys one pack of r rolls
#    whenever it runs out, it buys 409 / r packs a year, so in any two days it buys 2 * 409 / (r * 365) packs on average. If every household
#    takes one extra pack in those two days, two-day sales become (normal + 1) / normal times as big. Assumption: packs of 6 to 24 rolls.
# 2. TerraUSD's fall, from CoinGecko's daily prices (00:00 UTC): $1.0002 on 7 May 2022, $0.1244 on 14 May 2022.
import random

ROLLS_A_YEAR = 409
print("1. one extra pack per household, in two days")
for r in (6, 9, 12, 24):
    normal = 2 * ROLLS_A_YEAR / (r * 365)               # packs per household in two normal days
    mult = (normal + 1) / normal
    print(f"   packs of {r:2d} rolls: a normal two days = {normal:.3f} packs a household; one extra each -> x{mult:.1f} (+{(mult - 1) * 100:,.0f}%)")
# check by simulation: households run out at random moments (12-roll packs); count purchases in a two-day window, with and without one extra pack each
rng = random.Random(69)
r = 12; every = r * 365 / ROLLS_A_YEAR                    # days between purchases
H = 200_000; bought = sum(1 for _ in range(H) if rng.uniform(0, every) < 2)
print(f"   simulation, 12-roll packs, {H:,} households: {bought / H:.3f} packs each in two days (exact {2 / every:.3f}); with one extra each: x{(bought + H) / bought:.1f}")
print("   -> one extra pack each is enough for +268% to +1,071% (6- to 24-roll packs); NCSolutions measured +845% on 11-12 March 2020")

print("2. TerraUSD (CoinGecko daily, 00:00 UTC)")
P = {"7 May": 1.0002, "9 May": 0.9976, "10 May": 0.7988, "11 May": 0.7851, "12 May": 0.7737, "13 May": 0.3702, "14 May": 0.1244, "15 May": 0.1845, "16 May": 0.1480}
print(f"   7 -> 14 May 2022: ${P['7 May']:.4f} -> ${P['14 May']:.4f} = {(P['14 May'] / P['7 May'] - 1) * 100:.1f}% (about 12 cents)")
D = {int(k.split()[0]): v for k, v in P.items()}          # day of May 2022 -> price
best = min((D[b] / D[a] - 1, a, b) for a in D for b in D if 0 < b - a <= 3)
print(f"   the largest fall within 72 hours in these daily points: {best[0] * 100:.1f}% ({best[1]} -> {best[2]} May 2022)")
