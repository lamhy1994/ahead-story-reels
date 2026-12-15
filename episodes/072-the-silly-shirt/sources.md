# The Silly T-Shirt (episode 72, 15 Dec 2026, turn format)

**Mechanism both halves share:** egocentric attention, the spotlight effect. You live your own moment from the inside, so you take it for the centre of everyone else's too, and ordinary things feel aimed at you. In a room, most people are busy with their own day, so far fewer notice you than you think. In a market, the dip after you buy is not about you: a price that wiggles dips under almost every buyer's entry, whoever they are.

Opening (hook lab, `python3 hooklab.py pick` for episode 72): words you · text captions · picture action · beat2 event · lock turn; CTA arm N. Built as picked.
- words = you: "Walk in late in a silly T-shirt, and you're sure the whole room noticed." (14 words; said to you; the reason is held back for the join).
- picture = action: frame 0 is the lecture hall in daylight, nine tiers of students, the lecturer at the front, and you (amber T-shirt, ring, tag, "5 minutes late") already walking in along the front; the camera tracks you.
- beat2 = event: at 1.5 s a spotlight drops on you and eyes pop up over every head (what it feels like), while the students turn to look.
- News channel: not used. Nothing in today's look passed (trends/2026-12-15.md, the 13:50 run).

## Facts

1. "Students who tried it guessed half the room would remember the shirt. About a quarter did." The T-shirt study of the spotlight effect.
   - The paper: Gilovich, Medvec & Savitsky, "The spotlight effect in social judgment: An egocentric bias in estimates of the salience of one's own actions and appearance", Journal of Personality and Social Psychology 78(2): 211-222, 2000 (PMID 10707330, as cited by Wikipedia, https://en.wikipedia.org/wiki/Spotlight_effect). PubMed's page returned a bot check and the paper itself was not opened: the figures below come from the two secondary sources, which agree.
   - NBC News, Melissa Dahl, "The psychological case for being less self-conscious" (https://www.nbcnews.com/better/pop-culture/psychological-case-being-less-self-conscious-ncna847591): the volunteers were told the wrong start time, so they arrived about five minutes late, wearing "a goofy, oversized T-shirt with a giant picture of Barry Manilow's face"; "About half would probably remember, most study subjects guessed"; "only about a quarter recalled the Manilow shirt" (the measure: whether the others could name the famous person on it).
   - Psychology Today, Nuala G. Walsh, "Stuck in Your Own Spotlight Misery" (June 2022, https://www.psychologytoday.com/us/blog/decisions-that-matter/202206/stuck-in-your-own-spotlight-misery): a 2000 Cornell study, a student joined peers in a Barry Manilow T-shirt and "estimated that 50 percent would notice, but only 23 percent did"; people "anchor to a bad experience and insufficiently adjust from it" (Epley & Gilovich).
   - Psychology Today, Megan Rooney, "In the Spotlight" (Sept 1998, https://www.psychologytoday.com/us/articles/199809/in-the-spotlight), on the same researchers' first studies: the wearer "was convinced that the 'embarrassing' clothing would be noticed by at least half the people"; "Simple egocentrism, declares Savitsky."
   - "About a quarter" covers NBC's "about a quarter" and Psychology Today's 23%. "Remember" follows what was measured (recall of the shirt), not "noticed". Barry Manilow is not named or drawn: the voice and the caption say "a silly T-shirt", and your shirt has a made-up cartoon face.
2. "Everyone else was busy being the star of their own day." The explanation in plain words: egocentrism (Savitsky in Rooney 1998) and anchoring on one's own experience (Walsh 2022, after Epley & Gilovich).
3. "You buy, the price dips, and it feels like the market saw you. But it happens almost every time, so it can't be luck." Said to "you" as a picture of a habit; no study quoted.
4. "It is. Three days in four, the price drops 1% below where you bought. That's not about you. It's everyone who bought there." Our own sums (`odds.py`), an example and not a real coin: a price that moves about 3% a day (the standard deviation of its daily log return), with no trend.
   - The chance it falls 1% or more below your entry at some moment in the 24 hours after you buy: 73.8% (exact for a continuous random walk, the reflection principle, 2 × Φ(−ln(1/0.99) / 0.03)); 72.6% in a simulation of 40,000 days with a price every minute. "Three days in four" on screen and in the voice; the screen's 100 tiles show 74.
   - Out of 10 buys on 10 different days, 7.4 see that dip on average; 7 or more of the 10 do 74.6% of the time. The screen's ten charts show 7 that dip.
   - The dip is under everyone who bought at that price by definition: the price does not know who bought. Real prices have fat tails, calm and wild spells and trends; the footnote says it is our example.
5. The ending ("Three in four forgot your shirt. Three days in four, the dip comes anyway." / "Maybe nobody was watching. Maybe the market never knew you were there.") follows from 1 and 4; "maybe" because a quarter did remember, and because a very large order can move a price. The last card's check ("Before it feels personal: how often does it dip 1% a day?") asks the viewer to look something up, never to buy, sell or hold.

## Not used, and why
- The paper's exact figures (and its second study with a flattering T-shirt): the paper was not opened (PubMed's bot check); the two secondary sources agree on about half guessed and about a quarter remembered, which is all the script says.
- "Stop hunting" (the feeling that the market goes for your stop): it overlaps with this idea but needs its own sources on stop-loss clustering (Osler 2003, used in episode 49 for round numbers); not mixed in.
- Real people, logos or platforms: none named or drawn; the slide says "PSYCH 101" and "A COIN · TODAY".
