# Special 001: "Claude just killed the trading bot" (8 Dec 2026)

A one-off Reel outside the daily series. Keith, 8 Dec 2026, with two Reels by other creators
(instagram.com/reel/DgqOLVaod7E and /DgqmslBNvn7) and screenshots of the guide page one of them sends commenters to:
"Use this present formula and hook cta to make our own video, but change abit he is selling course I'm crypto affiliate".

Status: version 2 made (51.5 s). **Not posted.** It asks viewers to follow and comment, which Keith's rule holds back until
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
