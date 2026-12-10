# Guess the Jar (episode 62): every number on screen, from the sources or worked out here. Run: python3 odds.py
# 1. The ox (Galton, "Vox Populi", Nature 75, 7 Mar 1907, and "The Ballot-Box", Nature 75, 28 Mar 1907, as re-checked by
#    K. F. Wallis, "Revisiting Francis Galton's Forecasting Competition", Statistical Science 29(3), 2014, pp. 420-424):
#    about 800 sixpenny tickets, 13 defective or illegible, 787 usable guesses; the ox's dressed weight 1,197 lb (Galton's worksheets
#    and the organiser's letter; the printed article says 1,198, a transcription error per Wallis); the mean of the guesses 1,197 lb
#    ("The Ballot-Box"; Wallis: "the mean estimate has zero error"); the median 1,208 lb (Wallis; Galton printed 1,207);
#    quartiles 1,162 and 1,236 lb.
# 2. Day traders (Barber, Lee, Liu & Odean, "The cross-section of speculator skill: Evidence from day trading",
#    Journal of Financial Markets 18, 2014, pp. 1-24, abstract): Taiwan, 1992-2006; "Less than 1% of the day trader population is able to
#    predictably and reliably earn positive abnormal returns net of fees."
# 3. The jar at our fair is made up (the footnote says so): the guesses over the heads are the ones below, and the board's
#    "everyone's average" is their real average.
import random, statistics as st

TICKETS, BAD = 800, 13
GUESSES, OX, MEAN, MEDIAN, Q1, Q3, OX_PRINTED = TICKETS - BAD, 1197, 1197, 1208, 1162, 1236, 1198
print(f"ox: {GUESSES} usable guesses ('nearly 800 people'); mean {MEAN} lb vs the ox {OX} lb (printed {OX_PRINTED}): off by "
      f"{abs(MEAN - OX)} lb ({abs(MEAN - OX_PRINTED)} lb against the printed weight): 'right to the pound'")
print(f"ox: the middle half of the guesses ran from {Q1} to {Q3} lb, so half of them missed by more than about "
      f"{min(OX - Q1, Q3 - OX)} lb; the median ({MEDIAN}) missed by {MEDIAN - OX} lb, the mean by {abs(MEAN - OX)}")

# the jar at our fair (made up): 26 people round the stall + you
JAR = 1140
CROWD = [620, 1500, 980, 1450, 700, 2100, 1100, 860, 1300, 450, 1750, 940, 1220, 380, 1600, 1050,
         1700, 760, 1380, 900, 1500, 560, 1250, 820, 1600, 1150]
YOU = 1800
ALL = CROWD + [YOU]
avg = sum(ALL) / len(ALL)
print(f"jar (made up): {JAR} beans; {len(ALL)} guesses from {min(ALL)} to {max(ALL)}; everyone's average {avg:.1f} -> shown as {round(avg):,}"
      f" ({(avg - JAR) / JAR:+.1%}); your guess {YOU:,} ({(YOU - JAR) / JAR:+.0%})")
typical = st.median(abs(g - JAR) / JAR for g in ALL)
better = sum(abs(g - JAR) < abs(avg - JAR) for g in ALL)
print(f"jar (made up): a typical single guess is off by {typical:.0%}; guesses closer than the average: {better} of {len(ALL)}")
# the same thing as a simulation (an illustration, not data): 60 people, each guess off by a random factor (log-normal, a typical
# miss of about half the true count, as Mauboussin describes his class: 'usually off by about 50 percent'); how close is the average,
# and how many single guesses beat it?
def sim(n=60, sigma=0.75, runs=20000, seed=62):
    r = random.Random(seed); errs = []; beat = []
    for _ in range(runs):
        g = [JAR * r.lognormvariate(-sigma ** 2 / 2, sigma) for _ in range(n)]      # mean-unbiased guesses
        a = sum(g) / n; errs.append(abs(a - JAR) / JAR); beat.append(sum(abs(x - JAR) < abs(a - JAR) for x in g) / n)
    r1 = random.Random(1); single = st.median(abs(JAR * r1.lognormvariate(-sigma ** 2 / 2, sigma) - JAR) / JAR for _ in range(runs))
    return st.median(errs), st.mean(beat), single
e, b, s1 = sim()
print(f"simulation (60 guessers, typical single miss {s1:.0%}): the average misses by {e:.0%} (median run); "
      f"on average {b:.0%} of the single guesses beat it")
# the day traders: 'less than 1%' (the abstract); on the panel: 100 dots, none fully lit, one at half: 'fewer than 1 in 100'
print("day traders (Taiwan, 1992-2006): fewer than 1 in 100 beat the market predictably and reliably, after fees (Barber, Lee, Liu & Odean 2014)")
