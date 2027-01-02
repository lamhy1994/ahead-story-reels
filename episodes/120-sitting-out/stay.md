# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | In Las Vegas, the house wins at blackjack. |  | the floor in daylight: cards in the air at every table, you amber with a ring at the front table; on 1.5 s every dealer rakes, chips and cards vanish; the camera pushes in | ALWAYS? on screen: does anybody ever beat the house? |  |
| 3–6 s | hook | A team from MIT won by sitting out |  | the camera flies to the table behind: a counter in teal with one chip and a ring, tag MIT · counting, chip Las Vegas · the MIT team | how do you win by not playing? |  |
| 6–9 s | hook | most hands. Most of your trades are hands |  | the big player with a glass two metres behind his empty seat (big player · sitting out); back to your table as the screen rises behind your dealer and twenty trades pop in | why would they skip my trades? |  |
| 9–12 s | lock | they'd skip. Here's why. Cards aren't shuffled |  | 16 of the 20 trades flip to SKIP; the camera dives to the shoe; the first cards leave it | so why? what has shuffling got to do with it? |  |
| 12–15 s | body1 | after each hand, so each card dealt changes the |  | card after card flies from the shoe to the tray (12 in 3 s), the discard pile grows; the camera rises to the screen: cards left, blue and gold | changes the rest how? | weakest row on the first sheet (one card at a time over empty felt, the screen out of view): now 12 cards in 3 s and the camera reaches the screen on 'changes' |
| 15–18 s | body1 | rest. When the small ones are gone, the player has |  | the blue (small) cards drop out of the grid, small 14 to 1; the needle starts to swing off HOUSE | then who has the edge? |  |
| 18–21 s | body1 | the edge: about one hand in five. So |  | the needle lands on PLAYER; five hand pips, one lights EDGE; about 1 hand in 5 | and the other four hands? what did MIT do? |  |
| 21–24 s | body1 | they bet small until then, then big. |  | table 1 from the side: one chip, the counter's hand goes up (count high · signal), the big player steps in and a tower of 22 chips stacks up (BIG) | so what would I skip? |  |
| 24–27 s | body1 | But a chart has no cards to count. |  | the camera pulls back over the floor; the screen draws a candle chart and a ? box; chip no cards to count? | then how would I know when to sit out? (the biggest question) |  |
| 27–30 s | rehook | It has days that fit your setup, maybe one in five. | dense (11 words) | twenty market days pop in, four light green FITS, about 1 day in 5 | and the other four days? | dense (11 words): one sentence at normal pace; the screen shows the days as tiles, so the count is seen as it is heard |
| 30–33 s | body2 | Say it wins sixty in a hundred then, forty-five |  | two bars fill: 60 green, 45 red, the dashed 50 line between them | so what do I win in the end? |  |
| 33–36 s | body2 | the rest. Trade every day, and you win |  | the screen turns to EVERY DAY: the two bars fade back, an empty third bar waits; the camera drifts | how much, if I trade every day? |  |
| 36–39 s | body2 | forty-eight. They played one hand in five. |  | the every-day bar fills to 48, under the line; stamp A LOSING GAME; the screen turns to ONE IN FIVE and the MIT row lights one hand of five; you below | what's the difference between them and me? |  |
| 39–42 s | lesson | You trade five days in five. Maybe |  | your row lights all five days; the camera lowers towards you at your table | so where is my edge? |  |
| 42–45 s | lesson | the edge isn't how you trade. Maybe it's when you don't. | dense (11 words) | the last card drops in; you step back from the table while the dealer deals on; the second line lands | payoff: it's when you don't (closes the hook) | dense (11 words): the card carries the same words, read with the voice |
| 45–48 s | lesson | (no words) | quiet (0 words) | the check line fades in, then the amber pointer foot opens (Run your own numbers); the light goes to dusk | the check to use, then the pointer | quiet by design: the last card's hold (TAIL 3.6 s) |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5 frames/k`
