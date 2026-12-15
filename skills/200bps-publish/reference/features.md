# 200BPS.ai | Publish: every feature (for PIX)

Generated from the dashboard's Guide by `tools/gen_features.py`. Answer users from this, in their language.

## English

### Get started

- Open Claude Code in your posts folder and type `/200bps-publish set me up`. This dashboard opens by itself.
- **The top of the dashboard**: the curve is your growth (lime is steady work, the red dot is the breakthrough). The strip under it rolls your own numbers from Zernio: followers, streak, 7-day reach, engagement, follows, the post score and your best slot (hover to pause). A post score of 100 gets the red breakthrough dot. Move the mouse to light up the grid.
- **PIX, your assistant**: PIX (the 200bps screen mascot) in the bottom corner is always there. Click it or press **N** to write to PIX. **Drop files anywhere** on the page (or **📎 Attach**, or paste) to send them with the note. PIX is a live 3D figure: it follows your mouse, blinks, bounces when you press it, and shows what PIX is doing (listening, typing, thinking, thumbs-up, shrug). PIX's replies pop up right next to it; questions still open a window. Anything running can be stopped: **■ Stop** in the jobs list or under your note. A short splash plays when you open the dashboard; click it to skip.
- **Talk to PIX like a person**: ask how anything here works ("how do I recycle a post?"), or ask it to do things ("fit this caption for LinkedIn", "make a carousel cover", "move Friday's post to 7 PM"). It does them and tells you the result; anything public still waits for your yes or a typed go. Hover PIX for a trick, wiggle the mouse over it, or press it.
- **Post to** (Post tab): tap a network to switch it on or off for this post. **Posts**: ▶ on a video plays it with sound inside the dashboard, with its results (reach, likes, saves…). **Inbox**: **⊘ Ignore** a comment that needs no reply (or **Ignore all**); Undo is right there.
- **Heatmap verdict**: point at any hour for a small card: **Good / OK / Weak time** compared with a typical hour, and how carousels, videos and photos did there, per network. From your own posts only.
- **Quick moves**: press **1-6** to switch tabs (Today, Post, Posts, Plan, Growth, Inbox); click any number in the strip to jump to it. In **Checks**, passed checks fold into one line so what needs you stands out. In the **heatmap**, the two lines on top say what it means; point at an hour to read its numbers.
- Paste your Zernio API key in the **Connect Zernio** card and press Save. It's tested right away and stays in this folder's .env file.
- Answer the one-time setup questions (accounts, keywords, words to avoid, goal…), or say "defaults".
- Connect Instagram, LinkedIn, **Facebook**, **TikTok** or **Snapchat** from **Posts → + Connect account**. You approve on the network's own site.
- **Zernio's account limit**: Zernio connects only 2 accounts until you add a payment method to your Zernio account. If you reach it, the dashboard says so in a window (and Settings → Accounts shows “2 of 2 accounts used”), with **Open Zernio ↗** and **Try again**. It's Zernio's rule; your posts and connected accounts keep working.
- A post goes to every connected network that can show it: TikTok takes videos and photo posts (no PDFs); Snapchat takes one photo or one video. Skipped networks are listed with the reason.
- **TikTok** needs two things from you before it can be scheduled: who can see it, and your OK that you previewed the post and agree to post it (asked again if the caption or media change). You can also set comments, duets, stitches, a promotional label, an AI label, or send it to your TikTok inbox as a draft.
- **Facebook** (a Page): Feed post (text, a photo, up to 10 photos, or a video; no mixing), Reel (one vertical video, 3-90 s, optional title) or Story (one item, 24 hours, no caption). Add a first comment, save it as a draft in Facebook's Publishing Tools, and pick the Page if you have several.
- **Snapchat**: choose Story (24 hours, no caption), Saved story (stays on your Public Profile, title up to 45 characters) or Spotlight (video only, caption up to 160). Snapchat needs a Public Profile.

### Today: start here

- **Today** is the first tab (press **1**). At the top: how many things need you, or **All clear**.
- **Needs you**, most urgent first, each with one button: PIX waiting for an answer, a post that failed, a post with a time that is only on this computer (nothing goes out until you press Publish and type go), comments and messages waiting for you, Trial Reels at 3 days, posts that arrived from Content OS.
- **Coming up**: the next 7 days, every post with its time, type and networks. Click one to open it. A day with no post shows **＋ Plan a post**.
- **Today in Simple**: only the essentials: what needs you, the days that have posts (the free days together in one row of **＋** buttons) and three big buttons: New post, Note to PIX, Point at something. A line at the bottom says what Pro adds.
- **Today in Pro**: also **your numbers** on top (followers, reach, engagement and new follows for 7 days, DM gifts sent and how many opened the link; click one for Growth or Leads), an alert when 3 or more days this week have no post (with Batch schedule), **★ the best hour** next to each free day (from your own results, only when it beats your average), Trial Reels at 3 days, and every tool (Batch schedule, Create an image, Trial Reels, Leads).
- **Start something**: New post, Batch schedule, Create an image, Note to PIX, Point at something.
- **Simple or Pro** (top of Today, Settings → Preferences, or Ctrl+K): Simple shows the everyday tools and hides the advanced ones (hook tests, recycling, Stories from a post, Trial Reels, the Profile view, Interactions, the change list, Growth per network, Audience, the build number). Pro shows everything. Nothing is switched off. New users start Simple; if you already had posts you start Pro.

### Publish one post

- Make one folder per post: `caption.txt` plus images, one video (Reel) or a PDF. Optional: `caption.linkedin.txt`, `cover.jpg` (the Reel cover; with no video it is the first slide).
- Type `/200bps-publish posts/my-post` in Claude Code, or use the **New post** card: photos or video from your computer, your images, a post folder, or **Create an image**.
- **Archive (.zip, .7z, .rar…):** add it like a photo, or pick a folder that holds it. It's unpacked and opened as the post.
- **PDF + photos:** LinkedIn gets the PDF; the other networks get the photos.
- **Instagram Reels** can be up to 15 minutes long.
- **🧪 Trial Reel** (an Instagram Reel: Post tab → Network settings → Instagram, or New post step 2): tick **Trial Reel** and Instagram shows it to non-followers first. **After the trial**: **Automatic** shares it to your followers if it does well; **Manual** lets you share it yourself in the Instagram app. Only when it's first posted: a Reel already live can't become a trial. The default for new Reels is in Settings → Preferences (Off unless you change it). Posts shows a **Trial** badge.
- **🧪 Trial tracker** (Posts → **Trial Reels**, or Ctrl+K → trial): **Live now** lists every Trial Reel that is live, with how many days it has been a trial and its views. From day 3 a card also appears at the top. **Make it a regular Reel** shows the two real ways: **1. Share it in Instagram** (opens the Reel; you press Share there, then **I shared it** here) or **2. Post it again as a normal Reel** (same video and caption, a time you pick, your typed go). **Keep it a trial** closes the question. No app can switch a live Trial Reel itself: Instagram allows that only inside its own app.
- **⭕ Story**: two ways. **A new post as a Story**: Post tab → Network settings → Instagram → **Story** (one photo or video; no caption, first comment or gift on a Story). **A post you already have**: right-click it in Posts or the calendar (or open it) → **Story…**: tick the slides (the cover is ticked), choose Instagram and/or Facebook, then **With the post** (5 minutes after it), **Pick a time** or **Now**, and type go. Each slide is its own Story, a minute apart. Instagram lets apps post only the photo or video: stickers, GIFs, links, music and the re-share sticker are added in the Instagram app.
- **Text post, LinkedIn poll or repost:** in **New post**, add no media and just write the caption. In step 2 (or Post tab → Network settings → LinkedIn) pick **Poll** (a question, 2-4 choices up to 30 characters, open 1 day to 2 weeks) or **Repost** (paste a LinkedIn post link; your caption becomes your comment). Facebook, if on, gets the caption as a text post.
- **See your poll any time:** before scheduling, in the Post tab's Preview; after scheduling or posting, open it in Posts or Plan: the poll card, how long it's open (time left once live), LinkedIn's impressions, reactions and comments, and **See the votes on LinkedIn ↗** (LinkedIn doesn't share votes with apps).
- **Fix = one version per network**: on a post with 2+ networks, **Ask PIX to fix** on any check writes a caption for each network (its own length, hook, tone and hashtags) and the same Fix button opens them side by side: use all, some, edit, or no thanks.
- **The gift is Instagram only**: people follow you, comment your keyword, and the link comes in their DM (the follow is checked inside the DM). The Instagram caption must say so (a check warns if it doesn't); other networks don't ask for the keyword, because nothing is sent there: on LinkedIn and Facebook the link goes right in the caption, with a follow line and a question; TikTok and Snapchat say “link in bio”. Checks warn if a caption gets this wrong.
- **✨ Fit it for every network** (Post tab under the caption, New post step 2, or Ctrl+K; a post with 2+ networks): PIX writes one version per network (hook placement, tone, length and hashtag limits), same message in your voice. **Review** shows each next to the current caption with the score change; edit, **Use this**, **Use all** or **No thanks**. Undo from Changes.
- **Several accounts on one network?** Tick them under **Post to these accounts**. Same caption on each.
- **New post in 4 steps:** pick the media and type a caption (or leave it to PIX), then **Check & improve** (edit the caption yourself or ask PIX to fix each item; its before/after appears right there), **Time** (your best slots, any day and minute, or right away) and **Review & schedule** (add a gift, type **go**).
- Follow the path at the top of the Post tab: **Check → Cover → Time → Gift → Go**. "Next step" always does the next thing.
- **Check:** red items block publishing. Click one and PIX shows a before/after; approve, edit or reject. Your original is kept.
- **Score (0-100):** how ready the post is, with the tips that raise it.
- **Cover** (Reels): a frame, your image, or a design by PIX. It sits on a 3D phone that follows your pointer; "Grid view" lays it flat and shows the profile crop.
- **Time:** your best time from your own data, or any day/hour you click.
- **Gift** (optional): people who comment a keyword on Instagram get your DM (with a link button if you like), and you can require them to follow you first. The gift window says it in one sentence and shows each scene people will see, live as you type; it starts only when the post goes live.
- **Go:** press Publish and type **go**. The dashboard uploads to Zernio, then reads the post back to prove it's there.

### Create and edit images

- Open it from **Image** at the top, **+ Create image** in the Post tab, **New post → Create an image**, or Ctrl+K.
- **Two engines:** **OpenAI image** paints photos and illustrations (needs your OpenAI key, uses its credit). **PIX designs it** builds the picture in code (text, carousel slides, quote cards, charts) at the exact post size (square, tall 4:5, wide or story), free. Claude Code must be open; the design appears in the window by itself. **✦ Ask PIX to change** edits a PIX design.
- **New models:** the OpenAI model list refreshes by itself once a day. A new model shows a notice: **Try it**, **Make it my default** or **Got it**. **↻ Check now** (in the window and in Settings → Keys → OpenAI) asks OpenAI right away.
- **Create:** describe the picture (or press "Ask PIX to improve it"), add guide pictures to keep a style, face or product, pick shape, quality and how many.
- **One image or a carousel:** **One image** makes several tries of the same picture so you keep the best. **Carousel** makes slides that go together (same style, in order: cover, points, closing) and **▦ Make a carousel post** opens New post with them in order. Write **Slide 1: … Slide 2: …** to say what each slide shows.
- **View here:** click any image to see it big inside Publish, not in a new tab. Scroll through the carousel (Slide 2 / 6), the new results or all your images with **← →**, the mouse wheel, a swipe or the thumbnail strip. **⤓ Download**, **Use as guide** and **▦ Make a carousel post** are right there; **Esc** closes.
- **Save as a project:** **💾 Save all as a project…** on new results, or **☐ Select** in Your images to pick any (click order = save order). Save them as a **new project** (my-projects/, files 01, 02 … plus project.json with the prompts), **add to a project**, or make the project **anywhere on your computer** (pick an empty folder and it becomes the project; a folder with files gets a project folder inside). After saving, **▦ Make a carousel post** starts the post right away. **Save each to a folder…** copies them one by one without a project folder; one image still has **Save to folder** and **Save as…**.
- **How many:** 1, 2, 4 or **Any number** (up to 20). **As my prompt says** uses the number you wrote ("6 slides", "خمس صور", or your Slide list). **Recommended**: PIX decides for its designs; with OpenAI it uses your prompt's number, else a sensible count (5 slides for a carousel; for one image 4 drafts, 2 standard, 1 best). OpenAI makes 4 at a time, and each image uses credit.
- **Edit:** press **✎ Edit** on any image, or **Edit a picture from my computer**. Mark the picture with **Pin / Area** (click or drag), **Paint** (brush S, M, L) or **Surround** (draw a loop), and write a note for each numbered mark.
- **Only change the marked spots** (on by default): only your marks change, and everything else stays pixel-for-pixel the original. The edit keeps the original's size.
- **Full screen** shows the picture large with your notes beside it. The edited version appears right in the editor; the original is never changed.
- **Save to folder** and **Save as…** open your computer's own file manager, so you choose where it goes. **Add to post** puts it in the open draft.
- In **New post → Create an image**, press **Add to new post** on the result to drop it into the post you're making.

### Batch schedule (many posts at once)

- Open it from **Post**, **Plan** or **Posts** → **Batch schedule**, or Ctrl+K.
- **1 Pick posts:** every post folder here appears as a card. Click to select, or "Select all new".
- **Browse…** opens your computer's folder window, for folders anywhere. **Folder browser** does the same inside the dashboard.
- **2 Set times:** choose the start day, how often (every day, every 2 days, or chosen weekdays) and the time (your best times or one fixed time). Days that already have a post are skipped.
- Each time shows why it was picked (e.g. "best Wed · +96% · n=5"). Drag ⋮⋮ or use ↑↓ to reorder; edit any time directly.
- **3 Go:** review the list, type **go** once. Every post is created in Zernio as scheduled, with a live tick per post. Nothing goes out now.
- Posts that can't be scheduled yet are listed apart, with "Ask PIX to fix".

### Incoming posts (from Content OS)

- When another app (like **Content OS**) sends posts here, the **📥** button appears in the top bar. Its number counts the posts not scheduled yet.
- Click it to see every post that arrived, oldest first, each marked **New**, **Open now**, **Seen**, **Fix first** or **✓ Scheduled**, with its time.
- **Open** shows a post in the Post tab. The post you had open is kept, with all its changes. **Next post →** goes through the waiting ones in order.
- On an incoming post, the Post tab shows **📥 From Content OS · post 1 of 2** with **‹ Previous** and **Next ›**.
- **Schedule all** opens the Go step of Batch schedule with every post that has a time, at that time: check the list, type **go** once. Posts with no time, a time that has passed or something to fix wait until you open them.
- **✕** takes a post off the list (the post stays in Posts); **Clear scheduled** removes the ones already done. A post leaves the list by itself 14 days after it arrived.
- When several posts arrive at once, a message tells you how many, so none gets lost.
- Keep clicking around while PIX works: PIX changes the exact post you asked about, never the one you just opened, and a caption fix you approve lands on the post it was made for.

### Updates: always the newest version

- Once a day the dashboard checks GitHub for a newer 200bps Publish. Nothing about you, your posts or your keys is sent: it only reads a small release file.
- When one is out, a card at the top shows **what's new** and the exact command for your install, with **Copy**: `/plugin marketplace update 200bps`, then `/reload-plugins`. Installed from the zip? It links the new zip instead.
- **Later** hides the card until the next version. **Ctrl+K → Check for updates now** asks right away. Settings → Preferences turns the daily check off.
- Best of all: turn on auto-update once (`/plugin` → Marketplaces → 200bps → Enable auto-update) and every update reaches you by itself.
- Posts that arrive from another app in a folder with a generic name (like `output/instagram`) are copied into `my-posts/` under the first words of their caption, so every post folder has a real name.

### Plan: calendar and best hours

- The calendar shows exactly the posts in the Posts tab. Colours: **lime** published, **blue** scheduled, **red** needs attention, **outline** not uploaded.
- ‹ and › change month (or week, or day); **Today** jumps back. Switch **Month · Week · Day** at the top.
- **Week and Day** show the hours, with your best hours shaded and a red line for now. **Drag a post** to another time to move it (in Month, drag it to another day). Posts already in Zernio ask you to type **move**; drafts move at once.
- **Click or drag on an empty time** to plan it: put your open draft or any draft there, start a new post for that time, or have PIX draft one from an idea.
- **Copy a post:** press **⧉** on it (or right-click → Copy, or Ctrl+C). Click a day → **Paste here** (or Ctrl+V). Pick the time and type go, or save it as a Zernio draft. Tick 🎁 to copy its gift too.
- **Right-click** a post for View, Copy, Move, Edit or Cancel; right-click a day or hour to Paste or plan it.
- Click a post for **Move…**, **Edit caption…** (type **edit**) and **Cancel…** (type **cancel**). Published posts can't be moved or edited.
- Click a day to see its posts or plan it. Double-click an empty future day to schedule the current post at that day's best hour.
- **When your audience engages:** darker cells had more engagement. 1-2-3 mark your best slots; click any cell to schedule there.
- **Peak times by day:** each weekday's best hours with lift, number of posts (n) and confidence.

### Posts: everything in Zernio

- Every post (scheduled, published, failed) plus local drafts. Filter at the top; switch Grid or List.
- **Sort by**: 📅 **Post date** (when it goes out or went out) or 🆕 **Date created** (when the post was made); **↓ Newest first / ↑ Oldest first**. Each card then shows that date. Works with every filter and is remembered.
- Hover a video to see a muted preview. Click any post to see all of it: swipe every carousel slide (arrows, dots or ← →), play the full video with sound, or read the PDF; full screen too. Links, per-platform status and errors are there as well.
- **Networks:** each post shows its first network's icon and **+N**. Click it for every network's account, status and time.
- **⇆ Networks…** (in a post's window, or right-click it in Plan): switch any network on or off. Type edit to save; at least one stays on.
- **Copy** in a post's window: paste it on another day in Plan.
- Failed post? "Ask PIX to fix". A draft? "Continue this post".
- **✓ Mark as handled** (in a failed or partly published post's window, or its row in List): for a failure you already dealt with (you posted it again, or decided to leave it). It stops showing as needing attention in Posts, Plan and Today, and shows as published when one network has it live. Only a mark on this computer: nothing changes in Zernio. **↩ Needs attention again** puts it back.
- "Refresh from Zernio" reloads everything now (it also refreshes every 5 minutes).
- **👤 Profile** (the third view button, next to Grid and List): your account as people see it. Every post that is live on the network, newest first, with its likes, comments and views; posts made outside this app are there too. Pick the network at the top; your Stories that are live now sit above the grid; **Load more** goes further back. Click a post to open it: picture or video, caption, numbers, and its **comments as a conversation** (replies under their comment, yours marked). From there: **Reply** to a comment, write a **comment of your own**, **Hide** or **Delete** one (you type delete), and **♥ Like**. Everything you write is public and goes out only when you press the button. Likes: Instagram allows them only for accounts connected through Facebook Login; if yours isn't, a message says so once and the hearts hide. The page is read when you open it and kept 5 minutes; **↻ Read again** reads it now.
- **Fast refreshes (saved answers)**: the dashboard keeps what Zernio already told it and asks again only for what can have changed. Your posts, accounts and comment counts are always read fresh. A post's comments are read again when its comment count changes; your numbers (reach, best time, audience) every few minutes or hours, because they move slowly. So after you schedule, move or cancel a post, the page updates in a few seconds instead of a minute. **Refresh from Zernio** reads the numbers again right away. If Zernio fails to answer, the last good answer stays on screen. Everything kept is on this computer only.
- **Cancel** any post: open it and press Cancel post (or use the calendar, the Post tab, or Ctrl+K → Cancel a post), then type **cancel**. Scheduled posts never go out and the draft stays; Instagram posts that are already live are deleted in the Instagram app.

### Growth

- **🅰🅱 Test two hooks** (an Instagram Reel, Post tab → Preview → Test two hooks, or Ctrl+K): B gets a different first line (write it, or **✨ Ask PIX for hook B**) and optionally a different cover. Type **go**: both go out as Trial Reels at the same time, seen only by non-followers. After 48 hours, Growth → **Hook tests** → Check results compares views, reach, skip rate and watch time; a winner only with 100+ views each and a clear gap. Share the winner to your followers in the Instagram app (··· → Share to followers).
- **♻ Recycle best posts** (Top posts card, a ♻ on each row, or Ctrl+K): Zernio re-posts a published post every few weeks or months. Pick how often, how many times and the first date; add 2 or more new versions (or press **✨ Ask PIX for new hooks**) and each repost uses the next one. Type **go** to start; it's read back from Zernio with the next repost date. **Stop recycling** any time. Up to 10 at once; TikTok posts can't be recycled.
- Reach, views, engagement and new follows for 7 days, compared with the 7 days before.
- **Tabs = networks** (Instagram · 6). Click one with several accounts to pick **All accounts** or one account.
- **All accounts** adds them up and lists them side by side; click a column to sort. ☆ pins an account to the top.
- **+ Connect** adds a network or account through Zernio.
- Each network shows followers, its own goal, the last 30 days, best times, posting rhythm and top posts. **▶ View** plays a top post here.
- **updated …** next to followers: when Zernio last refreshed them (about once a day).
- **Followers: Total · Daily · Weekly · Monthly** (Growth, and each network's own dashboard): **Total** is your follower count over time. **Daily**, **Weekly** and **Monthly** show how many followers you gained in each period as bars (a red bar is a loss); the brightest bar is the latest. Under the chart: your average, your best period and the latest one. Hover a bar for its dates and number. Weeks are 7-day blocks ending today; the current month says "so far". Your choice is remembered and applies to every Followers chart. From Zernio's daily follower counts (about 90 days).
- **Goal:** progress from your Zernio follower count, with how many are left. "How this goal works" explains it; **Change goal** sets a new one in two clicks.
- Streak (last 14 days), top posts (ranked by follows, then saves + shares) and your audience.
- **🧪 Trial Reels for waiting Reels** (Posts → 🧪 Trial Reels, Ctrl+K, a post's window, or right-click it in Plan): every Instagram Reel that isn't live yet. See what your own results say (trial vs normal Reels, with how many and how sure) and what Instagram says. Tick **Trial Reel**, pick **Automatic** or **Manual** (★ = your default), type **edit** and **Apply**: only the Instagram part changes, and it's read back from Zernio. **✨ Ask PIX** gives advice per Reel in the chat. Trial Reels are easy to spot: 🧪 and a dashed outline in Plan, a lime 🧪 Trial chip in Posts.
- **🧪 3-day reminder**: Instagram's Automatic shares a Trial Reel with your followers only if it does well in its first 72 hours, and Instagram lets no app (not Zernio, not PIX) share it later. So 3 days after a Trial Reel goes live, a card at the top of the dashboard lists it (last 30 days, until you answer): **Open in Instagram** → ··· → Share to followers (it keeps its views, likes and comments), then **I shared it** or **Keep it a trial**. Turn it off in Settings → Preferences.
- **What it is on each network**: one video can be a Reel on Instagram, a Video on LinkedIn, a Spotlight on Snapchat. Every post shows its format per network: ▶ Reel, ▷ Trial Reel, ▣ Carousel, ▢ Photo, ⭕ Story, ◑ Saved story, ✦ Spotlight, ▤ Document, ¶ Text, ☰ Poll, ↻ Repost (point at the icon, or see the day card).
- **💬 Ask PIX about one post** (day cards, a post's window, right-click a post in Plan or Posts): a small chat opens right there. PIX knows which post you mean and answers in the same box. Drag it by its title, resize it from its corner, and it scrolls through the whole chat. The big PIX chat always opens on the newest message. Public changes still need your yes.
- **Plan at a glance**: every post shows its type (▶ Reel, ▣ carousel, ▢ photo, ▤ PDF, ¶ text, ☰ poll), its time and one badge per network (IG·3 = 3 Instagram accounts; lime ✓ all live, outline waiting, red ! something failed; point at it for every account). **Show only** chips at the top: all, one network or one account. Day view shows full account names.
- **Click a day**: a card per post with its picture, type, time, status and networks, and every action: View, Networks…, **Reschedule…**, Edit caption…, Trial Reel…, Copy, Cancel. **Reschedule**: pick any day and minute or a quick pick (+1 day, +1 week, your best hours); From → To shows the full day name and date; type **move** for a post in Zernio.
- **Every network on each post** (Plan and Posts): each network is its own badge: lime with ✓ = live, outline = waiting, red ! = failed. Click the badges to see where it goes, open it on each network, change its networks or make it a Trial Reel.
- **Audience per account** (Growth → a network tab → one account → Audience): where that account's followers are. Instagram: countries, cities, ages, gender and their clocks. Facebook Pages: countries and cities. LinkedIn company pages: country, region, industry, job and seniority. **All accounts** adds them up. Personal LinkedIn profiles, TikTok and Snapchat don't share it. Refreshed every 6 hours.
- **The idea bank is on every Growth tab** (All networks and each network), at the bottom.
- **Idea bank:** ideas from your best posts. Click one for hook, outline, hashtags and best time; plan it on a day, or **✎ Edit** it.
- **Idea bank tools:** tick ideas (or Select all) to **Delete** them (Undo brings them back) or save them as a readable document (.md) or a backup (.json) wherever you choose. **Add an idea** writes your own; **Load ideas from a file** brings a backup back; **Clear all** empties the bank (with Undo).

### Inbox

- **🎯 Leads** (the fourth switch at the top of the Inbox, or Ctrl+K → leads): everyone who asked for one of your DM gifts, newest first: the gift reached them or not, whether they follow you (yes only when Instagram or Zernio said so) and whether they opened the link (Zernio's tracked link button). Filter All · Got the gift · Opened the link · Follow you · Not yet, pick one gift, or search a name or word. **⬇ Download CSV** saves exactly what you see as a spreadsheet (Arabic names show correctly in Excel). **↻ Read again** asks Zernio now. It all stays on this computer.
- **👥 People: who is watching you** (the fifth switch at the top of the Inbox, or Ctrl+K → people). Instagram never tells any app who only looked at your profile or posts: no names, no IDs, only view counts. So this lists everyone who did something you can see: commented, replied in a thread, asked for a gift, has a DM thread with you or mentioned you. Each row: @username, name, **Instagram ID** (⧉ copies it; it stays the same when they change their username), what they did, whether they follow you (only when known) and small pictures of the posts they touched (×n = how many times). Click a row for every comment and gift request with its post and time. **👁 What people watch** on top shows each post's views next to how many of those viewers you know by name; click a post to list them. Filter All · On 2+ posts · New this week · Follow you · In your DMs · Asked for a gift, sort by most active or latest, search a name, ID or word, and **⬇ Download CSV**. Opening it asks Zernio nothing new (profile pictures are read once a day, in the background); **↻ Read again** refreshes first. It all stays on this computer.
- **🖼 Profile pictures** in People, a person's page and Leads. Instagram gives an app a person's picture **only when that person has messaged you** (Meta's rule): someone who only commented or asked for a gift comes without one, so they keep the round letter. LinkedIn and Facebook do send a commenter's picture. The pictures are read once a day in the background (one request per 50 DM threads; a line under the note says how many you have), and each one is **saved on this computer** (.bps/avatars), because Instagram's own picture links stop working after a few days. Nothing about these people goes to any other service. A new picture shows up by itself while the list is open; **↻ Read again** also looks for new ones. Settings → Preferences → **Show profile pictures** switches it off (letters only, nothing is read). In chat: `bps.py people --pictures now|on|off|clear`.
- **🆔 IDs on everything**: every comment, reply, message, mention, lead and person shows the person's **ID** and the **Post ID** next to it, each with ⧉ to copy (Inbox → Comments, Messages, Interactions, Leads, People, a person's page, and a post's conversation in Profile). The People and Leads CSV files carry them too. **Likes:** Instagram tells an app only how many, never who liked; LinkedIn names who reacted only for company pages.
- **🎨 New look (2.0): a side menu and six themes**: on a wide screen the tabs sit in a menu on the left (on the right in Arabic), with your tools under them (New post, Create an image, Batch schedule, Trial Reels, Settings) and **PIX** at the foot saying your day in one line; click PIX to write to it. Phones keep the bar at the bottom. **Today** reads like a sentence ("Good afternoon. 3 things need you."): each thing is a card with one button, the week is seven cards with the posts' pictures (a free day shows its ★ best hour), and beside it sit the next post with a countdown, this week's numbers and every start. **Colours:** Settings → Preferences → Colours has six sets made easy on the eye: **Graphite**, **Ink** and **Olive night** (dark), **Paper**, **Mist** and **Sand** (light). Click one to use it; the ☾ / ☀ button switches light and dark and comes back to the set you last used in each. Also in Ctrl+K: type the name. The dashboard opens with a new **splash** (about 4 seconds; a click skips it): 200 sparks race up the curve while a counter climbs to 200, the number becomes the name, then the greeting, PIX, and your day in one line. It wears your colour set.
- **📊 Numbers on every post, and your Stories** (Inbox → People): each post shows its views, ♥ likes and how many people are known by name; click a post for all its counts (views, reach, likes, comments, saves, shares), its Post ID and its Zernio ID. Under them, **Stories**: every Story with Instagram's own numbers (views, reach, replies, shares, follows, profile visits, link clicks) and its Story ID; a Story with replies has **✉ Open Messages**. **Who** viewed a Story is shown only in the Instagram app, for 48 hours: no app gets the names.
- **📄 The weekly report opens inside the dashboard**: Growth → 📄 Weekly report shows the page right there, fitted to the window (Real size, Full screen, Download the PDF, Open in a new tab), with the earlier weeks in a list.
- **🪝 New hooks, and hooks into the idea bank**: the Hook library is not generated. It is the first line of your own published posts, best first. **✨ Write 5 new hooks** (type a topic, or leave it empty) asks PIX for five new first lines in your voice; **💡 To idea bank** on any line saves it as an idea (Growth → Idea bank), never twice.
- **⭐ Top fans, the fan score and went quiet** (Inbox → 👥 People): every person gets a **fan score** from 0 to 100, a plain sum of what they did: comments, replies, more than one post, a gift, opening the gift link, following you, a DM thread, mentions; it goes down when they have been away (14, 30, 90 days). Click a person's 👤 to see exactly where the points came from. It is not Instagram's number and not a prediction. **⭐ Top fans** = your 10 highest (score 30+) and everyone you starred with ☆. **😴 Went quiet** = people who mattered and did nothing for 30 days. **🔔 Waiting** = a top fan whose comment still waits for your reply: it also shows on **Today** and as a quiet notice once, so you can answer them first. Sort by fan score; the CSV has the same columns.
- **👤 A person's page** (People → 👤 on a row): their whole history with you in one window: every comment, reply, gift request, DM thread and mention with its post and time, first and last seen (kept even after old comments leave the dashboard), the post that brought them, and their score with its reasons. Add your own **tags** and a **note**, star them, or tick **💰 became a customer** with the amount. Notes, tags and marks stay on this computer and are never sent anywhere. ↩ Reply opens their waiting comment; ✉ opens the chat.
- **💌 Thank your top fans** (People → 💌): pick the fans, add what PIX should mention, and PIX writes a short personal thank-you for each one: in the DM chat when Instagram still allows a message (they wrote in the last 7 days), else as a reply under their last comment. **Nothing is sent**: every draft waits in its place for your own Send. A fan nobody can reach (no open chat, no comment) is shown and skipped.
- **💰 Offers: what each gift brought** (People → 💰, or Leads): one row per DM gift: the post's views → asked → got it → follow → opened the link → customers, with the rate of each step. **Which post brought them** counts each person under the first post they ever touched. Views, asked, got and opened come from Instagram and Zernio; **customers and money are your own marks** on a person's page, because no app can see a sale that happens outside Instagram.
- **Growth tools** (the row at the top of Growth, Today in Pro, or Ctrl+K): **🔍 Why it worked** compares your best posts with your weakest on one network (needs 8 posts with views; Stories and posts younger than 48 hours are left out) and lists only clear differences: a question or a number in the first line, emoji, a gift, length, hashtags, type, day and hour. It is a pattern in a few posts, not proof; **Ask PIX to explain** turns it into advice. **📄 Weekly report** makes one page (PDF and web page, Arabic or English) of the last 7 days: followers, posts, views, engagement, people, the best post, next week. It is made on this computer and saved in `.bps/reports`. **🪝 Hook library**: your own first lines, best first, with how each did against your middle post; ☆ Keep one, ⧉ Copy, start a new post with it, or ask PIX for 5 like it. **🧩 Series planner**: one idea → 3 to 7 posts with a title, hook, points and a suggested day and hour (★ = one of your own best hours; without enough results it is a plain 8 PM). It is a plan: nothing is scheduled until you make each post and type go.
- **Threads, X and YouTube** (Settings → Accounts, or Ctrl+K → connect): three more networks, posted through Zernio like the others. **Threads**: text, photos, carousels (up to 20) and videos up to 5 minutes, 500 characters, one topic tag; connects through your Instagram sign-in. **X**: text, up to 20 photos or one video; over 280 characters needs X Premium (a link counts as 23, an emoji as 2); you choose who can reply. **X is paid per post**: about $0.015, or $0.20 with a link, from your Zernio balance, and Zernio wants a payment method before X connects; the dashboard says so before you connect and on every post. **YouTube**: one video per post; vertical or square up to 3 minutes goes out as a **Short**. Set the title (100 characters; empty = your first line), public / unlisted / private, search tags, a first comment, and **made for kids** (YouTube then turns comments off for good). Their settings are in Network settings on the post; a network a post can't go to is skipped with the reason.
- **Comments waiting:** each comment shows the post it's on (click to open it) and that post's gift. Filter Waiting · Handled · All, or by label. The list shows 40 at a time; **Show 40 more** under it brings the rest.
- **↳ Replies inside a thread** show as their own items: when someone answers under a comment (for example after you replied to them), it appears here with **Reply to @name** and the comment it answers. Hover or click that line to read the whole comment. Reply, send a gift, label, hide or delete it like any comment. **Every comment** of a post is read; a post with more than 2,000 shows its newest 2,000 and says so.
- **Reply** answers publicly under the comment. **Send gift** sends the post's gift (or any message) privately: one per comment, within 7 days. The link goes in the text; a link button is optional, because Instagram may refuse buttons to non-followers and a refused try uses up the message.
- **🎁 Hide gift received**: takes the comments whose authors already got the gift by DM (from the automation or from here) out of the list, so you see only what still needs you. The number says how many. Local only: nothing is hidden or deleted on Instagram. **Show gift received** brings them back. **↩ Hide replied** does the same for comments you already replied to (here, or in the Instagram app: a reply, an @mention or a DM). PIX can switch both for you.
- **Someone who commented twice**: people often write a nice comment or a misspelled keyword, then the right keyword, so the automation sends the gift once and the other comment used to stay waiting. Each refresh now checks their DM thread: if the gift reached them **and they follow you**, the other comment moves to Handled by itself (**✓ Got the gift by DM · follows you**) and hides with 🎁 Hide gift received. If the gift reached them but the follow can't be confirmed, the comment stays in Waiting with **🎁 Got the gift by DM** and **Follow not confirmed** (or **Doesn't follow you**): Instagram only tells an app whether someone follows after they have messaged you. Reply, or press Ignore. A comment written after the gift went out always stays for you.
- **Labels** (Question, Lead, Spam… or your own) stay on this computer. **Hide** keeps a comment from others; **Delete** removes it for good after you type **delete**. Handled comments move to Handled; "Back to waiting" undoes the mark.
- **🕒 Times in:** comment times on your clock, an audience country's, or any time zone.
- **Auto-handled:** comments your DM gift already answered move to Handled by themselves.
- **✨ Ask PIX to draft replies** → **Use it** → **Send reply**, or **Send all drafts** at once. Nothing sends without your click.
- **Gift funnel** (DM automations): commented → followed → got the gift → opened the link.
- Answered in the Instagram app (a reply, an @mention or a DM)? It moves to Handled too. **▶ View** opens the post a comment is on.
- **✉ Messages** (the switch at the top of the Inbox: Comments | Messages): your Instagram and Facebook direct messages. Pick a conversation to read it; **Unread** shows only new ones, ↻ refreshes. **Reading is private**: nothing is marked as read and the person doesn't see “Seen” until you press **✓ Mark as read**.
- **Reply to a message**: write in the box and press **Send** (Ctrl+Enter). **✨ Ask PIX to draft a reply** puts a draft in the box: edit it, then Send. Nothing is sent without your click. The line above the box says how long you can still reply: Instagram allows 24 hours after their last message, up to 7 days for a reply you type yourself, and nothing after that until they write again.
- **Unread numbers are yours**: a conversation shows a number only when the other person wrote last, and the number is their messages since your last one. **Open the conversation and its number goes**, here only: the other person doesn't see “Seen” until you press **✓ Mark as read**. A new message from them brings a number back. A thread you already answered in the Instagram app shows none (the network's own count would still say 27). A small dot means the dashboard is still looking at who wrote last.
- **⚡ Interactions** (the third switch at the top of the Inbox): everything people did in one list, newest first: comments, replies inside threads, messages waiting for you, and mentions. It is read **on demand**: when you open it, and when you press **↻ Check now**. Nothing there checks in the background. **New** marks what came since your last look. Click a row to act: a comment opens its post's conversation, a message opens the chat, a mention opens a small window where you can answer it (Instagram) or open it on the network. Mentions cover the last 7 days: LinkedIn company pages, Facebook Pages, and Instagram accounts connected through Facebook Login.
- Below: your keyword → DM automations and ice breakers.

### Working with PIX

- **🎯 The PIX line** (2.0: it acts on what you point at): drag from PIX (bottom corner) to anything on the page. A line follows your mouse like connecting two nodes; let go on the thing you mean. On a **post, comment, conversation, person, idea or hook** the box offers what you can do with exactly that one (open it, ask PIX about it, move, copy, reply, their page…). On a **part of the app** it says what it is, and PIX can press it for you. Under it, ask PIX anything about it: your note goes with exactly what you pointed at. PIX explains and does things; it never changes the app itself, and anything public still needs your own yes. No drag? Press **Point at something** (Today, or Ctrl+K) and click it. Esc cancels.
- **Enter** sends your note; **Shift+Enter** or **Ctrl+Enter** adds a new line.
- The **PIX is listening** light: green means your clicks reach Claude Code right away.
- **Note to PIX**: tell PIX anything ("use frame 4", "shorter hook"). Each note shows where PIX is: waiting → PIX got it → working (with the current step) → **done** or **couldn't do it**. PIX's answer appears right under your note.
- When PIX finishes a note, a **notice** slides in with the result and the dashboard refreshes itself, so you see the change without reloading.
- When PIX answers your note with a question, the note shows **Waiting for your answer** (it is your turn, so it is not a running job). Once PIX finishes your answer, the first note is finished with it: nothing stays "working" after the work is done.
- The **Activity** bell (top bar) lists every note and request with its status and result; filter by In progress, Done or Couldn't. Its number counts new results.
- When PIX needs you, a pop-up asks. Answer there or in the chat; the first answer wins.
- **Background jobs** (the jobs meter in the top bar): nothing runs for ever. Every job has a time limit and stops by itself when it passes it (the row says **stops by itself in…**); publishing is never cut halfway. A refresh marked **background** waits whenever your own click needs Zernio, so the app stays fast. A note PIX hasn't picked up shows as **waiting**, not spinning. **■ Stop** really ends the work. In a background tab the page asks for news rarely, to leave your computer alone.
- **Ctrl+K** (⌘K): the command bar. Type cover, fix, time, batch, dark, guide…

### Look and settings

- **The header**: big on your first visit of the day, then it folds into a slim strip with a small growth curve, what needs you and your next post (click it to open Today) and your live numbers, so your work starts at the top. ⌃ folds it, ⌄ opens it (open stays open until you fold it). On a phone the listening light is the small dot on the logo.
- **Windows, Mac and Linux**: the plugin runs on all three with Python 3.9 or newer. **Settings → Readiness** checks Python, time zones, ffmpeg and Chrome on your computer, and each missing one shows the exact install command for your system (Windows: winget, Mac: brew, Linux: apt). PIX offers to install it and runs it only after your yes. No Python 3? PIX tells you and offers to install it first.
- **Version and build** (top bar, footer, Settings): "v1.18.0 · build YYYYMMDD.HHMM", updated by itself with every change. Tell PIX this number when reporting a problem.
- English and Arabic look and read the same; switch in Settings → Language.
- 12h/24h time, light/dark theme, and **Hover tips** (these explanations) on or off.
- **Color-blind mode** (Settings, or Ctrl+K → color): safer colors plus shapes, so no status relies on color alone. Badges get ✓ → ! ×, calendar dots become ■ ○ ✕ ▲, changes get ▲▼ arrows, and the heatmap turns blue-to-yellow.
- The quiet background of your mark and name follows the mouse with depth. It stops when your computer's "reduce motion" setting is on.
- API keys: Settings → Keys. Stored only in this folder's .env file and never shown in full.

### Safety

- Nothing is published, scheduled or automated until you type **go** (or say yes in the chat).
- One go covers one post, or exactly one batch list you reviewed.
- Every change to a draft is recorded: use ↺ on a step, or revert one change under Changes.
- This dashboard runs only on your computer (127.0.0.1) and never sees your social passwords.

### From the chat

- `/200bps-publish FOLDER`: check and publish one post. "open my dashboard", "report on my last post", "give me post ideas", "set my ice breakers".
- Batch from the chat: `bps.py batch scan`, `batch prepare FOLDERS`, `batch suggest --count N`, then `batch run --confirm` after your go.

## العربية

### البداية

- افتح Claude Code في مجلد البوستات واكتب `/200bps-publish set me up`. هاللوحة تنفتح بروحها.
- **أعلى اللوحة**: المنحنى هو نموك (الأخضر شغل ثابت، والنقطة الحمرا هي الاختراق). والشريط تحته يمشي بأرقامك الحقيقية من Zernio: المتابعين، الأيام المتواصلة، الوصول والتفاعل والمتابعين الجدد بآخر 7 أيام، تقييم البوست وأفضل وقت (وقّف عليه بالماوس عشان يوقف). وتقييم 100 ياخذ نقطة الاختراق الحمرا. حرّك الماوس عشان تنور الشبكة.
- **PIX، مساعدك**: PIX اللي بالزاوية تحت دايماً موجود. اضغط عليه أو اضغط **N** عشان تكتب لـPIX. **اسحب ملفات لأي مكان** بالصفحة (أو **📎 أرفق**، أو الصق) عشان ترسلها مع الرسالة. وPIX شكل ثلاثي الأبعاد حي: يلحق الماوس، يرمش، ينط لما تضغط عليه، ويوريك شنو يسوي PIX (يسمع، يكتب، يفكر، 👍، يهز كتوفه). ردوده تطلع جنبه؛ والأسئلة تفتح نافذة. وأي شي قاعد يشتغل تقدر توقفه: **■ وقّف** بقائمة الشغل أو تحت رسالتك. ولما تفتح اللوحة تطلع شاشة افتتاحية قصيرة؛ اضغط عليها عشان تتخطاها.
- **كلّم PIX كأنه إنسان**: اسأله عن أي شي هني («شلون أعيد نشر بوست؟»)، أو اطلب منه يسوي أشياء («فصّل الكابشن للينكدإن»، «سوّ غلاف للكاروسيل»، «انقل بوست الجمعة للساعة 7»). يسويها ويقولك النتيجة؛ وأي شي ينشر للناس يظل ينتظر موافقتك أو تكتب go. أشّر على PIX عشان يسوي حركة، أو حرّك الماوس فوقه، أو اضغطه.
- **انشر على** (تبويب البوست): اضغط على منصة عشان تشغّلها أو تطفيها لهالبوست. **المنشورات**: ▶ على الفيديو يشغّله بالصوت داخل اللوحة، مع نتايجه (الوصول، اللايكات، الحفظ…). **الرسائل**: **⊘ تجاهل** التعليق اللي ما يحتاج رد (أو **تجاهل الكل**)؛ والتراجع موجود.
- **حكم خريطة التفاعل**: أشّر على أي ساعة وتطلع بطاقة صغيرة: **وقت حلو / عادي / ضعيف** مقارنة بساعة عادية، وشلون سوّت الكاروسيل والفيديو والصور فيها، لكل منصة. من بوستاتك بس.
- **حركات سريعة**: اضغط **1-6** عشان تبدّل التبويبات (اليوم، البوست، المنشورات، الخطة، النمو، الرسائل)؛ واضغط أي رقم بالشريط عشان تروح له. في **الفحوصات**، اللي نجحت تنطوي بسطر واحد عشان اللي يحتاجك يبين. وفي **خريطة التفاعل**، السطرين فوق يشرحون معناها؛ وأشّر على أي ساعة عشان تقرا أرقامها.
- الصق مفتاح Zernio في بطاقة **اربط Zernio** واضغط حفظ. ينختبر على طول ويظل في ملف ‎.env‎ بهالمجلد.
- جاوب أسئلة الإعداد مرة وحدة (الحسابات، الكلمات، الكلمات الممنوعة، الهدف…)، أو قول «defaults».
- اربط Instagram أو LinkedIn أو **Facebook** أو **TikTok** أو **Snapchat** من **المنشورات ← + اربط حساب**. توافق في موقع الشبكة نفسها.
- **حد الحسابات في Zernio**: Zernio يربط حسابين بس لين ما تضيف طريقة دفع بحسابك فيه. إذا وصلت للحد، اللوحة تقولك بنافذة (والإعدادات ← الحسابات تبين «2 من 2 حسابات مستخدمة»)، مع **افتح Zernio ↗** و**جرّب مرة ثانية**. هذا شرط Zernio؛ بوستاتك وحساباتك المربوطة تشتغل عادي.
- البوست يروح لكل منصة مربوطة تقدر تعرضه: TikTok ياخذ فيديو وبوستات صور (بدون PDF)؛ وSnapchat ياخذ صورة وحدة أو فيديو واحد. المنصات اللي انتجاهلت تطلع مع السبب.
- **TikTok** يحتاج منك شيئين قبل الجدولة: منو يشوفه، وموافقتك إنك شفت البوست وتبي تنشره (تنطلب مرة ثانية إذا تغيّر الكابشن أو الملفات). وتقدر بعد تحدد التعليقات والدويت والستيتش، علامة ترويج، علامة ذكاء اصطناعي، أو ترسله لصندوق TikTok كمسودة.
- **Facebook** (صفحة): بوست عادي (نص، صورة، لين 10 صور، أو فيديو؛ بدون خلط)، ريل (فيديو عمودي واحد، 3-90 ثانية، وعنوان اختياري) أو ستوري (عنصر واحد، 24 ساعة، بدون كابشن). أضف أول تعليق، احفظه كمسودة في أدوات النشر بفيسبوك، واختار الصفحة إذا عندك أكثر من وحدة.
- **Snapchat**: اختار ستوري (24 ساعة، بدون كابشن)، ستوري محفوظة (تظل في بروفايلك العام، العنوان لين 45 حرف) أو سبوتلايت (فيديو بس، الكابشن لين 160). Snapchat يحتاج بروفايل عام.

### اليوم: ابدأ من هني

- **اليوم** أول تبويب (اضغط **1**). فوق: كم شي يحتاجك، أو **كل شي تمام**.
- **يحتاجك**، الأهم أول، وكل سطر له زر واحد: PIX ينتظر جوابك، بوست فشل، بوست له وقت بس موجود على جهازك بس (ما ينزل شي إلا لما تضغط نشر وتكتب go)، تعليقات ورسايل تنتظرك، ريلز تجريبية صار لها ٣ أيام، بوستات وصلت من Content OS.
- **الجاي**: السبعة أيام الجاية، كل بوست بوقته ونوعه ومنصاته. اضغط عليه عشان تفتحه. واليوم اللي ما فيه بوست يبين **＋ خطط بوست**.
- **اليوم بالبسيط**: الأساسيات بس: اللي يحتاجك، والأيام اللي فيها بوستات (والأيام الفاضية مع بعض بسطر واحد من أزرار **＋**)، وثلاث أزرار كبيرة: بوست جديد، رسالة لـPIX، أشّر على شي. وسطر تحت يقول شنو يزيد الاحترافي.
- **اليوم بالاحترافي**: وفوق بعد **أرقامك** (المتابعين، الوصول، التفاعل والمتابعين الجدد لسبعة أيام، والهدايا اللي انرسلت بالخاص وكم واحد فتح الرابط؛ اضغط وحدة تروح للنمو أو المهتمين)، وتنبيه إذا ٣ أيام أو أكثر هالأسبوع ما فيها بوست (مع جدولة دفعة)، و**★ أحسن ساعة** جنب كل يوم فاضي (من نتايجك، بس إذا أحسن من معدلك)، والريلز التجريبية اللي صار لها ٣ أيام، وكل الأدوات (جدولة دفعة، سوّ صورة، الريلز التجريبية، المهتمين).
- **ابدأ شي**: بوست جديد، جدولة دفعة، سوّ صورة، رسالة لـPIX، أشّر على شي.
- **بسيط أو احترافي** (فوق بـاليوم، أو الإعدادات ← التفضيلات، أو Ctrl+K): البسيط يبين الأدوات اليومية ويخفي المتقدمة (اختبار الهوك، إعادة النشر، الستوري من بوست، الريلز التجريبية، عرض البروفايل، التفاعلات، قائمة التغييرات، النمو لكل منصة، الجمهور، رقم البناء). الاحترافي يبين كل شي. ولا شي ينطفي. المستخدم الجديد يبدأ بسيط؛ واللي عنده بوستات من قبل يبدأ احترافي.

### انشر بوست واحد

- سوّ مجلد لكل بوست: `caption.txt` مع الصور، أو فيديو واحد (ريل)، أو PDF. اختياري: `caption.linkedin.txt` و`cover.jpg` (كفر الريل؛ وإذا ما في فيديو يصير أول شريحة).
- اكتب `/200bps-publish posts/my-post` في Claude Code، أو استخدم بطاقة **بوست جديد**: صور أو فيديو من جهازك، صورك، مجلد بوست، أو **سوّ صورة**.
- **ملف مضغوط (.zip, .7z, .rar…):** ضيفه مثل الصورة، أو اختار المجلد اللي فيه. ينفك وينفتح كبوست.
- **PDF وصور:** LinkedIn ياخذ الـPDF؛ والمنصات الثانية ياخذون الصور.
- **ريلز Instagram** تقدر توصل لين 15 دقيقة.
- **التصليح = نسخة لكل منصة**: بالبوست اللي ينزل على منصتين أو أكثر، **اطلب من PIX يصلحه** على أي فحص يكتب كابشن لكل منصة (طولها وهوكها وأسلوبها وهاشتاقاتها)، ونفس زر التصليح يفتحهم جنب بعض: استخدم الكل، بعضها، عدّل، أو لا شكراً.
- **الهدية بانستقرام بس**: الشخص يتابعك، يعلّق بالكلمة، ويوصله الرابط بالخاص (والمتابعة تنفحص داخل الخاص). كابشن انستقرام لازم يقول جذي (فحص ينبهك إذا لا)؛ والمنصات الثانية ما تطلب الكلمة، لأن ما ينرسل شي هناك: بلينكدإن وفيسبوك الرابط ينحط مباشرة بالكابشن مع سطر «تابعني» وسؤال؛ وتيك توك وسناب «الرابط بالبايو». الفحوصات تنبهك إذا الكابشن غلط.
- **✨ فصّله لكل منصة** (تبويب البوست تحت الكابشن، الخطوة 2 بالبوست الجديد، أو Ctrl+K؛ لبوست فيه منصتين أو أكثر): PIX يكتب نسخة لكل منصة (مكان الهوك، الأسلوب، حدود الطول والهاشتاقات)، نفس الرسالة وبأسلوبك. **راجعها** يعرض كل وحدة جنب الكابشن الحالي مع تغيّر السكور؛ عدّل، أو **استخدم هذي**، أو **استخدم الكل**، أو **لا شكراً**. وتتراجع من التغييرات.
- **🧪 Trial Reel** (ريل انستقرام: تبويب البوست ← إعدادات المنصات ← Instagram، أو بوست جديد خطوة 2): فعّل **Trial Reel** وانستقرام يعرضه لغير المتابعين أول. **بعد التجربة**: **تلقائي** ينشره لمتابعينك إذا أدّى زين؛ **يدوي** تنشره أنت من تطبيق انستقرام. ينختار بس وقت النشر: الريل المنشور ما يصير تجريبي. الافتراضي للريلز الجديدة في الإعدادات ← التفضيلات (مطفي إلا إذا غيّرته). المنشورات تحط عليه شارة **تجريبي**.
- **🧪 متابعة الـTrial Reels** (المنشورات ← **Trial Reels**، أو Ctrl+K ← trial): قسم **نازلة الحين** يعرض كل Trial Reel نازل، كم يوم صار له تجريبي وكم مشاهدة. ومن اليوم الثالث يطلع كرت فوق بعد. **خلّه ريل عادي** يوريك الطريقتين الحقيقيتين: **1. انشره من انستقرام** (يفتح الريل؛ تضغط Share هناك، وبعدين **نشرته** هني) أو **2. انشره مرة ثانية كريل عادي** (نفس الفيديو والكابشن، بوقت تختاره، وتكتب go). **خلّه تجريبي** يسكّر السؤال. ولا تطبيق يقدر يحوّل Trial Reel نازل: انستقرام يسمح بهالشي بس من تطبيقه.
- **⭕ ستوري**: طريقتين. **بوست جديد كستوري**: تبويب البوست ← إعدادات الشبكات ← انستقرام ← **ستوري** (صورة أو فيديو واحد؛ الستوري ما له كابشن ولا أول تعليق ولا هدية). **بوست عندك**: كليك يمين عليه بالمنشورات أو التقويم (أو افتحه) ← **ستوري…**: علّم السلايدات (الكفر معلّم)، اختار انستقرام و/أو فيسبوك، وبعدين **مع البوست** (5 دقايق بعده) أو **اختار وقت** أو **الحين**، واكتب go. كل سلايد ستوري بروحه، بينهم دقيقة. انستقرام يخلي التطبيقات تنشر الصورة أو الفيديو بس: الستيكرات والـGIF والروابط والموسيقى وستيكر إعادة النشر تنضاف من تطبيق انستقرام.
- **بوست نص، تصويت أو إعادة نشر في LinkedIn:** في **بوست جديد** لا تضيف صور، اكتب الكابشن بس. بالخطوة 2 (أو تبويب البوست ← إعدادات المنصات ← LinkedIn) اختار **تصويت** (سؤال، و2 إلى 4 خيارات كل واحد لين 30 حرف، مفتوح من يوم لين أسبوعين) أو **إعادة نشر** (الصق رابط بوست LinkedIn؛ الكابشن مالك يصير تعليقك). وFacebook إذا شغّال ياخذ الكابشن كبوست نص.
- **شوف تصويتك أي وقت:** قبل الجدولة في معاينة تبويب البوست؛ وبعد الجدولة أو النشر افتحه من المنشورات أو الخطة: كرت التصويت، وكم يظل مفتوح (والوقت الباقي لما ينتشر)، ومشاهدات وتفاعل وتعليقات LinkedIn، وزر **شوف التصويت في LinkedIn ↗** (LinkedIn ما يعطي الأصوات للتطبيقات).
- **عندك كذا حساب على نفس المنصة؟** علّمهم في **انشر على هالحسابات**. نفس الكابشن على كل واحد.
- **بوست جديد بـ4 خطوات:** اختار الملفات واكتب الكابشن (أو خله على PIX)، بعدين **افحص وحسّن** (عدّل الكابشن بنفسك أو اطلب من PIX يصلّح كل نقطة؛ قبل/بعد يطلع هني)، **الوقت** (أفضل أوقاتك، أي يوم ودقيقة، أو على طول) و**راجع وجدول** (أضف هدية، واكتب **go**).
- امشِ على المسار فوق تبويب البوست: **فحص ← غلاف ← وقت ← هدية ← نشر**. «التالي» دايماً يسوي الخطوة الجاية.
- **الفحص:** الأحمر يمنع النشر. اضغطه وPIX يوريك قبل/بعد؛ وافق، عدّل أو ارفض. النص الأصلي محفوظ.
- **التقييم (0-100):** قد إيش البوست جاهز، مع النصايح اللي ترفعه.
- **الغلاف** (للريلز): لقطة، صورتك، أو تصميم من PIX. يطلع على جوال 3D يلحق الماوس؛ و«عرض الشبكة» يسطّحه ويوريك القص بالبروفايل.
- **الوقت:** أفضل وقت من بياناتك، أو أي يوم/ساعة تضغطها.
- **الهدية** (اختياري): اللي يعلّق بكلمة على Instagram توصله رسالتك بالخاص (مع زر لرابطك إذا تبي)، وتقدر تشترط إنه يتابعك أول. نافذة الهدية تقولها بجملة وحدة وتوريك كل مشهد بيشوفونه الناس وأنت تكتب؛ وما تبدأ إلا لما البوست ينزل.
- **نشر:** اضغط انشر واكتب **go**. اللوحة ترفعه على Zernio وبعدها تقراه منه عشان تتأكد إنه موجود.

### سوّ وعدّل صور

- افتحها من **صورة** فوق، أو **+ سوّ صورة** في تبويب البوست، أو **بوست جديد ← سوّ صورة**، أو Ctrl+K.
- **طريقتين:** **صورة OpenAI** ترسم صور ورسومات (تحتاج مفتاح OpenAI وتستهلك رصيده). **PIX يصممها** تبني الصورة بالكود (كتابة، سلايدات كاروسيل، اقتباسات، رسوم بيانية) بنفس مقاس البوست (مربع، طولي 4:5، عرضي أو ستوري)، ببلاش. لازم Claude Code يكون مفتوح؛ والتصميم يطلع بالنافذة بروحه. **✦ خل PIX يعدّلها** يعدّل تصميم PIX.
- **موديلات جديدة:** قائمة موديلات OpenAI تتحدث بروحها مرة باليوم. أي موديل جديد يطلع له تنبيه: **جرّبه**، **خله الافتراضي** أو **تمام**. **↻ افحص الحين** (بالنافذة وبالإعدادات ← المفاتيح ← OpenAI) يسأل OpenAI على طول.
- **سوّ:** اوصف الصورة (أو اضغط «خل PIX يحسّنه»)، أضف صور مرشدة عشان تحافظ على أسلوب أو وجه أو منتج، واختار الشكل والجودة والعدد.
- **صورة وحدة أو كاروسيل:** **صورة وحدة** تسوي كذا محاولة لنفس الصورة وتختار الأحلى. **كاروسيل** يسوي شرائح تمشي مع بعض (نفس الأسلوب وبالترتيب: غلاف، نقاط، ختام)، و**▦ سوّ بوست كاروسيل** يفتح بوست جديد فيها بالترتيب. اكتب **شريحة ١: … شريحة ٢: …** عشان تحدد شنو بكل شريحة.
- **شوفها هني:** اضغط على أي صورة وتشوفها كبيرة داخل Publish، مو بتبويب جديد. قلّب بالكاروسيل (شريحة ٢ / ٦) أو النتايج الجديدة أو كل صورك بـ**← →**، أو عجلة الماوس، أو السحب، أو شريط الصور المصغّرة. و**⤓ نزّلها** و**استخدمها كمرشدة** و**▦ سوّ بوست كاروسيل** موجودين هناك؛ و**Esc** يسكّر.
- **احفظ كمشروع:** **💾 احفظهم كلهم كمشروع…** على النتايج الجديدة، أو **☐ اختيار** في صورك عشان تختار اللي تبي (ترتيب الضغط = ترتيب الحفظ). احفظها **مشروع جديد** (my-projects/، ملفات 01، 02 … ومعاها project.json فيه الأوصاف)، أو **أضفها لمشروع**، أو سوّ المشروع **بأي مكان بجهازك** (اختار مجلد فاضي ويصير هو المشروع؛ والمجلد اللي فيه ملفات ينسوى داخله مجلد مشروع). وبعد الحفظ، **▦ سوّ بوست كاروسيل** يبدأ البوست على طول. **احفظ كل وحدة بمجلد…** ينسخها وحدة وحدة بدون مجلد مشروع؛ والصورة الوحدة بعدها فيها **احفظ بمجلد** و**احفظ باسم…**.
- **كم وحدة:** ١، ٢، ٤ أو **أي عدد** (لين ٢٠). **مثل ما كتبت** ياخذ الرقم اللي بالوصف («٦ شرائح»، «خمس صور»، أو قائمة الشرائح). **المقترح**: PIX يقرر لتصاميمه؛ وفي OpenAI ياخذ رقم الوصف، وإذا ما في عدد مناسب (٥ شرائح للكاروسيل؛ ولصورة وحدة ٤ مسودة، ٢ عادية، ١ أفضل). OpenAI يسوي ٤ ٤، وكل صورة تاخذ رصيد.
- **عدّل:** اضغط **✎ عدّل** على أي صورة، أو **عدّل صورة من جهازك**. علّم على الصورة بـ**دبوس / مربع** (ضغطة أو سحب)، **لوّن** (فرشاة S، M، L) أو **حوّط** (ارسم دايرة)، واكتب ملاحظة لكل علامة مرقّمة.
- **غيّر بس الأماكن المحددة** (شغّال من البداية): بس علاماتك تتغيّر، وكل شي ثاني يبقى نفس الأصلية بالضبط. والتعديل يحافظ على مقاس الأصلية.
- **ملء الشاشة** يكبّر الصورة وملاحظاتك جنبها. النسخة المعدّلة تطلع داخل المحرر نفسه؛ والأصلية ما تتغيّر أبداً.
- **احفظ بمجلد** و**احفظ باسم…** يفتحون مدير الملفات بجهازك، فتختار وين تروح. **أضفها للبوست** تحطها بالمسودة المفتوحة.
- في **بوست جديد ← سوّ صورة**، اضغط **أضفها للبوست الجديد** على النتيجة عشان تنحط بالبوست اللي تسويه.

### جدولة مجموعة (بوستات كثيرة مرة وحدة)

- افتحها من **البوست** أو **الخطة** أو **المنشورات** ← **جدولة مجموعة**، أو Ctrl+K.
- **1 اختار البوستات:** كل مجلد بوست هني يطلع كبطاقة. اضغط عشان تختار، أو «اختار كل الجديد».
- **تصفح…** يفتح نافذة المجلدات بجهازك، لمجلدات من أي مكان. **متصفح المجلدات** نفس الشي داخل اللوحة.
- **2 حدد الأوقات:** اختار يوم البداية، كم مرة (كل يوم، كل يومين، أو أيام تختارها) والوقت (أفضل أوقاتك أو وقت ثابت). الأيام اللي فيها بوست تنتجاهل.
- كل وقت يقول ليش انختار (مثلاً «أفضل وقت الأربعاء · +96% · n=5»). اسحب ⋮⋮ أو ↑↓ عشان ترتب؛ وعدّل أي وقت مباشرة.
- **3 نشر:** راجع القائمة واكتب **go** مرة وحدة. كل بوست ينسوى في Zernio كمجدول، مع علامة ✓ لكل واحد. ما ينزل شي الحين.
- البوستات اللي ما ينفع تنجدول تطلع لحالها، مع «اطلب من PIX يصلحه».

### البوستات الواصلة (من Content OS)

- لما برنامج ثاني (مثل **Content OS**) يرسل بوستات هني، يطلع زر **📥** فوق. الرقم اللي عليه يعد البوستات اللي ما انجدلت للحين.
- اضغطه وتشوف كل بوست وصل، الأقدم أول، وعلى كل واحد: **جديد**، **مفتوح الحين**، **شفته**، **يبي تصليح** أو **✓ مجدول**، مع وقته.
- **افتح** يعرض البوست في تبويب البوست. البوست اللي كان مفتوح يبقى بكل تعديلاته. **البوست اللي بعده** يمشي على اللي ينتظرون بالترتيب.
- على البوست الواصل، تبويب البوست يعرض **📥 من Content OS · بوست 1 من 2** مع **السابق** و**التالي**.
- **جدول الكل** يفتح خطوة النشر في «جدولة مجموعة» بكل بوست عنده وقت، على وقته: راجع القائمة واكتب **go** مرة وحدة. اللي بدون وقت أو وقته فات أو فيه شي يبي تصليح ينتظر لين تفتحه.
- **✕** يشيل البوست من القائمة (البوست يبقى في البوستات)؛ **شيل المجدولة** يشيل اللي خلصوا. والبوست يطلع من القائمة بروحه بعد 14 يوم من وصوله.
- لما توصل كذا بوست مرة وحدة، تطلع لك رسالة بعددهم، عشان ما يضيع ولا واحد.
- تقدر تتنقل بين البوستات وPIX يشتغل: PIX يعدّل البوست اللي طلبته بالضبط، مو اللي فتحته توّك، والكابشن اللي توافق عليه ينحط على البوست اللي انكتب له.

### التحديثات: دايماً آخر نسخة

- مرة باليوم اللوحة تشيّك على GitHub إذا فيه نسخة أحدث من 200bps Publish. ولا ينرسل شي عنك أو عن بوستاتك أو مفاتيحك: بس تقرا ملف إصدار صغير.
- لما تطلع نسخة، تطلع بطاقة فوق فيها **شنو الجديد** والأمر بالضبط حسب طريقة تثبيتك، مع زر **انسخ**: `/plugin marketplace update 200bps` وبعدها `/reload-plugins`. مثبّته من الـ zip؟ تعطيك رابط الـ zip الجديد.
- **بعدين** تخفي البطاقة لين النسخة اللي بعدها. **Ctrl+K ← دوّر على تحديث الحين** يسأل على طول. والإعدادات ← التفضيلات تطفي الفحص اليومي.
- الأحسن: شغّل التحديث التلقائي مرة وحدة (`/plugin` ← Marketplaces ← 200bps ← Enable auto-update) وكل تحديث يوصلك بروحه.
- البوستات اللي توصل من برنامج ثاني بمجلد اسمه عام (مثل `output/instagram`) تنسخ داخل `my-posts/` باسم أول كلمات من الكابشن، عشان كل مجلد بوست يكون له اسم واضح.

### الخطة: التقويم وأفضل الساعات

- التقويم يعرض نفس البوستات اللي في تبويب المنشورات. الألوان: **ليموني** منشور، **أزرق** مجدول، **أحمر** يحتاج انتباه، **إطار** ما انرفع.
- ‹ و› يغيرون الشهر (أو الأسبوع أو اليوم)؛ **اليوم** يرجعك. بدّل **شهر · أسبوع · يوم** من فوق.
- **الأسبوع واليوم** يعرضون الساعات، مع تظليل أفضل ساعاتك وخط أحمر للحين. **اسحب أي بوست** لوقت ثاني عشان تنقله (في الشهر اسحبه ليوم ثاني). بوستات Zernio تطلب تكتب **move**؛ والمسودات تنتقل على طول.
- **اضغط أو اسحب على وقت فاضي** عشان تخطط له: حط المسودة المفتوحة أو أي مسودة، أو ابدأ بوست جديد لهالوقت، أو خل PIX يكتب واحد من فكرة.
- **انسخ بوست:** اضغط **⧉** عليه (أو كلك يمين ← انسخ، أو Ctrl+C). اضغط يوم ← **الصق هني** (أو Ctrl+V). اختار الوقت واكتب go، أو احفظه مسودة في Zernio. علّم 🎁 عشان تنسخ الهدية بعد.
- **كلك يمين** على بوست: شوفه، انسخ، انقل، عدّل أو ألغِ؛ وعلى يوم أو ساعة: الصق أو خطّط له.
- اضغط أي بوست لـ**انقل…** و**عدّل الكابشن…** (اكتب **edit**) و**ألغِ…** (اكتب **cancel**). المنشور ما ينقل ولا يتعدّل.
- اضغط يوم عشان تشوف بوستاته أو تخطط له. اضغط مرتين على يوم فاضي جاي عشان تجدول البوست الحالي بأفضل ساعة.
- **متى يتفاعل جمهورك:** الأغمق تفاعله أكثر. 1-2-3 أفضل أوقاتك؛ اضغط أي خانة عشان تجدول فيها.
- **أفضل الأوقات لكل يوم:** أفضل ساعات كل يوم مع الزيادة وعدد البوستات (n) ودرجة الثقة.

### المنشورات: كل شي في Zernio

- كل البوستات (مجدولة، منشورة، فاشلة) والمسودات المحلية. فلتر من فوق؛ وبدّل بين شبكة وقائمة.
- **رتّب حسب**: 📅 **تاريخ النشر** (متى ينزل أو نزل) أو 🆕 **تاريخ الإنشاء** (متى انسوى البوست)؛ و**↓ الأحدث أول / ↑ الأقدم أول**. وكل بوست يبين هالتاريخ. يشتغل مع كل فلتر وينحفظ.
- حط الماوس على أي فيديو عشان تشوف معاينة بدون صوت. اضغط أي بوست عشان تشوفه كامل: قلّب كل شرائح الكاروسيل (الأسهم أو النقاط أو ← →)، شغّل الفيديو كامل بالصوت، أو اقرا الـPDF، وبملء الشاشة بعد. والروابط والحالة والأخطاء موجودة هناك.
- **المنصات:** كل بوست يبين أيقونة أول منصة و**+N**. اضغطها عشان تشوف حساب كل منصة وحالتها ووقتها.
- **⇆ المنصات…** (من نافذة البوست، أو كلك يمين في الخطة): شغّل أو طفّ أي منصة. اكتب edit عشان تحفظ؛ ومنصة وحدة لازم تظل.
- **انسخ** من نافذة البوست: والصقه على يوم ثاني في الخطة.
- بوست فشل؟ «اطلب من PIX يصلحه». مسودة؟ «كمّل هالبوست».
- **✓ علّمه: خلّصته** (في نافذة البوست اللي فشل أو انتشر جزئياً، أو صفّه في القائمة): لفشل خلّصت موضوعه (نشرته مرة ثانية، أو قررت تتركه). ما راح يطلع كـ«يحتاج انتباه» في المنشورات والخطة واليوم، ويبين كمنشور إذا شبكة وحدة نشرته. مجرد علامة على جهازك: ما يتغير شي في Zernio. و**↩ رجّعه لـ«يحتاج انتباه»** يرجّعه.
- «تحديث من Zernio» يجيب كل شي الحين (ويتحدث بروحه كل 5 دقايق).
- **👤 البروفايل** (زر العرض الثالث، عدال شبكة وقائمة): حسابك مثل ما يشوفونه الناس. كل بوست نازل على المنصة، الأحدث أول، مع اللايكات والتعليقات والمشاهدات؛ ومعاهم البوستات اللي نزلت من برّا هالتطبيق. اختار المنصة من فوق؛ وستورياتك النازلة الحين فوق الشبكة؛ و**حمّل بوستات أكثر** يرجع لورا. اضغط بوست عشان تفتحه: الصورة أو الفيديو، الكابشن، الأرقام، و**تعليقاته كمحادثة** (الردود تحت تعليقها، وردودك معلّمة). ومن هناك: **رد** على تعليق، اكتب **تعليق منك**، **اخفِ** أو **احذف** تعليق (تكتب delete)، و**♥ لايك**. كل اللي تكتبه عام وما ينزل إلا لما تضغط الزر. اللايكات: انستقرام يسمح فيها بس للحسابات المربوطة عن طريق Facebook Login؛ وإذا حسابك مو جذي، رسالة تقول لك مرة وحدة والقلوب تختفي. الصفحة تنقرا لما تفتحها وتنحفظ 5 دقايق؛ و**↻ اقرا مرة ثانية** يقراها الحين.
- **تحديث سريع (إجابات محفوظة)**: اللوحة تحتفظ باللي قاله Zernio وتسأل مرة ثانية بس عن اللي ممكن يتغيّر. بوستاتك وحساباتك وعدد التعليقات تنقرا جديدة دايماً. تعليقات البوست تنقرا مرة ثانية إذا تغيّر عددها؛ وأرقامك (الوصول، أفضل وقت، الجمهور) كل كم دقيقة أو ساعة لأنها تتغيّر ببطء. فبعد ما تجدول أو تنقل أو تلغي بوست، الصفحة تتحدث بثواني بدل دقيقة. و**تحديث من Zernio** يقرا الأرقام مرة ثانية فوراً. وإذا Zernio ما رد، آخر إجابة زينة تظل على الشاشة. وكل المحفوظ على هالجهاز بس.
- **ألغِ** أي بوست: افتحه واضغط «ألغِ البوست» (أو من التقويم، أو تبويب البوست، أو Ctrl+K ← ألغِ بوست)، واكتب **cancel**. المجدول ما ينزل والمسودة تظل؛ وبوستات Instagram المنشورة تنحذف من تطبيق Instagram.

### النمو

- **🅰🅱 جرّب هوكين** (ريل انستقرام، تبويب البوست ← المعاينة ← جرّب هوكين، أو Ctrl+K): B ياخذ أول سطر مختلف (اكتبه، أو **✨ اطلب من PIX هوك B**) وكفر مختلف إذا تبي. اكتب **go**: النسختين ينزلون كـ Trial Reels بنفس الوقت ويشوفهم بس اللي ما يتابعونك. بعد 48 ساعة، النمو ← **تجارب الهوك** ← شوف النتايج يقارن المشاهدات والوصول ونسبة التخطي ووقت المشاهدة؛ وما في فايز إلا مع 100 مشاهدة لكل وحدة وفرق واضح. شارك الفايز مع متابعينك من تطبيق انستقرام (··· ← Share to followers).
- **♻ أعد تدوير الأفضل** (كرت أفضل البوستات، أو ♻ جنب كل بوست، أو Ctrl+K): Zernio يعيد نشر البوست المنشور كل كم أسبوع أو شهر. اختار كل قد إيش، وكم مرة، وأول تاريخ؛ وأضف نسختين أو أكثر (أو اضغط **✨ اطلب من PIX هوكات جديدة**) وكل إعادة تاخذ النسخة اللي بعدها. اكتب **go** عشان يبدأ؛ ونقرا اللي انحفظ في Zernio مع تاريخ الإعادة الجاية. **وقّف إعادة التدوير** متى ما تبي. لين 10 بوستات مرة وحدة؛ بوستات TikTok ما تنعاد.
- الوصول والمشاهدات والتفاعل والمتابعين الجدد لآخر 7 أيام، مقارنة بالأسبوع اللي قبله.
- **التبويبات = المنصات** (Instagram · 6). اضغط منصة فيها كذا حساب واختار **كل الحسابات** أو حساب واحد.
- **كل الحسابات** يجمعهم ويعرضهم جنب بعض؛ اضغط عمود عشان ترتّب. ☆ تثبّت الحساب فوق.
- **+ اربط حساب** يضيف منصة أو حساب عن طريق Zernio.
- كل منصة تبين متابعينها وهدفها وآخر 30 يوم وأفضل أوقاتها وإيقاع نشرك وأفضل بوستاتها. **▶ شوفه** يشغّل البوست هني.
- **تحدّث …** جنب المتابعين: متى آخر مرة Zernio حدّثهم (تقريباً مرة باليوم).
- **المتابعين: الإجمالي · يومي · أسبوعي · شهري** (النمو، ولوحة كل منصة): **الإجمالي** عدد متابعينك مع الوقت. **يومي** و**أسبوعي** و**شهري** يبينون كم متابع زاد عندك بكل فترة كأعمدة (العمود الأحمر يعني نقص)؛ وأوضح عمود هو الأخير. تحت الرسمة: متوسطك، وأفضل فترة، وآخر فترة. وقّف الماوس على أي عمود عشان تشوف تاريخه ورقمه. الأسبوع = 7 أيام آخرها اليوم؛ والشهر الحالي مكتوب عليه «لين الحين». اختيارك ينحفظ ويمشي على كل رسمات المتابعين. من أرقام المتابعين اليومية في Zernio (تقريباً 90 يوم).
- **الهدف:** تقدمك من عدد متابعينك في Zernio وكم باقي. «شلون يشتغل الهدف» يشرحه؛ و**غيّر الهدف** بضغطتين.
- الأيام المتواصلة (آخر 14 يوم)، أفضل البوستات (حسب المتابعين ثم الحفظ والمشاركة) وجمهورك.
- **🧪 Trial Reels للريلز اللي تنتظر** (المنشورات ← 🧪 Trial Reels، أو Ctrl+K، أو نافذة البوست، أو كليك يمين عليه بالخطة): كل ريل انستقرام لسا ما نزل. تشوف شنو تقول نتايجك (التجريبي ضد العادي، مع كم وحدة وشكثر متأكدين) وشنو يقول انستقرام. فعّل **Trial Reel**، اختار **تلقائي** أو **يدوي** (★ = الافتراضي مالك)، اكتب **edit** واضغط **طبّق**: بس جزء انستقرام يتغير، وينقرا من Zernio. **✨ اسأل PIX** يعطيك نصيحة لكل ريل بالشات. الـTrial Reels واضحة: 🧪 وإطار متقطع بالخطة، وشارة 🧪 تجريبي بالمنشورات.
- **🧪 تذكير الـ3 أيام**: التلقائي بانستقرام ينشر الـTrial Reel لمتابعينك بس إذا أدّى زين أول 72 ساعة، وانستقرام ما يخلّي أي تطبيق (لا Zernio ولا PIX) ينشره بعدين. عشان جذي بعد 3 أيام يطلع كرت فوق الداشبورد لكل Trial Reel ما جاوبت عليه (آخر 30 يوم): **افتحه بانستقرام** ← ··· ← Share to followers (يحتفظ بمشاهداته ولايكاته وتعليقاته)، وبعدها **نشرته** أو **خلّه تجريبي**. تطفيه من الإعدادات ← التفضيلات.
- **شنو هو بكل منصة**: الفيديو الواحد ممكن يكون ريل بانستقرام، فيديو بلينكدإن، سبوتلايت بسناب. كل بوست يبين نوعه بكل منصة: ▶ ريل، ▷ Trial Reel، ▣ كاروسيل، ▢ صورة، ⭕ ستوري، ◑ ستوري محفوظة، ✦ سبوتلايت، ▤ مستند، ¶ نص، ☰ تصويت، ↻ إعادة نشر (أشّر على الأيقونة، أو شوف كرت اليوم).
- **💬 اسأل PIX عن بوست** (كروت اليوم، نافذة البوست، كليك يمين على بوست بالخطة أو المنشورات): شات صغير يطلع بمكانه. PIX يعرف أي بوست تقصد ويرد بنفس المربع. اسحبه من عنوانه، وكبّره من الزاوية، ويتمرر لين آخر الشات. وشات PIX الكبير دايماً يفتح على آخر رسالة. أي تغيير عام يحتاج موافقتك.
- **الخطة بنظرة**: كل بوست يبين نوعه (▶ ريل، ▣ كاروسيل، ▢ صورة، ▤ PDF، ¶ نص، ☰ تصويت)، ووقته، وشارة لكل منصة (IG·3 = 3 حسابات انستقرام؛ ليموني ✓ كله منشور، إطار ينتظر، أحمر ! شي فشل؛ أشّر عليها تطلع كل الحسابات). أزرار **اعرض بس** فوق: الكل، منصة وحدة أو حساب واحد. عرض اليوم يبين أسماء الحسابات كاملة.
- **اضغط على يوم**: كرت لكل بوست بصورته ونوعه ووقته وحالته ومنصاته، وكل الأفعال: شوفه، المنصات…، **أعد الجدولة…**، عدّل الكابشن…، Trial Reel…، انسخ، ألغِ. **أعد الجدولة**: اختار أي يوم ودقيقة أو اختيار سريع (+يوم، +أسبوع، أفضل ساعاتك)؛ من ← إلى يبين اسم اليوم والتاريخ كامل؛ اكتب **move** لبوست بـZernio.
- **كل منصات البوست** (الخطة والمنشورات): كل منصة لها شارة: ليموني مع ✓ = منشور، إطار = ينتظر، أحمر ! = فشل. اضغط الشارات عشان تشوف وين ينزل، تفتحه بكل منصة، تغيّر منصاته أو تخليه Trial Reel.
- **الجمهور لكل حساب** (النمو ← تبويب منصة ← حساب ← الجمهور): وين متابعين هالحساب. انستقرام: الدول والمدن والأعمار والجنس وساعاتهم. صفحات فيسبوك: الدول والمدن. صفحات شركات لينكدإن: الدولة والمنطقة والمجال والوظيفة والمستوى. **كل الحسابات** يجمعهم. لينكدإن الشخصي وتيك توك وسناب ما يشاركونها. تتحدث كل 6 ساعات.
- **بنك الأفكار بكل تبويبات النمو** (كل المنصات وكل منصة)، تحت.
- **بنك الأفكار:** أفكار من أفضل بوستاتك. اضغط وحدة للافتتاحية والمخطط والهاشتاقات وأفضل وقت؛ خطط لها بيوم، أو **✎ عدّلها**.
- **أدوات بنك الأفكار:** علّم على الأفكار (أو اختار الكل) عشان **تحذفها** («تراجع» يرجعها) أو تحفظها كمستند مقروء (‎.md‎) أو نسخة احتياطية (‎.json‎) وين ما تبي. **أضف فكرة** تكتب فكرتك؛ **حمّل أفكار من ملف** يرجّع نسخة؛ **امسح الكل** يفضي البنك (مع تراجع).

### الرسائل

- **🎯 المهتمين** (رابع زر فوق بالرسائل، أو Ctrl+K ← leads): كل اللي طلبوا وحدة من هداياك بالخاص، الأحدث أول: وصلتهم الهدية أو لا، إذا يتابعونك (نعم بس إذا انستقرام أو Zernio قالوا) وإذا فتحوا الرابط (زر الرابط اللي يتتبعه Zernio). فلتر الكل · وصلتهم الهدية · فتحوا الرابط · يتابعونك · للحين لا، اختار هدية وحدة، أو دوّر اسم أو كلمة. **⬇ نزّل CSV** يحفظ اللي تشوفه بالضبط كجدول (الأسماء العربية تطلع صح بالإكسل). **↻ اقرا من جديد** يسأل Zernio الحين. كل شي يبقى على جهازك.
- **👥 المتفاعلين: منو يراقبك** (خامس زر فوق بالوارد، أو Ctrl+K ← people). انستقرام ما يعطي أي تطبيق أسماء اللي بس يشوفون حسابك أو بوستاتك: لا أسماء ولا ID، بس عدد المشاهدات. فهني كل واحد سوّى شي تقدر تشوفه: علّق، رد داخل نقاش، طلب هدية، عنده محادثة بالخاص وياك أو سوّى لك منشن. كل صف: اليوزر، الاسم، **ID انستقرام** (⧉ ينسخه؛ يبقى نفسه لو غيّر اليوزر)، شنو سوّى، إذا يتابعك (بس لما ينعرف)، وصور صغيرة للبوستات اللي تفاعل وياها (×n = كم مرة). اضغط الصف وتشوف كل تعليق وطلب هدية مع بوسته ووقته. **👁 شنو يشوفون الناس** فوق يعرض مشاهدات كل بوست وجنبها كم واحد منهم تعرفه بالاسم؛ اضغط بوست وتطلع أسماءهم. فلتر الكل · على بوستين أو أكثر · جداد هالأسبوع · يتابعونك · بالخاص · طلبوا هدية، رتّب بالأكثر تفاعل أو الأحدث، دوّر اسم أو ID أو كلمة، و**⬇ نزّل CSV**. فتحها ما يسأل Zernio شي يديد؛ **↻ اقرا من جديد** يحدّث أول. كل شي يبقى على جهازك.
- **🖼 صور البروفايل** في المتفاعلين وصفحة الشخص والمهتمين. انستقرام يعطي التطبيق صورة الشخص **بس إذا راسلك بالخاص** (قاعدة Meta): اللي بس علّق أو طلب هدية يوصل بدون صورة، فيبقى له الحرف الدائري. لينكدإن وفيسبوك يرسلون صورة المعلّق. الصور تنقرا مرة باليوم بالخلفية (طلب واحد لكل 50 محادثة؛ وسطر تحت الملاحظة يقولك كم صورة عندك)، وكل صورة **تنحفظ على جهازك** (.bps/avatars)، لأن روابط صور انستقرام توقف بعد كم يوم. ولا شي عن هالناس يروح لأي خدمة ثانية. الصورة الجديدة تطلع بروحها والقائمة مفتوحة؛ و**↻ اقرا من جديد** يدوّر على الجديد بعد. الإعدادات ← التفضيلات ← **ورّني صور البروفايل** يطفيها (حروف بس، وما ينقرا شي). من الشات: `bps.py people --pictures now|on|off|clear`.
- **🆔 الـ ID على كل شي**: كل تعليق، رد، رسالة، منشن، مهتم وشخص يبين وياه **ID الشخص** و**ID البوست**، وكل واحد له ⧉ للنسخ (الوارد ← التعليقات، الرسائل، التفاعلات، المهتمين، المتفاعلين، صفحة الشخص، ومحادثة البوست في البروفايل). وملفات CSV مال المتفاعلين والمهتمين فيها الـ ID بعد. **اللايكات:** انستقرام يعطي التطبيق العدد بس، ومستحيل يقول منو سوّى لايك؛ ولينكدإن يسمّي اللي تفاعلوا بس لصفحات الشركات.
- **🎨 شكل جديد (2.0): قائمة جانبية وست ثيمات**: على الشاشة العريضة التبويبات صارت بقائمة على اليمين (وعلى اليسار بالإنجليزي)، وتحتها أدواتك (بوست جديد، سوّ صورة، جدولة دفعة، Trial Reels، الإعدادات) و**PIX** تحت يقول لك يومك بسطر واحد؛ اضغط عليه وتكتب له. الجوال يبقى على الشريط اللي تحت. **اليوم** ينقرا مثل جملة («مساء الخير. ٣ أشياء تحتاجك.»): كل شي بكرت له زر واحد، والأسبوع سبعة كروت بصور البوستات (واليوم الفاضي يبين ★ أحسن ساعة له)، ويمّه: البوست الجاي بعدّ تنازلي، أرقام هالأسبوع، وكل البدايات. **الألوان:** الإعدادات ← التفضيلات ← الألوان فيها ست مجموعات مريحة للعين: **جرافيت** و**حبر** و**ليل زيتوني** (داكنة)، و**ورق** و**ضباب** و**رمل** (فاتحة). اضغط وحدة وتتطبق؛ وزر ☾ / ☀ يبدّل بين الفاتح والداكن ويرجع للمجموعة اللي استخدمتها آخر مرة بكل واحد. وبعد من Ctrl+K: اكتب اسمها. والداشبورد يفتح بـ**شاشة بداية** جديدة (حوالي ٤ ثواني، وضغطة تتخطاها): ٢٠٠ شرارة تطلع على المنحنى والعداد يوصل ٢٠٠، الرقم يصير الاسم، وبعدها التحية وPIX ويومك بسطر واحد. وتلبس ألوان المجموعة اللي اخترتها.
- **📊 أرقام كل بوست، وستورياتك** (الوارد ← المتفاعلين): كل بوست يبين مشاهداته، ♥ اللايكات، وكم واحد معروف بالاسم؛ اضغط على بوست وتشوف كل أرقامه (مشاهدات، وصول، لايكات، تعليقات، حفظ، مشاركات) و ID البوست و ID Zernio. وتحتهم **الستوريات**: كل ستوري بأرقام انستقرام نفسه (مشاهدات، وصول، ردود، مشاركات، متابعات، زيارات البروفايل، ضغطات الرابط) و ID الستوري؛ والستوري اللي عليه ردود فيه **✉ افتح الرسائل**. **منو** شاف الستوري يبين بس داخل تطبيق انستقرام ولمدة ٤٨ ساعة: ولا تطبيق يحصل الأسماء.
- **📄 تقرير الأسبوع يفتح داخل الداشبورد**: النمو ← 📄 تقرير الأسبوع يعرض الصفحة مكانها على قد النافذة (الحجم الحقيقي، ملء الشاشة، نزّل الـPDF، افتحه بتبويب جديد)، والأسابيع اللي قبل بقائمة.
- **🪝 هوكات جديدة، وهوكات لبنك الأفكار**: مكتبة الهوكات مو مولّدة. هي أول سطر من بوستاتك المنشورة، الأحسن أول. **✨ اكتب ٥ هوكات جديدة** (اكتب موضوع أو خله فاضي) يطلب من PIX خمس سطور أولى جديدة بصوتك؛ و**💡 لبنك الأفكار** على أي سطر يحفظه كفكرة (النمو ← بنك الأفكار)، وما ينحفظ مرتين.
- **⭐ أهم المتابعين، درجة التفاعل، واللي غابوا** (الوارد ← 👥 المتفاعلين): كل شخص له **درجة تفاعل** من 0 إلى 100، مجموع بسيط للي سوّاه: تعليقات، ردود، أكثر من بوست، هدية، فتح رابط الهدية، يتابعك، محادثة بالخاص، منشن؛ وتنزل إذا غاب (14، 30، 90 يوم). اضغط 👤 على الشخص وتشوف النقاط من وين بالضبط. مو رقم من انستقرام ومو توقع. **⭐ أهم المتابعين** = أعلى 10 (درجة 30 وفوق) وكل من حطيت له نجمة ☆. **😴 غابوا** = ناس كانوا مهمين وما سوّوا شي من 30 يوم. **🔔 ينطرون** = واحد من أهم متابعينك وتعليقه لسا ينطر ردّك: يطلع بعد في **اليوم** وكتنبيه هادي مرة وحدة، عشان ترد عليه أول. رتّب بدرجة التفاعل؛ والـCSV فيه نفس الأعمدة.
- **👤 صفحة الشخص** (المتفاعلين ← 👤 على الصف): كل تاريخه وياك بنافذة وحدة: كل تعليق ورد وطلب هدية ومحادثة ومنشن مع بوسته ووقته، أول وآخر مرة شفته (تبقى حتى لو التعليقات القديمة طلعت من الداشبورد)، البوست اللي يابه، ودرجته مع أسبابها. ضيف **وسوم** و**ملاحظة** من عندك، حط له نجمة، أو علّم **💰 صار عميل** مع المبلغ. الملاحظات والوسوم والعلامات تبقى على جهازك وما تنرسل لأي مكان. ↩ رد يفتح تعليقه اللي ينطر؛ ✉ يفتح المحادثة.
- **💌 اشكر أهم متابعينك** (المتفاعلين ← 💌): اختار المتابعين، اكتب شنو تبي PIX يذكر، و PIX يكتب شكر قصير وشخصي لكل واحد: بمحادثة الخاص إذا انستقرام لسا يسمح برسالة (كتب لك بآخر 7 أيام)، وإلا كرد تحت آخر تعليق له. **ما ينرسل شي**: كل مسودة تنطر بمكانها لين أنت تضغط إرسال. المتابع اللي محد يقدر يوصله (لا محادثة مفتوحة ولا تعليق) يبين وينتخطى.
- **💰 العروض: شنو جابت كل هدية** (المتفاعلين ← 💰، أو المهتمين): صف لكل هدية بالخاص: مشاهدات البوست ← طلبوا ← وصلتهم ← يتابعون ← فتحوا الرابط ← عملاء، مع نسبة كل خطوة. **أي بوست يابهم** يحسب كل شخص تحت أول بوست تفاعل وياه. المشاهدات والطلبات والوصول والفتح من انستقرام و Zernio؛ **العملاء والمبالغ علاماتك أنت** بصفحة الشخص، لأن ولا تطبيق يشوف بيعة صارت برا انستقرام.
- **أدوات النمو** (الصف اللي فوق بتبويب النمو، اليوم بوضع احترافي، أو Ctrl+K): **🔍 ليش نجح** يقارن أحسن بوستاتك بأضعفها على شبكة وحدة (يبيله 8 بوستات لها مشاهدات؛ الستوريات والبوستات اللي عمرها أقل من 48 ساعة ما تنحسب) ويعرض بس الفروق الواضحة: سؤال أو رقم بأول سطر، إيموجي، هدية، الطول، الهاشتاقات، النوع، اليوم والساعة. هذا نمط بكم بوست، مو إثبات؛ **خل PIX يشرح** يحوله لنصيحة. **📄 تقرير الأسبوع** يسوي صفحة وحدة (PDF وصفحة ويب، عربي أو إنجليزي) لآخر 7 أيام: المتابعين، البوستات، المشاهدات، التفاعل، الناس، أحسن بوست، الأسبوع الجاي. ينسوى على جهازك وينحفظ في `.bps/reports`. **🪝 مكتبة الهوكات**: أول سطر من بوستاتك، الأحسن أول، وشلون سوّى كل واحد مقابل بوستك الوسطي؛ ☆ احفظه، ⧉ انسخه، ابدا بوست يديد فيه، أو خل PIX يكتب 5 مثله. **🧩 مخطط السلسلة**: فكرة وحدة ← من 3 إلى 7 بوستات، كل واحد بعنوان وهوك ونقاط ويوم وساعة مقترحة (★ = من أحسن ساعاتك؛ وإذا النتايج ما تكفي تكون 8 المسا عادي). هذي خطة: ما ينجدول شي لين تسوي كل بوست وتكتب go.
- **Threads و X و YouTube** (الإعدادات ← الحسابات، أو Ctrl+K ← connect): ثلاث شبكات زيادة، تنشر عن طريق Zernio مثل الباقي. **Threads**: نص، صور، كاروسيل (لين 20) وفيديو لين 5 دقايق، 500 حرف، وسم موضوع واحد؛ يتوصل عن طريق تسجيل دخول انستقرام. **X**: نص، لين 20 صورة أو فيديو واحد؛ أكثر من 280 حرف يبيله X Premium (الرابط ينحسب 23 والإيموجي 2)؛ وأنت تختار منو يقدر يرد. **X بفلوس على كل بوست**: تقريباً $0.015، أو $0.20 إذا فيه رابط، من رصيدك بـZernio، و Zernio يبي طريقة دفع قبل لا يتوصل X؛ الداشبورد يقولها قبل التوصيل وعلى كل بوست. **YouTube**: فيديو واحد لكل بوست؛ الطولي أو المربع لين 3 دقايق ينتشر كـ**Short**. حدد العنوان (100 حرف؛ فاضي = أول سطر)، عام / غير مدرج / خاص، كلمات البحث، أول تعليق، و**مخصص للأطفال** (يوتيوب وقتها يسكّر التعليقات نهائياً). إعداداتهم في إعدادات الشبكات على البوست؛ والشبكة اللي البوست ما يروح لها تنتخطى مع السبب.
- **تعليقات تنتظر:** كل تعليق يوريك البوست اللي عليه (اضغط عشان تفتحه) وهدية البوست. فلتر تنتظر · انتهت · الكل، أو حسب التصنيف. القائمة تعرض 40 كل مرة؛ و**اعرض 40 بعد** تحتها يطلّع الباقي.
- **↳ الردود داخل التعليق** تطلع كعناصر بروحها: لما أحد يرد تحت تعليق (مثلاً بعد ما رديت عليه)، يطلع هني وعليه **ردّ على @name** والتعليق اللي رد عليه. مرّر الماوس على هالسطر أو اضغط عليه عشان تقرا التعليق كامل. رد عليه، أرسل له هدية، صنّفه، اخفه أو احذفه مثل أي تعليق. و**كل تعليقات** البوست تنقرا؛ والبوست اللي عليه أكثر من 2,000 يعرض أحدث 2,000 ويقول لك.
- **رد** يجاوب علناً تحت التعليق. **أرسل الهدية** يرسل هدية البوست (أو أي رسالة) بالخاص: وحدة لكل تعليق، خلال 7 أيام. الرابط ينحط في النص؛ والزر اختياري، لأن Instagram ممكن يرفض الأزرار للي ما يتابعونك والمحاولة المرفوضة تستهلك الرسالة.
- **🎁 اخفِ اللي وصلتهم الهدية**: يخفي من القائمة التعليقات اللي أصحابها وصلتهم الهدية بالخاص (من الأتمتة أو من هني)، عشان تشوف بس اللي يحتاجك. الرقم يبين كم وحدة. محلي بس: ولا شي ينخفي أو ينحذف بانستقرام. اضغط «أظهر اللي وصلتهم الهدية» عشان يرجعون. و**↩ اخفِ اللي رديت عليها** نفس الشي للتعليقات اللي رديت عليها (من هني، أو من تطبيق انستقرام: رد أو منشن أو رسالة خاصة). وPIX يقدر يشغّلهم لك.
- **اللي علّق مرتين**: وايد ناس يكتبون تعليق حلو أو الكلمة غلط، وبعدها الكلمة الصح، فالأتمتة ترسل الهدية مرة والتعليق الثاني كان يبقى ينتظر. الحين كل تحديث يشيّك على محادثتهم بالخاص: إذا الهدية وصلتهم **ويتابعونك**، التعليق الثاني ينتقل لـ«انتهت» بروحه (**✓ وصلته الهدية بالخاص · يتابعك**) وينخفي مع 🎁 اخفِ اللي وصلتهم الهدية. وإذا الهدية وصلت بس المتابعة مو مؤكدة، التعليق يبقى في «تنتظر» وعليه **🎁 وصلته الهدية بالخاص** و**المتابعة مو مؤكدة** (أو **ما يتابعك**): Instagram يقول للتطبيقات إذا الشخص يتابعك بس بعد ما يراسلك. رد عليه أو اضغط «تجاهل». والتعليق اللي انكتب بعد ما طلعت الهدية يبقى لك دايماً.
- **التصنيفات** (سؤال، عميل، سبام… أو تصنيفك) تظل على هالجهاز. **اخفِ** يخفي التعليق عن الناس؛ **احذف** يشيله نهائياً بعد ما تكتب **delete**. اللي خلصت تروح لـ«انتهت»؛ و«رجّعه للانتظار» يلغي العلامة.
- **🕒 الوقت حسب:** وقت التعليقات على ساعتك، أو دولة من جمهورك، أو أي منطقة زمنية.
- **تلقائي:** التعليقات اللي ردّت عليها هدية الرسائل تنتقل لـ«انتهت» بروحها.
- **✨ خل PIX يكتب الردود** ← **استخدمها** ← **أرسل الرد**، أو **أرسل كل المسودات** مرة وحدة. ما ينرسل شي بدون ضغطتك.
- **مسار الهدية** (الرسائل التلقائية): علّق ← تابع ← وصلته الهدية ← فتح الرابط.
- رديت من تطبيق Instagram (رد، أو منشن، أو بالخاص)؟ ينتقل لـ«انتهت» بعد. **▶ شوفه** يفتح البوست اللي عليه التعليق.
- **✉ الرسايل** (المفتاح فوق بالرسائل: التعليقات | الرسايل): رسايلك الخاصة بانستقرام وفيسبوك. اختار محادثة عشان تقراها؛ **مو مقروءة** يعرض الجديدة بس، و↻ يحدّث. **القراية خاصة**: ما ينحط شي كمقروء والشخص ما يشوف «Seen» إلا إذا ضغطت **✓ علّمها مقروءة**.
- **رد على رسالة**: اكتب بالمربع واضغط **أرسل** (Ctrl+Enter). **✨ خل PIX يكتب رد** يحط مسودة بالمربع: عدّلها وبعدين أرسل. ما ينرسل شي بدون ضغطتك. والسطر فوق المربع يقول لك لمتى تقدر ترد: انستقرام يسمح 24 ساعة بعد آخر رسالة منهم، ولين 7 أيام لرد تكتبه بيدك، وبعدها لا لين يراسلونك مرة ثانية.
- **أرقام «مو مقروءة» صارت لك**: المحادثة يطلع عليها رقم بس إذا الطرف الثاني كتب آخر شي، والرقم هو رسايله من بعد آخر رسالة منك. **افتح المحادثة ورقمها يروح**، هني بس: الطرف الثاني ما يشوف «شوهدت» إلا إذا ضغطت **✓ علّمها مقروءة**. ورسالة جديدة منه ترجّع رقم. والمحادثة اللي رديت عليها من تطبيق انستقرام ما يطلع عليها شي (عدّاد المنصة نفسه كان بيقول 27). والنقطة الصغيرة معناها إن اللوحة قاعدة تشوف منو كتب آخر شي.
- **⚡ التفاعلات** (المفتاح الثالث فوق بالرسائل): كل اللي سووه الناس بقائمة وحدة، الأحدث أول: تعليقات، ردود داخل المحادثات، رسايل تنتظرك، ومنشن. تنقرا **عند الطلب**: لما تفتحها، ولما تضغط **↻ شيّك الحين**. وما في شي هناك يشيّك بالخلفية. **جديد** يعلّم اللي وصل من آخر مرة شفتها. اضغط سطر عشان تتصرف: التعليق يفتح محادثة بوسته، الرسالة تفتح الشات، والمنشن يفتح نافذة صغيرة ترد منها (انستقرام) أو تفتحه بالمنصة. المنشن يغطي آخر 7 أيام: صفحات شركات لينكدإن، صفحات فيسبوك، وحسابات انستقرام المربوطة عن طريق Facebook Login.
- تحت: الرسائل التلقائية بالكلمات وأسئلة البداية.

### الشغل مع PIX

- **🎯 خط PIX** (2.0: يشتغل على الشي اللي تأشّر عليه): اسحب من PIX (الزاوية تحت) لأي شي بالصفحة. خط يلحق الماوس مثل توصيل عقدتين؛ فكّه على الشي اللي تقصده. على **بوست أو تعليق أو محادثة أو شخص أو فكرة أو هوك** يطلع لك شنو تقدر تسوي بهذا بالذات (افتحه، اسأل PIX عنه، انقله، انسخه، رد، صفحة الشخص…). وعلى **جزء من التطبيق** يقول لك شنو هو، وPIX يقدر يضغطه عنك. وتحته اسأل PIX أي شي عنه: رسالتك توصل مع الشي اللي أشّرت عليه بالضبط. PIX يشرح ويسوي؛ ما يغيّر التطبيق نفسه أبد، وأي شي ينشر للناس يحتاج موافقتك أنت. ما تبي تسحب؟ اضغط **أشّر على شي** (من اليوم أو Ctrl+K) واضغط عليه. Esc يلغي.
- **Enter** يرسل رسالتك؛ و**Shift+Enter** أو **Ctrl+Enter** لسطر جديد.
- ضوء **PIX يسمعك**: الأخضر يعني ضغطاتك توصل Claude Code فوراً.
- **رسالة لـPIX**: قول له أي شي («استخدم اللقطة 4»، «قصّر الافتتاحية»). كل ملاحظة توريك وين وصل PIX: ينتظر ← وصلت PIX ← قاعد يشتغل (مع الخطوة) ← **خلصت** أو **ما قدر**. وجواب PIX يطلع تحت ملاحظتك على طول.
- لما PIX يخلّص ملاحظة، يطلع **تنبيه** فيه النتيجة واللوحة تتحدث بروحها، فتشوف التغيير بدون ما تعيد التحميل.
- لما PIX يرد على ملاحظتك بسؤال، الملاحظة تبيّن **ناطر ردّك** (الدور عليك، فما تنحسب شغل قاعد يشتغل). وأول ما PIX يخلّص ردّك، الملاحظة الأولى تخلص معاه: ما يبقى شي «قاعد يشتغل» بعد ما خلص الشغل.
- جرس **النشاط** (فوق) يعرض كل ملاحظة وطلب مع حالته ونتيجته؛ فلتر حسب قيد الشغل أو خلصت أو ما قدر. والرقم يعد النتايج الجديدة.
- لما PIX يحتاجك، تطلع نافذة تسألك. جاوب فيها أو بالمحادثة؛ أول جواب يعتمد.
- **المهام بالخلفية** (عدّاد المهام فوق): ما في شي يشتغل للأبد. كل مهمة لها وقت محدد وتوقف بروحها إذا عدّته (السطر يقول **توقف بروحها بعد…**)؛ والنشر ما ينقطع بالنص أبداً. التحديث المكتوب عليه **بالخلفية** ينتظر كل ما ضغطتك تحتاج Zernio، فالتطبيق يظل سريع. والملاحظة اللي PIX ما أخذها تبين **تنتظر** مو تدور. **■ وقّف** يوقف الشغل فعلاً. وبتبويب بالخلفية الصفحة تسأل عن الجديد قليل، عشان تريّح جهازك.
- **Ctrl+K** (⌘K): شريط الأوامر. اكتب غلاف، تصحيح، وقت، جدولة، دليل…

### الشكل والإعدادات

- **الهيدر**: كبير بأول زيارة باليوم، وبعدها ينطوي لشريط رفيع فيه منحنى نمو صغير، شنو يحتاجك وبوستك الجاي (اضغطه يفتح اليوم) وأرقامك الحية، فشغلك يبدأ من فوق. ⌃ تطويه، و⌄ تفتحه (وإذا فتحته يبقى مفتوح لين ما تطويه). بالجوال، ضوء الاستماع هو النقطة الصغيرة على الشعار.
- **ويندوز وماك ولينكس**: الإضافة تشتغل على الثلاثة مع بايثون 3.9 أو أحدث. **الإعدادات ← الجاهزية** تفحص بايثون والتوقيت وffmpeg وكروم على جهازك، وأي شي ناقص يطلع معاه أمر التنصيب لنظامك بالضبط (ويندوز: winget، ماك: brew، لينكس: apt). PIX يعرض عليك ينصّبه، وما يسويه إلا بعد موافقتك. ما عندك بايثون 3؟ PIX يقول لك ويعرض ينصّبه أول.
- **الإصدار والبِلد** (الشريط العلوي، أسفل الصفحة، الإعدادات): "v1.18.0 · build YYYYMMDD.HHMM"، يتحدّث بروحه مع كل تعديل. عطه PIX إذا بلّغت عن مشكلة.
- العربي والإنجليزي نفس الشكل والمحتوى؛ بدّل من الإعدادات ← اللغة.
- 12/24 ساعة، فاتح/داكن، و**الشروحات** (هالتوضيحات) تشغيل أو إطفاء.
- **وضع عمى الألوان** (الإعدادات، أو Ctrl+K ← color): ألوان أوضح مع أشكال، عشان ما تعتمد أي حالة على اللون بس. الشارات تاخذ ✓ → ! ×، ونقاط التقويم تصير ■ ○ ✕ ▲، والتغييرات تاخذ أسهم ▲▼، والخريطة الحرارية تصير من أزرق لأصفر.
- الخلفية الهادية لشعارك واسمك تتبع الماوس بعمق. تتوقف إذا إعداد «تقليل الحركة» بجهازك شغّال.
- مفاتيح API: الإعدادات ← المفاتيح. محفوظة بس في ملف ‎.env‎ بهالمجلد وما تنعرض كاملة.

### الأمان

- ما ينزل أو ينجدول أو يشتغل أي شي إلا لما تكتب **go** (أو توافق بالمحادثة).
- كل go يغطي بوست واحد، أو قائمة مجموعة وحدة راجعتها بالضبط.
- كل تعديل على المسودة ينحفظ: استخدم ↺ على أي خطوة، أو رجّع تعديل واحد من التغييرات.
- هاللوحة تشتغل بس على جهازك (127.0.0.1) وما تشوف كلمات سر حساباتك.

### من المحادثة

- `/200bps-publish FOLDER`: فحص ونشر بوست واحد. «افتح اللوحة»، «تقرير آخر بوست»، «عطني أفكار»، «حط أسئلة البداية».
- جدولة مجموعة من المحادثة: `bps.py batch scan`، `batch prepare FOLDERS`، `batch suggest --count N`، وبعدها `batch run --confirm` بعد موافقتك.
