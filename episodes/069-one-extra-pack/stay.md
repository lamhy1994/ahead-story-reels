# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | When the toilet paper ran out, was it the hoarders, or you? | dense (12 words) | the whole aisle in daylight: a full shelf of toilet paper, a pack already flying into a trolley, five packs leave at once at 1.5 s; then the hoarder's mountain of packs with its tag | the hook's question: the hoarders, or me? (each viewer picks a side) | dense: 12 words is the versus hook itself; the captions carry it and the picture changes three times (aisle, burst of grabs, the hoarder) |
| 3–6 s | hook | The same thing turned a crypto dollar into 12 cents. |  | you and your trolley with the '+1 extra pack' tag, then up to the shelf sign: it flips from TOILET PAPER to '1 CRYPTO DOLLAR $1.00' and drops to $0.12 in red | how can a dollar become 12 cents? (and was it me?) |  |
| 6–9 s | lock | Here's how. Factories never stopped. |  | the sign flips back; the camera flies to the back of the shop: a conveyor out of the stock room, packs riding it, 'running 24 h a day' | then why were the shelves empty? |  |
| 9–12 s | body1 | Shops just keep very little. So everyone |  | over the shelf: it is one pack deep ('the shop keeps very little'); the crowd streams in from the doors | what emptied them? (the crowd is the answer coming in) |  |
| 12–15 s | body1 | grabbed one extra pack, and sales jumped 845%. |  | from above: 26 shoppers, each takes one pack, packs fly into the trolleys, the shelf goes bare; the sales card rises to +845% | the number lands (845%): and why didn't it stop? |  |
| 15–18 s | body1 | And every empty shelf made |  | the +845% bar card holds, then down to the shelf: gaps everywhere, 'an empty shelf → grab more' | why didn't it stop there? (every gap pushes the next shopper) |  |
| 18–21 s | body1 | the next shopper grab two. In 2022, |  | two late shoppers come in and take the last packs two at a time ('grab 2'); the shelf fills with gold coin stacks; the sign reads '1 CRYPTO DOLLAR $1.00' | what's the crypto dollar, and will it hold? |  |
| 21–24 s | body1 | TerraUSD was a coin built to always be worth |  | the TerraUSD ticker draws a flat line at $1 from Sep 2020; the coins shine all along the shelf; '1 coin = $1' tag; the camera swings slowly | was it always worth a dollar? |  |
| 24–27 s | body1 | a dollar. Then it slipped to 99 cents. |  | the sign turns red at $0.99, one stack wobbles, the ticker's line dips and turns red | is one cent such a big deal? |  |
| 27–30 s | rehook | Just one cent. But everyone saw an empty |  | 'just one cent?' chip; then up and wide: four stacks vanish (a gap), all 26 heads turn to it, yellow '!' marks pop over them | what did everyone do? (the rehook's question) |  |
| 30–33 s | body2 | shelf. They ran, and each exit made the next one worth | dense (11 words) | everyone grabs a coin stack and runs for the doors; the ticker falls tick by tick to $0.31; the stacks left on the shelf go grey | how low did it go? | dense: 11 words inside the run; the picture is the run itself, one grab per word |
| 33–36 s | body2 | less. In a week, 12 cents. One extra |  | back to the sign: $0.12 in red, a few grey stacks; the ticker ends 'as of 14 May 2022'; the hit card starts (1 extra pack → shelf icons empty) | 12 cents lands; so who emptied it? |  |
| 36–39 s | lesson | pack emptied the shelves. One missing cent emptied |  | the hit card: the shelf icons empty one by one, then '1 missing cent → $1.00 $0.12'; the bare aisle at sunset behind it | so was it me? |  |
| 39–42 s | lesson | a dollar. Maybe nobody panicked. Maybe |  | the hit card leaves; the camera comes down to you at dusk; the last card: 'Nobody panicked.' | the hook closes: it was everyone, careful at once (you too) |  |
| 42–45 s | lesson | you were all careful at once. |  | the card's second line 'You were all careful at once.' and the check line fade in; you and your trolley under it, warm light | the felt line lands; the check to keep |  |
| 45–45 s | end card | (no words) |  | the last card holds with the check line; you under it | the check: what holds it up if everyone leaves at once? |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
