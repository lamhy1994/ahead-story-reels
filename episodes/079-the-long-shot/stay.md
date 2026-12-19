# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | The favourite, or the hundred-to-one long shot: which |  | The field gallops past you toward the post; the magenta long shot (100-1) surges from fifth to first; at 1.5 s it wins by a nose: the board flips to WON, torn tickets fly, the stand jumps | Which is the better bet? The long shot just won, so it must be the long shot? |  |
| 3–6 s | hook | is the better bet? You place that same bet when |  | You jump with your ticket (100-1, it came in!; the board: it paid $101); the camera rises to the big screen, where the odds board turns into a price chart whose last candle is the long shot | I place the same bet when I trade? How? |  |
| 6–9 s | lock | you trade. Here's why. The odds come from the |  | The long shot's candle is boxed in magenta, WHY? fills the screen; the camera pulls back over the stand and the screen shows where the bets go, a bar per horse | Why is it the same bet? |  |
| 9–12 s | body1 | crowd's own bets, and crowds overestimate tiny |  | Tickets fly from the crowd into the screen; the long shot's odds shorten from 150-1 to 100-1 on the screen and the board; at 'overestimate' a TOO MUCH badge pulses on its bar | So what does that do to what a long shot pays? |  |
| 12–15 s | body1 | chances. Over ten years of American races, |  | The screen switches to EVERY US RACE 1992-2001, 6.4 MILLION STARTS; the board readies '$1 came back'; the camera drops toward the track | What did a dollar come back as? |  |
| 15–18 s | body1 | a dollar on favourites came back ninety-five |  | Two giant gold coins pop up over the track, $1 each, labelled favourites and 100-1 shots; the favourite's coin loses a sliver: 95¢ | And the long shot's dollar? |  |
| 18–21 s | body1 | cents. Only thirty-nine on hundred-to-one shots. |  | The long shot's coin loses most of itself and turns red: 39¢ (the board counts down with it) | So where is my long shot when I trade? |  |
| 21–24 s | body1 | But on a chart, the long shot looks like a |  | The coins fade; the camera rises to the screen: a price chart draws in and its last candle shoots up, BREAKOUT?; the rehook chip 'a breakout... or a long shot?' | A breakout? How is that a long shot? |  |
| 24–27 s | rehook | breakout. It's whatever just jumped a quarter |  | The camera closes on the screen; the breakout candle grows and the counter runs to +25% (board too) | What happens after a jump like that? |  |
| 27–30 s | body2 | in one day. In American shares, those jumpers |  | IN ONE DAY lands; the screen switches to THE MONTH AFTER, US SHARES 1962-2005; the biggest jumpers' bar appears flat at 0.0% | Compared with what? And who is overpaying? |  |
| 30–33 s | body2 | then trailed the calmest by about one percent a month. |  | The calmest shares' bar rises to +1.0% beside the flat jumpers; the red -1% A MONTH badge stamps in | So who's overpaying? |  |
| 33–36 s | body2 | At the track, the crowd overpays for long shots. |  | The camera pulls back over the stand: the screen shows the long-shot ticket, OVERPAID stamps across it, and the crowd raises a sea of magenta long-shot tickets | And who's the crowd on a chart? |  |
| 36–39 s | lesson | On a chart, the crowd is you. |  | The camera dives down to you at the rail; your phone lights up with the +25% jump; the board turns YOU amber and a light comes up on you | Then what am I really buying? |  |
| 39–42 s | lesson | Maybe you're not buying the breakout. Maybe you're buying the hundred | dense (11 words) | Sunset; the crowd at the rail heads home; the camera rises over you alone at the rail and the last card comes up: MAYBE, You're buying | The hook closes: not the breakout... | Dense: the last line is two short sentences said slowly after a 0.45 s pause; the card carries the words, so nothing has to be read twice |
| 42–45 s | lesson | to one. | quiet (2 words) | 'the hundred to one' lands in amber on the card while the board flashes 100-1; the check line fades in under it | Payoff: you were buying the hundred to one; the check to keep: would I still want it without the jump? | Quiet: this is the held last card (TAIL); the board flash and the check line give it something new to read |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5 frames/k`
