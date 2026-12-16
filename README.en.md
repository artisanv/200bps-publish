# 200BPS.ai | Publish

[العربية](README.md) · **English** · [English guide (PDF)](200bps-publish-README-en.pdf) · [Arabic guide (PDF)](200bps-publish-README-ar.pdf)

![200BPS.ai | Publish](media/splash.png)

**A free Claude Code plugin from [200BPS.ai](https://www.200bps.ai).** Point it at a folder with your caption and media.
It checks everything, scores the post, finds your best time from **your own** data, fits the caption to each network,
and publishes to **Instagram, LinkedIn, Facebook, TikTok, Snapchat, Threads, X and YouTube** through [Zernio](https://zernio.com), but only
after you type **go**. A live bilingual dashboard (English / Arabic) runs on your computer, with **PIX**, a 3D assistant
you can talk to.

> Built by Nasser Al-Ostath · [200bps.ai](https://www.200bps.ai) · [Instagram](https://www.instagram.com/200bps.ai/) · [LinkedIn](https://www.linkedin.com/in/nasser-al-ostath/)

## Install (plugin, recommended)

In Claude Code:

```
/plugin marketplace add artisanv/200bps-publish
/plugin install 200bps-publish@200bps
```

(On Claude Code 2.1.275 or later, one line does both: `/plugin install 200bps-publish --marketplace artisanv/200bps-publish`.)

Then **turn on auto-update** once, so you always get every new feature and fix (each update we push reaches you, even when the version number stays the same): `/plugin` → **Marketplaces** → **200bps** →
**Enable auto-update**. Restart Claude Code, open it in your posts folder and type:

```
/200bps-publish set me up
```

The dashboard opens by itself. Paste your Zernio API key in the **Connect Zernio** card. That's it.
Works on **Windows, Mac and Linux**: PIX checks for Python 3 first and offers to install it (and any missing helper) for your system, only after your yes.

**Update by hand:** `/plugin marketplace update 200bps`. **Remove:** `/plugin uninstall 200bps-publish@200bps`.

## From a skill to a plugin

200BPS Publish started as a **Claude Code skill**: a folder you unzipped into `.claude/skills/`. It grew into a full app
(a local web dashboard, a listener that wakes Claude when you click, background jobs, a 3D assistant), so from v1.20 it
ships as a **plugin**:

| | Skill (before) | Plugin (now) |
|---|---|---|
| Install | download a zip, unzip into `.claude/skills/` | two commands in Claude Code |
| Updates | download every new zip | automatic, every update we push (after you enable auto-update) |
| What's inside | the skill | the same skill, in `skills/200bps-publish/` |

The skill still works on its own: you can copy `skills/200bps-publish/` into your project's `.claude/skills/` folder
(or use the zip from [Releases](https://github.com/artisanv/200bps-publish/releases)). Your workspace data (`.env`,
`.bps/`) is never inside the plugin and is never touched by updates.

## See it

| | |
|---|---|
| ![The new look: Today](media/v2-today-en.png) | ![Six colour sets](media/v2-themes.png) |
| **The new look** (2.0): a side menu, a greeting you read like a sentence, the week as cards, and a rail with your next post and numbers. | **Six colour sets, easy on the eye** (2.0): Graphite, Ink, Olive night, Paper, Mist, Sand. Settings → Preferences → Colours. |
| ![The new splash](media/v2-splash-en.png) | ![The PIX line on a post](media/v2-line-en.png) |
| **The new splash** (2.0): a counter climbs to 200 and becomes the name, then the greeting, PIX and your day in one line. | **The PIX line acts on what you point at** (2.0): on a post it offers what you can do with that post; on a part of the app it explains it. |
| ![Choosing the colours](media/v2-colours-en.png) | ![Numbers and Stories](media/v2-people-en.png) |
| **The chooser** (2.0): click a set; light / dark comes back to the one you last used in each. | **Numbers on every post, and your Stories** (2.0): views, likes, saves, shares, each with its ID; Stories with Instagram's own numbers. |
| ![Waiting for your answer](media/notes-en.png) | ![Mark as handled](media/handled-en.png) |
| **Notes finish by themselves** (new in 1.25.2): a note PIX answered with a question says "Waiting for your answer", and closes when your answer is done. | **✓ Mark as handled** (new in 1.25.2): a failed post you already dealt with leaves "Needs attention". Nothing changes in Zernio. |
| ![Today in Simple](media/today-simple-en.png) | ![Today in Pro](media/today-pro-en.png) |
| **Today in Simple** (new in 1.25.1): what needs you, your days with posts, three big buttons. | **Today in Pro**: your numbers on top, an alert for free days, ★ the best hour on each free day, every tool. |
| ![People](media/people-en.png) | ![People, one person opened](media/people-open-en.png) |
| **👥 People** (new): everyone who left a trace, with their Instagram ID and their **profile picture** where Instagram shares one (new, 12 Dec), and each post's views next to the viewers you know by name. | **One person opened**: every comment and gift request, with its post and time. Instagram names no one who only looked. |
| ![Top fans](media/fans-en.png) | ![A person's page](media/person-en.png) |
| **⭐ Top fans** (new, 12 Dec): a fan score for every person, your stars, who went quiet, and who waits for your reply. | **👤 A person's page**: their whole history, the score with its reasons, and your own tags, note and customer mark. |
| ![Offers](media/offers-en.png) | ![Why it worked](media/why-en.png) |
| **💰 Offers**: each gift step by step, from views to customers, and which post brought each person. | **🔍 Why it worked**: your best posts against your weakest, only the clear differences. |
| ![Hook library](media/hooks-en.png) | ![Weekly report](media/weekly-en.png) |
| **🪝 Hook library**: your own first lines, best first. Keep, copy, or ask PIX for 5 like it. | **📄 Weekly report**: your week on one page, as a PDF in Arabic or English. |
| ![Series planner](media/series-en.png) | ![Threads, X and YouTube](media/networks-en.png) |
| **🧩 Series planner**: one idea, several posts with hooks and suggested days. A plan; nothing is scheduled. | **Threads, X and YouTube**: three more networks, each with its own settings. X says what a post costs. |
| ![Dashboard](media/dashboard.png) | ![Arabic](media/dashboard-ar.png) |
| **The dashboard**: a self-drawing growth curve, a live strip of your real numbers, PIX in the corner. | **Arabic**, right to left, all the way. |
| ![PIX moods](media/pix-moods-1.png) | ![PIX moods](media/pix-moods-2.png) |
| **PIX in 3D**, true to its model sheet: waving, pointing, celebrating, X-eyes shrug, thumbs-up, thinking, typing, peace. | High five, peekaboo, presenting, ideas, shy, determined, wink… |
| ![Chat with PIX](media/chat-with-pix.png) | ![Heatmap verdict](media/heatmap-verdict.png) |
| **Chat with PIX**: ask how anything works, or ask it to do things. Public actions still wait for your go. | **Heatmap verdict**: point at any hour: good, OK or weak, and for which format and network. |
| ![Post window](media/post-window.png) | ![Images](media/image-window.png) |
| **Posts**: play a Reel with sound inside the dashboard, with its results per network. | **Images**: OpenAI paints, or **PIX designs it** in code at the exact post size, free. |

## New in v2.0.1 (16 Dec 2026): fixes

A bug-fix release; nothing new to install:
- **Publishing no longer stands still for 10 minutes on "Uploading…".** If Zernio's file storage goes silent after the file arrived, the upload is tried again after 60 seconds at a new address (up to 3 times), and a big video on a slow line is never cut.
- **A new comment on an older post reaches the Inbox.** Every post with comments from the last 30 days is read; an older one costs nothing while its comment count is the same.
- **Conversations you opened stay opened**: they no longer come back as waiting after you reply to, ignore or label a comment.
- **A Story is not asked for a cover**, and its score is not marked down for having no caption.
- **The self-test no longer leaves CSV files in your Downloads folder.**
- "This page is out of date. Reload it" always arrives, instead of a network error.

## New in v2.0.0 (15 Dec 2026): a completely new look

- **🎨 "Deck, made calm".** Everything is where it was by name; the screen is new. On a wide screen the tabs are a **side menu** (left; right in Arabic) with your most-used tools under them (New post, Create an image, Batch schedule, Trial Reels, Settings) and **PIX** at the foot, saying your day in one line. Tablets keep the tabs on top, phones the bar at the bottom.
- **Today reads like a sentence.** "Good afternoon. 3 things need you." Each thing is a soft card with one button. The next 7 days are **seven cards with the posts' pictures** (a free day shows its ★ best hour in Pro), and a rail beside them shows the **next post with a countdown**, this week's numbers and every start.
- **Six colour sets, made easy on the eye.** Settings → Preferences → **Colours** (or Ctrl+K and the name): **Graphite**, **Ink**, **Olive night** (dark) and **Paper**, **Mist**, **Sand** (light). No pure black grounds, no pure white type, a softer lime on dark. The ☾ / ☀ button switches light and dark and comes back to the set you last used in each.
- **✨ A new splash.** About four seconds when the dashboard opens (a click skips it): 200 sparks race up the curve while a counter climbs to 200, the number becomes the name, then the greeting, PIX, and your day in one line. It wears your colour set.
- **🎯 The PIX line acts on what you point at.** Drag the line from PIX onto a **post, comment, conversation, person, idea or hook**: the box offers what you can do with exactly that one (view, ask PIX, move, copy, reply, their page…). On a **part of the app** it explains it and PIX can press it for you. Ask PIX anything about it underneath. PIX explains and does; it never changes the app itself.
- **🆔 IDs on everything.** Every comment, reply, message, mention, lead and person shows the person's **ID** and the **Post ID**, each with ⧉ to copy; the People and Leads CSV files carry them too.
- **♥ Likes, views and every count of a post, and your Stories** (Inbox → People). Each post shows views and likes; click it for reach, comments, saves and shares with its Post ID and Zernio ID. Every Story shows Instagram's own numbers (views, reach, replies, shares, follows, profile visits, link clicks). **Who** liked a post or viewed a Story is something Instagram gives no app: only the counts.
- **📄 The weekly report opens inside the dashboard**, fitted to the window, with Real size, Full screen, the PDF and the earlier weeks.
- **🪝 Hook library: ✨ Write 5 new hooks, and 💡 To idea bank.** The list is the first lines of your own published posts (never generated); now PIX can write five new ones on a topic, and any line can go to the idea bank.
- **Fixed:** a pill cut in half in the slim header, and People / Leads cards a little wider than a phone screen.

## New in v1.25.2 (14 Dec 2026)

- **✓ Notes finish by themselves.** When PIX answered your note with a question and you answered it, the first note could stay "working" in **Background jobs** long after everything was done, until someone closed it by hand. Now a note PIX answered with a question shows **Waiting for your answer** (it is your turn, so it is not a running job), and when PIX finishes your answer the first note is finished with it, all the way up a chain of questions. Notes left open by an older version clear by themselves after the update.
- **✓ Mark as handled, for a failed post you already dealt with.** A post that failed on one network stays "failed" in Zernio for good, also after you posted it again or decided to leave it. Open it (or its row in Posts → List) and press **✓ Mark as handled**: it stops showing as needing attention in Posts, Plan and Today, and shows as published when one network has it live. It is a mark on your computer only: nothing changes in Zernio, and **↩ Needs attention again** puts it back. From chat: `bps.py handled --post ID`.

## New in v1.25.1 (9 Dec 2026)

- **🖼 Profile pictures in People and Leads (added 12 Dec).** Inbox → **People**, a person's page and **Leads** now show each person's profile picture, the way Messages does. Instagram gives an app a picture **only for people who messaged you** (Meta's rule), so someone who only commented or asked for a gift keeps the round letter; a line in People says how many you have. LinkedIn and Facebook commenters come with their picture. Pictures are read once a day in the background and **saved on your computer** (`.bps/avatars`), because Instagram's own links stop working after a few days; nothing goes to any other service. Your switch: Settings → Preferences → **Show profile pictures**, or `bps.py people --pictures now|on|off|clear`.
- **⭐ Top fans, the fan score and "went quiet" (added 12 Dec).** In **Inbox → People** every person now has a **fan score** from 0 to 100: a plain sum of what they did (comments, replies, more than one post, a gift, opening the link, following, a DM thread, mentions), lowered when they have been away. **⭐ Top fans** = your 10 highest plus everyone you star with ☆. **😴 Went quiet** = people who mattered and did nothing for 30 days. **🔔 Waiting** = a top fan whose comment still waits: it also shows on **Today** and as one quiet notice, so you answer your best people first. The score is not Instagram's number and not a prediction; the person's page shows where every point came from.
- **👤 A person's page, with your own notes.** 👤 on any row: everything they did with its post and time, first and last seen, the post that brought them, the score and its reasons. Add **tags**, a **note**, a star, or **💰 became a customer** with the amount. All of it stays on this computer.
- **💌 Thank your top fans.** Pick the fans and PIX drafts a short personal thank-you for each: in the DM chat when Instagram still allows a message, else under their last comment. **Nothing is sent**; you press Send on each one.
- **💰 Offers: what each gift brought.** One row per DM gift: views → asked → got it → follow → opened the link → customers, with the rate of each step, and **which post brought each person** (the first post they touched). Customers and money are your own marks, because no app can see a sale that happens outside Instagram.
- **🔍 Why it worked · 📄 Weekly report · 🪝 Hook library · 🧩 Series planner** (a new row at the top of **Growth**). *Why it worked* compares your best posts with your weakest and lists only the clear differences (needs 8 posts; a pattern, not proof). *Weekly report* makes one page of your last 7 days as a **PDF, in Arabic or English**, on this computer. *Hook library* ranks your own first lines against your middle post; keep, copy, start a post with one, or ask PIX for 5 like it. *Series planner* turns one idea into 3 to 7 posts with hooks, points and suggested days (★ = one of your own best hours); it is a plan, nothing is scheduled.
- **Threads, X and YouTube.** Three more networks through Zernio. Threads: text, photos, carousels, video, one topic tag. X: text, photos or a video, who can reply; over 280 characters needs X Premium. YouTube: one video per post; vertical or square up to 3 minutes goes out as a **Short**, with title, visibility, tags and first comment. **X is paid per post** (X charges through Zernio about $0.015, or $0.20 with a link, and Zernio wants a payment method first): the dashboard says so before you connect and on every post.
- **👥 People: who is watching you (added 11 Dec).** Inbox → **People**. Instagram never tells any app who only looked at your profile or posts (no names, no IDs, only view counts), so this lists everyone who did something you can see: commented, replied, asked for a gift, has a DM thread with you or mentioned you. Each row: @username, name, **Instagram ID** (⧉ copies it), what they did, whether they follow you when that is known, and the posts they touched. **👁 What people watch** shows each post's views next to how many of those viewers you know by name; click a post to list them. Filter, search by name, ID or word, and **⬇ Download CSV**. It stays on your computer.
- **Today differs in Simple and Pro.** **Simple** is calm: what needs you, only the days that have posts (the free days in one row of **＋** buttons), and three big buttons: New post, Note to PIX, Point at something. **Pro** adds **your numbers** on top (followers; reach, engagement and new follows for 7 days with the change; DM gifts sent and how many opened the link), an alert when 3 or more days this week are free, **★ the best hour** next to each free day from your own results, and every tool.

## New in v1.25.0 (9 Dec 2026)

- **🏠 Today.** The dashboard now opens on what needs you, most urgent first, each with one button: a failed post, a post that isn't in Zernio yet, comments and messages waiting, Trial Reels at 3 days. Under it, your next 7 days (an empty day offers **＋ Plan a post**). Keys 1-6 switch tabs.
- **Simple or Pro.** Simple shows the everyday tools and hides the advanced ones; Pro shows everything. Nothing is switched off. New users start Simple.
- **🎯 Point and fix** (since 2.0: **the PIX line**, which acts on what you point at; see above). Drag from PIX to anything on the page, let go, write what should change. PIX gets your note with exactly what you pointed at.
- **🎯 Leads.** Inbox → **Leads**: everyone who asked for a DM gift: got it, follows you, opened the link. Filter, search, and **⬇ Download CSV**. It stays on your computer.
- **A calmer screen.** The big header shows on your first visit of the day, then folds into a slim strip: "2 things need you · next post …" (click it for Today) and your live numbers. On a phone the listening light is a dot on the logo.

## New in v1.24.0 (8 Dec 2026)

- **👤 Profile.** Posts → **Profile**: your account as people see it. Every live post, newest first, with likes, comments and views, your live Stories on top, and posts made outside the app included. Click a post to read its comments as a conversation, **reply**, write **a comment of your own**, hide or delete one, and **like**.
- **⚡ Interactions.** Inbox → **Interactions**: one list of everything people did, newest first: comments, replies, messages waiting for you, and mentions. Read **on demand** (when you open it, or **Check now**), never in the background. Click a row to act on it.
- **Unread numbers that mean something.** A conversation shows a number only when the other person wrote last. Open a conversation and its number goes (on your dashboard only; they don't see "Seen" until you press Mark as read). Threads you already answered in Instagram no longer show 27 "unread". Long names no longer run under the time.

## New in v1.23.1 (8 Dec 2026)

- **🚀 Fast refreshes.** The dashboard keeps what Zernio already told it and asks again only for what can have changed. After you schedule, move or cancel a post, it updates in about 5 seconds instead of a minute (7 requests instead of 57 on our account). Posts, accounts and comment counts are always read fresh; **Refresh from Zernio** reads your numbers again right away.
- **One refresh at a time.** The dashboard and a terminal command no longer refresh together and compete: the second waits and uses the first one's result.
- **A smarter traffic limit.** Background reads follow Zernio's own "requests left this minute" counter and always leave room for your clicks.

## New in v1.23.0 (8 Dec 2026)

- **✉ Direct messages.** Inbox → **Messages**: read your Instagram and Facebook DMs and reply. Reading is private (no "Seen" until you press **Mark as read**). PIX can draft a reply; only you send it.
- **⭕ Stories.** Post a new photo or video as an Instagram Story, or send any scheduled or published post to your Story: **Story…** → tick the slides → with the post, at a time, or now → type go. (Stickers, GIFs and links are added only in the Instagram app: Instagram's rule for every app.)
- **🧪 Trial Reel tracker.** See every live Trial Reel with its days and views, and **Make it a regular Reel**: share it in Instagram in one click, or post it again from here as a normal Reel.
- **Faster, calmer background.** Nothing spins for ever: every background job has a time limit and really stops. Your clicks always go before background refreshes, and the open dashboard uses almost no CPU when nothing changed.

## New in v1.22.2 (5 Dec 2026)

- **A cover in a photo post is the first slide.** In a folder with no video (a comic, a carousel), `cover.png` / `cover.jpg` is now slide 1; before, it was taken as a Reel cover and left out. Reloading a post also forgets an old cover whose file is gone.
- **Fix on "No first comment" suggests a first comment.** PIX writes one short question and sets it after your yes; it no longer rewrites your captions.
- **Plan this day:** pressing **Send to PIX** with no folder now says what to do: type a post folder, or press **Use this slot** to schedule the open post.

## New in v1.22.1 (5 Dec 2026)

- **Works on Windows, Mac and Linux.** Fixed a crash when publishing on Windows, plus Arabic text, the dashboard's self-restart and time zones on Windows. The self-test runs on real Windows, Mac and Linux machines at every change, every check included (the browser and Reel checks too; none skipped).
- **Python 3 is checked first.** No Python 3? PIX tells you and offers to install it (Windows: winget, Mac: brew, Linux: apt). **Settings → Readiness** gives every missing helper (ffmpeg, Chrome, time-zone data) with the install command for your system. PIX installs only after your yes.

## New in v1.22.0 (5 Dec 2026)

- **Sort the Posts tab by date:** 📅 **Post date** (when a post goes out, or went out) or 🆕 **Date created** (when the post was made), **↓ Newest first** or **↑ Oldest first**. Each card shows the date it's sorted by; it works with every filter and is remembered.

## New in v1.21.1 (26 Nov 2026)

- **Connecting a 3rd account tells you why it can't:** Zernio connects 2 accounts until you add a payment method in your Zernio account. Instead of a blank tab and a vanishing message, a window now explains it (Zernio's rule, not the dashboard's), with **Open Zernio ↗** and **Try again**; Settings → Accounts shows **2 of 2 accounts used**.

## New in v1.21.0 (25 Nov 2026)

With auto-update on, this reaches you by itself; by hand: `/plugin marketplace update 200bps`. From now on the dashboard also tells you when a new version is out.

- **A new version? The dashboard tells you:** once a day it checks GitHub (nothing about you is sent) and, when a newer 200bps Publish is out, a card at the top shows what's new and the exact command for your install, with **Copy**. **Later** hides it; **Ctrl+K → Check for updates now** asks at once; Settings → Preferences turns it off.
- **📥 Incoming posts (from Content OS and other apps):** when another app sends several posts at once, none gets lost. A **📥** button in the top bar counts the ones not scheduled yet and lists every post that arrived, in order, each marked New, Open now, Seen, Fix first or ✓ Scheduled, with its time. Open any of them, step through with **Next post →** (or ‹ Previous / Next › on the Post tab), and **Schedule all** at their own times with one typed **go**. Chat: `bps.py incoming`; other apps: `bps.py analyze FOLDER --from "Content OS"`.
- **Post folders get a real name:** a post from an app's `output/instagram` folder is copied into `my-posts/` under the first words of its caption, not as `instagram`, `instagram-2`…
- **PIX changes the exact post you asked about:** keep clicking around while PIX works. Every edit command takes `--plan ID` and never switches the post open in the dashboard, and a caption fix you approve lands on the post it was made for.
- **Fixed:** a post folder from outside your project (such as a Content OS job) made the image window fail to open. And a dashboard link can open a tab directly (`?view=post`).

## New in v1.20.2 (one Inbox fix, 19 Nov 2026)

A bug came with v1.20.1 and is fixed.

- **Your own replies no longer show as comments waiting for you:** Instagram threads sometimes reach the Inbox without the name of who wrote each reply, your own replies included, and v1.20.1 listed those as other people's (after a day of replying, the Inbox said 69 waiting; 56 were our own replies). The Inbox now asks who wrote each nameless reply, once, and remembers it: your replies never show, and other people's show with their name.
- **Handled stays handled, and the refresh is faster:** comments marked "got the gift and follows you" no longer come back to Waiting, and comments you already dealt with are not checked against your DMs again.

## New in v1.20.1 (two Inbox fixes, 18 Nov 2026)

Did a reply show in your Instagram notifications but never in the dashboard's Inbox? There were two causes, and both are fixed. With auto-update on, the fix reaches you by itself; by hand: `/plugin marketplace update 200bps`.

- **↳ Replies inside a comment thread show in the Inbox.** The Inbox listed only top-level comments. When someone answered under a comment (for example after you replied to them), nothing appeared. Now each such reply is its own Inbox item, with a line above it, **↳ Reply to @name**, plus the comment it answers. You can reply, send the gift, label, hide or delete it like any comment. A reply written after your last answer in that thread waits for you; one you answered afterwards (a reply in the same thread, or an @mention) moves to Handled by itself.
- **Every comment of a post is read.** Only the newest 100 comments of a post were read. On a busy post (a Reel with over 900 comments) the older comments dropped out of the Inbox, together with their labels. The Inbox now reads every comment of a post. Safety limit: 2,000 per post; the Inbox says so on a post that passes it. A busy post also no longer leaves the Inbox after a week: the Inbox now covers posts from the last 30 days (the 10 newest with comments, plus the 5 busiest older ones).

Both are explained in the dashboard's hover tips and Guide, in English and Arabic.

## New in v1.20.0 (the big one)

- **🧪 3-day Trial Reel reminder:** Instagram shares a Trial Reel with your followers only if it does well in its first 72 hours, and no app can share it later. So 3 days after a Trial Reel goes live, a card at the top of the dashboard reminds you: open it in Instagram → ··· → Share to followers (it keeps its views), then press **I shared it** or **Keep it a trial**. Turn it off in Settings.
- **🎁 Hide gift received in the Inbox:** one button takes everyone who already got your gift by DM out of the Inbox list, so you see only what still needs you. **↩ Hide replied** does the same for comments you already answered (here or in the Instagram app). Local only: nothing changes on Instagram. Press again to bring them back.
- **Commented twice? The Inbox knows who already got the gift:** people often write a kind comment or a misspelled keyword, then the right keyword. The gift goes out once and the other comment used to stay waiting. Each refresh now reads their DM thread: gift received **and** they follow you → that comment moves to Handled by itself (**✓ Got the gift by DM · follows you**) and hides with 🎁 Hide gift received. Gift received but the follow can't be confirmed → it stays in Waiting with **🎁 Got the gift by DM** and **Follow not confirmed** (Instagram only tells an app whether someone follows after they have messaged you), so you decide.
- **📊 Followers per day, week or month:** every Followers chart in Growth now switches between **Total**, **Daily**, **Weekly** and **Monthly**. The bars show how many followers you gained in each period, with your average, your best period and the latest one. Your choice is remembered.
- **🎠 Create a whole carousel, not just one image:** in Create an image pick **One image** (several tries, keep
  the best) or **Carousel** (slides in one style, in order). Any count: **Any number** up to 20, **As my prompt
  says**, or PIX's **Recommended**. One click: **▦ Make a carousel post**.
- **🖼 Scroll through your images inside Publish:** click any image to open it big in the dashboard (no new
  tab) and scroll the carousel or all your images with the arrows, the mouse wheel or a swipe.
- **💾 Save images as a project:** save a carousel or any images you pick into one project folder, in order
  (01, 02 …): a new project, an existing one, or anywhere on your computer; or each image on its own. An empty folder you pick becomes the project, and one click makes a post from it.
- **Caption fixes give one version per network**, and the Instagram-only DM gift (follow first, comment the word,
  link by DM) is respected in every caption.
- **Every format, per network** (Reel, Trial Reel, Story, Poll, Repost, Spotlight…) and **💬 a small PIX chat
  next to any post**; Trial Reel changes only the Reel you chose.
- **Plan at a glance.** Each post shows its type, time and networks (grouped per network for many accounts), with
  filters; click a day to see every post and reschedule, edit or trial it in one click.
- **🧪 Trial Reels for waiting Reels.** Turn any scheduled Instagram Reel into a Trial Reel, with advice from your
  own results and Instagram's rules; PIX helps. Plan shows every network of each post as its own badge.
- **🌍 Audience per account.** Each account's own Growth page shows where its followers are (Instagram, Facebook
  Pages, LinkedIn company pages). The idea bank now shows on every Growth tab.
- **🧪 Trial Reel switch.** Tick Trial Reel on any Instagram Reel (Network settings) to show it to non-followers
  first, then pick what happens after: Automatic (shared to your followers if it does well) or Manual. New Reels
  start with Trial off; set your default in Settings.
- **PIX, your assistant, in 3D.** A live 3D model built from the PIX model sheet (screen, mint border, lime eyes, the
  back with screws and the 200BPS.AI mark, cel-shaded cartoon gloves). It follows your mouse, blinks, does a different
  trick each time you hover (wave, peekaboo, high five, wink, peace, a full spin, cheer), gets shy if you wiggle the mouse
  over it, and acts out what's happening: listening, typing while it works, "…" while it thinks, thumbs-up when done,
  X-eyes shrug when something failed, asleep when Claude Code is closed.
- **Talk to PIX.** "Note to PIX" (press **N** anywhere, or drop files anywhere on the page). PIX knows every feature and
  can do anything the app does from the chat. Nothing public happens without your yes or a typed **go**.
- **A new look:** 200bps Brand System v2, a 2.6-second splash, the curve, the evidence ticker, soft geometry, purposeful motion.
- **✦ PIX designs it:** a second image engine: designs in code (carousel slides, quote cards, charts) at the exact post size. Free.
- **New OpenAI image models show up by themselves** (checked daily, with a "try it / make it default" notice).
- **Heatmap verdict**, **■ Stop** anything running, **⊘ Ignore** comments, **Post to** switches per network,
  **▶ play videos with sound** with their results, **1-5** to switch tabs, folded passed checks.
- **✨ Fit it for every network:** one caption, rewritten for each network's rules, with the score change.

## New in v1.19.0

- **🅰🅱 Test two hooks:** one Reel, two first lines (or covers), posted as Instagram Trial Reels to non-followers only. After 48 hours, compare skip rate and watch time and share the winner to your followers.

## New in v1.18.0

- **LinkedIn polls:** a question, 2-4 choices and how long it stays open, with a live preview. No media needed.
- **LinkedIn reposts:** paste a LinkedIn post link; your caption becomes your comment above it.
- **Text posts:** New post works with just a caption (LinkedIn and Facebook).
- **See your poll** before scheduling (Preview) and after (Posts / Plan): the poll card, time left, LinkedIn's numbers, and a link to the votes.
- **♻ Recycle your best posts:** Zernio re-posts a top post every few weeks or months with fresh hooks Claude writes. Starts only after a typed go; stop any time.
- **Since v1.16:** turn networks on or off per post, post to several accounts on one network, copy & paste posts in Plan, one dashboard per network with its own goal, archives (.zip, .7z, .rar) as posts, PDF to LinkedIn + photos to the rest in one post, Claude drafts your comment replies, the gift funnel, Inbox knows what you did in the Instagram app, Reels up to 15 minutes.

## New in v1.16.0

- **Facebook, TikTok and Snapchat.** Connect them like Instagram and LinkedIn. A post goes to every network that can show it, and the rest are skipped with the reason. Facebook: Feed post, Reel or Story, first comment, save as a Facebook draft, pick the Page. TikTok: who can see it, comments/duets/stitches, promotional and AI labels, send to your TikTok inbox as a draft, and TikTok's required "I previewed it and agree" (yours only, asked again after any change). Snapchat: Story, Saved story or Spotlight.
- **New post in 4 steps:** media & caption → check & improve (Claude's fixes appear right there) → time → review & schedule.
- **Edit images like ChatGPT:** pin, box, paint or circle the spots to change, a note for each, full screen. Only the marked spots change; everything else stays pixel-for-pixel. Edit any picture from your computer, and save with your own file manager.
- **Plan in Month, Week or Day.** Drag a post to move it, click or drag an empty time to plan one, edit a scheduled caption.
- **Inbox:** every comment with its post and the post's gift; reply, send the gift privately, hide, delete, label.
- **Notes to Claude show live status** (got it → working → done), a notice when Claude finishes, and an **Activity** bell with everything.
- **A gift you can read at a glance:** one sentence plus a live storyboard of what people will see.
- **Idea bank tools** (select, delete with undo, edit, add, save as .md or .json, load), a **full post viewer** (every slide, the full video, the PDF) and **color-blind mode**.

See [CHANGELOG.md](CHANGELOG.md) for the full list.

## What it does

- **Connect accounts from the dashboard.** Instagram, LinkedIn, Facebook, TikTok
  and Snapchat: press Connect, approve on the network's own site, and it's ready to
  post. Your password never touches the skill.
- **Readiness check.** Confirms Python, ffprobe (optional), your `.env` key, your
  Zernio connection, your linked accounts and the add-ons. Anything missing, it
  asks for.
- **Setup wizard, once.** Covers your accounts, search keywords, words you must
  never use, blocked hashtags, a follower goal, Trial Reels, location, LinkedIn
  personal or company, and DM ice breakers.
- **Post checks.** Caption length, the hook before "more", a search keyword in
  the first line, a closing question, **hashtag caps (5 on Instagram and
  LinkedIn)**, restricted wording, and media specs (read-only). Zernio's
  validator runs as a second check before anything is sent.
- **Post score from 0 to 100,** with the tips that raise it.
- **Fixes per network.** "Ask PIX to fix" on any check writes one caption per network (Instagram in its style, LinkedIn in
  its own) and shows them side by side: use all, some, edit, or none.
- **Best time for each day, with evidence.** Each weekday's peak hours come
  with the number of posts behind them, the lift vs your average and a
  confidence level. They're adjusted for where your audience lives (their time
  zones). When there isn't enough data, it says so instead of guessing.
- **Posts tab: see what really happened.** A thumbnail grid (or a list). Every post in your Zernio account
  (draft, scheduled, publishing, published, partly published, failed), plus
  local drafts not uploaded yet. It shows per-platform status, links to the live
  post, error messages and filters, with a "Refresh from Zernio" button.
- **Batch schedule.** Pick several post folders (from this folder, or with **Browse…**,
  which opens your computer's own folder picker; outside folders are copied into `my-posts/`), let it fill
  each post's time from your own best-time data (or one fixed time, every day /
  every 2 days / chosen weekdays), drag to reorder, then type **go** once. Every
  post is created in Zernio as scheduled, with live progress.
- **Cancel anything, anywhere.** From a post's details, the calendar, the Post
  tab, the batch results or Ctrl+K. Scheduled posts are removed from Zernio
  before they go out (your draft stays, so you can reschedule). Published posts
  are removed where the network allows it; Instagram posts are deleted in the
  Instagram app. You type **cancel** to confirm.
- **Plan at a glance.** Every post shows what it is on each network (▶ Reel, ▣ Carousel, ☰ Poll, ⭕ Story…), its time and
  one badge per network (IG·3 = 3 accounts; ✓ live, outline waiting, ! failed). "Show only" chips for a network or an
  account; month, week or day view.
- **Click a day** for a card per post with every action: View, Networks, Reschedule, Edit caption, Trial Reel, Copy, Cancel.
  Right-click any post in Plan or Posts for the same actions.
- **Reschedule** to any day and minute, or a quick pick (+1 day, +1 week, your best hours); From → To shows the full day
  name and date. You type **move**.
- **🧪 Trial Reels.** Switch Trial on for any Reel (non-followers first) and pick Automatic or Manual after the trial. The
  🧪 Trial Reels window lists every Reel not live yet with what your own results say (trial vs normal) and what Instagram
  says, plus Ask PIX. From one post it changes only that Reel. Trials show 🧪 and a dashed outline in Plan and a chip in Posts.
- **New post, anytime.** Clear the Post tab to start fresh. Nothing is deleted;
  earlier drafts wait under Posts → Not uploaded.
- **Undo anything before you publish.** Use ↺ on each step, or revert any
  single change from the Changes timeline.
- **Growth settings per post:**
  - Instagram: Trial Reels, custom Reel cover, location, first comment, collaborators
  - LinkedIn: document title and company page
- **DM gifts (Instagram only), only with your permission.** People follow you, comment your word (e.g. *skill*), and the
  link comes in their DMs; the follow is checked inside the DM. On LinkedIn and Facebook the link goes right in the
  caption with a follow line and a question; TikTok and Snapchat say "link in bio". Checks warn if a caption gets it wrong.
- **Audience per account.** Where each account's followers are: countries, cities, ages, gender and their clocks
  (Instagram), countries and cities (Facebook Pages), industry and job (LinkedIn company pages).
- **💬 Ask PIX about one post.** A small chat pops up right next to the post; PIX knows which post you mean and answers there.
- **Caption fixes you approve.** When a check fails, click it (or let Claude
  notice). Claude writes a fix and shows a before/after with the score change.
  You can approve, edit or reject it, and your original is always backed up.
- **Reel covers.** Pick a frame from the video, use your own image, or let
  Claude design one in your brand. You see it in the profile-grid crop before posting.
- **Pop-up decisions.** When Claude needs you, a pop-up asks. You can answer
  there or in the chat, and the first answer wins.
- **One-click publish, verified.** Press **Publish**, type **go**, and the
  dashboard uploads the post to Zernio, then reads it back from your Zernio
  account to prove it's there (status, time, links).
- **Dashboard in Arabic and English:**
  - the post preview and plan
  - growth KPIs, the follower curve (or followers gained per day, week or month) and your goal ring
  - top posts, an engagement heatmap and audience data
  - calendar, comments waiting, automations and ice breakers
  - an idea bank on every Growth tab that refills after every post ("Get ideas" anytime); click an idea for its hook, outline and call to action
  - your posting streak and what changed since your last visit
  - a journey bar (Check → Cover → Time → Gift → Go) with one "Next step" button
  - a Plan tab: click any calendar day or heatmap hour to schedule, move or plan a post
  - a command bar (Ctrl/⌘ + K), light/dark mode, and 12h/24h time
  - hover tips: rest the mouse on anything for a short explanation, and a full feature guide in Settings → About (or Ctrl+K → Guide)
  - a quiet animated background of the 200bps.ai mark and name that follows your mouse with depth (off with "reduce motion")

The dashboard opens by itself whenever the skill runs, and works on any screen
size: phone, tablet or desktop, in light or dark mode.

Nothing is published, scheduled or automated until you approve it.

## Requirements

**You need**

- [Claude Code](https://claude.com/claude-code): the plugin runs inside it.
- **Windows, Mac or Linux with Python 3.9 or newer.** No `pip install`, nothing else to set up. On the first run PIX looks for Python
  and offers to install it (only after your yes): Windows `winget install -e --id Python.Python.3.12`, Mac `brew install python`,
  Linux `sudo apt install python3`.
- A [Zernio](https://zernio.com) account and API key, with your accounts connected
  (Instagram: a Business or Creator account; Facebook: a Page; Snapchat: a Public Profile).
  - The **Analytics** add-on powers best time, insights and the dashboard numbers.
  - The **Inbox** add-on powers comments, messages and DM gifts.
- **A browser** for the dashboard (Chrome, Edge, Firefox or Safari). It opens on your own computer (`127.0.0.1`).

**Optional helpers.** Readiness in the dashboard lists what is missing with the exact command for your computer; nothing is installed without your yes.

| Helper | What it adds | Install |
|---|---|---|
| `ffmpeg` + `ffprobe` | video checks, a Reel cover from a frame | Windows `winget install -e --id Gyan.FFmpeg` · Mac `brew install ffmpeg` · Linux `sudo apt install ffmpeg` |
| Chrome or Chromium | designed covers, "PIX designs it" images, the weekly report as a PDF | Windows `winget install -e --id Google.Chrome` · Mac `brew install --cask google-chrome` · Linux `sudo apt install chromium` |
| `tzdata` (Windows only) | time zones | `python -m pip install tzdata` |
| An OpenAI API key | Create an image with gpt-image (PIX's own designs need no key) | Settings → Keys → OpenAI |
| Node.js + `puppeteer-core` | only the self-test's browser checks; not needed to use the plugin | `npm i puppeteer-core` |

**What it talks to:** Zernio (your posts and numbers), Google Fonts (the dashboard's typefaces; offline it uses your system fonts),
GitHub once a day for the new-version notice (Settings → Preferences turns it off), and OpenAI only when you create an image with it.

**2.0.0 adds no new dependency.** The new look, the six colour sets, the splash and the PIX line are all inside the plugin.

**Coming from 1.x?** Nothing to move and nothing to set up again: your posts, keys, settings and notes stay in your folder.
As a plugin: `/plugin marketplace update 200bps`, then `/reload-plugins` (with auto-update on it arrives by itself). From a zip: unzip the new
one over the old folder. A running dashboard restarts itself on the same address and opens in the new look; choose a colour set in
Settings → Preferences → **Colours**.

## API keys: what you need and how to set them up

The skill needs **one key: your Zernio API key**. It connects the skill to your accounts and publishes for you.

**1. Get the key**

1. Sign up at [zernio.com](https://zernio.com).
2. Connect your accounts: **Instagram** (must be a **Business or Creator** account) and **LinkedIn**, plus, if you like, **Facebook** (a Page), **TikTok** and **Snapchat** (a Public Profile).
3. Go to **Settings → API keys**, create a new key and copy it.
4. Optional but recommended: turn on the **Analytics** add-on (best time, dashboard numbers) and the **Inbox** add-on (comments, DM gifts).

**2. Save it in the skill (two ways)**

- **Easiest, from the dashboard:** run `/200bps-publish set me up`, paste the key into the **Connect Zernio** card (or **Settings → Keys**) and press **Save**. It's tested right away and shown masked from then on.
- **By hand, in `.env`:** in your working folder (**not** inside the skill folder), copy `.env.example` to `.env` and paste the key after the `=`:

```bash
# my-posts/.env   ← your working folder, never the skill folder
ZERNIO_API_KEY=<your-key>
```

**3. Check it works**

In the dashboard press **Test** next to the key; you'll see **✓ Connected** and your account count. Or ask Claude to run `bps.py doctor` for the full readiness check.

> Never put a key in a chat, a commit or a screenshot. It lives only in `.env`, readable only by you, and `.gitignore` keeps it out of git. If it leaks, revoke it in Zernio and create a new one.

## Install (try it in a test folder)

**Option 1: release zip.** Download the latest `200bps-publish-vX.Y.Z.zip` from
[Releases](https://github.com/artisanv/200bps-publish/releases), then:

```bash
mkdir my-posts && cd my-posts
mkdir -p .claude/skills
unzip ~/Downloads/200bps-publish-v2.0.1.zip -d .claude/skills/
claude
```

**Option 2: clone from GitHub.**

```bash
mkdir my-posts && cd my-posts
mkdir -p .claude/skills
git clone https://github.com/artisanv/200bps-publish .claude/skills/200bps-publish
claude
```

The folder must be named `200bps-publish` inside `.claude/skills/`.

Then in Claude Code:

```
/200bps-publish set me up
```

The dashboard opens with a **Connect Zernio** card. Paste your Zernio API key
there and press **Save**; it's tested right away. Keys are stored only in the
`.env` file in your folder, with owner-only permissions, and are never shown in
full again. You can add other API keys under **Settings → Keys**. Never paste a
key into the chat.

## Use

Make one folder per post:

```
posts/agent-anatomy/
  caption.txt              main caption (required)
  caption.linkedin.txt     optional per-platform version
  01.jpg 02.jpg …          media, posted in name order (or one .mp4 for a Reel, or a .pdf for LinkedIn)
  cover.jpg                optional Reel cover, 1080x1920 (no video in the folder: it is the first slide)
```

```
/200bps-publish posts/agent-anatomy
```

Other things you can ask for:
- "open my dashboard"
- "report on my last post"
- "give me post ideas"
- "set my ice breakers"

## Privacy and safety

- Your keys stay in your own `.env`. They are never written into the skill or
  shown in full in the dashboard, and they go only to their own service:
  the Zernio key to `zernio.com`, the OpenAI key (optional, for images) to
  `api.openai.com`.
- The dashboard runs only on `127.0.0.1`. It publishes, schedules, moves or
  deletes only after you type the confirm word (go, move, edit, cancel, delete).
- TikTok's consent is always yours: Claude can't give it for you.
- `tools/secret_scan.py` runs before every release build (`tools/package.py`).

## Self-test

```bash
python3 <skill>/bin/bps.py selftest           # 200 checks
python3 <skill>/bin/bps.py selftest --quick   # skip the browser checks
python3 <skill>/bin/bps.py selftest --strict  # fail if any check was skipped (Chrome, Node or ffmpeg missing)
```

It runs the real plugin (CLI, dashboard server, dashboard page) against a **fake Zernio on your own computer**,
in a throwaway folder. It never reads your workspace or keys and never contacts Zernio. It checks:
- the full publish flow;
- that nothing goes out without your confirm word, and nothing goes out twice;
- the DM gift;
- that other websites can't use the dashboard;
- the caption and best-time rules;
- every dashboard tab, in a real browser (needs Node + Chrome; otherwise skipped).

**Updates apply by themselves:** a running dashboard notices new plugin code, waits until nothing is in progress,
and restarts itself on the same address; open pages reload. No need to close and reopen it.

## License

The code is MIT. The 200BPS.ai name, mark and visual identity are not; see
[BRAND.md](BRAND.md). Please keep the "Built by 200BPS.ai" credit.
