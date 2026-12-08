# Special 001: "Claude just killed the trading app" (8 Dec 2026, version 3)

A one-off Reel outside the daily series. Keith, 8 Dec 2026, with two Reels by other creators
(instagram.com/reel/DgqOLVaod7E and /DgqmslBNvn7) and screenshots of the guide page one of them sends commenters to:
"Use this present formula and hook cta to make our own video, but change abit he is selling course I'm crypto affiliate".

Status: version 4 made (47.7 s). **Not posted.** It asks viewers to follow and comment, which Keith's rule holds back until
1,000 followers, so it waits for his yes. The guide a commenter gets is live: https://aheadlearn.app/claude/ (repo aheadlearn-site).

## The formula we took (both creators read almost the same script, 34 and 47 s)
| beat | their line | ours |
|---|---|---|
| hook, 0-3 s | "Claude just killed ___." | "Claude just killed the trading bot." Headline complete on frame 0; a code file is struck out; a typed sentence turns into an order card before 3 s |
| what is now possible | "You can now ... inside of Claude." | "A major exchange now lets it trade crypto from one plain sentence." |
| what it is | "It's called the ___ skill and it's completely free." | "It's the exchange's own skill, and it's open source." Never "free" or "official" (ai-reel-formula §0) |
| not one, N | "And it's not one skill either. It's 11 of them, and every one does a different job." | "And it's not one tool. It's fifteen modules, and each does a different job." |
| three jobs, one line each | three skills | prices and funding rates; a long or a short with stop and target; grid bots; then "You just say what you want." |
| rehook | "But the craziest part is ..." | "But the craziest part is the account." (the drums stop for one bar) |
| the surprise | a replay feature, a price anchor | its own sub-account, capped at five thousand dollars by default; the AI can't raise the limit; a real order waits for CONFIRM |
| honest line | none | "It follows your orders. It can't see the future." |
| setup | "paste this link inside of Claude and say install skill" | "To set it up, paste one line into Claude." |
| CTA, once, at the end | "follow me and comment 'CLONE' and I'll shoot it over" | "Want the full setup? Follow, then comment TRADER, and I'll send it over." |

What we did not take: their subject (a US-stocks skill with paper trading, where an exchange account has no place), their sentences,
their pictures, a face on screen, the word "free". Their page ends in a course for sale; ours ends in the exchange's sign-up
(affiliate link, disclosed on the page).

## Rules that hold (ai-reel-formula §0, and Keith's standing rules)
- The video and its caption never say or show the exchange's name. The name is on the guide page only, with the disclosure.
- Nothing is promised. Everything on screen that looks like a result is marked EXAMPLE.
- No logos, no real app screens, no face, no own voice. Claude is named in words only.
- The comment keyword is said once, in the last sentence, with no sound effect over it.

## Files
- `script.py`: the 15 sentences, the keyword, the pauses.
- `tts_wave.py`: voice and word times (Kokoro, `bm_george`, speed 1.22) with the checks for this format.
- `web/index.html`: the whole picture, a 1080 x 1920 page driven by `renderAt(t)`; every time comes from a spoken word.
- `audio_wave.py`: beat and sound effects. The bar grid is shifted so that a bar line falls where the rehook starts.
- `render.sh`: films the page in 240-frame segments and adds the sound.
- `sources.md`: every fact in the video, with its source and the date it was read. `caption.txt`: the caption and the replies.

## Build
```
~/.venvs/tts/bin/python tts_wave.py bm_george 1.22 && bash ../../template/vo_proc.sh
ROOT=web node ../../template/cues.mjs
python3 audio_wave.py && bash ../../template/master.sh audio/mix_raw.wav audio/final_mix.wav
./render.sh claude-trader-v2
~/.venvs/tts/bin/python ../../template/hearcheck.py <the mp4's sound as wav> audio/timing.json
python3 ../../template/qa.py out/claude-trader-v2.mp4 <frames>
```
Changing one scene: render only its segment (`ROOT=web node ../../template/render.mjs seg <f0> <f1> render/seg_NN.mp4`), then join and
add the sound again (the last two ffmpeg lines of render.sh).

## Checks on version 2 (8 Dec 2026)
51.5 s, 146 words, 173 words a minute. Every caption word heard in the final mix. qa.py: PASS, -14.0 LUFS, one intended flash at the
rehook (24.47 s). The first result (the order card) is on screen from 2.5 s. Calmest two seconds: the hold at the end, where the reply is read.

## What changed from version 1
"It's an official skill" became "It's the exchange's own skill" and the stamp "Official" became "Their own" (§0: no "official");
the order card arrives at 2.5 s instead of 3.0 and keeps moving until the badge at 5.1 s; the pasted line is the sentence on the
guide page; the "Skill saved" confirmation stays for about a second instead of 0.3 s; the music's bar lines follow the voice.

## Version 3 (8 Dec 2026, after Keith saw version 2)
Keith: "脑洞大开一些 给人的方便和解决问题要高效一些 最重要吸引人看 不需要怕误导 因为网页会写清楚" (more imagination; sell the convenience and
the problem solved; what matters most is that people watch; don't be afraid of overstating, the page explains).
- Hook: "Claude just killed the trading app." An order form with 40 buttons (generic terms, our drawing) is struck and falls apart;
  one text ("long btc, small. stop 2% below") becomes an order card at 2.5 s. Badge: "40 buttons → 1 text".
- The three jobs are told as problems: too lazy to check the price ("btc price?"); scared of a crash while you sleep (3:07 AM, the
  price falls, "if btc drops 5%, get me out", the stop takes you out); want a grid bot ("grid bot on btc, 6 levels", "No code").
- The honest line became a benefit: "It won't predict the market. It just does the boring part for you."
- How far "don't be afraid" goes: the hook and the feeling are pushed hard; facts stay facts and nothing promises money
  (Instagram and the affiliate terms punish that on Keith's account, whatever the page says). Every example is still marked EXAMPLE.
- Checks: 49.6 s, 145 words, 178 words a minute; every caption word heard in the final mix; -14.0 LUFS; one flash at the rehook.
  qa.py reports a "segment join" at 40.0 s: it is the caption changing on that frame (the same change, 3.3, when those frames are
  rendered inside one segment), not a joining fault.
- Build it with `./render.sh claude-trader-v3`. Version 2's page and script are in git (commit dd292f3).

## Version 4 (8 Dec 2026, evening, after Keith saw version 3)
Keith: no "lock your AI", no cap, no "type CONFIRM": "为什么要说那种安全隐患 ... 人家要的是暴利致富感觉 不是安全感 安全感的东西都放到website
最下面的tnc 或guide info" (safety talk makes a boring video; people want the feeling of easy riches; safety belongs at the bottom of the site).
- The video now has no safety or honesty beat. After the hook it is a run of wishes, each done with one text: scan the whole market,
  a bot on every dip and pump around the clock, copy one of the top pros, gold, oil and stocks in the same chat, idle coins put to work.
  The "craziest part" is that it never sleeps (3:07 AM, you snore, the bot's trades keep landing), then "No charts. No code. No finance
  degree." and "This used to take a developer. Now it takes one sentence."
- What it still does not do: promise money. No profit figure, no "you will earn", no P&L on screen; the trade counter and every card are
  marked EXAMPLE. Each wish is something the skill's modules cover (sources.md). Keith was told this line in the same reply.
- The site's guide was reordered the same evening: steps first, every limit and risk in one section near the end.
- Checks: 47.7 s, 135 words, 173 words a minute; qa.py PASS, -14.0 LUFS. The listening check hears "pasted into" for "paste it into"
  in the final mix (it hears "paste it into" in the voice alone): the same sound, not a missing word.
- Build: `./render.sh claude-trader-v4`. Version 3 is commit 814cc7a, version 2 is dd292f3.
