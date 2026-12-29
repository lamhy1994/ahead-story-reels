# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Seconds to go, and a five-thousand-to-one team |  | the last seconds: players run on the pitch, the clock ticks 93:11 to 93:13, the crowd bounces; at 1.5 s a giant 5000-1 banner starts to unroll down the stand and the camera swings to it | will the 5,000-to-1 team really win? |  |
| 3–6 s | hook | is about to win the league. This moment is picking |  | the banner is fully down (5000-1, THE LONG SHOT); the camera drops to you in the front row under the scoreboard at 93:15; then the screen flips to YOUR NEXT TRADE | how can a football match pick my next trade? |  |
| 6–9 s | lock | your next trade. Here's why. They win: |  | candles fill the screen and an amber ? pops; back out to the pitch, scoreboard 93:18; on 'They win' the whistle: confetti, the stand jumps, the screen says FULL TIME / CHAMPIONS | they win: payoff of the hook; now 'were they the only long shot?' |  |
| 9–12 s | body1 | Leicester City, twenty sixteen. But Aston |  | the blue players run to the stand and jump; LEICESTER CITY · 2016 chip; the screen turns to 5000-1 BEFORE THE SEASON; the camera starts to pan right | were they the only long shot? |  |
| 12–15 s | body1 | Villa were five thousand to one that season too. | 3+ numbers | the claret-and-blue section on the right unrolls its own 5000-1 banner; tag ASTON VILLA · 5000-1 TOO; the screen adds the ASTON VILLA row | what happened to the other long shot? | 3+ numbers: it is one number, the odds, said as words (five thousand to one); nothing else is counted here |
| 15–18 s | body1 | They went down. You only hear the one that |  | their banner rolls back up, the section sits down and turns grey, RELEGATED on the screen and a red tag; the camera sweeps left to the blue banner and the screen, the banner glows | why have I never heard that story? (answered: you only hear the one that came in) |  |
| 18–21 s | body1 | came in. With coins, you hear about the one |  | the screen becomes a feed: a coin chart starts to climb, likes count up; the whole stand raises cards, green, in a wave | what does that story do to me? |  |
| 21–24 s | body1 | that went up a hundred times. And that feels |  | the chart shoots up, a gold 100x card pops in the crowd and the camera flies to it (UP 100X · EVERYONE POSTS IT) | isn't one 100x coin proof? |  |
| 24–27 s | rehook | like proof yours could be next. It isn't. |  | PROOF? stamp on the screen; the camera drops to you: your amber card with a ? rises (YOURS?), FEELS LIKE PROOF chip | is it proof? (It isn't.) |  |
| 27–30 s | body2 | More than half the coins listed since twenty twenty-one |  | wide on the whole stand: a grey wave runs left to right, card after card turns grey; the screen bar and the 14% -> 53% board count up together | how many coins is that? |  |
| 30–33 s | body2 | have stopped trading. Thirteen million of |  | the last cards flip; STOPPED TRADING · 13.4M OF 25.2M appears; the camera moves to the screen: 13.4 MILLION counts up | then why don't I know any of them? |  |
| 33–36 s | body2 | them. Nobody posts those. One long |  | NOBODY POSTS THOSE; the camera slides along the grey cards; then flies to the blue 5000-1 banner (THE LONG SHOTS board opens) | so what have I been looking at? |  |
| 36–39 s | lesson | shot won, and you know its name. Thirteen million |  | the 5000-1 banner close (YOU KNOW ITS NAME tag, '5000-1 · won' row); then wide on the grey stand, the second row '13.4M coins · died' | the hit lands: the one you can name vs the millions you can't |  |
| 39–42 s | lesson | died, and you can't name one. Maybe you're not |  | golden light on the grey stand with the one gold card; the screen dims; the camera starts down to you; the last card fades in | why does this moment pick my trade? (closing now) |  |
| 42–45 s | lesson | early. Maybe you only see the one that made it. |  | sunset on you in the front row holding the amber ? card; the card's second line appears, then the check line | payoff: you're not early, you only see the ones that made it |  |
| 45–46 s | lesson | (no words) |  | the camera pulls back slowly over you and the grey cards; the last card holds with its check line | the check stays on screen to be read |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
