# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | The slot machine flashes, plays its winning song, |  | the camera pushes in on the row; your reels stop one by one and at 1.5 s your machine flashes: WIN 25, gold burst, notes fly up | it played the winning song: so how did I lose? |  |
| 3–6 s | hook | and you just lost. You hear that song every |  | the red −50 tag (bet 75, back 25) lands under the credits; at the turn the big screen rises over the row with a trade closing green | what song do I hear when I trade? |  |
| 6–9 s | lock | time you trade. Here's how. You bet on |  | the big screen holds the green close and its notes; the camera drops to your screen; bet 75 tag | so how can a machine sing when I lose? |  |
| 9–12 s | body1 | fifteen lines, and it pays you back a third. |  | fifteen coloured lines draw across your reels one by one, then the gold line pays, back 25 tag | a third back: did I win or lose? |  |
| 12–15 s | body1 | So you lost the rest, and it still sings. |  | pull back to you at the machine: −50 the rest tag, notes and lights still going, still ♪ tag | it sings when I lose? how often? |  |
| 15–18 s | body1 | Most of its winning songs play when you lose. |  | the big screen: two bars grow (real wins 14.2%, losses that sing 18.4%), then LOSSES in red | payoff: most songs are for losses; then: so what's my song? |  |
| 18–21 s | body1 | In trading, the song is a green close. |  | every screen in the row flips to a trading chart and closes green, one after another | what's wrong with green? |  |
| 21–24 s | body1 | And six green trades in ten feels like |  | rehook: ten trades land on your screen, six green; your arms go up; you 6/10 tag | isn't six in ten proof? |  |
| 24–27 s | rehook | proof you're good. But forty-three million real |  | the camera lifts over the hall: the counter rolls to 43,000,000 and the carpet fills with green and red tiles | what do real trades say? |  |
| 27–30 s | body2 | trades say it isn't. On the euro, six |  | proof? ✗ in red; the big screen switches to EUR/USD and 61% counts up | six in ten green and still lost? how? |  |
| 30–33 s | body2 | in ten closed green, and traders still lost. |  | 61% closed green, then a red line falls: traders still lost | how did they lose? |  |
| 33–36 s | body2 | The average win was forty-eight pips. The average |  | a brass balance rises in front of the row; a small green weight, win +48 | and the loss? |  |
| 36–39 s | body2 | loss, eighty-three. The machine counts |  | a big red weight, −83 loss, and the balance tips to the loss; then back to your screen | payoff: 48 against 83; then: so what does my win rate count? |  |
| 39–42 s | lesson | songs, not money. So does your win rate. |  | your screen counts six songs while the money line falls; then WIN RATE 61% ✓ with money ▼ | so was I ever winning? |  |
| 42–45 s | lesson | Maybe you were never winning. Maybe it just sounded |  | golden light; you step back from the machine, which still sings; the last card comes up | payoff: you were never winning |  |
| 45–48 s | lesson | like it. | quiet (2 words) | sunset light; the second line and the check line fade in under it | payoff: it just sounded like it; the check to use | quiet row: the last card holds for reading (TAIL) |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5 frames/k`
