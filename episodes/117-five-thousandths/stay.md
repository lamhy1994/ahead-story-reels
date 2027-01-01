# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Every photo finish hides something the gold medal |  | The pack charges at the line with the camera running beside it; at 1.5 s they dip together: flashes across the stand, a light along the line, PHOTO on the big screen | what doesn't the gold medal tell you? (the hook is open) |  |
| 3–6 s | hook | never tells you. You pick trading strategies |  | The photo-finish camera on its post with its tag; then you in the front row, your phone lighting up, the big screen behind you flipping to two strategy lines | what has a photo finish got to do with my trading? |  |
| 6–9 s | lock | the same way. Here's why. The Olympic hundred |  | The screen: lines A and B racing; crane up behind the line to the eight runners standing beyond it; down to the replay panel (two torsos at the line) and two glowing figures at the line | the same way as what? what did the photo hide? |  |
| 9–12 s | body1 | metres in Paris was won by five thousandths of |  | The gap label '0.005 s ≈ 6 cm' lands on the replay panel; at 11.3 s the board: RESULT, 9.784 / 9.789, then +0.005 s pops in amber | five thousandths: so who was really faster? |  |
| 12–15 s | body1 | a second. But even the winner thought he'd lost. |  | From the board to the winner with his hand on his head and his tag; the quote card 'I think you had that one.' drops in | if even he couldn't tell, what did the medal decide? |  |
| 15–18 s | body1 | before the Games, the runner-up had run faster |  | The quote card; then the board BEFORE THE GAMES, the runner-up's 9.77 appears in green | who is really faster? |  |
| 18–21 s | body1 | than the winner ever had. So test two strategies |  | WINNER'S BEST 9.81 and '0.04 s faster' land; the camera swings behind two lanes of forty white tiles | so what did the race prove, and what about my strategies? |  |
| 21–24 s | body1 | for a month: fifty-three wins in a hundred against |  | The tiles flip green and red one by one up both lanes; tags A 53 in 100 and B 52 in 100; the board counts each lane's wins | which one wins the month? |  |
| 24–27 s | body1 | fifty-two. The weaker one does as well or |  | The last tiles flip; B's lane glows and the camera pushes to its end: B 23 wins, A 21, B WINS THE MONTH; the dots panel opens | payoff: the weaker one won the month; opens: half the time? |  |
| 27–30 s | rehook | better about half the time. It feels like proof, |  | 100 dots fill and 51 light up, '51 months in 100'; then you in the stand with your phone glowing | then why do I trust the month? |  |
| 30–33 s | body2 | so you switch. The better one needs |  | You and your phone (the switch); crane up over the infield; the first rows of the carpet of trades appear | how long would it take to really know? |  |
| 33–36 s | body2 | about eight thousand trades to win nine in ten. | 3+ numbers | The carpet fills the infield row by row; the counter climbs to 8,200; the board adds 'at 40 a month: about 17 years' | so what does one month prove? | 3+ numbers: two are spoken (eight thousand, nine in ten); the panel carries one figure (8,200) and the board its years, each arriving in turn with the carpet, so the row reads as one picture |
| 36–39 s | body2 | One race can't prove who's faster, and one month |  | Back at the line: the two glowing figures and the light again, the tag 'the line'; the hit panel: '1 race can't prove who's faster' lights | then what did I actually find? |  |
| 39–42 s | lesson | can't prove which strategy is. Maybe you never |  | '1 month' lights on the hit panel; the camera leaves the line; the last card opens on 'Maybe' | closes the hook: the medal never tells you who is faster, the month never tells you which strategy is better |  |
| 42–45 s | lesson | found the better strategy, just the luckier month. |  | You in the front row in the golden light with your tag; the card's second line appears | payoff: maybe it was just the luckier month |  |
| 45–48 s | lesson | (no words) |  | The check line fades in under the card, then the amber pointer foot opens (Run your own numbers) | the check the viewer can use before switching; the pointer to the calculator |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5 frames/k`
