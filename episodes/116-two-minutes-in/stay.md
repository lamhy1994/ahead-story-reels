# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | One-nil after two minutes, eighty-eight still to play, |  | frame 0: the beer garden from behind the crowd, red shirts with arms and scarves up, GOAL! on the big screen, you (amber, ring) in the front row; at 1.5 s the whole garden leaps again, pints up, beer spray, notes rise; at 2.3 s a quick move to the screen: 2:03 on the clock | is it too early to sing? |  |
| 3–6 s | hook | and the pub is already singing. You'll do the same |  | the screen with the 88 MINUTES STILL TO PLAY tag; at 3.7 s a swing to a singing table from the front, scarves up, notes rising, ALREADY SINGING tag; at 5.8 s to you, your phone lighting green | what has my trading got to do with a pub? |  |
| 6–9 s | lock | with your first week of trades. Here's why. |  | the SAME THING · YOUR FIRST WEEK chip; at 7.0 s the camera swings round to the screen, now YOUR WEEK 1 with candles and ▲ UP; at 8.5 s up over the garden, top down | what same thing, and why? |  |
| 9–12 s | lock | The team that scores first wins about seven |  | FIRST GOAL on the screen over the crowd; the panel of ten balls pops in and the wins turn green one by one | is that just the better team winning? |  |
| 12–15 s | body1 | matches in ten. Even between equal teams, |  | 7 in 10 lands on the panel; at 14.2 s the screen wipes to two equal grey shirts and a spinning coin | then why does one goal matter so much? |  |
| 15–18 s | body1 | with random goals, the first scorer wins |  | the coin spins on the screen; at 16.1 s a swing to the garden from the side, the equal-teams panel pops in, the first two balls turn green | how often does the first scorer win? |  |
| 18–21 s | body1 | two games in three. With so few goals, |  | 2 games in 3 lands; at 20.2 s the screen wipes to three empty goal slots | why is one goal so big? |  |
| 21–24 s | body1 | one goal is a third of the score. So a |  | a ball drops into the first of three slots, 1 GOAL ≈ ⅓; at 24.1 s to you, your phone green | so what is my first goal? |  |
| 24–27 s | body1 | winning first week feels just as big. |  | YOUR WEEK 1 · ▲ UP over you, the garden singing under the lights; at 26.1 s you throw your arms up with a scarf | does a good first week mean a good year? |  |
| 27–30 s | body1 | But a week is one of fifty-two. With no |  | the camera pulls up and back over the garden; a calendar of 52 weeks rises over the pub roof, week 1 amber, the ONE WEEK · OF 52 chip | so how much does one week tell me? |  |
| 30–33 s | body2 | edge, a winning first week ends in a winning |  | the other 51 weeks flip green and red one by one; the 100-dot panel pops in and fills | how often does the whole year end up? |  |
| 33–36 s | body2 | year fifty-four times in a hundred. One goal |  | 54 in 100 lands, then after a losing first week 46; at 35.9 s a swing down to the screen: the match again | so should I be singing? |  |
| 36–39 s | lesson | can decide a match. One week can't decide a year. |  | the two-row panel: one goal, one of three balls lit; at 37.8 s up to the calendar, one amber tile of 52, the second row lights | the same one on both sides lands: one goal can decide a match, one week can't decide a year |  |
| 39–42 s | lesson | Maybe you haven't won or lost yet. |  | the calendar sinks behind the pub at dusk; the camera comes down to the garden under the festoon lights; the last card comes in | so where does that leave my year? |  |
| 42–45 s | lesson | Maybe it's just two minutes in. |  | the card's second line; the tag THE MATCH: 2:44 · STILL 87 MIN TO PLAY; the crowd sways and sings, notes rise | the hook's question closes: it is still early (2:46 on the clock) |  |
| 45–47 s | end card | (no words) |  | the check line, then the amber pointer foot opens (Run your own numbers) | the check to use before you change anything |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5 frames/k`
