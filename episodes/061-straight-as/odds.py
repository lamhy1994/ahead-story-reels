# Straight A's (episode 61): every number on screen, from the two papers, rounded the way the video says it. Run: python3 odds.py
# Grades: Bahrick, Hall & Berger, "Accuracy and Distortion in Memory for High School Grades", Psychological Science 7(5), 1996 (abstract):
#   "verifying 3,220 high school grades recalled by 99 college students"; "Accuracy of recall declined monotonically with letter grade,
#   from 89% for grades of A to 29% for grades of D"; "Most errors inflated the verified grade."
# Returns: Walters & Fernbach, "Investor memory of past performance is positively biased and predicts overconfidence", PNAS 118(36), 2021,
#   study 2 (144 investors, trades in the first half of 2020): average return reported from memory M = 29.6%, from their statements M = 21.6%;
#   abstract: "larger memory biases were associated with greater overconfidence and trading frequency".
A_RIGHT, D_RIGHT, GRADES = 0.89, 0.29, 3220
MEM, STMT = 29.6, 21.6

def in_ten(p): return round(p * 10)                      # "nine times in ten", "three in ten"
print(f"A's remembered right {A_RIGHT:.0%} -> {in_ten(A_RIGHT)} in 10 (dots on the panel: {in_ten(A_RIGHT)} of 10)")
print(f"D's remembered right {D_RIGHT:.0%} -> {in_ten(D_RIGHT)} in 10 (dots on the panel: {in_ten(D_RIGHT)} of 10; of the other {10 - in_ten(D_RIGHT)}, 5 are drawn moved up: 'most errors inflated', the paper gives no split for D's)")
print(f"grades checked: {GRADES:,} ('thousands')")
print(f"remembered {MEM}% -> said and shown as {round(MEM)}%; statements {STMT}% -> {round(STMT)}%; gap {MEM - STMT:.1f} points -> shown as {round(MEM - STMT)} points")
print(f"the bars: statements bar is {STMT / MEM:.0%} of the remembered bar (drawn at 22/30 = {22 / 30:.0%})")
# The report card on the school's screen (A A A A A A remembered; A B D A C D real), the class photo, the twenty trade tiles
# (12 wins, 8 losses) and the trading chart are made-up illustrations: the footnote says so.
