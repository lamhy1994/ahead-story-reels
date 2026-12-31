# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Vegas had its busiest wedding day ever on seven, |  | frame 0: the chapel street at golden hour, newlyweds coming down the red carpet under confetti, the sign says 7·7·07, you (amber) at the kerb; at 1.5 s a second line of couples floods out of the limo (THE LINE DOUBLES) as the camera swings right; at 2.3 s the door and the confetti | why would everyone marry on that one day? |  |
| 3–6 s | hook | seven, oh seven. You do the same thing |  | a couple comes out of the door under confetti, the guests jump; at 5.1 s the camera whips to the roadside sign, which wipes from 7·7·07 to YOUR SELL ORDER 8,888, and you look up at it | what has my trade got to do with a wedding date? |  |
| 6–9 s | lock | when you trade. Here's why. Couples picked |  | the chip SAME THING · WHEN YOU TRADE and the YOUR ORDER 8,888 tag; at 7.1 s the camera rises over the whole street (Here's why) | what is the same thing? |  |
| 9–12 s | body1 | it for luck: three sevens, like a jackpot. |  | a whip to the casino's slot sign: the reels spin and land 7-7-7, JACKPOT flashes, confetti bursts over the street, LUCKY 7 7 7 tag | did the lucky date work? |  |
| 12–15 s | body1 | But in Dutch records, marriages on special dates |  | the camera drops to the queue; the hearts panel pops in heart by heart, 100 marriages a side, NETHERLANDS · 1.1 MILLION WEDDINGS chip | which side breaks more? |  |
| 15–18 s | body1 | ended more often. In Taiwan, |  | 19 hearts crack grey on the special-date side, 16 on the ordinary side, the two counts land; at 17.1 s a swing to you at the kerb and the chip TAIWAN · 108 MILLION ORDERS | so what do traders do with lucky numbers? |  |
| 18–21 s | body1 | more orders end in a lucky eight than an unlucky four. | dense (11 words) | the orders panel: the 8 bar grows to 9.8% on 'eight', then the 4 bar to 6.3% on 'four'; confetti over the door behind | and does the lucky price help them? | dense (11 words): one clause, and its two numbers are on screen as bars, not said |
| 21–24 s | body1 | But big firms ignored eights, |  | the crane up from the street to the whole strip at sunset; the big firms' dark tower comes up with BIG FIRMS · NO LEAN TO 8, and the first coins lift off the street on 'ignored' | how do they make money from them? | the coin stream now starts on 'ignored' (it started on 'money'), so this row has something moving besides the camera |
| 24–27 s | rehook | and made money from those who didn't. So their orders |  | gold coins arc from the street into the tower, THEY TOOK THE OTHER SIDE chip; at 26.4 s the camera drops to you at the kerb and your SELL 8,888 ticket appears | how did those traders lose it? |  |
| 27–30 s | body2 | sat unwatched, and they bought on the wrong days. |  | the ticket turns grey and STALE stamps onto it while you watch the couples; BOUGHT ON THE WRONG DAYS chip | how much does it cost them? |  |
| 30–33 s | body2 | The most superstitious lost over three |  | the wide street at sunset, coins stream out of your phone up into the tower, the −$3,200 panel pops | and would I do that? |  |
| 33–36 s | body2 | thousand dollars a year more. You'd smile |  | the panel pulses on 'thousand' while the coins keep flowing; at 35.4 s back to the chapel door at dusk | what has the couple got to do with me? |  |
| 36–39 s | lesson | at a couple picking a date for its sevens. Then you pick | dense (12 words) | a couple comes out under confetti, the two-row panel lights 7·7·07 · a date picked for its sevens; at 38.6 s a whip to the sign: 8,888, the second row lights | the same luck on both sides lands: their date, your price | dense (12 words): the hit line in two short sentences, each with its own picture (the door, then the sign) |
| 39–42 s | lesson | a price for its eights. Maybe the number never |  | the sign 8,888 with YOUR ORDER under it; dusk turns to night, the camera pulls back over the neon street | so is the number the problem? |  |
| 42–45 s | lesson | hurt you. Maybe letting luck pick it did. |  | the last card comes in over the neon chapel: The number never hurt you. / Letting luck pick it did. | the hook's question closes: luck picked the day, and the price |  |
| 45–47 s | lesson | (no words) |  | the check line fades in, then the amber pointer foot opens (Run your own numbers) | the check to use before your next order |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5 frames/k`
