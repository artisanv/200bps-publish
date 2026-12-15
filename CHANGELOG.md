# Changelog

## 2.0.0 (2026-12-15)
- **A completely new look: "Deck, made calm".** Everything the dashboard did before is still there, in the same places by name; what changed is how it looks and how the screen is laid out.
  - **A side menu on wide screens.** The tabs (Today, Post, Posts, Plan, Growth, Inbox) sit in a menu on the left, on the right in Arabic. Under them are the tools you reach for most (New post, Create an image, Batch schedule, Trial Reels, Settings), and at the foot **PIX** says your day in one line and whether it is listening; click PIX to write to it. Tablets keep the row of tabs on top and phones keep the bar at the bottom.
  - **Today reads like a sentence.** "Good afternoon. 3 things need you." with the part that matters marked in lime, and one line under it with your next post. Each thing that needs you is its own soft card with one button.
  - **The week as cards.** The next 7 days are seven columns; each post is a card with its picture, time and networks, today is outlined in lime, and a free day is a dashed box with **＋ Plan a post** and, in Pro, its ★ best hour from your own results.
  - **A rail beside the list** (wide screens): the **next post** with a countdown ("27 h 44 min"; click it to open the post), this week's numbers (Pro) and every start. On smaller screens the same blocks stack in the old order.
  - **Six colour sets, made easy on the eye** (Settings → Preferences → **Colours**, or Ctrl+K and the set's name): **Graphite** (neutral warm grey, the default dark), **Ink** (a hint of deep blue), **Olive night** (a hint of green from the brand lime), **Paper** (warm off-white, the default light), **Mist** (cool soft grey) and **Sand** (warmer cream). None uses pure black as a ground or pure white as type; surfaces are told apart by soft steps of lightness, and the lime is a little softer on the dark sets. The ☾ / ☀ button still switches light and dark, and comes back to the set you last used in each. The choice is kept in this browser and is there before the page draws, so nothing flashes.
  - Softer shapes everywhere: rounder cards with a light shadow, a serif voice for the greeting and the big numbers (Cairo in Arabic).
  - **A new splash.** The dashboard opens with about four seconds of motion (a click skips it): 200 sparks race up the curve while a counter climbs to 200, the number becomes "200BPS.ai Publish", then the greeting appears, the lime marker sweeps across "Let's publish.", PIX pops up, and one line tells you your day (what needs you · your next post). It wears your colour set; with "reduce motion" on, it shows the last frame briefly instead.
  - Nothing was removed: the big header still opens on the first visit of the day and folds into the slim strip, Simple / Pro, the floating PIX and every window work as before.
- **🎯 The PIX line now acts on what you point at** (it was "point and fix"). Drag the line from PIX onto anything, or press Point at something and click it:
  - On a **post, a comment, a conversation, a person, an idea, a hook or a Story**, the box says what it is and offers what you can do with exactly that one. A post: View, Ask PIX, Networks, Reschedule, Edit caption, Trial Reel, Story, Copy, Cancel. A comment: Reply, Send the gift, Hide, Ignore, the person's page. A person: their page, star. A hook or an idea: its own buttons.
  - On a **part of the app** (a tab, a button, a number), it explains it in one line (its hover tip) and PIX can press it for you.
  - Under it, **ask PIX about it** or say what to do with it. Your note goes with exactly what you pointed at: its kind, its ID and one line about it, so PIX works on that post, comment or person and not on "whatever is open".
  - PIX explains and does things for you; **it never changes the app itself** from the line. Anything that goes public still needs your own yes or typed word, as everywhere.
- **🆔 IDs on everything.** Every comment, reply, message, mention, lead and person shows the person's **ID** and the **Post ID** next to it, each with ⧉ to copy: Inbox → Comments, Messages (the list and the open chat), Interactions, Leads, People, a person's page, and a post's conversation in Profile. The People CSV has a new last column `post_ids` and the Leads CSV a new last column `instagram_id` (written as `id:…`, so a spreadsheet can't round them).
- **♥ Likes, views and every count of a post** (Inbox → People → What people watch). Each post shows its views and likes; click it for views, reach, likes, comments, saves and shares, with the network's Post ID and the Zernio ID. Every published post is listed, not only the ones with comments. These are counts: no network tells an app WHO liked, saved, shared or viewed.
- **⭕ Stories with Instagram's own numbers** (same place). Every Story, the ended ones too: views, reach, replies, shares, follows, profile visits and link clicks, with its Story ID. Who viewed a Story is shown only in the Instagram app (for 48 hours); a reply to a Story arrives in Messages. One request, kept 15 minutes. From chat: `bps.py people` now returns `stories` and each post's counts.
- **📄 The weekly report opens inside the dashboard.** Growth → Weekly report shows the page right in the window, fitted to it, with 🔍 Real size, ⛶ Full screen, ⬇ Download the PDF and Open in a new tab. Earlier weeks stay in a list (`bps.py weekly --list`).
- **🪝 Hook library: ✨ Write 5 new hooks, and 💡 To idea bank.** The list was never generated: each line is the first line of one of your published posts, ranked by its views; the window now says so. A box on top asks PIX for 5 new hooks, about a topic if you give one. 💡 on any line (yours, kept, or from PIX) adds it to the idea bank as a new idea; a line from a post carries that post's own result. `bps.py hooks idea --text "…"`.
- **Fixed: a pill in the slim header was cut in half** ("+0 follo…") next to the numbers ticker. A pill now shows whole or not at all. Also fixed: on a phone the People and Leads cards were a little wider than the screen.
- Explained in: hover tips and the Guide (English and Arabic), SKILL.md, both READMEs, both PDF guides, PROMO/FEATURES_ALL.md.
- Fixed: PIX's question pop-up printed the word "null" under the question when the message had no **Open it** button (and twice when it had no answer buttons either).
- Fixed: a window that opened just as you pressed Ctrl+K took the keyboard away from the command bar a moment later, so what you typed was lost. The bar keeps the keyboard now (found by the Windows and Linux test machines).
- Fixed: the PIX line started from a corner of the window, not from PIX. It showed most in Arabic and on a phone, where PIX sits on the other side. The line leaves PIX itself now, wherever PIX is.
- Fixed: on Today, a free day's ★ best hour was written on one long line and ran over the next day's card. It wraps inside its own box now.
- Fixed: publishing could fail with "502 upload_failed" when Zernio's file storage was out for a few seconds. An upload is now tried up to 3 times before it reports an error; a real refusal is reported at once.
- Fixed: the window PIX prepares for you (**Open it** → Copy → Paste) could not say "post this Trial Reel again as a normal Reel" or come with **Also copy the gift** ticked. PIX can now prepare both when you asked for them; you still check the window and type go, and without your ask the gift box stays unticked.
- Requirements: nothing new. The READMEs and both PDFs now list every optional helper (ffmpeg, Chrome, tzdata on Windows, an OpenAI key, Node for the self-test) with what it adds and the install command for Windows, Mac and Linux, what the plugin talks to, and how to come from 1.x.
- Self-test: 196 checks (17 new: the new look in a real browser in English and Arabic on a wide screen, a tablet and a phone; all six colour sets chosen, remembered, readable and never harsh; the new splash played, skipped by a click and shown still for reduced motion; the PIX line on a post, a comment and a tab, with its actions and the note it sends; the calendar's today cell at full width; the IDs in the files and in the data; every post's counts with both IDs; Stories with Instagram's numbers; PIX's question pop-up shows only the parts it has).

## 1.25.2 (2026-12-14)
- **Fixed: notes that stayed "working" or "Waiting" in Background jobs after PIX had finished them.** When PIX answered a note with a question and you answered it, PIX finished your answer but the first note stayed open: it kept spinning in Background jobs, then showed "PIX is busy with a long task", and after 30 minutes was closed as "PIX didn't finish this one", although everything was done. It needed someone to close it by hand. Now the plugin does it itself:
  - A note PIX answered with a question shows **Waiting for your answer**. It is your turn, so it is not listed as a running job.
  - When PIX finishes your answer, the note the question was about is finished with it, with the same result, all the way up a chain of questions. One notice, not two.
  - A plain answer from PIX under a note finishes that note.
  - Notes left open by an older version are put right the first time the dashboard looks, so the list clears by itself after the update.
- **New: ✓ Mark as handled, for a failed post you already dealt with.** A post that failed, or went out on some networks only, keeps that status in Zernio for good, also after you posted it again or decided to leave it, so Posts kept counting it under "Needs attention" and Plan kept it red. Open the post (or its row in Posts → List) and press **✓ Mark as handled**: it stops showing as needing attention in Posts, Plan and Today, and shows as published when one network has it live. **↩ Needs attention again** puts it back. It is a mark on this computer only: nothing changes in Zernio, nothing is retried or removed, and the failed network keeps its error text in the post's window. From chat: `bps.py handled --post ID [--undo]`, `bps.py handled`.
- Explained in: hover tips and the Guide (English and Arabic), SKILL.md, both READMEs, both PDF guides.
- Self-test: 179 checks (7 new: a question is the user's turn and its answer closes the first note, a chain of questions closes all the way up, a plain answer finishes a note, notes left open by an older version are put right, Stop on an asked note, a handled failure leaves Today, the mark from the page and from chat changes nothing in Zernio; and the Posts browser check now presses Mark as handled and undoes it, in English and Arabic).
- **Added on 2026-12-15 (still 1.25.2, tests only): the browser checks no longer fail on a browser that stops answering.** On GitHub's Mac machines the test browser now and then went silent in the middle of a check (a different check each time; the same code passed on the next run), and the run sat until its 5-minute limit and showed red. `tests/ui_smoke.js` now notices 90 seconds without a step, says which step it stopped after and ends the browser; it prints its report before closing the browser (closing gets 8 seconds). `tests/helpers.py → smoke()` tries a run that went silent once more, and only such a run: a report with errors is never tried again. Nothing in the plugin itself changed. Self-test: 183 checks (4 new: a silent run is tried again and the second answer counts, two tries and never a third, a real problem is never tried again, a page that never answers is reported in seconds with the step).

## 1.25.1 (2026-12-09)
- **Added on 2026-12-12 (still 1.25.1): profile pictures in People, a person's page and Leads.** The round letter becomes the person's profile picture wherever Instagram shares one, the way Messages shows it. **The honest limit:** Instagram gives an app a person's picture only when that person has messaged the account (Meta's rule; on the test account 147 of 803 DM threads carry one), and an Instagram comment carries no picture at all, so someone who only commented or asked for a gift keeps the letter. LinkedIn and Facebook do send a commenter's picture, and those are used. A line under the People note says how many you have.
  - **Saved on this computer.** Instagram's picture links end after a few days, so each picture is fetched once and kept in `.bps/avatars` (shown from the dashboard's own `/avatar` address; kept 14 days, then looked at again). Read once a day in the background (job "Reading profile pictures", stoppable, one request per 50 DM threads); a new picture appears by itself while the list is open, and **↻ Read again** looks for new ones too. Only the networks' own picture servers are asked (https, no redirects) and only a real JPEG, PNG or WebP under 1 MB is kept. Nothing about these people goes to any other service.
  - **Your switch:** Settings → Preferences → **Show profile pictures in People and Leads** (off = letters only and nothing is read). In chat: `bps.py people --pictures now|on|off|clear`. Each person in `bps.py people` now has `picture`.
  - Explained in: the hover tip on a picture and on the switch, Guide (English and Arabic), SKILL.md, both READMEs, both PDF guides. Self-test: 172 checks (7 new: only the networks' own servers are asked, only a real picture is kept, pictures saved once a day and shown on People and Leads, a commenter's picture where the network gives one, the off switch, the dashboard serves only saved pictures, and the pictures in a real browser in English and Arabic).
- **Fixed on 2026-12-12 (still 1.25.1): a note's new status could go unseen for a moment on Windows.** The dashboard keeps each notes file in memory until it changes, and told "changed" by its time and size only. A rewrite of the same size inside one clock tick (Windows ticks are coarse) looked unchanged, so a status such as "finished" could show late. The file's own id is now part of the test, and what the program writes itself is always read again. Found by a failed Windows run on GitHub.
- **Fixed on 2026-12-12 (still 1.25.1): the Fix button now opens caption versions PIX prepared ahead.** When PIX saved one caption per network for a check before you pressed **Fix** on it (`bps.py rewrite --check …`), Fix sent a second request instead of opening the versions that were already waiting. And after you said no to a set of versions, Fix on that check was refused for six hours; it now asks again at once.
- **Fixed on 2026-12-12 (still 1.25.1): a time ending in `Z` was refused on Python 3.9 and 3.10.** `bps.py schedule 2030-01-07T10:00:00Z` and `reschedule --at …Z` answered "Invalid isoformat string" there (Python 3.11 and newer were fine), and a best-time slot given that way was not recognised as one. All three now take it.
- **Every check now runs on Windows, Mac and Linux at each push.** The browser checks (every tab, the Inbox, People, Today, the new windows; English and Arabic, desktop and phone) and the Reel check used to run only on the developer's Linux computer; GitHub skipped them because Chrome's driver and ffmpeg were not set up there. They are now, and `bps.py selftest --strict` fails the run when a single check is skipped. That first full run is what found the bug above.
- Self-test: 165 checks (6 new: a `Z` time through schedule → publish, every time reader takes a `Z`, `--strict`, versions saved ahead answer the Fix button, a rewrite in the same clock tick is read again).
- **Twelve additions on 2026-12-12 (still 1.25.1).** Everything below reads what the dashboard already holds; nothing new is sent anywhere, and nothing is posted, messaged or scheduled by any of it.
  - **⭐ Top fans and the fan score (Inbox → People).** Every person has a score from 0 to 100: a plain sum of what they did (comments, replies, more than one post, a gift, opening the gift link, following, a DM thread, mentions), lowered when they have been away 14, 30 or 90 days. **Top fans** = the 10 highest (30 or more) plus everyone you star with ☆. Sort by score; the CSV has the new columns. It is not Instagram's number and not a prediction.
  - **🔔 Fan alerts.** When a top fan's comment still waits in your Inbox, Today shows "A top fan is waiting for your reply", People has a **Waiting** filter, and one quiet notice appears per person, so you answer your best people first.
  - **😴 Went quiet.** People who mattered (2+ actions, a follow, or your star) and did nothing you can see for 30 days. First and last seen are now remembered on this computer, so they survive comments leaving the 30-day window.
  - **👤 A person's page.** 👤 on any row: the whole history with posts and times, the post that brought them, the score with its reasons, and your own tags, note, star and **💰 became a customer** (with the amount). Marks stay in `.bps/people.json`.
  - **💌 Thank your top fans.** PIX drafts a short personal thank-you for each fan you pick: in the DM chat when Instagram's reply window is open, else under their last comment. Nothing is sent; each draft waits for your own Send. A fan nobody can reach is shown and skipped.
  - **💰 Offers.** One row per DM gift: views → asked → got it → follow → opened the link → customers, with the rate of each step, and **which post brought each person** (the first post they touched). Customers and money are your own marks, because no app can see a sale outside Instagram.
  - **🔍 Why it worked (Growth).** Your best posts against your weakest on one network, and only the clear differences: a question or a number in the first line, emoji, a gift, length, hashtags, type, day, hour. Needs 8 posts with views; Stories and posts younger than 48 hours are left out. A pattern, not proof. **Ask PIX to explain** turns it into advice.
  - **📄 Weekly report (Growth).** One A4 page of the last 7 days: followers, posts, views, engagement, people, the best post, next week, what the best posts share. A PDF and a web page, in Arabic or English, made on this computer (`.bps/reports`).
  - **🪝 Hook library (Growth).** Your own first lines, best first, each against your middle post on that network (shown only with 5+ posts). Keep, copy, start a new post with one, or ask PIX for 5 like it.
  - **🧩 Series planner (Growth).** One idea becomes 3 to 7 posts with a title, hook, points, a call to action and a suggested day and hour (★ only when it is one of your own best hours). It is a plan: nothing is scheduled until you make each post and type go.
  - **Threads, X and YouTube.** Three more networks through Zernio, each with its own checks and settings: Threads (topic tag, first comment; 500 characters; up to 20 images), X (who can reply, AI label; over 280 characters needs X Premium, a link counts as 23), YouTube (title, visibility, search tags, first comment, made for kids; one video; vertical or square up to 3 minutes = a Short). **X is paid per post** (X charges through Zernio about $0.015, or $0.20 with a link, and Zernio wants a payment method first): a window says so before you connect, every post with X shows the cost, and Zernio's refusal is explained instead of being mistaken for the account limit.
  - From chat: `bps.py person`, `fans`, `offers`, `why`, `hooks`, `series`, `weekly`; `people --show fans|waiting|quiet|starred|customers --sort score`.
  - Hover tips and the Guide (English and Arabic) explain each one; the README and both PDF guides have new pictures.
  - Self-test: 159 checks (16 new: the score and its reasons, marks, a mark that follows a person from username to id, went quiet and remembered dates, alerts and thank-you routes, the gift funnel and first touch, why it worked, the hook library, a series is never a schedule, the weekly report, rules for every network, X's length and cost, YouTube's title, Short and tags, X's bill is not the account limit, every new answer of the dashboard and the chat, and a browser test of every new window in English (desktop) and Arabic (phone)).
- **👥 People: who is watching you (Inbox → People), added 2026-12-11.** Instagram never tells any app who only looked at a profile or a post: no names, no IDs, only counts. So this is the honest version: one row per person who did something you can see (a comment, a reply inside a thread, a gift request, a DM thread with you, a mention), with their @username, name and **Instagram ID** (the ID Instagram gives your account for that person; it stays the same when they change their username; ⧉ copies it), what they did, whether they follow you (only when Instagram or Zernio said so) and small pictures of the posts they touched (×n = how many times). Click a row for every comment and gift request with its post and time. **👁 What people watch** on top shows each post's own views next to how many of those viewers you know by name; click a post to list them. Filter **All · On 2+ posts · New this week · Follow you · In your DMs · Asked for a gift**, sort by most active or latest, search a name, ID or word, and **⬇ Download CSV** (Excel-ready Arabic; IDs written as `id:…` so a spreadsheet can't round them). Opening the list asks Zernio nothing new (comments, gift lists and DM threads are already kept); **↻ Read again** does the light refresh first. It shows in Simple and Pro, and it stays on this computer. From chat: `bps.py people [--show repeat|new|follows|dm|gift] [--post ID] [--q TEXT] [--sort active|new] [--csv FILE]`. Hover tips and the Guide explain it in English and Arabic.
- **Today looks different in Simple and Pro.** In 1.25.0 the switch changed the other tabs, but Today stayed the same in both. Now **Simple** keeps Today calm: what needs you, only the days that have posts (the free days together in one row of **＋** buttons) and three big buttons (New post, Note to PIX, Point at something), with one line saying what Pro adds and a **Switch to Pro** button. **Pro** adds your numbers on top (followers, then reach, engagement and new follows for 7 days with the change, DM gifts sent and how many opened the link; click one for Growth or Leads), an alert when 3 or more days of the week have no post (with Batch schedule), **★ the best hour** next to each free day from your own results (only when it beats your average, with how much and on how many posts), Trial Reels at 3 days, and every tool in Start something (Batch schedule, Create an image, Trial Reels, Leads).
- Hover tips and the Guide (English and Arabic) explain both layouts; the README has new pictures of each.
- Self-test: 137 checks; the browser test now checks both Today layouts in English (desktop) and Arabic (phone).
- Self-test: 143 checks since 2026-12-11 (6 new for People: one row per person with the Instagram id and posts, a username met before its id is still one person, filters and the CSV, opening the list reads nothing new, the dashboard and chat answers, and a browser test in English (desktop) and Arabic (phone)). On a phone the Inbox switch (five buttons now) wraps into two rows.

## 1.25.0 (2026-12-09)
- **🏠 Today, the new first tab.** The dashboard opens on what needs you now, most urgent first, each with one button that takes you there: PIX waiting for your answer, a post that failed, a post with a time that is only on this computer (nothing goes out until you press Publish and type go), comments and messages waiting, Trial Reels at 3 days, posts that arrived from Content OS. When nothing needs you it says **All clear**. Under it: **Coming up**, your next 7 days with every post's time, type and networks (click one to open it; an empty day offers **＋ Plan a post**), and **Start something** (New post, Batch schedule, Create an image, Note to PIX, Point at something). Keys **1-6** switch tabs now (1 = Today). From chat: `bps.py today`.
- **Simple or Pro.** One switch (top of Today, Settings → Preferences, or Ctrl+K): **Simple** shows the everyday tools and hides the advanced ones (hook tests, recycling, Stories from a post, Trial Reels, the Profile view, Interactions, the change list, Growth per network, Audience, the build number); **Pro** shows everything. Nothing is switched off, only hidden, and it is remembered for the workspace. A new workspace starts Simple; if you already have posts you start Pro. From chat: `bps.py mode simple|pro`.
- **🎯 Point and fix.** Drag from PIX (bottom corner) to anything on the page: a line follows your mouse like connecting two nodes, the thing under it lights up with its name, and when you let go a small box opens right there. Write what should change and PIX gets your note together with exactly what you pointed at (its name, card, tab and place on the page), so you never have to describe where it is. No drag? **Point at something** (Today or Ctrl+K), then click it. Esc cancels.
- **🎯 Leads (Inbox → Leads).** Everyone who asked for one of your DM gifts, one row per person, newest first: did the gift reach them, do they follow you (yes only when Instagram or Zernio said so, otherwise "unknown"), did they open the link (Zernio's tracked link button), which words they commented and which gifts. A line on top counts it: asked → got it → opened the link → follow you. Filter **All · Got the gift · Opened the link · Follow you · Not yet**, pick one gift, or search a name or word. **⬇ Download CSV** saves exactly what you see as a spreadsheet (Arabic names show correctly in Excel; a comment that looks like a formula can't run). Every page of every gift's list is read (not only the newest 50) and kept while it doesn't change, so a second look is quick. It all stays on this computer. From chat: `bps.py leads [--show …] [--csv FILE]`.
- **The header folds into a slim strip.** The big "Post smarter. Grow faster." header filled half a phone screen on every tab. Now it is big on your first visit of the day; your first tab change folds it into a slim strip with a small growth curve, **"2 things need you · next post Fri 1:00 PM"** (click it for Today) and your live numbers, so your work starts at the top. ⌃ folds it, ⌄ opens it; opened by hand it stays open.
- **Calmer phone top bar.** The "PIX is listening" light is now a small dot on the logo (lime = listening, pulsing = working, grey = Claude Code closed), and the header strip is 44 px.
- **Phone tab bar fits.** On a phone the tabs and the Note button sit in one row again, and PIX no longer covers the last tab.
- **3D PIX checks first.** A browser without WebGL now shows the flat PIX quietly instead of filling the console with errors.
- Self-test: 137 checks (9 new: every page of the gift lists, one row per person, follows never guessed, filters and the CSV, a gift sent from the Inbox, the Today list, Simple/Pro for new and existing workspaces, the dashboard's mode/point/leads answers, and a browser test of Today, Simple/Pro, Leads and pointing in English and Arabic, desktop and phone).

## 1.24.0 (2026-12-08)
- **👤 Profile view.** Posts has a third view next to Grid and List: your account as people see it. Every post that is live on the network, newest first (30 a page, **Load more**), with its picture, likes, comment count and views; posts made outside this app are included; on Instagram your live Stories sit on top; one network at a time. Click a post: picture or video, caption, numbers, and its comments as a conversation (replies under their comment, yours marked). There you **reply**, write **a comment of your own**, **hide** or **delete** a comment (typed "delete") and **like**. Everything you write is public and goes out only on your own button press. Read when you look and kept 5 minutes; **↻ Read again** reads it now. From chat: `bps.py profile`, `bps.py profile post --post ID`, `bps.py profile comment … --confirm`.
- **Likes say why when they can't.** Instagram lets an app like posts and comments only for accounts connected through Facebook Login. On another connection the first try explains it in plain words, and the hearts are hidden from then on.
- **⚡ Interactions, on demand.** The Inbox has a third switch: one list of everything people did, newest first: comments, replies inside threads, message threads waiting for you, and mentions (last 7 days). It is read when you open it and when you press **↻ Check now**; nothing there checks in the background. **New** marks what came since your last look. A row opens the right place: a comment its post's conversation, a message the chat, a mention a small window where an Instagram mention can be answered. `bps.py activity [--fresh]` from chat.
- **Unread numbers are yours.** Zernio's count is every message a person sent since the thread was last marked read, also the ones you already answered in the Instagram app (27, 15 and 29 "unread" on threads where you wrote last). Now a conversation shows a number only when the other person wrote last, and the number is their messages since your last one. The dashboard looks at the newest messages of each such thread once (a few per look, behind your clicks) and remembers the answer until the thread changes; a small dot shows while it looks. The Messages switch counts conversations that really wait, and **Unread** lists only those.
- **Open a conversation and its number goes.** Opening a conversation in the dashboard clears its yellow number, on your dashboard only (kept in `.bps/inbox.json`): nothing is marked read at the network, so the other person doesn't see "Seen" until you press **✓ Mark as read**, which stays available. A new message from them brings a number back, counting only what came after you looked. PIX reading a thread from chat never clears your numbers.
- **Message list layout.** A long name or a long Arabic preview no longer runs under the time and the number.
- Self-test: 128 checks (5 new: the unread number and its clearing on open, the profile grid, one post's conversation with a comment and likes, Interactions through the dashboard, and a browser test of all three in English and Arabic, desktop and phone).

## 1.23.1 (2026-12-08)
- **🚀 Fast refreshes: Zernio's answers are kept between refreshes.** Every change to a post (schedule, move, cancel, copy) threw the whole picture away and read it all again: 57 requests and over a minute on a busy account, most of it comments and numbers that had not changed. Now only what can have changed is asked for (`lib/zcache.py`, kept in `.bps/zcache/` on your computer). Always read fresh: your posts, accounts, which posts have comments, your automations. Kept with proof: a post's comments while its comment count (replies included) is the same; an automation's log while its counters are the same; DM threads (only the top of the list is read again). Kept for a shelf life: post analytics 10 min, insights 15 min, follower history 1 h, best time and audience 6 h. Measured on our account: a refresh after a post change went from 57 requests / 73 s to 7 requests / 5 s, with the same result; **Refresh from Zernio** reads the numbers again (18 requests, about 20 s). If Zernio fails to answer, the last good answer stays (up to a day). Replying to, gifting, hiding or deleting a comment drops that post's kept comments. `bps.py cache` shows what is kept; `bps.py cache --clear` empties it.
- **One refresh at a time on the computer.** "One refresh at a time" only held inside one program, so the dashboard and a terminal command (`bps.py sync`) could refresh together, double the requests and show two jobs. A second program now waits for the first and uses its result (`.bps/sync.lock`).
- **The traffic limit follows Zernio's own counter.** 1.23.0 held background reads to 40 a minute by its own count, which made a full refresh wait 38 s for nothing. Background reads now use the `X-Ratelimit-Remaining` number Zernio sends with every answer (so other programs on the same key are counted too) and pause only when 12 or fewer requests are left in the minute.
- **Messages screen asks less.** The open conversation is read again only when the list shows it changed (and every 2 minutes); the unread number once a minute.
- Self-test: 123 checks (5 new: kept answers, read-again rules, DM list top-only, two programs taking turns, Zernio's counter).

## 1.23.0 (2026-12-08)
- **✉ Direct messages in the Inbox.** A new **Comments | Messages** switch: read your Instagram and Facebook DM threads and reply to them. Reading is private (nothing is marked read; the person sees "Seen" only when you press **Mark as read**). **Send** sends exactly what's in the box; **✨ Ask PIX to draft a reply** puts a draft there for you to edit and send. The window says how long you can still reply (Instagram: 24 hours, up to 7 days for a reply you type). From chat: `bps.py dms list | read | draft | send --confirm | seen`.
- **⭕ Stories.** A new post can go out as an Instagram Story (Network settings → Instagram → **Story**), and any post already in Zernio (scheduled or published) can get its Story: **Story…** → tick the slides (cover ticked), Instagram and/or Facebook, with the post / at a time / now, typed go. One Story per slide. Instagram's API posts only the photo or video: stickers, GIFs, links and the re-share sticker are added in the Instagram app. From chat: `bps.py story options | post --confirm | list`, `bps.py set instagram.format story`.
- **🧪 Trial Reel tracker.** The Trial Reels window now has **Live now**: every live Trial Reel with days as a trial and views. **Make it a regular Reel** gives the two real ways: share it in Instagram (one click opens it), or **post it again as a normal Reel** from here (same video and caption, typed go). The top card shows two at most. No app can switch a live trial itself (Instagram's rule).
- **Background work never loops and never slows your clicks.** Notes about things you already did (published, scheduled, cancelled…) no longer spin as jobs. A note PIX hasn't taken shows as waiting; a stalled one closes. Every job has a time limit and stops for real (publishing is never cut). The Zernio refresh is a background job: your click always goes first, and it uses at most 40 of Zernio's 60 requests a minute. Helper programs (ffmpeg, the cover browser, unpacking) run at low priority with a time limit and full cleanup. The open page now costs almost nothing when nothing changed (a 304 answer instead of ~300 KB every 2 seconds) and slows down in a background tab.
- Self-test: 118 checks (15 new: jobs and limits, traffic control, the cheap state answer, the trial tracker, Stories, direct messages).

## 1.22.2 (2026-12-05)
- **A cover in a photo or carousel post is the first slide.** A comic folder (`cover.png` + `page-01…05.png`) was about to go out without its cover page: any `cover.*` was taken as a Reel cover, even with no video, and left out of the slides. With no video in the folder it is now slide 1 (with a video it is still the Reel cover). Reloading a post also forgets a cover chosen before when its file is gone or the post has no video, instead of pointing at a missing file.
- **Fix on "No first comment set" asks for a first comment.** It asked PIX for new captions for every network. A first comment is a setting: PIX now suggests one short question (not the caption's closing question), asks you, and sets it only on your yes. Caption checks still get one version per network.
- **Plan this day / heatmap slot: a clear message.** Pressing **Send to PIX** with no folder only said "Type a post folder." It now says to type a post folder, or to press **Use this slot** to schedule the post that's open (English and Arabic).
- Self-test: 103 checks (5 new, one per fix).

## 1.22.1 (2026-12-05)
- **Works on Windows, Mac and Linux.** On Windows, publishing crashed: the lock that stops a post going out twice used a part of Python that only exists on Linux and Mac. It now uses the right one on each system (`lib/oslock.py`). Also fixed for Windows: Arabic text in files and in the chat output (now always UTF-8), the dashboard's self-restart after an update, the check for running jobs, and time zones when Windows' Python has no time-zone data (times follow your computer's clock instead of crashing). Windows' built-in `tar` and 7-Zip in Program Files now open .7z/.rar posts. Saved image projects and post folders are shown as `my-projects/name` (not `my-projects\name`) on Windows.
- **Python 3 is checked first, on every system.** Before the first command, PIX finds Python 3 (`python3`, `python` or `py -3` on Windows). If there's none, it says Python 3.9+ is required and offers to install it (Windows: winget, Mac: brew, Linux: apt), and installs only after your yes. **Settings → Readiness** now also checks time zones and gives each missing helper (ffmpeg, Chrome, time-zone data) with the exact install command for your system; PIX offers each one and runs it only on your yes. `bps.py allow-publish` also allows `python` and `py -3` on Windows. Explained in hover tips and the Guide (English and Arabic).
- The self-test now runs on real Windows, Mac and Linux computers on GitHub at every change (Python 3.9 to the newest). Self-test: 98 checks, with new checks that no Linux-only code, Windows path or newer-Python-only syntax comes back.

## 1.22.0 (2026-12-05)
- **Sort the Posts tab by date.** Posts were always listed by post date, newest first, with drafts on top. Now a **Sort by** row under the filters has 📅 **Post date** (when a post goes out, or went out) and 🆕 **Date created** (when the post was made), plus **↓ Newest first / ↑ Oldest first**. Each card shows the date it's sorted by ("Created · …" when sorting by date created), in Grid and List, with every filter and account. Your choice is remembered. A draft with no time yet counts as the newest post date (it is still to come). A post made here was created when its draft was made, even if it reached Zernio later. Explained in hover tips and the Guide (English and Arabic).
- Self-test: 87 checks, with a browser test for both dates and both orders (English and Arabic, desktop and phone) and that the choice is remembered.

## 1.21.1 (2026-11-26)
- **Connecting a 3rd account now tells you why it can't.** Zernio connects 2 social accounts until a payment method is added to your Zernio account. When you pressed Connect for a 3rd one (Facebook, TikTok…), a blank tab flashed and a short English message disappeared in seconds, so it looked like the dashboard was broken. Now a window says it plainly: **Zernio's limit: 2 accounts**, how many you use, that the block is in Zernio (not in the dashboard; your posts and accounts keep working), and how to lift it, with **Open Zernio ↗** and **I added it · Try again**. Settings → Accounts shows **2 of 2 accounts used · Zernio's limit** with a **Why?** button, and the next Connect press explains first instead of flashing a tab. Once you add a payment method and connect a 3rd account, the notice goes away by itself. Chat: `bps.py connect PLATFORM` says the same. Explained in hover tips and the Guide (English and Arabic).
- Self-test: 86 checks, with a test for the limit window, the remembered limit, the CLI message and that other errors aren't called a limit.

## 1.21.0 (2026-11-25)
- **A new version? The dashboard tells you.** Installs without auto-update never heard of new versions. Now, once a day, the dashboard reads a small release file on GitHub (nothing about you, your posts or keys is sent) and, when a newer 200bps Publish is out, shows a card at the top: what's new, and the exact command for your install with a **Copy** button (`/plugin marketplace update 200bps`, then `/reload-plugins`; installed from the zip, a link to the new zip). **Later** hides it until the next version; **Ctrl+K → Check for updates now** asks right away; Settings → Preferences turns the daily check off. Chat: `bps.py update [--on|--off]`. Explained in hover tips and the Guide (English and Arabic).
- **Post folders get a real name.** A post handed over from a folder with a generic name (an app's `output/instagram`, an `export` folder…) was copied as `my-posts/instagram`, `instagram-2`… It's now named after the first words of its caption (or the nearest real folder name above it).
- **📥 Incoming posts (from Content OS and other apps):** when another app sends several posts at once, none gets lost any more. Before, each post sent became the open post, so the second one silently replaced the first. Now a **📥** button in the top bar counts the posts not scheduled yet, and its list shows every post that arrived, oldest first, each marked **New**, **Open now**, **Seen**, **Fix first** or **✓ Scheduled**, with the time it came with. **Open** shows one in the Post tab (the post you had open keeps all its changes); **Next post →** steps through the ones still waiting; the Post tab says **📥 From Content OS · post 1 of 2** with **‹ Previous** and **Next ›**. **Schedule all** opens Batch schedule's Go step with every post at its own time, for one typed **go**; posts with no time, a past time or something to fix wait until you open them. **✕** takes a post off the list (the post stays in Posts); **Clear scheduled** removes the done ones; a post leaves by itself 14 days after it arrived. A message tells you how many posts just arrived. Also in Ctrl+K. Chat: `bps.py incoming [--clear ID|done]`; other apps: `bps.py analyze FOLDER --from "Content OS"` (a Content OS job folder is recognised without `--from`). Explained in hover tips and the Guide (English and Arabic).
- Fixed: a post folder from outside your project (for example a Content OS job) kept its outside path, and the image window then failed to open with an error. It is copied into `my-posts/` now, like any folder picked outside the project, and images outside the project are no longer offered as guide pictures.
- A dashboard link can open a tab directly (`?view=post`), so Content OS lands you on the post it just sent.
- **PIX changes the exact post you asked about.** While PIX worked on one post, opening another (easy now with 📥) could make PIX's next change land on the post you had just opened: every edit command worked on "the open post". Now each of them takes `--plan ID` (`schedule`, `set`, `ready`, `recheck`, `suggest`, `rewrite`, `revert`, `undo`, `history`, `publish`, `dm`, `cover`, `abtest`, `ask`), changes that post only, and never switches the one open in the dashboard. A caption fix you approve in the pop-up also lands on the post it was made for, even if you opened another one meanwhile (before, the approval was lost). Explained in the Guide (English and Arabic).
- Self-test: 85 checks, with tests for the update notice, folder names, `--plan`, the Incoming list (arrival order, states, open, Schedule all, clear) and the outside-folder fix.

## 1.20.2 (2026-11-19)
- Fixed: **your own replies showed as comments waiting for you.** Zernio sends some replies inside a thread without their author, your own included, and 1.20.1 listed them as someone else's: the day after replying to about 60 comments, the Inbox said 69 waiting, and 56 of them were our own replies. The Inbox now asks Zernio who wrote each nameless reply (once; the answer is remembered in `.bps/comment_authors.json`, on your computer only), so your replies never show and other people's show with their name. A reply nobody can name is held back, then listed as "Someone" after three tries, so a real reply is not lost.
- Fixed: comments already handled ("got the gift and follows you") came back to **Waiting** every few hours. A refresh asks Instagram about 5 followers at most; for the others it forgot the answer it had. It keeps the last answer now.
- Faster refresh: comments you already replied to, gifted or ignored in the dashboard are no longer looked up in your DMs on every refresh (64 → 35 seconds on an account with a very busy post).
- Self-test: 79 checks, with a regression test for each of the three.

## 1.20.1 (2026-11-18)
- Fixed: **replies inside a comment thread never showed in the Inbox.** The Inbox listed only top-level comments, so when someone answered under a comment (for example after you replied to them), you saw it in your Instagram notifications but nothing appeared here. Each such reply is now its own Inbox item, with a line above it, **↳ Reply to @name**, plus the comment it answers. You can reply, send the gift, label, hide or delete it like any comment. A reply written after your last answer in that thread waits for you; one you answered afterwards (a reply in the same thread, or an @mention) moves to Handled by itself. `bps.py inbox waiting` returns the reply items too, with `parentId` and `replyTo`. Explained in hover tips and the Guide (English and Arabic).
- Fixed: **only the newest 100 comments of a post were read.** On a busy post (a Reel with over 900 comments) the older comments dropped out of the Inbox, together with their labels. The Inbox now reads every comment of a post. Safety limit: 2,000 per post; the Inbox says so on a post that passes it. Explained in hover tips and the Guide (English and Arabic). New offline regression tests for both fixes run in `bps.py selftest`. A busy post also no longer leaves the Inbox after a week: the Inbox now covers posts from the last 30 days (the 10 newest with comments, plus the 5 busiest older ones).
- Fixed: a comment you answered by DM could stay in **Waiting** when that DM thread was long: the Inbox read the thread's oldest messages, not its newest. It reads the newest now. It also remembers each thread (`.bps/dm_cache.json`, on your computer only) and reads a thread again only when it changes, and asks Instagram about a few followers per refresh, so reading every comment keeps the refresh at about 40 seconds on an account with a very busy post.

## 1.20.0 (2026-11-04)
- Fixed: **jobs that kept spinning in the dashboard** until you went to Claude Code. Four causes, all closed:
  - **Dead jobs never left the list.** A job whose process had ended (or a dashboard that restarted itself) stayed as "Stopped" for weeks and kept the jobs pill red. It's now shown once as stopped, then leaves the list after a minute.
  - **PIX could listen in the wrong folder.** If a command ran from a folder inside your project (a post folder, the plugin's own folder), the listener watched that folder, so your notes waited for ever while the dashboard said nothing. Every command now finds the project from any folder inside it.
  - **A note nobody is listening for no longer spins.** When Claude Code is closed, the note shows **⏸ Waiting** with what to do (open Claude Code and type `/200bps-publish`; the note is saved and picked up then), and you can still stop it. A note PIX took and never finished (Claude Code closed for 30 minutes) is closed as "not finished" instead of looping.
  - **Fix can be pressed again.** A Fix request that ended without a suggestion blocked the button for 6 hours. Pressing Fix again now sends a new request.
- Fixed: a post exported by a design tool as a zip (the caption at the top, the slides in a `slides/` folder, a logo in `assets/`, fonts and the HTML source) was read as **2 posts** ("assets" and "slides") and sent to Batch schedule instead of opening. It now opens as **one carousel**: the slides are brought up next to the caption (in the unpacked copy only; your zip is untouched), and design folders (assets, fonts, src, css, js, icons, logos…) are never treated as posts.
- Fixed: New post → A post folder with the computer's folder window copied a folder from outside the project into `my-posts/` **twice** on every pick. It's copied once now.
- Fixed: a post you copied to another day (or scheduled, moved, edited or cancelled) sometimes didn't show in **Plan** or **Posts** for up to 5 minutes, although it was safely in Zernio. It happened when the dashboard was in the middle of its own refresh from Zernio at that moment: the refresh had read the posts just before your change and then saved that older list as the fresh one. A refresh now notices that something changed while it was reading and reads again, so the change shows right away.
- **3-day Trial Reel reminder:** Instagram's Automatic shares a Trial Reel with followers only if it does well in its first 72 hours, and Instagram lets no app share a live trial later (Zernio's docs confirm only the comment setting can change on published media). So 3 days after a Trial Reel goes live, a card at the top of the dashboard lists it (last 30 days) with **Open in Instagram ↗** (··· → Share to followers keeps the views), **I shared it** and **Keep it a trial**. On by default; Settings → Preferences → Remind me 3 days after a Trial Reel goes live. Chat: `bps.py trial due`, `bps.py trial done --post ID --as shared|keep`.
- **Hide gift received (Inbox):** a **🎁 Hide gift received (N)** button takes the comments whose authors already got the gift by DM (from Zernio's automation or sent from here) out of the Inbox list and its counts. Local only: nothing is hidden or deleted on Instagram; **Show gift received** brings them back. A gifted comment with a PIX reply draft still waits. Chat: `bps.py inbox hide-gifted | show-gifted`. **↩ Hide replied (N)** does the same for comments you already replied to, here or in the Instagram app (a reply, an @mention or a DM); `bps.py inbox hide-replied | show-replied`.
- **Commented twice? The Inbox knows who already got the gift (and who follows you):** people often write a kind comment or a misspelled keyword, then the right keyword, so the automation sends the gift once and the other comment stayed in Waiting. At each refresh the Inbox now reads that person's DM thread. Gift received **and** they follow you: the comment moves to Handled by itself, marked **✓ Got the gift by DM · follows you**, and hides with 🎁 Hide gift received. Gift received but the follow can't be confirmed (Instagram only tells an app whether someone follows after they have messaged you): it stays in Waiting with **🎁 Got the gift by DM** and **Follow not confirmed** / **Doesn't follow you**, for you to reply or Ignore. A comment written after the gift went out always stays for you. Follow answers are kept 6 hours (`.bps/follow_cache.json`); `bps.py inbox waiting` lists the same `gift` info for PIX. Explained in hover tips and the Guide (English and Arabic).
- Fixed: a comment you answered by DM in the Instagram app could stay in **Waiting**. Instagram often sends a DM thread without the person's username (it's in the name field, or the thread is just "Instagram User"), so the Inbox couldn't tell whose thread it was. It now matches the thread by the person's Instagram id first, then the username, and reads as far back as the oldest waiting comment (it used to stop at 200 threads).
- **Followers per day, week or month:** every Followers chart (Growth, and each network's own dashboard) has a **Total · Daily · Weekly · Monthly** switch. Total is the follower curve; the others show the followers gained in each period as bars (red for a loss, the latest brightest), with your average, best and latest period underneath, and the dates and number when you hover a bar. Weeks are 7-day blocks ending today; the current month says "so far". The choice is remembered for every chart. Charts drawn while their tab was hidden are redrawn at their real width, so labels stay readable on phones.
- Fixed: picking a new follower goal (a network's own dashboard in Growth) saved it, but the ring and "left to go" kept the old goal until the next Zernio refresh. The new goal shows at once now.
- **Create image: one image or a whole carousel, as many as you want.** Step 3 now asks **One image** (several tries, keep the best) or **Carousel** (slides that go together: same style, in order, cover → points → closing). **How many** goes past 1/2/4: **Any number** up to 20, **As my prompt says** (reads "6 slides", "خمس صور" or a `Slide 1: … Slide 2: …` list, which also gives each slide its own text), or **Recommended** (PIX decides for its designs; with OpenAI, your prompt's number, else 5 slides or 4/2/1 tries for draft/standard/best). OpenAI draws 4 at a time; results come back in slide order with **▦ Make a carousel post**. Chat: `bps.py image gen --carousel --n 6`.
- **See your images inside Publish:** clicking an image opens a full-screen viewer in the dashboard instead of a new tab. Scroll through the carousel (Slide 2 / 6), the new results or all your images with ← →, the mouse wheel, a swipe or the thumbnail strip; Download, Use as guide and Make a carousel post are right there; Esc closes. Works on phones too.
- **Save images as a project:** **💾 Save all as a project…** on new results (and on a carousel), or **☐ Select** in Your images to pick any images in the order you click. Save them as a **new project** (`my-projects/<name>/`, numbered 01, 02 … plus `project.json` with the prompts), **add them to an existing project** (numbering continues), or make the project folder **anywhere on your computer**. **Save each to a folder…** copies them one by one without a project folder. Same name twice makes a second folder; nothing is overwritten. Chat: `bps.py image project --id A,B --name "…"`.
- Fixed: saving a project into a folder you picked made a hidden subfolder inside it (named from the prompt), so New post → A post folder on that folder said "no photos". An empty folder you pick is now the project itself; the default name is the date (carousel-2026-11-08); after saving, **▦ Make a carousel post** starts the post at once; and New post → A post folder looks one level down when the folder only holds post folders (one → opened, several → Batch).
- Fixed: long briefs sent to PIX (a 4-news-item carousel) were cut at 4,000 characters, and "Ask PIX to improve it" at 2,000, so later items never arrived. Both take 8,000 now.
- **PIX can show you the comments that need you:** it labels them (for example "🎁 Send gift") and its message gets an **Open it** button that opens the Inbox filtered to just those.
- Fixed: a reply PIX drafted for a comment the DM automation (or you, in the Instagram app) had already answered was filed under Handled, so you never saw it. A comment with a PIX draft now stays in **Waiting** until you send or skip it.
- **Self-test:** `bps.py selftest` runs 45 checks of the real plugin against a fake Zernio on your computer, in a throwaway folder. It never touches your workspace, keys or account. It covers the publish flow, the confirm words, no double posts, the DM gift, dashboard security, the caption and best-time rules, and every dashboard tab in a browser. `--quick` skips the browser.
- **Updates apply by themselves:** a running dashboard notices new plugin code, waits until nothing is running, and restarts itself on the same address; open pages reload.
- Fixed: re-checking a folder that was already scheduled (Batch → prepare, or analyze) turned it back into a draft, so it could be scheduled twice. Now it stays scheduled.
- Fixed: editing the caption of a scheduled post that has a caption per network dropped each network's own settings (Trial Reel, cover, first comment, TikTok privacy, LinkedIn PDF). They're kept now.
- Fixed: `bps.py answer` crashed, so answers given in the chat weren't recorded.
- Fixed: cancelling a post that was live on only some networks deleted it as if nothing were live, and reset the draft, so re-publishing would post it twice. Now it takes down what it can, says what's left, and keeps the record.
- Fixed: if version B of a hook test failed to create, version A was live but untracked, and retrying posted A again. A is now recorded right away.
- Fixed: posts scheduled with **Batch** never got their DM gift. They get it now, like a single post.
- Fixed: carousel slides were posted in text order (1, 10, 2…). Now 1, 2 … 10.
- Fixed: a post whose scheduled time had already passed could still be sent. It's now blocked with "Pick a new time".
- Fixed: Snapchat Stories (which show no caption) were blocked by the 160-character caption limit, which blocked the whole post.
- Fixed: the DM gift went to the setup Instagram account even when the post was for another account. It now goes to the post's own account(s), one gift each.
- Fixed: `report` on an old post, or turning on Trial for a draft, silently switched the post you had open.
- Fixed: retrying Publish after a lost connection could create a second post in Zernio. Retries now reuse the same request id.
- Fixed: a post that failed (or was cancelled) in Zernio could never be published again from its draft. Now it can, once.
- Fixed: Growth's daily streak, 30-day numbers and weekly rhythm counted UTC days, so posts after midnight in Kuwait landed on the day before. They use your own timezone now.
- Fixed: pressing **Publish** in the dashboard while the chat published the same post at the same moment created it twice in Zernio. Each post now publishes once: a lock per post across the dashboard and the chat, and a post already sent to Zernio is never sent again ("Already sent to Zernio as post …").
- **The Reel cover is 3D again:** in the Post tab the cover sits on a tilted 3D phone with depth and a light sheen; it follows your pointer and faces you on hover. Grid view lays it flat to check the profile crop.
- Fixed: in the Cover card, "Ask PIX for frames or a design." was pinned over the **Options** label and cut it off.
- Fixed: in the jobs panel, a long step (Arabic or English) was cut at the card edge and the progress bar stuck out. The step now shows in full (up to 3 lines) inside the card.
- Fixed: the **💬 Ask PIX** pop-up on a post cut long chats off and wouldn't scroll. It now scrolls through the whole chat, opens bigger (380 px) with a smooth pop-in, stays on screen as it grows, can be dragged by its title and resized from its corner, and its box grows to 5 lines (Shift+Enter for a new line).
- Fixed: the big **PIX chat** opened in the middle of the conversation instead of on the newest message (it focused a button inside an older message). It now opens on the latest message and stays there as replies arrive, unless you scroll up to read.
- Fixed: making a Reel a Trial right after editing its caption said "No Instagram Reel waiting"; it now refreshes the post list and finds it.
- **The gift word works in any letter case:** a comment of publish, Publish or PUBLISH all get the DM gift (the keyword is sent to Zernio in every case, plus close-typo matching).
- **PIX can prepare a window for you:** a PIX message can carry an **Open it** button that opens the Copy → Paste window already filled in (day, time, networks); you check it and type **go** (`bps.py say --open`).
- Fixed: a stray "null" next to "Schedule it" in the Paste window.
- Fixed: in the jobs panel the Stop button was squeezed into a tall oval and long titles were cut off. Stop now sits on its own line and titles wrap to two lines.
- Fixed: every open dashboard tab started its own "Refreshing from Zernio" (up to 10 at once). Refreshes now run one at a time and share the result.
- **Every update reaches everyone:** the plugin no longer pins a version number, so Claude Code treats every push as an update (users with auto-update on get each new feature and fix by themselves; others run `/plugin marketplace update 200bps`). The dashboard still shows v1.20.0.
- **Fix = one version per network:** on a post going to 2+ networks, "Ask PIX to fix" on any check writes one caption per network (each with its own length, hook, tone and hashtags), and the same Fix button opens them side by side (use all, some, edit or none). `bps.py rewrite --check <id>` links them.
- **The DM gift is Instagram only, and captions know it:** Instagram's caption must say "follow us, then comment 'WORD' and the link comes in your DM" (`gift.cta_missing`, `gift.follow_hint`); other networks must not ask for the keyword (`gift.not_here`), since nothing is sent there: LinkedIn and Facebook give the link directly in the caption, plus a follow line and a question (`gift.link_missing`); TikTok and Snapchat say "link in bio". Rewrites and fixes follow these rules.
- **Trial Reels stand out:** 🧪 and a dashed lime outline on the post in Plan (month, week, day and day cards), 🧪 on its Instagram badge, a lime **🧪 Trial** chip in Posts, and 🧪 Trial Reel in the calendar legend.
- **Trial is never silent:** a Reel set to Trial shows a clear "🧪 Trial Reel is ON" line in its checks (followers don't see it first). Before 5 Nov the default made every new Reel a Trial; that default is Off now.
- **What it is on each network:** each post shows its format per network (Reel, Trial Reel, Carousel, Photo, Story, Saved story, Spotlight, Document, Text, Poll, Repost, Video, Short), decided from the media and the settings sent to Zernio (`lib/formats.py`). Calendar chips show every distinct format; day cards show which network gets which.
- **Trial Reel from one Reel changes only that Reel:** opened from a post, the Trial window shows just that Reel, with **Show all waiting Reels** if you want the rest.
- **💬 Ask PIX about one post:** a small chat pops up right next to the post (day cards, post window, right-click in Plan and Posts). PIX knows the post and answers in the same box.
- **Right-click a post in Posts** for the same actions as Plan: View, Ask PIX, Networks…, Reschedule…, Edit caption…, Trial Reel…, Copy, Cancel.
- **Plan at a glance:** every post shows its type icon, its time and one badge per network (IG·3 for 3 Instagram accounts; lime ✓ all live, outline waiting, red ! something failed; hover lists every account). Up to 4 network badges, then +N. **Show only** chips: all, one network or one account (with post counts). Day view shows full account names. Month chips: type · time · networks on line 1, caption on line 2.
- **Click a day** for a card per post: picture, type, time, status, networks and every action (View, Networks…, Reschedule…, Edit caption…, Trial Reel…, Copy, Cancel, report for published posts).
- **Reschedule…** (day cards, a post's window, Plan right-click): any day and minute, quick picks (+1 day, +1 week, your best hours for that weekday), live From → To with the full day name and date; type **move** for posts in Zernio (read back); local drafts change at once. Dates in move, trial and day windows now show the full day name, date and year.
- **🧪 Trial Reels for waiting Reels** (Posts → 🧪 Trial Reels, Ctrl+K, a post's window, Plan right-click): every Instagram Reel not live yet (scheduled, draft or failed in Zernio, and local drafts). Shows what your own results say (trial vs normal Reels: average views, how many, confidence; a verdict only with 3+ of each) and what Instagram's Help Center says, plus warnings (same first line as a live Reel, duplicates among waiting posts, goes out in under 30 minutes). Tick Trial, pick Automatic or Manual, type **edit**: only the Instagram entry's trial setting changes (first comment and other networks kept) and it's read back. **✨ Ask PIX** gives advice per Reel. From chat: `bps.py trial list | advice | set`.
- **Every network on each post** (Plan calendar, week/day views and Posts): one badge per network, lime ✓ live, outline waiting, red ! failed; click to see where it goes, open it on each network, change networks or make it a Trial Reel.
- The Post tab's caption chips now read **📝 Instagram caption · 📝 LinkedIn caption**, so they aren't confused with **Post to** (which turns networks on or off).
- **🌍 Audience per account** (Growth → a network → one account): where that account's followers are. Instagram: countries, cities, ages, gender and their clocks; Facebook Pages: countries and cities; LinkedIn company pages: country, region, industry, job function and seniority. **All accounts** adds them up. Personal LinkedIn profiles, TikTok and Snapchat don't share audience data, and the card says so. Cached 6 hours per account.
- **💡 The idea bank is on every Growth tab** (All networks and each network), not only on All networks.
- **🧪 Trial Reel switch** (an Instagram Reel: Post tab → Network settings → Instagram, or New post step 2): tick **Trial Reel** and Instagram shows it to non-followers first. **After the trial**: **Automatic** (Instagram shares it to your followers if it does well) or **Manual** (you share it in the Instagram app). Settings → Preferences sets the default for new Reels. **New Reels now start with Trial off**, so your followers see them; turn it on per Reel when you want to test. Only when a Reel is first posted: a live Reel can't become a trial (Instagram's rule). From chat: `bps.py set instagram.trial on` and `bps.py set instagram.graduation MANUAL|SS_PERFORMANCE`.
- **✨ Fit it for every network** (Post tab under the caption, New post step 2, or Ctrl+K; posts with 2+ networks): Claude writes one version of the caption per network, using each network's own rules (hook before "more", tone, length, hashtag cap), same message in your voice. **Review** shows every version next to the current caption with its score change and character count; edit any, **Use this**, **Use all** or **No thanks**. Every change is in Changes, so it can be undone.
- **New look: 200bps Brand System v2.** A φ-curve hero that draws itself on (lime to the knee, Ignition Red after it, a red knee dot with ripples), a live **evidence ticker** of your own numbers (followers, streak, 7-day reach, engagement, follows, post score, best slot; nothing estimated), a segmented tab bar, soft geometry (14px cards, pill buttons, 6px inputs), no drop shadows or tilt, colour-only hovers, slope entrances (up-and-right, 60 ms apart, scroll-driven where supported), a lime **aperture** line when you switch tabs, an **orbit** instead of spinners, a golden-ratio KPI bento in Growth, and a background **8pt grid** that lights up in lime around the mouse. A perfect post score (100) is a breakthrough: red core, lime rings. Light theme uses the deep lime/red. Arabic mirrors the curve.
- **✦ Claude designs it** (Image window → second engine): Claude Code builds the picture in HTML (typography, carousel slides, quote cards, charts) and it's rendered at the exact post size (square 1080², tall 1080×1350, wide 1920×1080, story 1080×1920). Free, no OpenAI key needed, in your brand; it appears in the window by itself. **✦ Ask Claude to change** edits a Claude design (its HTML is kept). From chat: `bps.py image claude --html FILE …`.
- **OpenAI image models stay up to date**: the model list refreshes by itself once a day (in the background), a **New from OpenAI** notice lists models you haven't seen (**Try it**, **Make it my default**, **Got it**), and **↻ Check now** sits in the window and in Settings → Keys → OpenAI. From chat: `bps.py image models --refresh`.
- **Heatmap that explains itself**: two lines on top say what it means (your best hour with its evidence, and your most reliable hour across the week). Point at any hour: its row and column light up and a readout says the average engagement per post, how many posts, vs your average, confidence and what's scheduled there. The key now matches what's drawn (empty, scheduled, this post); "peaks by day" and "audience clocks" fold under **More detail**.
- **Tidier and quicker**: passed checks fold into one line ("11 checks passed · show"); DM automations show on/off and their keywords as chips; idea and automation cards are clean soft cards; press **1-5** to switch tabs; clicking a tab brings its content into view; every number in the ticker opens where it lives.
- **PIX, your Claude, always one tap away**: PIX, the 200bps screen mascot, sits in the bottom corner on every page. Click it or press **N**; **drop files anywhere** on the page (or 📎 Attach, or paste) to send them with your note. Claude's replies pop up as a small bubble next to PIX (questions still open a window); PIX changes its face when Claude is listening, working, done or stuck. PIX also appears in the chat, Claude's messages and the "done" notices.
- **Talk to PIX**: in the dashboard you talk to PIX, not "Claude": Note to PIX, Chat with PIX, PIX's replies and drafts, in English and Arabic. PIX knows every feature (`reference/features.md`, generated from the Guide) and can do anything the app does from the chat; public actions still need your yes or a typed go (`reference/pix.md`).
- **PIX is more alive**: a different trick each time you hover (wave, peekaboo, high five, wink, peace, a full spin that shows its back, cheer, head scratch); wiggle the mouse over it and it gets shy (the sheet's blush strokes); squash and stretch on bounces; a soft floor shadow and real depth on hover; glances 3/4 left and right, looks at you, winks when the mouse rests; looks at whatever just happened (a toast, a click, a tab). In the chat it reads along as you type (curious, thinking on a "?", shy on a thanks, cheering on a "!"), catches your note as it flies in, shows "…" on its screen while it works, presents the reply, thumbs-up when done. PIX also appears in reply bubbles, questions, the splash and the drop screen.
- Fixed: chat replies had a sliced accent line next to PIX's face.
- Fixed: in a long chat, messages were squeezed and their text spilled out of the bubble.
- The open dashboard reloads itself (quietly, no splash) when its files change, so fixes show up without a manual reload; it waits while you're typing or in a window.
- **PIX is cel-shaded** (cartoon look: flat lit and shadow tones, bold outlines), and the thumbs sit on the inside of the hands, as on the sheet.
- **Now a Claude Code plugin** with its own marketplace: `/plugin marketplace add artisanv/200bps-publish` then `/plugin install 200bps-publish@200bps`; turn on auto-update once. The skill lives in `skills/200bps-publish/` and still works on its own.
- **PIX's gloves match the model sheet**: rubber-hose cartoon gloves with a black back and white palm side, a thumb and four puffy fingers, a white cuff ring and a short black forearm. Fists, pointing and thumbs-up show the black back with the white fingers curled under.
- **PIX in 3D**: the dock's PIX is now a live 3D model built from the model sheet (the black slab, the mint line, the lime eyes, the back with screws and the 200BPS.AI mark, the floating gloves). It floats, follows your mouse with its eyes and body, blinks, bounces when you press it, and acts out every moment with expressions and gestures from the sheets (listening, typing, thinking, presenting, thumbs-up, celebrating, shrugging with X eyes, asleep, surprised, clapping, peace signs). Falls back to the pictures if 3D isn't available. three.js is bundled locally (MIT).
- **A 1.5-second splash** each time you open the dashboard: the curve draws, PIX waves, the name lands (click to skip; it doesn't show when the dashboard reloads itself after an update).
- **PIX has a face for every moment**: listening, working, asleep when Claude Code is closed, waving on hover, presenting a reply, thumbs-up when done, shrugging when something failed, clapping when your files arrive.
- **Fixed: videos had no sound in the post window.** The hover preview muted any video under the mouse, including the player. Players are never muted now; a bigger 9:16 player opens in a wide window and starts with sound (if the browser blocks that, one big ▶ Play with sound button does it).
- **■ Stop anything that's running**: in the jobs list and under any note Claude hasn't finished: making images, a Claude design, a Zernio refresh, a key test, unpacking, or a note to Claude. Publishing and batch scheduling can't stop halfway, so they have no Stop.
- **Heatmap verdict**: point at any hour for one small card: **Good / OK / Weak time** compared with a typical hour (the median, so one viral post can't skew it), plus how carousels, videos and photos did there and on which network. Your own posts only.
- **Post to** (Post tab): every connected network as a big switch; tap to turn it on or off for this post.
- **Posts: play it here**: ▶ on a video plays it with sound inside the dashboard, with the post's results per network (reach, views, likes, comments, shares, saves, follows). No link out to Zernio.
- **Inbox: ⊘ Ignore** a comment that needs no reply, or **Ignore all**; one-click Undo.
- **More life**: a lime opening once per visit, press rings on main buttons, charts that draw themselves, bars that grow from the baseline.
- Fixed: the calendar, idea bank and DM automation cards got oval corners from one radius applied too widely.
- Guide, hover tips, READMEs in English and Arabic.

## 1.19.0 (2026-11-04)
- **🅰🅱 Test two hooks** (Instagram Reel: Post tab → Preview → Test two hooks, or Ctrl+K): version B gets a different first line (write it, or **✨ Ask Claude for hook B**) and optionally a different cover. A typed **go** posts both as Instagram **Trial Reels** at the same time, so only non-followers see them and your followers aren't touched.
- **Hook tests** (Growth): **Check results** shows A vs B from your own Zernio numbers: views, reach, skip rate, average watch time, likes, shares, saves, follows. A winner only with 100+ views each, 48 hours and a clear gap (skip rate 5+ points, else watch time 10%+); otherwise "too close to call". Then share the winner to followers in the Instagram app (Instagram has no API for it), with a button that opens it.
- Guide, hover tips, READMEs in English and Arabic.

## 1.18.1 (2026-11-04)
- **See your LinkedIn poll after scheduling and after it's live**: open the post in Posts or Plan for the poll card (question, choices), "Opens when it's posted · open for 1 week", then "Open · 3 days left · closes …" or "Closed …", LinkedIn's impressions, reactions, comments and reposts, and **See the votes on LinkedIn ↗**. LinkedIn doesn't share poll votes with apps, so the vote split stays on LinkedIn. Polls get a ☰ Poll label in Posts and Plan; reposts show their link.

## 1.18.0 (2026-11-04)
- **♻ Recycle your best posts** (Growth → Top posts → ♻, a ♻ on each row, or Ctrl+K): Zernio re-posts a published post every 1-12 weeks or months, up to a set number of times (or until you stop it), from the date you pick. Add 2-20 new caption versions and each repost uses the next one; **✨ Ask Claude for new hooks** writes 3-5 in your voice. Ranked from your own results (follows, then saves + shares, then reach). Starts after a typed **go** and is read back from Zernio (next repost date, how many made); **Stop recycling** any time. Up to 10 at once; TikTok is never recycled.
- **The poll or repost shows in the Preview card** under the LinkedIn caption, before you schedule it.
- **Text-only posts no longer show a to-do** on LinkedIn and Facebook (it was an info line you could "fix").
- Guide: version and build, Instagram Reels up to 15 minutes, heatmap shading by rank. Hover tips for every new control, in English and Arabic.
- **LinkedIn polls**: Network settings → LinkedIn → Poll. A question (up to 140 characters), 2-4 choices (up to 30 each, with live counters), open for 1 day, 3 days, 1 week or 2 weeks, and a live preview. Checks block a half-filled poll.
- **LinkedIn reposts**: Network settings → LinkedIn → Repost. Paste a LinkedIn post link; your caption becomes your comment above it.
- **Text posts**: New post now works with no media; just write the caption. LinkedIn and Facebook take it (the others are skipped with the reason). A folder with only caption.txt also opens.

## 1.17.1 (2026-11-03)
- **Fixed: "When your audience engages" (Plan tab) could be empty.** It was drawn only with the Growth tab, so picking a network there (Instagram, LinkedIn…) left the Plan heatmap blank. It now draws on its own, whatever network Growth shows.
- **Fixed: one viral hour washed out the heatmap.** Shades were scaled to the single busiest hour, so every other hour got the faintest step and the map looked empty. Hours are now shaded by rank (5 steps), in the heatmap and the calendar's hour grid; the 1-2-3 best slots are unchanged.

## 1.17.0 (2026-11-01)
- **Networks on or off for a post** (⇆ Networks… in a post's window, its network icons, or right-click in Plan): one switch per network and account, for any number of networks. A scheduled post changes in Zernio after a typed **edit** (read back); networks already published always stay; at least one stays on. A published post can be taken off one network (typed **remove**) where the network allows it (Instagram, TikTok and Snapchat don't let apps delete posts).
- **Version and build** shown in the top bar (wide screens), the footer and Settings: "v1.17.0 · build YYYYMMDD.HHMM", updated by itself with every change.
- **Post to several accounts on one network**: when a network has more than one account in Zernio, the Post tab shows **Post to these accounts**; tick each one. Same caption and settings on each; recorded in Changes, so it can be undone.
- **Copy and paste right in Plan**: a ⧉ on every calendar post copies it in one click; right-click a post for View, Copy, Move, Edit or Cancel; right-click a day or an hour for Paste here (at that hour). The day window lists View and Copy on each post.
- **Copy a post to another day**: a post's window → **Copy** (or point at it in Plan and press Ctrl+C), then a day → **Paste here** (or Ctrl+V on a day or hour). Same media, networks, accounts and settings; pick the time, edit the caption if you like. Scheduling the copy needs a typed **go**; "Save as a draft in Zernio" publishes nothing. A local draft is copied as a new local draft. When the post has a DM gift, **🎁 Also copy the gift** (unticked by default) recreates it on the copy.
- **Guide**: every new feature has a short line in English and Arabic.
- **Many accounts per network** (Growth): tabs list networks with their account count (Instagram · 6), so the bar never crowds. Click a network with several accounts for a dropdown of its Zernio accounts: **All accounts** (added up, with a sortable accounts-side-by-side table) or one account's own dashboard; ☆ pins favourites to the top; a search box past 8 accounts; **+ Connect** adds another network or account through Zernio. Goals and best times are per account.
- **Networks per post** (Posts and Plan): the first network's icon and **+N** for the rest; click it for each network's account, status, time, link and error.
- **▶ View the whole post** from Growth (top posts, every network) and from each Inbox comment: every slide, the full video with sound, or the PDF, full screen.
- **Batch schedule on the Post tab** too (next to New post, and on the empty New post card).
- **Notes to Claude: Enter sends**, Shift+Enter or Ctrl+Enter adds a new line (chat, replies to Claude, fix requests).
- **UI audit (every page and window, English + Arabic, light + dark, desktop to phone): nothing cut off or overlapping.** Fixed: the day window's right column, follower numbers spilling out of their card, chart labels cut ("1,27"), goal ring text, the brand name on phones, the bell badge in Arabic, idea checkboxes over long titles, calendar controls on phones, long links in Activity, and a Growth page wider than the phone screen in Arabic.
- **Comment times** (Inbox): each comment shows its day and time plus how long ago. **🕒 Times in** picks the clock: your country (default), a country where your audience is (with its share), this computer's clock, or any time zone; remembered on this computer.
- **One dashboard per network** (Growth): tabs for All networks, Instagram, LinkedIn… Each network shows its followers (this week, 30 days, 90-day chart, "updated …"), its **own goal**, the last 30 days vs the 30 before (posts, impressions, reach, engagements, engagement rate, new followers), best times that beat your average, posting rhythm (8 weeks) and top posts.
- **Archived posts**: add a .zip (or .7z, .rar, .tar.gz…) as a post. It's unpacked safely into my-posts/ (no files outside it, zip-bomb guard, the same archive reuses its copy); one holding several post folders goes to Batch schedule. Chat: `bps.py analyze post.zip`; `batch prepare` takes archives too. Picking a **folder that holds a zip** works too (New post → A post folder, Batch schedule, chat): it's unpacked inside that folder, and a zip with its own folder inside isn't nested twice.
- **PDF + photos in one post**: LinkedIn gets the PDF as a document post, Instagram/Facebook/TikTok get the photos (Zernio `customMedia`), in one post.
- **Fixed: a PDF-only post was blocked by Instagram.** Instagram is now skipped with the reason (like Facebook, TikTok and Snapchat), and the post goes to LinkedIn.
- **Inbox sees what you did in the Instagram app.** A comment you replied to under it, @mentioned in your own comment, or answered in DMs (sent by you, not an automation) moves to **Handled** by itself: "You replied on Instagram" / "You @mentioned them" / "You answered in DMs"; hover shows what you wrote. Before, replied comments silently vanished from the list. A like alone shows "♥ You liked it" but stays waiting.
- **✨ Ask Claude to draft replies** (Inbox): Claude writes a reply in your voice for every waiting comment. Each draft shows on its comment; **Use it** opens the reply box with it, **Send reply** posts it; **Send all drafts** shows every draft, then posts them all with one confirm. Nothing is sent without your click. Chat: `bps.py inbox waiting`, `bps.py inbox draft --comment ID --text "…"`.
- **Gift funnel** (Inbox → DM automations): for each gift, how many commented the keyword → got the follow-first message → followed and tapped → got the gift → opened the link, from Zernio's own counts, with a link to the post.
- **Follower freshness**: "updated 12 hours ago" by the follower chart and each account (Zernio refreshes follower counts about once a day); it turns amber after 36 hours.
- **Fixed: the Inbox missed comments.** It read only the first 5 posts in Zernio's list (many with no comments) and 10 comments each, so a busy post could be skipped entirely. It now reads every post with comments (up to 10) and every page of comments (up to 100 per post).
- **Fixed: Send gift / Reply clicks could be lost.** While Claude worked, the dashboard redrew the Inbox every few seconds, replacing the Confirm button (and the text box) under your mouse. It no longer redraws while a reply or gift box is open. A refused gift is now written to the log too.
- **Fixed: the Zernio refresh progress could pass 100%.**
- **Inbox knows what your DM automation already did.** It reads Zernio's automation log, so comments the automation answered move to **Handled** by themselves: "✓ Auto: gift sent", "Auto: gift sends when they follow" (they got the follow-first message) or "Auto: skipped by the automation". Before, they stayed in Waiting and looked unanswered.
- **No more refused manual gifts.** Send gift is hidden on comments whose one private message is already used (by the automation). If the automation failed, the comment stays in Waiting marked "Auto gift failed", with the reason on hover.
- Handled comments show what happened: "Marked handled", "Gift sends when they follow", "Not a follower · no gift".
- **Instagram Reels up to 15 minutes** (was 90 seconds), per Zernio's current docs.
- Hover tips and a Guide entry ("Automatic gifts") in English and Arabic.

## 1.16.0 (2026-10-18)
- **New networks: Facebook, TikTok and Snapchat.** Connect them from Posts → + Connect account. A post goes to every connected network that can show it; the others are skipped with the reason.
  - Facebook (a Page): Feed post, Reel (with title) or Story; first comment, save as a draft in Facebook's Publishing Tools, pick the Page.
  - TikTok: who can see it (your account's real choices), comments / duets / stitches, promotional and AI labels, send to your TikTok inbox as a draft, and TikTok's required "I previewed it and agree" — given by you only, asked again after any change.
  - Snapchat: Story, Saved story or Spotlight, with each one's limits checked.
- **New post in 4 steps**: media & caption → check & improve (edit the caption, ask Claude to fix each item, its before/after right there) → time (your best slots, any minute, or right away) → review & schedule (gift, type go).
- **Edit images like ChatGPT**: mark the picture with pins, boxes, paint or a loop, write a note per mark, full screen. "Only change the marked spots" keeps everything else pixel-for-pixel (the edit is pasted onto the original). Edit any picture from your computer, Save as… / Save to folder with your file manager, and Create an image inside New post.
- **Plan: Month · Week · Day.** Week and Day show the hours with your best hours shaded; drag a post to move it (type move), click or drag an empty time to plan one, edit a scheduled post's caption (type edit).
- **Inbox**: each comment with its post and the post's gift; reply, send the gift privately (one per comment), hide, delete (type delete), and labels kept on this computer.
- **Notes to Claude show live status**: waiting → Claude got it → working (with the step) → done or couldn't, Claude's answer under your note, a notice when it finishes, and the **Activity** bell listing everything. Claude reports with `bps.py say --to ID --status working|done|failed`.
- **Clearer DM gift**: one sentence that says exactly what will happen, a live storyboard of every scene people will see, and your own follow-first messages.
- **Idea bank tools**: select, delete with undo, clear all, edit, add your own, save as a document (.md) or a backup (.json), load a backup.
- **Full post viewer**: every carousel slide, the full video with sound, or the PDF, full screen.
- **Color-blind mode** (Settings): safer colors plus shapes and marks, so no status relies on color alone.
- Every new feature has hover tips and a Guide entry in English and Arabic.
- Fixed: two dashboard requests saving the same file at once could fail; the background animation could throw errors while the page loaded.

## 1.15.2 (2026-10-11)
- **Fixed: a DM gift's automation id wasn't saved.** Zernio now returns the new automation as `id` (not `_id`), so the post lost track of its gift (the gift itself worked). Both are read now.
- **Growth → "New follows · 7 days" no longer shows "–".** When Zernio has no follow count for the week, the card shows the change in your follower count instead (net new followers, this week vs the week before).

## 1.15.1 (2026-10-11)
- **Fixed: notes to Claude could loop, go unanswered or disappear.** The dashboard and Claude now take turns on the notes and replies files (a file lock on Linux, macOS and Windows), so neither side overwrites the other. In a stress test before the fix, 25 of 500 notes were lost; now 0.
- **Fixed: a note sent while Claude was busy could be marked "✓ Claude got it" without being handled.** `notes --mark-read` now marks only the notes Claude was actually shown (by `watch` or `notes`); anything newer stays unread and the next `watch` returns it. `--ids A,B` marks exact notes.
- **Fixed: the listening loop could stop on a half-written note** (the status light then stayed on "Claude is working" with your note on "Waiting for Claude…"). `watch` now skips an unfinished line and keeps listening; a damaged line is kept in the file, never dropped.

## 1.15.0 (2026-10-09)
- **Claude talks back in the dashboard.** Claude's replies pop up ("Claude says") with answer buttons and a reply box; your answer goes straight back to Claude. Chat: `bps.py say --text … [--to NOTE] [--option A --option B] [--expect]`, `bps.py thread`.
- **"Note to Claude" is now a chat**: your notes and Claude's replies in one thread, live, with "✓ Claude got it" / "Waiting for Claude…" on each of your messages. A badge on the button counts unread replies.
- **Clearer status light**: "Claude is listening" (green), "Claude is working" (pulsing, Claude Code is busy between requests; it no longer flips to "away"), "Claude Code is closed" (grey, after 10 minutes with no sign of it; requests wait).
- Fixed: "No cover yet" no longer shows on top of a chosen Reel cover (Post tab → Cover).
- **Posts tab**: every post shows its full date and time, e.g. "Thu, Oct 29, 2026 · 11:00 AM".

## 1.14.1 (2026-10-09)
- **Everything stays inside the project folder.** A post folder picked outside the workspace (Browse…, New post → A post folder) is copied into `my-posts/<name>` and the copy is used; outside folders are no longer remembered. The built-in folder browser shows the project folder only. The cover renderer keeps its browser profile in `.bps/browser`.

## 1.14.0 (2026-10-09)
- **Background jobs meter** in the top bar: "2 running · 64%" with a thin progress line while anything works behind the scenes; click it for the list (label, current step, progress bar with %, elapsed time, ✓ / ✕ when done). Finished jobs stay for a minute. Also Ctrl+K → "Background jobs".
- Tracked: making images (per image; a moving estimate for one image, capped at 95% until it lands), publishing (upload → create → verify), batch scheduling (per post), large uploads (MB), key tests, refreshing from Zernio (per section), new post folders, and dashboard requests Claude is still working on ("Claude: Writing a caption…").
- Work started from the chat (`bps.py image gen`, `publish --confirm`, `batch run`, `sync`) shows too: jobs live in `.bps/jobs.json`. A job whose process died, or that hasn't reported for 10 minutes, shows as stopped. Chat: `bps.py jobs`.

## 1.13.0 (2026-10-09)
- **Create images with OpenAI** (top bar → **Image**, the Preview card, or Ctrl+K): describe it, optionally add guide pictures (drop / paste / pick, from this post or earlier images), pick shape, quality, how many and model, press Create. Results can be added to the current post, saved to a folder, reused as a guide, made again, downloaded or deleted. Chat: `bps.py image gen|models|list|set|copy|prompt`.
- "Ask Claude to improve it" sends your rough idea to Claude, whose prompt appears in the window with "Use this prompt".
- Default image model in Settings → Keys → OpenAI, filled from your key's live model list (short names first, pinned dated versions after).
- Adding media to a draft is recorded in its history (undoable).
- **New post without typing paths:** one window with **Photos or video** (from your computer, drag & drop too), **My images** (pick several in order = carousel) and **A post folder** (your computer's folder picker or the built-in browser). Reorder slides, name the post, add a caption or let Claude write it. Also on every made image ("New post") and in Ctrl+K.
- **Test any key and see its models** (Settings → Keys): every saved key has **Test**; OpenAI and Anthropic keys list their models (filter, grouped by kind, image models highlighted), Zernio lists its accounts. Last result is remembered in `.bps/keytests.json` (never the key).
- OpenAI and Anthropic keys have their own rows, with OpenAI / Anthropic presets in "Add another API key". A blank name is filled in from the key's shape (`sk-ant-…` → Anthropic, `sk-…` → OpenAI).
- Fixed: keys silently not saving (the empty name field looked filled in; errors are now shown in a red box), the Test button crashing, and failed requests getting no answer. An out-of-date page now says "reload".

## 1.12.0 (2026-10-08)
- **Cancel anything, anywhere** (type "cancel" to confirm):
  - **scheduled / pending / failed / partial posts** are deleted from Zernio so they never go out; the local draft is kept (back under Not uploaded) so you can schedule it again
  - **published posts** are removed from networks that allow it (LinkedIn, Facebook, Threads, X and others); Instagram doesn't allow apps to delete posts, so the window says so and links to the post to delete in the app
  - **local drafts** (never uploaded) are set aside in `.bps/trash`; your post folder is never touched
  - available from a post's details (Posts), the calendar day panel, the Post tab banner, batch results, and Ctrl+K → "Cancel a post" (a list of everything cancellable)
  - chat: `bps.py cancel --post ID --confirm` and `bps.py cancel --draft PLAN_ID`
- Guide and hover tips cover cancelling.

## 1.11.0 (2026-10-08)
- **Hover tips everywhere:** rest the mouse (or move keyboard focus) on a button, tab, card, calendar day, chart or batch control and a short card explains what it is and how to use it, in English or Arabic. Turn them off in Settings → Preferences → Hover tips.
- **Full guide** in Settings → About (also Ctrl+K → Guide): 11 sections covering every feature with how to use it: getting started, publishing one post, batch schedule, the calendar and best hours, Posts, Growth and the goal, Inbox, working with Claude, look and settings, safety, and chat commands.

## 1.10.0 (2026-10-07)
- **Batch schedule** (Plan tab, Posts tab, or Ctrl+K → Batch schedule): Pick posts → Set times → Go.
  - **Pick posts:** every post folder in the workspace as a card with its thumbnail (videos preview on hover); "Select all new"; folders already sent are greyed out
  - **Browse…** opens the computer's own folder picker (desktop portal on Linux, Finder on macOS, Explorer on Windows); a **Folder browser** inside the dashboard works everywhere. A chosen folder can be one post or hold many
  - **Set times:** the weekday's best hour from your own posts (only peaks above your average; the best overall slot otherwise), or one fixed time; every day, every 2 days, or chosen weekdays; skips days that already have a post. Each time says why ("best Wed · +96% · n=5"). Drag or ↑↓ to reorder, edit any time
  - posts with blocking checks are listed apart, with "Ask Claude to fix" and "Remove"
  - **Go:** one typed "go" for exactly that list. The server re-checks everything first (all or nothing), then creates each post in Zernio as scheduled, with live progress per post; a failure doesn't stop the others
  - preparing a batch never changes the post open in the Post tab
  - chat: `bps.py batch scan | prepare | suggest | run --confirm`
- **Background:** the 200bps.ai mark, wordmark and founder name as a faint pattern on the 28° slope, in three depth layers that follow the mouse and lift under the cursor. Still with "reduce motion"; paused in hidden tabs.

## 1.9.0 (2026-10-07)
- **Logo:** the header now shows the approved horizontal lockup from the 200bps.ai brand system (mark | rule | 200bps.ai), using the identity file unchanged. The mark is no longer cropped into a circle anywhere, and light mode uses the approved dark-on-paper version.
- **English matches Arabic:** labels, tabs, buttons, badges and pills use the same plain sentence-case text in both languages (no more spaced-out capitals in English). The last hard-coded English words (day counts, "follow-gated", "Ice breakers", "Trial") are now translated.
- **Calendar:**
  - shows exactly the posts in the Posts tab (published, scheduled, needs attention, not uploaded), on the right local day
  - each post is a chip coloured like its Posts-tab badge, with a legend under the calendar and "+N more" on busy days
  - previous/next arrows point outward in both languages, with a Today button between them
  - Arabic weekday names are shown in full (they were cut to three letters)
- **Hover a video to preview it:** any video tile in Posts (and videos in the post preview) plays muted while the mouse is over it. Off on touch screens and with reduced motion.
- **Follower goal:** the Goal card shows how many followers are left, explains where the goal comes from (setup) and how progress updates (follower count from Zernio, on every refresh), and has a "Change goal" button with quick picks. Saved to `.bps/config.json` through a new local `/api/goal` endpoint.
- **Posts:** status badges on thumbnails are solid, so they're readable over any image.
- **Fix:** the New post card showed the word "null" when there were no drafts.

## 1.8.0 (2026-09-28)
- **Connect accounts from the dashboard** (Settings → Accounts, "+ Connect account" in Posts, or Ctrl+K → Connect):
  - Instagram and LinkedIn today; other networks are listed as "coming soon"
  - opens Zernio's secure sign-in link; you approve on the network's own site and come back to a "Connected" page
  - the dashboard notices the new account, saves it, enables it for posts and refreshes
  - the skill never sees social-network passwords
  - `bps.py connect <platform>` prints the link for use from chat
- **Notices:** always centred, wrapped and inside the screen (LTR, RTL, phones), and they stay up longer for long messages.

## 1.7.2 (2026-09-28)
- The dashboard page reloads itself when the dashboard server restarts (for example after an update), and stays on the current tab. Before, a tab opened earlier kept showing the old data (no thumbnails, every post labelled "Post").
- Cached Zernio data is stamped with the skill version and never reused by a newer version.

## 1.7.1 (2026-09-28)
- **Real thumbnails:**
  - posts now use the platform's own thumbnail from Zernio analytics (`thumbnailUrl`), the same image Zernio's dashboard shows
  - Zernio's stored upload links can 404 after publishing, so each tile falls back through other images and then a video frame
- **A type label on every post, in Grid and List:** Carousel · N slides, Reel, Video, Story, Document, Article, Text or Post, with the real slide count.
- **Posts made outside Zernio** (straight on Instagram and other networks) now appear, marked "posted outside Zernio".
- **Accounts and networks:**
  - every post shows its network and @account
  - a new account filter helps when many accounts are connected
  - posts made outside Zernio are assigned to the only connected account of that network
- **Fix:** follower history asked Zernio for 89 days (the limit is 88), so the follower chart failed. It now uses 87.
- Verified on a real account: 25 posts, 23 with image thumbnails and 2 video frames, 6 carousels with slide counts, 0 posts missing an account.

## 1.7.0 (2026-09-28)
- **Posts: grid view with thumbnails** (the default; switch to List anytime, and your choice is remembered):
  - real images and Reel covers from Zernio, and your own media for local drafts
  - status badges, carousel and video markers, failed posts outlined
  - click a tile for full details: caption, per-platform status, links, errors and actions
- **Idea bank that fills itself:**
  - a "Get ideas" button with an optional topic, plus "More ideas"
  - Claude refills to 5 fresh ideas after every publish or report
  - ideas from topics (not results) are labelled
  - "Ask Claude to draft it" marks an idea Drafted; "Not for me" removes it

## 1.6.0 (2026-09-28)
- **Publish button in the dashboard** (the Go step, the big button on the post path, or Ctrl+K → Publish):
  - it shows a summary, then you type **go**
  - the dashboard uploads to Zernio, creates the post and the approved DM gift, then **reads the post back from Zernio** and shows the verified status per platform, with links
  - no Claude Code permission is involved
  - blocked posts list what to fix instead of offering Publish
  - publishing twice is refused
- Claude's "Publish?" pop-up now publishes the same way. Claude gets a `published` note and reports; it never publishes again.
- The optional Gift step no longer holds back the Publish button.

## 1.5.1 (2026-09-28)
- **New post** button (post path, command bar, or `bps.py clear`): start fresh without deleting anything. The current post moves to Posts → Not uploaded, where "Continue this post" reopens it. A "Start a new post" card sends the next folder to Claude.

## 1.5.0 (2026-09-28)
- **Posts tab:** a mirror of the Zernio account:
  - every post with its real status per platform, live links, error messages, Trial badges, filters and counts
  - local drafts not uploaded yet, plus "Continue this post"
  - `sync` updates each local plan's status from Zernio
- **Publish permission:** `bps.py allow-publish` (asks first; `--yes` adds exact allow rules for `publish --confirm` and `dm --confirm` to `.claude/settings.json`). SKILL.md says what to do if a publish is still blocked.
- **`.env` is 0600** from `init` onward.
- **Only connected platforms:**
  - plans leave out platforms with no connected Zernio account
  - `doctor` warns about them
  - a platform's only connected account is saved automatically
  - `ready` catches a missing account before asking for approval
- **`bps.py set platform.setting value`** for firstComment, collaborators, trial, documentTitle and more. Recorded in history, undoable, re-checked.
- **Fix requests are de-duplicated:** a second click shows the open request or suggestion (`suggest --check` links them).
- **Fix:** a dashboard from another folder is never reused by mistake (it's matched by workspace).

## 1.4.0 (2026-09-28)
- API keys are entered in the dashboard:
  - a "Connect Zernio" card appears when no key is set
  - Settings → Keys lets you replace, test or remove keys, or add any other API key
- Keys are written only to the workspace `.env`, with owner-only (600) permissions and git-ignored. The page sees only a masked form (`sk_…1234`). Requests without the session token or from another site are refused.
- The Zernio key is tested as soon as it's saved, and readiness updates immediately.
- Tested: 12 key checks and 36 interaction checks pass; motion is unchanged (still at idle, 60 fps scrolling).

## 1.3.2 (2026-09-28)
- Calm motion. Things move only when you act or when data changes:
  - removed the looping hops, bobbing, blinking and pulsing; only a slow "Claude is listening" glow remains
  - removed scroll parallax and the pointer tilt on large cards; small tiles keep a gentle, eased tilt
  - card depth is now one solid edge (was 6 stacked shadows), and cards no longer each get their own graphics layer
  - softer pop-up and tab transitions
- Validated in headless Chrome at desktop and phone sizes:
  - idle: 0 DOM changes, 0 animation restarts, 0 layout shift
  - scroll: every frame 16.7 ms (60 fps), 0 long tasks
  - 36 interaction checks pass with no JS errors

## 1.3.1 (2026-09-28)
- Smoother animations: the dashboard redraws only when data changes (it used to rebuild every 2 s, replaying entrance animations). The score ring and progress bar glide from their previous values, cards enter once, and the tilt eases.

## 1.3.0 (2026-09-28)
- Undo and history:
  - ↺ undo on each step of the post's path
  - a Changes timeline with Revert on every choice
  - CLI: `history`, `revert`, `undo-step`
- Back button (top bar), plus browser and phone back to close pop-ups or return to the previous tab.
- Gift step opens a real pop-up with an On/Off switch, keyword, message, link and follow-gate, saved instantly. It used to only message Claude.
- Peak times with evidence:
  - each weekday's own best and 2nd-best hour
  - lift vs your average, post count and a confidence badge
  - ranked by a shrunk average, so one lucky post can't top the list
- Audience clocks: follower countries → time zones, the share on your clock, the best slot in their local time, and a mismatch warning.
- Softer shape: rounded cards, buttons and pop-ups; pill badges.
- Button audit: 49 automated interaction checks pass with no JS errors.

## 1.2.0 (2026-09-28)
- The dashboard opens automatically every time the skill runs, and reuses one that is already running.
- Fully responsive:
  - phone: bottom tab bar, bottom-sheet pop-ups, compact journey bar
  - tablet: 2-column layouts
  - wide screens: a wider page
  - no sideways page scrolling; wide charts and tables scroll inside their cards
- No overlaps: no floating elements ("Note to Claude" is in the top bar, or the tab bar on phones). Notifications appear one at a time under the top bar. Heatmap rank cells stay inside their squares.
- "Sent" feel: the pop-up flies back into depth, a 3D chip flies to the "Claude is listening" light, and notifications are floating plates.

## 1.1.0 (2026-09-28)
- Platforms: Instagram and LinkedIn only. Facebook and Threads are switched off in code for now.
- Caption fix suggestions: before/after with the score change; approve, edit or reject; backups and undo.
- Reel covers: pick a video frame, use your own image, or have Claude design one in your brand (headless Chrome). Profile-grid crop preview.
- Human in the loop: dashboard pop-ups (choices, frames, fixes, publish with a typed "go"), "Note to Claude", and a listening mode (`watch`).
- Clickable checks, heatmap slots, calendar days and ideas.
- Heatmap: 5-step scale, ranked best slots (1/2/3) and a top-times list.
- Simplified layout:
  - 4 tabs (Post, Plan, Growth, Inbox) and a settings drawer
  - a journey bar with a "Next step" button
  - a command bar (Ctrl/⌘ + K)
- Look: 2.5D depth and tilt, chamfered bevels, parallax, count-ups, 3D pop-ups, lime cubes. Light/dark themes; 12h/24h clock.

## 1.0.1 (2026-09-28)
- Added: About tab (who made it, what it does, how to use it, contact links).
- Fixed: dashboard audience (age, gender) plus follower history, post stats, comments and automations now read Zernio's documented response shapes.
- Added: top countries with full names; age groups in order; gender labels in Arabic and English.

## 1.0.0 (2026-09-27)
First release.
- Readiness checks and a first-run setup wizard.
- Post folder analysis:
  - caption, hashtag, SEO, call-to-action and restricted-wording checks
  - media spec checks (read-only)
  - a 0–100 score with tips
- Best time from the account's own Zernio analytics, with a minimum-data threshold.
- Publishing to Instagram, Facebook, Threads and LinkedIn, after the user approves in chat. Includes Trial Reels, Reel covers, location, first comment and collaborators.
- Follow-gated comment-to-DM gifts (opt-in for each post) and Instagram ice breakers.
- A branded local dashboard in Arabic and English:
  - post preview, growth, calendar, inbox and idea bank
  - streak, goal ring, "since last visit" and milestones
