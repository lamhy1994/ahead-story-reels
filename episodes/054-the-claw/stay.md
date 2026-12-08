# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Why does the claw always let go right before you |  | the claw already carrying the teal toy toward the chute on the cover; on 1.55 s it slips and drops halfway (beat 2), the camera pushes in to the glass | why does the claw let go? the toy dropping is the question happening |  |
| 3–6 s | hook | win? Your trades do it too. Here's |  | the claw opens over the chute on nothing (tag 'chute'); on 'trades' the back wall of the machine turns into a price chart and a line climbs to just under TARGET, then falls to STOP | what do my trades have to do with a claw machine? |  |
| 6–9 s | lock | why. The owner can set the grip: full strength, |  | crane up and out; the owner walks in with his keys (tag 'owner'); the grip setting board pops up and its bar slides from weak to full on 'full strength' | who decides when it lets go? the owner does: payoff of the hook question starts |  |
| 9–12 s | body1 | say, once in fifteen goes. The rest |  | close on the claw glowing gold; the fifteen bulbs on the marquee light up, one gold and fourteen grey, and the board shows '1 go in 15' | so the other fourteen goes are set to fail: what happens on those? |  |
| 12–15 s | body1 | of the time, it lifts the toy and lets it slip. | dense (11 words) | the claw goes over a toy, grabs it, lifts it ('weak grip' tag) and the toy slips out on 'slip' | watching the near miss happen again, in close | dense (11 words): it is the action being shown as it is said (grab, lift, slip), so every word has its picture |
| 15–18 s | body1 | And that slip keeps you paying: people shown |  | you put another coin in the slot ('one more go $1'); the study board slides in over the pier | why would anyone keep paying? the study is about to say |  |
| 18–21 s | body1 | near misses played a third more games. On |  | the bars fill: no near misses 100, near misses 133; '+33% more games' lands | payoff: near misses keep people playing; next: what about trades? |  |
| 21–24 s | body1 | a trade, nobody sets the grip. Chance does. |  | back to the chart: 'your trade' at the entry between TARGET and STOP; the owner walks off on 'nobody'; on 'chance' a coin flips over the machine | if nobody sets the grip on a trade, what makes it slip? |  |
| 24–27 s | body1 | But every slip feels like you nearly had it. |  | rehook: the line climbs, white dot, almost touches TARGET ('so close…'), then turns red and slides down to STOP | it felt like you nearly had it: is that real? |  |
| 27–30 s | rehook | Even on a pure coin flip, one losing trade |  | wide over the pier in golden light; the board of three losing trades appears, 'pure coin flip · no fees'; the first two trades draw down to STOP with an ✕ | how many of my losing trades looked like near misses? |  |
| 30–33 s | body2 | in three gets halfway to your target first. |  | the third trade climbs above the halfway line before it falls; the HALFWAY line lights amber and '1 in 3 got halfway first' lands | payoff: one in three losers gets halfway by pure chance |  |
| 33–36 s | body2 | The toy got halfway to the chute. Your trade |  | cut back into the glass: the claw carries a pink toy and stops exactly halfway to the chute ('halfway to the chute'); behind it a new line rises on the chart | will this one make it? |  |
| 36–39 s | lesson | got halfway to the target. Maybe you |  | the HALFWAY line appears on the chart and the line stops on it ('halfway to the target'); the toy still hangs halfway; on 'Maybe' the last card comes in | the same halfway on both sides: does halfway count? |  |
| 39–42 s | lesson | weren't close. Maybe almost is just what losing |  | on 'close' the toy slips and drops and the line falls to STOP; the camera pulls back to you at the machine at sunset; the card's second line | the felt line lands: almost is what losing looks like |  |
| 42–45 s | lesson | looks like. | quiet (2 words) | dusk: the string lights and marquee come on, the Ferris wheel turns behind; the card's check line fades in | the check to keep: judge a trade by where it closed | the last words and the hold on the last card: allowed to be quiet |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5 frames/k`
