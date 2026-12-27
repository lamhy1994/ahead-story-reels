# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Ten minutes on the beach, and every beep is junk. |  | frame 0: you mid-beep (amber rings round your coil) among umbrellas, a sandcastle with kids and a second detectorist, your trail of holes and junk behind you; at 1.5 s you and both other detectorists dig up junk at once (pull tab ✕, can ✕, bottle cap ✕); at 1.8-2.7 s your trail's holes flash red one by one while the camera pushes in | why is every beep junk? (the hook's question) |  |
| 3–6 s | hook | Your trading signals dig up the same junk. |  | the camera swings to the shore and a price chart rises out of the wet sand and draws itself; your signal beeps on four of its dips ('your signal', 'buy?') and each turns 'junk ✕' | what have my trading signals got to do with a metal detector? |  |
| 6–9 s | lock | Here's why. To a detector, a gold |  | the chart sinks; the camera swoops over the sandcastle down to you, facing us, as a gold ring and a pull tab pop out of the sand under your coil | why, then? how can a detector mix them up? |  |
| 9–12 s | body1 | ring and a pull tab can show the same number. |  | the reading panel: as the coil beeps over the ring its pin lands on 30-39, then the pull tab's pin lands on the same band; 'the same number' and its source line | then why isn't half of what I dig gold? |  |
| 12–15 s | body1 | And the sand hides far more tabs |  | the camera rises high; the sand round you turns see-through: a blue-edged circle full of tabs, caps and foil, and one gold ring glowing | so what is the gold on a chart? |  |
| 15–18 s | body1 | than rings. On a chart, the real bottom |  | 'tabs · caps · foil' and 'one ring' tags; the camera swings back to the shore, the chart rises again and the ring flies up into its lowest dip | and what are all the other dips? |  |
| 18–21 s | body1 | is the ring. All the other dips are pull tabs. |  | 'the real bottom = the ring' glows gold; the tabs fly out of the sand into every other dip, those dips turn grey, three 'pull tab' tags pop | but isn't my signal good? |  |
| 21–24 s | body1 | But your signal is right nine times |  | the camera lifts high and back over the whole beach; the chip 'your signal · right 9 in 10 ✓' pops; amber beeps run along the chart's dips one after another | then how can it dig up junk? (the rehook's question) |  |
| 24–27 s | rehook | in ten. If one dip in twenty | 3+ numbers | the beeps keep running along the chart while the camera drifts round; at 26 s the panel of twenty dips flies in and fills tile by tile, one tile gold ('bottom') | how often is it right when it beeps? | the three numbers are one example said in two breaths (nine in ten, then one in twenty); the chip keeps 'right 9 in 10' on screen and the panel shows the 1 in 20 as it is said, so nothing has to be remembered |
| 27–30 s | body2 | is the bottom, it's still wrong two times in three. |  | three tiles get amber beeps (one gold, two grey); the two grey ones turn red ✕, the gold one ✓; 'it beeps 3 times: ring 1 · junk 2' | payoff: wrong two times in three; and so what do I do with a signal like that? |  |
| 30–33 s | body2 | You dig three holes for every ring. |  | golden light, back on you facing us: three digs in a row with sand flying: tab ✕, cap ✕, ring ✓ | what does this have to do with my trades? |  |
| 33–36 s | lesson | But on a chart, you bet big on every beep. |  | the camera swings to the chart: stacks of gold chips rise on three beeps ('bet big'); the two on junk dips collapse into the sand | so was my last bad trade just bad luck? |  |
| 36–39 s | lesson | Maybe it wasn't bad luck. Maybe you just |  | sunset; the camera drops to you as you turn to face us; the last card 'Maybe / Not bad luck.' comes up | what was it, then? |  |
| 39–42 s | lesson | bought another pull tab. |  | you hold up a pull tab ('another pull tab'); the card's second line, then its check line fades in | payoff: it was just another pull tab; the check to use next time |  |
| 42–43 s | end card | (no words) |  | the card holds over the sunset beach, you standing with the tab | the check line is read: ask how rare the real thing is |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42 frames/k`
