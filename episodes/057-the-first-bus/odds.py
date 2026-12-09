# The First Bus (episode 57): the number behind "A bus two minutes late ... a dozen stops later the next bus has caught up."
# A deterministic model of bus bunching (the mechanism in Wikipedia's "Bus bunching" and The Conversation, 2018, put in numbers):
#   buses are scheduled H minutes apart; riders turn up at every stop at `lam` a minute; each takes `b` seconds to board;
#   a bus waits at a stop for as long as it takes to load everyone who arrived since the bus ahead of it left (dwell = b * lam * gap).
#   Bus 1 leaves the first stop d0 minutes late; the buses around it are on time. Travel time between stops is the same for every bus.
# The video's figures come from the first line (10 minutes apart, 2 riders a minute, 3 seconds each). They are assumptions, not
# measurements: the other lines show how the answer moves when they change (the catch-up comes somewhere between stop 8 and stop 15).
# Not modelled: riders getting off, traffic lights, drivers holding back. Real routes add those; the mechanism is the same.

def run(H=10.0, lam=2.0, b=3.0, d0=2.0, R=2.0, stops=40, nb=4):
    k = b * lam / 60.0                                    # minutes spent at a stop per minute of gap behind the bus ahead
    dep = [i * H for i in range(nb)]; dep[1] += d0        # departures from the first stop: bus 0 on time, bus 1 late by d0, bus 2, 3 on time
    rows = []
    for s in range(1, stops + 1):
        new = []
        for i in range(nb):
            arr = dep[i] + R
            gap = H if i == 0 else max(arr - new[i - 1], 0.0)            # time since the bus ahead left this stop (bus 0: the regular one ahead of it)
            new.append(max(arr + k * gap, new[i - 1] if i else 0.0))    # a bus cannot leave before the one ahead of it
        dep = new
        rows.append((s, dep[1] - (dep[0] + H), dep[2] - dep[1]))       # bus 1's delay, and the gap from bus 1 to bus 2
    return k, rows

if __name__ == "__main__":
    print("buses 10 min apart, bus 1 leaves the first stop 2 min late")
    for lam, b in [(2, 3), (2, 2.5), (1.5, 3), (3, 3), (1, 4)]:
        k, rows = run(lam=lam, b=b)
        catch = next((s for s, late, gap in rows if gap <= 0.5), None)
        print(f"  {lam} riders a minute, {b} s each: bus 1 late by " + ", ".join(f"{late:.1f} min at stop {s}" for s, late, gap in rows if s in (4, 8, 12)) +
              f"; the bus behind is within 30 s of it at stop {catch}")
    k, rows = run()
    print("\nthe video's case, stop by stop (gap to the bus behind, minutes):", " ".join(f"{g:.1f}" for s, l, g in rows[:13]))
