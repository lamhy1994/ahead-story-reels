# Shared by every tutorial's script.py (TUTORIAL.md). The constants are the site's own (aheadlearn.app, CLAUDE.md "Affiliate facts"):
# change them only when the site changes them.
import re

LINK = "https://partner.bybit.com/b/KY9TSTG023956"       # the sign-up link (campaign 84865); a weekly task checks where it leads
CODE = "23956"
SITE = "https://aheadlearn.app"
SAY_CODE = "[23956](/tˈu θɹˈi nˈIn fˈIv sˈɪks/)"         # in a spoken line: shown as 23956 in the captions, read digit by digit
DISCLOSURE = "Ahead is a Bybit affiliate. If you sign up with our link, we earn a commission. Your fees stay the same."
FINE = ("Bybit isn’t available in every country, and Bybit decides who can sign up. Crypto contracts can lose your entire margin. "
        "Not financial advice.")

def plain(s):
    """[shown](/phonemes/) -> shown: the words as the captions show them."""
    return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)

def derive(scenes, pause=0.34, scene_pause=0.62):
    """S, PARAS, PAUSE for the voice builder (template/tts_build.py) from the scenes: every beat in a scene's `say` is spoken on its
    own, with `pause` after it, and `scene_pause` after the last beat of a scene (the picture changes in that gap)."""
    S, PARAS, PAUSE = [], [], []
    for sc in scenes:
        sc["i0"] = len(S)
        for j, beat in enumerate(sc["say"]):
            S.append((beat, [])); PARAS.append([len(S) - 1]); PAUSE.append(scene_pause if j == len(sc["say"]) - 1 else pause)
    PAUSE[-1] = 0.0
    return S, PARAS, PAUSE
