# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | The biggest score on a dartboard sits right |  | a pub garden on Christmas Eve in daylight: your dart lands in the 5, the treble 20 lights gold with “60 · treble 20”, your next dart thuds into the 1 at 1.5 s, the landlord walks in with drinks, the camera pushes in | why would the biggest score sit next to a 1? (UNLUCKY? on the cover) |  |
| 3–6 s | hook | between a one and a five. You aim at it |  | the 1 and the 5 light up amber either side of the 20; the giant word lifts away; the camera closes on the board; a green chart starts drawing across it | what has a dartboard got to do with my trading? |  |
| 6–9 s | lock | every time you trade. Here's why. |  | the chart climbs through the 5 to a top in the treble 20 (TOP) and crashes through the 1 (DROP ▼), “every time you trade” chip; then the board clears | why is a chart's top like the treble 20? |  |
| 9–12 s | lock | Miss the treble 20 by a finger's width, |  | close on the treble 20: a cyan aim mark, “aim: treble 20”, an amber ring a finger's width round it, a dart flies in past the camera | where will that dart land? |  |
| 12–15 s | body1 | and you hit the one. A chart's top is the |  | the dart thuds into the 1, the 1 lights amber, a red 1; the camera pulls back and the chart draws again | so what is my treble 20? |  |
| 15–18 s | body1 | same: the drop sits right beside it. |  | the chart reaches its top in the treble 20 (TOP), then the red drop right beside it (DROP ▼) | what happens if I aim at the top? |  |
| 18–21 s | body1 | Aim at your best guess of the top, and half the time | dense (12 words) | the camera rises; ten little charts slide up under the board, each with a dashed line for your sell; ✓ and ✗ tick in, the count climbs (0, then 3 of 10) | how many turn before my sell? | one sentence; the ten charts and the count carry it, a new mark every 0.12 s |
| 21–24 s | body1 | it turns first. But the pros aim |  | the count reaches 5 of 10: “half the time, it turns first”; the panel drops away; the pro in a pink-collared shirt walks to the oche and throws, you step aside | but don't the pros aim at the treble 20? |  |
| 24–27 s | rehook | at the treble 20. It only pays if your |  | the pro's three darts land in the treble 20: a big 180, the garden cheers; close on the cluster, the ring a finger's width round it, “only if you stray less than this” | how far do my darts stray? |  |
| 27–30 s | body2 | darts stray less than a finger's width. |  | fourteen white dots, the pro's spread, pop up one by one inside the ring | and if mine stray more than that? | the dots were added after the first sheet: the row had no new picture |
| 30–33 s | body2 | So for a beginner, it averages about 10 a dart. |  | the camera pulls back: sixty amber dots spray over the 1, the 5, the 12, the 18 and off the board; the panel counts up to 10.2 | is 10 a dart good or bad? |  |
| 33–36 s | body2 | Throw at random, and you'd average almost 13. |  | sixty white dots land all over the board at random; the second bar grows past the first: 12.8, the panel pulses | then why do I keep aiming at the top? |  |
| 36–39 s | body2 | You'd laugh at a beginner throwing for |  | golden light; the camera swings back over the garden: your teal friend steps up to the oche (“60?”), your red friend and the landlord bounce with “ha!” bubbles | what about me? |  |
| 39–42 s | lesson | 60. Then you aim for the top. |  | the wild dart sticks in the cabinet corner; behind you your arm goes up, the chart draws on the board with your sell bar just above its top, and it turns first (turned first) | so what is wrong with me? |  |
| 42–45 s | lesson | Maybe it isn't your aim. Maybe it's the target. |  | sunset; snow begins to fall; the camera pulls back over the garden and the fairy lights; the last card: “It isn't your aim. / It's the target.” | the payoff: the hook's question closes (the target was the trap) |  |
| 45–47 s | lesson | (no words) | quiet (0 words) | the check line fades in under the card; the snow keeps falling; the camera drifts; the fairy lights twinkle | the last card stays up to be read | the tail (TAIL 2.9 s): the card and its check line need the time |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5 frames/k`
