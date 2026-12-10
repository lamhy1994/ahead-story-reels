# Straight A's (episode 61, turn format, 10 Dec 2026, 21:50 run)

**Mechanism both halves share (the mapping test):** memory keeps the good results and edits the bad ones up (a selection made by memory itself, positively biased recall). At a reunion everyone remembers being an A student; when remembered grades were checked, the A's were remembered right nine times in ten, the D's three in ten, and most mistakes moved the grade up. Your trades get the same edit: the wins stay, the losses fade, so the record in your head is better than the one on your statement, and that remembered record is the one that decides how much you trade.

Opening (`python3 hooklab.py pick`, episode 61): words scene · text captions · picture action · beat2 event · lock turn, CTA arm N. Built as picked: the first sentence is a cold open in the moment (12 words at most, no figure), captions from frame 0 with HOOK_SUB as the chip, the reunion already under way on frame 0 (A bubbles over heads, a waiter crossing, balloons rising, the camera moving), and at 1.5 s a second event (an A pinned on every face of the class photo on the school's screen and on the rest of the crowd). No crypto move passed in this run (trends/2026-12-10.md), so the episode is evergreen.

## Facts

1. "Researchers checked thousands of remembered grades against the real ones. The A's came back right nine times in ten. The D's, three in ten. And most mistakes moved a grade up."
   - Bahrick, Hall & Berger, "Accuracy and Distortion in Memory for High School Grades", Psychological Science 7(5), 1996; abstract on the APS site (https://www.psychologicalscience.org/journals/psychological-science/j.1467-9280.1996.tb00372.x/): "verifying 3,220 high school grades recalled by 99 college students"; "Accuracy of recall declined monotonically with letter grade, from 89% for grades of A to 29% for grades of D"; "Most errors inflated the verified grade." The abstract says the grades were verified; it does not say how (transcripts are the obvious source), so the video says only "against the real ones".
   - Second source, the same lab's larger follow-up: Bahrick, Hall & Da Costa, "Fifty Years of Memory of College Grades: Accuracy and Distortions", Emotion 8(1), 2008 (https://digitalcommons.owu.edu/psyc_pubs/18): "One to 54 years after graduating, 276 alumni correctly recalled 3,025 of 3,967 college grades"; "Eighty-one percent of commission errors inflated the actual grade." (Not quoted in the video; it confirms the direction: errors move grades up.)
   - A teaching summary that gives the same two figures: Lane Community College, Psychology 202 slides on memory (https://media.lanecc.edu/users/kime/Psy202memoryG.pdf), slide 11: "tendency to recall the good grades (89% accurate) and not remember the bad grades (29% accurate)".
   - On screen: "A's remembered right 89%" with 9 of 10 dots, "D's remembered right 29%" with 3 of 10 dots; of the other 7, 5 are drawn as up-arrows ("most", because the abstract gives no split for D's), and the chip "one study · 3,220 grades". `odds.py` prints the rounding.

2. "Your trades get the same edit. The winning trades stay sharp. The losing ones fade."
   - Walters & Fernbach, "Investor memory of past performance is positively biased and predicts overconfidence", PNAS 118(36), e2026680118, issue of 7 Sep 2021 (https://pmc.ncbi.nlm.nih.gov/articles/PMC8433511), abstract/significance: investors "tend to recall returns as better than achieved and are more likely to recall winners than losers".
   - CU Boulder Today, 7 Sep 2021 (https://www.colorado.edu/today/2021/09/07/overconfidence-bad-your-wealth): "Investors are also more likely to remember winning investments than ones that lost them money."
   - INSEAD news, 7 Sep 2021 (https://www.insead.edu/news/insead-research-overconfident-investor-trust-memory-can-result-bad-investments): "...are more likely to recall winners than losers."
   - "Stay sharp" and "fade" are the picture of that finding (the tiles), not a measured fade.

3. "But remembering winning feels like proof you're good." The rehook. Walters & Fernbach, abstract: "investors were biased to recall returns as higher than achieved, and larger memory biases were associated with greater overconfidence and trading frequency"; study 1 (411 US investors, their own financial statements): the investors expected to beat the S&P 500 by 13.0% on average, and 21.1% at one standard deviation more memory bias.

4. "In one study, investors remembered their trades making 30%. Their statements said 22%." Walters & Fernbach, study 2 (144 investors recruited on Prolific, trades in the first half of 2020): "Participants reported a higher average return in the memory phase (M = 29.6%...) than in the statement phase [M = 21.6%...]". Said and shown as 30% and 22%; the panel adds "the gap: 8 points" (29.6 − 21.6 = 8.0, `odds.py`) and "Walters & Fernbach, PNAS 2021 · study 2".

5. "And the bigger the gap, the more they traded." Walters & Fernbach, abstract: "larger memory biases were associated with greater overconfidence and trading frequency"; study 1: "the degree of positivity bias was associated with greater trading frequency".

6. The ending ("A remembered A is harmless. A remembered win places your next trade." / "Maybe you didn't get better at trading. Maybe you just forgot the D's.") is the felt line, not a fact; "maybe" because it is not true of everyone. The last card's check ("Before your next trade: check your statement, not your memory.") matches INSEAD's summary of the paper's third study: "investor overconfidence could be dispelled by exposing investors to their true past returns." No advice to buy, sell or hold, no promise, no prediction, no platform, no coin.

7. Made up and said so in the footnote: the classmates, the report card on the screen (remembered A A A A A A, real A B D A C D), the class photo, the trading chart at the turn and the twenty trade tiles (12 wins, 8 losses).

## Not sure
- The PMC copy of Walters & Fernbach that was read loaded only about half of the text; the study 2 means (29.6% and 21.6%), the abstract and the significance statement were read word for word. Study 3's details (its sample, whether its data came from statements) were not, and the video uses nothing from it except INSEAD's one-line summary behind the check line.
- Study 2's "average return" is the average the investors gave for their own trades from memory against what their statements showed; the statement average includes trades they did not recall, which is part of the effect (losers are forgotten more often).
- The grade study is about US high school grades recalled by college students; the reunion is the everyday picture of it, not a study of reunions.
