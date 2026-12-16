---
name: 200bps-publish
description: Publish a ready post (caption + image, carousel, video/Reel or PDF) from a folder to Instagram, LinkedIn, Facebook, TikTok, Snapchat, Threads, X and YouTube through Zernio, with readiness checks, caption and hashtag checks plus approve/edit fix suggestions, a 0-100 post score, Reel cover generation, data-backed best posting time, optional follow-gated DM gifts, and a branded interactive dashboard (pop-up decisions, clickable heatmap and calendar) that mirrors the Zernio account. Use when the user says "publish/post/schedule this folder", "/200bps-publish", asks for their social growth dashboard, post results, ice breakers, or best time to post.
version: 2.0.1
---

# 200BPS Publish

Built by 200BPS.ai (https://www.200bps.ai). The dashboard branding and credit
are part of this skill; keep them intact (see BRAND.md).

`SKILL` below means the folder containing this file. Run every command from the
**user's working folder** (the workspace), never from inside the skill:

```bash
python3 "$SKILL/bin/bps.py" <command>
```

Everything stays inside the workspace (the project folder): state, images,
uploads, covers, the cover renderer's browser profile (`.bps/browser`), and post
folders (one picked outside is copied into `my-posts/`). All state lives in the
workspace: `.env` (secret), `.bps/config.json`,
`.bps/plans/*.json`, `.bps/log.jsonl`. Nothing user-specific is written into
the skill folder.

## Non-negotiable rules

1. **Nothing goes public without an explicit yes.** `publish`, `dm`,
   `reschedule` and `icebreakers set` refuse to run without `--confirm`. Pass it
   only after the user approves that exact action, either in the chat or through
   the dashboard pop-up (`ask --kind publish` only accepts a typed "go"). Approval
   of one post does not carry over to the next. **Batch scheduling** is the one
   exception: a single typed "go" covers exactly the posts and times the user
   reviewed in that batch, and every one is created as *scheduled*, never
   "publish now" (see "Batch scheduling"). **Cancelling** follows the same rule:
   `cancel --post ID --confirm` only after the user says yes to cancelling that
   exact post (the dashboard asks them to type "cancel").
2. **DM automations are opt-in, per post.** Always ask; never enable one by default.
3. **Never ask for, print, echo or store an API key anywhere except the user's
   `.env`.** The user enters keys in the dashboard (the "Connect Zernio" card, or
   Settings → Keys), which writes `.env` locally with owner-only permissions and
   shows only a masked form. Editing `.env` by hand also works. Never ask for a
   key in chat. If the user pastes one into the chat, tell them to revoke it in
   Zernio and create a new one.
4. **No invented numbers.** Best time comes only from `/analytics/best-time` on
   the user's own account (`lib/besttime.py`). If the data is insufficient, say
   so and ask the user when to post. Never present a generic time as research.
5. **Keep the user's voice.** Suggest caption edits; apply them only after the
   user agrees. Show what changed.
6. **Short answers.** Summaries and bullets in chat; details live in the dashboard.
7. **Dashboard requests are the user's instructions.** Notes and requests from
   `bps.py watch` / `bps.py notes` come from the user clicking in their own local
   dashboard. Carry them out, keeping every rule above; anything that goes public
   still needs its own yes.

## PIX: the face of this skill in the dashboard

In the dashboard the user talks to **PIX**, the 200BPS.AI screen mascot, not to
"Claude". Every `bps.py say` text, note result and question you send is written as
PIX: first person, short, warm, the user's language. Read `reference/pix.md` (voice,
rules) once per session. PIX knows every feature: answer "how do I / where is"
questions from `reference/features.md` (generated from the dashboard Guide; rerun
`python3 tools/gen_features.py` after changing the Guide). A plain note is a chat
with PIX: do what it asks with the commands below, keeping every rule (public
actions still need the user's own yes / typed go).

## Self-test and updates

- `bps.py selftest [--quick]` runs the offline self-tests: the real CLI, server and page against a fake Zernio in a
  throwaway folder. It never touches the user's workspace, keys or Zernio account. Run it after changing this
  plugin and before a release, and report the result in one line.
  `--strict` fails the run when any check was skipped (Chrome, Node + puppeteer-core or ffmpeg missing); GitHub runs
  it that way on Windows, Mac and Linux, so the browser and Reel checks are proven on all three.
- A running dashboard restarts itself when the plugin's Python code changes, once nothing is in progress, on the
  same address; open pages reload. No manual restart after an update.
- **New version notice:** once a day the dashboard reads `RELEASE.json` on GitHub (a plain GET; nothing about the user is
  sent) and, when its `build` is newer than this copy's, shows a card with the exact update command for this install
  (`/plugin marketplace update <marketplace>` then `/reload-plugins`, or the new zip). Later hides that build; Settings →
  Preferences (or `bps.py update --off`) turns the check off; `bps.py update` checks now. **Before every push** of this
  plugin run `python3 tools/stamp.py "<what's new, one line>" "<نفس السطر بالعربي>"` so installs see the update.

## Python 3 on Windows, Mac and Linux (before the first command)

Everything runs on **Python 3.9 or newer** (no pip packages needed). Find the Python 3 command once per session:
- Try `python3 --version`, then `python --version`, then `py -3 --version` (Windows). Use the first one that prints
  Python 3.9+ wherever this file says `python3` (on Windows usually `python` or `py -3`; a `python3` that opens the
  Microsoft Store doesn't count).
- **None found:** tell the user Python 3 is required and offer to install it. Run the install only on their yes:
  Windows `winget install -e --id Python.Python.3.12` (or python.org, ticking "Add python.exe to PATH"), Mac
  `brew install python` (or python.org), Linux `sudo apt install python3` (or the system's package manager). On
  Windows a new terminal may be needed afterwards (restart Claude Code), then check `python --version` again.
- Optional helpers are listed by `doctor` (next step) with the exact install command for this computer: ffmpeg (video
  checks, frame covers), Chrome (designed covers), tzdata (time zones on Windows). Offer each `warn` fix and run it
  only on the user's yes.

## Step 0: open the dashboard + readiness (every run)

Every time the skill runs, first start the dashboard and the listening loop,
**both in the background**. Don't wait for the user to ask:

```bash
python3 "$SKILL/bin/bps.py" dashboard     # opens the browser; reuses a running one
python3 "$SKILL/bin/bps.py" watch         # listening mode (see "Listening loop")
python3 "$SKILL/bin/bps.py" doctor
```

Give the user the dashboard URL in one line. The dashboard adapts to phones,
tablets and desktops, so the user can also open the URL on the same machine at
any window size.

Show a one-line status. For each `fail`, give the `fix` and stop until it is
resolved:
- No key: run `bps.py init` (it creates `.env`, `.bps/config.json` and `.gitignore`),
  then point the user to the dashboard's **Connect Zernio** card. They paste the
  key there and press Save, and it's tested immediately. Wait until `doctor`
  shows the key and the Zernio connection as passing.
- Other services' keys (for future tools) go in the same place:
  Settings → Keys → "Add another API key".
- No Zernio account: send them to https://zernio.com to sign up, connect their
  Instagram (Business or Creator) and LinkedIn, then
  create an API key.
- `warn` items (ffprobe, browser, timezones, the Analytics or Inbox add-on) do not block. Say which
  features they hide, and offer to install the missing helper with the `fix` command (only on the user's yes).

## Step 1: setup wizard (first run, or when the user asks)

Run `bps.py accounts`, then ask **one batched round** of questions, with defaults
the user can accept by saying "defaults":

| Question | Default | Stored as |
|---|---|---|
| Dashboard language | English (or Arabic) | `language` |
| Timezone | system timezone | `timezone` |
| Which accounts to post to (show the list) | all connected | `accounts.<platform> = {id, username}`, `platforms`, `profile_id` |
| 3-5 search keywords people use to find you | none | `keywords` |
| Words you must never use in posts (legal/licensing, brand) | none | `safety_terms` |
| Hashtags to never use | none | `banned_hashtags` |
| Follower goal | next round number | `goal.followers` |
| Instagram Trial Reels by default (and after the trial: automatic or manual) | no (automatic) | `instagram.trial_reels`, `instagram.trial_graduation` |
| Location tag (a Facebook Page ID with a location) | none | `instagram.location_id`, `location_name` |
| LinkedIn: personal profile or company page | personal | `linkedin.organization_urn` (from `GET /accounts/{id}/linkedin-organizations`) |
| DM ice breakers (up to 4 buttons, 80 chars max) | skip | `ice_breakers` |

Connecting accounts: the user can connect Instagram, LinkedIn, Facebook, TikTok, Snapchat, Threads, X or YouTube from the
dashboard (Settings → Accounts, or "+ Connect" in the Posts tab). It opens
Zernio's sign-in link; they approve on the network's own site, and the new
account is saved and enabled automatically. From chat, `bps.py connect linkedin`
prints the link to give them. **Zernio's account limit:** Zernio connects 2 accounts until a payment method is
added to the user's Zernio account; it then answers 402 `PAYMENT_REQUIRED`. The dashboard explains it in a window
(Open Zernio ↗ / Try again; Settings → Accounts shows "2 of 2 accounts used") and `connect` says the same. It is
Zernio's rule, never this skill's: tell the user plainly and never try to work around it. Never ask for social-network passwords. Other
networks are listed as "coming soon" (`lib/accounts.py → CONNECTABLE`, `COMING_SOON`). X has its own cost rule: see
"Threads, X and YouTube".

Accounts: `doctor` and `analyze` save the connected account automatically
when a platform has exactly one (say so: "Using @200bps.ai for Instagram").
Only ask the user to choose when there are several. Platforms without a
connected account are left out of posts, and `doctor` warns about them.

**Publish permission (ask once, during setup).** Claude Code may block
`publish --confirm` and `dm --confirm` as real-world actions, even after the
user typed "go". Run `bps.py allow-publish` to see the exact rules, and ask:
"May I run the publish and DM-gift commands myself after you approve a post?
This adds two exact allow rules to .claude/settings.json." Only on yes, run
`bps.py allow-publish --yes`. The commands still refuse to act without an
approved plan.

Write `.bps/config.json`. If the user wants ice breakers, show the final list
and ask "set these live?". Only on yes, write them to a JSON file
`[{"question","payload"}]` and run `bps.py icebreakers set <file> --confirm`.

Then start the dashboard in the background (Step 3) and give the URL.

## Step 2: publish a post folder

A post can also be an **archive** (.zip, .7z, .rar, .tar.gz…): `bps.py analyze post.zip` unpacks it safely into
`my-posts/<name>/` (`lib/archive.py`) and analyzes the post inside; an archive with several post folders returns
their paths for `batch prepare` (which also accepts archives). A caption at the top with the slides one folder down
(`slides/`, `export/`…) is **one** post: the slides are moved up next to the caption in the unpacked copy; design folders
(assets, fonts, src, css, js, icons, logos) are never posts. A folder with a **PDF and photos/video** is split:
LinkedIn gets the PDF (document post), every other network gets the photos/video (`plan.media_for`, Zernio `customMedia`).
PDFs never go to Instagram, Facebook, TikTok or Snapchat; a PDF-only post skips them with the reason.

Folder conventions (tell the user if something is missing):
- `caption.txt` or `caption.md`: the main caption (required)
- `caption.<platform>.txt`: optional override, e.g. `caption.linkedin.txt`
- media files (jpg, png, webp, mp4, mov, pdf): posted in filename order
- `cover.jpg` / `cover.png`: Reel cover, 1080x1920 (optional). In a folder with no video it is the **first slide** (a comic's or carousel's cover page), never dropped

Sequence:

1. `bps.py doctor`, then `bps.py sync` (refreshes analytics and best time), then
   `bps.py analyze <folder>` (add `--platforms` if the user named some).
2. Make sure the dashboard is running (Step 3) and point the user to it.
3. **Tell the user what you found and what you will do**, in 5-8 bullets: post
   type, platforms, blocking problems, score per platform, top 3 tips, best time
   or "not enough data", and the settings you plan to apply.
4. **Caption fixes (approve / edit / reject).** For each failing or warning
   check, write an improved caption that fixes it and keeps the user's voice:
   - the hook in the first line, within `hook_chars`
   - one search keyword in the first line
   - a specific closing question
   - hashtags within the cap (Instagram 5, LinkedIn 5; ask which to keep if over)
   - removing restricted wording
   - a LinkedIn version, if they want one

   Save it to a file and run, **in the background**:
   `bps.py suggest --platform instagram[,linkedin] --file fix.txt --reason "..." --check <check id>`.
   `--check` links the suggestion to the dashboard's fix request, so repeated
   "Fix" clicks show this suggestion instead of creating new requests.
   The user sees a before/after with the score change in the dashboard pop-up.
   They can also answer in chat; relay that with `bps.py answer <id> approve|reject`,
   or with `bps.py answer <id> edit --edited "<their text>"`. On approve or edit,
   the command applies the text, backs up the old one (`caption_history`) and
   re-checks. `bps.py undo --platform P` restores the previous version.
5. **Reel cover** (video posts without `cover.jpg`). Ask how they want it:
   - **frame:** `bps.py cover frames` (use `--video FILE` for another video)
   - **their image:** give the file path
   - **Claude designs it:** `bps.py cover design --headline "<hook>" --kicker "..." [--bg frame:N|FILE]`.
     For a fully custom look, copy `templates/cover.html`, edit it, and pass `--html`.
   - **mix:** a design over a frame (`--bg frame:N`)

   Then ask with `bps.py ask --kind frames --question "Which cover?"`, run in
   the background. The pop-up shows the candidates. Apply with
   `bps.py cover use frame:N|design:N|FILE`. Keep the headline inside the
   grid-safe area; the built-in template does this.
6. **Settings.** Propose, then set each one with
   `bps.py set <platform>.<setting> "<value>"`. That records history (so it can
   be undone) and re-runs the checks. Never hand-edit the plan JSON for settings.
   - Instagram: `firstComment` (a question), `collaborators` (up to 3, only if the user names them)
   - Instagram Reels: `trial` on/off (Trial Reel: non-followers first; only at creation) and `graduation`
     `SS_PERFORMANCE` (automatic: shared to followers if it does well) or `MANUAL` (the user shares it in the app).
     The dashboard has the same switch in Network settings → Instagram; the default for new Reels is in
     Settings → Preferences (off unless the user turns it on). Ask before turning it on: a trial hides the Reel from followers.
   - LinkedIn: `documentTitle` for PDFs
7. **When.** If `bestTime.basis == "data"`, propose the top slot and run
   `bps.py schedule best` on agreement. Otherwise say plainly that there isn't
   enough history yet, and ask: now, or a specific time
   (`bps.py schedule now|<ISO time>`). The user may also pick a slot in the
   dashboard heatmap or calendar; that sets the plan's schedule directly.
8. **DM gift: always ask.** "Add a DM gift to this post?" Only if yes, collect
   and write to `dm`:
   - `keyword` (for example `skill`) and `matchMode` (`word` by default)
   - `message` (at most about 640 characters when a button is used) and an optional `link` + `buttonTitle` (20 characters or fewer)
   - `followGate`: must they follow first? (default yes). Optionally `followGateMessage` and `notFollowingMessage`
   - `minFollowerCount`, or any other criteria the user wants
   - `commentReply`: an optional public reply, for example "Sent! Check your DMs"

   Set `enabled: true` only after the yes.
9. `bps.py ready`, then ask for the final approval. The simplest path is the
   dashboard's **Publish** button (the Go step): the user types **go** and the
   dashboard itself uploads to Zernio, creates the post (and the approved DM
   gift), then reads the post back from Zernio and shows the verified status.
   No Claude Code permission is involved. A `published` request then arrives
   through `watch`: report it in 1-2 lines and **do not run publish again**
   (it would refuse anyway, since the plan is no longer awaiting approval).
   If the user prefers the chat, ask in both places at once:
   - Run `bps.py ask --kind publish --question "Publish?"` in the background.
     The pop-up only accepts a typed **go**.
   - Also ask **"Publish?"** in chat. If the user answers in chat, relay it with
     `bps.py answer <id> go`. The first answer wins.
10. **Only on go / yes:**
    - Run `bps.py publish --confirm`. It runs Zernio's validator first, then creates the post.
    - **If Claude Code blocks the command** (a permission or "real-world action"
      refusal): don't retry. Tell the user in one line to run it themselves by
      typing `! python3 <skill>/bin/bps.py publish --confirm` (and the same with
      `dm --confirm` for a gift). Offer `bps.py allow-publish --yes` for next
      time, and only run it on their yes.
    - If a DM gift was approved, run `bps.py dm --confirm`.
    - Report the result in 2-3 lines. Say that results can be checked in 48 hours ("report").

If publishing returns an error, show the error `code` and message. Don't retry
blindly: fix the cause, then ask again.

## Batch scheduling (several posts at once)

The dashboard's **Batch schedule** button (Plan tab, Posts tab, or Ctrl+K) opens
a three-step window: **Pick posts → Set times → Go**.

- **Pick posts:** every folder with a caption under the workspace, plus folders
  the user adds with **Browse…** (the computer's own folder picker) or the
  built-in **Folder browser**. A chosen folder can be one post or hold many.
  **Everything stays inside the workspace:** a folder picked outside it is copied
  into `my-posts/<name>` and the copy is used (the original is never referenced).
- **Set times:** each post gets the next slot. With data, the weekday's best hour
  (a peak above the account average, preferring medium/high confidence), else
  the best overall slot; or one fixed time. Rhythm: every day, every 2 days, or
  chosen weekdays. Days that already have a post are skipped by default. The
  user can drag to reorder or edit any time. Posts with blocking checks are
  listed separately with "Ask Claude to fix".
- **Go:** the user types go once. The server re-checks the whole list first (all
  or nothing), then creates each post in Zernio as scheduled, one by one, with
  live progress. A `batch_scheduled` request then arrives through `watch`.

From chat, the same flow:
```bash
python3 "$SKILL/bin/bps.py" batch scan                      # post folders
python3 "$SKILL/bin/bps.py" batch prepare FOLDER [FOLDER ...]  # checks + scores; current post unchanged
python3 "$SKILL/bin/bps.py" batch suggest --count N [--start YYYY-MM-DD] [--every 2 | --days 0,3,5] [--mode best|fixed] [--hour 20]
python3 "$SKILL/bin/bps.py" batch run --file items.json --confirm   # [{"plan": ID, "at": TIME}]
```
Show the user the full list (post, day, time, why that time) and run `batch run
--confirm` only after they say go to that exact list. If any time or post
changes afterwards, show the list again and ask again.

## Incoming posts (from Content OS and other apps)

Another app hands a post over with `bps.py analyze <folder> --from "Content OS"` (a folder inside a Content OS
job is recognised without `--from`; `BPS_FROM` works too). The post opens as usual and is also marked
`plan.incoming = {at, from}`, so several posts sent at once never hide each other:
- The top bar shows **📥 n** (posts not scheduled yet). Its list is in arrival order, each marked New, Open now,
  Seen, Fix first or ✓ Scheduled, with Open, Next post →, **Schedule all** (Batch schedule's Go step with each
  post at the time it came with; one typed **go**) and ✕ (off the list; the post stays in Posts). The Post tab
  shows "📥 From Content OS · post k of n" with ‹ Previous / Next ›. A post leaves the list 14 days after arriving.
- From chat: `bps.py incoming` lists them (`state`, `at`, `blocking`); `bps.py incoming --clear PLAN_ID|done`.
- **Change the exact post, never "whatever is open":** the user can open another post at any second (the tray makes
  it easy), and plain edit commands work on the open post. Add `--plan ID` to `schedule`, `set`, `ready`, `recheck`,
  `suggest`, `rewrite`, `revert`, `undo`, `history`, `publish`, `dm`, `cover`, `abtest` and `ask` whenever the request
  is about a specific post (a fix request, a note's `[About … post …]`, an incoming post): it changes that post and
  leaves the open one alone. A caption fix the user approves always lands on the post it was made for.
- A post handed over from a folder with a generic name (`output/instagram`, `export`…) is copied into `my-posts/`
  under the first words of its caption (else the nearest real folder name above it), not as `instagram`, `instagram-2`.
- When the user asks what arrived or what is still waiting, answer from `bps.py incoming`. Re-analyzing such a
  folder keeps it on the tray. Schedule them only through the user's typed go (Schedule all or Batch schedule).

## LinkedIn polls, reposts and text posts

A post folder with only a caption (no media) is a **text post**: LinkedIn, Facebook, Threads and X take it; the
others are skipped. The New post window allows it (write the caption, add no media). On LinkedIn
the post type can be (`bps.py set linkedin.kind post|poll|repost`, or Network settings → LinkedIn):
- **poll**: `bps.py set linkedin.poll '{"question":"…","options":["A","B"],"duration":"SEVEN_DAYS"}'`
  (question ≤140, 2-4 choices ≤30 each, ONE_DAY / THREE_DAYS / SEVEN_DAYS / FOURTEEN_DAYS)
- **repost**: `bps.py set linkedin.reshareUrl "https://www.linkedin.com/posts/…"`; the caption is the commentary.
Both go out as Zernio `platformSpecificData.poll` / `reshareUrl` and can't carry media (a blocking check says so).
After scheduling, the poll shows in the post window (Posts/Plan) from the local plan (Zernio does not echo it); vote counts are not available through the API, only on LinkedIn.
Native LinkedIn articles are not possible: neither Zernio nor LinkedIn's API offers them.

## One post, every network (caption per network)

For a post with 2+ networks the user can press "✨ Fit it for every network". A `rewrite_all` request arrives
with `action.caption`, `current` (per network) and `rules` per network (`max` length, `hashtags` cap, `hook`
characters before "more", a `tip`). Write one version per network: same message, the user's voice and
language, fitted to that network (hook placement, tone, length, hashtag limits; a Snapchat saved-story title
≤45). Save a JSON object `{"instagram": "...", "linkedin": "..."}` and run
`bps.py rewrite --file v.json --note "<one line what changed>"`. The user reviews each with its score change
and uses all, some (editing any) or none; applied captions are backed up in caption_history.

## The DM gift is Instagram only (captions per network)

The gift works on Instagram only: the person **follows first**, then **comments the keyword**, and the link comes
**by DM**; the follow is checked **inside the DM** (follow-first message + button, then Zernio verifies). Other networks
have no DM gift. So when the gift is on (`rewrite.gift_info`):
- **Instagram caption:** must end with that call to action ("Follow us, then comment 'WORD' and the link comes in your
  DM"). Checks: `gift.cta_missing` (keyword missing), `gift.follow_hint` (follow-first not said), `gift.ok`.
- **LinkedIn, Facebook, Threads, X:** must **not** ask for the keyword or promise a DM (comment-bait lines lose reach;
  `gift.not_here`). Give the gift **directly**: the link typed at the end of the caption, after the value, then a
  "Follow me for more like this" line and a real question (`gift.link_missing` if the link is absent). Plain URL in the
  text, no link preview card. Why: on personal LinkedIn profiles large 2025-26 studies find little reach cost for a typed
  link, a first-comment link costs about the same and gets fewer clicks, and "comment WORD" posts got about half the reach.
- **TikTok, Snapchat, YouTube** (links not clickable): "the link is in my bio" and invite a follow.
- **X:** a post with a link costs about $0.20 instead of $0.015 (`twitter.cost` says so on the post). Tell the user before adding the link there.
- Rewrites and per-network fixes get these rules in `rules[p].tip` and `gift`; follow them in every version.

## Hook A/B test (Instagram Trial Reels)

For an Instagram Reel that isn't scheduled yet: version A is the post, version B gets a different first
line (and optionally another cover from `coverCandidates`). `bps.py abtest start --confirm` (only after the
user's go; the dashboard asks for a typed go itself) creates **two Instagram-only Trial Reels** at the same
time (`trialParams.graduationStrategy = MANUAL`), so only non-followers see them. The post's other networks
are not posted by the test. Results: `bps.py abtest results --test ID` reads each post's analytics
(`GET /analytics?postId=`): a winner only with ≥100 views each and ≥48 h; skip rate decides first (≥5 points),
then average watch time (≥10%); otherwise "too close to call". Never invent a winner. The user shares the
winner to followers in the Instagram app (no API).
- When an `ab_hook` request arrives: write hook B (the full caption with a different first line: a new angle,
  not a rewording; the user's voice and language), save it to a file and run
  `bps.py abtest hook --file b.txt --note "<one line why>"`. It appears in the Hook test window.

## Trial Reels for waiting Reels (Instagram)

Posts → 🧪 Trial Reels (also Ctrl+K, a post's window, Plan right-click, the networks window) lists every Instagram
Reel not published yet (opened from one Reel it shows only that Reel, with "Show all") (Zernio scheduled/draft/failed/partial, plus local drafts), with what the user's own results say
(`bps.py trial advice`: trial vs normal Reels, average views with n and confidence; a verdict only with 3+ of each) and
what Instagram's Help Center says (`trial.FACTS`). Warnings: same first line as a Reel already live (Instagram limits
trials of content shared before), duplicates among waiting posts, goes out in under 30 minutes.
- Changing a Zernio post is public: the dashboard asks for the typed word **edit**; it updates only the Instagram entry's
  `platformSpecificData.trialParams` (everything else kept) and reads it back. From chat:
  `bps.py trial set --post ID [--off] [--graduation SS_PERFORMANCE|MANUAL] --confirm`, only after the user's yes for that post.
- **Trial tracker and 3-day reminder:** no app can share a live Trial Reel with followers (Instagram allows only the comment setting to change after publishing; Zernio: "MANUAL = graduate from the Instagram app"). `bps.py trial live` lists every live Trial Reel of the last 30 days with `days`/`hours` as a trial, `views`, `graduation`, the user's `answer` and `due`; the Trial Reels window shows it under **Live now**. `bps.py trial due` is the part of it that is 72 h+ old and not answered; the dashboard shows up to two of those in a card at the top (the rest: "n more in Trial Reels"). **Make it a regular Reel** offers the only two real ways: (1) open the Reel in Instagram and share it there, then "I shared it"; (2) **post it again as a normal Reel**: the Paste window for that post with Trial off (`/api/copy` with `noTrial`, typed go; `copypost.copy_zernio(no_trial=True)` strips `trialParams`, keeps everything else, and records `again` + the new post id). `bps.py trial done --post ID --as shared|keep|again|undo` records the user's answer. Never say a trial "was converted": way 2 is a new post, the trial stays as it is. Never claim a Reel was shared unless the user says so. Settings → Preferences turns it off (`instagram.trial_remind`).
- When a `trial_advice` request arrives (the user pressed ✨ Ask PIX): look at `action.items` (first line, time, trial,
  warnings) and `action.stats`; recommend which Reels to try as trials and Automatic or Manual, each with its reason from
  the data (quote n and confidence; never invent numbers), in one short `say --to <id> --status done` (bullets in the
  user's language). Offer to apply with `--option "Yes, apply" --option "Not now"`; only on yes run `trial set ... --confirm`.

## Stories (Instagram and Facebook)

Instagram's API posts **one photo or one video** as a Story (`platformSpecificData.contentType: "story"`): no caption, first
comment, location, collaborators or DM gift, and **no stickers, GIFs, links, music, polls or the "re-share this post" sticker**
(those exist only in the Instagram app). Say that plainly when the user asks for them; never promise a sticker. Two ways:
- **A new post as a Story:** Post tab → Network settings → Instagram → **Post / Reel | Story**, or
  `bps.py set instagram.format story|post`. Caption checks are dropped for it; `instagram.story_one` blocks more than one
  file, `instagram.story_gift` warns that a DM gift can't work (no comments on a Story), `instagram.story_long` warns over 60 s. A Story is never asked for a cover, and neither the cover nor the caption counts in its score.
  Publishing is the normal flow (typed go / `publish --confirm`).
- **A post that already exists in Zernio** (scheduled, draft, published): **⭕ Story…** in the post's window, the Posts and
  calendar right-click menus and the day card. The window shows the post's slides (cover ticked; the user ticks more),
  Instagram and/or Facebook, and when: **With the post** (5 minutes after it; only for a scheduled post), **Pick a time** or
  **Now**; typed **go**. Each ticked slide becomes its own Story post, one minute apart, max 10 (`lib/story.py`, `/api/story`).
  From chat: `bps.py story options --post ID`, then only after the user's go for exactly those slides, networks and time:
  `bps.py story post --post ID [--slides 1,3] [--networks instagram,facebook] [--at with|now|ISO] --confirm`.
  `bps.py story list` shows what was made (`.bps/stories.json`). A `story_posted` request then arrives: acknowledge in one line.

## Recycle best posts

Zernio's own `recycling`: a **published** post is re-posted every N weeks/months, rotating new caption
versions (`contentVariations`, 2-20, round-robin). Candidates come only from the user's results
(follows, then saves + shares, then reach; `bps.py recycle list`). Max 10 recycling per account;
TikTok/YouTube are never recycled. Dashboard: Growth → Top posts → ♻ (or Ctrl+K "Recycle").
- When a `recycle_hooks` request arrives: write 3-5 versions of that post (same message, a fresh first
  line, the user's voice and language, within the networks' caption limits), save them as a JSON list
  and run `bps.py recycle hooks --post ID --file f.json --note "<one line why>"`. They appear in the
  Recycle window. Then `say --to <note> --status done`.
- Starting is public: `bps.py recycle on --post ID --every N --unit week|month [--times K] [--start DATE] [--file f.json] --confirm`
  only after the user's go for that exact post and rhythm (the dashboard asks for a typed go itself).
  `bps.py recycle off --post ID` stops it; reposts already made stay.

## Accounts per post

When a network has several connected accounts in Zernio, the Post tab shows **Post to these accounts**: the user ticks
each account the post goes to (`/api/plan op=targets`, stored in `plan.targets`, recorded in history). Publishing sends
one Zernio platform entry per chosen account, same caption and settings. Without a pick, the account from setup is used.
A DM gift attaches to the setup Instagram account.

## Networks on or off for a post

⇆ Networks… (post window, network icons, or right-click in Plan) switches each network/account on or off.
Scheduled/draft posts: `/api/zpost op=networks` (typed **edit**, `zedit.set_networks`, read back; published entries
always kept; at least one stays). Local drafts: `/api/plan op=networks`. Published: `op=unpublish` (typed **remove**)
per network where allowed. A `post_networks` request arrives through `watch`: it's already done; acknowledge in one line.

## Copy a post to another day

Posts → a post → **Copy**, or Plan → hover a post and press Ctrl+C. Then click a day (or press Ctrl+V on it) →
**Paste here**: same media, networks, accounts and settings; the user sets the time and may edit the caption.
Scheduling the copy needs a typed **go**; "Save as a draft in Zernio" publishes nothing. A local draft is copied as a
new local draft (folder copied into `my-posts/`). If the source has a DM gift, the Paste window offers **Also copy the gift** (unticked; opt-in): ticked, the same automation is created on the new post. From chat, only on the user's explicit yes for that exact copy.

## Cancelling a post

From the dashboard: the post's details (Posts tab), the calendar day panel, the
Post tab banner, the batch results, or Ctrl+K → "Cancel a post". From chat:
```bash
python3 "$SKILL/bin/bps.py" cancel --post ZERNIO_POST_ID --confirm   # after the user's yes
python3 "$SKILL/bin/bps.py" cancel --draft PLAN_ID                    # a draft never uploaded
```
- Not published yet (scheduled, draft, failed, partial, publishing): deleted from
  Zernio, so it never goes out. The local draft is kept (status draft), so it can
  be scheduled again.
- Published: removed from networks that allow it (LinkedIn, Facebook, Threads,
  X and others). Instagram doesn't allow apps to delete posts: tell the user to
  delete it in the Instagram app and give the post link.
- A local draft is moved to `.bps/trash`; the user's post folder is never touched.
A `post_cancelled` request arrives through `watch`: confirm in one line.

## A failed post the user already dealt with (Mark as handled)

A post that failed, or went out on some networks only, keeps that status in Zernio for good, also after the
user posted it again or decided to leave it. **✓ Mark as handled** (the post's window, or its row in Posts →
List) stops it showing as needing attention: Posts and Plan show it calm (as published when one network has
it live), Today and `bps.py today` leave it out. **↩ Needs attention again** puts it back.
- It is a mark on this computer (`.bps/handled.json`, `lib/handled.py`). Nothing changes in Zernio, nothing is
  published, retried or removed, and the failed network keeps its error text in the post's window.
- From chat: `bps.py handled --post ZERNIO_POST_ID` (add `--undo` to put it back); `bps.py handled` lists them.
- Use it when the user says a failure is dealt with ("it's already posted", "I don't want to see it"). First
  say what failed and whether it is live elsewhere; never cancel or edit the post in Zernio to clear the mark
  (cancelling a partly published post removes its record, and editing one is not needed for this).

## Step 3: dashboard

```bash
python3 "$SKILL/bin/bps.py" dashboard            # opens the browser
python3 "$SKILL/bin/bps.py" dashboard --no-open  # headless
```

Run it in the background. The URL is also saved in `.bps/server.json`. If a
server is already running, reuse it.

The dashboard binds to 127.0.0.1, is read-only, and never receives the API key.

**The look (2.0, "Deck, made calm").** On a wide screen (1100 px and up) the tabs are a side menu (left; right in Arabic) with the
most-used tools under them (New post, Create an image, Batch schedule, Trial Reels in Pro, Settings) and PIX at the foot, which says
the day in one line (click it to write to PIX). Tablets keep the tab row on top, phones the bar at the bottom. Today is a greeting
sentence ("Good afternoon. 3 things need you."), one soft card per thing that needs the user, the next 7 days as seven cards with
the posts' pictures, and a rail with the next post and a countdown, the week's numbers (Pro) and every start.
**Colours:** six sets in Settings → Preferences → Colours (also Ctrl+K + the name): Graphite, Ink, Olive night (dark) and Paper, Mist,
Sand (light). The ☾ / ☀ button switches light and dark and returns to the set last used in each. Kept in the browser only
(`localStorage bps.theme`, `bps.palDark`, `bps.palLight`); there is no command for it. When the user asks to "change the colours / theme /
make it easier on the eye", point them to Settings → Preferences → Colours. The styles live in `ui/calm.css` (loaded after `app.css` and
`v2.css`); `<html data-theme="dark|light" data-pal="graphite|ink|olive|paper|mist|sand">`.
**The splash** (about 4 s on every open, a click skips it; "reduce motion" shows its last frame briefly): 200 sparks run up the curve while a counter
climbs to 200, the number becomes "200BPS.ai Publish", then the greeting with the lime marker, PIX, and the day in one line (what needs the user · the
next post). It follows the colour set. A page the dashboard reloads by itself (after an update) skips it.
**The PIX line** (drag from PIX onto anything, or Point at something): it acts on what it lands on. A post, comment, conversation, person, idea, hook or
Story is recognised with its id, and the box offers that thing's own actions (a post: view, ask PIX, networks, move, edit, Trial, Story, copy, cancel; a
comment: reply, gift, hide, ignore, the person's page; …); a part of the app shows its hover tip and "Press it". Under it the user can ask PIX about the
thing: a `point` request (see the listening loop). The line never changes the app itself.

It shows (bilingual, with 12h/24h and light/dark toggles):
- **Posts tab:** every post in the user's Zernio account (draft, scheduled,
  publishing, published, partial, failed), plus local drafts not uploaded yet.
  Each has per-platform status, links and error messages, with filters, a
  **Sort by** row (📅 post date = when it goes out or went out, or 🆕 date created = the earliest of the local
  plan's `created` and Zernio's `createdAt`; ↓ newest / ↑ oldest first; remembered) and a
  "Refresh from Zernio" button. `sync` also updates each local plan's status
  from Zernio. When the user asks "did it post?", run `bps.py sync` and answer
  from `.bps/cache.json → zposts`.
- a pop-up for every pending question, and a "Note to Claude" button
- readiness
- the current post: preview, caption per platform, checks, score, plan, best time
- growth: KPIs, followers (Total / Daily / Weekly / Monthly switch: the follower curve or the followers gained per period as bars, with average, best and latest period; remembered), top posts, engagement heatmap, audience; the idea bank on every Growth tab; plus one dashboard per connected network (Growth tabs: its own audience (`networks[].audience`: Instagram, Facebook Pages, LinkedIn company pages; status personal/unsupported/empty otherwise; cached 6 h in `.bps/audience_cache.json`), followers, its own
  goal (`/api/goal` with `platform`, stored in `goal.by`), last 30 days vs the 30 before, best times, rhythm, top posts)
- calendar
- inbox: comments (and replies inside their threads) waiting, DM automations, ice breakers
- idea bank
- streak, goal ring, "since last visit"

## Starting a new post

The **New post** card (Post tab, when no post is open), Ctrl+K → "New post", and
the "New post" button on any made image open one window with four ways in:
**Photos or video** (from the computer; uploaded to `.bps/uploads` then copied),
**My images** (made in Create an image; click in order for a carousel) and
**A post folder** (the computer's folder picker, or the built-in browser) and
**Create an image** (makes one, then "Add to new post"). The
items can be reordered; one photo = single, several = carousel, one video =
Reel. A new folder is made under `my-posts/<name>`. With a caption the post opens
at once; without one, Claude gets a `new_post` request to write it. The user's
own files are never moved or changed.

The window then walks the user through **4 steps**: 1 media & caption →
2 **Check & improve** (score, checks, the user's own caption edits saved with
`/api/plan op=caption`, "Ask Claude to fix" per item; your `ask --kind fix`
suggestion is shown inline there with Use it / Edit / No thanks, so answer
fix requests as usual) → 3 **Time** (their best slots, any day and minute,
or right away; `op=time`) → 4 **Review & schedule** (optional gift, typed
**go**, same publish path as the Publish button). Keep replies about a post
that is still in the window short; the user sees the result live there.

The dashboard's **New post** button (or `bps.py clear`) sets the current post
aside. Nothing is deleted: its plan stays in `.bps/plans/` and shows under
Posts → Not uploaded, with "Continue this post" to reopen it. Open questions
about it are cancelled. When a "Start a new post from the folder …" request
arrives, run the step 2 flow on that folder.

## Undo and history

Every change to a draft's caption, cover, time, gift, settings or platforms is
recorded in `plan.history`, whether it came from the dashboard, the chat or you.
The user can undo a journey step or revert any single change from the dashboard.
From chat, use these:
- `bps.py history`: list changes, newest first
- `bps.py revert --id ID`: put one change back
- `bps.py undo-step cover|time|gift|check`: undo the latest change for a step

Reverting only works before publishing. It also sends an "awaiting approval"
post back to draft, so the user confirms again.

## Best time: evidence and audience

`besttime` ranks slots by a shrunk average, so small samples can't win on luck.
Every slot carries:
- `posts` (n)
- `lift`, in % vs the account average
- `confidence`: high is 5+ posts, medium 3-4, low under 3

`byDay` gives each weekday's own top 2 slots. `summary.audience` turns follower
countries into UTC offsets (`lib/audience.py`) and flags a timezone mismatch.
When you recommend a time, always quote the evidence, for example:
"Wed 7 PM · +78% vs your average · 4 posts · medium confidence · 95% of your
audience shares your clock". Never recommend a low-confidence slot without
saying it's low confidence.

## Listening loop (while the dashboard is open)

The dashboard lets the user act without typing in chat, and every click becomes a
request. Keep one `bps.py watch` running in the background whenever the dashboard
is open; the pill then shows "Claude is listening". When `watch` exits, it
returns the unread requests. For each one:

| `action.type` | What to do |
|---|---|
| none (plain note) | Follow the instruction; reply in one line in chat **and** in the dashboard with its live status: `bps.py say --to <note id> --status done --text "..."` (see "Live status of every note") |
| `reply` | The user answered one of your `say` messages (`claudeSaid` = what you asked). Act on it, then confirm with `say --to <id>` |
| `fix_request` | With `action.perNetwork` (the post goes to 2+ networks): write **one caption per network** that fixes that check, each fitted to its network (`action.rules[p]`: length, hashtags, hook, tip, which includes the gift rule) and keeping the user's voice; save `{network: caption}` as JSON and run `bps.py rewrite --file v.json --note "…" --check <check id>`. The Fix button then opens the per-network versions (use all, some, edit, or no). With `action.setting` (the first comment, `engage.first_comment`): it is a setting, not the caption. Write one short question in the user's voice, different from the caption's closing question (`action.caption`), ask with `bps.py ask --plan <action.plan> --kind choice --context "<comment>" --option "Use it" --option "No first comment"`, and only on yes run `bps.py set --plan <action.plan> <action.setting> "<comment>"` (or the user's own text). Otherwise, without `perNetwork` (one network): `suggest` (step 2.4) |
| `plan_scheduled` | Already applied; just acknowledge and re-run `recheck` |
| `account_connected` | Say which account is now connected; it is already saved and enabled |
| `post_cancelled` | The user cancelled a post from the dashboard. Run `bps.py sync` and confirm in one line (for a published Instagram post, remind them to delete it in the app) |
| `batch_scheduled` | The user batch-scheduled from the dashboard. Run `bps.py sync`, then report in 2-3 lines: how many were scheduled, the first and last date, and any failures with their error. Never schedule them again |
| `published` | The user published from the dashboard. Confirm with `bps.py sync`, then report the status and links. Never publish again |
| gift switched in the dashboard | Already saved in `plan.dm` (keyword, message, link + button, follow-first on/off, public reply, and the user's own follow-first texts `followGateMessage` / `followGateButton` / `notFollowingMessage`, used instead of the English defaults). The dashboard's gift window explains the whole scenario to the user; the automation is created only after publishing (`dm --confirm`, with a yes) |
| `reschedule` | Confirm with the post and time, then `bps.py reschedule --post ID --at ISO --confirm` |
| `comment_deleted` | The user deleted a comment in the Inbox (typed delete). Already done; acknowledge in one line with `say --to <id> --status done` |
| `post_moved` / `post_edited` | The user moved a post or edited its caption in the Plan tab (after typing move / edit). It is **already done** in Zernio (`lib/zedit.py`, read back). Just acknowledge in one line with `say --to <id> --status done`; never repeat it |
| `assign` | Run the step 2 flow on that folder with `schedule <at>` |
| `idea` | Draft caption + media plan for that idea and date; show it; nothing is published |
| `report` | `bps.py report --plan …` or summarise that post's analytics |
| `new_post` | The user started a post from the dashboard's **New post** window (files, made images, or a folder). If `opened`, the post is already the current plan: run the step 2 flow from point 3 (report findings, fixes, time, gift). If `needsCaption`, look at the media (and `hint`, the image prompts), write a caption in the user's voice, save it as `caption.txt` in `folder`, show it in chat, then `analyze` that folder and continue step 2 |
| `reply_drafts` | The user pressed "Ask Claude to draft replies" in the Inbox. `action.comments` lists the waiting comments (id, author, text, post, platform; a reply inside a thread also has `parentId` and `replyTo {author, text}`: answer what they wrote there, in that context). Write one short public reply per comment in the user's voice and language (match the comment's language), and save each with `bps.py inbox draft --comment ID --text "…"`. Never send them: the user presses Use it → Send reply. Skip spam or comments that need no answer, and say so in the `say --status done` line |
| `post_copied` | The user copied a post to another day from the dashboard (Copy → Paste). It's **already done** in Zernio (a new scheduled post after typed go, or a Zernio draft). Acknowledge in one line with `say --to <id> --status done`; never repeat it |
| `rewrite_all` | The user pressed "Fit it for every network". Write one caption per network and save with `bps.py rewrite` (see "One post, every network"). Never apply them yourself |
| `ab_hook` | The user pressed "Ask Claude for hook B" in the Hook test window. `action.caption` is version A. Write B and save it with `bps.py abtest hook` (see "Hook A/B test"). Never start the test yourself |
| `abtest_started` | The user started a hook test from the dashboard. Already done; acknowledge in one line and say results come after 48 hours |
| plain note starting with `[About … post …]` | Sent from the small 💬 Ask PIX chat next to a post (day card, post window, right-click in Plan/Posts). The bracket says which post (Zernio id or local draft id, first line, time, status, networks with format). Answer about that post in 1-3 short lines with `say --to <id> --status done`; it shows in the same small chat. Public changes still need the user's yes |
| `trial_advice` | The user pressed ✨ Ask PIX in the Trial Reels window. Advise per Reel from `action.items` + `action.stats` (see "Trial Reels for waiting Reels"); change nothing without their yes |
| `story_posted` | The user posted or scheduled Stories from a post in the dashboard (typed go). Already done in Zernio (`action.results`); acknowledge in one line with `say --to <id> --status done` |
| `dm_draft` | The user pressed "Ask PIX to draft a reply" in Inbox → Messages. Draft one reply from `action.messages`, save it with `bps.py dms draft --thread <action.thread> --text "..."`, then `say --to <id> --status done`. Never send it (see "Direct messages") |
| `trial_changed` | The user switched Trial on/off from the dashboard (typed edit). Already done in Zernio; acknowledge in one line with `say --to <id> --status done` |
| `recycle_hooks` | The user pressed "Ask Claude for new hooks" in the Recycle window. `action.caption`, `metrics` and `platforms` describe the post. Write 3-5 new versions and save them with `bps.py recycle hooks` (see "Recycle best posts"). Never start recycling yourself |
| (any note) stopped | The user can press ■ Stop on a note or a job. `watch` never returns a stopped note; if one you're already working on shows `status: stopped` (in `bps.py notes`), drop it and don't `say` done. `image claude` refuses a stopped design request |
| note with `Attached: <paths>` | The user dropped or attached files (photos, video, PDF, zip) in the dashboard; they're in `.bps/uploads/`. Look at them before answering |
| `claude_image` | The user picked **Claude designs it** in the image window. Design `n` images for `prompt` at `width`×`height` (`shape`). `kind: "carousel"` = `n` slides of ONE carousel: one story in order (cover with the hook → one point per slide → closing takeaway/CTA), same layout system, colours and type on every slide, numbered `k / N`, passed to `image claude` in slide order (they become one set). `kind: "single"` = `n` different takes on the same idea. `auto: true` (n = 0) = **you decide how many** (≤ `maxN`): the count the prompt states, else what the story needs (a carousel usually 5-8 slides, single 2-4 takes); say the count and why in `--note`. Otherwise: copy `templates/claude-image.html` (brand v2 tokens, φ-curve), write one self-contained HTML file per image (Google Fonts OK, no network-waiting scripts, phone-readable text, Arabic RTL in Cairo/IBM Plex Sans Arabic, technical terms in Latin). Look at any `refs` first. With `editOf`, change the existing design: edit its `html` (a workspace path) and keep everything not asked for. Then `bps.py image claude --html f1.html [--html f2.html] --shape SHAPE --note "<one line what you made>"`, check the PNG it prints by viewing it, and `say --to <id> --status done`. Never publish it yourself |
| `point` | The user dragged the PIX line onto something on the page (or used Point at something) and asked about it or said what to do with it. The text starts with `🎯 [Kind: label]`; `action.target` says exactly what the line landed on: `kind` (`post`, `comment`, `message` = a DM conversation, `person`, `idea`, `hook`, `story`, `live` = a post on the network's profile grid, or `app` = a part of the dashboard), `id` and the matching `post` (Zernio id) / `plan` (local draft id) / `comment` / `thread` / `person` ids, `thing` (its name: the post's first line, "@author: comment", the person) and `about` (one line: status · time · networks, or the comment's text); plus `label`, `role`, `card`, `view` (tab), `mode`, `modal`, `selector`, `help`/`helpTitle` (its hover-tip key), `html` (≤600 chars), `lang`, `size`. **Do what was asked with that exact thing**, using this skill's commands and that id (a post: `--plan ID` or the Zernio id, never "the open post"; a comment: a draft with `inbox draft --comment ID`; a conversation: `dms draft --thread ID`; a person: `person --key ID`); a question about it: answer from the data; `kind: app`: explain it from `reference/features.md` (or its `help` tip), or do the thing it does when asked. **Never change the dashboard itself from a point note** (no edits to the plugin's code, look or texts): the line is for using the app, not for modifying it; if the user asks for a change to the app there, say in one line that the line doesn't change the app and that they can ask for it in the chat. Reply with `say --to <id> --status done`. Public actions still need their own yes |
| `image_prompt` | The user pressed "Ask Claude to improve it" in the image window. Turn `action.text` (and any guide pictures in `action.refs`) into one clear, specific image prompt in their language, then `bps.py image prompt --prompt "…" --note "…"`. It appears in the window with a "Use this prompt" button. Don't generate the image yourself |
| `fan_thanks` | The user pressed 💌 Thank top fans → Ask PIX to draft. `action.fans` lists each fan: `username`, `name`, `score`, `why`, `via`, `thread` + `window` open|typed (via `dm`), `comment` (via `comment`), `lastWords` (their latest comment), `post`, and the user's own `note` and `tags`; `action.tone` is what the user wants mentioned. Write one short, personal thank-you per fan in the user's voice and the fan's language (name what they did: their comment, the post; no invented facts, no links, no selling). Save each as a **draft only**: via `dm` → `bps.py dms draft --thread ID --text "…"`; via `comment` → `bps.py inbox draft --comment ID --text "…"`. Never send any. Finish with `say --to <id> --status done` saying how many drafts wait and where (Messages / Comments) |
| `why_worked` | The user pressed Ask PIX to explain in 🔍 Why it worked. `action.facts` (each: `key`, `type`, top vs bottom, `n`), `top`, `bottom`, `median`, `k`, `platform`. Explain in 3-5 short bullets what the best posts share and what to repeat next, quoting the numbers as given ("2 of your 3 best…"); say it is a pattern in `k` posts per side, not proof; never add a number that is not in the action. `say --to <id> --status done` |
| `hook_ideas` | The user pressed ✨ 5 like this in the 🪝 Hook library. `action.like` is the line to follow (empty = the style of `action.best`), `action.topic` an optional subject. Write 5 new first lines: same mechanism (question, number, contrast…), new subjects from the user's field, their language and voice, within the network's hook length. Save them as a JSON list and run `bps.py hooks add --file h.json --note "<like which line>"`; they appear under "Kept by you" marked PIX. `say --to <id> --status done` |
| `series_plan` | The user pressed Ask PIX to plan it in the 🧩 Series planner. `action.idea`, `action.count`, `action.slots` (`[{at, basis, lift, posts, confidence}]`: a suggested day and hour per part; `basis: "data"` = one of their own best hours, `"fixed"` = a plain 8 PM because the results are too few: never call that one a best time), `action.format`. Write the series as JSON `{"title", "parts": [{"title", "hook", "outline": ["…"], "cta", "format", "at", "basis"}]}`: one part per slot in order (`at` and `basis` copied from that slot), each part complete alone but leading to the next, the user's voice and language. Save with `bps.py series save --file s.json --idea "<the idea>"`. **Nothing is scheduled**: it is a plan the user turns into posts one by one (each still needs its own typed go). `say --to <id> --status done` |

Then run `bps.py notes --mark-read` and start `watch` again **right away**. `--mark-read` marks only the notes you were shown; anything that arrived meanwhile stays unread and the next `watch` returns it at once. Never leave the dashboard open without a `watch` running: notes then wait on "Waiting for Claude…" with no one to answer them.

**Live status of every note (required).** The dashboard shows each note's
progress under it and pops a notice when it's finished, then refreshes itself.
`watch` already marks the notes it returns as "Claude got it". For each one:
1. If it takes more than a few seconds, say what you're doing:
   `bps.py say --to <note id> --status working --text "Rewriting the hook"`
   (no pop-up; repeat with the next step for long jobs).
2. Always finish it, in one or two plain lines with the concrete result:
   `bps.py say --to <note id> --status done --text "Done: caption shortened, score 82 → 95"`
   or, when it can't be done, `--status failed --text "Couldn't: <why> · <what the user can do>"`.
The **Activity** bell in the top bar lists every note with this status and your
result text, so keep results short and concrete. A note marked read without
done/failed shows as "Handled".
A note that needs the user's decision first gets a normal `say --to … --expect`
(or `--option`) question instead; finish it with done/failed after the answer.

**Notes finish by themselves (1.25.2).** No note stays "working" after the work is done:
- A question on a note (`say --to <note> --option/--expect`, no `--status`) marks it **asked**: it is the
  user's turn, it shows "Waiting for your answer" and it is not a running job.
- The user's answer arrives as a `reply` note. Finish **that** note with done/failed and the note the
  question was about is finished with it, with the same result, all the way up a chain of questions
  (`closedBy` says which note closed it). No need to close the first note by hand.
- A plain answer to a note (`say --to <note> --text "…"`, no question, no status) is its result: the note is done.
- The jobs meter puts right any note left open another way (`hitl.heal()`), so old ones clear on their own.
So for every request: say what you're doing with `--status working` on long work, and finish the note you
are answering. The rest follows.

**Open a window ready for the user.** For anything public the user must finish (they type the word themselves), prepare it and send `bps.py say --text "…" --open '{"kind":"paste","post":"<Zernio id>","day":"YYYY-MM-DD","time":"HH:MM","nets":["instagram"]}'`: PIX's pop-up and chat get an **Open it** button that opens the Copy → Paste window filled in; the user checks it and types **go**. Add `"noTrial":true` when the copy of a Trial Reel must go out as a normal Reel (the window says so) and `"gift":true` when the user asked for the gift on the copy too (the "Also copy the gift" box comes ticked; without it the box stays unticked). To show the user certain comments, label them (`inbox.label`) and send `--open '{"kind":"inbox","filter":"all","label":"🎁 Send gift"}'`: **Open it** shows the Inbox filtered to that label.

**Talking back in the dashboard.** The user may not be looking at the terminal.
After handling a dashboard request, send a short reply they see as a pop-up (and
in the "Note to Claude" chat): `bps.py say --to <note id> --text "Done: …"`.
When you need a decision, add `--option "A" --option "B"` (buttons) or
`--expect` (free answer); the answer comes back through `watch` as a `reply`
request. Public actions still need their own typed "go".

**The status light.** Green "Claude is listening": `watch` is waiting. Pulsing
"Claude is working": Claude Code is open and busy (between two watches; any
`bps.py` command counts). Grey "Claude Code is closed": no sign of Claude Code
for 10 minutes; requests are saved and wait until the user opens Claude Code and
runs `/200bps-publish`. In the jobs meter such a note shows **⏸ Waiting** (not a spinner) with that same
instruction; a note marked `working` and never finished, with Claude Code closed for 30 minutes, is closed as
failed by itself. So: always finish a note with done/failed, and always restart `watch`.

**Where commands run.** `bps.py` finds the project from any folder inside it (the nearest folder above with
`.bps/config.json`), so a `watch` started after a `cd` into a post folder or the plugin still listens to the
right dashboard. Still start it from the project folder.

## Facebook, TikTok and Snapchat

All three connect like Instagram and LinkedIn (Posts → + Connect account).
- **Facebook** (a Page): `facebook.format` feed (text, 1-10 photos or a video,
  no mixing) / reel (one vertical video, 3-90 s, optional `facebook.title`) /
  story (one item, 24h, no caption, no draft). Also `facebook.firstComment`,
  `facebook.draft` (Publishing Tools draft) and `facebook.pageId` (Pages from
  `/accounts/{id}/facebook-page`; empty = the default Page).

A post goes to every connected network that can show it (`plan.FITS`):
Facebook takes everything but a PDF, TikTok videos and photo posts (no
PDF/text), Snapchat one photo or one video; the
others are listed in `skipped_reasons`. Never work around a skip.
- **TikTok** blocks until the user sets `tiktok.privacyLevel` (from
  `/accounts/{id}/tiktok/creator-info`, shown in the dashboard) and gives
  **their own** consent (`tiktok.consent`), which is tied to the exact caption
  and media and asked again after any change. Never set consent yourself;
  ask the user to tick it in the dashboard (or say yes to that exact post).
  Other settings: allowComment/Duet/Stitch, commercialContentType
  (none / brand_organic / brand_content), videoMadeWithAi, draft (Creator Inbox).
- **Snapchat** `snapchat.contentType`: story (24h, no caption), saved_story
  (title ≤45), spotlight (video only, ≤160). Needs a Public Profile.
Set them with `bps.py set tiktok.privacyLevel PUBLIC_TO_EVERYONE` style
commands or the dashboard's Network settings.

## Today (the first tab) and Simple / Pro

The dashboard opens on **Today** (keys 1-6 switch tabs: Today, Post, Posts, Plan, Growth, Inbox). It shows, most urgent
first, everything that needs the user, each with one button: PIX waiting for an answer, a post that failed (last 14 days or
still ahead), a post with a time that exists only on this computer (nothing goes out until Publish + typed go), comments and
messages waiting, Trial Reels at 3 days, posts that arrived from other apps. Under it: the next 7 days (every post with
time, type, networks; empty days offer **＋ Plan a post**) and **Start something**. From chat: `bps.py today [--quick]`
(`needs`, `count`, `upcoming`, `gaps`; `--quick` skips the DM look). Answer "what do I need to do today?" from it.

**Simple / Pro** (`ui.mode` in config; Today, Settings → Preferences, Ctrl+K, or `bps.py mode simple|pro`): Simple hides
the advanced tools (hook tests, recycling, Stories from a post, Trial Reels, the Profile view, Interactions, the change
list, Growth per network, Audience, the build number); Pro shows everything. Nothing is switched off, only hidden. A new workspace starts Simple; one that already has posts
starts Pro. When the user asks where a hidden tool went, tell them to switch to Pro.
**Today itself differs by mode** (1.25.1): Simple shows what needs the user, only the days with posts (free days in one row of
＋ buttons) and three big starts (New post, Note to PIX, Point at something), plus a line on what Pro adds. Pro adds the
numbers on top (followers, 7-day reach, engagement, new follows with the change, DM gifts sent and link opens), a "n days
this week have no post" need (3+ free days, with Batch schedule), **★ best hour** on each free day (from `besttime.byDay`,
only a peak with lift > 0 and medium/high confidence, shown with lift and n) and every tool (Batch schedule, Create an image,
Trial Reels, Leads); Trial Reels at 3 days are a Pro need only.

**The header** is big on the first visit of the day, then folds into a slim strip (a small growth curve, "n things need
you · next post …" which opens Today, and the live numbers); ⌃/⌄ folds or opens it and an opened one stays open
(`localStorage bps.heroPin`). On a phone the "listening" light is the small dot on the logo.

## Leads (Inbox → 🎯 Leads)

Everyone who asked for one of the user's DM gifts, one row per person, newest first (`lib/leads.py`, `/api/leads`):
status (got the gift, asked to follow first, failed, skipped, sent from the Inbox), **follows** (true only when Instagram
or Zernio said so: a passed follow-first gate, `commenterIsFollower`, or `.bps/follow_cache.json`; else unknown, never
guessed), **opened the link** (Zernio's tracked button `clickCount`), the words they commented and which gifts. Every page
of every automation's log is read (200 a page), kept in `.bps/zcache` while its counters are the same, so a second look
costs one request. From chat: `bps.py leads [--fresh] [--show all|got|clicked|follows|waiting] [--gift ID] [--q TEXT]
[--csv FILE] [--limit 50]`. The CSV (UTF-8 with BOM; cells starting with = + - @ get a leading ') has username, profile
link, name, status, follows, opened_link, gifts, words, first_seen, last_seen, times. The list is the user's private data:
never send it to another service; save a CSV only where the user asks.

## People (Inbox → 👥 People): "who is watching me?"

Instagram never tells any app who only LOOKED at a profile or a post: no names, no ids, only counts (views, reach). When the
user asks who is stalking / watching / viewing their account, say that plainly in one line (apps that claim otherwise are
fake), then answer with what is real (`lib/people.py`, `/api/people`): one row per person who left a trace: comments and
replies (the dashboard's own data), gifts asked for (the Leads list), a DM thread (who and when, never what was written), a
mention. Each person: `id` (the Instagram id for this account; the same after a username change), `username`, `name`,
`follows` (true/false only when Instagram or Zernio said so, else null: never guess), `comments`, `replies`, `gifts`, `got`,
`clicked`, `mentions`, `dm {thread, at}`, `actions`, `posts [{id, n, last}]`, `first`, `last`, `new` (first seen in the last
7 days), `repeat` (2+ posts). `posts` lists each post with its own `views` and `people` (viewers known by name): "what people
watch"; a post without a number stays without one. Each post also carries its own counts (`likes`, `comments`, `saves`, `shares`, `reach`),
`nid` (the network's id of the post; null when nobody commented there, since only comments reveal it) and `zid` (Zernio's id). `stories` lists
the account's Instagram Stories, the ended ones too, with Instagram's numbers (`views`, `reach`, `replies`, `shares`, `follows`, `profileVisits`,
`linkClicks`, `expired`) and the Story id. **All of these are counts: no network tells an app who liked, saved, shared or viewed** (a Story's
viewers show only in the Instagram app, for 48 hours; a reply to a Story arrives in Messages). When the user asks "who liked it / who viewed
my Story", say that in one line and give the count; never fetch names from anywhere else. Opening the list asks Zernio nothing new except
the Stories' numbers (one request, kept 15 minutes; pictures: once a day, in the background); `--fresh` (↻ Read again) does the
light refresh first. From chat: `bps.py people [--fresh] [--show all|repeat|new|follows|dm|gift] [--post ID] [--q TEXT]
[--sort active|new] [--csv FILE] [--limit 50]`. The CSV writes ids as `id:…` (a spreadsheet would round a 16-digit number); its last column `post_ids` lists the posts each person touched (the Leads CSV ends with `instagram_id`).
**IDs are shown everywhere** a person or an interaction is listed (Comments, Messages, Interactions, Leads, People, a person's page, a post's
conversation in Profile): the person's ID and the Post ID, each with ⧉ copy. A DM thread carries `userId`, a comment `authorId` and `postId`.
Like Leads, the list is the user's private data: never send it to another service; save a CSV only where the user asks.

**Profile pictures** (People, a person's page, Leads; `lib/avatars.py`). Instagram gives an app a person's picture **only when
that person has messaged the account** (Meta's rule), and that link stops working after a few days; a person who only commented
or asked for a gift comes without one. So: once a day, in the background (job kind `avatars`, stoppable, one request per 50 DM
threads), the thread list is read for `participantPicture`, and each picture is saved in `.bps/avatars/` and served by the
dashboard itself (`/avatar?k=<id>`); LinkedIn and Facebook commenters' pictures come from the kept comments. Everyone else shows
the first letter. Each person has `picture` (the local address, or null) and the list has `pictures {on, reading, have, shown}`.
Only the networks' own picture servers are asked (https, `cdninstagram.com`, `fbcdn.net`, `fbsbx.com`, `licdn.com`; no redirects)
and only a real JPEG/PNG/WebP under 1 MB is kept. `bps.py people --pictures now|on|off|clear`; Settings → Preferences → Show profile
pictures (`people.pictures` in config). When the user asks "why does this person have no picture": Instagram shares it only
after they message the account; never promise a picture for a commenter, and never fetch one from anywhere else (no scraping
of profile pages). The pictures are the user's private data like the list: never sent to another service.

**Top fans, the fan score, went quiet** (same list, 1.25.1). Every person also has `score` (0-100) with `why` (the points per
reason: comments ≤5×4, replies ≤4×3, more than one post ≤3×8, a gift 6 +4 when it arrived, opened the link 14, follows 10, a DM
thread 8, mentions ≤2×6) and `away` (×1 seen in 14 days, ×0.85 in 30, ×0.6 in 90, ×0.4 older). It is a plain sum of what they
did: when the user asks "is this person going to buy / how loyal are they", say it is not Instagram's number and not a
prediction. `fan` = the 10 highest with score ≥30, plus everyone starred; `quiet` = mattered (2+ actions, follows or starred)
and last seen 30+ days ago; `alert` + `waiting[]` = a top fan whose comment still waits in the Inbox (also `fanAlerts` in the
dashboard state, a need of kind `fans` in `bps.py today`, and one quiet notice per person in the dashboard). First and last
seen are remembered in `.bps/people.json` (`seen`), so they survive comments leaving the dashboard's 30-day window. More shows:
`--show fans|waiting|quiet|starred|customers`, `--sort score`. From chat: `bps.py fans [alerts|thanks]`.
- **A person's page** (👤 on a row; `bps.py person --key ID|@username`): the full history (`events`), the posts they touched,
  the score with its reasons, `source` (the first post they touched), and the user's own marks: `--star|--unstar`,
  `--note "…"`, `--tags a,b`, `--customer [--value 49]`, `--not-customer`. Marks live in `.bps/people.json` (`marks`) and are
  never sent anywhere. Set a mark only when the user says so ("star Sara", "Omar bought the course for 49").
- **Thank your top fans** (💌): `people.thanks()` says for each fan how they can be reached today: `via: dm` (their thread moved
  in the last 7 days: Meta's reply window), `comment` (a reply under their latest comment) or `none` (nobody can reach them:
  say so). The dashboard sends a `fan_thanks` request; you write drafts only (see the listening-loop table). The user sends.

## Offers: what each gift brought (People → 💰 Offers)

`bps.py offers` / `/api/offers` (`lib/offers.py`): one row per DM gift with `views` (the post's own number; null when the
dashboard no longer holds it: say "views not kept", never estimate), `asked`, `got`, `follows` (only where known), `clicked`
(only when the gift used Zernio's tracked link button: `tracked`), `customers`, `value` and `rates`. `sources` = which post
brought each person (first touch: the first post they ever acted on), with leads and customers per post. **Customers and
money are the user's own marks** (`person --customer --value`): the plugin cannot see a sale, a payment or a signup that
happens outside Instagram. Say that plainly when asked "how many sales did this post make", and offer to mark the people they name.

## Growth tools: why it worked, weekly report, hook library, series planner

The row at the top of Growth (also Today in Pro, and Ctrl+K). Each reads what the dashboard already holds; none posts anything.
- **🔍 Why it worked** (`bps.py why [--platform P]`, `lib/insight.py`): the top `k` posts against the bottom `k` by views on one
  network. Needs 8 posts with views (`enough: false` otherwise: say how many are missing); Stories, posts without a caption
  and posts younger than 48 hours are left out. `facts` holds only clear differences (a question / a number / an emoji in the
  first line, a gift, hook and caption length, hashtags, type, weekday, hour), each with both sides and `n`. Quote them as
  given; it is a pattern in a few posts, never "the reason".
- **📄 Weekly report** (`bps.py weekly [--lang en|ar] [--no-pdf]`, `lib/weekly.py`): one A4 page of the last 7 days (followers and
  change, posts, views, engagement, new people, comments, gifts, the best post, the next 7 days, what the best posts share),
  written to `.bps/reports/week-YYYY-MM-DD-<lang>.html` and `.pdf` (the PDF needs Chrome; without it the HTML is returned with
  a note). Made on this computer; a number the dashboard doesn't have shows as "—". Give the user the file path. Send it
  anywhere only if they ask.
  In the dashboard the report **opens inside the window** (the page itself, fitted to it; 🔍 Real size, ⛶ Full screen, ⬇ Download the PDF,
  Open in a new tab) and earlier weeks stay in a list; `bps.py weekly --list` prints them.
- **🪝 Hook library** (`bps.py hooks [list] [--platform P]`, `lib/hooks.py`): the first line of every published post, best
  first, with `lift` against that network's middle post (only with 5+ posts there; else null: no comparison). The user keeps
  lines (`hooks keep --text "…"`, `.bps/hooks.json`), copies one, starts a new post with it, or asks for 5 like it (`hook_ideas`).
  **The list is not generated**: each line is a published post's own first line. New ones come only from PIX: **✨ Write 5 new hooks**
  (a box on top, with an optional topic; `hook_ideas` with `like: ""`, `topic`, `platform`) or ✨ 5 like this on a line. **💡 To idea bank**
  (`bps.py hooks idea --text "…" [--platform P]`, `hooks.to_idea`) adds a line to `.bps/ideas.json` as a new idea: from a post it has
  `basis: "results"` and that post's result in `basedOn`; a kept or PIX line has `basis: "mine"`. The same line is never added twice.
- **🧩 Series planner** (`bps.py series [list|slots|save|part|drop]`, `lib/series.py`, `.bps/series.json`): one idea → 3-7 posts
  with a hook, points, a call to action and a suggested day and hour (`series slots --count N --every 2`, via `batch.suggest`:
  `basis: "data"` = one of the user's own best hours, shown with ★; `"fixed"` = a plain 8 PM when the results are too few). The plan is local: **nothing is created in Zernio**. "＋ Start this post" opens New post with
  the hook; `series part --id S --n 2 --status todo|drafted|posted|skipped` keeps track.

## Threads, X and YouTube

Three more networks through Zernio (platform names `threads`, `twitter`, `youtube`); connect them like the others. A post
goes to each one that can show it (`plan.FITS`), else it is skipped with the reason.
- **Threads:** text, photos, carousels (≤20 images; ≤10 items with a video) and videos ≤5 min; 500 characters. Settings:
  `bps.py set threads.topic_tag "AI"` (one topic, 1-50 characters, no `.` or `&`), `threads.firstComment` (≤500). Connects
  through the Instagram sign-in (needs an Instagram Business or Creator account).
- **X:** text, ≤20 photos or one video (no mixing: `twitter.mixed`). 280 characters on a free X account, up to 25,000 with X
  Premium: over 280 is a warning (`twitter.length`), never a block; a link counts as 23, an emoji as 2 (`plan.x_length`).
  Settings: `twitter.replySettings` (empty = everyone, `following`, `mentionedUsers`, `verified`, `subscribers`),
  `twitter.madeWithAi`. X's "use no more than 2 hashtags" is its advice: a warning.
  **X is paid per post** (X charges through Zernio): about $0.015 a post, $0.20 with a link, $0.005 per analytics read, taken
  from the user's Zernio balance (`twitter.cost` on every post). Zernio answers 402 (`twitter_passthrough` /
  `insufficient_balance`) until the account has a payment method and balance: the dashboard shows a window before connecting,
  `connect twitter` says the same (`accounts.x_billing`, code `x_billing`). It is X's and Zernio's price, never this skill's:
  tell the user the cost before they connect X or add it to a post, and never try to work around it.
- **YouTube:** one video per post, nothing else. Vertical or square and ≤3 minutes = a **Short** (`plan.is_short`,
  `youtube.short` says which it will be; there is no flag to set). Settings: `youtube.title` (≤100; empty = the caption's first
  line), `youtube.visibility` public|unlisted|private, `youtube.tags` (search keywords, sent as the post's top-level `tags`),
  `youtube.firstComment`, `youtube.madeForKids` (YouTube then turns comments off **for good**: `youtube.kids` warns; set it only
  on the user's explicit yes), `youtube.containsSyntheticMedia` (realistic AI content), `youtube.notifySubscribers`,
  `youtube.categoryId`. The caption is the description (≤5,000; more than 60 hashtags and YouTube ignores them all).
  YouTube posts are never recycled.
The DM gift, Stories, Trial Reels, the Inbox, Leads and People stay Instagram (and Facebook) features: say so when asked for
them on these three.

## Inbox (dashboard)

The Inbox lists comments waiting (every post with comments published in the last 30 days: the 10 newest and the 5 busiest older ones are read on every refresh, any other one when its comment count changed, so a new comment on an older post shows too),
each with its post and that post's gift. From the dashboard the user can
**reply** (public), **send the gift** as a private reply (`lib/inbox.py`;
Instagram/Facebook, one per comment within 7 days; the link goes in the text,
a button only if they choose it), **hide/show**, **delete** (typed "delete")
and add **labels**. Labels and "handled" marks are local (`.bps/inbox.json`).
When asked to answer comments from chat, draft the replies and let the user
send them (or send only after their explicit yes per comment).
`bps.py inbox waiting` lists the comments still waiting (with any draft); `bps.py inbox hide-gifted | show-gifted` hides or shows the comments whose authors already got the gift, and `hide-replied | show-replied` the ones already replied to (here or in the Instagram app) (local view only, nothing changes on Instagram; the dashboard's 🎁 and ↩ buttons do the same); `bps.py inbox draft --comment ID --text "…"`
saves a draft the user sees on that comment. Comments a Zernio DM automation already answered (from its log) move to
Handled by themselves; each automation shows its gift funnel (Zernio's stats). Comments the user answered in the Instagram app (a reply under it,
an @mention in their own comment, or a DM they sent afterwards) also move to Handled (`ig-replied` / `ig-mentioned` / `ig-dm`).
**Replies inside a thread** are Inbox items of their own (the dashboard shows "↳ Reply to @name" plus the comment it answers): `parentId` is
the thread's top comment and `replyTo {author, text}` is the message it answers (the latest earlier message of whoever it @mentions; in the
person's own thread, the user's last reply before it; otherwise the top comment); both are `null` on a top-level comment. Reply, gift, label, hide and
delete work on them like on any comment, and `bps.py inbox waiting` returns them too. A reply moves to Handled by itself when the user
answered at or after it (a reply in the same thread, or an @mention of its author: `ig-replied` / `ig-mentioned`); a reply written after
the user's last answer in that thread is waiting.
**Every comment of a post is read** (all pages, not just the newest 100). Safety cap: 2,000 per post. `commentPosts[pid].more` is true when
the read stopped early; the Inbox says so on that post, so never tell the user "that is every comment" for it.
**Replies that arrive without an author:** inside a thread Zernio sends some replies as `from: {isOwner: false}` with no name, the user's own
replies included. Each is asked for by its id once (`GET /inbox/comments/{postId}?commentId=`) and remembered in `.bps/comment_authors.json`:
the user's own replies never become items, other people's get their name. One still unnamed is held back, and listed with no author
("Someone") after 3 tries. So an item with `author: null` is a real reply whose writer Zernio never gave; say so, never guess who it is.
**Commented twice (gift already received).** Each sync reads the DM thread of every commenter still waiting (matched by Instagram id, then
username; `summary._dm_answers`). If the post's gift reached them by DM after that comment and they follow the account
(`GET /accounts/{id}/follow-status/{userId}`, kept 6 h in `.bps/follow_cache.json`; a follow-first gift counts as following), the comment is
handled by itself (`autoLog` `dm-gift`) and hides with 🎁 Hide gift received. If the follow isn't confirmed (Instagram answers only for people
who have messaged the account) it stays waiting and `cache.giftLog[commentId] = {at, follows}` shows the chips "🎁 Got the gift by DM" +
"Follow not confirmed"; `bps.py inbox waiting` returns the same as `gift`. Answer "who got the gift / who follows" from that; never guess a follow.

## Direct messages (Inbox → Messages)

The Inbox has a **Comments | Messages | Interactions | Leads | People** switch. Messages lists the account's Instagram and Facebook DM
threads (name, last message, unread number; **Unread** filter), and a thread opens as a chat (`lib/dms.py`, `/api/dms`;
read live from Zernio, nothing stored but PIX's drafts in `.bps/inbox.json → dmDrafts`).
- **The unread number is the user's, not Zernio's.** Zernio's `unreadCount` counts every message a person sent since the
  thread was last marked read, also ones the user already answered in the Instagram app. Here a thread waits only when
  the other person wrote last; `unread` = their messages since the user's last one, `unsure: true` until the thread's
  newest messages were looked at (a few threads per look, behind the user's clicks, kept until the thread changes).
  `threads()` returns `waiting` (threads on the page that wait) and `checking`; `bps.py dms list` waits for the look.
  Tell the user `waiting`, never Zernio's raw count.
- **Opening a conversation in the dashboard clears its number, here only** (`.bps/inbox.json → dmOpened`: the newest
  message the user saw). Nothing is marked read at Zernio, so no "Seen" goes out; **✓ Mark as read** stays offered
  (`unseen`). A later message brings a number back for the new messages only. `bps.py dms read` from chat never clears it.
  It stays cleared until that person writes again (the memory survives every Inbox action). **Reading a message in the Instagram app tells no app
  anything**: such a thread keeps its number until the user opens it here or answers it (here or in the app). Say that plainly when asked
  "why is it still there, I already read it on my phone".
- **Reading is quiet.** Listing and opening threads never marks anything read. **✓ Mark as read** (`bps.py dms seen
  --thread ID`) makes the person see "Seen" in Instagram, so do it only when the user asks.
- **A reply is a private message to a real person.** In the dashboard the user types it (or edits a draft) and presses
  **Send**. From chat: `bps.py dms list [--unread]`, `bps.py dms read --thread ID` to read, and
  `bps.py dms send --thread ID --text "..." --confirm` **only after the user's yes for that exact text, per message**.
  Prefer drafting: `bps.py dms draft --thread ID --text "..."` puts the text in that thread's box for the user to send.
- **Reply window (Meta's rule):** 24 hours after the person's last message for anyone; up to 7 days for a reply a person
  types (the dashboard's Send adds `messageTag: HUMAN_AGENT` then; `dms send` from chat never does and is refused after
  24 h); after 7 days, or when they never wrote, nobody can message them until they write. `read` returns
  `window {state: open|human|closed, hoursLeft}`: quote it, never promise a send outside it.
- When a `dm_draft` request arrives (the user pressed ✨ Ask PIX to draft a reply): `action.messages` holds the last
  messages (`from: me|them`), `action.window` the reply window. Write one reply in the user's voice and language (short,
  answers the last message, no invented facts or links), save it with `dms draft`, then
  `say --to <id> --status done` in one line. Never send it yourself.
- DM content is private: quote it in chat only as far as the user's question needs, and never put it in a request to
  another service.

## Profile view (Posts → 👤 Profile)

The Posts tab has a third view next to Grid and List: the account as people see it (`lib/profile_view.py`, `/api/profile`).
- **The grid:** every post live on the network, newest first (Zernio's list of the account's posts, 30 a page, **Load
  more**), with picture, likes, comment count and the views the dashboard already has. Posts made outside the plugin are
  included. Instagram also shows the Stories live now. One network at a time (the buttons on top). Read when the user
  looks, kept 5 minutes; **↻ Read again** reads now. From chat: `bps.py profile [--account ID] [--cursor C]`.
- **One post:** its comments as a conversation, replies under their comment, the user's own marked
  (`bps.py profile post --post ID`). The user can reply, write a comment of their own, hide, delete (typed "delete") and
  like. All of it is public: in the dashboard it goes out on the user's own button press; from chat
  `bps.py profile comment --post ID --text "..." --confirm` **only after the user's yes for that exact text**.
- **Likes** work only where the network allows the connection: Instagram needs the account connected through Facebook
  Login (Zernio answers `instagram_likes_require_facebook_login` otherwise). The first refusal is remembered
  (`.bps/caps.json`) and the hearts are hidden; tell the user the reason and that reconnecting in Zernio with the
  Facebook option enables likes, mentions and tagged posts. Never try to work around it.

## Interactions (Inbox → ⚡ Interactions)

One list of what people did, newest first: comments and thread replies (from the dashboard's own data), DM threads that
wait for the user, and mentions from the last 7 days (`lib/activity.py`, `/api/activity`, `bps.py activity [--fresh]`).
- **On demand only:** read when the user opens the list and when they press **↻ Check now** (the light refresh, then the
  top of the message list and the mentions). Nothing polls. **New** = since their last look (`.bps/inbox.json →
  activitySeen`).
- A row opens the right place: a comment → its post's conversation, a message → the chat, a mention → a small window.
  An Instagram mention can be answered there (`POST /inbox/mentions/reply`); it is public, so only on the user's Send.
- Mentions arrive only for LinkedIn company pages, Facebook Pages and Instagram accounts connected through Facebook
  Login. An empty Mentions list on an Instagram Login account is expected: say so, don't call it a bug.

## Background jobs meter

The top bar shows what is working in the background and how far along it is
(images, publishing, batch, uploads, key tests, Zernio refresh, and dashboard
requests you haven't marked read yet). `bps.py jobs` prints the same list.
Requests stay listed as "Claude: …" until `notes --mark-read`, so mark them
read once handled. New long-running code reports through `lib/jobs.py`
(`jobs.job(kind, label, total=, estimate=)` + `jobs.progress` / `jobs.here`).
**Nothing loops, nothing hogs the app** (`lib/jobs.py`, `lib/zernio.py`, `lib/proc.py`):
- Requests that only report something the user already did (`hitl.INFO_TYPES`: published, plan_scheduled, post_cancelled,
  story_posted…) never show as running jobs; they still reach you through `watch`, and still need their one-line `say`.
- A request you haven't picked up for 5 minutes shows as **waiting** (not spinning); one marked working with no news for
  30 minutes is closed as failed. So send `--status working --step` updates on long work, and always finish with done/failed.
- Every safe job kind has a time limit (`jobs.LIMITS`: refresh 5 min, key test 1 min, unpack 10, upload 30, new post 10,
  image 30) and is stopped for real when it passes it or when the user presses ■ Stop (`jobs.check()` raises
  `jobs.Aborted` inside the Zernio client; a stopped refresh keeps the last good numbers). Publishing and batch runs have
  no limit: they are never cut halfway.
- The Zernio refresh is a **background** job: it yields to anything the user clicks (their request goes first) and always
  leaves 12 of Zernio's 60 requests a minute free. Helper programs (ffmpeg, ffprobe, the cover browser, unpacking) run at low
  priority with a time limit, and their whole process family is ended afterwards.
- **Zernio's answers are kept between refreshes** (`lib/zcache.py`, `.bps/zcache/`; `bps.py cache` shows it, `bps.py cache --clear`
  empties it). Always read fresh: posts, accounts, which posts have comments, the automations list. Kept with proof: a post's
  comments while its comment count (replies included) is the same, an automation's log while its counters are the same, DM
  threads (only the top of the list is read again). Kept for a shelf life: post analytics 10 min, insights 15 min, follower
  history 1 h, best time and demographics 6 h. A refresh after a post change (`store.drop_cache()`) or the 5-minute one is
  about 7 requests and 5 s; **Refresh from Zernio** / `bps.py sync` reads the numbers again (about 18 requests). A failed read
  falls back to the last good answer (up to a day old). An Inbox action (reply, gift, hide, delete) drops that post's kept
  comments. If the user says a number looks old: `bps.py sync`; if something looks wrong after that: `bps.py cache --clear`.
- **One refresh at a time on the computer** (`.bps/sync.lock`): a second program (a terminal `bps.py sync` while the dashboard
  refreshes) waits and uses the first one's result. The traffic limit follows Zernio's own counter (`X-Ratelimit-Remaining`):
  background reads pause only when 12 or fewer requests are left in the minute, so clicks always have room.
- The page asks `/api/state` with `If-None-Match` and gets a bare 304 when nothing changed; in a background tab it asks
  every 15 s instead of 2 s. New long work should use `jobs.job(...)`, call `jobs.check()` between steps, and run helper
  programs through `proc.run(cmd, timeout=...)`.

## Create images (OpenAI gpt-image)

Needs `OPENAI_API_KEY` (Settings → Keys → OpenAI → Add key; it's tested on save
and lists the key's models). The dashboard's **Image** button (top bar, the
Preview card, or Ctrl+K → "Create an image") opens one window:
**1 Describe → 2 Guide pictures (optional) → 3 Options → Create.**

- Guide pictures: drop, paste or pick files, or choose from the current post or
  earlier images. With guides the request goes to `/v1/images/edits`, without to
  `/v1/images/generations`. Up to 10 guides, up to 20 images per run (OpenAI draws 4 at a time).
- **One image or a carousel:** *One image* = N tries of the same picture (keep the best). *Carousel* = N slides
  that go together: each slide gets the whole brief plus "slide k of N, same style on every slide" (cover first,
  closing slide last); a `Slide 1: … Slide 2: …` list in the prompt gives each slide its own text and sets the count.
  Results carry `set`, `slide`, `of`; **▦ Make a carousel post** opens New post with them in order.
- **How many:** 1, 2, 4, any number (≤20), *As my prompt says* (the number written: "6 slides", "خمس صور", or the
  Slide list), or *Recommended* (PIX decides for its own designs; for OpenAI the prompt's number, else 5 slides for a
  carousel, or 4 / 2 / 1 tries for draft / standard / best).
- **View here:** clicking any image opens it big inside the dashboard (no new tab), with ← → / mouse wheel / swipe /
  thumbnails through the carousel, the new results or all images; Download, Use as guide, Make a carousel post; Esc closes.
- **Save together (projects):** 💾 *Save all as a project…* on new results, or ☐ *Select* in Your images (click order =
  save order). A **new project** is `my-projects/<name>/` with `01-…, 02-…` and `project.json` (prompts, model, slide);
  or **add to a project** (numbering continues), or a new project folder **anywhere on the computer** (folder window; an empty picked folder IS the project, a folder
  with files gets a `<name>` subfolder). New post → A post folder looks one level down if the folder only holds post folders.
  *Save each to a folder…* copies the picked images as they are. A project folder can become a post (New post → A post
  folder, plus a caption). Chat: `bps.py image project --id A,B,C --name "…" [--project my-projects/x]`, `bps.py image projects`.
- Options use plain words: shape square / tall / wide, quality draft / standard /
  best, and the model (from the key's live list; ★ = default, set in Settings →
  Keys → OpenAI → Image model, or "Keep these as my defaults").
- Results land in `.bps/images/` (with `index.json`: prompt, model, settings,
  guides). Each image offers Add to post (current draft: copied into its folder
  and the media list refreshed, recorded in history), Save to folder (the
  computer's own folder window, any folder), Save as… (the file manager's
  save window, any place and name), Edit, Use as guide, Again, Download,
  Delete (moved to `.bps/trash/images`).
- **Edit** changes one picture as the user describes and keeps the rest
  (sent to OpenAI's edits endpoint with high input fidelity, shape "auto" keeps
  the original proportions). Like ChatGPT, the user marks the picture with
  pins, boxes, paint strokes or loops (Surround), writes a note for each
  mark, and can work in full screen. The notes go in one request, each tied
  to its place; with "Only change the marked spots" (on by default) the
  dashboard also sends a mask made from the marks, then pastes only the
  marked areas of OpenAI's answer onto the original (soft edge, original
  size), so everything outside the marks is pixel-for-pixel unchanged.
  OpenAI's own full output is kept as `<name>-openai.png`. The source can be any gallery image or a picture
  from the computer ("Edit a picture from my computer" uploads it into
  `.bps/images/refs`). Edits are new gallery images; the original is untouched.
- Creating an image costs the user OpenAI credit; it never publishes anything.

From chat:
```bash
python3 "$SKILL/bin/bps.py" image gen --prompt "..." [--ref FILE ...] [--shape square|tall|wide] [--quality draft|standard|best] [--n 1-20] [--carousel] [--model ID]
python3 "$SKILL/bin/bps.py" image gen --edit FILE --prompt "what to change" [--quality ..] [--n 1-20]
python3 "$SKILL/bin/bps.py" image models | list | set --model ID [--shape ..] [--quality ..]
python3 "$SKILL/bin/bps.py" image copy --id IMAGE_ID [--to FOLDER]
python3 "$SKILL/bin/bps.py" image prompt --prompt "<improved prompt>" --note "<one line why>"
python3 "$SKILL/bin/bps.py" image models --refresh                   # ask OpenAI for its model list now
python3 "$SKILL/bin/bps.py" image claude --html F.html [--html G.html] --shape square|tall|wide|story --note "…"
```
- **Model list:** refreshed from OpenAI by itself once a day (background, when the image window opens); models the user hasn't
  seen yet are listed as `new` and shown as a notice (Try it / Make it my default / Got it).
- **Claude designs it** (second engine in the window): no OpenAI key or credit. The dashboard sends a `claude_image` request;
  you write HTML and render it (see the listening-loop table). Sizes: square 1080×1080, tall 1080×1350, wide 1920×1080,
  story 1080×1920. The HTML is kept in `.bps/images/claude/` so "Ask Claude to change" can edit it.
Show generated images to the user by path; run `image gen` only when the user asked for an image.

## Step 4: results, ideas, weekly review

- `bps.py report`: pull the post's analytics into the log. Summarise reach,
  saves, shares and follows versus the account's recent average.
- **Idea bank** (`.bps/ideas.json`, shown in Growth → Idea bank). Keep it useful without being asked:
  - **When:** refill it to **5 fresh ideas** (status `new`) after every publish, after every
    `report`, and whenever an `ideas_request` arrives (it may carry a `topic`).
  - **Format:** `[{"title","why","format","basedOn","hook","outline":[…],"cta","hashtags":[…],"bestTime","basis","status"}]`.
  - **Basis:** set `basis: "results"` when the idea comes from the user's top posts in `summary`
    (ranked by follows, then saves + shares), and say which post inspired it in `basedOn`.
    With too little data, use their keywords and topics and set `basis: "topics"`; the
    dashboard labels those "not based on results yet". Never invent metrics.
  - **Status:** the dashboard marks ideas `drafted` or `posted` and can drop them. Keep those
    marks, and don't re-suggest dropped ideas.
- Weekly: `bps.py weekly --lang ar|en` makes the one-page report (see "Growth tools"); in chat give the top 3 posts, what they
  share (`bps.py why`), and one thing to do more of.

## Reference

- `reference/platform-rules.md`: limits, where each comes from, and the verification date
- `reference/zernio-api.md`: the endpoints this skill uses
- `lib/checks.py → RULES`: the single place to update limits
