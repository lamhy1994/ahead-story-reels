# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Saturday afternoon, every friend at this party |  | the party is already moving: you walk in through the gate, a ball flies between two kids, dancers sway; at 1.5 s amber threads shoot from you to your three friends and white ones fan out from each of them | the banner says your friends really do have more friends: is that true, and why? |  |
| 3–6 s | hook | knows more people than you. It's the same reason |  | count tags pop over your friends (8, 7, 6) and over you (3); the camera swings in to you; the amber chip "same reason · your trading feed" | the claim is shown (they do know more people), then a jump to trading that makes no sense yet |  |
| 6–9 s | lock | every trader you follow seems to win. Here's |  | every guest holds up a green ▲ trade card, yours is red; the camera crosses to the popular one, tagged | why would a party explain your feed? "Here's why" promises the answer |  |
| 9–12 s | lock | why. Someone with fifty friends turns up |  | fifty mint threads shoot out of the popular one over every fence while the camera rises high above the garden | the reason starts: fifty friends, where does that lead? |  |
| 12–15 s | body1 | in fifty friend lists. So the popular ones get |  | a board of fifty friend lists fills, his dot lighting in every one; the camera comes down to you and your three friends | so what does that do to your friends' numbers? |  |
| 15–18 s | body1 | counted again and again. On Facebook, |  | the threads from each of your three friends to the popular one flash amber, "counted ×1, ×2, ×3"; the camera pulls up for the study | the reason lands; is it real? "On Facebook" brings the proof |  |
| 18–21 s | body1 | nine in ten people had fewer friends than their friends. |  | the study board: nine of ten dots light amber, the tenth white; "had fewer friends than their friends" and the 92.7% source line | the number lands: nine in ten, so the viewer is in the majority |  |
| 21–24 s | body1 | In your feed, winners post the screenshot. |  | a giant screen rises at the back of the garden; the winners raise their green cards again and the cards fly up into it, "winners post" | what does the feed have to do with it? the first posts arrive |  |
| 24–27 s | body1 | Losers go quiet. But a feed |  | close on a loser: his red card greys and sinks, "losers go quiet"; then the screen packed with green posts from below | the same mechanism in trading lands; "But a feed..." opens the rehook |  |
| 27–30 s | rehook | full of wins feels like proof you're behind. It |  | from behind you under a screen full of wins; your red card pops, "you · your loss"; on "It isn't" the camera swings in to you | is a feed full of wins proof you're behind? "It isn't" promises why |  |
| 30–33 s | rehook | isn't. Say you and a friend both win five trades |  | you close at sunset; the two-row board drops in and ten squares a row fill green and red at the same moment | what is the trick if the records are the same? |  |
| 33–36 s | body2 | in ten. You see all ten of yours. Of his, |  | your row lights up, all ten; "same record: 5 wins in 10" | what do you see of his? |  |
| 36–39 s | body2 | just the five wins. The party hides |  | his five red squares go dark one by one; "you see: yours 5 in 10 · his 5 in 5"; the camera cranes up over the party | payoff: the same record, and his looks perfect; then back to the party |  |
| 39–42 s | lesson | who stayed home. The feed hides who lost. |  | the neighbours' lit houses beyond the fence, two "stayed home" tags; then behind the screen a pile of red cards, "lost · never posted" | the hit: what the party and the feed both hide |  |
| 42–45 s | lesson | Maybe you're not behind. Maybe yours are the only |  | back down to you at dusk under the string lights, the screen glowing behind; the last card "Maybe · You're not behind." and its second line | the line that is felt, about the viewer |  |
| 45–48 s | lesson | losses you see. | quiet (3 words) | the check line "Before you compare: how many of their losses have you seen?" fades in under the card; string lights glow | the takeaway to screenshot | the quiet row is the planned hold on the last card (TAIL 2.9 s) so it can be read |
| 48–48 s | end card | (no words) |  | the last card holds | end of the video |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5,48 frames/k`
