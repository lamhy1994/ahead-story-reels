# Bybit tutorials for YouTube (the tutorial format)

The third format in this repo, after the turn episodes (SKILL.md) and the wave videos (formats/wave/, stopped). Read this whole file
before making or changing a tutorial. `script.py` here is the worked example (tutorial 1).

## Why it exists (Keith, 29 Dec 2026)
After a month in which the Instagram Reels had 30,425 views and nobody tapped the profile link, Keith asked for weekly progress
"直到每个星期有10个注冊或者有很多人点击我的网站位置". Asked what to do with his YouTube channel (Keith | AI Trading, @aheadlearn,
52 subscribers; its only views came from YouTube search, on year-old Shorts about Bybit features), he chose "自动发 Bybit 教学影片":
one or two tutorials a week, posted without his review, with the sign-up link in the description and the affiliate relationship
stated. He also wrote "不要问我问题，你要全自动思考": decide, do, report afterwards.

Why YouTube search and not more Reels: a person who types "bybit referral code" or "how to verify bybit" is about to sign up or has
just done so, the description's link is clickable on a normal (16:9) video, and a video keeps being found for months. Search
demand on 30 Dec 2026 (vidIQ estimates, YouTube searches a month): "bybit referral code" 51,000; "how to withdraw from bybit"
34,000; "bybit futures tutorial" 17,600; "how to use bybit" 13,100; "how to create bybit account" 7,100; "how to find bybit
verification" 5,300; "how to sign up for bybit on computer" 5,200. `tutorials/queue.md` is the order they are made in.

## What a tutorial is
- One task done end to end (sign up, add the code, verify identity, deposit, first trade, withdraw, read a fee), for a person who
  has not signed up to Bybit yet or signed up in the last 14 days.
- 16:9, 1920x1080, 30 fps, 1.5 to 5 minutes (75-330 s), about 150 words a minute, one narrator (Kokoro `bm_george`), English.
  Never 9:16: a vertical video of up to three minutes is a Short, and the link in a Short's description cannot be clicked.
- The look is the Ahead site's (black, amber, Funnel Display and Funnel Sans). Each step is one screen: the picture on the left
  with the mark on the thing to tap, the one step being said in large type on the right, the spoken words as captions below.
  A phone shows this picture about 4 cm high, so nothing that matters is smaller than about 44 px.
- This format names Bybit, shows the code and points to the link. The Instagram videos never do (SKILL.md): the two rule sets
  do not mix.

## Rules that never bend
Facts
- Every fact said or shown is on one of the Ahead site's own pages (aheadlearn.app; `PAGES` in script.py, pulled by
  `pull_page.py` into pages.json). The site takes its facts from Bybit's Help Center and Bybit Learn and dates every one.
  Nothing from memory, from another video, from a forum or from an AI answer.
- On the day, read again every Bybit page behind the facts you use. Find each page with WebSearch first (the article's exact
  title and "Bybit Help Center") and WebFetch the address the search returns, one page at a time: in a scheduled run a fetch of
  an address that did not come from a search can wait for an approval nobody is there to give, and two fetches at once are
  refused. Never retry a page more than once. The page the steps come from must be read on the day: if it cannot be, take the
  next row of the queue, and if no row's page can be read, report that and stop.
  `CHECKED` is that day. A source you could not read again keeps its old date in `SOURCES`, says why, and the video says the fact
  with its date ("when we read Bybit's page in November"). If a Bybit page now says something else than the site: do not make
  that tutorial. Take the next one in the queue and write what you found into `tutorials/site-notes.md` for the weekly review.
- Button and menu names only as the site's page writes them (the tools check every bold name against the pulled pages).
  Numbers on screen only if they are on the pulled pages.
- Pictures only from the site: its diagrams ("Diagram, not a screenshot", with the Bybit source and date in the note), its
  picture tiles (/ig/: drawings, not app screens; the note says so) and the two screenshots from Keith's own phone. Never
  somebody else's screenshot, never a logo drawn by us, never a real person. Never suggest a VPN.

Words (the site's writing rules, CLAUDE.md of lamhy1994/aheadlearn-site)
- Never "free", "free money", "$100 cash", a profit promise, cashback or rebates. Write "up to 100 USDT in welcome rewards" and
  say what they are (fee savers and a position airdrop for derivatives, not cash, tasks can differ by user and country).
- "With our link you can get", never "only our code gives you".
- The disclosure is spoken in full within 25 s of the first mention of the link or the code and inside the first 45 s:
  "Ahead is a Bybit affiliate. If you sign up with our link, we earn a commission. Your fees stay the same." It is also the
  third line of the description and on the end card.
- One neutral line on availability: "Bybit isn't available in every country, and Bybit decides who can sign up." No list of
  countries the link is not for. Nothing aimed at Malaysia, Korea, the United States, Canada, Singapore, Hong Kong or mainland
  China, and none of those names in the video (tts_tut.py stops on them).
- No trading advice, no price talk, no politics. What is unconfirmed is said or shown as unconfirmed.
- Never Keith's email, phone, UID, balances or deposit addresses.

The opening (from Keith's skill ahead-video-scripts)
- The first sentence confirms the title and contains the searched phrase (`KEY`). The end result is on screen inside 20 s
  (`result=True` on that scene; best on frame 0). Then one sentence on what the video covers. Never a greeting, never "in this
  video". Write five openings, keep the best one, and note all five in sources.md.
- Short sentences, plain words, one idea each. Cut "let's dive in", "game-changer", "unlock".

Title, thumbnail, description
- Title: about 60 characters at most, the searched phrase inside the first 40, the year when people search with it, at most two
  all-caps words, no "ultimate" or "everything".
- Thumbnail (`THUMB`): three words at most, never the title's words, with the picture and the mark on the thing that matters.
- Description (`describe.py` builds it): line 1 what the video solves, line 2 the sign-up link and the code, line 3 the
  disclosure; the written guide's address; two or three search phrases in normal sentences; chapters (first at 00:00, at least
  three, each 10 s or longer); the sources with their dates; the fine print.
- One channel, one language. Other languages come later as extra audio tracks on the same video, never as copies.

## Making one
1. `./setup.sh` once per workspace. Clone lamhy1994/aheadlearn-site next to this repo (the built pages are read from its
   `dist/`; without it `pull_page.py` reads the live site with curl).
2. Pick the first open row of `tutorials/queue.md` (or what the weekly review put on top). Check `tutorials/tutorials.json`: never
   the same task twice.
3. `./new_tutorial.sh NNN-slug`, then in that folder:
   `python3 pull_page.py <page> [<page> ...]` writes pages.json and web/pics/ and prints the steps, pictures, markers and sources.
4. Read the Bybit pages behind the facts again (WebFetch). Write `sources.md`: each fact, where it is on the site, the Bybit page,
   read today or not and why; the five openings; anything for the site.
5. Write `script.py` (below). Keep the engine files as they are.
6. `~/.venvs/tts/bin/python tts_tut.py` (voice, timing, checks; it picks the speed for about 150 wpm). Fix everything under
   "FIX BEFORE RENDERING" and every WARN. Read the list of caption words that were not heard: digits and names are spelled
   differently by the listener and are fine; a plain word in that list is mispronounced. Force it with `[word](/phonemes/)`
   (tutorial 1: `[fees](/fˈiːz/)`; the code is `SAY_CODE` from tutlib.py, shown as 23956 and read digit by digit) or reword it
   (a web address is read badly: say "the Bybit website").
7. `../../template/vo_proc.sh`, `python3 audio_tut.py`, `../../template/master.sh`.
8. `./frames.sh` renders a frame in the middle and at the end of every beat and makes contact sheets. Look at every sheet, and
   at any frame full size where text looks small or crowded. Each scene: the right picture, the mark on the right thing, the
   step text readable, nothing cut off, the caption matching. Fix script.py and repeat from 6.
9. `./thumb.sh` (out/thumb.jpg). Look at it.
10. `./render.sh NAME` (about four minutes for a three-minute video), then `./check.sh NAME`: every caption word heard in the
    final mix and `RESULT: PASS`.
11. `python3 describe.py` writes upload/title.txt, upload/description.txt, upload/tags.json. Read the description once as a
    viewer would.
12. Post (below), log it, commit.

## script.py
Copy the worked example and change it. The parts:
- `PAGES`: the site pages the facts come from. `GUIDES`: the pages the description links to. `TITLE`, `KEY`, `CHECKED`,
  `VOICE_WPM` (150), `TAIL` (seconds the end card stays; 4).
- `SCENES`: a list of scenes in order. Each has `kind` and `say` (its beats: each beat is spoken on its own and is the unit
  everything on screen is timed by; `at=k` means "when beat k of this scene starts"). A scene may start a `chapter`.
  - `kind="pic"`: a picture and what to do. `pic` (a key from pages.json), `note` (required: what the picture is, whose, the
    date, the Bybit source; a diagram's note starts "Diagram, not a screenshot."), `head` (small heading), `steps`
    (`dict(n="1", at=0, html="…", pic="…")`: the step shown large while it is said; `n` is also the marker that pulses on the
    picture; a step may bring its own picture), `intro` (shown large before the first step), `label` and `big` (a code or a
    number in a field), `lines` (`dict(at=0, html="…")`, bullets that appear), `focus` (`[(at, "name")]`, a mark to light
    without a step), `marks` (for a screenshot: the centre `[x, y]` of each numbered marker, or a box `[x0, y0, x1, y1]`, as
    fractions of the picture; diagrams carry their own markers).
  - `kind="card"`: a statement. `label`, `big`, `quote=True` for Bybit's own words (exact, in quotation marks, with `src`),
    `rows` (`dict(at=3, c=[what, kind, amount])`), `lines`, `src` (the source line with its dates).
  - `kind="end"`: the last scene: the code, where the link is, the written guide, the fine print.
- `THUMB`, `DESC` (first item = what the video solves; the rest = paragraphs), `PICS_NOTE` (what the pictures are), `TAGS`,
  `SOURCES` (`dict(title, by, updated, read, url)`, plus `why` when `read` is not `CHECKED`).
- The last line stays: `S, PARAS, PAUSE = derive(SCENES)`.
A card holds about three rows or three lines at full size; when the type shrinks, split the scene in two (tutorial 1 did).
A phone-shaped picture (taller than one and a half times its width) is not shrunk to fit: it fills a window 600 px wide that
slides to the mark being said, so the labels on the phone stay readable. Give every step on such a picture its marker.

## What the tools check, and what only you can
`tts_tut.py` stops on: a title that is too long or without the searched phrase; a first sentence without it; a greeting; no
result scene in the first 20 s; a missing or late disclosure; a banned word or place name; a bold name or an on-screen number
that is not on the pulled pages; a picture without its note; fewer than three chapters or one under 10 s; a length outside
75-330 s; a thumbnail text over three words or repeating the title; sources not read on `CHECKED` without a reason.
`qa_tut.py` (through check.sh) stops on: wrong size or frame count, no sound, loudness away from -14 LUFS, a frozen picture, an
empty scene, a spoken line without captions, a broken join between render segments.
Only you can check: that each sentence is true to the site's page, that a step's picture is the right screen, that the mark sits
on the right thing, and that the video would help a person who has never opened Bybit.

## Posting to YouTube
Keith's choice of 29 Dec 2026 ("自动发 Bybit 教学影片") is the approval to post these publicly without waiting for him.
On 30 Dec 2026, 1:40am, looking at the first draft's card with its Publish button, he added: "以后自己publish ，不要让我按". So a
run never leaves a draft for him to press and never asks him to: it publishes. The only step that stays his is Google's own
authorization when vidIQ answers that YouTube verification is required (below): no tool can do that for him.
He gave that authorization the same night, at about 2:09am, and wrote "我授权了，以后你自己操作". The publish call after it went
through and tutorial 1 was live at 2:13am. The first unattended publish, tutorial 2 on 2 Jan 2027, went through on vidIQ's first
attempt, about two minutes after the call, and was not asked for the authorization again. If vidIQ one day asks again, the rule
below holds.
1. Just before posting, pull main and make sure tutorials.json does not already show this task posted or waiting.
2. `BRANCH=media-yt ./host_video.sh tutorials/NNN-slug/out/NAME.mp4 tutorials/NNN-slug/out/thumb.jpg` prints two addresses
   (the tutorial has its own hosting branch, so it can never overwrite the video a daily run is posting).
3. `vidiq_video_upload` with the video address gives an uploadId; `vidiq_upload_image` with the thumbnail address gives an imageId.
4. `vidiq_social_post_draft_create`: destinations `[{platform "YOUTUBE", platformAccountId "UCYSgzaa5lJW-Bjfqt2oh00Q", title,
   privacyStatus "public", categoryId 27, thumbnailImageId, tags}]`, media `[{type "video", id uploadId}]`, text = the whole
   description, exactly as upload/description.txt has it. Leave containsSyntheticMedia out (diagrams and a narrator are not
   realistic altered footage). Read the draft the tool returns: the text must be complete.
5. `vidiq_social_post_publish` with the postId and revision, then `vidiq_social_post_status` every 30 s or so until the YouTube
   destination is completed and gives the link, for up to 15 minutes. Tutorial 1 took four minutes: the status stayed
   "submitted" with the reason "YouTube is temporarily limiting requests" while vidIQ tried again by itself, and it completed
   on the third attempt. So a reason shown while the status is still "submitted" or "inProgress" is not a failure: keep
   checking, and do not call publish again while it runs.
6. Look at the live video, free: `vidiq_get_images` with `{kind "youtube_video", id <the video id>}` shows the thumbnail
   YouTube serves. Ours means it was accepted (`thumb: "set"`); a frame of the video means it was refused (`"refused"`).
7. `BRANCH=media-yt ./clear_media.sh`.
- If publishing answers "YouTube verification is required" with a link: that is Keith's to open, never yours. Do not retry and do
  not look for another way to upload. Log the tutorial in tutorials.json with `status: "waiting"`, the postId and revision, send
  Keith the link with the three steps below, and stop. The video is already in vidIQ's library, so nothing is lost.
  The next run publishes every waiting draft first (the same postId and revision; publishing twice is safe, it posts once).
  For Keith, in Chinese: 1) 点开这个链接（用手机浏览器）；2) 选 YouTube 频道的 Google 账号，把每个权限的框都打勾，按 Continue；
  3) 看到成功页面就完成，不用回覆。
- If the upload has not completed after 15 minutes, or ends "failed": do not upload the file again and do not make a second
  draft. Log the tutorial with `status: "waiting"`, the postId, revision and publicationId, and what the status said. The next
  run's publish call (the same postId and revision, with that publicationId in `publicationIds`) tries the destination again;
  one that already went out is returned as it is and is never posted twice.
- A refused thumbnail does not fail the upload (only verified channels may set one): say so in the report. Tutorial 1's
  thumbnail was accepted (30 Dec 2026), so the channel may set one.
- The paid promotion declaration. YouTube requires it when a video has "branded content, sponsorships, endorsements, or other
  commercial relationships" (YouTube Help, "Add branded content restrictions & disclosure labels", and its Branded Content
  Policies; both read 30 Dec 2026), and Keith's own rule is to tick it for any video with the affiliate link. No vidIQ or
  Windsor tool can set it: a draft's YouTube destination has no such field. It is set in YouTube Studio through Keith's own
  Chrome, as "The paid promotion declaration" below says. A tutorial run does not do that itself: it logs `paid: "not set"` and
  says so in one line of its report. The session that looks after the run (Claude's own check-in after each run, or any chat
  with Keith) sets it and logs `paid: "declared <date>"`. The spoken, on-screen and written disclosures stay as they are.
- Never publish the same tutorial twice, never delete or edit another video on the channel, never reply to comments.

## The paid promotion declaration (YouTube Studio, through Keith's Chrome)
Keith, 30 Dec 2026: "以后自己publish ，不要让我按" and "我授权了，以后你自己操作". So the box is not left for him. It was first set that
night, at 2:28am, on tutorial 1, with the Claude in Chrome tools on his laptop's browser (it is often on all night). This is
how the page was then. If a page does not look like this, change nothing, close the tab and write what you saw. The second time,
tutorial 2 on 2 Jan 2027 at 8:31am, the page was the same, button for button.
1. Only for a video in tutorials.json whose `paid` is "not set". Load the chrome-browser skill, list the connected browsers:
   none connected means not today (say so; the next check-in tries again). Never ask Keith to open his laptop for this.
2. In a new tab open `https://studio.youtube.com/video/<videoId>/edit`. The tab's title must be "Video details - YouTube
   Studio" and the left column must show this tutorial's title. A sign-in page, an account chooser or another channel: stop.
   Never type a password or a code.
3. The form opens with "Undo changes" and "Save" already lit although nothing was changed (something edits the form as it loads;
   the vidIQ extension is the likely cause). Click "Undo changes" first and see both buttons go grey. Never press "Save" before
   that: it would save edits nobody chose.
4. Scroll to "Paid promotion" (under "Show less", after "Age restriction"). Click "Yes, my video includes paid promotion".
   "Custom age and country restrictions" with a "Set up" button appears under it: leave it alone (below). Leave "AI use" alone.
5. Click "Save" and wait for the "Changes saved" note.
6. Open the same address again: "Custom age and country restrictions" still shows under "Yes", so the choice was kept. The
   form is lit again (step 3): click "Undo changes" before closing the tab, or Chrome refuses to close it.
7. Read the video back once (`vidiq_get_videos_by_ids`, 5 credits, in a chat with Keith or a check-in only; never in a
   scheduled run): title, description and tags must be what upload/ has. Log `paid: "declared <date>"`.
- What the declaration does: YouTube shows its own paid-promotion label at the start of the video.
- "Custom age and country restrictions" is not set, and setting it is Keith's decision, not a run's: it changes who can watch.
  What "Set up" offers (seen 30 Dec 2026): a default minimum age ("Allow all ages", then 18+ to 25+ years) and, for countries
  pasted as a list, a minimum age or "Block all ages". YouTube's Branded Content Policies name Financial Services as a
  restricted category: the creator is to confirm the brand is "certified by Google as necessary" and to follow the law,
  "including using age and country restrictions" (stored copy of 21 Dec 2026). Whether Bybit holds that certification, and
  where, we could not find out. GROWTH.md in the site repo (§6b, "Still Keith's own hands") has what was recommended to him.

## After posting
- `tutorials/tutorials.json`: n, slug, title, key, pages, made, made_at (the time, with +08:00: the next run counts its 20 hours
  from it), posted, posted_at, url, videoId, length_s, wpm, status ("posted" or "waiting"),
  postId, revision, publicationId, thumb ("set" or "refused"), paid ("not set", or "declared <date>"), and `next`: the next
  tutorial in the course, named on the end card.
- `tutorials/queue.md`: mark the row done with the date and the link.
- Commit script.py, pages.json, web/pics/, sources.md and upload/ (the .gitignore keeps the rest out). Never commit renders.
- Report to Keith in short Chinese: the title, the link (or that it waits for his tap), the task it teaches and the searched
  phrase with its monthly searches, what was read again today and what could not be, the checks in one line, the thumbnail,
  and what comes next in the queue.

## How it is judged (the weekly review, GROWTH.md in lamhy1994/aheadlearn-site)
By video, 7 and 28 days after posting: views, how they found it (YouTube search first), average view duration, and arrivals on
aheadlearn.app whose source is YouTube (the site's counter). The channel's sign-ups cannot be told apart from the site's unless
Keith sends a number. First line to cross: 100 views from YouTube search in a tutorial's first 28 days. The weekly review may
reorder the queue, change the title and thumbnail rules above with the date, or stop the format.

## The engine
- `pull_page.py`: the site's pages into pages.json and web/pics/. `tutlib.py`: the link, the code, the disclosure, the fine
  print, `SAY_CODE`, `derive()`.
- `tts_tut.py`: the voice through template/tts_build.py (one Kokoro pass per beat, 0.34 s between beats, 0.62 s between
  scenes), the scene and beat times, the checks, web/data.js.
- `web/index.html`: the film page. `window.renderAt(t)` works every style out from t; nothing animates by itself. The site's
  diagram styles (.dg-*) were copied from its site.css on 30 Dec 2026: if a pulled diagram shows unstyled black shapes, the site
  has a new class; copy its rule.
- `audio_tut.py`: the voice, a very quiet bed, a small sound on each step, row and scene. `../../template/master.sh`: -14 LUFS.
- `render.sh`: template/render.mjs with VW=1920 VH=1080, two workers, 240-frame segments (about 20 s each). `frames.sh`,
  `thumb.sh`, `check.sh` with `qa_tut.py`, `describe.py`.
