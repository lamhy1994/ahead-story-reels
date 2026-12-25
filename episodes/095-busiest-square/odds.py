# The Busiest Square (episode 95): the board half's numbers, worked out exactly (a Markov chain over whole turns) and checked by simulation.
# Assumptions (the classic US board and cards, the same layout as the UK board):
#  - two fair dice; doubles roll again; a third double in one turn sends you to Jail;
#  - Go to Jail (square 30), one 'Go to Jail' card in each deck (Chance, Community Chest);
#  - Chance (16 cards): Go, Illinois Ave (24), St. Charles Place (11), nearest Utility, nearest Railroad (two cards), back 3 spaces, Jail,
#    Reading Railroad (5), Boardwalk (39), six that do not move you; Community Chest (16): Go, Jail, fourteen that do not move you;
#    cards drawn at random each time (not as a deck);
#  - in Jail, the long stay: try for doubles for up to three turns (a double gets you out and moves you, without a further roll),
#    on the third miss you pay and move by that roll; the short stay (pay at once and roll as usual) is printed too.
# 'Landings' count every square a token stops on after a roll or a card, including the stops between doubles; being sent to Jail counts
# as a landing on the Jail corner, 'just visiting' too (as Rashed 2020 counts them).
import random
from fractions import Fraction as F

N, JAIL, G2J = 40, 10, 30
CH, CC = {7, 22, 36}, {2, 17, 33}
RAIL, UTIL = [5, 15, 25, 35], [12, 28]
ORANGE, RED = [16, 18, 19], [21, 23, 24]
ROLLS = [(a, b) for a in range(1, 7) for b in range(1, 7)]

def nearest(p, lst): return next((x for x in lst if x > p), lst[0])
def after_square(p):
    """Where a token that stops on p ends up (cards and Go to Jail), as {square: probability}; 'J' = sent to Jail."""
    if p == G2J: return {'J': F(1)}
    if p in CH:
        out = {}
        moves = [0, 24, 11, nearest(p, UTIL), nearest(p, RAIL), nearest(p, RAIL), 'B3', 'J', 5, 39]
        for m in moves:
            if m == 'B3':
                q = (p - 3) % N
                for k, v in after_square(q).items(): out[k] = out.get(k, 0) + F(1, 16) * v
            else: out[m] = out.get(m, 0) + F(1, 16)
        out[p] = out.get(p, 0) + F(6, 16)
        return out
    if p in CC: return {0: F(1, 16), 'J': F(1, 16), p: F(14, 16)}
    return {p: F(1)}

def turn(start, long_stay=True):
    """One whole turn from state start (a square, or ('J', k): in Jail after k missed tries). Returns (end-state distribution,
    expected landings per square this turn, expected rolls this turn)."""
    end, land, rolls = {}, [F(0)] * (N + 1), F(0)      # land[40] = landings in Jail (sent there)
    def add(d, k, v): d[k] = d.get(k, 0) + v
    def go(pos, ndbl, pr):
        nonlocal rolls
        rolls += pr
        for a, b in ROLLS:
            q = F(1, 36) * pr
            if a == b and ndbl == 2: land[N] += q; add(end, ('J', 0), q); continue
            for s, v in after_square((pos + a + b) % N).items():
                if s == 'J': land[N] += q * v; add(end, ('J', 0), q * v); continue
                land[s] += q * v
                if a == b: go(s, ndbl + 1, q * v)
                else: add(end, s, q * v)
    if isinstance(start, tuple):
        k = start[1]
        if not long_stay: go(JAIL, 0, F(1))
        else:
            rolls += 1
            for a, b in ROLLS:
                q = F(1, 36)
                if a == b or k == 2:
                    for s, v in after_square((JAIL + a + b) % N).items():
                        if s == 'J': land[N] += q * v; add(end, ('J', 0), q * v)
                        else: land[s] += q * v; add(end, s, q * v)
                else: add(end, ('J', k + 1), q)
    else: go(start, 0, F(1))
    return end, land, rolls

def stationary(long_stay=True, iters=400):
    states = list(range(N)) + [('J', 0), ('J', 1), ('J', 2)]
    T = {s: turn(s, long_stay) for s in states}
    pi = {s: 1.0 / len(states) for s in states}
    for _ in range(iters):
        nx = {s: 0.0 for s in states}
        for s, p in pi.items():
            for e, v in T[s][0].items(): nx[e] += p * float(v)
        pi = nx
    land = [sum(pi[s] * float(T[s][1][i]) for s in states) for i in range(N + 1)]
    rolls = sum(pi[s] * float(T[s][2]) for s in states)
    return pi, land, rolls

def from_corner(long_stay=True):
    """The chance that the first stop after the Jail corner is an orange street: for a visitor (an ordinary roll from square 10, before
    any card) and for a prisoner on the long stay."""
    vis = F(sum(1 for a, b in ROLLS if (JAIL + a + b) in ORANGE), 36)
    p, out, stay = F(0), F(0), F(1)
    for k in range(3):
        for a, b in ROLLS:
            if a == b or k == 2:
                if (JAIL + a + b) in ORANGE: out += stay * F(1, 36)
        stay *= F(30, 36)
    return vis, out

if __name__ == "__main__":
    names = {0: 'Go', 10: 'Jail corner', 16: 'St James (orange)', 18: 'Tennessee (orange)', 19: 'New York (orange)', 24: 'Illinois (red)', 21: 'Kentucky (red)', 23: 'Indiana (red)', 5: 'Reading RR', 25: 'B&O RR', 15: 'Pennsylvania RR', 39: 'Boardwalk', 20: 'Free Parking', 28: 'Water Works'}
    for ls in (True, False):
        pi, land, rolls = stationary(ls)
        tot = sum(land)
        share = [x / tot for x in land]
        corner = share[JAIL] + share[N]
        print(f"\n{'LONG' if ls else 'SHORT'} stay in Jail. Landings per turn {tot:.3f}, rolls per turn {rolls:.3f}")
        print(f"  Jail corner (sent there {share[N]*100:.2f}% + just visiting {share[JAIL]*100:.2f}%) = {corner*100:.2f}% of all landings (1 in {1/corner:.1f})")
        endj = sum(v for s, v in pi.items() if isinstance(s, tuple)) + pi[JAIL]
        print(f"  turns that END on the Jail corner (in Jail or visiting): {endj*100:.2f}% (1 in {1/endj:.1f}); in Jail itself {sum(v for s, v in pi.items() if isinstance(s, tuple))*100:.2f}%")
        top = sorted(range(N), key=lambda i: -share[i])
        print("  top squares by landings:", ", ".join(f"{names.get(i, i)} {share[i]*100:.2f}%" for i in top[:8]))
        best = max(share[i] for i in range(N) if i != JAIL)
        print(f"  the Jail corner vs the busiest other square: {corner/best:.2f} times; vs an average square (1/40 = 2.5%): {corner/0.025:.2f} times")
        print(f"  orange set {sum(share[i] for i in ORANGE)*100:.2f}%, red set {sum(share[i] for i in RED)*100:.2f}% of landings")
    vis, pri = from_corner()
    print(f"\nFirst stop after the Jail corner on an orange street: a visitor's ordinary roll {vis} = {float(vis)*100:.1f}% (totals 6, 8, 9: 5+5+4 of 36); a prisoner on the long stay {float(pri)*100:.1f}%  -> more than a third either way")
    # check by simulation (full rules, long stay)
    random.seed(95); L = [0] * (N + 1); pos, jail_k, n = 0, None, 0
    def stop(p):
        if p == G2J: return 'J'
        if p in CH:
            c = random.randrange(16)
            m = [0, 24, 11, nearest(p, UTIL), nearest(p, RAIL), nearest(p, RAIL), 'B3', 'J', 5, 39]
            if c < 10:
                if m[c] == 'B3': return stop((p - 3) % N)
                return m[c]
        if p in CC:
            c = random.randrange(16)
            if c == 0: return 0
            if c == 1: return 'J'
        return p
    for _ in range(2_000_000):
        if jail_k is not None:
            a, b = random.randint(1, 6), random.randint(1, 6)
            if a == b or jail_k == 2:
                s = stop((JAIL + a + b) % N); jail_k = None
                if s == 'J': L[N] += 1; jail_k = 0
                else: L[s] += 1; pos = s
            else: jail_k += 1
            continue
        d = 0
        while True:
            a, b = random.randint(1, 6), random.randint(1, 6)
            if a == b and d == 2: L[N] += 1; jail_k = 0; break
            s = stop((pos + a + b) % N)
            if s == 'J': L[N] += 1; jail_k = 0; break
            L[s] += 1; pos = s
            if a == b: d += 1
            else: break
    tot = sum(L)
    print(f"simulation, 2,000,000 turns, long stay: Jail corner {(L[JAIL] + L[N]) / tot * 100:.2f}% of landings; Illinois {L[24] / tot * 100:.2f}%; orange set {sum(L[i] for i in ORANGE) / tot * 100:.2f}%")
    print("\nThe trading half is not computed here: Barber, Huang, Odean & Schwarz, 'Attention-Induced Trading and Returns: Evidence from Robinhood Users',"
          "\nJournal of Finance 77(6), 2022: 'Average 20-day abnormal returns are -4.7% for the top stocks purchased each day' (abstract); 'about 35% of all"
          "\nnet buying is in the top 10 stocks' (34.6% a day on average, Table 3; other retail investors 23.6%).")
