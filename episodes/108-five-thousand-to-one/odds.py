# Episode 108, Five Thousand to One: the only numbers in the video that are not quoted straight from a source.
# 1. CoinGecko Research (updated 17 Apr 2026): 13.4 million of the 25.2 million coins and tokens listed on GeckoTerminal from
#    1 Jul 2021 to 31 Dec 2025 have stopped trading ("53.2% of all cryptocurrencies on GeckoTerminal have failed").
#    Check that the share matches the counts, and that the years in its table add up to 13.4 million.
# 2. The stand of cards in the video: every fan outside the two banners holds a card; exactly 53.2% of them turn grey.
#    scene.js reports the count it drew (window.CUES.ncards / .dead, written to audio/cues.json by `node cues.mjs`).
# 3. Not a forecast of any coin: the gold "100x" card and the likes counter on the big screen are labelled as an example.
import json, os

failed_by_year = {2021: 2_584, 2022: 213_075, 2023: 245_049, 2024: 1_382_010, 2025: 11_564_909}   # CoinGecko's table, by the year of the last trade
failed = sum(failed_by_year.values())
listed = 25_200_000                                                                               # "over 25.2 million" (CoinGecko's summary)
print(f"failed (sum of the years): {failed:,}  -> {failed / 1e6:.2f} million (CoinGecko: 13.4 million)")
print(f"share of 25.2 million: {failed / listed:.4f}  (CoinGecko: 53.2%)")
print(f"2025 alone: {failed_by_year[2025] / failed:.3f} of all failures (CoinGecko: 86.3%)")
assert abs(failed / 1e6 - 13.4) < 0.05 and abs(failed / listed - 0.532) < 0.002

p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "audio", "cues.json")
if os.path.exists(p):
    c = json.load(open(p)); n, d = c["ncards"], c["dead"]
    print(f"cards in the stand: {n:,}, turned grey: {d:,} = {d / n:.3f}")
    assert abs(d / n - 0.532) < 0.001
