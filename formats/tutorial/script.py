# Tutorial 1: the Bybit referral code, signing up with it, and adding it within 14 days (30 Dec 2026).
# The worked example of the tutorial format (TUTORIAL.md). Every fact is on the three site pages below; sources.md says where,
# and which Bybit pages were read again on the day.
from tutlib import LINK, CODE, SAY_CODE, SITE, DISCLOSURE, FINE, plain, derive

FORMAT = "tutorial"
PAGES = ["start/sign-up", "guides/bybit-referral-code", "guides/bybit-welcome-rewards"]   # the only places facts may come from
GUIDES = ["guides/bybit-referral-code", "start/sign-up"]                                   # written guides the description links to
TITLE = "Bybit Referral Code 2027 (23956): Sign Up + the 14-Day Rule"                     # the searched phrase inside the first 40 characters
KEY = "bybit referral code"                                                                # ... and in the first sentence
CHECKED = "30 December 2026"                                                               # the day the sources were read again
VOICE_WPM = 150
TAIL = 4.0                                                                                 # seconds the end card stays after the last word

SHOT = "start-sign-up-1.webp"      # our own screenshot of the sign-up form; marker centres (and the code box) as fractions of the picture
SHOT_MARKS = {"code": [0.046, 0.498, 0.957, 0.602], "1": [0.922, 0.319], "2": [0.560, 0.437], "3": [0.922, 0.690], "4": [0.922, 0.850]}
SHOT_NOTE = "Screenshot of our sign-up link on an Android phone, 16 November 2026, with the numbers added by us. Bybit changes this page from time to time."

SCENES = [
 dict(kind="pic", chapter="The code, and the box it goes in", result=True, pic=SHOT, marks=SHOT_MARKS, note=SHOT_NOTE,
      label="Bybit referral code", big=CODE, focus=[(0, "code")],
      say=[f"The Bybit referral code is {SAY_CODE}, and this is the box it goes in when you sign up.",
           "If you already signed up without a code, you have fourteen days to add it.",
           "Here are both, step by step, and what the code gets you."],
      lines=[dict(at=0, html="Goes in this box when you sign up"),
             dict(at=1, html="Already signed up? <b>14 days</b> to add it"),
             dict(at=2, html="Both, step by step, and what it gets you")]),

 dict(kind="card", label="Disclosure", big="Ahead is a Bybit affiliate.",
      say=["First, a disclosure. Ahead is a Bybit affiliate.",
           "If you sign up with our link, we earn a commission. Your [fees](/fˈiːz/) stay the same."],
      lines=[dict(at=1, html="If you sign up with our link, we earn a commission."), dict(at=1, html="Your fees stay the same.")]),

 dict(kind="pic", chapter="Sign up with the code, step by step", pic=SHOT, marks=SHOT_MARKS, note=SHOT_NOTE, head="Sign up with our link",
      say=["Signing up. Open the sign-up link in the description, and enter your email or mobile number.",
           f"Step two. The referral code box already shows {SAY_CODE} with a green tick. Leave it.",
           "Step three. The terms box is already ticked.",
           "Step four. Tap Get My Welcome Gifts.",
           "Then prove you’re a person, enter the code Bybit sends you, and set a password. That’s the account."],
      steps=[dict(n="1", at=0, html="Open our sign-up link and enter your email or mobile number."),
             dict(n="2", at=1, html="The referral code box already shows <b>23956</b> with a green tick. Leave it."),
             dict(n="3", at=2, html="The terms box is already ticked."),
             dict(n="4", at=3, html="Tap <b>Get My Welcome Gifts</b>."),
             dict(n="5", at=4, html="Prove you’re a person, enter the code Bybit sends you, then set a password.")]),

 dict(kind="card", chapter="The box you can’t change later", label="Bybit, How to Register an Account", quote=True,
      big="“Once your account is created, you will not be able to add, modify or delete your referral/affiliate code.”",
      say=["Now, why look at that box before you tap?",
           "Bybit says that once your account is created, you can’t add, change or remove a referral code.",
           "There is one exception."],
      lines=[dict(at=2, html="One exception: an <b>affiliate code</b>, within <b>14 days</b>")],
      src="Bybit Help Center, last updated 17 August 2026. Read on 30 December 2026."),

 dict(kind="pic", chapter="Already signed up? The 14-day rule", pic="guides-bybit-referral-code-1.svg",
      head="Signed up without a code? Add 23956 within 14 days", intro="On bybit.com, on a computer. Main account only, with no code yet.",
      say=["An affiliate code, like ours, can still be added within fourteen days of registering, if the account has no code yet.",
           "It’s done on the Bybit website, on a computer. Hover over your profile icon, and open Account.",
           "On the Account Info tab, select Join an Affiliate’s Community. If you don’t see that button, your account doesn’t qualify.",
           f"Enter the invitation code, {SAY_CODE}, and your reason.",
           "Tick the disclaimer box, and select Submit.",
           "After fourteen days, Bybit doesn’t accept the request."],
      steps=[dict(n="1", at=1, pic="guides-bybit-referral-code-1.svg", html="Hover over your profile icon at the top right and open <b>Account</b>."),
             dict(n="2", at=2, pic="guides-bybit-referral-code-2.svg", html="On the <b>Account Info</b> tab, select <b>Join an Affiliate’s Community</b>."),
             dict(n="3", at=3, pic="guides-bybit-referral-code-3.svg", html="Enter the invitation code <b>23956</b> and your reason."),
             dict(n="4", at=4, pic="guides-bybit-referral-code-3.svg", html="Tick the disclaimer box and select <b>Submit</b>.")],
      lines=[dict(at=5, html="After 14 days, Bybit doesn’t accept the request.")],
      note="Diagram, not a screenshot. Steps and names from Bybit’s guide to adding an affiliate code (website steps), last updated 5 June 2026, read on 30 December 2026. Positions are approximate."),

 dict(kind="card", chapter="What the code gets you", label="With our link", big="Up to <b>100 USDT</b> in welcome rewards",
      say=["So what does the code get you?",
           "With our link, a new account can get Bybit’s welcome tasks: up to one hundred USDT in welcome rewards.",
           "When we read Bybit’s page for our link in November, it listed three tasks.",
           "Verify your identity: a twenty USDT fee saver.",
           "Deposit ten dollars or more: a thirty USDT position airdrop.",
           "Trade ten dollars or more: a fifty USDT fee saver."],
      rows=[dict(at=3, c=["Verify your identity", "fee saver", "20 USDT"]),
            dict(at=4, c=["Deposit $10 or more", "position airdrop", "30 USDT"]),
            dict(at=5, c=["Trade $10 or more", "fee saver · derivatives only", "50 USDT"])],
      src="As Bybit’s Rewards Hub page for our link listed them on 15 November 2026. The campaign’s terms mention the link; whether typing the code attaches the tasks isn’t confirmed."),

 dict(kind="card", label="What the rewards are", big="None of it is cash.",
      say=["None of it is cash. Fee savers offset trading fees, expire, and can’t be withdrawn.",
           "All three are for derivatives, and tasks can differ by user and country.",
           "And if you add the code within the fourteen days instead, Bybit’s affiliate manager told us the standard welcome reward still applies."],
      lines=[dict(at=0, html="Fee savers offset trading fees, expire, and can’t be withdrawn."),
             dict(at=1, html="All three are for derivatives. Tasks can differ by user and country."),
             dict(at=2, html="Code added within 14 days: Bybit’s affiliate manager told us the standard welcome reward still applies.")],
      src="Fee savers: Bybit Help Center, FAQ — Rewards Hub, last updated 25 November 2025, read on 30 December 2026. What the standard welcome reward includes isn’t confirmed."),

 dict(kind="card", chapter="Before you start", label="Before you start", big="18 or older.",
      say=["Two last things. You need to be eighteen or older, and Bybit isn’t available in every country. Bybit decides who can sign up."],
      lines=[dict(at=0, html="Bybit isn’t available in every country. Bybit decides who can sign up.")]),

 dict(kind="end", label="Bybit referral code", code=CODE,
      say=["The link, the code, the written guide and every source are in the description."],
      lines=["Sign-up link and code: in the description", "Written guide: aheadlearn.app/guides/bybit-referral-code"],
      fine="Ahead is a Bybit affiliate. " + FINE),
]

# ---- the upload (describe.py builds out/title.txt, out/description.txt and out/tags.json from these)
THUMB = dict(pic=SHOT, marks=SHOT_MARKS, focus="code", text="CHECK THIS *BOX*")       # 3 words at most, never the title's words; *word* = amber
DESC = [
 "The Bybit referral code is 23956. This video shows the box it goes in when you sign up, and how to add it within 14 days if you already signed up without a code.",
 "If you searched for a Bybit referral code for 2027, how to sign up for Bybit step by step, or whether you can add a Bybit referral code after registration, this answers all three in under three minutes.",
 "What the link gets a new account: Bybit’s welcome tasks, up to 100 USDT in welcome rewards. When we read Bybit’s Rewards Hub page for our link on 15 November 2026 it listed a 20 USDT fee saver for verifying your identity, a 30 USDT position airdrop for a deposit of $10 or more and a 50 USDT fee saver for a trade of $10 or more, all for derivatives, with 14 days to finish. It isn’t cash: fee savers offset trading fees, expire and can’t be withdrawn, and tasks can differ by user and country. The campaign’s terms mention signing up through the link; whether typing the code attaches the tasks isn’t confirmed. On 30 December 2026 that page did not show its task list to our reader, so those amounts are as read in November.",
]
PICS_NOTE = "The sign-up form in this video is our own screenshot (16 November 2026); every other screen is a diagram drawn by us, not a screenshot, and positions are approximate."
TAGS = ["bybit referral code", "bybit referral code 2027", "bybit referral code 23956", "bybit sign up", "how to sign up for bybit", "how to create bybit account",
        "bybit referral code after registration", "bybit affiliate code", "bybit invitation code", "bybit welcome rewards", "bybit tutorial for beginners", "bybit"]
SOURCES = [   # read = the day we last read it; a source not read again on CHECKED says why
 dict(title="How to Register an Account", by="Bybit Help Center", updated="17 August 2026", read="30 December 2026",
      url="https://www.bybit.com/en/help-center/article/How-to-Register-an-Account"),
 dict(title="How to Add and Check Registered Affiliate Code", by="Bybit Help Center", updated="5 June 2026", read="30 December 2026",
      url="https://www.bybit.com/en/help-center/article/How-to-Add-and-Check-Registered-Affiliate-Code"),
 dict(title="FAQ — Rewards Hub", by="Bybit Help Center", updated="25 November 2025", read="30 December 2026",
      url="https://www.bybit.com/en/help-center/article/FAQ-Rewards-Hub"),
 dict(title="100 USDT Welcome Gifts: the Rewards Hub page for our link", by="Bybit.com", updated="", read="15 November 2026",
      why="on 30 December 2026 the page showed our reader no task list",
      url="https://www.bybit.com/en/task-center/rewards_hub/?affiliate_id=23956&group_id=84865"),
 dict(title="Reply from Bybit’s affiliate manager to Ahead, November 2026", by="a private message, not a public page", updated="", read="November 2026",
      why="a private message", url=None),
]

S, PARAS, PAUSE = derive(SCENES)
