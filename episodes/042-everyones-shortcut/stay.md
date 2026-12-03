# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Your map app finds a shortcut, and so does everyone |  | frame 0: you, the amber car with its ring, turn off the jammed avenue at the corner under a 'shortcut · 6 min faster' tip, people waiting at the crossing; the camera pulls back and at 1.5 s the same 'shortcut →' tip pops over every car behind you | will they all follow you down there? |  |
| 3–6 s | hook | else's. Your best trading pattern dies the same |  | the side street fills with their cars; a chart board rises behind the roofs, its green line climbs and turns over red on 'dies' | what has a jammed side street got to do with my trading pattern? |  |
| 6–9 s | lock | way. Here's why. Every driver picks the |  | the camera cranes straight up into a map of the whole loop; from 'driver' (8.1 s) an amber route snakes out along the shortcut | why does the shortcut jam if it is faster? | weakest row: the map held still under the explanation, so the route ribbon now starts on 'driver' (8.1 s) instead of 'fastest' (9.6 s) |
| 9–12 s | body1 | road that's fastest for them. In the classic example, |  | the route reaches the far end, 'fastest · for each driver' tag; at 'classic' the Braess board pops up with its two roads and the shortcut | what is the classic example? |  |
| 12–15 s | body1 | all four thousand pick the same one. And the shortcut | 3+ numbers | the counter runs up to 4,000 drivers and the shortcut route lights amber across the diagram; then the minutes row 'before 65 min' appears | what does the shortcut do to them? | 3+ numbers: it is one figure (four thousand); 'one' is 'the same one', not a number |
| 15–18 s | body1 | makes every one of them fifteen minutes later. |  | 'with the shortcut 80' in red, then the '+15 min · every driver' stamp; the camera closes in on the jammed loop and tags you 'in everyone's shortcut' | payoff: the shortcut made every driver later |  |
| 18–21 s | body1 | A winning pattern is a shortcut too. |  | the camera rises from the map to the board; 'your pattern' tag; a new green line draws itself | how is a trading pattern a shortcut? |  |
| 21–24 s | body1 | It pays until everyone knows it. But it worked for |  | dots pile onto the line on 'everyone knows it' and the line goes flat; 'everyone knows it' tag; the rehook chip 'it worked for months' | it worked for months: isn't that proof? |  |
| 24–27 s | rehook | months. That's proof, right? That's what brought the crowd. |  | close on the board, months of green under the crowd of dots; on 'crowd' the camera swings out over the whole jammed shortcut and the avenue, 'the crowd' tag | payoff: the proof is what brought the crowd |  |
| 27–30 s | body2 | One study tracked ninety-seven patterns from research |  | the study board pops; 97 green dots light up one by one; the camera drifts west over the jam | what happened to the 97 once they were published? |  |
| 30–33 s | body2 | papers. Once published, they paid less than |  | two bars: 'before they were published' and 'after'; the after bar shrinks to 42%, counting down | payoff: less than half as much |  |
| 33–36 s | body2 | half as much. The best ones fell the most. |  | 'less than half' lands; 'The best ones fell the most.' appears; the sky turns to sunset over the jam | what does that mean for me? |  |
| 36–39 s | body2 | Four thousand cars, you'd see. Four thousand | 3+ numbers | the camera drops to street level and looks down the endless queue on the avenue at dusk, headlights on; '4,000 cars · you see them' tag | you'd see four thousand cars, so what can't you see? | 3+ numbers: the same figure twice on purpose (the mirror line), one number |
| 39–42 s | lesson | traders on a chart, you won't. Maybe your pattern |  | the camera swings up to the board: the dots (traders) pop onto the line and vanish on 'won't', '4,000 traders · you don't' tag; the last card opens on 'Maybe' | payoff: the crowd on a chart is invisible |  |
| 42–45 s | lesson | didn't break. Maybe it just got popular. |  | 'It just got popular.' lands on the card; the camera comes down to you in the jam at night, ring and 'you' tag under the card | the felt line lands |  |
| 45–46 s | lesson | (no words) |  | the check line 'Before you trust a pattern: how many others know it?' fades in under the card | the check to take away |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
