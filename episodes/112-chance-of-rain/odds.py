# Chance of Rain (episode 112): the small sums behind what is said and shown. Every input is a sourced figure (sources.md); nothing is simulated.
# 1. The Weather Channel's same-day "20% chance of rain" verified at 5.5% (Bickel & Kim, Monthly Weather Review 2008, Table/text p. 4872:
#    "when TWC forecast a 0.2 chance of precipitation for the same day, precipitation occurred only 5.5% of the time"; 4,930 such forecasts).
#    Said: "it rained about one time in twenty". 5.5% is one time in 18.2; Silver's ForecastWatch figure (as Wikipedia gives it) is 5%, one in 20.
# 2. FactSet (John Butters, 18 and 21 Dec 2026): 13,599 ratings on S&P 500 stocks, 59.6% Buy, 35.7% Hold, 4.7% Sell.
#    Said: "they say sell about one time in twenty" (4.7% is one in 21.3). Shown: a wall of 20 tiles, 12 BUY, 7 HOLD, 1 SELL.
share = {"weather_20pct_rained": 0.055, "silver_5pct": 0.05, "buy": 0.596, "hold": 0.357, "sell": 0.047}
N_RATINGS = 13599
print(f"rained after a 20% forecast: {share['weather_20pct_rained']:.1%} = 1 in {1 / share['weather_20pct_rained']:.1f} (Silver: 1 in {1 / share['silver_5pct']:.0f})")
print(f"sell ratings: {share['sell']:.1%} = 1 in {1 / share['sell']:.1f}; about {share['sell'] * N_RATINGS:,.0f} of {N_RATINGS:,} ratings")
print(f"buy ratings: {share['buy']:.1%}, about {share['buy'] * N_RATINGS:,.0f}; buys per sell: {share['buy'] / share['sell']:.1f}")
# the 20-tile wall: largest-remainder rounding of the three shares to twentieths
raw = {k: share[k] * 20 for k in ("buy", "hold", "sell")}
tiles = {k: int(v) for k, v in raw.items()}
for k in sorted(raw, key=lambda k: raw[k] - int(raw[k]), reverse=True)[: 20 - sum(tiles.values())]: tiles[k] += 1
print("20 tiles:", tiles, "from", {k: round(v, 2) for k, v in raw.items()})
assert tiles == {"buy": 12, "hold": 7, "sell": 1}
WALL = "BBHBBBHBHBBSHBBHBHBH"                       # the order on screen (scene.js RATS)
assert (WALL.count("B"), WALL.count("H"), WALL.count("S")) == (12, 7, 1)
