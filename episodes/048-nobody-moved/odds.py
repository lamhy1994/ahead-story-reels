# Nobody Moved (episode 48): the one number we work out ourselves.
# Latane & Darley (1968; American Scientist 1969, p. 252): 18 of 24 people alone reported the smoke (75%). "Since 75% of the Alone subjects
# reported the smoke, we would expect over 98% of the three-person groups to include at least one reporter. In fact, in only 38% of the
# eight groups in this condition did even one person report." The 98% assumes three people who each act as they did alone, independently.
import random
p_alone = 18 / 24                      # 0.75
n = 3
expected = 1 - (1 - p_alone) ** n      # at least one of three reports it
print(f"alone: {p_alone:.0%} | three independent people: at least one reports it {expected:.1%} (exact: 1 - (1/4)^3 = 63/64)")
r = random.Random(48); N = 400000
sim = sum(any(r.random() < p_alone for _ in range(n)) for _ in range(N)) / N
print(f"simulation, {N:,} groups of three: {sim:.1%}")
actual = 3 / 8
print(f"actual: {actual:.1%} of the 8 groups (3 of 8); 5 of 8 groups never reported it")
# how unlikely 3 or fewer of 8 groups would be if the three really acted independently (an aside, not in the video; the paper says p < .01)
from math import comb
tail = sum(comb(8, k) * expected ** k * (1 - expected) ** (8 - k) for k in range(0, 4))
print(f"if they acted independently, 3 or fewer of 8 groups reporting: {tail:.1e}")
print(f"beside two calm actors: 1 of 10 = {1/10:.0%}")
