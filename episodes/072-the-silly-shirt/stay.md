# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Walk in late in a silly T-shirt, and you're sure |  | frame 0: the hall full of students, you walking in along the front (5 MINUTES LATE tag); at 1.5 s a spotlight drops on you and eyes pop up over every head while the camera pushes in | did the whole room really notice? |  |
| 3–6 s | hook | the whole room noticed. You do the same thing |  | the camera pulls back over a sea of eyes (THE WHOLE ROOM? chip), every head turned to you; then the camera lifts up over the hall | what has a T-shirt got to do with trading? |  |
| 6–9 s | lock | when you trade. Here's why. Students |  | the camera swings round to the screen: A COIN · TODAY, YOU BOUGHT, the eyes gone; then it rises over the whole hall | why, then? (the bridge: Here's why) |  |
| 9–12 s | body1 | who tried it guessed half the room would remember the shirt. | dense (11 words) | the eyes come back over every head and the screen's 40 seats are all amber; on half, half the eyes vanish and half the seats turn grey; the board: the wearers guessed 1 in 2 | and how many really remembered? | the 11 words are one picture: eyes over every head, then half of them; the board repeats only the guess |
| 12–15 s | body1 | About a quarter did. Everyone else |  | on quarter, the eyes drop to one head in four and the seats to 10 of 40; the board adds who really did: 1 in 4, with its source | why so few? |  |
| 15–18 s | body1 | was busy being the star of their own day. |  | the camera swings round to the front; each student who didn't notice gets a warm glow of their own; THE STAR OF THEIR OWN DAY chip | so where do I do this? |  |
| 18–21 s | body1 | You buy, the price dips, and it feels |  | round to the screen: YOU BOUGHT, then the line drops under the entry and a red −1% pops | did the market really see me? |  |
| 21–24 s | body1 | like the market saw you. But it happens almost |  | an eye pops on the chart (IT SAW YOU?) and the spotlight finds you in the front row; then the screen fills with ten small charts, one by one | is it just luck? |  |
| 24–27 s | rehook | every time, so it can't be luck. It |  | the ten charts: seven dip red, three stay green, 7 dipped 1%; EVERY TIME? chip; then the screen clears to 100 empty tiles | is it luck or not? |  |
| 27–30 s | body2 | is. Three days in four, the price drops 1% | 3+ numbers | the 100 tiles fill row by row, mostly red, the counter climbs; the strip under the screen: a coin that moves 3% a day dips 1% under where you bought, 3 days in 4 | then why does it feel like it's me? | the numbers are the picture: the tiles fill while they are said; 3% is only on the strip, never said |
| 30–33 s | body2 | below where you bought. That's not about you. |  | the grid stops at 74 red; then EVERYONE WHO BOUGHT HERE: a row of amber dots along the entry line and the price dips under all of them; the camera rises over the hall | so was anyone after me at all? |  |
| 33–36 s | body2 | It's everyone who bought there. Three in four forgot |  | a red −1% pops over every student's head at once and the dots turn red; then golden light, the screen splits: FORGOT YOUR SHIRT · 3 in 4 | so it was never about me? |  |
| 36–39 s | lesson | your shirt. Three days in four, the dip comes |  | the other half lights up: THE DIP COMES · 3 days in 4, three red days and one green | then why does it feel so personal? |  |
| 39–42 s | lesson | anyway. Maybe nobody was watching. |  | the last card comes up (Nobody was watching) and the camera swings round to the front in sunset light, down to you in your seat | the hook's question closes: nobody was watching |  |
| 42–45 s | lesson | Maybe the market never knew you were there. |  | the close-up on you behind your desk, the silly face on your shirt, the rows behind you; the card's second line | the felt line lands: the market never knew you were there |  |
| 45–47 s | lesson | (no words) |  | the check line fades in; the camera eases back and the you tag comes up | a beat to read the check line |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5 frames/k`
