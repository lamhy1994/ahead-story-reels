# ahead-story-reels
Keith's (Ahead, Instagram @ahead.learn) daily story videos. Read SKILL.md first and follow it: format, fact rules, checks, posting. Reply to Keith in short Chinese.
- Run ./setup.sh once per workspace, then ./new_episode.sh NNN-slug.
- Since 28 Nov 2026 every episode is made in the turn format (SKILL.md §0, worked example in formats/turn/); template/ holds the engine and the paused story format.
- Since 30 Nov 2026 a turn episode may take its trading half from the news: a crypto coin that fell or rose enormously within three days (SKILL.md §0, "A second channel for material"; at most one such episode a day). The format itself does not change.
- `TASK_PROMPT.md` is the daily task's prompt. The task list cannot show a prompt, so change the task and that file together, with the whole text.
- The `media` branch only ever holds the one video being posted (host_video.sh / clear_media.sh). Never commit renders to main.
- `specials/` holds one-off videos outside the daily series. The first, `specials/001-claude-trader/` (8 Dec 2026), is a Reel in another creator's "Claude just killed…" format that Keith asked for, with a follow-and-comment call: it is posted only when Keith says so, and the daily task never touches `specials/`. Its README has the formula and the build steps; the guide it points to is aheadlearn.app/claude.
- End commit messages with the attribution lines your session gives you.
- Why the videos exist (Keith, 28 Nov 2026, evening): sign-ups through his Bybit affiliate link; he handed the Instagram page and the website to Claude. The plan, the funnel numbers and the weekly log are in `GROWTH.md` in the repo lamhy1994/aheadlearn-site; this repo only makes the videos. Three a day (5:50am, 1:50pm and 9:50pm Malaysia time, on Opus 5.5: Keith, 28 Nov 2026, 10:42pm, after an evening of 2 and then 4), each with the stay check (SKILL.md §0, `staycheck.py`).
