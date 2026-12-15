# Red Is Due (episode 73, 15 Dec 2026, turn format, theme luck)

**Mechanism both halves share:** independence (the gambler's fallacy). A roulette wheel has no memory: after a run of blacks the next spin is red exactly as often as before (18 pockets of 37 on a single-zero wheel). A price with no trend has no memory either: after five down days, day six is up or down at fifty-fifty. A run feels like a spring being pressed, but runs are common: they come by chance and say nothing about what comes next.

Topic: the first episode made under Keith's topic focus of 15 Dec 2026 (SKILL.md §0, "Topic focus": scenes of chance and luck), taken from ideas.md, "Chance and luck first", the first line (the gambler's fallacy at roulette).

Opening (hook lab, `python3 hooklab.py pick` for episode 73, after words = you was retired and quote added this run): words quote · text captions · picture action · beat2 event · lock turn; CTA arm N. Built as picked.
- words = quote: "“Red is due,” says the whole table, after five blacks in a row." (12 words; a saying everybody at a roulette table knows, in quotation marks, then who says it; no money in it yet). The captions show the quotation marks and a speech bubble (“Red is due!”) sits over a player from frame 0.
- picture = action: frame 0 is the casino terrace in daylight: the whole table, the croupier, onlookers, you (amber, ring, YOU tag), the results board behind with 5 BLACK IN A ROW, the wheel turning and the ball running; you and the player beside you are already sliding chips onto red.
- beat2 = event: at 1.45 s every player's stack slides onto the red diamond (everyone on RED); the sixth black drops in at 3.9 s.
- lock = turn: "You think it too, when the market falls five days running. Here's the problem."
- News channel: not used. Nothing in today's look passed (trends/2026-12-15.md, the 21:50 run).

## Facts

1. "In 1913, a Monte Carlo wheel hit black 26 times in a row. The crowd kept betting red, sure it was due."
   - IFLScience, James Felton (edited by Laura Simmons), "At The Monte Carlo Casino On August 18, 1913, Patrons Witnessed A 1-In-67 Million Event And Lost Millions In The Process", 10 Jul 2026 (https://www.iflscience.com/at-the-monte-carlo-casino-on-august-18-1913-patrons-witnessed-a-1-in-67-million-event-and-lost-millions-in-the-process-84063): "At the Monte Carlo Casino on August 18, 1913"; "landed on black an astonishing 26 times in a row"; "patrons began to bet heavily on red, apparently under the belief that all the previous black results meant that red was more likely to pop up next"; it cites BBC Future (2015) for the losses.
   - Gizmodo (io9), Esther Inglis-Arkell, "The Night the Gambler's Fallacy Lost People Millions", 8 Jan 2014 (https://gizmodo.com/the-night-the-gamblers-fallacy-lost-people-millions-1496890660): "the Monte Carlo Casino on August 18th, 1913"; "not until after 26 spins of the wheel"; "The thought process was that the ball had fallen on black so many times that it had to fall on red sometime soon."
   - Gaming.net, Daniel Craymer, 4 Jul 2025 (https://www.gaming.net/the-mystique-of-monte-carlo-separating-fact-from-fiction): "In 1913, gamblers lost millions of francs when a roulette ball landed on black 26 times in a row"; "believing the red win was due". A gambling-industry site: support only.
   - The date on screen (18 Aug 1913) is in both IFLScience and Gizmodo. The story is usually traced to Darrell Huff's book How to Take a Chance (1959); the book was not opened and Wikipedia's page did not load, so the video says only what the two outlets agree on: the date, 26 blacks in a row, the crowd betting red because red seemed due. The losses are left out: IFLScience says millions of francs, Gizmodo millions of dollars.
2. "But a wheel has no memory: red was never more likely." A single-zero wheel has 37 pockets, 18 red, 18 black and one green zero, so red is 18/37 = 48.6% on every spin, independent of the spins before (`odds.py`; the board says "RED: 18 of 37, every spin, before and after"). The IFLScience and Gizmodo pieces both explain the crowd's mistake this way (the gambler's fallacy).
3. "A price with no trend has no memory either. But five down days feel like a bounce is coming." Said to "you" as a picture of a habit; no study quoted.
4. "A price like that falls five days running about six times a year. Day six still goes either way." Our own sums (`odds.py`), an example and not a real coin: a price that goes up or down each day at fifty-fifty, independently, 365 days a year (crypto trades every day).
   - Runs of 5 or more down days in a year: 5.656 on average (exact: (1/2)^5 + 360 × (1/2)^6); 5.67 in a simulation of 40,000 years. "About six" on screen and in the voice; the board draws one simulated year with exactly 6 such runs.
   - After five down days, day six is up 50% of the time (exact, by independence; 50.25% over 226,186 cases simulated).
   - A year has at least one run of 5+ down days 99.8% of the time (not said).
   - Real prices have trends, fat tails and calm and wild spells; the footnote says it is our example.
5. The ending ("After five blacks, the wheel owes you nothing. After five down days, neither does the chart." / "Maybe nothing is due. Maybe you're the only one keeping count.") follows from 2 and 4; "maybe" because a real price can have a trend, so a fall can mean something, just not because of the streak itself. The last card's check ("Before it feels due: what changed, besides the streak?") asks the viewer to look for a reason, never to buy, sell or hold.

## Not used, and why
- The odds of the 1913 run: IFLScience gives 1 in 67,108,865 (that is 2^26, a wheel without a zero); with the zero, black 26 times in a row is about 1 in 137 million and one colour 26 times in a row about 1 in 67 million (`odds.py`). The sources disagree with each other and with the arithmetic, so no odds are said or shown.
- The money lost in 1913: francs in one source, dollars in another; left out.
- The keys idea first considered for this run ("It's always in the last place you look" and backtest overfitting: Bailey, Borwein, López de Prado & Zhu, Notices of the AMS 2014) was dropped when Keith's chance-and-luck topic arrived at 21:56; it is not a scene of chance, and no reliable source explains the saying.
- Real casinos, logos or people: none named or drawn beyond the place name Monte Carlo as the setting of the 1913 event; the building is a generic terrace.
