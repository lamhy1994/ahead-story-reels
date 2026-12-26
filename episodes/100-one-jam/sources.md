# One Jam (episode 100, turn format, theme luck)

**Mechanism both halves share:** chance plus stopped sampling (the hot stove effect). One unlucky first try makes you stop, and once you stop
the bad luck can never be corrected; a lucky first try keeps being tested until it is found out. So the mistakes that get fixed are the
hopeful ones ("a slow road is fast"), and the good roads and good strategies you met on a bad day stay on your never-again list.

Opening built: words = command, text = captions, picture = action, beat2 = event, lock = turn (`python3 hooklab.py pick` for episode 100).
Built as picked. The command ("Never give up on a new road after one jam.") is about the everyday moment, has no money in it, and is true in
the sense the join gives: one day on a road is mostly luck, and a road you never drive again can never show you it was faster. The hit brings
it back over the trade ("One bad run isn't a bad strategy"). Frame 0: the new road in morning light, a jam behind a broken-down lorry, drivers
out of their cars, people on both pavements, and you (the amber car with the ring and tag) half way through a U-turn. Beat 2 at 1.5 s: the
lorry pulls away and the jam clears just after you turned back.

## The everyday half: one jam, and you never drive the new road again
1. "A road faster seven days in ten still jams on day one, three times in ten."
   - Worked out in `odds.py` (an example with its assumption stated, not a claim about any real road): a road that is quicker than your old
     one on 7 days in 10, each day independent, gives you a slow first day 3 times in 10. On screen: ten days, 7 green and 3 red; then ten
     drivers' day one, three of them meet a jam and turn back.
2. "Turn back, and that road can never prove you wrong." / "But mistakes only get fixed one way." / "Think a slow road is fast, and you'll
   find out. Think a fast one is slow, and you never will."
   - Denrell, J. & March, J. G. (2001), 'Adaptation as Information Restriction: The Hot Stove Effect', Organization Science 12(5), 523-538,
     DOI 10.1287/orsc.12.5.523.10092. Abstract (read on IDEAS, https://ideas.repec.org/a/inm/ororsc/v12y2001i5p523-538.html , and EconPapers,
     https://econpapers.repec.org/RePEc:inm:ororsc:v:12:y:2001:i:5:p:523-538): adaptive learning has a 'bias against alternatives that initially
     may appear to be worse than they actually are'; 'learning and selection are biased against both risky and novel alternatives'.
   - Jerker Denrell's own page on the effect (https://sites.google.com/site/jerkerdenrell/hot-stove-effect): 'The key mechanism is that people
     tend to avoid activities they have had a negative experience of, resulting in a negativity bias'; on trust: 'if people false believe that
     others cannot be trusted they avoid them and by avoiding them their false belief cannot be disconfirmed.'
   - Fazio, R. H., Eiser, J. R. & Shook, N. J. (2004), 'Attitude formation through exploration: Valence asymmetries', Journal of Personality and
     Social Psychology 87(3), 293-311 (PDF, https://www.asc.ohio-state.edu/psychology/fazio/documents/FazioEiserShookJPSP2004.pdf): in the game
     BeanFest, 'There is no feedback, and thus there can be no learning, if one chooses to avoid the object'; in Experiment 1 (88 students) bad
     beans were classified right 77% of the time and good beans 61%: 'Participants learned which beans to avoid better than they learned which
     beans to approach.' (Not said in the video; it is the experimental side of the same mechanism.)
   - Background, not used on screen: Mark Twain, Following the Equator (1897), Pudd'nhead Wilson's New Calendar (UVA's Mark Twain site,
     https://twain.lib.virginia.edu/wilson/pwequat.html ): the cat that sits down on a hot stove-lid will never sit on a hot one again, 'and that
     is well; but also she will never sit down on a cold one any more'. The effect's name comes from this picture.
   - Also read, not used: Larcom, Rauch & Willems, 'The Benefits of Forced Experimentation: Striking Evidence from the London Underground Network',
     QJE 132(4), 2017 (University of Cambridge news, 14 Sep 2015): after the Tube strike of February 2014 'about one in 20' affected commuters
     kept their new route; Rauch: 'people might get stuck with suboptimal decisions because they don't experiment enough.' It is about never
     trying, not about one bad try, so it stayed out of the script.

## The trading half: dropping a strategy the first time it falls behind
3. "A strategy that wins six in ten still falls behind at some point, two times in three." (the number that teaches)
   - Worked out in `odds.py`, exact and checked by simulation: wins and losses of the same size, independent trades; the running score falls
     below zero at some point with chance q/p = 0.4/0.6 = 2/3 (the gambler's-ruin result); within 20 trades 63.1%, within 50 trades 65.9%, within
     100 trades 66.5% (simulation of 200,000 runs agrees to 0.1 point). On screen: three strategies that each win 13-14 of 20 trades; two of
     them dip under EVEN (at trade 1 and trade 9), one never does; 'behind at some point: 2 in 3'.
   - "A strategy that wins six in ten" is an example, never a claim about a real strategy (SKILL.md §0).
4. "Quit then, and you throw the good ones away."
   - `odds.py`: if you quit a strategy that wins 6 in 10 the first time it falls behind, you quit it 65.9% of the time within 50 trades, and 85.5%
     of the ones you quit would have ended those 50 trades ahead. A strategy that wins only 4 in 10 falls behind with certainty (98.8% within 50
     trades), so a lucky start does not save a bad one: it gets found out, which is the other half of the asymmetry.
   - What traders do is said to "you" as a habit, not as a statistic. Background (not quoted on screen): investors are reluctant to buy back
     stocks they once sold for a loss and buy back previous winners at about double the rate (Strahilevitz, Odean & Barber, 'Once Burned,
     Twice Shy', Journal of Marketing Research 48, S102-S120, 2011; read in the copy at
     https://www.psychologytoday.com/sites/default/files/attachments/92349/once-burned-jmr.pdf ; the press release of UC Berkeley Haas words it as
     'one-half to two-thirds more likely', so no ratio is said in the video).
5. "One jam isn't a slow road. One bad run isn't a bad strategy." / "Maybe it wasn't a bad road. Maybe you just met it on a bad day."
   - The ending: the same "one" on both sides, then the line about the viewer with "maybe". On screen: one red day in ten green ones; one red
     run in twenty trades of the same strategy (the first line on the panel, which wins 14 of 20).

## Checks and notes
- Last card: "Maybe · Never a bad road. / You met it on a bad day. · Before you drop a strategy, count its trades." No buy, sell or hold, no
  promise, no prediction.
- Words: 125, about 161 wpm, 48.2 s. Rehook at 16.8 s (34.9% of the video; tts.sh's range is 30-62%).
- Not said, on purpose: that any real strategy wins six in ten; that any real road is faster seven days in ten; anything about a platform
  or a coin. No crypto move passed today's news check (trends/2026-12-27.md), so the episode is evergreen.
- Footnote on screen: 'Exact odds for independent days and trades, equal wins and losses · hot stove effect: Denrell & March 2001 /
  An illustration of how chance works, not a trading rule. Not financial advice.'
