# Tutorial 2: Bybit KYC, verifying your identity in the app and on the website (2 January 2027).
# Every fact is on the two site pages below; sources.md says where, and which Bybit pages were read again on the day.
from tutlib import LINK, CODE, SAY_CODE, SITE, DISCLOSURE, FINE, plain, derive

FORMAT = "tutorial"
PAGES = ["start/verify-identity", "guides/bybit-welcome-rewards"]     # the only places facts may come from
GUIDES = ["start/verify-identity", "guides/bybit-welcome-rewards"]    # written guides the description links to
TITLE = "Bybit KYC Verification 2027: Step by Step in the App"       # the searched phrase inside the first 40 characters
KEY = "bybit kyc"                                                     # ... and in the first sentence
CHECKED = "2 January 2027"                                            # the day the sources were read again
VOICE_WPM = 150
TAIL = 4.0

APP_NOTE = ("Diagram, not a screenshot. App steps from Bybit Learn’s identity verification guide (published 19 August 2025, read on "
            "2 January 2027). The profile icon at the top left is from our own screenshot of the app, 16 November 2026. Button positions are approximate.")
SRC_GUIDE = "Bybit Help Center, How to Complete Individual Identity Verification (KYC), last updated 10 December 2026. Read on 2 January 2027."
SRC_FAQ = "Bybit Help Center, FAQ — Individual KYC, last updated 31 December 2026. Read on 2 January 2027."

SCENES = [
 dict(kind="pic", chapter="What Bybit KYC needs", result=True, pic="start-verify-identity-4.svg", note=APP_NOTE,
      head="Bybit KYC: Standard verification", focus=[(0, "4"), (0, "5")],
      say=["Bybit KYC, at the Standard level, needs two things: a photo of your ID document, and a face scan.",
           "Bybit says it usually takes about fifteen minutes, and can take up to forty-eight hours.",
           "Here are the steps in the app, the website route, and why Bybit rejects a photo."],
      lines=[dict(at=0, html="A photo of your <b>ID document</b> + a <b>face scan</b>"),
             dict(at=1, html="About <b>15 minutes</b>, up to <b>48 hours</b>"),
             dict(at=2, html="App steps, the website, why photos get rejected")]),

 dict(kind="card", label="Disclosure", big="Ahead is a Bybit affiliate.",
      say=["First, a disclosure. Ahead is a Bybit affiliate.",
           "If you sign up with our link, we earn a commission. Your [fees](/fˈiːz/) stay the same."],
      lines=[dict(at=1, html="If you sign up with our link, we earn a commission."), dict(at=1, html="Your fees stay the same.")]),

 dict(kind="card", chapter="Before you start", label="Before you start", big="Use the original document.",
      say=["Before you start. Use the original document, not a screenshot or a scan. Bybit rejects both.",
           "Light it well. No glare, and nothing cut off.",
           "Your full name and date of birth must be clear, and the document must not be altered."],
      lines=[dict(at=0, html="Not a screenshot, not a scan."),
             dict(at=1, html="Light it well. No glare, nothing cut off."),
             dict(at=2, html="Full name and date of birth clear. Nothing altered.")],
      src=SRC_FAQ),

 dict(kind="card", label="Before you start", big="Choose the country you live in.",
      say=["Choose the country you live in. Bybit says it affects your verification.",
           "You must be eighteen or older, and only one account per person can be verified."],
      lines=[dict(at=0, html="It affects your verification."),
             dict(at=1, html="18 or older. One verified account per person.")],
      src=SRC_GUIDE),

 dict(kind="pic", chapter="Verify in the app, step by step", pic="start-verify-identity-1.svg", note=APP_NOTE,
      head="Verify your identity in the app",
      say=["Now the app. Step one. Tap your profile icon, at the top left.",
           "Step two. Tap Identity Verification.",
           "Step three. Choose your country or region of residence.",
           "Step four. Photograph your ID document.",
           "Step five. Do the face scan, then wait for the review."],
      steps=[dict(n="1", at=0, pic="start-verify-identity-1.svg", html="Tap your profile icon, top left."),
             dict(n="2", at=1, pic="start-verify-identity-2.svg", html="Tap <b>Identity Verification</b>."),
             dict(n="3", at=2, pic="start-verify-identity-3.svg", html="Choose your country or region of residence."),
             dict(n="4", at=3, pic="start-verify-identity-4.svg", html="Photograph your ID document."),
             dict(n="5", at=4, pic="start-verify-identity-4.svg", html="Do the face scan, then wait for the review.")]),

 dict(kind="card", chapter="On a computer", label="On the Bybit website", big="Same order: country, ID, face scan.",
      say=["On a computer, the order is the same.",
           "Select the profile icon, top right, then Account.",
           "Under Account Info, select Verify Now in the Identity Verification column, and choose your country."],
      lines=[dict(at=1, html="Profile icon, top right, then <b>Account</b>."),
             dict(at=2, html="<b>Account Info</b>: <b>Verify Now</b> in the <b>Identity Verification</b> column. Choose your country.")],
      src=SRC_GUIDE),

 dict(kind="card", label="On the Bybit website", big="Proof of Identity, then Verify.",
      say=["Under Proof of Identity, select Verify.",
           "Pick the issuing country and the document type. Then take the photo.",
           "No camera on your laptop? Scan the QR code, and do the face scan on your phone."],
      lines=[dict(at=0, html="Under <b>Proof of Identity</b>, select <b>Verify</b>."),
             dict(at=1, html="Issuing country, document type, then the photo."),
             dict(at=2, html="No laptop camera? Scan the QR code, face scan on your phone.")],
      src=SRC_GUIDE),

 dict(kind="card", chapter="How long it takes", label="How long it takes", big="About 15 minutes.",
      say=["How long does it take? About fifteen minutes, and up to forty-eight hours, Bybit says.",
           "The identity check usually runs by itself. Some people are asked to fill in a short questionnaire.",
           "Longer than forty-eight hours? Submit a case through Bybit’s support web form. Bybit says you’ll get an email with a case number, and a reply within one working day."],
      lines=[dict(at=0, html="Up to <b>48 hours</b>."),
             dict(at=1, html="The check usually runs by itself. Some get a short questionnaire."),
             dict(at=2, html="Over 48 hours: a case through Bybit’s support web form. Reply within one working day.")],
      src=SRC_FAQ),

 dict(kind="card", chapter="Why Bybit rejects it", label="Why verification gets rejected", big="The same ID on another account.",
      say=["Why does verification get rejected? Bybit lists these reasons, and says the list isn’t complete.",
           "The same ID is already verified on another account. Or the face scan failed.",
           "Or the photo couldn’t be read: glare, or part of it cut off."],
      lines=[dict(at=1, html="The face scan failed."),
             dict(at=2, html="The photo couldn’t be read: glare, or part cut off.")],
      src=SRC_FAQ),

 dict(kind="card", label="Why verification gets rejected", big="A screenshot instead of the original.",
      say=["Or a screenshot or scan was sent instead of the original. Or the document isn’t valid, or the person is under eighteen.",
           "If the photo was the problem, submit again with the original document.",
           "And if you can’t reach the face scan after several tries, Bybit suggests waiting thirty minutes, then trying again."],
      lines=[dict(at=0, html="The document isn’t valid. Under 18."),
             dict(at=1, html="Photo problem? Submit again with the original."),
             dict(at=2, html="Can’t reach the face scan? Wait <b>30 minutes</b>, then try again.")],
      src=SRC_FAQ + " " + SRC_GUIDE),

 dict(kind="card", chapter="Why do it first", label="Bybit’s KYC FAQ", quote=True,
      big="“Identity Verification of at least Standard level is mandatory for all Bybit products and services.”",
      say=["Why do it first? Bybit says at least Standard verification is mandatory for all Bybit products and services.",
           "And rewards in the Rewards Hub can’t be claimed until you’ve verified.",
           "The way we read it: verify before you deposit, so nothing is stuck halfway."],
      lines=[dict(at=1, html="No verification, no rewards claimed."),
             dict(at=2, html="Our reading: verify before you deposit.")],
      src=SRC_FAQ + " Rewards: Bybit Help Center, FAQ — Rewards Hub, last updated 25 November 2025, read on 2 January 2027."),

 dict(kind="card", label="With our link", big="Up to <b>100 USDT</b> in welcome rewards",
      say=["Not on Bybit yet? With our link, a new account can get Bybit’s welcome tasks: up to one hundred USDT in welcome rewards.",
           "They’re fee savers and a position airdrop for derivatives. None of it is cash, and tasks can differ by user and country.",
           "When we read Bybit’s page for our link in November, verifying your identity was the first of the three tasks."],
      lines=[dict(at=1, html="Fee savers and a position airdrop, for derivatives. Not cash."),
             dict(at=1, html="Tasks can differ by user and country."),
             dict(at=2, html="Verifying your identity: the first of three tasks (November 2026).")],
      src="As Bybit’s Rewards Hub page for our link listed them on 15 November 2026. Fee savers can’t be withdrawn and expire (FAQ — Rewards Hub, read on 2 January 2027)."),

 dict(kind="card", chapter="Keep your documents safe", label="Your documents", big="Only inside Bybit’s app or website.",
      say=["One last thing. Upload photos of your ID only inside Bybit’s own website or app. Ahead never asks for them, and nobody who messages you should either.",
           "And Bybit isn’t available in every country. Bybit decides who can sign up."],
      lines=[dict(at=0, html="Ahead never asks for them. Nobody who messages you should either."),
             dict(at=1, html="Bybit isn’t available in every country. Bybit decides who can sign up.")],
      src=SRC_FAQ),

 dict(kind="end", label="Bybit referral code", code=CODE,
      say=["The link, the code, the written guide and every source are in the description."],
      lines=["Sign-up link and code: in the description", "Written guide: aheadlearn.app/start/verify-identity"],
      fine="Ahead is a Bybit affiliate. " + FINE),
]

# ---- the upload
THUMB = dict(pic="start-verify-identity-4.svg", focus="4", text="PHOTO + *FACE*")
DESC = [
 "Bybit KYC at the Standard level needs a photo of your ID document and a face scan. This video shows the five steps in the Bybit app, the same route on the website, how long it takes and why Bybit rejects a photo.",
 "If you searched for how to verify your identity on Bybit, how long Bybit KYC takes, or why Bybit verification failed, this answers all three in under four minutes.",
 "Bybit says at least Standard verification is mandatory for all its products and services, and rewards in the Rewards Hub can’t be claimed without it. With our link, a new account can get Bybit’s welcome tasks: up to 100 USDT in welcome rewards, fee savers and a position airdrop for derivatives, not cash. Fee savers offset trading fees, expire and can’t be withdrawn, and tasks can differ by user and country. When we read Bybit’s Rewards Hub page for our link on 15 November 2026, verifying your identity was the first of three tasks.",
]
PICS_NOTE = "Every app screen in this video is a diagram drawn by us, not a screenshot; positions are approximate."
TAGS = ["bybit kyc", "bybit kyc verification", "bybit kyc 2027", "bybit identity verification", "how to verify bybit account", "how to find bybit verification",
        "bybit verification", "bybit kyc rejected", "how long does bybit kyc take", "bybit tutorial for beginners", "bybit referral code", "bybit"]
SOURCES = [
 dict(title="How to Complete Individual Identity Verification (KYC)", by="Bybit Help Center", updated="10 December 2026", read="2 January 2027",
      url="https://www.bybit.com/en/help-center/article/How-to-Complete-Individual-KYC-Verification"),
 dict(title="FAQ — Individual KYC", by="Bybit Help Center", updated="31 December 2026", read="2 January 2027",
      url="https://www.bybit.com/en/help-center/article/Individual-KYC-FAQ"),
 dict(title="How to do KYC on Bybit", by="Bybit Learn", updated="19 August 2025", read="2 January 2027",
      url="https://www.bybit.com/en/learn/bybit-guide/how-to-do-kyc-on-bybit"),
 dict(title="FAQ — Rewards Hub", by="Bybit Help Center", updated="25 November 2025", read="2 January 2027",
      url="https://www.bybit.com/en/help-center/article/FAQ-Rewards-Hub"),
 dict(title="100 USDT Welcome Gifts: the Rewards Hub page for our link", by="Bybit.com", updated="", read="15 November 2026",
      why="on 30 December 2026 the page showed our reader no task list, so the tasks are as read in November",
      url="https://www.bybit.com/en/task-center/rewards_hub/?affiliate_id=23956&group_id=84865"),
]

S, PARAS, PAUSE = derive(SCENES)
