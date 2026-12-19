# The Hundred-Year Flood (episode 81, turn format, theme luck)

**Mechanism both halves share:** a small chance repeated. Each year (each trade) starts with the same one-in-a-hundred chance, and the chance does not wait its turn: last year's flood (last month's survival) changes nothing about the next. Repeated, it adds up: 1 - 0.99^n, about one in four after 30 tries, more than six in ten after 100.

Claimed and made on 20 Dec 2026 by the 05:50 run. Evergreen: no crypto move passed on 20 Dec (trends/2026-12-20.md: Jelly-My-Jelly's largest 72 h fall -72.3% with no reliable source for this week's move; Permacast -84% over 7 days, still only price pages; the Trump-linked token and a White House penguin coin are politics).

## Opening (python3 ../../hooklab.py pick, episode 81)
`OPEN = {"words": "scene", "text": "board", "picture": "action", "beat2": "event", "lock": "turn"}`, CTA arm N. All five built as picked:
- scene: "Sunday morning, and the river's coming up your street again." (10 words, present tense, a time and one action, no figure).
- board: the scoreboard from frame 0 to the end: HUNDRED-YEAR FLOOD · since last 1 yr · water (rising); then the trade, the name, the years over 100 houses, the mortgage, your trade, 100 traders like you, the river's years against your trades, built by the river. It changes 22 times, never on a 240-frame join.
- action: frame 0 is the flood already happening: the river pouring over the wall, the street under water and rising, neighbours wading with sandbags, you (amber, the ring and a tag) laying a bag at your door, the town and its river-level screen behind.
- event: at 1.5 s the water reaches last year's mark on your house (the line turns red, the board's water cell turns red: "= last year").
- turn: "You make the same bet every time you trade. Here's why." at 4.0 s; the river-level screen flips to a trading chart and its red 100-year line becomes the wipe-out line.

## Facts
1. "Last year, they called it a hundred-year flood." / "That's not a date. It's a one in a hundred chance, every year."
   - USGS FAQ, "We had a '100-year flood' two years in a row. How can that be?" (updated 22 May 2026): "The 100-year recurrence interval means that a flood of that magnitude has a one percent chance of occurring in any given year." "Statistically, each year begins with the same 1-percent chance that a 100-year event will occur." https://www.usgs.gov/faqs/we-had-a-100-year-flood-two-years-a-row-how-can-be
   - USGS Water Science School, "Floods and Recurrence Intervals" (11 Jun 2018): "the 1-percent AEP flood has a 1 in 100 chance of being equaled or exceeded in any 1 year"; "Floods happen irregularly"; in a 1,000-year record "it could be 15 or fewer years between '100-year floods'". https://www.usgs.gov/water-science-school/science/floods-and-recurrence-intervals
   - FEMA Emergency Management Institute, IS-0273, "What Are Flood Maps?": "A 100-year flood is not a flood that occurs every 100 years!" https://emilms.fema.gov/is_0273/groups/16.html
   - E&E News, "The myth of the 100-year flood" (30 Aug 2017): "it really means there's a 1 percent chance of flooding in any given year"; Stephen Strader: "You have a 1 in 6 chance of rolling a dice and landing on four, but you can still land on four twice in a row ... The same goes for a 100-year flood". https://www.eenews.net/articles/the-myth-of-the-100-year-flood/
   - The street and the flood are an everyday picture said to "you" (no real town, no real flood).
2. "Over a thirty-year mortgage, that's about one in four."
   - USGS Water Science School (as above): a house in the 100-year floodplain "has a 26-percent chance of being flooded at least once during those 30 years", "during the span of a 30-year mortgage"; "accounts for each of the 30 years having a 1-percent chance".
   - FEMA EMI IS-0273 (as above): "the 1-percent annual chance flood has a 26% chance of occurring during a 30-year period, the length of many mortgages."
   - E&E News (as above): "a 26 percent chance of flooding over the course of a 30-year mortgage"; Sandra Knight: "1 in 4 chance of flooding over a mortgage".
   - odds.py: 1 - 0.99^30 = 26.0% (simulated, 200,000 houses: 26.0%).
   - On screen: 100 houses by the river, years 1 → 30, 26 lots turn blue (4 of them twice), "26%" on the board. The houses are a picture of the chance (100 identical houses, 1% each a year), not a map.
3. "Your trades have a flood too: the move that wipes you out." / "Say it comes once in a hundred trades." Said to you as a picture (the move that would take a position's margin), with the one-in-a-hundred chance stated as an assumption ("say"), not a measured fact about any market or platform. The chart on the screen is a drawing: candles over a red wipe-out line, one candle plunging through it.
4. "But every trade that comes back feels like proof you're safe." The rehook, said to you; on screen twenty candles come back, three of them after dipping near the line (an illustration).
5. "Thirty trades give it one in four. A hundred, over six in ten." odds.py: 1 - 0.99^30 = 26.0%, 1 - 0.99^100 = 63.4% (exact; simulated 26.0% and 63.4%), for independent trades with a 1% wipe-out chance each. On screen: 100 accounts like yours, trades 1 → 30 (26 red), 31 → 100 (63 red; yours at trade 19, an illustration).
6. The last two lines ("The river needs thirty years for that. You give it thirty trades." / "Maybe it was never bad luck. Maybe you just built by the river.") are the ending, said to you with "maybe", not facts. The card's check ("Ask: what's my flood, and how often do I risk it?") tells nobody to buy, sell or hold.

## What the video does not say
- Nothing about any platform, coin or real trade; no promise and no prediction. The one-in-a-hundred wipe-out is an example, and the video says so ("Say ...").
- No real flood, town, river or victims; the scene is a generic street, nobody is hurt, nothing is made fun of.
- It does not say floods are random everywhere in the same way: the 1% is the definition of the 100-year flood at one place (USGS, FEMA), and the 100 houses are drawn with the same 1% each, as the definition assumes.

## Not sure
- Whether "a one in a hundred chance, every year" reads as independence to a casual viewer: the board crosses out "once every 100 yr" and the hook's "again" carries it.
- Real flood odds change as climates and land use change (USGS has a separate FAQ on that); the video uses the definition, not a forecast.
- USGS's 2018 page and FEMA's course page carry no update date beyond the one noted.
