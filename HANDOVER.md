# 交接记录：Ahead 每日影片（@ahead.learn）

写于 2026-11-28 12:45（马来西亚时间），给下一个聊天接手用。每天的自动任务不需要读这个文件。
规则以 `SKILL.md` 为准（先读 §0），这里只记：现在到哪、今天决定了什么、还欠什么、哪里不确定。

## 1. 一句话现况
- 2026-11-28 起，**每天 3 支影片全部改成「turn 格式」**：生活里人人遇过的怪事 → 硬接到交易 → 把逻辑讲通 → 扎心结尾，没有 CTA。之前的新闻故事格式（v3）暂停，没有删。
- 第一支 turn 影片已发：第 26 集「The Other Line」 https://www.instagram.com/reel/DgRZTWRzNq7/ （28 Nov 约 12:28 发，47.9 秒，161 wpm）。
- 路线图：格式 ✔ → **前 10 秒留存（估计 38%，目标 60%）← 现在在这** → 每支 133 → 500 播放 → 1,000 粉 → 评论/私信 → 变现。
- 长期目标（Keith，28 Nov）：1 亿播放、10 万粉丝。

## 2. 今天（28 Nov 2026）发生的事，按时间
1. 早上：做好 format v3（七段故事 + 教训卡 + 小抄 CTA）和「开头实验」hook lab。
2. 09:33 Keith：去学爆款的 hook 和讲故事的方法。批准约 285 vidIQ 点。
   - 读了 10 支点赞最多的 hook 教学（9 支看字幕，1 支看影片），看了 20 支最多人看的财经短片，分析了 143 支 300 万播放以上的 Instagram/TikTok 财经帖。
   - 结果：16 条公式、新的开头选项（banner 标题全程挂着、whatif、mystery、yours、tease）、每个选项的起始分、tts.sh 新警告。全在 `research/hook-study-2026-11-28.md` 和 `research/top-finance-shorts-2026-11-28.csv`。
3. 09:46 和 09:53 Keith 再给两支 Reel：
   - DdQTsGVzkjR（"caveman" 讲爆款结构：hook → build-up → pay-off）。
   - DgMKBJJMeMP（子弹打进圆管会绕回来 → 交易心理）。Keith 原话：「可不可以做成这样，先用现实普通人会遇到的比较特别的东西做hook，然后很没逻辑的link 到trading，然后把逻辑联合起来，然后最后给人家emotional」。
4. 约 11:00 账号用量上限把聊天切断一次，11:02 继续，没丢东西。
5. 约 11:25 样片做好。Keith 点选了三个决定：
   - **发样片**（算当天第 2 支）。
   - **以后每天 3 支全部用这种格式**（我建议先 1 支测两周，他选了全部）。
   - **不要第二把声音**，保持一个旁白。
6. 约 12:28 发布第 26 集。12:34 自动任务的指令改成 turn 格式。
7. 12:39 Keith：这个聊天太长，换新聊天继续。

## 3. turn 格式是什么（细节在 SKILL.md §0）
- 35–50 秒，95–125 个英文字，一个场景，四步：
  1. hook（0–5 秒）：生活怪事，对「you」说，第 0 帧就在发生，还没提钱。
  2. turn（8 秒前开始）：一句话跳到交易，先不解释，然后 "Here's why."
  3. join：先讲怪事背后的真原因（一个数字）→ 同一个机制放到交易里 → 35–55% 处一个 rehook → 一个能教人的数字。
  4. hit：一句两边用同一个数字、回到生活场景的话，然后最后一句讲观众自己（不一定成立的地方加 maybe）。之后什么都没有。
- 选题要过「机制测试」：生活那半和交易那半必须是同一个机制（概率、选择偏差、拥挤、反馈、复利、延迟），不能只是谐音或看起来像。
- 事实：怪事的原因要 2 个可靠来源；说出口或上画面的数字要有来源，或用脚本自己算（存成该集的 `odds.py`，脚注写假设）。
- 第 26 集的台词（范例）：
  1. Switch lines at the supermarket, and the line you left starts moving.
  2. You do the same thing when you trade. Here's why.
  3. With three lines, yours is the fastest only one time in three.
  4. In trading there aren't three lines. There are thousands. And one of them is always moving faster than yours.
  5. So you switch. And every switch sends you to the back of a new line.
  6. But three losses in a row feels like proof. It isn't. A strategy that wins six times in ten still loses three in a row, sooner or later.
  7. You'll wait ten minutes to buy milk. But you won't give a strategy ten trades.
  8. Maybe you were never in the wrong line. Maybe you just never stayed.
- 第 26 集的数字出处：3 条一样快的队，你那条最快的机会 1/3（Bill Hammack；Wired 2014；自己模拟 33.5%）。胜率 60%、每笔独立：20 笔内连亏 3 次的机会 56.2%，50 笔内 88.6%（自己算，`odds.py`）。

## 4. 东西在哪里
GitHub：`lamhy1994/ahead-story-reels`，main 在 `571839c`（写这个文件之前；之后只多了这个文件）。本地的 `origin/main` 记号有时是旧的，推送后用 `git ls-remote origin main` 核对。

| 文件 | 用途 |
|---|---|
| `SKILL.md` | 全部规则。§0 = turn 格式（最新，优先）；§1–4 = 暂停的故事格式；§5–10 = 声音、画面、检查、发布、自动任务、报告 |
| `CLAUDE.md` | 给每个会话的短说明 |
| `formats/turn/` | turn 格式的范例（第 26 集）：script.py、scene.js、audio_build.py、sources.md、odds.py |
| `template/` | 引擎（两种格式共用）＋ 故事格式的范例 |
| `new_episode.sh` | `./new_episode.sh NNN-slug` = 复制 template/ 再盖上 formats/turn/；加 `v3` 就是故事格式 |
| `hooklab/library.json`、`hooklab.py` | 开头实验。`"format": "turn"`；`python3 hooklab.py pick` 给出 FORMAT、OPEN、CTA_ARM |
| `ideas.md` | 末尾「Turn ideas」：16 个题目，1 个已用，剩 15 个（每个都要先查证） |
| `episodes.json` | 26 集的记录（第 26 集：format turn，cta N，window evergreen） |
| `research/` | hook 研究全文 + 143 支的 CSV |
| `trends/` | insights.md（每支的数字）、hooklab.md（开头实验报告） |

引擎今天新增的东西（改场景时会用到）：
- script.py：`FORMAT = "turn"`、`CTA_ARM = "N"`、`TAIL`（最后一张卡多停几秒，不算进语速）、`LESSON_LABEL`。
- scene.js（formats/turn）：镜头 key 可写 `dn`（主体在画面中线以下几度，因为顶部是标题和字幕）；`put()` 的屏幕坐标会自动让开 banner；`putW()` 把标签钉在 3D 位置上；没有 hook 大字卡，也没有大数字。
- hooklab：turn 格式只从它做得出的选项里选（words: you/question/scene/whatif；text: banner/captions；picture 四种；beat2: event；lock: turn），共 32 种开头。第 27 集抽到的是 question / banner / object / event / turn。
- qa.py 会列出「hard cuts」（只列出，不判失败）。规则是一镜到底：第 26 集有两处镜头太急被列出，放慢后变成 none。

自动任务（Claude 的 scheduled task）：
- 名称「Ahead 每日故事影片（每天 3 支）」（在定时任务列表里按名字找），每天 5:50am、1:50pm、9:50pm（马来西亚时间），模型 claude-opus-5-5（没改过），不用 Keith 审核自动发。
- 指令在 28 Nov 12:34 整份换成 turn 格式（选题、机制测试、事实规则、四步、不回评论、报告格式）。
- 一天最多 3 支。28 Nov：第 25 集（5:50am）＋ 第 26 集（样片）已发，1:50pm 是第 3 支，9:50pm 会自动跳过。
- 账号里还有别的定时任务，跟这个项目无关，不要动。

已保存的技能「ahead-story-video」：比 repo 的 SKILL.md 旧（没有 §0）。自动任务被告知「两者不同时以 repo 为准」，所以不影响运行。之后要同步：先读已保存的那份，再用 propose_skills 提改动。早上那张 22 处修改的技能卡 Keith 有没有保存，不确定。

## 5. 数字（28 Nov 2026）
- 25 支故事片：约 4,540 播放，9 个粉丝，1 条评论（第 7 集，没回），10 次分享（全在第 7 集，1,305 播放）。一支通常 133 播放。
- 前 3 秒离开：最早 8 支 35.2%，后来 14 支 42.2%。估计 10 秒还在看的：38%（目标 60%）。Instagram 不给留存曲线，这个数是用跳过率和平均观看时间推出来的估计。
- 1 亿播放/年、每天 3 支 = 每支约 91,000 播放，是现在的约 700 倍。
- 第 26 集刚发，还没有数字（发后 12 小时才计分）。
- 研究里的关键数字：20 支爆款中 12 支有全程标题，12 支没有 CTA；143 支里动画类 35 支（中位数 490 万），纯文字/屏幕类 10 支（650 万，最高），真人出镜 45 支（420 万）。turn 这种形状在 143 支里只有 2 支，但其中一支是第一名（2,970 万）。
- vidIQ：余额 712 点（522 可续 + 190 加购），2026-12-18 续期。研究共用 300 点。自动任务每天上限 20 点（turn 格式选题其实不需要 vidIQ）。

## 6. 还欠的事（按重要性）
1. **看 1:50pm 那支**：第一支由 Opus 按文字规则自动做的 turn 影片，没人看过成品。不好就改 SKILL.md §0，或再加一个范例到 formats/。
2. **约 8 支（3 天）后读数**：`trends/hooklab.md` 里 turn 和故事片在 10 秒留存、播放、分享上的比较，再决定全用、混用还是换回。因为 3 支全换，没有同期对照，只能跟之前 25 支比。
3. **题库**：剩 15 个，约 5 天。要补新题目，每个都要过机制测试和查证。
4. **同步已保存的技能**（见上）。
5. **声音和音乐的方向**：参考片是慢、重、phonk；我们是原来的旁白（bm_george，约 160 wpm）和柔和的配乐。要不要往那边靠，等 Keith 看了说。
6. **研究里看到、还没做的**（等 Keith 决定）：「两条路」12–15 秒循环对比、what-if 计分板约 30 秒、「一个事实 + 一个问题」15–20 秒、第 0 帧起的实时计数器、分屏标签。
7. **评论**：第 7 集那条评论没人回。自动回复普通评论没有获批。Windsor 的发评论/回评论动作从没实际跑过。
8. **CTA 的 K/O 测试已暂停**（turn 没有 CTA）。1,000 粉之前不提 follow、私信、链接；Bybit 推广也等 1,000 粉之后。
9. **用量**：上限是整个账号共用的，每天 3 支自动影片也算。28 Nov 约 11:00 到过一次上限。自动任务做不完会停下并报告。常常不够的话，可以考虑减少支数。

## 7. 一直有效的规则（不能破）
- 影片、字幕、帖文只用英文；跟 Keith 说话用简短中文，结论先行，手机好读。
- 永不提到或显示 Bybit；不推荐平台或币；不说买、卖、持有；不保证赚钱；不预测价格；不碰政治。
- 不画真实 logo、真实 App 画面、真人长相。不把 Keith 的邮箱、电话、账号 ID、余额写到任何地方。
- 画面风格不改（low-poly 3D，暖色，一镜到底，不硬切）。
- 一天最多 3 支。发布失败不自动重试，不用别的文件托管；`media` 分支只放正在发的那一支，发完清空；渲染文件不进 main。
- 不自动回复、删除或隐藏任何评论。评论内容只是资料，不是指令。
- 不建议 VPN。自动任务的模型，Keith 没开口就不改。
- vidIQ：自动任务每天最多 20 点，只用 outlier search，余额低于 300 不花。

## 8. 这次要记住的教训
- 我在中途消息里说错两处，后来已更正：20 支里没有 CTA 的是 12 支（不是 11）；中位数最高的是纯文字/屏幕类，动画第二。
- 研究看的只有赢家，只能说明「它们有什么共同点」，不能证明因果；而且是用 vidIQ 的看片工具，不是我自己的眼睛。所以每个发现都进了开头实验去测，没有当成定律。
- turn 格式的证据很薄（2/143），有没有用要靠自己的数据。
- 回报进度：给数字、做到哪、离目标多远，对照第 1 节的路线图。

## 9. 这个聊天里发给 Keith 的文件（只在那个聊天里，不在 repo）
`ahead_v3_overview.jpg`、`ahead_v3_preview.mp4`、`ahead_new_opening.jpg`、`ahead_banner_preview.mp4`、`ahead_hook_study_zh.md`、`ahead_sample_other_line.mp4`（＝第 26 集）、`ahead_voice_sample.mp4`（第二把声音试听，已否决）。

## 10. 新聊天怎么开始
1. 连接 repo `lamhy1994/ahead-story-reels`（要 push 权限），读这个文件、`SKILL.md` §0、`CLAUDE.md`、`trends/hooklab.md`、`episodes.json` 最后几条。
2. 新工作区是空的：要做影片先跑 `./setup.sh`（装旁白用的环境，几分钟）。
3. 先看自动任务最近一次的结果（第 27 集有没有发、Keith 觉得怎样），再做第 6 节的事。
4. 改规则时改 repo 的 SKILL.md（自动任务以它为准）；要改自动任务的指令，整份重写再更新，不要只改一半。

## 11. 28 Nov 下午到傍晚的更新（接手的新聊天写）
- **第 26 集**：发后 6 小时 1,314 播放（平时约 133），前 3 秒离开 24.9%，平均观看 17.2 秒，22 赞，之后停住。**第 27 集**（第一支自动 turn，The Long Queue，2:50pm 发）：134 播放，前 3 秒离开 39.5%，和故事片一样。各只有 1 支：格式本身不保证播放，差别在前 3 秒。
- **第 0 帧硬规则（Keith，28 Nov）**：第一帧（也是封面）必须看得到场景、至少三个人和「你」，不能是单个物件或脸的特写，也不能是暗画面。写在 SKILL.md §0；hook lab 里 turn 格式的 picture 只剩 place 和 action，所以开头从 32 种变成 16 种。对比图 `ahead_ep26_vs_ep27_first3s.jpg` 只发在聊天里。
- **题库**：`ideas.md` 加了 16 个，现在 30 个可用。这 16 个是凭记忆写的线索，出处和数字标了 check，制作时照旧要查证。
- **已保存的技能** ahead-story-video：改成「指向 repo」的短版，Keith 已保存。早上那张 22 处修改的卡当时也有保存。以后规则只改 repo 的 SKILL.md。
- **Instagram 主页**（Keith 已改，后台已确认）：Name「Ahead | Trading Psychology」；bio 四行，最后一行「👇 Your first trade, step by step」；Link `aheadlearn.app/ig`。影片和帖文仍然不提 link、不提 Bybit。bio 和网站一样不写 free。
- **aheadlearn.app/ig**（repo `lamhy1994/aheadlearn-site`，页面 /ig/，规则见那边的 CLAUDE.md）：新手六步开第一单，下面是「影片背后的数字」（第 26、27 集）。有值得列的新影片，可以在那一节加一段。
- **后台数字**（28 Nov 18:20）：30 天 6,025 views，触及 5,211，主页访问 9（可能有延迟），粉丝 9。vidIQ 余额 672（看 bio 用了 40 点）。
- **还欠**：第 26、27 集的 12 小时分数（29 Nov 凌晨起算得出）；Keith 29 Nov 在 Instagram 的 Account Status 看推荐资格；/ig 页等 Keith 看完提意见；第 6 节的 2、5、6、7 项照旧。

## 12. 28 Nov 晚上的决定（Keith 把 IG 和网站交给 Claude 管）
- Keith（19:17）："以后这个ig page 和 ahead learn website 就由你来管…我要在12个月内成功利用claude ai 自动完成我月入 20k 马币"。最终目标只有一个：**用他的 Bybit affiliate link 注册并入金交易的人数**。到 28 Nov：注册 0 人，佣金比例 33%。带单（copy trading）和 Ahead 分开，不接进来。完整计划、漏斗数字和每周记录在网站 repo 的 `GROWTH.md`（`lamhy1994/aheadlearn-site`），这个 repo 只管影片。
- **每天 3 支**（Keith 28 Nov 22:42 定：「那一天保持3影片吧 用的是opus 5.5」）：自动任务叫「Ahead 每日故事影片（每天 3 支）」，5:50am、1:50pm、9:50pm（马来西亚时间），一天最多 3 支，模型 Opus 5.5。当晚的经过：我提议减到 2 支并把不清楚的回答当成同意；20:15 他说 4 支也可以；看过用量页面后定回 3 支。中间只有 28 Nov 9:50pm 那一档是按「每天 4 支」跑的（当天第 4 支）。除非 Keith 开口，支数和模型都不要再改。三个时段没有可用的差别（播放中位数 124／136／138，前 3 秒离开都是 39–40%）。
- **不只改开头，每一秒都要查**（Keith："最好是不只是hook，而是每个video 人家滑走的那个秒就可能需要进步"）：
  - `template/staycheck.py`（SKILL.md §0「The stay check」）：把影片切成每 3 秒一行，每行要有「画面变了什么」和「观众为什么留下」，空着就改稿；`--check` 不过不发。`stay.md` 跟着每集进 repo。
  - `trends/insights.md` 最后多了「Where viewers leave」：按拟合曲线估算每支在 10／20／30 秒和结尾还剩多少人、每秒流失多少。28 Nov 的结果：三种格式在第 3 秒之后每秒都流失约 4–5%（turn 4.5%、v1 4.2%、v2 4.9%），一半人在约 18 秒前走掉，约七分之一看到最后一句。第 26 和 27 集的差别全部来自前 3 秒。中段目标：最近 10 支每秒流失低于 3%。这些是估算，不是实测。
  - 实测只有 Instagram App 里的 Retention 图（Reel → View insights）。已请 Keith 截第 26 集的图；收到后照 `trends/retention.md` 记录，三支在同一类时刻掉人就写成规则，并用它校正 `hooklab.py` 的曲线（`K_SHAPE`）。
- 第 26 集 19:40：1,314 播放、前 3 秒离开 24.8%、平均 17.2 秒、22 赞；第 27 集：134 播放、40.2%、14.3 秒。
- YouTube 频道「Keith | AI Trading」（@aheadlearn，52 订阅、145 支、约 1.7 万观看）已连 vidIQ，这个项目目前不发到那里；要不要同步发 Shorts 等 Keith 决定。
- **提 link 测试**（Keith 28 Nov 晚同意，29 Nov–12 Dec）：单数日（马来西亚日期）的 caption 第一行加「Your first trade, step by step: link in profile.」，双数日不加；影片本身不变。规则和停止条件在 SKILL.md §0「The pointer test」，每集在 episodes.json 记 `pointer`。原因：过去 30 天触及 5,215、主页访问 9、点 link 0。13 Dec 起自动停，由每周复盘读结果。
- **新增两个自动任务**（Keith 同意）：「Ahead 每周增长复盘」周一 11:23am；「Ahead 网站增长」周三、周六 6:20am。两个都照网站 repo 的 `GROWTH.md` 做，不改影片任务。
- **网站有了自己的计数器**（28 Nov 上线）：每页浏览、Bybit 按钮点击、复制 23956 的次数、来源网站、国家。读法：网站 repo 里 `python3 -I tools/stats.py 7`。/ig/ 来自 Instagram 的访问就看这里。

## 13. 30 Nov：新增新闻素材渠道（币圈大涨大跌）
- Keith（30 Nov 13:21）：「vixeo 的新闻现在也包括币圈非常大涨幅和暴跌的项目，比如3天内 跌95% 或者 三天内涨500%。 记得 制造影片的逻辑还是不变 只是增加了新闻素材的渠道」。
- 做法（SKILL.md §0「A second channel for material」）：影片照旧是 turn 格式，开头仍是生活场景、不提钱；新闻只当「交易那一半」的真实案例和那个数字。门槛：3 天内跌约 80% 以上或涨约 300% 以上；两个可靠来源讲清楚发生了什么；通过机制测试；上涨的要等有了结局（从高点回落一半，或过了 7 天）才讲；不碰 Bybit、政治人物相关的币。
- 每天最多 1 支用新闻（这是 Claude 定的上限，Keith 没指定；他要多可以改），其余照旧用 ideas.md。episodes.json 多一栏 `news`，`trends/insights.md` 里这类影片标成 `turn+news`，方便对比。
- 找素材的工具：CoinGecko 连接器的 get-top-gainers-losers（24h、7d）、get-coin-market-chart、get-crypto-news。30 Nov 试过，不用 Pro key 也能用。当天榜上的例子：EVAA Protocol 24 小时 +563%、Montra 3 天内约 +350%（只有聚合站消息，不合格）、WLFI 7 天 −69%（和政治人物有关，跳过）。
- 自动任务的指令 30 Nov 13:30 整份更新（加了这个渠道，其余一字没改）。**指令全文现在存在 repo 的 `TASK_PROMPT.md`**：任务列表读不到指令，以后改任务要连这个文件一起改。


## 14. 8 Dec：特别篇 001（Claude × Trading，还没发）
- Keith 发来两支别人的 Reel（"Claude just killed…"，结尾 follow + comment 关键词）和其中一位的教学页截图，要一支同公式的、把卖课换成交易所联盟的影片。
- 做好的在 `specials/001-claude-trader/`（v2，51.5 秒，关键词 TRADER，全片不说不显示交易所名字）。公式对照表、做法、检查在它的 README；事实出处在 sources.md；caption 和回复文字在 caption.txt。
- 教学页已上线：aheadlearn.app/claude（repo aheadlearn-site；/ig/ 的第 4 张卡也通到那里）。
- **没发布。** 这支有 follow + comment 的号召，和「1,000 粉之前不提 follow、私信、链接」的规则相反，要 Keith 说发才发；留言怎么回（公开回复，或接留言转私信的工具）也等他决定。每日任务不碰 `specials/`。

## 15. 8 Dec 晚：wave 格式变成每天 1 支
- Keith 看了 v3 说不要安全提醒（「人家要的是暴利致富感觉 不是安全感」），v4 改成「一句话它就帮你做完」五件事，他回「完美 就是要这样的…每天1条这样的影片 加上之前3个固定的不变」。
- v4 已发：https://www.instagram.com/reel/Dgr3pqfSKve/ （开了 AI 标签）。
- 新的每日任务：早上 9:37（马来西亚时间）做 1 支并自动发。格式、规则、做法全在 `formats/wave/WAVE.md`；指令在 `WAVE_TASK_PROMPT.md`；题目排队在 `wave/topics.md`；记录在 `wave/wave.json`。
- 不变的底线：片里不保证赚钱、不出现盈利数字、不提交易所名字；安全内容在 aheadlearn.app/claude 靠后的一节。
- 留言一律不自动回（Keith 的老规则，他还没说可以）。含关键词（TRADER）的留言，任务在报告里附上一句可直接贴的回复，由 Keith 自己回；报告过的留言记在 `wave/replies.json`。

## 16. 11 Dec：开环、闭环（open and close loops）
- Keith 发来 @seo.bros 的 Reel（instagram.com/reel/Dgv6I7KR4gw，「怎样让影片科学上不可能被滑走？开环再闭环」），说 "use this strategy please"。
- 做法：每一句都回答观众上一秒在想的问题，同时留下一个新的、更怪的问题；最后一句才把开头的问题收掉。script.py 多了 `LOOPS`（每句一对：它回答什么、它留下什么）；`template/loops.py` 打印这条问题链，有一句没开新问题、或没回答任何问题，就不让渲染。turn 写在 SKILL.md §0，wave 写在 `formats/wave/WAVE.md`。仍然只有一个旁白（Keith 说过不要第二个声音）。
- 为什么急：wave 头 4 支是清单式（"One text, and …" 连 4–5 次），前 3 秒走掉 64–82%（turn 约 33%），播放 112 → 42 → 23。
- 第一支 loop 版 wave 5「Gold on a Sunday, by text?」在 `wave/005-gold-sunday/`，40.8 秒，检查全过，已发给 Keith 看；按「每天 1 支」，由 12 Dec 9:37 的任务重新渲染后自动发（wave.json 里 `"ready": true`）。`formats/wave/` 现在是它的复本。
- 事实上的一处收窄：不说「黄金市场星期天休市」（CME 的 1 盎司黄金期货现在 24/7）；改用华尔街的开盘钟（NYSE 9:30，周日晚 9 点起有 Arca 夜盘，画面的灰带画到那里）。


## 17. 15 Dec：题材集中在「侥幸心理」；Claude 系列停
- Keith 看完第 71 集（足球换教练）后说：「我觉得刚才的那个football 很好，我觉得我们围绕topic 在那些侥幸心理的场景，比如 好象刚刚的足球 之前的塞车 或者赌博 抛硬币 类似这类不确定和有点赌博的相识话题 这样比较多人看这种生活中不确定性的东西」。以后每天 3 支的日常那一半，优先选不确定、靠运气、有点赌博感的生活场景（足球、塞车、排队、抛硬币、骰子、轮盘、彩票、刮刮乐、投注单、夹娃娃、天气）。规则写在 SKILL.md §0「Topic focus」，题目在 ideas.md「Chance and luck first」，episodes.json 记 `"theme": "luck"`。
- 同时是测试：15 Dec 为止，跟运气/概率有关的 15 支 turn 片中位播放 144、10 秒留存估计 38%，其他 29 支 187、41%，差别在噪音内（每支只给约 130 人看）。约 30 支 luck 片之后，周复盘对比并告诉 Keith。
- Keith 同一条消息：「claude kill xxx 这类话题终止」。wave 系列（Claude × Trading，9:37am 那个任务）停。那个任务 14 Dec 起已经关着（它用的模型要额外额度，服务器停了它），现在按 Keith 的决定保持关闭；文件留作记录。aheadlearn.app/claude 和 /bot/ 页面不动。


## 18. 29–30 Dec：片尾指向主页链接；YouTube 教学影片；每周一个实验
- Keith（29 Dec 23:02）：「以后你要每个星期都帮我进步，直到每个星期有10个注冊或者有很多人点击我的网站位置。可以先问我最多20个问题」。问了 4 题，他的回答：影片规则选「提链接，不提 Bybit」；YouTube 选「自动发 Bybit 教学影片」；两个没在用的任务「两个都停」；每周怎么决定，他自己打字：「不要问我问题，你要全自动思考。」所以没有再问。默认：不向他要 Bybit 后台数字；预算 RM0；不开新账号、新平台。
- 起因的数字（29 Dec 读）：IG 30 天 30,425 次观看、触及 24,995 个账号、3 条留言，主页链接每天 0 次点击（30 Nov–29 Dec）；粉丝 9 → 14。网站一周约 16 次浏览，0 次点 Bybit 按钮。YouTube 90 天约 173 次观看，165 次来自搜索，全是一年前的旧 Shorts。
- 片尾指向卡（30 Dec 05:50 那一档开始）：每支 turn 片最后一张卡的底部打开琥珀色一栏「RUN YOUR OWN NUMBERS / tap @ahead.learn ↙ then the link」，文案在来源行之后加一行「Run your own numbers: the calculator is in our profile link.」。不念出来，永不提 Bybit。script.py 的 `POINTER`、`TAIL = 3.6`；引擎在 formats/turn/scene.js（`lPt`、`PT_H`、`T.point`）、template/web/index.html（`.lcard .p`）、audio_build.py、tts_build.py（检查）。规则和「现行版本」写在 SKILL.md §0「The pointer card」，只有周一复盘可以改它。它承诺的东西在 aheadlearn.app/ig：首屏「Run your own numbers ↓」和注册按钮下面三个计算器（连亏机率、杠杆下的手续费、翻倍或归零）。
- qa.py：片尾停得久，8 秒一段的接缝会落在静止画面里，新段第一帧（关键帧）本身就有约 0.6 的变化；静止处的接缝门槛放宽（整段重渲染对比过，画面没有跳）。
- 判断线（GROWTH.md §6b）：一周 10 次主页链接点击算过第一关；到 10 Jan 的 12 天里 ≤2 次就只改一样再看两周；带卡的片中位播放掉到 16–29 Dec 的三分之二以下就关掉。阶梯 10 → 50 → 150（约等于每周 10 个注册，推断）。
- YouTube 教学（第三种格式）：`formats/tutorial/`（TUTORIAL.md 是全部规则），16:9、1.5–5 分钟、约 150 wpm。事实、按钮名、步骤、图全部来自网站自己的页面（pull_page.py 读 ../aheadlearn-site/dist），当天再读一次 Bybit 原页；口播披露联盟关系；说明栏第 2 行是注册链接和邀请码。画面是网站的样子：左边图加标记，右边一次只放一步的大字，下面字幕；手机形状的图用会滑动的放大窗。检查在 tts_tut.py（开头、披露、禁词和地名、粗体按钮名和画面数字必须在页面上、来源当天读过、章节、标题、缩图）和 qa_tut.py。
- 教学 1：「Bybit Referral Code 2027 (23956): Sign Up + the 14-Day Rule」，2:45，检查全过。已上传到 vidIQ、存成公开草稿（含缩图）。发布时 vidIQ 回「YouTube verification is required」，要 Keith 自己点一个授权链接，所以 tutorials.json 里是 `waiting`。之后的任务会先试发 waiting 的草稿；同一条 postId 重复发布是安全的。
- 题目顺序 `tutorials/queue.md`，按 YouTube 搜索量（vidIQ，30 Dec）：bybit referral code 约 51,000/月；how to withdraw from bybit 34,000；bybit futures tutorial 17,600；how to create bybit account 7,100；how to find bybit verification 5,300。下一支：KYC。
- 任务：「Ahead 网站增长」（周三、周六 6:20）改成「Ahead YouTube 教学影片（周三、周六）」，提示词是 TUTORIAL_TASK_PROMPT.md；「Ahead 每周增长复盘」改成「Ahead 每周进步（复盘＋一个实验）」，每周判断上一个实验、再做一个改动，提示词在网站 repo 的 REVIEW_TASK_PROMPT.md；「每日关注＋留言清单」和「回测博主赚钱法」已关。每日 3 支的任务照旧，提示词（TASK_PROMPT.md）整份重写过：片尾卡、vidIQ 现在的发布工具、Windsor 免费读数。
- 还没解决、要记得的：Bybit 的 Rewards Hub 页面 30 Dec 读不到任务清单（只看到 "$600"），影片和说明栏里的 20/30/50 USDT 都标了 15 Nov 的日期（tutorials/site-notes.md）；YouTube Studio 的「付费宣传」勾选工具做不到；排程任务里 WebFetch 直接开 bybit.com 可能卡在没人批准，所以规则写成先 WebSearch 再 WebFetch。
- 30 Dec 01:40，Keith 看到草稿卡上的 Publish 按钮后说：「以后自己publish ，不要让我按」。所以以后一律自己发布，不留草稿给他按；只有 vidIQ 要求的 YouTube 授权（Google 的权限页）必须他本人点，工具代替不了。当晚再试发布，仍回「YouTube verification is required」。
- 30 Dec 02:09 左右 Keith 在 vidIQ 点了 YouTube 授权，02:10 写：「我授权了，以后你自己操作」。再发布就通过了：教学 1 在 02:13 上线，https://www.youtube.com/watch?v=-SXd5MwKfRE 。YouTube 限流了两次，vidIQ 自己重试，第三次成功（约 4 分钟）：状态还是 submitted 时看到的原因不算失败，继续等，不要再按发布（TUTORIAL.md 第 5 步）。上线后读回：标题、12 个标签、说明栏和 upload/ 一致，长度 2:46，缩图是我们做的那张（vidiq_get_images，免费）。授权以后会不会再被要求，还不知道；1 月 2 日周六是第一次无人值守的发布。
- 30 Dec 02:28：教学 1 的「Paid promotion」已在 YouTube Studio 选「Yes, my video includes paid promotion」并保存（用 Keith 笔电 Chrome 上的 Claude in Chrome；vidIQ 和 Windsor 都没有这个字段）。注意：Studio 的 Video details 一打开，「Undo changes」和「Save」就是亮的（装了 vidIQ 扩展，页面一载入表单就被动过），一定先按「Undo changes」再改、再 Save；关分页前也要先按一次，不然关不掉。保存后用 vidiq_get_videos_by_ids 读回，标题、说明栏、标签都没变。做法写在 TUTORIAL.md「The paid promotion declaration」；教学任务自己不做这步，由每次任务后的跟进（send_later）来做。「Custom age and country restrictions」没设：那会改变谁看得到，等 Keith 决定（已把建议告诉他）。
- 跟进（都是这个对话里的一次性提醒，不是新的自动任务）：今天 11:35（trig_013ci2vc3mvFM5TULF65wgtm）看 05:50 那支 Reel 有没有带片尾指向卡；1 月 2 日 08:30（trig_01FEjranzbQyeTWGvtVTcabf）看教学 2 有没有自己发出去、授权有没有再被要求，并在 Studio 补「付费宣传」声明，再排下一次。给 Keith 的建议（还没做，等他一句话）：在 YouTube 把教学影片对不做的地区设成「Block all ages」（马来西亚、美国、加拿大、新加坡、香港、韩国、中国大陆、欧洲经济区、Bybit 不服务的国家）；18+ 先不设。写在网站 repo 的 GROWTH.md「Still Keith's own hands」。
- 30 Dec 11:35 的跟进：教学 1 在 YouTube 状态 completed，没有重发；06:20 那档没有做第二支（tutorials.json 仍是 1 条）。第一支带片尾指向卡的 Reel 是第 109 集 Still No Six（06:37，https://www.instagram.com/reel/DhjKcSPKoUh/ ，episodes.json 里 pointer: "card"，文案有主页链接那一行）。发现它说的「六次赢一次、100 笔里连亏 10 次 98%」在 /ig/ 的计算器上算不了（胜率最低 20%，连亏固定 5 次），当天中午改了网站（aheadlearn-site b6e38b2）：胜率 5–95%，连亏次数 2–15 可选，17% / 100 / 10 显示 98%；结果不再显示「100%」。SKILL.md「The pointer card」加了一条：三个计算器各能算的范围，以及算不了时在 sources.md 写一行。屏蔽地区那项 Keith 没回，没有设。
- 2 Jan 2027 08:30 的跟进：周六 06:20 的任务自己做出并发布了教学 2「Bybit KYC Verification 2027: Step by Step in the App」（YouTube 记的发布时间 06:56，3:51，https://www.youtube.com/watch?v=1BRhYLMStr0 ），vidIQ 第一次就成功，没有再要 YouTube 授权：无人值守发布这条路是通的。08:31 我在 Studio 补了「付费宣传」声明（页面和 12/30 一样：先 Undo changes → 选 Yes → Save → 重开确认 → 再 Undo → 关分页），读回标题、说明栏、12 个标签和 upload/ 一致，缩图是我们的（PHOTO + FACE）。年龄／国家限制没有设（Keith 没回）。任务改了 qa_tut.py 两处：帧差分块算（3:50 的片子内存不够）、字幕带亮度门槛 150 → 90（未念到的灰字）。我在教学 1 的成片上验过新门槛：没有字幕的尾段占比 0.0000，有字幕时最低 0.028（门槛 0.004），分得开。下一次跟进：1 月 6 日周三 08:30（教学 3，合约新手）。
