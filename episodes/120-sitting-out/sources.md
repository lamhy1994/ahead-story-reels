# Sitting Out (episode 120, 2 Jan 2027, 21:50 run)

Mechanism both halves share: a win chance that depends on a state you can see (what is left in the shoe; the kind of market your setup was built for); playing in every state mixes the good rounds with the bad ones, so the edge only exists for the one who sits the bad ones out.

Opening (hooklab.py pick for episode 120): words names · text word · picture action · beat2 event · lock turn. Built as picked: the first two sentences carry the names (Las Vegas; MIT); WORD = "ALWAYS?" over the casino floor until the first sentence ends; frame 0 is the floor in daylight with cards in the air at every table and you (amber, ring, tag) at the front table; beat 2 (1.5 s) every dealer rakes at once; the turn starts at 7.5 s ("Most of your trades are hands they'd skip." "Here's why."). Theme: luck.

News channel: looked, nothing passed (trends/2027-01-02.md, 21:50 run). Evergreen, a new idea.

## The everyday half: blackjack, and the MIT team
1. "In Las Vegas, the house wins at blackjack." Against basic strategy the house keeps a small edge.
   - Muñoz-García & Pérez-Marco, "The standard deviation effect" (arXiv math/0006017): the basic-strategy house edge "is of the order of 0.5%"; "Playing basic strategy, the casino has an edge of about 1% (0.5% with best rules)". https://arxiv.org/pdf/math/0006017
   - Wikipedia, "Card counting" (read in the Wikiwand copy, https://www.wikiwand.com/en/Card_counting): "blackjack played with a perfect basic strategy offered a house edge of less than 0.5%"; "the average house edge in Nevada has increased to 1%" after rule changes.
   - Wakin & Rozell, "A Markov Chain Analysis of Blackjack Strategy" (Colorado School of Mines): a counting-based strategy with a fixed bet "would suffer a 0.60% disadvantage" (4 decks). https://people.mines.edu/mwakin/wp-content/uploads/sites/262/2024/06/mcbj.pdf
2. "A team from MIT won by sitting out most hands." The team's counters bet small and kept the count; a big player came in only when the count was high.
   - Atlas Obscura (Dan Nosowitz, 20 Aug 2015), "The High-Stakes History of Card Counting (And Its Uncertain Future)": the counters "would play extremely conservatively, betting very low"; "If the count got high enough, they'd make a quiet signal to a 'Big Player,' or BP, who would swoop in and make giant bets"; the counter signals the BP to leave when the count drops or the cards are shuffled; the team started in 1979; back-counting ("stand behind other players ... waiting for the count to get high enough"). https://www.atlasobscura.com/articles/the-high-stakes-history-of-card-counting-and-its-uncertain-future
   - Wikipedia, "MIT Blackjack Team" (read in the Wikiwand copy, which carries a "needs additional citations" tag: https://wikiwand.com/en/MIT_Blackjack_Team): "the controller would bet small constantly"; "Once the controller found a positive, he would signal to the big player. He would make a massive bet"; "operated successfully from 1979 through the beginning of the 21st century"; "By the team's peak in the 1990s, the team was visiting Las Vegas almost every weekend."
   - MIT Mechanical Engineering (Kathryn M. O'Neill, 20 Oct 2025), "MIT Blackjack Team Shares Tips, Stories": "Active mostly in the '80s and '90s, the blackjack players credited mathematics, discipline, and teamwork". https://meche.mit.edu/node/4291 · MIT Alumni Association page on the same talk: winnings "from Atlantic City to the Gulf Coast to Vegas". https://alum.mit.edu/node/1142
   - "Sitting out most hands" is said of the big player, who played only the hands the count picked; the counters played every hand at the table minimum. The script keeps it short: the team's money went in on few hands. No winnings figure is said (the sums in circulation come partly from Ben Mezrich's dramatized book).
3. "Cards aren't shuffled after each hand, so each card dealt changes the rest." "When the small ones are gone, the player has the edge."
   - Wakin & Rozell: "the entire shoe is reshuffled after the next hand is completed" once about three quarters is dealt; with many high cards left "the dealer is at a disadvantage by having to hit on totals 12-16"; "card-counting can in fact give the player a long-term advantage over the house".
   - Atlas Obscura: "if the Ace of Hearts is dealt in one hand, the Ace of Hearts will not be dealt in the next hand"; "High cards, meaning the 10, Jack, Queen, King, and Ace, are good for the player"; a shuffle makes the count worthless.
   - Wikipedia, "Card counting": "high cards (aces, 10s, and 9s) benefit the player"; the player gauges "the house advantage based on the composition of cards still to be dealt".
4. "About one hand in five."
   - Wikipedia, "Card counting": "The deck will only have a positive enough count for the player to raise bets 10%-35% of the time depending on rules, penetration, and strategy."
   - Our check (odds.py, 880,000 rounds): six decks dealt to 75%, Hi-Lo true count read before each round: above +1 in 27.4% of rounds, above +1.5 in 20.5%, above +2 in 15.3%. Where the edge turns depends on the rules (a common rule of thumb, not from our sources: a basic-strategy game starts about 0.5% to the house and each true count is worth about 0.5%, so the turn is near +1 to +2). So the script says "about one hand in five", inside both ranges; the screen says "about 1 hand in 5" with the assumptions in small print.

## The trading half: an example, not a real strategy
5. "It has days that fit your setup, maybe one in five. Say it wins sixty in a hundred then, forty-five the rest. Trade every day, and you win forty-eight." An example (odds.py): 0.2 x 60 + 0.8 x 45 = 48 wins in 100 (simulated 47.97%); same-size wins and losses, no fees. Over 100 trades: at 48% on average -4 units and ahead 30.8% of the time; at 60% +20 units and ahead 97.3%. Said with "say" and "maybe": nobody's setup has these numbers; the screen marks it "example".
   - Runnable on /ig/ ("Double or zero" tab: win rates 48% and 60%, e.g. 10% of the account a trade: 31.0% against 98.3% to double before zero, odds.py).
6. "They played one hand in five. You trade five days in five." The same number on both sides: the big player's hands (about one in five) and the example's days (one in five).
7. The last line and the card ("Maybe the edge isn't how you trade. Maybe it's when you don't." / "Before you open: is this one of your setup's days?") are the ending, not facts. No buy, sell or hold, no promise, no prediction, no platform, no coin.

## Not sure
- The Wikipedia pages were read through the Wikiwand mirror (the en.wikipedia.org fetch was refused by the fetch tool); the MIT team article carries a "needs additional citations" tag. The team-play facts also stand on Atlas Obscura.
- How often the count is good depends on rules, penetration and the threshold: 10-35% (Wikipedia), 15-27% (our simulation). "About one in five" is the middle, not a measured MIT figure.
- Whether the big player sat out "most hands" on every night: the sources describe the method (called in only on a high count), not a share of hands.
