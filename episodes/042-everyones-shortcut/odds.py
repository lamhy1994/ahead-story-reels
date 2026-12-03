# Everyone's Shortcut (episode 42): the numbers behind the video, worked out and checked by simulation.
# 1) Braess's paradox, the classic example (Wikipedia, "Braess's paradox"; R. Pass, A Course in Networks and Markets, ch. 7, Example 7.1, Cornell):
#    4,000 drivers go from Start to End. Two routes: Start-A (cars/100 minutes) then A-End (45 minutes), or Start-B (45 minutes) then B-End
#    (cars/100 minutes). Then a shortcut A-B that takes no time is opened. Every driver picks the route that is fastest for them.
# 2) McLean and Pontiff (Journal of Finance 71(1), 2016): 97 published return predictors, returns 58% lower after publication.
import random

N = 4000
def times(n_up, n_down, n_short):
    """minutes on each route, given how many drivers take Start-A-End (up), Start-B-End (down) and Start-A-B-End (short)."""
    sa = (n_up + n_short) / 100            # Start-A carries the up and the shortcut drivers
    be = (n_down + n_short) / 100          # B-End carries the down and the shortcut drivers
    return {"up": sa + 45, "down": 45 + be, "short": sa + 0 + be}

# without the shortcut: the drivers split until neither route is faster (equilibrium 2,000 / 2,000)
eq = min(range(N + 1), key=lambda k: abs(times(k, N - k, 0)["up"] - times(k, N - k, 0)["down"]))
t0 = times(eq, N - eq, 0)
print(f"no shortcut: {eq} up, {N - eq} down -> {t0['up']:.0f} and {t0['down']:.0f} minutes")

# with the shortcut, exact: if everyone takes it, it takes 40 + 0 + 40 = 80 min, and leaving it for either old route takes 40 + 45 = 85
t1 = times(0, 0, N)
print(f"everyone on the shortcut: {t1['short']:.0f} minutes; a driver who leaves it: {times(1, 0, N - 1)['up']:.2f} or {times(0, 1, N - 1)['down']:.2f} minutes")
print(f"-> every driver is {t1['short'] - t0['up']:.0f} minutes later than before the shortcut existed")

# check by simulation: start from the old split and let drivers, one at a time in random order, switch to whichever route is fastest for them now
def best_response(seed=1, rounds=40):
    r = random.Random(seed); route = ["up"] * (N // 2) + ["down"] * (N // 2); cnt = {"up": N // 2, "down": N // 2, "short": 0}
    for _ in range(rounds):
        moved = 0
        for i in r.sample(range(N), N):
            cur = route[i]; cnt[cur] -= 1                           # take driver i out, see what each route would cost them
            tt = times(cnt["up"] + (0), cnt["down"], cnt["short"])
            opt = {k: times(cnt["up"] + (k == "up"), cnt["down"] + (k == "down"), cnt["short"] + (k == "short"))[k] for k in ("up", "down", "short")}
            best = min(opt, key=lambda k: (opt[k], k != cur)); route[i] = best; cnt[best] += 1; moved += best != cur
        if not moved: break
    return cnt, times(cnt["up"], cnt["down"], cnt["short"])
cnt, tt = best_response()
print(f"simulation (drivers switch one at a time to their fastest route): {cnt} -> shortcut route {tt['short']:.1f} min")

# McLean and Pontiff: 58% lower post-publication = 42% of the old return, i.e. less than half as much
print(f"58% lower -> {100 - 58}% of the old return: less than half as much ({(100 - 58) / 100:.2f})")
