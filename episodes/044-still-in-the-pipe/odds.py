# Still in the Pipe (episode 44): the numbers behind the drawings, and two checks.
# Run: python3 odds.py
#
# 1. The shower in the video is a drawing of a delay: every turn of your tap changes the water at the tap at once, and the head gets it
#    DLY seconds later (Morecroft: "a time delay of a few seconds between adjusting the tap and a change in the water temperature").
#    The temperatures on your display are this model's, not measurements; the footnote says the coil is a drawing.
# 2. Why reacting to what you feel overshoots: Budd's shower equation (Plus magazine, 2021), dT/dt = -k (T(t-d) - goal):
#    you turn the tap at a speed k times how far the water you feel is from the goal, and the water you feel is d seconds old.
#    Budd: it settles without overshooting if k*d <= 1/e, it overshoots and still settles below pi/2, and it swings for ever above.
#    We check that by simulation (nothing from this part is said or shown in the video).
# 3. The fund numbers are Morningstar's (Mind the Gap 2026); we only check the arithmetic behind "about 12% of the gain".
import math

# ── 1. the drawn shower: the same list of turns as web/scene.js (times rounded from the voice timing of 4 Dec 2026)
DLY = 1.8
TURNS = [(-99, 22), (-0.9, 30), (0.28, 38), (1.06, 46), (1.75, 54), (3.90, 34), (4.50, 24), (5.10, 14),
         (8.34, 24), (9.14, 34), (9.89, 44), (10.49, 54)]
def tin(t):
    v = TURNS[0][1]
    for tt, val in TURNS:
        if t >= tt: v = val
    return v
print("1. The drawn shower (head = tap, %.1f s later)" % DLY)
for t in (0.0, 1.0, 2.2, 2.9, 3.6, 5.8, 6.4, 7.0, 9.0, 10.2, 11.0, 11.8, 12.3):
    print(f"   t={t:5.1f} s   tap {tin(t):2d}°   head {tin(t - DLY):2d}°")
print("   -> the 46° water you asked for at 1.1 s reaches you at 2.9 s ('burns'); four turns made while it is still 14° land between 10.1 and 12.3 s ('all at once')")

# ── 2. Budd's delay equation, simulated: goal 38°, start 22°, delay d = 2 s
def run(k, d=2.0, goal=38.0, start=22.0, dt=0.001, secs=40.0):
    n, lag = int(secs / dt), int(d / dt)
    T = [start] * (lag + 1)
    for _ in range(n):
        felt = T[-1 - lag]
        T.append(T[-1] - k * (felt - goal) * dt)
    T = T[lag + 1:]
    peak = max(T); late = T[int(30 / dt):]
    return peak, max(late) - min(late)
print("2. Budd's shower equation, simulated (goal 38°, start 22°, water 2 s old)")
for kd in (0.25, 1 / math.e, 1.0, 1.5, 2.0):
    k = kd / 2.0
    peak, swing = run(k)
    print(f"   k*d = {kd:4.2f}: " + (f"hottest {peak:5.1f}°, still swinging {swing:5.2f}° after 30 s" if peak < 100 else "the swings grow for ever (this simple model has no limit)"))
print(f"   Budd's thresholds: 1/e = {1 / math.e:.3f} (no overshoot at or below), pi/2 = {math.pi / 2:.3f} (swings for ever above)")

# ── 3. Morningstar, Mind the Gap 2026: 10 years to 31 Dec 2025, US mutual funds and ETFs
funds, people = 9.9, 8.7
gap = funds - people
print("3. Morningstar: funds %.1f%% a year, the average dollar in them %.1f%% a year" % (funds, people))
print(f"   gap {gap:.1f} points a year = {gap / funds:.1%} of the funds' return (Morningstar: 'around 12% of the funds' aggregate total return')")
print(f"   (not in the video) $1 over 10 years: funds {(1 + funds / 100) ** 10:.2f}, people {(1 + people / 100) ** 10:.2f}")
print("   by volatility (Morningstar, Exhibit 10, all funds): calmest fifth 0.4 points a year, wildest fifth 2.1")
