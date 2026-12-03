# The Eighth Fold (episode 41, turn format, evergreen; made 3 Dec 2026)

**Mechanism both halves share: doubling.** Every fold in half doubles the layers, so each new fold is as big as all the folds before it put together, and after about seven (128 layers) the paper is a block too thick to bend. Doubling the next trade after every loss works the same way: each new trade is bigger than all the ones before it together (1 + 2 + ... + 64 = 127, then 128), so a run of losses runs into a wall after about seven.

Opening (hooklab.py pick, episode 41): words you · text banner · picture action · beat2 event · lock turn · CTA N. Built as picked:
- words you: "Fold a sheet of paper in half seven times, and you're stuck." (you're in the first sentence, no money in it)
- text banner: HOOK "Why paper won't fold / an *eighth* time", HOOK_SUB "the paper-folding limit", on screen from frame 0 to the end
- picture action: frame 0 is the classroom in daylight from the front right, you (amber, front row) in the middle of your first fold with the flap standing up, three classmates at their desks folding too, the camera moving
- beat2 event: the seventh fold lands with a thud at 1.62 s ("seven"), the fold tag pops to 7
- lock turn: "You hit the same wall when you trade. Here's why." (starts at 3.9 s); the board behind the class flips from FOLD IT 8 TIMES? to a chart of your trades on "wall"

News channel (Keith, 30 Nov 2026): looked at 13:50 MYT, nothing passed (trends/2026-12-03.md: Ritual has no ending yet, the other big movers are under the threshold or have no ending; the web search found only older events). Evergreen.

## Facts

1. "Fold a sheet of paper in half seven times, and you're stuck." An ordinary sheet goes about seven times, then the folded wad is too thick to fold again.
   - Christopher S. Baird, "What stops a piece of paper from being folded more than seven times?", Science Questions with Surprising Answers, West Texas A&M University, 7 Dec 2012, updated 8 Feb 2024: "a standard piece of printer paper ... can indeed only be folded seven times"; "Each fold in half makes a paper twice as thick"; the limit comes when "the paper stack becomes thicker than it is wide" (https://wtamu.edu/~cbaird/sq/2012/12/07/what-stops-a-piece-of-paper-from-being-folded-more-than-seven-times/). He adds that thinner paper goes further (half as thick: eight folds).
   - Ivars Peterson, "Folding Paper in Half—Twelve Times", Science News, 22 Jan 2004: "it is difficult to get beyond about seven or eight folds when you start with, say, a sheet of newspaper"; "With each fold, the thickness doubles" (https://www.sciencenews.org/article/folding-paper-half-twelve-times).
   - Live Science, "How many times can you fold a piece of paper in half?": "the more a sheet is folded, the thicker the resulting stack becomes, and once the stack becomes thicker than it is long, there is nothing left to fold" (https://www.livescience.com/how-many-times-can-paper-be-folded).
   - Not said in the video: the record is 12 folds, by Britney Gallivan, a high-school student, with a sheet of tissue paper 4,000 ft (1,219 m) long (Live Science; Guinness World Records, 22 Oct 2025: https://www.guinnessworldrecords.com/news/2025/10/how-many-times-can-you-actually-fold-a-piece-of-paper-student-busts-myth). The two give 2001 (the challenge) and 2002 (the fold). The hook says "a sheet of paper" and the picture shows ordinary sheets on school desks; the footnote says "printer paper: about 7 folds".
2. "Every fold doubles the layers. Seven folds make 128 layers." 2^7 = 128 (odds.py, part 1: A4 at 0.1 mm per sheet is 12.8 mm thick after seven folds on a piece about 26 x 19 mm; Baird's rule of thumb gives 7.4 folds for letter paper).
3. "Now lose a trade, and double the next one to win it back. ... Seven losses later, your trade is 128 times the first." Said to "you" as a habit (SKILL.md §0), no study claimed. The arithmetic is ours (odds.py, part 2): stakes 1, 2, 4, ...; after seven losses 127 is lost and the next trade is 128; once it is placed 255 is on the line to win back 1 (the ledger on screen: 127 lost so far, 128 this trade, 1 to win back).
4. "Flip a coin 200 times, and seven tails in a row is more likely than not." Our own exact calculation (odds.py, part 3: a Markov chain, checked by simulation): at least one run of seven tails within 200 fair flips 54.4% (simulated 54.5%); within 100 flips 31.7%; it passes 50% at 178 flips; on average the first run of seven comes after 254 flips. The card on screen shows one fixed draw of 200 flips (seed 11 in odds.py: 99 tails, one run of exactly seven tails at flips 138-144) and "54%". A coin stands for a trade that wins half the time; real trades are not coin flips, and fees and funding are left out: the footnote says it is an illustration.
5. The last two lines ("Paper stops you at the seventh fold. Nobody stops you at the seventh loss." / "Maybe it wasn't bad luck. Maybe you just ran out of folds.") are the ending, not facts. The 256 stack on screen is the next doubling (2^8). The last card's check asks only "how many losses can you pay for?". No advice to buy, sell or hold, no promise, no prediction, no platform, no Bybit.

## Picture notes
- A drawn classroom: no real school, no logos, no real people. The board's chart is a few made-up candles under "YOUR TRADES", no coin or app named.
- The paper is drawn a little bigger and thicker than real paper so it reads on a phone; the block keeps the real shape (about as thick as it is wide).

## Stay check
Weakest row: 6-9 s ("Here's why. Every fold doubles the layers."): on the first sheet the stack was a flat pile until about 16 layers. Changed: while there are few layers the sheets spread apart, so the stack climbs from the first doubling (1, 2, 4, 8 sheets visibly rising over your desk). stay.md has every row.

## Not sure
- Whether viewers who have folded paper eight times (thin paper does it, Baird says) will push back in the comments: the hook says seven for an ordinary sheet, which is what the sources say for printer paper and newspaper.
- Episode 36 (Shopping Hungry) touched a bigger trade after a loss in one step; this one is about doubling again and again, and what that does by the seventh time.
