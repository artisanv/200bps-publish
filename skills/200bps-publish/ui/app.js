/* 200BPS Publish dashboard. Read-only: this page never publishes anything.
   Data comes from the local server (bin/bps.py dashboard), which holds the
   API key; the key never reaches the browser. */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "html") n.innerHTML = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return n;
  };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (n) => n == null ? "–" : Intl.NumberFormat(state.lang === "ar" ? "ar-KW" : "en", { notation: n >= 10000 ? "compact" : "standard" }).format(n);

  const I18N = {
    en: {
      kicker: "200 breakthroughs per second", heroTitle: "Post smarter. Grow faster.",
      heroSub: "Your accounts, your content, one screen. Nothing is published until you approve it in the chat.",
      tabPost: "Post", tabGrowth: "Growth", tabCalendar: "Calendar", tabInbox: "Inbox", tabIdeas: "Ideas", tabSystem: "System",
      preview: "Preview", checks: "Checks", score: "Post score", plan: "Plan", bestTime: "Best time",
      followers: "Followers", goal: "Goal", topPosts: "Top posts", rankedBy: "ranked by follows, then saves + shares",
      heatmap: "When your audience engages", audience: "Audience", ntAudSub: "where this account's followers are", ntAudAll: "{n} of {t} accounts added up", ntAudPersonal: "LinkedIn shares audience data only for company pages, not personal profiles.", ntAudNone: "{p} doesn't share audience data with apps.", ntAudEmpty: "Audience data appears after 100 followers (it can take up to 48 hours).", ntAudErr: "Couldn't read the audience right now. It tries again on the next refresh.", regions: "Regions", industries: "Industries", functions: "Job functions", seniority: "Seniority", comments: "Comments waiting", automations: "DM automations",
      ideaBank: "Idea bank", ideaHint: "from your best posts", readiness: "Readiness", accounts: "Connected accounts",
      credit: "A free gift from Nasser Al-Ostath. Learn and build AI with us.",
      awaiting: "Ready. Type “go” in the pop-up or in Claude Code to publish.",
      published: "Published", scheduled: "Scheduled for", draft: "Draft: the agent is still preparing this post.",
      noPlan: "No post open. Start one below, or continue a draft from Posts.",
      streak: "day streak", sinceLast: "since your last visit", newFollowers: "followers", newComments: "new comments",
      noData: "No data yet.", zernioOff: "Zernio is not connected yet. Finish setup in the chat.",
      reach7: "Reach · 7 days", views7: "Views · 7 days", eng7: "Engagement · 7 days", follows7: "New follows · 7 days",
      platforms: "Platforms", when: "When", type: "Type", trial: "Trial Reel", cover: "Cover", location: "Location", trTitle: "Trial Reels", trBtnOne: "Trial Reel…", trHint: "Every Instagram Reel that isn't live yet. Tick Trial to show it to non-followers first, then pick what happens after. Other networks in the post don't change.", trData: "What your own results say", trVerdict_trial: "Your Trial Reels got more views than your normal Reels.", trVerdict_normal: "Your normal Reels got more views than your Trial Reels.", trVerdict_same: "Trial and normal Reels did about the same for you.", trDataLine: "Trial: {tv} views on average ({tn} Reels) · normal: {nv} ({nn} Reels) · {l}%", trLowConf: "Few trial Reels so far, so this can still change. Every trial adds evidence.", trFew: "Not enough to compare yet ({tn} trial and {nn} normal Reels; 3 of each needed).", trFacts: "What Instagram says about Trial Reels", trSource: "Instagram Help Center", trNone: "No Instagram Reels waiting to go out.", trNow: "Now", trLocal: "draft on this computer", trDupPub: "Same first line as a Reel already live: Instagram may limit a trial of content shared before.", trDupSched: "{n} waiting posts share this first line: make each one different.", trSoon: "Goes out in {n} min: change it now or it may be too late.", trRec: "★ Your data: trials got more views", trAsk: "Ask PIX", trAsked: "Sent to PIX: advice comes in the chat", trType: "Type “edit” to change these posts in Zernio", trApply: "Apply {n} changes", trOnly: "Only this Reel changes.", pxOpen: "Open it", pxOpenGone: "That post isn't in the list any more. Refresh from Zernio.", mcAsk: "Ask PIX", mcTitle: "Ask PIX about this post", mcPh: "Ask about this post…", mcSend: "Send", mcHint: "Ask anything about this post: better time, hook, networks, Trial Reel… PIX answers here.", mcGot: "PIX got it…", mcDrag: "Drag to move · drag the corner to resize", trShowAll: "Show all waiting Reels ({n})", trJustThis: "Back to just this Reel", trApplied: "{n} Reels updated", trFailed: "{n} failed", platFor: "Caption and checks for", capOf: "{p} caption", trialTick: "Trial Reel: show it to non-followers first", trialHint: "Instagram tries it on people who don't follow you yet. Only when it's first posted.", trialAfter: "After the trial", trialAuto: "Automatic", trialManual: "Manual", trialAutoHint: "Instagram shares it to your followers too if it does well.", trialManualHint: "You decide: share it to followers yourself in the Instagram app.", trialDefault: "New Reels as Trial", trialDefaultAfter: "After the trial (new Reels)", trialSaved: "Saved for new Reels", nsIG: "Instagram Reel",
      firstComment: "First comment", collab: "Collaborators", dmGift: "DM gift", off: "off", on: "on", now: "Now",
      basisData: "from your data", basisNone: "not enough data",
      ready: "ready", issues: "issues", post: "Post", reach: "Reach", saves: "Saves", shares: "Shares", follows: "Follows",
      ideaOpen: "Open details", ideaKicker: "Idea", ideaHook: "Hook", ideaWhy: "Why it should work", ideaOutline: "Outline", ideaCta: "Call to action",
      ideaTags: "Hashtags", ideaWhen: "Suggested time", ideaBased: "Inspired by", ideaDrop: "Not for me", ideaPlan: "Plan it on a day", ideaPickDay: "Pick a day in the calendar",
      kind_carousel: "Carousel", kind_reel: "Reel", kind_video: "Video", kind_short: "Short", kind_story: "Story", kind_document: "Document", kind_archive: "Zipped post",
      kind_article: "Article", kind_text: "Text", kind_post: "Post", kind_poll: "Poll", kind_photo: "Photo", kind_repost: "Repost", kind_trial: "Trial Reel", trialMarkTip: "non-followers see it first", kind_saved_story: "Saved story", kind_spotlight: "Spotlight", fmtTip: "What it is on each network", pollOpensWhen: "Opens when it's posted · open for {d}", pollLeft: "Open · {l} left · closes {c}", pollClosed: "Closed {c}", pollVotes: "See the votes on LinkedIn", pollNoVotes: "LinkedIn doesn't share poll votes with apps, so the votes are on LinkedIn itself.", pollStatImpr: "impressions", pollStatReact: "reactions", pollStatCom: "comments", pollStatShare: "reposts", pollDays: "{n} days", pollHours: "{n} hours", zOutside: "posted outside Zernio", zAccounts: "Accounts", zAllAccounts: "All accounts",
      accKicker: "Accounts", accTitle: "Connect a social account", accHint: "Sign in on the network's own site and approve. Zernio keeps the connection; this skill never sees your password.",
      accNotConnected: "Not connected", accConnect: "Connect", accReconnect: "Reconnect", accAddAnother: "Add another", accSoon: "Coming soon", accConnectShort: "Connect account",
      accWaiting: "Waiting for {n}…", accW1: "Opened the secure sign-in page", accW2: "Approve access on {n} (in the new tab)", accW3: "Saved and ready to post",
      accPrivacy: "Your password goes only to the network. Keep this window open; it updates by itself when you're done.", accOpenAgain: "Open the sign-in page again",
      accLimTitle: "Zernio's limit: {n} accounts", accLimTitleAny: "Zernio's account limit is reached", accLimUsed: "{u} of {n} accounts used · Zernio's limit",
      accLimWhy: "Zernio connects up to {n} accounts until a payment method is added to your Zernio account. The block is in Zernio, not in this dashboard: your posts and connected accounts keep working.",
      accLimHow: "To connect more: open Zernio → Billing → add a payment method. Then come back and press Try again.", accLimOpen: "Open Zernio ↗", accLimRetry: "I added it · Try again", accLimInfo: "Why?",
      accDone: "Connected: {a}. It's ready to post.",
      zGrid: "Grid", zList: "List", zViewLabel: "View", zSortLabel: "Sort by", zSortPost: "Post date", zSortCreated: "Date created", zNewest: "Newest first", zOldest: "Oldest first", zCreatedOn: "Created", zSortTip: "Post date = when it goes out (or went out). Date created = when the post was made.", ideaGet: "Get ideas", ideaMore: "More ideas", ideaTopicPh: "Optional topic, e.g. AI Agents for beginners",
      ideaEmptyTitle: "No ideas yet", ideaEmptyHint: "PIX studies your best posts in Zernio (follows, saves, shares) and suggests 5 posts with a hook, outline and best time. It refills after every publish.",
      ideaComing: "PIX is on it. Ideas will appear here shortly.", ideaQueued: "Sent. Ideas will appear when Claude Code is open.",
      ideaSt_drafted: "Drafted", ibAll: "Select all", ibSel: "{n} selected", ibDel: "Delete", ibSaveMd: "Save as document (.md)", ibSaveJson: "Save backup (.json)", ibSaveHint: "Saves the selected ideas, or all of them if none are selected", ibAdd: "Add an idea", ibLoad: "Load ideas from a file", ibLoadHint: "Load a backup saved with Save backup (.json)", ibClear: "Clear all", ibClearAsk: "Delete all {n} ideas? You can undo right after.", ibDeleted: "{n} idea(s) deleted.", ibUndo: "Undo", ibRestored: "{n} idea(s) back.", ibSaved: "Saved: {f}", ibLoaded: "{a} idea(s) added, {s} already in the bank.", ibEdit: "Edit", ibEditTitle: "Edit idea", ibNewTitle: "New idea", ibSave: "Save idea", ibTitle: "Title", ibFormat: "Format", ibOutlineHint: "one step per line", ibTagsHint: "separated by spaces", ibSelectHint: "Select this idea", ideaSt_posted: "Posted", ideaTopicsBasis: "Not based on results yet",
      pubTitle: "Publish this post?", pubHint: "It's uploaded to Zernio, which posts it at the time below. Then we read it back from Zernio to prove it's there.",
      pubNow: "Right away", pubBlocked: "Fix these first:", pubBtn: "Publish", pubWorking: "Publishing…", pubS1: "Uploading media", pubS2: "Checking with Zernio",
      pubS3: "Creating the post", pubS4: "Verifying in Zernio", pubDontClose: "Keep this window open for a moment.", pubFailed: "Not published",
      pubFailedHint: "Nothing went live. Fix the issue and publish again, or ask PIX to help.", pubDoneSched: "Uploaded to Zernio and scheduled",
      pubDonePub: "Uploaded to Zernio and published", pubVerified: "Verified: we read this post back from your Zernio account.",
      pubNotVerified: "Created in Zernio, but reading it back failed. Check the Posts tab in a moment.", zPostId: "Zernio post", zStatus: "Status in Zernio",
      pubGiftOn: "DM gift is live: comment “{k}”.", pubGiftFail: "The post is up, but the DM gift failed:", openZernio: "Open Zernio", seeInPosts: "See it in Posts",
      newPost: "New post", newPostQ: "Start a new post?", newPostKeep: "This post is set aside, not deleted. You'll find it in Posts → Not uploaded, and can continue it anytime.",
      newPostKeepShort: "start fresh; nothing is deleted", newPostGo: "Start fresh", newPostDone: "Ready for a new post", newPostTitle: "Start a new post",
      newPostHow: "Make a folder with your image or video and a caption.txt, then send the folder name to PIX (or type /200bps-publish and the folder in the chat).",
      newPostSend: "Send to PIX", newPostNeedFolder: "Type the folder name first.", newPostDrafts: "You have {n} draft(s) not uploaded yet.",
      tabPosts: "Posts", zTitle: "Your Zernio account", zRefresh: "Refresh from Zernio", zRefreshing: "Refreshing…", zUpdated: "Updated from Zernio", synced: "synced",
      zAll: "All", zNotUploaded: "Not uploaded yet", zAttention: "Needs attention", zNone: "Nothing here.", reconnect: "Reconnect in Zernio",
      stLocal: "Not uploaded", stAwaiting: "Waiting for go", stDraft: "Draft in Zernio", stScheduled: "Scheduled", stPublishing: "Publishing", stPublished: "Published",
      stPartial: "Partly published", stFailed: "Failed", stCancelled: "Cancelled", stPending: "Pending",
      openPost: "Open", vPrev: "Previous", vNext: "Next", vFull: "Full screen", vOpenDoc: "Open the PDF", vNoMedia: "This media can't be shown here. Open the post to see it.", zContinue: "Continue this post", zOpenPlan: "Open plan", zAskFix: "Ask PIX to fix", zLocalHint: "local draft, only on this computer",
      zFromSkill: "sent by this skill", zFromZernio: "in your Zernio account",
      fixInProgress: "PIX is already working on this fix", fixInProgressHint: "You'll get a before/after to approve as soon as it's ready. No need to ask again.", ok: "OK",
      keysTitle: "API keys", keysLocal: "stored on this computer only", keyName: "Key name", keyValue: "Paste the key", show: "Show", hide: "Hide", showKey: "Show or hide the key",
      saveKey: "Save", saving: "Saving…", keySaved: "Key saved", keyOk: "Connected: {a}", accountsWord: "accounts", required: "Required", connected: "OK", check: "CHECK", missing: "MISSING",
      replace: "Replace", addKey: "Add key", test: "Test", remove: "Remove", removed: "Key removed", removeConfirm: "Remove {k} from this computer?", whereKey: "Get it at", addOther: "Add another API key",
      keysSafe: "Keys are saved in the .env file in this folder, readable only by you. They never go into the chat and are never shown in full again.",
      npStep1: "Media & caption", npStep2: "Check & improve", npStep3: "Time", npStep4: "Review & schedule", npStepOf: "Step {n} of 4", npNextCheck: "Next: check it", npNextClaude: "Next: PIX writes the caption", npNextTime: "Next: pick a time", npNextReview: "Next: review", npBack: "Back", npCloseKeep: "Close (the draft is kept)", npWriting: "PIX is writing your caption…", npWritingHint: "It appears here as soon as it's ready (Claude Code must be open). You can close this window; the post also opens in the Post tab.", npChecking: "Checking your post…", npCaptionAll: "Caption (all platforms)", npCaptionFor: "Caption for {p}", npSaveCheck: "Save and check again", npSavedCheck: "Saved and checked again", npPassed: "{n} checks passed", npToFix: "To fix", npAskFix: "Ask PIX to fix", npFixing: "PIX is on it…", npSugReady: "PIX's suggestion", npApprove: "Use it", npEditSug: "Edit", npReject: "No thanks", npSugSent: "Sent. PIX applies it and the checks update here.", npBlockedNext: "Red items must be fixed before you can schedule.", npAllGood: "All checks pass.", npBest: "Your best times", npBestHint: "From your own posts: lift vs your average, and how many posts back it.", npPickAny: "Or pick any day and time", npNow: "Post right after I confirm", npWhen: "When", npNoTime: "Pick a time first.", npGiftAdd: "Add a gift (optional)", npGiftEdit: "Change the gift", npCoverHint: "Reels: Instagram uses the first frame unless you set a cover in the Post tab.", npSchedule: "Schedule it", npPublishNow: "Publish now", npOpenPost: "Open in the Post tab", npNoBest: "Not enough of your own data yet to suggest a time. Pick one below.", npTitle: "New post", npSub: "Pick what goes in it. One photo = single post, several = carousel, one video = Reel.", npPaletteHint: "files · images · folder",
      npFromPc: "Photos or video", npFromPcHint: "photos, video, PDF or a .zip from your computer", npArchive: "Archive", npArchiveAlone: "An archive already holds the whole post, so add it on its own.", npArchiveMany: "That archive holds {n} posts. They're in Batch schedule now.", npFromMine: "My images", npFromMineHint: "made in Create an image", npFromFolder: "A post folder", npFromFolderHint: "already has the files",
      npFromImage: "New post", npFromImageHint: "Start a new post with this image", npCarouselFromMine: "Make a post or carousel from these",
      npMedia: "In this post", rwAsk: "Fit it for every network", rwAsking: "PIX is writing a version per network…", rwHint: "PIX writes one version per network (length, hashtags, tone). You pick.", rwHintShort: "a caption per network", rwSent: "Sent to PIX: a version per network", rwReady: "{n} versions per network are ready", rwReview: "Review", rwKicker: "Every network", rwTitle: "A version for each network", rwNone: "No versions yet.", rwUse: "Use this", rwUsed: "Used", rwNew: "New issues:", rwNow: "Current caption", rwUndo: "Each change is saved in Changes, so you can undo it.", rwNo: "No thanks", rwUseAll: "Use all {n}", rwApplied: "Caption updated: {p}", abOpen: "Test two hooks", abKicker: "Hook test", abTitle: "Test two hooks", abSub: "Both versions go out as Instagram Trial Reels at the same time: only people who don't follow you see them, so your followers aren't touched. After 2 days, compare them and share the winner to your followers.", abYours: "your post", abOther: "another hook", abFullCap: "Full caption", abCoverB: "Cover for B", abSameCover: "Same as A", abNoCovers: "Same cover as A (make more covers in the Cover step to test a different one).", abCapB: "B's caption (change the first line)", abAsk: "Ask PIX for hook B", abAsking: "PIX is writing… (it appears here)", abHookIn: "Hook B from PIX is in", abSame: "B is the same as A. Change the first line or the cover.", abWhen: "Both go out {t}.", abNow: "right away", abHow: "Instagram shows trials to non-followers first. After 48 hours, Check results compares skip rate, watch time and reach from your own numbers.", abOthers: "The test is Instagram only: {n} in this post won't be posted by it.", abType: "Type “go” to start the test", abStart: "Start the test", abStarting: "Creating both Reels…", abStarted: "Hook test started", abResults: "Hook test results", abChecking: "Reading both Reels from Zernio…", abViews: "Views", abLikes: "Likes", abSkip: "skip rate (lower is better)", abWatch: "avg watch time", abShareWin: "Share version {l} with your followers", abShareHow: "Instagram doesn't let apps do this: open it in the Instagram app → ··· → Share to followers. The other one stays a trial (non-followers only).", abOpenWin: "Open version {l}", abRule: "The rule: at least 100 views each and 48 hours. Skip rate decides first (5 points or more apart), then average watch time (10% or more). Otherwise it's too close to call.", abCheckAgain: "Check again", abCheck: "Check results", abTests: "Hook tests", abWinner: "{l} won", abNoWinner: "no winner yet", abRunning: "running", abNotReel: "Hook tests need an Instagram Reel that isn't scheduled yet.", rcKicker: "Recycle", rcTitle: "Recycle your best posts", rcOpen: "Recycle best posts", rcBtn: "Recycle", rcManage: "Manage", rcAll: "All best posts", rcSub: "Zernio re-posts a published post every few weeks or months, with a fresh hook each time. Ranked from your own results.", rcRanked: "Ranked by follows, then saves + shares, then reach. TikTok posts can't be recycled.", rcActive: "{a} of {b} recycling now (Zernio allows {b})", rcSavesShares: "saves + shares", rcRhythm: "How often", rcEvery: "Every", rcWeeks: "weeks", rcMonths: "months", rcEveryN: "every {n} {u}", rcEveryWeek: "every week", rcEveryMonth: "every month", rcStopAfter: "Stop after", rcTimes: "{n} reposts", rcUntilStop: "Until I stop it", rcFirst: "First repost", rcVersions: "New versions", rcVersionsHint: "Each repost uses the next version, in turn. Leave none to repost the same caption. Use 2 or more.", rcVersion: "Version {n}", rcAsk: "Ask PIX for new hooks", rcAsking: "PIX is writing… (they appear here)", rcHooksIn: "New versions from PIX are in", rcAdd: "Add a version", rcNeedTwo: "Add one more version, or remove it: Zernio needs 2 or more (or none).", rcSentence: "Zernio will re-post this {every}, {times}, {what}, starting {d}.", rcWithN: "rotating {n} new versions", rcSame: "with the same caption", rcIgNote: "Instagram shows each repost as a new post.", rcLimits: "Up to 10 posts can recycle at once. Stop it any time; reposts already made stay.", rcType: "Type “go” to start", rcStart: "Start recycling", rcUpdate: "Save changes", rcStarting: "Telling Zernio…", rcStarted: "Recycling is on in Zernio", rcCheck: "Saved, but Zernio shows something different. Check the post.", rcStop: "Stop recycling", rcStopped: "Recycling stopped", rcNext: "next", rcMade: "{a} made", rcMadeOf: "{a} of {b} made", npTextPost: "Text post", npTextHint: "No media? Just write the caption: it becomes a text post for LinkedIn and Facebook. Make it a LinkedIn poll or repost in step 2.", liKind: "Post type", liPost: "Normal post", liPoll: "Poll", liRepost: "Repost", liPostHint: "Your caption with the photos, video or PDF, as usual.", liPostTextHint: "Your caption as a text post. Or make it a poll or a repost.", liNoMedia: "LinkedIn polls and reposts can't have photos, video or a PDF. Remove the media, or pick Normal post.", liUrl: "Link of the LinkedIn post to repost", liRepostHint: "Your caption shows as your comment above the original post. Get the link from the post's ··· menu → Copy link to post.", liQ: "Question", liQPh: "Ask something your followers can answer in one tap", liOpts: "Choices (2 to 4)", liOptPh: "Choice {n}", liAddOpt: "Add a choice", liDur: "Open for", liD1: "1 day", liD3: "3 days", liD7: "1 week", liD14: "2 weeks", liPreview: "Preview", liPvFoot: "Poll · open for {d}", liPollHint: "Your caption shows above the poll. Only LinkedIn gets the poll; Facebook (if on) gets the caption as a text post.", npDrop: "Nothing yet. Drop files here or use the buttons above.", npSingle: "Single image", npCarousel: "Carousel · {n} slides", npReel: "Reel",
      npEarlier: "Move earlier", npLater: "Move later", npName: "Post name", npWhere: "Saved in {f}", npCap: "Caption",
      npCapPh: "Optional. Leave empty and PIX writes it in your voice.", npCapHint: "With a caption the post opens right away; without one, PIX writes it first.",
      npCreateOpen: "Create post", npCreateClaude: "Create post · PIX writes the caption", npCreating: "Creating…", npUploading: "Uploading {i} of {n}…",
      npBadFile: "Use photos (JPG, PNG, WEBP), a video (MP4, MOV), a PDF, or an archive (.zip, .7z, .rar, .tar.gz).", npMineHint: "Click images in the order you want them",
      npOpened: "Post opened: {f}", npClaudeWrites: "Folder {f} is ready. PIX is writing the caption…", npUseFolder: "Use this folder",
      npChat: "You can also just tell PIX in the chat, e.g. \"make a post from my-posts/robot\".", npOrType: "Or type a folder path:",
      imgTitle: "Create an image", imgSub: "Describe it, add pictures to guide it if you like, press Create. Images stay on this computer until you add them to a post.",
      jobsTitle: "Background jobs", jobsSub: "What's working behind the scenes, and how far along it is.", jobsRunning: "{n} running",
      jobsDoneShort: "Done", jobsNone: "Nothing running right now. Making images, publishing, uploads, key tests and Zernio refreshes show here while they work.",
      jobsFailed: "Didn't finish", jobsLost: "Stopped", jobsWorking: "working…", jobsFinished: "finished",
      jobsWaiting: "Waiting", jobsWaitingN: "{n} waiting for Claude Code", jobsWaitStep: "Claude Code isn't listening. Open it and type /200bps-publish. Your note is saved and PIX picks it up then.",
      jobsBusyStep: "PIX is busy with a long task. Your note is saved and comes next; nothing is lost.", jobsWaitingBusy: "{n} waiting for PIX", jobsTimeout: "Took too long, so it was stopped by itself. Try again.", jobsLeft: "stops by itself in {t}", jobsLow: "low priority", jobsLowTip: "Runs behind whatever you click: it waits while your own action talks to Zernio.",
      jk_image: "Making images", jk_publish: "Publishing your post", jk_batch: "Scheduling posts", jk_upload: "Adding a file", jk_keytest: "Testing a key",
      jk_sync: "Refreshing from Zernio", jk_newpost: "Making a post folder", jk_claude: "PIX is working",
      imgShort: "Image", imgOpen: "Create image", imgNoKey: "Add your OpenAI key to create images", imgNoKeyHint: "Paste it below and press Save. It's tested right away.",
      imgStep1: "Describe the image", imgPh: "e.g. A lime-green paper airplane on a dark desk, soft light, minimal, room for a headline at the top",
      dockKey: "N", dockHint: "Note to PIX (N) · drag from PIX to point at anything · drop files anywhere to send them", dropTitle: "Drop to send to PIX", dropHint: "Photos, a video, a PDF or a zip. Added to your note.",
      attach: "Attach", attachHint: "Photos, video, PDF or zip. Or paste or drop them here.", attUploading: "Adding {n}…", attWord: "Attached",
      chatStop: "Stop", chatStopped: "Stopped", jobsStop: "Stop", jobsStopped: "Stopped", jobsStopDone: "Stopped", jobsStopNo: "Can't stop this one",
      ibxIgnore: "Ignore", ibxIgnored: "Ignored", ibxUndo: "Undo", ibxIgnoreAll: "Ignore all ({n})", ibxIgnoreAllQ: "Ignore {n} waiting comments? They move to Handled. Nothing is posted or deleted.", "ibxSt_ignored": "Ignored",
      hvTyp: "{l} vs a typical hour · {n} posts", hvGood: "Good time", hvOk: "OK time", hvBad: "Weak time", hvNone: "No data yet", hvKinds: "By format", hvNets: "By network", kCarousel: "Carousel", kReel: "Video", kPost: "Photo",
      ptTitle: "Post to", ptHint: "Tap a network to switch it on or off for this post.", ptLocked: "Already in Zernio: tap to change its networks.", ptSaved: "Networks updated", ptKeep: "Keep at least one network on.", ptCant: "can't show this post",
      pdK_reach: "Reach", pdK_views: "Views", pdK_likes: "Likes", pdK_comments: "Comments", pdK_shares: "Shares", pdK_saves: "Saves", pdK_follows: "Follows", pdStats: "Results", pdComments: "{n} comments", pdOpenInbox: "See them in Inbox", pdPlay: "Play with sound",
      hiBest: "Best hour: {slot} · {lift} vs your average · {n} posts · {conf} confidence", hiHour: "Most reliable hour across the week: {h} · {n} posts · {lift}",
      hiRead: "Point at any hour to read its numbers. Click to plan a post there.", hrEmpty: "{slot}: you haven't posted at this hour yet, so there's no data. Click to plan one.",
      hrLine: "{slot} · {avg} engagement per post on average · {n} posts · {lift} vs your average · {conf} confidence", hrSched: "{k} scheduled here",
      keyEmpty: "no posts yet", heatScale: "engagement per post", heatMore: "More detail: peaks by day and your audience's clocks",
      passSum: "{n} checks passed", passShow: "show", passHide: "hide", kbTabs: "Keys 1-6 switch tabs",
      engOpenAI: "OpenAI image", engOpenAISub: "Photos and illustrations, drawn by gpt-image. Uses your OpenAI credit.",
      engClaude: "PIX designs it", engClaudeSub: "Typography, carousel slides, quote cards, charts. Built in code at the exact post size. Free.",
      shapeStory: "Story", qDesign: "design", clGo: "Ask PIX to design it", clGoEdit: "Ask PIX to change it",
      clWaiting: "PIX is designing…", clWaitHint: "It appears here when ready. Claude Code must be open (/200bps-publish).",
      clReady: "PIX's designs are ready", clChange: "Ask PIX to change", clEditing: "Changing this PIX design. Say what to change:",
      clCancelEdit: "Cancel", clShapeHint: "Rendered at {w}×{h} px, the size the network shows.", clNoKeyOk: "No OpenAI key needed for PIX designs.",
      nmTitle: "New from OpenAI", nmTry: "Try it", nmDefault: "Make it my default", nmGotIt: "Got it",
      mdChecked: "Model list checked {t}", mdCheckNow: "Check now", mdChecking: "Checking…", mdNever: "not yet", mdFound: "{n} new model(s) found", mdNone: "No new models",
      tkFollowers: "followers", tkStreak: "day streak", tkReach: "reach · 7 days", tkEng: "engagement · 7 days", tkFollows: "new follows · 7 days", tkScore: "post score", tkBest: "best slot vs your average",
      imgAsk: "Ask PIX to improve it", imgAsking: "PIX is writing a better prompt… it will appear here.", imgSuggested: "PIX suggests", imgUseIt: "Use this prompt",
      imgAskNeed: "Write a few words first, then PIX can turn them into a full prompt.", imgSugArrived: "PIX's prompt is ready",
      imgStep2: "Guide pictures", imgDrop: "Drop or paste pictures here, or click to pick. The new image will follow their style, people or products.",
      imgFromPc: "From computer", imgFromPost: "From this post", imgFromMine: "From my images", imgPickHint: "Click pictures to add or remove them", imgPickDone: "Done",
      imgStep3: "Options", imgShape: "Shape", shapeSquare: "Square", shapeTall: "Tall", shapeWide: "Wide",
      shapeHint_square: "Square: Instagram feed and carousels", shapeHint_tall: "Tall: stories and Reel covers", shapeHint_wide: "Wide: LinkedIn and banners", shapeHint_auto: "Auto shape",
      imgQuality: "Quality", qDraft: "Draft", qStandard: "Standard", qBest: "Best", qHint_draft: "Draft is fastest and cheapest, good for trying ideas", qHint_standard: "Standard suits most posts", qHint_best: "Best takes longer and costs more",
      imgCount: "How many", ivOpen: "View here", ivTitle: "Image viewer", ivAll: "All images", ivSlide: "Slide", ivDownload: "Download", ivKeys: "← → or the mouse wheel to scroll · swipe on a phone · click a thumbnail · Esc to close", ivKeys1: "Esc to close", projSaveAll: "Save all as a project…", projSave: "Save as a project…", projLoose: "Save each to a folder…", projSelect: "Select", projPicked: "{n} picked (in this order)", projPickHint: "Click images to pick them; the order you click is the order they're saved.", projClear: "Clear", projTitle: "Save {n} image(s) together", projSub: "They're copied in order (01, 02 …) into one folder, with a project.json of the prompts. Your images stay here too.", projName: "Project name", projNamePh: "e.g. AI news carousel, week 45", projNew: "New project (in my-projects)", projExisting: "Add to a project", projPick: "New project somewhere on my computer…", projSaveGo: "Save", projSaving: "Saving…", projSaved: "Saved {n} image(s)", projAsPost: "Make a post from these right now, or later: New post → A post folder → pick this exact folder.", projOnePost: "Make a post from it", projPickHint2: "Pick an empty folder (or make one in the window) to save straight into it. A folder that already has files gets a new project folder inside it.", projNeedName: "Give the project a name.", imgCountTries: "How many tries", imgCountSlides: "How many slides", imgCountVersions: "How many versions", imgKind: "Make", kindSingle: "One image", kindCarousel: "Carousel", nImages: "{n} image(s)", nSlides: "{n} slides", nCustomBtn: "Any number", nCustom: "How many", nMax: "up to {max}", nPromptBtn: "As my prompt says", nAutoBtn: "Recommended", nFound: "Your prompt asks for {x}.", nNotFound: "No number in your prompt yet (e.g. \"6 slides\" or \"Slide 1: … Slide 2: …\"), so 1 for now.", nPixImages: "PIX decides how many from your idea (up to {max}) and says why.", nPixSlides: "PIX decides how many slides the story needs (up to {max}) and says why.", nRecFound: "Recommended: {x}, as your prompt asks.", nRecCar: "Recommended: {x} (a cover, 3 points and a closing slide). Write \"Slide 1: … Slide 2: …\" for your own.", nRecQ_draft: "Recommended: {x}. Drafts are cheap, so more tries to choose from.", nRecQ_standard: "Recommended: {x}, enough to choose from without much credit.", nRecQ_best: "Recommended: {x}. Best quality costs the most per image.", nCost: "{n} images, each one uses OpenAI credit. They're made 4 at a time.", imgMakingCar: "Making a {n}-slide carousel…", imgNewCar: "New carousel · {n} slides", imgCarPost: "Make a carousel post ({n} slides)", imgModel: "Model", imgModelsMain: "Models", imgModelsPinned: "Pinned versions (results don't change)", imgMakeDefault: "Keep these as my defaults", imgDefSaved: "Saved as your default",
      imgDefModel: "Image model", imgGo: "Create image", imgGoRefs: "Create image from {n} guide picture(s)", imgMaking: "Creating…", imgMakingN: "Creating {n}…",
      imgNeedPrompt: "Describe the image first.", imgWhere: "Ctrl+Enter also creates. Images are saved in .bps/images in this folder.",
      imgNew: "Just made", imgMine: "Your images", imgNone: "No images yet. Your first one will show up here.", imgGuides: "guides",
      imgAddPost: "Add to post", imgEdit: "Edit", imgEditHint: "Change this picture: describe what to change, the rest stays", imgSaveAs: "Save as…", imgSaveAsHint: "Choose where to save it with your file manager", imgSavedAs: "Saved: {f}", imgEditing: "Editing this picture", imgEditCancel: "Stop editing", imgEditStep: "What should change?", imgEditPh: "e.g. make the background plain white, remove the text, add a lime-green mug on the desk", imgEditGo: "Make the edited version", imgEditPc: "Edit a picture from my computer", annHint: "Pick a tool, mark the picture, and write a note for each mark. Add as many as you like.", annToolMark: "Pin / Area", annToolMarkHint: "Click to pin a note, drag to draw a box", annToolPaint: "Paint", annToolPaintHint: "Brush over the exact place to change", annToolLasso: "Surround", annToolLassoHint: "Draw a loop around what should change", annSize: "Brush", annNote: "What should change here?", annGeneral: "Anything else? (optional)", annMaskOn: "Only change the marked spots", annMaskHint: "Everything outside your marks stays pixel-for-pixel as it is", annKeeping: "Keeping everything outside your marks…", annKeptHint: "Only your marked areas changed; the rest is the original, untouched.", annNeedNote: "Write a note for mark {n}.", annNeed: "Mark a spot on the picture or write what should change.", annNone: "No marks yet. Click the picture.", annClear: "Clear marks", annResult: "Edited version", annResultHint: "Saved in Your images. Press Edit on it to keep changing it.", annWorking: "OpenAI is editing your picture…", annExit: "Exit full screen", imgEditKeep: "The original stays untouched; the edit is a new image.", imgEditNeed: "Write what should change.", npCreateImg: "Create an image", npCreateImgHint: "describe it, AI draws it", imgToNP: "Add to new post", imgNoPicker: "No file manager window on this computer; type a folder instead.", imgSaveFolder: "Save to folder", imgUseGuide: "Use as guide", imgUseGuideHint: "Add this image as a guide picture for the next one",
      imgAgain: "Again", imgAgainHint: "Fill in the same prompt and settings", imgAddedGuide: "Added as a guide picture",
      imgBadFile: "Use PNG, JPG or WEBP pictures.", imgMaxRefs: "Up to {n} guide pictures.", imgTooBig: "That picture is over 20 MB.",
      imgDone: "{n} image(s) ready in {s} s", imgFolderAsk: "Save into which folder? (inside this workspace; it's created if needed)",
      imgAddedPost: "Added to the post as {f}", imgSavedTo: "Saved to {f}", imgDelConfirm: "Delete this image? (it goes to .bps/trash)",
      keyNamePh: "e.g. MY_SERVICE_API_KEY", keyValuePh: "Paste the key here", keyFor: "Key for:", keyOther: "Other…",
      keyWillBe: "Will be saved as {n}.", keyGuessed: "(recognised from the key)", keyNeedName: "Pick OpenAI / Anthropic above, or type a name.",
      keySavedAs: "✓ Saved as {n}", keySavedBad: "Saved as {n}, but the test failed:", keyNoServer: "Can't reach the dashboard server. Is it still running?",
      keyConnected: "Connected", modelsWord: "models", notSet: "NOT SET", untested: "NOT TESTED", keyFailed: "FAILED", testing: "Testing…", tested: "tested",
      showModels: "Models", showAccounts: "Accounts", modelsNone: "No list yet. Press Test.", modelsFilter: "Filter models…", modelsNoMatch: "Nothing matches.",
      modelsImageOk: "This key can generate images ({n} image models).", modelsNoImage: "No image models on this key. Image generation may need a verified OpenAI organisation.",
      kind_all: "All", kind_image: "Image", kind_text: "Text", kind_video: "Video", kind_audio: "Audio", kind_embedding: "Embedding", kind_moderation: "Moderation", kind_account: "Account",
      step1: "Step 1 of setup", connectTitle: "Connect Zernio", connectHint: "Paste your Zernio API key here to connect Instagram and LinkedIn. Don't paste it in the chat.",
      connect1: "Sign in at", connect2: "Open Settings → API keys and create a key.", connect3: "Paste it below and press Save. We test it right away.", zernioKey: "Zernio API key",
      back: "Back", changes: "Changes", undo: "Undo", undone: "Undone", saved: "Saved", revert: "Revert", reverted: "Reverted",
      viaYou: "you, here", viaChat: "you, in chat", liveNoRevert: "This post is scheduled or live. Ask PIX to change it.",
      ch_captions: "Caption", ch_schedule: "Time", ch_cover: "Cover", ch_dm: "Gift", ch_settings: "Settings", ch_platforms: "Platforms",
      gsHow: "How it works", gsWhen: "When it starts", gsWhenText: "Saving does nothing yet. The gift switches on together with the post, when you publish or schedule it (typing go). It runs on Instagram only; LinkedIn has no DMs.", gsNoIg: "This post isn't going to Instagram, so the gift won't run.", gsMatch: "Any comment that contains the word counts, in upper or lower case, small typos too.", gsSentence: "When someone comments “{k}” on this post, they get your DM{l}{g}.", gsWithLink: " with a button to your link", gsGated: ", but only after they follow you", gs1: "1 · They comment", gs2: "2 · You reply under it", gs3: "3 · Follow first", gs4: "4 · Your gift arrives", gs3Not: "If they tap before following:", gsSomeone: "someone", gsYou: "you", gsInDm: "in their DMs", gsOnPost: "on your post", gsGateMsg: "Message to people who don't follow yet", gsGateBtn: "Their button", gsNotMsg: "If they tap before following", gsEditGate: "Change these messages", gsDefGate: "Follow the account first, then tap the button.", gsDefBtn: "I'm following", gsDefNot: "Looks like you're not following yet. Follow, then tap again.", gsStep1: "The word to comment", gsStep2: "Your DM", gsStep3: "Options", gsOffHint: "Off: nothing happens when people comment.", giftTitle: "DM gift for this post", giftHint: "People who comment the keyword get your gift in their DMs. It goes live only after you publish and say yes.",
      giftOn: "On", giftOff: "Off", giftKeyword: "Keyword they comment", giftMessage: "DM message", giftMsgPh: "Here's your gift…",
      giftLink: "Link (optional)", giftBtn: "Button text", giftBtnPh: "Get it", giftGate: "They must follow you first", giftReply: "Public reply (optional)",
      giftReplyPh: "Sent! Check your DMs", save: "Save", giftSavedOn: "Gift is on", giftSavedOff: "Gift is off",
      peakByDay: "Peak times by day", peakHint: "From your own posts. Lift = engagement vs your average. n = posts behind it.",
      day: "Day", peak1: "Best", peak2: "2nd", postsThatDay: "Posts", conf_high: "High", conf_medium: "Medium", conf_low: "Low",
      confHint: "Confidence: High = 5+ posts, Medium = 3-4, Low = fewer than 3", audClocks: "Your audience's clocks", bestLocal: "Best slot in their time:",
      audOk: "{p}% of your audience shares your clock.", evPosts: "Based on {n} of your posts", vsAvg: "vs your average", localFor: "Their local time:",
      tabPlan: "Plan", planHint: "Click a day or an hour to schedule, move or plan a post.", settings: "Settings", close: "Close", prefs: "Preferences",
      language: "Language", timeFormat: "Time format", theme: "Theme", version: "Version", cmdShort: "Search", navigate: "navigate", run: "run",
      jTitle: "Your post's path", jCheck: "Check", jCover: "Cover", jTime: "Time", jGift: "Gift", jGo: "Go", jToFix: "to fix", jAllGood: "all good",
      jSet: "set", jNeeded: "needed", jPick: "pick a time", jOptional: "optional", jScheduled: "scheduled", jTypeGo: "type go", jLast: "last step",
      jNext: "Next", jAllDone: "All done", jCoverNote: "Make cover options for this Reel (frames and a design).",
      jGiftNote: "Ask me whether to add a DM gift to this post.", jGoNote: "I'm ready. Ask me to publish (I'll type go).",
      cNext: "Do the next step", cFix: "Fix the checks", cCover: "Choose a cover", cTime: "Pick a time", cGift: "Add a DM gift", cGo: "Publish (type go)",
      cTheme: "Switch light / dark", cClock: "Switch 12h / 24h", cLang: "Switch language", cPh: "Type a command… (cover, fix, time, dark)", noMatch: "No match",
      clickToFix: "Click to ask PIX for a fix", fixIt: "Fix", fixAsked: "Asked", fixKicker: "Fix this check", fixNotePh: "e.g. keep my tone, only change the first line",
      fixHow: "PIX will write a fix and show you a before/after. You can approve it, edit it, or reject it.", askFix: "Ask PIX for a fix",
      fixSent: "PIX is writing a fix", listening: "PIX is listening", away: "Claude Code is closed", working: "PIX is working",
      workingHint: "Claude Code is open and busy with a request. New requests are picked up as soon as it finishes.",
      claudeSays: "PIX says", chatReplyPh: "Type your answer…", chatAnswer: "Your answer", chatReplyOpt: "Reply (optional)", gotIt: "Got it", chatOpen: "Open chat",
      chatTitle: "Chat with PIX", chatHint: "Ask, give instructions, or answer PIX. Replies show up here and as a pop-up.", chatEmpty: "No messages yet. Write the first one below.",
      chatYou: "You", chatSeen: "✓ PIX got it", chatWaiting: "Waiting for PIX…", chatWorking: "Working: {s}", chatWorkingNo: "Working on it…", chatDone: "✓ Done", chatFailed: "✗ Couldn't do it", chatHandled: "✓ Handled", chatResult: "Result", ntDone: "PIX finished", ntFailed: "PIX couldn't do it", ntView: "View", ntYour: "Your note", ntUpdated: "The dashboard is up to date.", actTitle: "Activity", actHint: "Your notes and requests to PIX, and what came of them.", actAll: "All", actOpen: "In progress", actDone: "Done", actFailed: "Couldn't", actEmpty: "Nothing here yet. Send PIX a note.", actNew: "new", actOpenChat: "Open in the chat",
      listeningHint: "Requests from this page reach PIX right away.", awayHint: "Claude Code isn't running. Your requests are saved and wait until you open Claude Code here and run /200bps-publish.",
      dayHint: "Click, double-click or right-click", dayPast: "Past day", dayPlan: "Plan this day", dayPublished: "Published", dayScheduled: "Scheduled",
      dayNothing: "Nothing was published this day.", getReport: "Get full report", pickTime: "Pick a time", anyHour: "Any hour…", pickHour: "Pick a time first.",
      choosePost: "Choose a scheduled post", chooseIdea: "Choose an idea", dayIdea: "Plan a post from an idea", dayIdeaBtn: "Ask PIX to draft it",
      keySched: "scheduled post", keyPlan: "this post", keyClick: "Click any slot to schedule", slotKicker: "Time slot", ofBest: "of your best slot",
      noHistory: "no history yet", nextOn: "Next:", slotPlan: "Schedule this post here", slotPlanBtn: "Use this slot", slotPlanned: "Scheduled. Type go to publish.",
      slotNoPlan: "No unpublished post is loaded.", slotMove: "Move a scheduled post here", slotMoveBtn: "Ask PIX to move it", slotNoSched: "No scheduled posts.",
      slotAssign: "Assign a post folder to this slot", slotAssignBtn: "Send to PIX", slotQueued: "Sent to PIX", slotNeedFolder: "Type a post folder first.", slotUseHint: "To schedule the post that's open now, press “{b}”.", toDark: "Dark mode", toLight: "Light mode",
      low: "Low", high: "High", bestSlot: "best time", best: "Best", second: "2nd best", third: "3rd best",
      cover: "Cover", gridView: "Grid view", noCover: "No cover yet", candidates: "Options", noCands: "Ask PIX for frames or a design.",
      needsYou: "PIX needs your decision", later: "Later", send: "Send", anythingElse: "Anything else?", notePh: "Optional: extra instructions for PIX",
      typeAnswer: "Type your answer", orType: "Or type your own", yourAnswer: "Your answer", pickOne: "Pick an option or type an answer.",
      sent: "Sent to PIX", decisionWaiting: "1 decision waiting", publishNow: "Publish", typeGo: "Type “{w}” to confirm",
      before: "Before", after: "After", approve: "Approve", reject: "Reject", edit: "Edit", saveEdit: "Use my edit",
      noteFab: "Note to PIX", noteShort: "Note", noteKicker: "Message", noteTitle: "Note to PIX", noteHint: "Anything you want PIX to change or know. It reads this before the next step.",
      notePh2: "e.g. use frame 4, make the headline shorter, post on LinkedIn too", enterHint: "Enter sends · Shift+Enter or Ctrl+Enter for a new line", noteSent: "Note sent", cancel: "Cancel",
      tabAbout: "About", aboutKicker: "About this tool", aboutTitle: "200BPS.ai | Publish",
      aboutMade: "Vibe-coded by Nasser Al-Ostath with Claude Code.",
      aboutWhat: "It checks your post, finds your best time from your own data, and publishes to Instagram and LinkedIn. Nothing goes live until you say so.",
      aboutFree: "Free to use. Share it with anyone.", aboutHow: "How to use it",
      aboutStep1: "Put your caption and media in one folder.",
      aboutStep2: "In Claude Code, type /200bps-publish and the folder name.",
      aboutStep3: "Review everything here, then type “go” in Claude Code.",
      aboutContactTitle: "Have an AI idea or project?", aboutContact: "Let's talk. I help people and teams learn and build with AI.",
      aboutRole: "Founder, 200BPS.ai · Kuwait", aboutName: "Nasser Al-Ostath",
      ages: "Age", gender: "Gender", cities: "Top cities", countries: "Top countries", male: "Male", female: "Female", unknown: "Unknown",
      milestone: "Milestone reached", days: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],
      daysN: "{n} days", followGated: "follow-gated", iceBreakers: "Ice breakers", postWord: "post", trialShort: "Trial",
      cvMonth: "Month", cvWeek: "Week", cvDay: "Day", cvPrevWeek: "Previous", cvNextWeek: "Next", mvTitle: "Move this post?", mvFrom: "From", mvTo: "To", mvType: "Type “move” to change it in Zernio", mvBtn: "Move it", mvDone: "Moved to {t}", mvLocal: "Draft moved to {t}", mvNotAll: "Zernio kept the old time on: {p}. Check it in Zernio.", mvPast: "Pick a time at least 15 minutes from now.", mvPick: "New day and time", edTitle: "Edit the caption", edType: "Type “edit” to save it in Zernio", edBtn: "Save caption", edDone: "Caption saved in Zernio", slTitle: "Schedule at {t}", slCurrent: "Put my open draft here", slDrafts: "Or one of my drafts", slNoDrafts: "No drafts waiting.", slNew: "Start a new post for this time", slIdea: "Draft one from an idea", slIdeaSent: "Sent to PIX: a draft for {t}", slSet: "Scheduled for {t}. Publish it with go when it's ready.", pdMove: "Reschedule…", rsTitle: "Reschedule", rsBtn: "Reschedule it", rsDate: "Day", rsTime: "Time", rsQuick: "Quick picks", rsDay: "+1 day", rsWeek: "+1 week", rsBestTip: "One of your best hours for that weekday, from your own results", rsLocal: "A draft on this computer: only its planned time changes.", pdEdit: "Edit caption…", tgDrag: "Drag a post to move it · click or drag on an empty time to plan one", tgNoChange: "Published posts can't be moved or edited.", ibxAll: "All", ibxWaiting: "Waiting", ibxDone: "Handled", ibxReply: "Reply", ibxGift: "Send gift", ibxPrivate: "Private message", ibxHide: "Hide", ibxShow: "Show", ibxDelete: "Delete…", ibxOpenPost: "Open post", ibxOnPost: "On", ibxReplyTo: "Reply to {a}", ibxReplyToAny: "Reply to a comment", ibxSomeone: "Someone", ibxMore: "Showing the newest 2,000 comments of this post.", ibxShowing: "Showing {n} of {t}", ibxShowMore: "Show {n} more", ibxGiftOf: "This post's gift", ibxNoGift: "No gift on this post", ibxReplyPh: "Write your public reply…", ibxSend: "Send reply", ibxGiftHint: "Sent to their DMs. One private message per comment, within 7 days of the comment.", ibxAsButton: "Send the link as a button", ibxBtnWarn: "Instagram may refuse buttons to people who don't follow you, and a refused try still uses up this comment's one message. The link in the text always works.", ibxConfirm: "Confirm: send to @{a}", ibxSent: "Reply sent", ibxGiftSent: "Gift sent to @{a}", ibxHidden: "Comment hidden", ibxShown: "Comment shown", ibxDelTitle: "Delete this comment?", ibxDelType: "Type “delete” to remove it from the post (can't be undone)", ibxDelBtn: "Delete comment", ibxDeleted: "Comment deleted", ibxSt_replied: "✓ Replied", ibxSt_gift: "✓ Gift sent", "ibxSt_gift-used": "Gift already used", "ibxSt_gift-unknown": "Gift probably sent", ibxSt_deleted: "✓ Deleted", ibxSt_marked: "✓ Marked handled", ibxSt_gated: "Gift sends when they follow", ibxSt_notfollower: "Not a follower · no gift", "ibxSt_auto-sent": "✓ Auto: gift sent", "ibxSt_auto-gated": "Auto: gift sends when they follow", "ibxSt_auto-skipped": "Auto: skipped by the automation", "ibxSt_auto-failed": "Auto gift failed", ibxAutoTip: "Zernio's DM automation already handled this comment. Nothing to do here; it moved to Handled by itself.", ibxAutoGatedTip: "Zernio sent them the follow-first message. When they follow and tap the button, the gift goes out by itself.", ibxAutoFailTip: "Zernio's automation tried and failed, so it stays in Waiting. You can send the gift yourself if the comment's one private message isn't used up.", ibxAutoUsed: "This comment's one private message is already used, so no gift can be sent by hand.", tdTitle: "{n} Trial Reels are 3 days old", tdTitle1: "A Trial Reel is 3 days old", tdHow: "If Instagram hasn't shared it with your followers yet, open it in Instagram → ··· → Share to followers. It keeps its views, likes and comments. No app can do this step for you.", tdDays: "trial for {n} days", tdDay1: "trial for 1 day", tdHours: "trial for {n} hours", tdViews: "{n} views", tdNoViews: "views not in yet",
      tgBtn: "Make it a regular Reel", tgTitle: "Make it a regular Reel", tgWhy: "Instagram lets only its own app turn a live Trial Reel into a regular one, so no app can press that button for you. You have two ways:",
      tgRec: "Recommended", tgWay1: "Share it in Instagram", tgWay1Hint: "Open the Reel → ··· → Share to followers. It keeps its views, likes and comments.", tgWay1Done: "I shared it",
      tgWay2: "Post it again as a normal Reel", tgWay2Hint: "A new Instagram post with the same video and Trial off. It starts from zero views, and Instagram may show a repeated video to fewer people. You pick the day and time, then type go.", tgWay2Btn: "Pick day and time…",
      tgGone: "This Reel isn't in your posts list any more. Refresh from Zernio and try again.", tlTitle: "Live now", tlHint: "Your Trial Reels from the last 30 days: how long each has been a trial, and its views.", tlNone: "No live Trial Reels in the last 30 days.",
      tlShared: "Shared with followers", tlKept: "Kept as a trial", tlAgain: "Posted again as a normal Reel", tlUndo: "Change", tdAgainOk: "Noted: posted again as a normal Reel", tdUndoOk: "Cleared: PIX will ask again",
      cpNormal: "This copy goes out as a normal Reel: Trial is off.",
      pfTab: "Profile", pfAccount: "Account", pfUpdated: "Read {t}", pfRefresh: "Read again", pfLoading: "Reading your profile…", pfPosts: "posts shown", pfOpenOn: "Open on {net}",
      pfStories: "Stories live now · {n}", pfNone: "No posts on this account yet.", pfMore: "Load more posts",
      pfNote: "This is what's live on the network, newest first, posts made outside this app included. Read when you open it and kept 5 minutes; ↻ reads it again.",
      pfComments: "Comments", pfLikes: "likes", pfViews: "views", pfReach: "reached", pfSaves: "saves", pfShares: "shares", pfLike: "Like", pfLiked: "Liked", pfReply: "Reply",
      pfHide: "Hide", pfShow: "Show", pfHidden: "Comment hidden", pfShown: "Comment shown again", pfHiddenTag: "hidden", pfDelete: "Delete",
      pfNoComments: "No comments yet. Yours can be the first.", pfMoreOlder: "Older comments aren't shown here. Open the post on the network to see them all.",
      pfCommentPh: "Write a comment on your post…", pfReplyPh: "Reply to {name}…", pfReplyingTo: "Replying to {name}", pfSendComment: "Comment", pfSendReply: "Send reply",
      pfPublic: "Public: everyone can see it. Sent only when you press the button.", pfCommentSent: "Comment posted", pfReplySent: "Reply sent", pfDetails: "Post details", pfWatch: "Watch on {net}",
      ixTab: "Interactions", ixAll: "All", ixMentions: "Mentions", ixCheck: "Check now", ixChecking: "Checking…", ixChecked: "Checked {t}",
      ixNote: "Everything people did, newest first: comments, replies, messages waiting for you, and mentions. Read when you open this list or press Check now, never in the background.",
      ixNone: "Nothing here yet.", ixNoMentions: "No mentions in the last 7 days. Instagram mentions arrive only for accounts connected through Facebook Login; LinkedIn ones for company pages.",
      ixNew: "New", ixMsg: "Message", ixMentioned: "Mentioned you", ixCommented: "Commented", ixReplied: "Replied in a thread", ixMore: "Show {n} more",
      ixMentionNoText: "(the network didn't give the text)", ixMentionTitle: "{name} mentioned you", ixMentionPh: "Write a reply…", ixMentionOpenOnly: "This mention can be answered on the network itself.", ixOpenLink: "Open it",
      dmUnsure: "Checking who wrote last…",
      dmTabC: "Comments", dmTabM: "Messages", dmUnreadN: "{n} unread", dmAll: "All", dmOnlyUnread: "Unread", dmRefresh: "Refresh", dmNone: "No messages here.", dmPick: "Pick a conversation to read it.",
      dmQuiet: "Reading here is private: nothing is marked as read, and they don't see “Seen” until you press Mark as read.", dmSeen: "Mark as read", dmSeenTip: "They will see “Seen” in Instagram.", dmSeenOk: "Marked as read",
      dmOpenIG: "Open in Instagram ↗", dmYou: "You", dmAuto: "automation", dmAttach: "Attachment", dmStory: "Story mention or reply", dmEmptyMsg: "A message Instagram doesn't show to apps (open it in Instagram).", dmDeleted: "Deleted message",
      dmPh: "Write a reply…", dmSend: "Send", dmSent: "Sent", dmAsk: "Ask PIX to draft a reply", dmAsked: "Sent to PIX: the draft will appear in this box", dmDraft: "PIX's draft: edit it, then Send", dmDraftDrop: "Discard draft",
      dmWinOpen: "You can reply for {t} more.", dmWinHuman: "Their last message is over 24 hours old. A reply you type here can still go out for {t} more.", dmWinClosed: "Instagram allows a reply only within 7 days of their last message. They need to write to you first.",
      dmWinNone: "They haven't written to you in this thread, so no app can message them first.", dmMore: "Older messages are in Instagram.", dmLoadMore: "Show more conversations", dmLoading: "Loading…", dmFollows: "follows you", dmHours: "{n} h", dmDays: "{n} days", dmHasDraft: "draft",
      tdMore: "{n} more in Trial Reels", stBtn: "Story…", stKicker: "Story", stTitle: "Post it as a Story", stWhat: "The post's own photo or video goes out as a Story (24 hours), one Story per slide you tick.",
      stSlides: "Which slides?", stSlide: "Slide {n}", stNets: "Where", stWhen: "When", stWith: "With the post (+{n} min)", stAt: "Pick a time", stNow: "Now", stTypeGo: "Type “go” to post it",
      stGo: "Schedule {n} Stories", stGo1: "Schedule the Story", stGoNow: "Post {n} Stories now", stGoNow1: "Post the Story now", stPick: "Tick at least one slide.", stPickNet: "Tick at least one network.",
      stDone: "{n} Stories scheduled", stDone1: "Story scheduled", stDoneNow: "{n} Stories sent", stDoneNow1: "Story sent", stNoGo: "{n} didn't go", stMade: "Already made from this post: {n}",
      stVideoLong: "Videos over 60 seconds may be refused as a Story.", stFormat: "Instagram: post it as", stFmtPost: "Post / Reel", stFmtStory: "Story",
      stFmtHint: "A Story lasts 24 hours and shows only the photo or video: no caption, first comment or location. Stickers, GIFs, links and music can only be added in the Instagram app.",
      stFmtPostHint: "A normal post: a photo, a carousel or a Reel, with its caption.", tdOpen: "Open in Instagram ↗", tdShared: "I shared it", tdKeep: "Keep it a trial", tdSharedOk: "Noted: shared with your followers", tdKeptOk: "Noted: it stays a trial", trialRemindPref: "Remind me 3 days after a Trial Reel goes live", ibxDraftAll: "✨ Ask PIX to draft replies", ibxHideGifted: "Hide gift received ({n})", ibxShowGifted: "Show gift received ({n})", ibxGiftedHidden: "{n} comments with the gift sent are hidden. Nothing changed on Instagram.", ibxGiftedShown: "{n} comments with the gift sent are back in the list.", ibxHideReplied: "Hide replied ({n})", ibxShowReplied: "Show replied ({n})", ibxRepliedHidden: "{n} comments you replied to are hidden. Nothing changed on Instagram.", ibxRepliedShown: "{n} comments you replied to are back in the list.", ntAll: "All networks", nwBtn: "Networks…", nwKicker: "Networks for this post", nwHint: "Switch each network on or off. The post stays scheduled on the ones left on.", nwHintLocal: "Switch each network on or off for this draft.", nwHintPub: "Already published. You can take it off a network where the network allows it.", nwType: "Type “edit” to change it in Zernio", nwSave: "Save networks", nwKeepOne: "Keep at least one network on. To stop the whole post, use Cancel.", nwSaved: "Networks updated", nwCheck: "Saved, but Zernio shows something different. Check the post.", nwCant: "can't show a {k}", nwNotOn: "not on this post", nwRemove: "Remove from {p}…", nwRemoveTitle: "Remove it from {p}?", nwRemoveHint: "The post is deleted from that network only; the others stay. This can't be undone.", nwTypeRemove: "Type “remove” to confirm", nwRemoved: "Removed from {p}", nwAppOnly: "{p} doesn't let apps delete posts: delete it in the {p} app.", cpGift: "Also copy the gift (“{k}”)", cpGiftHint: "Same keyword, message, link and reply, on the copy. It works once the copy is published.", cpGiftDone: "gift copied", dayOpen: "Open this day", buildWord: "build", cpCopy: "Copy", cpCopied: "Copied. Click a day in Plan, then Paste here (or point at a day and press Ctrl+V).", cpOnClip: "Copied:", cpHow: "click a day → Paste here · or Ctrl+V on a day", cpClear: "Forget the copy", cpKicker: "Paste a copy", cpWhat: "Same photos or video, networks, accounts and settings. Pick the time; change the caption if you like.", cpWhatLocal: "A new local draft with the same files and settings. Nothing goes to Zernio until you publish it with go.", cpWhen: "Day and time", cpNets: "Networks", cpCaption: "Caption", cpSchedule: "Schedule it", cpDraft: "Save as a draft in Zernio", cpTypeGo: "Type “go” to schedule the copy", cpPasteBtn: "Schedule the copy", cpDraftBtn: "Save the draft", cpLocalBtn: "Make the copy", cpPickNet: "Pick at least one network.", cpDone: "Copy scheduled for {t}", cpDoneDraft: "Copy saved as a draft in Zernio for {t}", cpDoneLocal: "Copy made as a draft for {t}", cpPasteHere: "Paste here", dayPosts: "Posts on this day ({n})", tgAccounts: "Post to these accounts", tgHint: "Tick every account this post should go to. Same caption and settings on each.", tgLocked: "This post is already in Zernio; its accounts can't change now.", tgOne: "Keep at least one account.", tgSaved: "Accounts saved", vView: "View", ntPickNet: "Network", ntConnect: "Connect", ntAllAcc: "All {p} accounts ({n})", ntPin: "Pin to the top", ntUnpin: "Unpin", ntFind: "Find an account…", ntAccount: "Account", ntCh7: "7 days", ntCh30: "30 days", ntCompare: "Accounts side by side", ntCompareHint: "last 30 days · click a column to sort, a row to open", ntGoalPerAcc: "Goals are per account: open one account to set its goal.", ntBestPick: "Best times are per account: open one account to see its best times.", nsTitle2: "Where this post goes", nsWhen: "When", nsAccount: "Account", nsStatusOf: "Status", nsMore: "+{n}", nsOpen: "Open on {p} ↗", nsNoTime: "No time set yet", nsLocalNote: "Not uploaded to Zernio yet: it goes to these networks when you publish it with go.", nsOpenPost: "Open the post", nsClick: "Click: see where it goes, open it on each network, or change its networks", ntSince: "{n} since {d}", ntSinceTip: "Zernio has follower history for this network only since that day, so a 30-day change isn't possible yet.", ibxTz: "Times in", ibxTzMine: "{c} (my time)", ibxTzLocal: "This computer's clock", ibxTzAud: "Where your audience is", ibxTzAll: "Every time zone", ntPosts: "Posts", ntImpr: "Impressions", ntReach: "Reach", ntEng: "Engagements", ntER: "Avg engagement rate", ntNewF: "New followers", ntLast30: "last 30 days vs the 30 before", ntWeek: "{n} this week", ntMonth: "{n} in 30 days", ntGoal: "Goal", ntSetGoal: "Set a goal", ntNoGoal: "No goal for this network yet.", ntBest: "Best times", ntBestNone: "No time stands out yet on this network (none beats your average). Every post improves this.", ntLift: "{l}% vs your average", ntRhythm: "Posting rhythm", ntRhythmHint: "posts per week · last 8 weeks", ntTop: "Top posts", ntTopHint: "most engagements · last 90 days", ntOpen: "Open", ntNoPosts: "No posts from the last 90 days on this network.", ntFollowers: "Followers", ntConf_high: "high confidence", ntConf_medium: "medium confidence", ntConf_low: "low confidence", ntN: "{n} posts", "ibxSt_ig-replied": "✓ You replied on Instagram", "ibxSt_ig-mentioned": "✓ You @mentioned them", "ibxSt_ig-dm": "✓ You answered in DMs", "ibxSt_dm-gift": "✓ Got the gift by DM · follows you", ibxGotGift: "Got the gift by DM", ibxFollowUnknown: "Follow not confirmed", ibxNoFollow: "Doesn't follow you", ibxDmGiftTip: "This person already got this post's gift by DM (for another comment of theirs) and follows you, so this comment moved to Handled by itself.", ibxGotGiftTip: "This person already got this post's gift by DM, for another comment of theirs. This comment was written before the gift went out.", ibxFollowTip: "Instagram only says whether someone follows you after they have messaged you, so the comment stays here for you to decide. Once the follow is confirmed, it moves to Handled by itself.", ibxIgTip: "You handled this in the Instagram app, so it moved to Handled by itself.", ibxYouWrote: "You wrote", ibxLiked: "♥ You liked it", ibxDraftSent: "Sent to PIX: drafts for {n} comments", ibxDraftNone: "Every waiting comment already has a draft.", ibxDraftOf: "PIX's draft", ibxSendAll: "Send all drafts ({n})", ibxSendAllTitle: "These replies will be posted publicly:", ibxSendAllGo: "✓ Post {n} replies", ibxSendAllDone: "{n} replies sent", ibxSendAllFail: "Couldn't send to @{a}: {e}", ibxCancel: "Cancel", ibxDraftUse: "Use it", ibxDraftNo: "No thanks", fnTriggered: "Commented the keyword", fnGate: "Got follow-first", fnPassed: "Followed + tapped", fnSent: "Gift DM sent", fnClicked: "Opened the link", fnNone: "No one has triggered it yet.", fnPost: "Open post", folFresh: "updated {t}", folFreshTip: "Zernio refreshes follower counts about once a day, so a new follower can take up to a day to show.", ibxUnmark: "Back to waiting", ibxAddLabel: "+ label", ibxLabelPh: "New label", ibxNone: "No comments waiting. Nice.", ibxLikes: "likes", ibxHiddenTag: "hidden", nsTitle: "Network settings", nsFB: "Facebook", nsFormat: "Format", nsFeed: "Feed post", nsReel: "Reel", nsFbStory: "Story", nsFeedHint: "Text, one photo, up to 10 photos, or a video. No mixing photos and video.", nsReelHint: "One vertical video (9:16), 3-90 seconds.", nsFbStoryHint: "One photo or video, gone after 24 hours. No caption.", nsReelTitle: "Reel title (optional)", nsFirst: "First comment (optional)", nsFbDraft: "Save as a draft in Facebook's Publishing Tools instead of posting", nsPage: "Facebook Page", nsDefaultPage: "My default Page", nsTT: "TikTok", nsSC: "Snapchat", nsWho: "Who can see it", nsComments: "Comments", nsDuet: "Duets", nsStitch: "Stitches", nsDisclose: "Promotional content", nsNone: "Not promotional", nsOwnBrand: "Your own brand", nsBranded: "Branded content (paid partnership)", nsAi: "Made with AI (label it on TikTok)", nsDraft: "Send to my TikTok inbox as a draft; I finish it in the app", nsConsent: "I previewed this post and agree to post it on TikTok", nsConsentHint: "TikTok requires this. If you change the caption or media, it asks again.", nsLimit: "TikTok says this account can't post more right now. Try later.", nsLoading: "Loading your TikTok choices…", nsStory: "Story", nsSaved: "Saved story", nsSpot: "Spotlight", nsStoryHint: "Disappears after 24 hours. Shows no caption.", nsSavedHint: "Stays on your Public Profile. Title up to 45 characters.", nsSpotHint: "The public video feed. Video only, caption up to 160 characters.", nsSkipped: "Skipped", nsChange: "Change…", nsPriv_PUBLIC_TO_EVERYONE: "Everyone", nsPriv_MUTUAL_FOLLOW_FRIENDS: "Friends", nsPriv_FOLLOWER_OF_CREATOR: "Followers", nsPriv_SELF_ONLY: "Only me", nsPick: "Choose…", calPrev: "Previous month", calNext: "Next month", calToday: "Today", calMore: "+{n} more",
      folViewLbl: "Show followers as", folV_total: "Total", folV_day: "Daily", folV_week: "Weekly", folV_month: "Monthly",
      folTip_total: "Your follower count over time", folTip_day: "New followers each day (last 30 days)", folTip_week: "New followers each week (7-day blocks ending today)", folTip_month: "New followers each calendar month",
      folRange_day: "{n} days", folRange_week: "{n} weeks", folRange_month: "{n} months", folSoFar: "so far", folPartial: "part of the period only (history starts here)",
      folAvg_day: "Average {n} a day", folAvg_week: "Average {n} a week", folAvg_month: "Average {n} a month", folBest: "Best: {p} ({n})", folLatest: "Latest: {p} ({n})",
      goalHow: "How this goal works", goalSet: "Your goal: {g} followers.", goalSrc: "You set it during setup. Change it anytime.",
      goalNow: "{c} now · {r} to go", goalReached: "Goal reached. Pick the next one.", goalLive: "Progress comes from your follower count in Zernio and updates with every refresh.",
      goalEdit: "Change goal", goalPh: "e.g. 1000", goalQuick: "Quick picks", goalSaved: "Goal updated", goalBad: "Enter a number above your current followers.",
      goalTitle: "Your follower goal", goalNeed: "Connect Zernio to track progress.",
      bBtn: "Batch schedule", bKicker: "Batch schedule", bS1: "Pick posts", bS2: "Set times", bS3: "Go",
      upTitle: "A new version of 200bps Publish is out: {v}", upHow: "In Claude Code, type:", upZip: "Download the new zip and unzip it into .claude/skills/ (replace the old folder).", upZipBtn: "Download ↗", upNotes: "What's new ↗", upLater: "Later", upCopy: "Copy", upCopied: "Copied", upPref: "Check once a day for a new version of 200bps Publish", upNow: "Check for updates now", upNone: "You have the newest version ({v}).", upOff: "Update check is off (Settings → Preferences).", upFail: "Couldn't reach GitHub. Try again later.", upAuto: "Tip: turn on auto-update once and you'll never see this: /plugin → Marketplaces → your 200bps marketplace → Enable auto-update.", upYours: "You have {v}.",
      inTitle: "Incoming posts", inHint: "Posts other apps (like Content OS) sent here, in the order they arrived. Open one to review it; nothing goes out until you type go.", inNew: "New", inOpenNow: "Open now", inSeen: "Seen", inSched: "✓ Scheduled", inFix: "Fix first", inNoTime: "no time yet", inOpen: "Open", inNext: "Next post →", inPrev: "‹ Previous", inNextShort: "Next ›", inAll: "Schedule all ({n})", inClearDone: "Clear scheduled", inClear: "Take it off this list (the post stays in Posts)", inEmpty: "Nothing waiting.", inArrived: "📥 {from} sent {n} posts. The newest is open; the others wait in 📥 Incoming.", inArrived1: "📥 {from} sent a post. It's open now.", inStrip: "📥 From {from} · post {k} of {n}", inList: "All incoming", inSkipped: "{n} can't join yet (no time, a time that has passed, or something to fix). Open each to finish it.", inNextNone: "No other post is waiting.", inFromApp: "another app", bBasisKept: "the time it came with",
      bPickTitle: "Which posts should go out?", bPickHint: "Every folder in this workspace that has a caption. Tick the ones to schedule.",
      bAllNew: "Select all new", bNone: "Clear", bSel: "{n} selected", bNext2: "Next: set times", bNext3: "Next: review",
      bEmpty: "No post folders found here. Make one folder per post with a caption.txt and its images or video.",
      bSent: "Already sent", bChecking: "Checking {n} posts…", bTimesTitle: "When should each one go out?",
      bTimesHint: "Drag to change the order. Each post gets the next slot; edit any time directly.",
      bStart: "Start", bRhythm: "How often", bEvery1: "Every day", bEvery2: "Every 2 days", bDays: "Pick days", bTime: "Time",
      bBest: "My best times", bFixed: "Same time", bSkip: "Skip days that already have a post", bTz: "Times are in {tz}",
      bBasisBest: "best {d} · +{l}% · n={n}", bBasisOverall: "your best overall slot · +{l}%", bBasisFixed: "your chosen time",
      bBasisEdited: "set by you", bLow: "low confidence", bRemove: "Remove", bFixAsk: "Ask PIX to fix",
      bBlocked: "Can't be scheduled yet:", bNoSlots: "Not enough free days in that range. Pick more days or turn off skipping.",
      bReviewTitle: "Schedule {n} posts?", bReviewHint: "Each post is created in Zernio as scheduled. Nothing goes out now, and you can move or cancel any of them later in Zernio.",
      bGo: "Schedule {n} posts", bWorking: "Scheduling…", bQueued: "waiting", bSending: "uploading", bDone: "scheduled", bFailed: "failed",
      bAllDone: "{n} posts scheduled", bSomeFailed: "{ok} scheduled, {bad} failed", bSeeCal: "See them in the calendar",
      bRunning: "A batch is being scheduled", bMoveUp: "Move up", bMoveDown: "Move down", bBack: "Back",
      cKicker: "Cancel", cSchedQ: "Cancel this post?", cPubQ: "Remove this published post?", cDraftQ: "Delete this draft?",
      cSchedHow: "It's removed from Zernio and won't go out. Your folder and draft stay, so you can schedule it again anytime.",
      cSending: "It's being sent right now. A part that has already started may still go out.",
      cWillRemove: "will be removed from this network", cManual: "Instagram doesn't let apps delete posts. Delete it in the Instagram app (open the post → ⋯ → Delete).",
      cDraftHow: "Only the draft on this computer is set aside (in .bps/trash). Your folder and files are not touched.",
      cKeep: "Keep it", cCancelBtn: "Cancel post", cRemoveBtn: "Remove it", cDelDraft: "Delete draft", cCancelShort: "Cancel…", cDelShort: "Delete…",
      cDoneSched: "Cancelled: it won't go out. The draft is kept under Not uploaded.", cDoneRemoved: "Removed from {p}.", cDoneManual: "Delete it on {p} by hand.",
      cDraftGone: "Draft deleted", cGone: "That post isn't in the list anymore. Refresh from Zernio.",
      cPickTitle: "Cancel a post", cPickHint: "Pick what to cancel. You'll confirm on the next screen.", cPickSched: "Scheduled and pending", cPickDrafts: "Drafts not uploaded",
      cPickPub: "Published posts: open one in Posts and choose Remove.", cThis: "Cancel this post",
      tipsLabel: "Hover tips", cbLabel: "Color-blind mode", cCb: "Color-blind mode on / off", guideTitle: "Guide: every feature", guideHint: "Rest the mouse on anything for a quick tip.",
      bBrowse: "Browse…", bBrowseWait: "Pick one or more folders in the window that just opened…", bAdded: "Added {n} post folders",
      bNoneFound: "No post folders in what you chose. A post folder has a caption.txt with its images or video.",
      bExplorer: "Folder browser", bUp: "Up", bHome: "Home", bWs: "This workspace", bAddSel: "Add {n}", bPostTag: "post",
      bExplorerHint: "Tick post folders, or a folder that holds many posts. Click a name to open it.", bDone: "Done",
      // v1.25: Today, Simple / Pro, Leads, point-and-fix
      tabToday: "Today", tdyMorning: "Good morning", tdyAfternoon: "Good afternoon", tdyEvening: "Good evening",
      tdyNeed1: "1 thing needs you", tdyNeedN: "{n} things need you", tdyClear: "All clear. Nothing needs you right now.",
      tdyNeeds: "Needs you", tdyUpcoming: "Coming up · next 7 days", tdyQuick: "Start something",
      tdyQuestion: "PIX is waiting for your answer", tdyAnswer: "Answer",
      tdyFailed1: "A post failed", tdyFailedN: "{n} posts failed", tdyFailedSub: "Open it to see why, or ask PIX to fix it.",
      tdyDraft1: "A post isn't in Zernio yet", tdyDraftN: "{n} posts aren't in Zernio yet", tdyDraftSub: "They have a time, but nothing goes out until you press Publish and type go.", tdyMissed: "time passed",
      tdyComments1: "1 comment waiting", tdyCommentsN: "{n} comments waiting", tdyCommentsGift: "{n} got the gift by DM", tdyCommentsDrafts: "{n} reply drafts ready",
      tdyMsgs1: "1 conversation waits for your reply", tdyMsgsN: "{n} conversations wait for your reply", tdyMsgsSub: "The other person wrote last.",
      tdyTrials1: "A Trial Reel is 3 days live", tdyTrialsN: "{n} Trial Reels are 3 days live", tdyTrialsSub: "Share it with your followers in Instagram, or keep it a trial.",
      tdyIncoming1: "A post arrived from {from}", tdyIncomingN: "{n} posts arrived from {from}", tdyIncomingSub: "Check them and schedule them with one go.",
      tdyOpen: "Open", tdyOpenInbox: "Open Inbox", tdyOpenMsgs: "Open messages", tdyReview: "Review", tdyContinue: "Continue",
      tdyNothing: "Nothing planned", tdyPlanIt: "Plan a post", tdyToday: "Today", tdyTomorrow: "Tomorrow",
      tdyGaps: "{n} of the next 7 days have no post.", tdyNoGaps: "Every one of the next 7 days has a post.",
      tdyNew: "New post", tdyBatch: "Batch schedule", tdyImage: "Create an image", tdyNote: "Note to PIX", tdyPoint: "Point at something",
      tdyModeHint: "Simple shows the everyday tools. Pro shows everything.",
      tdyGapsNeed: "{n} days this week have no post", tdyGapsSub: "Batch schedule fills them from your post folders, each at its best time.", tdyBestAt: "best {h}", tdyFolLbl: "Followers", tdyNumFol: "right now", tdyGifts: "DM gifts sent", tdyGiftsSub: "{n} opened the link", tdyFree: "Free days", tdyProHint: "Pro also shows your numbers, the best hour for each free day and every tool.", tdyToPro: "Switch to Pro",
      hfFold: "Fold", hfOpen: "Show the big header", hfFoldTip: "Fold the header into a slim strip", hfClear: "All clear", hfNext: "next post {t}", hfNoNext: "nothing planned this week",
      modeLabel: "Dashboard", modeSimple: "Simple", modePro: "Pro", modeSaved: "Dashboard: {m}", modeProOnly: "That's a Pro tool. Switch to Pro to use it.",
      ldTab: "Leads", ldAll: "All", ldGot: "Got the gift", ldClicked: "Opened the link", ldFollows: "Follow you", ldWaiting: "Not yet",
      ldRead: "Read again", ldReading: "Reading your gift lists…", ldReadAt: "read {t}", ldCsv: "Download CSV", ldCsvDone: "Saved {n} rows as {f}",
      ldSearch: "Search a name or word", ldAllGifts: "All gifts", ldNone: "No one has asked for a gift yet.", ldNoMatch: "No one matches.",
      ldNote: "Everyone who commented a gift word: from Zernio's DM automations and the gifts you sent from the Inbox. Follows = yes only when Instagram or Zernio said so. Opened the link = Zernio's tracked link button. It stays on this computer.",
      ldSt_sent: "Got the gift", ldSt_manual: "Got it (sent by you)", ldSt_gated: "Asked to follow first", ldSt_failed: "Failed", ldSt_skipped: "Not sent",
      ldFolYes: "Follows", ldFolNo: "Doesn't follow", ldFolUnknown: "Follow unknown", ldClickYes: "Opened the link", ldTimes: "{n} times",
      ldProfile: "Profile", ldPartial: "Only part of a very long gift list was read.", ldMore: "Show {n} more",
      ldFunnel: "{a} asked → {b} got it → {c} opened the link → {d} follow you", ldInbox: "Sent from the Inbox",
      // People: everyone who left a trace (Instagram names no one who only looked)
      ppTab: "People", ppReading: "Reading who interacts with you…",
      ppNote: "Instagram never tells any app who only looked at your profile or posts: no names, no IDs, only view counts. This is everyone who did something you can see: a comment, a reply, a gift request, a DM thread or a mention, with the posts they did it on. It stays on this computer.",
      ppFunnel: "{a} people · {b} comments · {c} on 2+ posts · {d} follow you",
      ppAll: "All", ppRepeat: "On 2+ posts", ppNew: "New this week", ppFollows: "Follow you", ppDm: "In your DMs", ppGift: "Asked for a gift",
      ppWatch: "What people watch", ppWatchHint: "Views of each post, and how many of those viewers you know by name. Click a post to see them.",
      ppSeen: "{n} views", ppKnown: "{n} known", ppAllPosts: "All posts", ppSortActive: "Most active", ppSortNew: "Latest first",
      ppSearch: "Search a name, ID or word", ppPostNote: "This post has {v} views. Instagram names only the people who interacted: {n} below.",
      ppPostNoteNoViews: "{n} people interacted with this post.", ppPostClear: "Show everyone",
      ppCopy: "Copy the ID", ppCopied: "ID copied", ppChipC: "{n} comments", ppChipC1: "1 comment", ppChipR: "{n} replies", ppChipR1: "1 reply", ppChipM1: "1 mention", ppChipG: "Asked for a gift", ppChipGot: "Got the gift",
      ppChipDm: "DM thread", ppChipM: "{n} mentions", ppChipNew: "New", ppOnPosts: "on {n} posts", ppOnPost1: "on 1 post",
      ppDetails: "What they did", ppOlder: "+{n} older", ppNone: "No one has interacted yet. Comments, gift requests and DM threads show here after a refresh.",
      ppEv_comment: "Commented", ppEv_reply: "Replied in a thread", ppEv_gift: "Asked for a gift", ppEv_mention: "Mentioned you", ppEvDm: "DM thread · last active {t}",
      pkTitle: "Point and fix", pkHint: "Drag a line from PIX to anything on the page (or click it now) and say what should change.",
      pkPick: "Click the thing you mean. Esc cancels.", pkAsk: "What should change here?", pkPh: "e.g. this number looks wrong · make this button clearer",
      pkSend: "Send to PIX", pkSent: "Sent to PIX with what you pointed at", pkAt: "You pointed at", pkDrag: "Drag from PIX to point at anything",
    },
    ar: {
      kicker: "200 اختراق في الثانية", heroTitle: "انشر بذكاء. وانمُ أسرع.",
      heroSub: "حساباتك ومحتواك في شاشة وحدة. ما ينشر أي شي إلا بعد موافقتك في المحادثة.",
      tabPost: "البوست", tabGrowth: "النمو", tabCalendar: "التقويم", tabInbox: "الرسائل", tabIdeas: "أفكار", tabSystem: "النظام",
      preview: "معاينة", checks: "الفحوصات", score: "تقييم البوست", plan: "الخطة", bestTime: "أفضل وقت",
      followers: "المتابعين", goal: "الهدف", topPosts: "أفضل البوستات", rankedBy: "حسب المتابعات ثم الحفظ والمشاركة",
      heatmap: "متى يتفاعل جمهورك", audience: "الجمهور", ntAudSub: "وين متابعين هالحساب", ntAudAll: "مجموع {n} من {t} حسابات", ntAudPersonal: "لينكدإن يعطي بيانات الجمهور لصفحات الشركات بس، مو للحسابات الشخصية.", ntAudNone: "{p} ما يشارك بيانات الجمهور مع التطبيقات.", ntAudEmpty: "بيانات الجمهور تطلع بعد 100 متابع (ممكن تاخذ لين 48 ساعة).", ntAudErr: "ما قدرت أقرا الجمهور الحين. بيحاول مرة ثانية بالتحديث الجاي.", regions: "المناطق", industries: "المجالات", functions: "الوظائف", seniority: "المستوى الوظيفي", comments: "تعليقات تنتظر رد", automations: "رسائل تلقائية",
      ideaBank: "بنك الأفكار", ideaHint: "من أفضل بوستاتك", readiness: "الجاهزية", accounts: "الحسابات المربوطة",
      credit: "هدية مجانية من ناصر الأستاذ. تعلّم وابنِ الـAI معنا.",
      awaiting: "جاهز. اكتب «go» في النافذة أو في Claude Code للنشر.",
      published: "تم النشر", scheduled: "مجدول في", draft: "مسودة: الوكيل لسه يجهز البوست.",
      noPlan: "ما في بوست مفتوح. ابدأ واحد تحت، أو كمّل مسودة من المنشورات.",
      streak: "يوم متواصل", sinceLast: "من آخر زيارة", newFollowers: "متابع", newComments: "تعليق جديد",
      noData: "ما في بيانات للحين.", zernioOff: "Zernio مو مربوط للحين. كمّل الإعداد في المحادثة.",
      reach7: "الوصول · 7 أيام", views7: "المشاهدات · 7 أيام", eng7: "التفاعل · 7 أيام", follows7: "متابعين جدد · 7 أيام",
      platforms: "المنصات", when: "الموعد", type: "النوع", trial: "Trial Reel", cover: "الغلاف", location: "الموقع", trTitle: "Trial Reels", trBtnOne: "Trial Reel…", trHint: "كل ريل انستقرام لسا ما نزل. فعّل Trial عشان ينعرض لغير المتابعين أول، واختار شنو يصير بعدين. المنصات الثانية بالبوست ما تتغير.", trData: "شنو تقول نتايجك", trVerdict_trial: "الـTrial Reels مالتك جابت مشاهدات أكثر من ريلزك العادية.", trVerdict_normal: "ريلزك العادية جابت مشاهدات أكثر من الـTrial Reels.", trVerdict_same: "التجريبي والعادي تقريباً نفس الشي عندك.", trDataLine: "التجريبي: {tv} مشاهدة بالمعدل ({tn} ريلز) · العادي: {nv} ({nn} ريلز) · {l}%", trLowConf: "التجارب لسا قليلة، فممكن يتغير. كل تجربة تزيد الدليل.", trFew: "لسا ما يكفي للمقارنة ({tn} تجريبي و{nn} عادي؛ نحتاج 3 من كل نوع).", trFacts: "شنو يقول انستقرام عن الـTrial Reels", trSource: "مركز مساعدة انستقرام", trNone: "ما في ريلز انستقرام تنتظر النشر.", trNow: "الحين", trLocal: "مسودة على هالجهاز", trDupPub: "نفس أول سطر لريل منشور: انستقرام ممكن يقلل وصول تجربة لمحتوى منشور قبل.", trDupSched: "{n} بوستات تنتظر بنفس أول سطر: خل كل واحد مختلف.", trSoon: "ينزل بعد {n} دقيقة: غيّره الحين أو ممكن يفوت.", trRec: "★ بياناتك: التجارب جابت مشاهدات أكثر", trAsk: "اسأل PIX", trAsked: "انرسل لـPIX: النصيحة بتوصلك بالشات", trType: "اكتب «edit» عشان تتغير هالبوستات بـZernio", trApply: "طبّق {n} تغييرات", trOnly: "بس هالريل يتغير.", pxOpen: "افتحه", pxOpenGone: "هالبوست ما عاد بالقائمة. حدّث من Zernio.", mcAsk: "اسأل PIX", mcTitle: "اسأل PIX عن هالبوست", mcPh: "اسأل عن هالبوست…", mcSend: "أرسل", mcHint: "اسأل أي شي عن هالبوست: وقت أحسن، الهوك، المنصات، Trial Reel… وPIX يرد هني.", mcGot: "PIX استلمها…", mcDrag: "اسحب عشان تحركه · اسحب الزاوية عشان تكبّره", trShowAll: "اعرض كل الريلز اللي تنتظر ({n})", trJustThis: "رجوع لهالريل بس", trApplied: "{n} ريلز تحدثت", trFailed: "{n} ما زبطت", platFor: "الكابشن والفحوصات لـ", capOf: "كابشن {p}", trialTick: "Trial Reel: اعرضه لغير المتابعين أول", trialHint: "انستقرام يجربه على ناس ما يتابعونك. ينختار بس وقت النشر.", trialAfter: "بعد التجربة", trialAuto: "تلقائي", trialManual: "يدوي", trialAutoHint: "انستقرام ينشره لمتابعينك بعد إذا أدّى زين.", trialManualHint: "القرار لك: انشره لمتابعينك بنفسك من تطبيق انستقرام.", trialDefault: "الريلز الجديدة كـ Trial", trialDefaultAfter: "بعد التجربة (الريلز الجديدة)", trialSaved: "انحفظ للريلز الجديدة", nsIG: "ريل انستقرام",
      firstComment: "أول تعليق", collab: "تعاون", dmGift: "هدية بالخاص", off: "مطفي", on: "شغّال", now: "الحين",
      basisData: "من بياناتك", basisNone: "البيانات ما تكفي",
      ready: "جاهز", issues: "ملاحظات", post: "البوست", reach: "الوصول", saves: "حفظ", shares: "مشاركة", follows: "متابعة",
      ideaOpen: "التفاصيل", ideaKicker: "فكرة", ideaHook: "الافتتاحية", ideaWhy: "ليش بتنجح", ideaOutline: "المخطط", ideaCta: "الدعوة للتفاعل",
      ideaTags: "الهاشتاقات", ideaWhen: "الوقت المقترح", ideaBased: "مستوحاة من", ideaDrop: "مو لي", ideaPlan: "خطط لها بيوم", ideaPickDay: "اختار يوم من التقويم",
      kind_carousel: "كاروسيل", kind_reel: "ريل", kind_video: "فيديو", kind_short: "شورت", kind_story: "ستوري", kind_document: "مستند", kind_archive: "بوست مضغوط",
      kind_article: "مقال", kind_text: "نص", kind_post: "بوست", kind_poll: "تصويت", kind_photo: "صورة", kind_repost: "إعادة نشر", kind_trial: "Trial Reel", trialMarkTip: "ينعرض لغير المتابعين أول", kind_saved_story: "ستوري محفوظة", kind_spotlight: "سبوتلايت", fmtTip: "شنو هو بكل منصة", pollOpensWhen: "يفتح لما ينتشر · مفتوح {d}", pollLeft: "مفتوح · باقي {l} · يسكّر {c}", pollClosed: "سكّر {c}", pollVotes: "شوف التصويت في LinkedIn", pollNoVotes: "LinkedIn ما يعطي نتايج التصويت للتطبيقات، فالأصوات تشوفها في LinkedIn نفسه.", pollStatImpr: "مشاهدة", pollStatReact: "تفاعل", pollStatCom: "تعليق", pollStatShare: "إعادة نشر", pollDays: "{n} أيام", pollHours: "{n} ساعات", zOutside: "انتشر برا Zernio", zAccounts: "الحسابات", zAllAccounts: "كل الحسابات",
      accKicker: "الحسابات", accTitle: "اربط حساب سوشال ميديا", accHint: "سجّل دخول في موقع الشبكة نفسها ووافق. Zernio يحفظ الربط، والسكل ما يشوف كلمة السر أبداً.",
      accNotConnected: "مو مربوط", accConnect: "اربط", accReconnect: "أعد الربط", accAddAnother: "أضف حساب ثاني", accSoon: "قريباً", accConnectShort: "اربط حساب",
      accWaiting: "بانتظار {n}…", accW1: "انفتحت صفحة الدخول الآمنة", accW2: "وافق على الصلاحية في {n} (بالتبويب الجديد)", accW3: "انحفظ وجاهز للنشر",
      accPrivacy: "كلمة السر تروح للشبكة بس. خل هالنافذة مفتوحة؛ بتتحدث بروحها أول ما تخلص.", accOpenAgain: "افتح صفحة الدخول مرة ثانية",
      accLimTitle: "حد Zernio: {n} حسابات", accLimTitleAny: "وصلت لحد الحسابات في Zernio", accLimUsed: "{u} من {n} حسابات مستخدمة · حد Zernio",
      accLimWhy: "Zernio يربط لين {n} حسابات بس، لين ما تضيف طريقة دفع بحسابك في Zernio. المنع من Zernio مو من هاللوحة: بوستاتك وحساباتك المربوطة تشتغل عادي.",
      accLimHow: "عشان تربط أكثر: افتح Zernio ← Billing ← أضف طريقة دفع. بعدين ارجع هني واضغط جرّب مرة ثانية.", accLimOpen: "افتح Zernio ↗", accLimRetry: "أضفتها · جرّب مرة ثانية", accLimInfo: "ليش؟",
      accDone: "انربط: {a}. جاهز للنشر.",
      zGrid: "شبكة", zList: "قائمة", zViewLabel: "العرض", zSortLabel: "رتّب حسب", zSortPost: "تاريخ النشر", zSortCreated: "تاريخ الإنشاء", zNewest: "الأحدث أول", zOldest: "الأقدم أول", zCreatedOn: "انسوى", zSortTip: "تاريخ النشر = متى ينزل (أو نزل). تاريخ الإنشاء = متى انسوى البوست.", ideaGet: "اطلب أفكار", ideaMore: "أفكار أكثر", ideaTopicPh: "موضوع اختياري، مثلاً: AI Agents للمبتدئين",
      ideaEmptyTitle: "ما في أفكار للحين", ideaEmptyHint: "PIX يدرس أفضل بوستاتك في Zernio (المتابعات، الحفظ، المشاركة) ويقترح 5 بوستات مع افتتاحية ومخطط وأفضل وقت. وتتجدد بعد كل نشر.",
      ideaComing: "PIX قاعد يشتغل عليها. بتطلع الأفكار هني بعد شوي.", ideaQueued: "انرسلت. بتطلع الأفكار أول ما تفتح Claude Code.",
      ideaSt_drafted: "انكتبت", ibAll: "اختار الكل", ibSel: "{n} مختارة", ibDel: "احذف", ibSaveMd: "احفظ كمستند (.md)", ibSaveJson: "احفظ نسخة احتياطية (.json)", ibSaveHint: "يحفظ الأفكار المختارة، أو كلها إذا ما اخترت شي", ibAdd: "أضف فكرة", ibLoad: "حمّل أفكار من ملف", ibLoadHint: "حمّل نسخة انحفظت من احفظ نسخة احتياطية (.json)", ibClear: "امسح الكل", ibClearAsk: "تحذف كل الأفكار ({n})؟ تقدر تتراجع على طول.", ibDeleted: "انحذفت {n} فكرة.", ibUndo: "تراجع", ibRestored: "رجعت {n} فكرة.", ibSaved: "انحفظت: {f}", ibLoaded: "انضافت {a} فكرة، و{s} موجودة أصلاً.", ibEdit: "عدّل", ibEditTitle: "عدّل الفكرة", ibNewTitle: "فكرة جديدة", ibSave: "احفظ الفكرة", ibTitle: "العنوان", ibFormat: "النوع", ibOutlineHint: "كل خطوة بسطر", ibTagsHint: "بينها مسافة", ibSelectHint: "اختار هالفكرة", ideaSt_posted: "انتشرت", ideaTopicsBasis: "مو مبنية على نتائج للحين",
      pubTitle: "تنشر هالبوست؟", pubHint: "بيترفع على Zernio وهو ينشره بالموعد تحت. بعدها نقراه من Zernio عشان نتأكد إنه موجود.",
      pubNow: "الحين", pubBlocked: "صلّح هذي أول:", pubBtn: "انشر", pubWorking: "قاعد ينشر…", pubS1: "رفع الصور/الفيديو", pubS2: "فحص مع Zernio",
      pubS3: "إنشاء البوست", pubS4: "التأكد من Zernio", pubDontClose: "خل النافذة مفتوحة لحظة.", pubFailed: "ما انتشر",
      pubFailedHint: "ما انتشر شي. صلّح المشكلة وانشر مرة ثانية، أو اطلب مساعدة PIX.", pubDoneSched: "انرفع على Zernio وانجدول",
      pubDonePub: "انرفع على Zernio وانتشر", pubVerified: "تم التأكد: قرينا البوست من حسابك في Zernio.",
      pubNotVerified: "انسوى في Zernio بس ما قدرنا نقراه. شيّك تبويب المنشورات بعد شوي.", zPostId: "بوست Zernio", zStatus: "الحالة في Zernio",
      pubGiftOn: "الهدية شغّالة: علّق «{k}».", pubGiftFail: "البوست نزل بس الهدية فشلت:", openZernio: "افتح Zernio", seeInPosts: "شوفه في المنشورات",
      newPost: "بوست جديد", newPostQ: "تبدأ بوست جديد؟", newPostKeep: "هالبوست بينحط على جنب، ما بينحذف. تلقاه في المنشورات ← ما انرفع، وتقدر تكمّله أي وقت.",
      newPostKeepShort: "بداية جديدة؛ ما ينحذف شي", newPostGo: "ابدأ من جديد", newPostDone: "جاهز لبوست جديد", newPostTitle: "ابدأ بوست جديد",
      newPostHow: "سوّ مجلد فيه الصورة أو الفيديو وملف caption.txt، وبعدين أرسل اسم المجلد لـPIX (أو اكتب ‎/200bps-publish‎ واسم المجلد بالمحادثة).",
      newPostSend: "أرسل لـPIX", newPostNeedFolder: "اكتب اسم المجلد أول.", newPostDrafts: "عندك {n} مسودة ما انرفعت للحين.",
      tabPosts: "المنشورات", zTitle: "حسابك في Zernio", zRefresh: "تحديث من Zernio", zRefreshing: "قاعد يحدّث…", zUpdated: "انحدّث من Zernio", synced: "آخر تحديث",
      zAll: "الكل", zNotUploaded: "ما انرفع للحين", zAttention: "يحتاج انتباه", zNone: "ما في شي هني.", reconnect: "أعد الربط في Zernio",
      stLocal: "ما انرفع", stAwaiting: "ينتظر go", stDraft: "مسودة في Zernio", stScheduled: "مجدول", stPublishing: "قاعد ينشر", stPublished: "منشور",
      stPartial: "منشور جزئياً", stFailed: "فشل", stCancelled: "ملغي", stPending: "بالانتظار",
      openPost: "افتح", vPrev: "السابق", vNext: "التالي", vFull: "ملء الشاشة", vOpenDoc: "افتح الـPDF", vNoMedia: "ما نقدر نعرض هالملف هني. افتح البوست عشان تشوفه.", zContinue: "كمّل هالبوست", zOpenPlan: "افتح الخطة", zAskFix: "اطلب من PIX يصلحه", zLocalHint: "مسودة محلية، على هالجهاز بس",
      zFromSkill: "انرسل من السكل", zFromZernio: "في حسابك بـZernio",
      fixInProgress: "PIX قاعد يشتغل على هالتصحيح", fixInProgressHint: "بيوصلك قبل/بعد توافق عليه أول ما يجهز. لا تطلبه مرة ثانية.", ok: "تمام",
      keysTitle: "مفاتيح API", keysLocal: "محفوظة على هالجهاز بس", keyName: "اسم المفتاح", keyValue: "الصق المفتاح", show: "إظهار", hide: "إخفاء", showKey: "إظهار أو إخفاء المفتاح",
      saveKey: "حفظ", saving: "قاعد يحفظ…", keySaved: "انحفظ المفتاح", keyOk: "متصل: {a}", accountsWord: "حسابات", required: "مطلوب", connected: "تمام", check: "راجع", missing: "ناقص",
      replace: "استبدال", addKey: "أضف مفتاح", test: "اختبار", remove: "حذف", removed: "انحذف المفتاح", removeConfirm: "تحذف {k} من هالجهاز؟", whereKey: "تحصله من", addOther: "أضف مفتاح API ثاني",
      keysSafe: "المفاتيح تنحفظ في ملف ‎.env‎ بهالمجلد، وأنت بس تقدر تقراه. ما تروح للمحادثة وما تنعرض كاملة مرة ثانية.",
      npStep1: "الملفات والكابشن", npStep2: "افحص وحسّن", npStep3: "الوقت", npStep4: "راجع وجدول", npStepOf: "الخطوة {n} من 4", npNextCheck: "التالي: افحصه", npNextClaude: "التالي: PIX يكتب الكابشن", npNextTime: "التالي: اختار الوقت", npNextReview: "التالي: راجع", npBack: "رجوع", npCloseKeep: "سكّر (المسودة محفوظة)", npWriting: "PIX قاعد يكتب الكابشن…", npWritingHint: "يطلع هني أول ما يخلص (لازم Claude Code يكون مفتوح). تقدر تسكّر هالنافذة؛ والبوست بعد ينفتح في تبويب البوست.", npChecking: "قاعد نفحص البوست…", npCaptionAll: "الكابشن (كل المنصات)", npCaptionFor: "الكابشن لـ{p}", npSaveCheck: "احفظ وافحص من جديد", npSavedCheck: "انحفظ وانفحص من جديد", npPassed: "{n} فحص ناجح", npToFix: "يحتاج تصليح", npAskFix: "اطلب من PIX يصلحه", npFixing: "PIX قاعد يشتغل عليه…", npSugReady: "اقتراح PIX", npApprove: "استخدمه", npEditSug: "عدّل", npReject: "لا شكراً", npSugSent: "انرسل. PIX يطبّقه والفحص يتحدث هني.", npBlockedNext: "لازم تصلّح الأحمر قبل لا تجدول.", npAllGood: "كل الفحوصات ناجحة.", npBest: "أفضل أوقاتك", npBestHint: "من بوستاتك: الزيادة عن معدلك، وكم بوست وراها.", npPickAny: "أو اختار أي يوم ووقت", npNow: "انشره أول ما أأكد", npWhen: "متى", npNoTime: "اختار وقت أول.", npGiftAdd: "أضف هدية (اختياري)", npGiftEdit: "غيّر الهدية", npCoverHint: "الريلز: Instagram ياخذ أول لقطة إلا إذا حطيت غلاف من تبويب البوست.", npSchedule: "جدوله", npPublishNow: "انشر الحين", npOpenPost: "افتح في تبويب البوست", npNoBest: "ما في بيانات كافية من بوستاتك عشان نقترح وقت. اختار واحد تحت.", npTitle: "بوست جديد", npSub: "اختار شنو فيه. صورة وحدة = بوست عادي، كم صورة = كاروسيل، فيديو واحد = ريل.", npPaletteHint: "ملفات · صور · مجلد",
      npFromPc: "صور أو فيديو", npFromPcHint: "صور أو فيديو أو PDF أو ملف .zip من جهازك", npArchive: "ملف مضغوط", npArchiveAlone: "الملف المضغوط فيه البوست كامل، فضيفه بروحه.", npArchiveMany: "هالملف المضغوط فيه {n} بوستات. تلقاهم في الجدولة الجماعية.", npFromMine: "صوري", npFromMineHint: "اللي سويتها في سوّ صورة", npFromFolder: "مجلد بوست", npFromFolderHint: "فيه الملفات أصلاً",
      npFromImage: "بوست جديد", npFromImageHint: "ابدأ بوست جديد بهالصورة", npCarouselFromMine: "سوّ بوست أو كاروسيل منها",
      npMedia: "في هالبوست", rwAsk: "فصّله لكل منصة", rwAsking: "PIX قاعد يكتب نسخة لكل منصة…", rwHint: "PIX يكتب نسخة لكل منصة (الطول، الهاشتاقات، الأسلوب). وأنت تختار.", rwHintShort: "كابشن لكل منصة", rwSent: "انرسل لـ PIX: نسخة لكل منصة", rwReady: "جاهزة {n} نسخ لكل منصة", rwReview: "راجعها", rwKicker: "كل المنصات", rwTitle: "نسخة لكل منصة", rwNone: "ما في نسخ للحين.", rwUse: "استخدم هذي", rwUsed: "انستخدمت", rwNew: "مشاكل جديدة:", rwNow: "الكابشن الحالي", rwUndo: "كل تغيير ينحفظ في التغييرات، فتقدر تتراجع عنه.", rwNo: "لا شكراً", rwUseAll: "استخدم الكل ({n})", rwApplied: "انحدث الكابشن: {p}", abOpen: "جرّب هوكين", abKicker: "تجربة الهوك", abTitle: "جرّب هوكين", abSub: "النسختين ينزلون كـ Trial Reels بانستقرام بنفس الوقت: يشوفهم بس اللي ما يتابعونك، فمتابعينك ما يتأثرون. بعد يومين قارن بينهم وشارك الفايز مع متابعينك.", abYours: "بوستك", abOther: "هوك ثاني", abFullCap: "الكابشن كامل", abCoverB: "كفر النسخة B", abSameCover: "نفس A", abNoCovers: "نفس كفر A (سوّ كفرات أكثر بخطوة الكفر إذا تبي تجرب كفر ثاني).", abCapB: "كابشن B (غيّر أول سطر)", abAsk: "اطلب من PIX هوك B", abAsking: "PIX قاعد يكتب… (بيطلع هني)", abHookIn: "وصل هوك B من PIX", abSame: "B نفس A. غيّر أول سطر أو الكفر.", abWhen: "النسختين ينزلون {t}.", abNow: "على طول", abHow: "انستقرام يعرض التجارب لغير المتابعين أول. بعد 48 ساعة، «شوف النتايج» يقارن نسبة التخطي ووقت المشاهدة والوصول من أرقامك أنت.", abOthers: "التجربة لانستقرام بس: {n} بهالبوست ما راح تنشر منها.", abType: "اكتب «go» عشان تبدأ التجربة", abStart: "ابدأ التجربة", abStarting: "قاعد يسوي الريلين…", abStarted: "بدت تجربة الهوك", abResults: "نتايج تجربة الهوك", abChecking: "قاعد يقرا الريلين من Zernio…", abViews: "مشاهدات", abLikes: "لايكات", abSkip: "نسبة التخطي (الأقل أحسن)", abWatch: "متوسط المشاهدة", abShareWin: "شارك النسخة {l} مع متابعينك", abShareHow: "انستقرام ما يسمح للتطبيقات بهالشي: افتحها بتطبيق انستقرام ← ··· ← Share to followers. والثانية تظل تجربة (لغير المتابعين بس).", abOpenWin: "افتح النسخة {l}", abRule: "القاعدة: 100 مشاهدة على الأقل لكل وحدة و48 ساعة. نسبة التخطي تحسم أول (فرق 5 نقاط أو أكثر)، بعدين متوسط المشاهدة (10% أو أكثر). غير جذي متقاربين وما نقدر نحكم.", abCheckAgain: "شيّك مرة ثانية", abCheck: "شوف النتايج", abTests: "تجارب الهوك", abWinner: "فاز {l}", abNoWinner: "ما في فايز للحين", abRunning: "شغالة", abNotReel: "تجربة الهوك تبي ريل انستقرام مو مجدول للحين.", rcKicker: "إعادة تدوير", rcTitle: "أعد تدوير أفضل بوستاتك", rcOpen: "أعد تدوير الأفضل", rcBtn: "أعد تدويره", rcManage: "إدارة", rcAll: "كل أفضل البوستات", rcSub: "Zernio يعيد نشر البوست المنشور كل كم أسبوع أو شهر، بهوك جديد كل مرة. الترتيب من نتايجك أنت.", rcRanked: "الترتيب حسب المتابعين الجدد، بعدين الحفظ + المشاركة، بعدين الوصول. بوستات TikTok ما تنعاد.", rcActive: "{a} من {b} قاعدة تنعاد الحين (Zernio يسمح بـ {b})", rcSavesShares: "حفظ + مشاركة", rcRhythm: "كل قد إيش", rcEvery: "كل", rcWeeks: "أسابيع", rcMonths: "شهور", rcEveryN: "كل {n} {u}", rcEveryWeek: "كل أسبوع", rcEveryMonth: "كل شهر", rcStopAfter: "وقّف بعد", rcTimes: "{n} مرات", rcUntilStop: "لين أوقفه", rcFirst: "أول إعادة", rcVersions: "نسخ جديدة", rcVersionsHint: "كل إعادة تاخذ النسخة اللي بعدها بالدور. إذا ما حطيت نسخ ينعاد نفس الكابشن. حط 2 أو أكثر.", rcVersion: "نسخة {n}", rcAsk: "اطلب من PIX هوكات جديدة", rcAsking: "PIX قاعد يكتب… (بتطلع هني)", rcHooksIn: "وصلت النسخ الجديدة من PIX", rcAdd: "أضف نسخة", rcNeedTwo: "أضف نسخة ثانية أو شيلها: Zernio يبي 2 أو أكثر (أو ولا وحدة).", rcSentence: "Zernio بيعيد نشره {every}، {times}، {what}، من {d}.", rcWithN: "ويدوّر بين {n} نسخ جديدة", rcSame: "بنفس الكابشن", rcIgNote: "Instagram يطلّع كل إعادة كبوست جديد.", rcLimits: "لين 10 بوستات تنعاد بنفس الوقت. توقفه متى ما تبي؛ اللي انعاد يظل.", rcType: "اكتب «go» عشان تبدأ", rcStart: "ابدأ إعادة التدوير", rcUpdate: "احفظ التعديلات", rcStarting: "قاعد أبلغ Zernio…", rcStarted: "إعادة التدوير شغالة في Zernio", rcCheck: "انحفظ، بس Zernio يبيّن شي ثاني. شيّك البوست.", rcStop: "وقّف إعادة التدوير", rcStopped: "وقفت إعادة التدوير", rcNext: "الجاية", rcMade: "{a} انعادت", rcMadeOf: "{a} من {b} انعادت", npTextPost: "بوست نص", npTextHint: "ما عندك صور أو فيديو؟ اكتب الكابشن بس: يصير بوست نص لـ LinkedIn وFacebook. تقدر تخليه تصويت أو إعادة نشر في LinkedIn بالخطوة 2.", liKind: "نوع البوست", liPost: "بوست عادي", liPoll: "تصويت", liRepost: "إعادة نشر", liPostHint: "الكابشن مع الصور أو الفيديو أو الـ PDF، مثل العادة.", liPostTextHint: "الكابشن كبوست نص. أو خلّه تصويت أو إعادة نشر.", liNoMedia: "التصويت وإعادة النشر في LinkedIn ما ينفع معاهم صور أو فيديو أو PDF. شيل الملفات، أو اختار بوست عادي.", liUrl: "رابط بوست LinkedIn اللي تبي تعيد نشره", liRepostHint: "الكابشن مالك يطلع كتعليقك فوق البوست الأصلي. خذ الرابط من قائمة ··· في البوست ← Copy link to post.", liQ: "السؤال", liQPh: "اسأل شي يجاوبون عليه بضغطة وحدة", liOpts: "الخيارات (من 2 إلى 4)", liOptPh: "خيار {n}", liAddOpt: "أضف خيار", liDur: "مفتوح لمدة", liD1: "يوم", liD3: "3 أيام", liD7: "أسبوع", liD14: "أسبوعين", liPreview: "معاينة", liPvFoot: "تصويت · مفتوح {d}", liPollHint: "الكابشن يطلع فوق التصويت. التصويت بس في LinkedIn؛ وFacebook (إذا شغّال) ياخذ الكابشن كبوست نص.", npDrop: "ما في شي للحين. اسحب الملفات هني أو استخدم الأزرار فوق.", npSingle: "صورة وحدة", npCarousel: "كاروسيل · {n} شرائح", npReel: "ريل",
      npEarlier: "قدّمها", npLater: "أخّرها", npName: "اسم البوست", npWhere: "ينحفظ في {f}", npCap: "الكابشن",
      npCapPh: "اختياري. خله فاضي وPIX يكتبه بأسلوبك.", npCapHint: "إذا فيه كابشن البوست ينفتح على طول، وإذا لا PIX يكتبه أول.",
      npCreateOpen: "سوّ البوست", npCreateClaude: "سوّ البوست · PIX يكتب الكابشن", npCreating: "قاعد يسوي…", npUploading: "قاعد يرفع {i} من {n}…",
      npBadFile: "استخدم صور (JPG, PNG, WEBP) أو فيديو (MP4, MOV) أو PDF أو ملف مضغوط (.zip, .7z, .rar, .tar.gz).", npMineHint: "اضغط الصور بالترتيب اللي تبيه",
      npOpened: "انفتح البوست: {f}", npClaudeWrites: "المجلد {f} جاهز. PIX قاعد يكتب الكابشن…", npUseFolder: "استخدم هالمجلد",
      npChat: "تقدر بعد تقول لPIX بالمحادثة، مثلاً: «سوّ بوست من my-posts/robot».", npOrType: "أو اكتب مسار المجلد:",
      imgTitle: "سوّ صورة", imgSub: "اوصفها، وإذا تبي حط صور ترشدها، واضغط سوّ. الصور تبقى بجهازك لين تضيفها لبوست.",
      jobsTitle: "الشغل بالخلفية", jobsSub: "شنو قاعد يشتغل ورا الكواليس، ووين وصل.", jobsRunning: "{n} شغّال",
      jobsDoneShort: "خلص", jobsNone: "ما في شي شغّال الحين. الصور، النشر، رفع الملفات، فحص المفاتيح وتحديث Zernio يطلعون هني وهم يشتغلون.",
      jobsFailed: "ما كمل", jobsLost: "وقف", jobsWorking: "يشتغل…", jobsFinished: "خلص",
      jobsWaiting: "ينتظر", jobsWaitingN: "{n} ينتظر Claude Code", jobsWaitStep: "Claude Code مو قاعد يسمع. افتحه واكتب ‎/200bps-publish. ملاحظتك محفوظة وPIX ياخذها وقتها.",
      jobsBusyStep: "PIX مشغول بشغلة طويلة. ملاحظتك محفوظة ودورها الجاي؛ ما يضيع شي.", jobsWaitingBusy: "{n} ينتظر PIX", jobsTimeout: "طوّلت وايد، فتوقفت بروحها. جرّب مرة ثانية.", jobsLeft: "توقف بروحها بعد {t}", jobsLow: "أولوية منخفضة", jobsLowTip: "تشتغل ورا أي شي تضغطه: تنتظر لين يخلص طلبك مع Zernio.",
      jk_image: "صنع صور", jk_publish: "نشر البوست", jk_batch: "جدولة بوستات", jk_upload: "إضافة ملف", jk_keytest: "فحص مفتاح",
      jk_sync: "تحديث من Zernio", jk_newpost: "مجلد بوست جديد", jk_claude: "طلب لـPIX",
      imgShort: "صورة", imgOpen: "سوّ صورة", imgNoKey: "أضف مفتاح OpenAI عشان تسوي صور", imgNoKeyHint: "الصقه تحت واضغط حفظ. ينختبر على طول.",
      imgStep1: "اوصف الصورة", imgPh: "مثلاً: طيارة ورق لونها ليموني على مكتب غامق، إضاءة ناعمة، بسيطة، وفي مكان للعنوان فوق",
      dockKey: "N", dockHint: "رسالة لـPIX (N) · اسحب من PIX عشان تأشّر على أي شي · اسحب ملفات لأي مكان عشان ترسلها", dropTitle: "أفلت الملفات عشان ترسلها لـPIX", dropHint: "صور، فيديو، PDF أو ملف مضغوط. تنضاف لرسالتك.",
      attach: "أرفق", attachHint: "صور، فيديو، PDF أو ملف مضغوط. أو الصقها أو اسحبها هني.", attUploading: "قاعد يضيف {n}…", attWord: "مرفقات",
      chatStop: "وقّف", chatStopped: "توقّفت", jobsStop: "وقّف", jobsStopped: "توقّف", jobsStopDone: "توقّف", jobsStopNo: "هذي ما تتوقف",
      ibxIgnore: "تجاهل", ibxIgnored: "انتجاهل", ibxUndo: "تراجع", ibxIgnoreAll: "تجاهل الكل ({n})", ibxIgnoreAllQ: "تتجاهل {n} تعليق ينتظر؟ تنتقل لـ«انتهت». ما ينشر ولا ينحذف شي.", "ibxSt_ignored": "انتجاهل",
      hvTyp: "{l} مقارنة بساعة عادية · {n} بوستات", hvGood: "وقت حلو", hvOk: "وقت عادي", hvBad: "وقت ضعيف", hvNone: "ما في بيانات", hvKinds: "حسب النوع", hvNets: "حسب المنصة", kCarousel: "كاروسيل", kReel: "فيديو", kPost: "صورة",
      ptTitle: "انشر على", ptHint: "اضغط على منصة عشان تشغّلها أو تطفيها لهالبوست.", ptLocked: "صار في Zernio: اضغط عشان تغيّر منصاته.", ptSaved: "انحدّثت المنصات", ptKeep: "خلّ منصة وحدة شغّالة على الأقل.", ptCant: "ما تعرض هالبوست",
      pdK_reach: "الوصول", pdK_views: "المشاهدات", pdK_likes: "لايك", pdK_comments: "تعليق", pdK_shares: "مشاركة", pdK_saves: "حفظ", pdK_follows: "متابعة", pdStats: "النتايج", pdComments: "{n} تعليق", pdOpenInbox: "شوفها في الرسائل", pdPlay: "شغّل بالصوت",
      hiBest: "أفضل ساعة: {slot} · {lift} مقارنة بمعدلك · {n} بوستات · ثقة {conf}", hiHour: "أثبت ساعة على مدار الأسبوع: {h} · {n} بوستات · {lift}",
      hiRead: "أشّر على أي ساعة عشان تشوف أرقامها. اضغط عشان تخطط بوست فيها.", hrEmpty: "{slot}: ما نشرت بهالساعة للحين، فما في بيانات. اضغط عشان تخطط واحد.",
      hrLine: "{slot} · معدل {avg} تفاعل للبوست · {n} بوستات · {lift} مقارنة بمعدلك · ثقة {conf}", hrSched: "{k} مجدول هني",
      keyEmpty: "ما في بوستات", heatScale: "التفاعل للبوست", heatMore: "تفاصيل أكثر: أفضل وقت لكل يوم وساعات جمهورك",
      passSum: "{n} فحص نجح", passShow: "اعرض", passHide: "اخفِ", kbTabs: "الأزرار 1-6 تبدّل التبويبات",
      engOpenAI: "صورة OpenAI", engOpenAISub: "صور ورسومات يرسمها gpt-image. تستهلك رصيد OpenAI.",
      engClaude: "PIX يصممها", engClaudeSub: "كتابة وتصاميم، سلايدات كاروسيل، اقتباسات، رسوم بيانية. تنبني بالكود بنفس مقاس البوست. ببلاش.",
      shapeStory: "ستوري", qDesign: "تصميم", clGo: "خل PIX يصممها", clGoEdit: "خل PIX يعدّلها",
      clWaiting: "PIX قاعد يصمم…", clWaitHint: "بتطلع هني أول ما تخلص. لازم Claude Code يكون مفتوح (/200bps-publish).",
      clReady: "تصاميم PIX جاهزة", clChange: "خل PIX يعدّلها", clEditing: "تعديل تصميم PIX. قول شنو يتغيّر:",
      clCancelEdit: "إلغاء", clShapeHint: "تنرسم بمقاس {w}×{h}، نفس اللي تعرضه المنصة.", clNoKeyOk: "تصاميم PIX ما تحتاج مفتاح OpenAI.",
      nmTitle: "جديد من OpenAI", nmTry: "جرّبه", nmDefault: "خله الافتراضي", nmGotIt: "تمام",
      mdChecked: "آخر فحص للموديلات {t}", mdCheckNow: "افحص الحين", mdChecking: "قاعد يفحص…", mdNever: "للحين لا", mdFound: "لقينا {n} موديل جديد", mdNone: "ما في موديلات جديدة",
      tkFollowers: "متابع", tkStreak: "يوم متواصل", tkReach: "الوصول · 7 أيام", tkEng: "التفاعل · 7 أيام", tkFollows: "متابعين جدد · 7 أيام", tkScore: "تقييم البوست", tkBest: "أفضل وقت مقارنة بمعدلك",
      imgAsk: "خل PIX يحسّنه", imgAsking: "PIX قاعد يكتب وصف أحسن… بيطلع هني.", imgSuggested: "اقتراح PIX", imgUseIt: "استخدم هالوصف",
      imgAskNeed: "اكتب كم كلمة أول، وPIX يحولها لوصف كامل.", imgSugArrived: "وصف PIX جاهز",
      imgStep2: "صور مرشدة", imgDrop: "اسحب أو الصق الصور هني، أو اضغط عشان تختار. الصورة الجديدة بتمشي على أسلوبها أو الأشخاص أو المنتجات اللي فيها.",
      imgFromPc: "من الجهاز", imgFromPost: "من هالبوست", imgFromMine: "من صوري", imgPickHint: "اضغط على الصور عشان تضيفها أو تشيلها", imgPickDone: "تم",
      imgStep3: "الخيارات", imgShape: "الشكل", shapeSquare: "مربع", shapeTall: "طولي", shapeWide: "عرضي",
      shapeHint_square: "مربع: فيد إنستقرام والكاروسيل", shapeHint_tall: "طولي: الستوري وكفر الريل", shapeHint_wide: "عرضي: لينكدإن والبنرات", shapeHint_auto: "شكل تلقائي",
      imgQuality: "الجودة", qDraft: "مسودة", qStandard: "عادية", qBest: "أفضل", qHint_draft: "المسودة أسرع وأرخص، حلوة للتجربة", qHint_standard: "العادية تناسب أغلب البوستات", qHint_best: "الأفضل تاخذ وقت أطول وتكلف أكثر",
      imgCount: "كم وحدة", ivOpen: "شوفها هني", ivTitle: "عارض الصور", ivAll: "كل الصور", ivSlide: "شريحة", ivDownload: "نزّلها", ivKeys: "← → أو عجلة الماوس عشان تقلّب · اسحب بالجوال · اضغط صورة مصغّرة · Esc للإغلاق", ivKeys1: "Esc للإغلاق", projSaveAll: "احفظهم كلهم كمشروع…", projSave: "احفظ كمشروع…", projLoose: "احفظ كل وحدة بمجلد…", projSelect: "اختيار", projPicked: "اخترت {n} (بهالترتيب)", projPickHint: "اضغط على الصور عشان تختارها؛ ترتيب ضغطك هو ترتيب الحفظ.", projClear: "امسح", projTitle: "احفظ {n} صورة مع بعض", projSub: "تنسخ بالترتيب (01، 02 …) بمجلد واحد، ومعاها project.json فيه الأوصاف. وصورك تبقى هني بعد.", projName: "اسم المشروع", projNamePh: "مثلاً كاروسيل أخبار الذكاء، أسبوع 45", projNew: "مشروع جديد (في my-projects)", projExisting: "أضفها لمشروع", projPick: "مشروع جديد بأي مكان بجهازي…", projSaveGo: "احفظ", projSaving: "قاعد يحفظ…", projSaved: "انحفظت {n} صورة", projAsPost: "سوّ منها بوست الحين، أو بعدين: بوست جديد ← مجلد بوست ← اختار هالمجلد بالضبط.", projOnePost: "سوّ منها بوست", projPickHint2: "اختار مجلد فاضي (أو سوّ واحد من النافذة) وتنحفظ فيه على طول. والمجلد اللي فيه ملفات ينسوى داخله مجلد مشروع جديد.", projNeedName: "عط المشروع اسم.", imgCountTries: "كم محاولة", imgCountSlides: "كم شريحة", imgCountVersions: "كم نسخة", imgKind: "سوّ", kindSingle: "صورة وحدة", kindCarousel: "كاروسيل", nImages: "{n} صورة", nSlides: "{n} شرائح", nCustomBtn: "أي عدد", nCustom: "العدد", nMax: "لين {max}", nPromptBtn: "مثل ما كتبت", nAutoBtn: "المقترح", nFound: "كتبت إنك تبي {x}.", nNotFound: "ما في رقم بالوصف للحين (مثلاً «٦ شرائح» أو «شريحة ١: … شريحة ٢: …»)، فبنسوي وحدة.", nPixImages: "PIX يقرر العدد من فكرتك (لين {max}) ويقولك ليش.", nPixSlides: "PIX يقرر كم شريحة تحتاج القصة (لين {max}) ويقولك ليش.", nRecFound: "المقترح: {x}، مثل ما كتبت.", nRecCar: "المقترح: {x} (غلاف، ٣ نقاط، وشريحة ختام). اكتب «شريحة ١: … شريحة ٢: …» إذا تبي ترتيبك.", nRecQ_draft: "المقترح: {x}. المسودة رخيصة، فمحاولات أكثر تختار منها.", nRecQ_standard: "المقترح: {x}، تكفي تختار منها بدون رصيد واجد.", nRecQ_best: "المقترح: {x}. الجودة الأفضل أغلى لكل صورة.", nCost: "{n} صور، كل وحدة تاخذ من رصيد OpenAI. تنسوى ٤ ٤.", imgMakingCar: "قاعد يسوي كاروسيل من {n} شرائح…", imgNewCar: "كاروسيل جديد · {n} شرائح", imgCarPost: "سوّ بوست كاروسيل ({n} شرائح)", imgModel: "الموديل", imgModelsMain: "الموديلات", imgModelsPinned: "نسخ ثابتة (النتيجة ما تتغير)", imgMakeDefault: "خلها الإعدادات الافتراضية", imgDefSaved: "انحفظت كافتراضي",
      imgDefModel: "موديل الصور", imgGo: "سوّ الصورة", imgGoRefs: "سوّ الصورة من {n} صورة مرشدة", imgMaking: "قاعد يسوي…", imgMakingN: "قاعد يسوي {n}…",
      imgNeedPrompt: "اوصف الصورة أول.", imgWhere: "Ctrl+Enter بعد يسويها. الصور تنحفظ في ‎.bps/images‎ بهالمجلد.",
      imgNew: "توها انسوت", imgMine: "صورك", imgNone: "ما في صور للحين. أول وحدة بتطلع هني.", imgGuides: "مرشدة",
      imgAddPost: "أضفها للبوست", imgEdit: "عدّل", imgEditHint: "عدّل هالصورة: اكتب شنو يتغيّر، والباقي يبقى", imgSaveAs: "احفظ باسم…", imgSaveAsHint: "اختار وين تحفظها من مدير الملفات", imgSavedAs: "انحفظت: {f}", imgEditing: "قاعد تعدّل هالصورة", imgEditCancel: "وقّف التعديل", imgEditStep: "شنو يتغيّر؟", imgEditPh: "مثلاً: خل الخلفية بيضا، شيل الكتابة، حط كوب أخضر ليموني على المكتب", imgEditGo: "سوّ النسخة المعدّلة", imgEditPc: "عدّل صورة من جهازك", annHint: "اختار أداة، علّم على الصورة، واكتب ملاحظة لكل علامة. حط قد ما تبي.", annToolMark: "دبوس / مربع", annToolMarkHint: "اضغط عشان تحط ملاحظة، اسحب عشان ترسم مربع", annToolPaint: "لوّن", annToolPaintHint: "لوّن على المكان اللي تبيه يتغيّر بالضبط", annToolLasso: "حوّط", annToolLassoHint: "ارسم دايرة حول الشي اللي يتغيّر", annSize: "الفرشاة", annNote: "شنو يتغيّر هني؟", annGeneral: "شي ثاني؟ (اختياري)", annMaskOn: "غيّر بس الأماكن المحددة", annMaskHint: "كل شي برا علاماتك يبقى مثل ما هو بالضبط", annKeeping: "قاعد نثبّت كل شي برا علاماتك…", annKeptHint: "بس الأماكن اللي علّمتها تغيّرت؛ الباقي هو الأصلي بدون أي تغيير.", annNeedNote: "اكتب ملاحظة للعلامة {n}.", annNeed: "حدد مكان على الصورة أو اكتب شنو يتغيّر.", annNone: "ما في علامات للحين. اضغط على الصورة.", annClear: "امسح العلامات", annResult: "النسخة المعدّلة", annResultHint: "انحفظت في صوري. اضغط عدّل عليها عشان تكمل تغيّر فيها.", annWorking: "OpenAI قاعد يعدّل صورتك…", annExit: "اطلع من ملء الشاشة", imgEditKeep: "الأصلية ما تتغيّر؛ التعديل يطلع صورة جديدة.", imgEditNeed: "اكتب شنو يتغيّر.", npCreateImg: "سوّ صورة", npCreateImgHint: "توصفها والذكاء يرسمها", imgToNP: "أضفها للبوست الجديد", imgNoPicker: "ما في نافذة مدير ملفات على هالجهاز؛ اكتب المجلد بدالها.", imgSaveFolder: "احفظ بمجلد", imgUseGuide: "استخدمها كمرشدة", imgUseGuideHint: "أضف هالصورة كمرشدة للصورة الجاية",
      imgAgain: "مرة ثانية", imgAgainHint: "عبّي نفس الوصف والإعدادات", imgAddedGuide: "انضافت كصورة مرشدة",
      imgBadFile: "استخدم صور PNG أو JPG أو WEBP.", imgMaxRefs: "لين {n} صور مرشدة.", imgTooBig: "الصورة أكبر من 20 ميقا.",
      imgDone: "{n} صورة جاهزة في {s} ثانية", imgFolderAsk: "تحفظها بأي مجلد؟ (داخل هالمجلد، وينسوى إذا مو موجود)",
      imgAddedPost: "انضافت للبوست باسم {f}", imgSavedTo: "انحفظت في {f}", imgDelConfirm: "تحذف هالصورة؟ (تروح لـ ‎.bps/trash‎)",
      keyNamePh: "مثلاً MY_SERVICE_API_KEY", keyValuePh: "الصق المفتاح هني", keyFor: "مفتاح لـ:", keyOther: "غيره…",
      keyWillBe: "بينحفظ باسم {n}.", keyGuessed: "(عرفناه من شكل المفتاح)", keyNeedName: "اختار OpenAI / Anthropic فوق، أو اكتب اسم.",
      keySavedAs: "✓ انحفظ باسم {n}", keySavedBad: "انحفظ باسم {n}، بس الاختبار فشل:", keyNoServer: "ما قدرنا نوصل لسيرفر اللوحة. للحين شغّال؟",
      keyConnected: "متصل", modelsWord: "موديل", notSet: "مو مضاف", untested: "ما انختبر", keyFailed: "فشل", testing: "قاعد يختبر…", tested: "انختبر",
      showModels: "الموديلات", showAccounts: "الحسابات", modelsNone: "ما في قائمة للحين. اضغط اختبار.", modelsFilter: "دوّر موديل…", modelsNoMatch: "ما في شي يطابق.",
      modelsImageOk: "هالمفتاح يقدر يولّد صور ({n} موديل صور).", modelsNoImage: "ما في موديلات صور على هالمفتاح. يمكن تحتاج توثيق منظمتك في OpenAI.",
      kind_all: "الكل", kind_image: "صور", kind_text: "نص", kind_video: "فيديو", kind_audio: "صوت", kind_embedding: "Embedding", kind_moderation: "فلترة", kind_account: "حساب",
      step1: "الخطوة 1 من الإعداد", connectTitle: "اربط Zernio", connectHint: "الصق مفتاح Zernio هني عشان تربط Instagram وLinkedIn. لا تلصقه بالمحادثة.",
      connect1: "سجّل دخول في", connect2: "افتح Settings ← API keys وسوّ مفتاح.", connect3: "الصقه تحت واضغط حفظ. بنختبره على طول.", zernioKey: "مفتاح Zernio",
      back: "رجوع", changes: "التغييرات", undo: "تراجع", undone: "تم التراجع", saved: "انحفظ", revert: "استرجاع", reverted: "تم الاسترجاع",
      viaYou: "أنت، هني", viaChat: "أنت، بالمحادثة", liveNoRevert: "البوست مجدول أو منشور. اطلب من PIX يغيّره.",
      ch_captions: "الكابشن", ch_schedule: "الوقت", ch_cover: "الغلاف", ch_dm: "الهدية", ch_settings: "الإعدادات", ch_platforms: "المنصات",
      gsHow: "شلون تشتغل", gsWhen: "متى تبدأ", gsWhenText: "الحفظ ما يسوي شي للحين. الهدية تشتغل مع البوست نفسه، لما تنشره أو تجدوله (لما تكتب go). تشتغل على Instagram بس؛ LinkedIn ما فيه رسائل خاصة.", gsNoIg: "هالبوست مو رايح Instagram، فالهدية ما راح تشتغل.", gsMatch: "أي تعليق فيه الكلمة ينحسب، كابيتال أو سمول، وحتى لو فيه غلطة إملائية بسيطة.", gsSentence: "لما أحد يعلّق «{k}» على هالبوست، توصله رسالتك بالخاص{l}{g}.", gsWithLink: " مع زر لرابطك", gsGated: "، بس بعد ما يتابعك", gs1: "1 · يعلّق", gs2: "2 · ترد عليه تحت", gs3: "3 · يتابعك أول", gs4: "4 · توصله الهدية", gs3Not: "إذا ضغط قبل لا يتابع:", gsSomeone: "أحد", gsYou: "أنت", gsInDm: "بالخاص", gsOnPost: "على بوستك", gsGateMsg: "رسالة للي ما يتابعونك للحين", gsGateBtn: "الزر اللي يطلع لهم", gsNotMsg: "إذا ضغط قبل لا يتابع", gsEditGate: "غيّر هالرسايل", gsDefGate: "تابع الحساب أول، وبعدين اضغط الزر.", gsDefBtn: "تابعتك", gsDefNot: "شكلك للحين ما تابعت. تابع، وبعدين اضغط مرة ثانية.", gsStep1: "الكلمة اللي يعلقونها", gsStep2: "رسالتك بالخاص", gsStep3: "خيارات", gsOffHint: "مطفي: ما يصير شي لما الناس يعلقون.", giftTitle: "هدية بالخاص لهالبوست", giftHint: "اللي يكتب الكلمة بالتعليقات يوصله هديتك بالخاص. ما تشتغل إلا بعد النشر وموافقتك.",
      giftOn: "شغّال", giftOff: "مطفي", giftKeyword: "الكلمة اللي يكتبونها", giftMessage: "رسالة الخاص", giftMsgPh: "هذي هديتك…",
      giftLink: "رابط (اختياري)", giftBtn: "نص الزر", giftBtnPh: "خذها", giftGate: "لازم يتابعونك أول", giftReply: "رد عام (اختياري)",
      giftReplyPh: "أرسلتها لك بالخاص", save: "حفظ", giftSavedOn: "الهدية شغّالة", giftSavedOff: "الهدية مطفية",
      peakByDay: "أفضل الأوقات لكل يوم", peakHint: "من بوستاتك أنت. الزيادة = التفاعل مقارنة بمعدلك. n = عدد البوستات.",
      day: "اليوم", peak1: "الأفضل", peak2: "الثاني", postsThatDay: "البوستات", conf_high: "عالية", conf_medium: "متوسطة", conf_low: "قليلة",
      confHint: "الثقة: عالية = 5+ بوستات، متوسطة = 3-4، قليلة = أقل من 3", audClocks: "ساعات جمهورك", bestLocal: "أفضل وقت بتوقيتهم:",
      audOk: "{p}% من جمهورك على نفس توقيتك.", evPosts: "مبني على {n} من بوستاتك", vsAvg: "مقارنة بمعدلك", localFor: "بتوقيتهم:",
      tabPlan: "الخطة", planHint: "اضغط على يوم أو ساعة عشان تجدول أو تنقل أو تخطط بوست.", settings: "الإعدادات", close: "إغلاق", prefs: "التفضيلات",
      language: "اللغة", timeFormat: "صيغة الوقت", theme: "المظهر", version: "الإصدار", cmdShort: "بحث", navigate: "تنقّل", run: "تنفيذ",
      jTitle: "مسار البوست", jCheck: "فحص", jCover: "غلاف", jTime: "وقت", jGift: "هدية", jGo: "نشر", jToFix: "للتصحيح", jAllGood: "كله تمام",
      jSet: "جاهز", jNeeded: "مطلوب", jPick: "اختار وقت", jOptional: "اختياري", jScheduled: "مجدول", jTypeGo: "اكتب go", jLast: "آخر خطوة",
      jNext: "التالي", jAllDone: "خلصنا", jCoverNote: "سوّ خيارات غلاف لهالريل (لقطات وتصميم).",
      jGiftNote: "اسألني إذا أبي أضيف هدية بالخاص لهالبوست.", jGoNote: "أنا جاهز. اطلب مني النشر (بكتب go).",
      cNext: "سوّ الخطوة الجاية", cFix: "صحّح الفحوصات", cCover: "اختار غلاف", cTime: "اختار وقت", cGift: "أضف هدية بالخاص", cGo: "انشر (اكتب go)",
      cTheme: "بدّل فاتح / داكن", cClock: "بدّل 12 / 24 ساعة", cLang: "بدّل اللغة", cPh: "اكتب أمر… (غلاف، تصحيح، وقت)", noMatch: "ما في نتيجة",
      clickToFix: "اضغط عشان تطلب تصحيح من PIX", fixIt: "صحّح", fixAsked: "انطلب", fixKicker: "صحّح هذا الفحص", fixNotePh: "مثلاً: خل نفس أسلوبي، غيّر أول سطر بس",
      fixHow: "PIX بيكتب تصحيح ويوريك قبل وبعد. تقدر توافق، تعدّل، أو ترفض.", askFix: "اطلب تصحيح من PIX",
      fixSent: "PIX قاعد يكتب التصحيح", listening: "PIX يسمعك", away: "Claude Code مسكّر", working: "PIX قاعد يشتغل",
      workingHint: "Claude Code مفتوح ومشغول بطلب. الطلبات الجديدة يشوفها أول ما يخلص.",
      claudeSays: "PIX يقول", chatReplyPh: "اكتب ردك…", chatAnswer: "ردك", chatReplyOpt: "رد (اختياري)", gotIt: "تمام", chatOpen: "افتح المحادثة",
      chatTitle: "محادثة مع PIX", chatHint: "اسأل، عط تعليمات، أو رد على PIX. ردوده تطلع هني وكنافذة منبثقة.", chatEmpty: "ما فيه رسائل للحين. اكتب أول وحدة تحت.",
      chatYou: "أنت", chatSeen: "✓ وصلت PIX", chatWaiting: "ينتظر PIX…", chatWorking: "قاعد يشتغل: {s}", chatWorkingNo: "قاعد يشتغل عليها…", chatDone: "✓ خلصت", chatFailed: "✗ ما قدر يسويها", chatHandled: "✓ انتهت", chatResult: "النتيجة", ntDone: "PIX خلّص", ntFailed: "PIX ما قدر يسويها", ntView: "شوف", ntYour: "ملاحظتك", ntUpdated: "اللوحة محدّثة.", actTitle: "النشاط", actHint: "ملاحظاتك وطلباتك لـPIX، وشنو صار فيها.", actAll: "الكل", actOpen: "قيد الشغل", actDone: "خلصت", actFailed: "ما قدر", actEmpty: "ما في شي للحين. أرسل ملاحظة لـPIX.", actNew: "جديد", actOpenChat: "افتح في المحادثة",
      listeningHint: "أي طلب من هالصفحة يوصل لـPIX فوراً.", awayHint: "Claude Code مو شغّال. طلباتك محفوظة وتنتظر لين تفتح Claude Code هني وتشغّل /200bps-publish.",
      dayHint: "اضغط، أو اضغط مرتين، أو كليك يمين", dayPast: "يوم سابق", dayPlan: "خطط لهاليوم", dayPublished: "منشور", dayScheduled: "مجدول",
      dayNothing: "ما انتشر شي هاليوم.", getReport: "التقرير الكامل", pickTime: "اختار الوقت", anyHour: "أي ساعة…", pickHour: "اختار الوقت أول.",
      choosePost: "اختار بوست مجدول", chooseIdea: "اختار فكرة", dayIdea: "خطط بوست من فكرة", dayIdeaBtn: "خل PIX يكتبه",
      keySched: "بوست مجدول", keyPlan: "هذا البوست", keyClick: "اضغط على أي خانة للجدولة", slotKicker: "خانة وقت", ofBest: "من أفضل خانة",
      noHistory: "ما في بيانات", nextOn: "القادم:", slotPlan: "جدول هذا البوست هني", slotPlanBtn: "استخدم هالوقت", slotPlanned: "تمت الجدولة. اكتب go للنشر.",
      slotNoPlan: "ما في بوست غير منشور.", slotMove: "انقل بوست مجدول لهني", slotMoveBtn: "اطلب من PIX ينقله", slotNoSched: "ما في بوستات مجدولة.",
      slotAssign: "خصص مجلد بوست لهالوقت", slotAssignBtn: "أرسل لـPIX", slotQueued: "وصلت لـPIX", slotNeedFolder: "اكتب مجلد البوست أول.", slotUseHint: "ولو تبي تجدول البوست المفتوح الحين، اضغط «{b}».", toDark: "الوضع الداكن", toLight: "الوضع الفاتح",
      low: "قليل", high: "عالي", bestSlot: "أفضل وقت", best: "الأفضل", second: "الثاني", third: "الثالث",
      cover: "الغلاف", gridView: "عرض الشبكة", noCover: "ما في غلاف للحين", candidates: "الخيارات", noCands: "اطلب من PIX لقطات أو تصميم.",
      needsYou: "PIX يحتاج قرارك", later: "بعدين", send: "إرسال", anythingElse: "أي شي ثاني؟", notePh: "اختياري: تعليمات إضافية لـPIX",
      typeAnswer: "اكتب جوابك", orType: "أو اكتب جوابك", yourAnswer: "جوابك", pickOne: "اختار خيار أو اكتب جواب.",
      sent: "وصلت لـPIX", decisionWaiting: "قرار واحد ينتظرك", publishNow: "انشر", typeGo: "اكتب «{w}» للتأكيد",
      before: "قبل", after: "بعد", approve: "موافق", reject: "رفض", edit: "تعديل", saveEdit: "استخدم تعديلي",
      noteFab: "رسالة لـPIX", noteShort: "رسالة", noteKicker: "رسالة", noteTitle: "رسالة لـPIX", noteHint: "أي شي تبي PIX يغيّره أو يعرفه. بيقراه قبل الخطوة الجاية.",
      notePh2: "مثلاً: استخدم اللقطة 4، قصّر العنوان، انشر على LinkedIn بعد", enterHint: "Enter يرسل · Shift+Enter أو Ctrl+Enter لسطر جديد", noteSent: "وصلت الرسالة", cancel: "إلغاء",
      tabAbout: "عن الأداة", aboutKicker: "عن هذي الأداة", aboutTitle: "200BPS.ai | Publish",
      aboutMade: "صممها ناصر الأستاذ بأسلوب Vibe Coding مع Claude Code.",
      aboutWhat: "تفحص البوست، وتلقى أفضل وقت للنشر من بياناتك أنت، وتنشر على Instagram وLinkedIn. وما ينشر أي شي إلا بموافقتك.",
      aboutFree: "مجانية بالكامل. شاركها مع أي أحد.", aboutHow: "شلون تستخدمها",
      aboutStep1: "حط الكابشن والصور أو الفيديو في مجلد واحد.",
      aboutStep2: "في Claude Code اكتب ‎/200bps-publish‎ واسم المجلد.",
      aboutStep3: "راجع كل شي هني، وبعدين اكتب «go» في Claude Code.",
      aboutContactTitle: "عندك فكرة أو مشروع AI؟", aboutContact: "تواصل معي. أساعد الأفراد والفرق يتعلمون الـAI ويبنون فيه.",
      aboutRole: "مؤسس 200BPS.ai · الكويت", aboutName: "ناصر الأستاذ",
      ages: "العمر", gender: "الجنس", cities: "أكثر المدن", countries: "أكثر الدول", male: "ذكور", female: "إناث", unknown: "غير محدد",
      milestone: "وصلت لإنجاز جديد", days: ["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],
      daysN: "{n} يوم", followGated: "للمتابعين بس", iceBreakers: "أسئلة البداية", postWord: "بوست", trialShort: "تجريبي",
      cvMonth: "شهر", cvWeek: "أسبوع", cvDay: "يوم", cvPrevWeek: "السابق", cvNextWeek: "التالي", mvTitle: "تنقل هالبوست؟", mvFrom: "من", mvTo: "إلى", mvType: "اكتب «move» عشان يتغيّر في Zernio", mvBtn: "انقله", mvDone: "انتقل إلى {t}", mvLocal: "المسودة انتقلت إلى {t}", mvNotAll: "Zernio خلّى الوقت القديم على: {p}. شيّك عليه في Zernio.", mvPast: "اختار وقت بعد 15 دقيقة على الأقل.", mvPick: "اليوم والوقت الجديد", edTitle: "عدّل الكابشن", edType: "اكتب «edit» عشان ينحفظ في Zernio", edBtn: "احفظ الكابشن", edDone: "الكابشن انحفظ في Zernio", slTitle: "جدول على {t}", slCurrent: "حط المسودة المفتوحة هني", slDrafts: "أو وحدة من مسوداتي", slNoDrafts: "ما في مسودات تنتظر.", slNew: "ابدأ بوست جديد لهالوقت", slIdea: "خل PIX يكتب واحد من فكرة", slIdeaSent: "انرسلت لـPIX: مسودة لـ{t}", slSet: "انجدول على {t}. انشره بـgo لما يجهز.", pdMove: "أعد الجدولة…", rsTitle: "أعد الجدولة", rsBtn: "غيّر الموعد", rsDate: "اليوم", rsTime: "الوقت", rsQuick: "اختيارات سريعة", rsDay: "+يوم", rsWeek: "+أسبوع", rsBestTip: "من أفضل ساعاتك لهاليوم من الأسبوع، من نتايجك", rsLocal: "مسودة على هالجهاز: بس موعدها المخطط يتغير.", pdEdit: "عدّل الكابشن…", tgDrag: "اسحب بوست عشان تنقله · اضغط أو اسحب على وقت فاضي عشان تخطط واحد", tgNoChange: "البوستات المنشورة ما تنتقل ولا تتعدّل.", ibxAll: "الكل", ibxWaiting: "تنتظر", ibxDone: "انتهت", ibxReply: "رد", ibxGift: "أرسل الهدية", ibxPrivate: "رسالة خاصة", ibxHide: "اخفِ", ibxShow: "أظهر", ibxDelete: "احذف…", ibxOpenPost: "افتح البوست", ibxOnPost: "على", ibxReplyTo: "ردّ على {a}", ibxReplyToAny: "ردّ على تعليق", ibxSomeone: "شخص", ibxMore: "يعرض أحدث 2,000 تعليق على هالبوست.", ibxShowing: "معروض {n} من {t}", ibxShowMore: "اعرض {n} بعد", ibxGiftOf: "هدية هالبوست", ibxNoGift: "ما في هدية على هالبوست", ibxReplyPh: "اكتب ردك العام…", ibxSend: "أرسل الرد", ibxGiftHint: "توصله بالخاص. رسالة خاصة وحدة لكل تعليق، خلال 7 أيام من التعليق.", ibxAsButton: "أرسل الرابط كزر", ibxBtnWarn: "Instagram ممكن يرفض الأزرار للي ما يتابعونك، والمحاولة المرفوضة تستهلك الرسالة الوحيدة لهالتعليق. الرابط داخل النص يشتغل دايماً.", ibxConfirm: "أكّد: أرسل لـ@{a}", ibxSent: "انرسل الرد", ibxGiftSent: "انرسلت الهدية لـ@{a}", ibxHidden: "انخفى التعليق", ibxShown: "ظهر التعليق", ibxDelTitle: "تحذف هالتعليق؟", ibxDelType: "اكتب «delete» عشان ينشال من البوست (ما يرجع)", ibxDelBtn: "احذف التعليق", ibxDeleted: "انحذف التعليق", ibxSt_replied: "✓ انرد عليه", ibxSt_gift: "✓ انرسلت الهدية", "ibxSt_gift-used": "الهدية مستخدمة", "ibxSt_gift-unknown": "الهدية غالباً وصلت", ibxSt_deleted: "✓ انحذف", ibxSt_marked: "✓ تعلّمت منتهية", ibxSt_gated: "الهدية توصله لما يتابع", ibxSt_notfollower: "مو متابع · بدون هدية", "ibxSt_auto-sent": "✓ تلقائي: انرسلت الهدية", "ibxSt_auto-gated": "تلقائي: الهدية توصله لما يتابع", "ibxSt_auto-skipped": "تلقائي: الأتمتة تجاهلته", "ibxSt_auto-failed": "الهدية التلقائية فشلت", ibxAutoTip: "أتمتة الرسائل في Zernio تعاملت مع هالتعليق. ما عليك شي؛ انتقل لـ«انتهت» بروحه.", ibxAutoGatedTip: "Zernio أرسل له رسالة «تابع أول». لما يتابع ويضغط الزر، توصله الهدية بروحها.", ibxAutoFailTip: "الأتمتة حاولت وفشلت، عشان جذي يظل في «تنتظر». تقدر ترسل الهدية بنفسك إذا الرسالة الخاصة الوحيدة لهالتعليق ما انستخدمت.", ibxAutoUsed: "الرسالة الخاصة الوحيدة لهالتعليق انستخدمت، فما تقدر ترسل هدية يدوياً.", tdTitle: "{n} Trial Reels صار لها 3 أيام", tdTitle1: "Trial Reel صار له 3 أيام", tdHow: "إذا انستقرام ما نشره لمتابعينك للحين، افتحه بانستقرام ← ··· ← Share to followers. يحتفظ بمشاهداته ولايكاته وتعليقاته. ولا تطبيق يقدر يسوي هالخطوة عنك.", tdDays: "تجريبي من {n} أيام", tdDay1: "تجريبي من يوم", tdHours: "تجريبي من {n} ساعة", tdViews: "{n} مشاهدة", tdNoViews: "المشاهدات لسا ما وصلت",
      tgBtn: "خلّه ريل عادي", tgTitle: "خلّه ريل عادي", tgWhy: "انستقرام يخلي بس تطبيقه يحوّل الـTrial Reel اللي نازل إلى ريل عادي، فولا تطبيق يقدر يضغط هالزر عنك. عندك طريقتين:",
      tgRec: "ننصح فيها", tgWay1: "انشره من انستقرام", tgWay1Hint: "افتح الريل ← ··· ← Share to followers. يحتفظ بمشاهداته ولايكاته وتعليقاته.", tgWay1Done: "نشرته",
      tgWay2: "انشره مرة ثانية كريل عادي", tgWay2Hint: "بوست جديد بانستقرام بنفس الفيديو والـTrial مطفي. يبدأ من صفر مشاهدات، وانستقرام ممكن يعرض الفيديو المكرر لناس أقل. تختار اليوم والوقت وتكتب go.", tgWay2Btn: "اختار اليوم والوقت…",
      tgGone: "هالريل مو موجود بقائمة بوستاتك. حدّث من Zernio وجرّب مرة ثانية.", tlTitle: "نازلة الحين", tlHint: "الـTrial Reels مالتك آخر 30 يوم: كل واحد صار له جم يوم تجريبي، ومشاهداته.", tlNone: "ما في Trial Reels نازلة آخر 30 يوم.",
      tlShared: "انتشر للمتابعين", tlKept: "ظل تجريبي", tlAgain: "انتشر مرة ثانية كريل عادي", tlUndo: "غيّر", tdAgainOk: "تمام: انتشر مرة ثانية كريل عادي", tdUndoOk: "انمسح: PIX بيسألك مرة ثانية",
      cpNormal: "هالنسخة تنزل ريل عادي: الـTrial مطفي.",
      pfTab: "البروفايل", pfAccount: "الحساب", pfUpdated: "انقرا {t}", pfRefresh: "اقرا مرة ثانية", pfLoading: "قاعد يقرا بروفايلك…", pfPosts: "بوست معروض", pfOpenOn: "افتح في {net}",
      pfStories: "ستوريات نازلة الحين · {n}", pfNone: "ما في بوستات على هالحساب للحين.", pfMore: "حمّل بوستات أكثر",
      pfNote: "هذا اللي نازل على المنصة، الأحدث أول، ومعاه البوستات اللي نزلت من برّا هالتطبيق. ينقرا لما تفتحه وينحفظ 5 دقايق؛ و↻ يقراه مرة ثانية.",
      pfComments: "التعليقات", pfLikes: "لايك", pfViews: "مشاهدة", pfReach: "وصول", pfSaves: "حفظ", pfShares: "مشاركة", pfLike: "لايك", pfLiked: "سويت لايك", pfReply: "رد",
      pfHide: "اخفِ", pfShow: "اظهر", pfHidden: "انخفى التعليق", pfShown: "رجع التعليق يبين", pfHiddenTag: "مخفي", pfDelete: "احذف",
      pfNoComments: "ما في تعليقات للحين. تعليقك يقدر يكون الأول.", pfMoreOlder: "التعليقات الأقدم ما تبين هني. افتح البوست بالمنصة عشان تشوفها كلها.",
      pfCommentPh: "اكتب تعليق على بوستك…", pfReplyPh: "رد على {name}…", pfReplyingTo: "ترد على {name}", pfSendComment: "علّق", pfSendReply: "ارسل الرد",
      pfPublic: "عام: الكل يشوفه. ما ينرسل إلا لما تضغط الزر.", pfCommentSent: "نزل التعليق", pfReplySent: "انرسل الرد", pfDetails: "تفاصيل البوست", pfWatch: "شوفه في {net}",
      ixTab: "التفاعلات", ixAll: "الكل", ixMentions: "المنشن", ixCheck: "شيّك الحين", ixChecking: "قاعد يشيّك…", ixChecked: "تشيّك {t}",
      ixNote: "كل اللي سووه الناس، الأحدث أول: تعليقات، ردود، رسايل تنتظرك، ومنشن. ينقرا لما تفتح هالقائمة أو تضغط «شيّك الحين»، ومو بالخلفية أبداً.",
      ixNone: "ما في شي هني للحين.", ixNoMentions: "ما في منشن بآخر 7 أيام. منشن انستقرام يوصل بس للحسابات المربوطة عن طريق Facebook Login؛ ومنشن لينكدإن لصفحات الشركات.",
      ixNew: "جديد", ixMsg: "رسالة", ixMentioned: "سوّى لك منشن", ixCommented: "علّق", ixReplied: "رد داخل محادثة", ixMore: "اعرض {n} بعد",
      ixMentionNoText: "(المنصة ما عطت النص)", ixMentionTitle: "{name} سوّى لك منشن", ixMentionPh: "اكتب رد…", ixMentionOpenOnly: "هالمنشن ينرد عليه من المنصة نفسها.", ixOpenLink: "افتحه",
      dmUnsure: "قاعد يشوف منو كتب آخر شي…",
      dmTabC: "التعليقات", dmTabM: "الرسايل", dmUnreadN: "{n} مو مقروءة", dmAll: "الكل", dmOnlyUnread: "مو مقروءة", dmRefresh: "حدّث", dmNone: "ما في رسايل هني.", dmPick: "اختار محادثة عشان تقراها.",
      dmQuiet: "القراية هني خاصة: ما ينحط شي كمقروء، وما يشوفون «Seen» إلا إذا ضغطت «علّمها مقروءة».", dmSeen: "علّمها مقروءة", dmSeenTip: "راح يشوفون «Seen» بانستقرام.", dmSeenOk: "انحطت مقروءة",
      dmOpenIG: "افتحها بانستقرام ↗", dmYou: "أنت", dmAuto: "رد تلقائي", dmAttach: "مرفق", dmStory: "منشن أو رد على ستوري", dmEmptyMsg: "رسالة انستقرام ما يعرضها للتطبيقات (افتحها بانستقرام).", dmDeleted: "رسالة محذوفة",
      dmPh: "اكتب رد…", dmSend: "أرسل", dmSent: "انرسلت", dmAsk: "خل PIX يكتب رد", dmAsked: "انرسلت لـPIX: المسودة بتطلع بهالمربع", dmDraft: "مسودة PIX: عدّلها وبعدين أرسل", dmDraftDrop: "امسح المسودة",
      dmWinOpen: "تقدر ترد لمدة {t} بعد.", dmWinHuman: "آخر رسالة منهم صار لها أكثر من 24 ساعة. رد تكتبه هني بيدك يقدر ينرسل لمدة {t} بعد.", dmWinClosed: "انستقرام يسمح بالرد بس خلال 7 أيام من آخر رسالة منهم. لازم يراسلونك أول.",
      dmWinNone: "ما راسلوك بهالمحادثة، فولا تطبيق يقدر يراسلهم أول.", dmMore: "الرسايل الأقدم موجودة بانستقرام.", dmLoadMore: "اعرض محادثات أكثر", dmLoading: "يحمّل…", dmFollows: "يتابعك", dmHours: "{n} ساعة", dmDays: "{n} أيام", dmHasDraft: "مسودة",
      tdMore: "{n} غيرها بنافذة Trial Reels", stBtn: "ستوري…", stKicker: "ستوري", stTitle: "انشره كستوري", stWhat: "صورة أو فيديو البوست نفسه ينزل كستوري (24 ساعة)، ستوري لكل شريحة تأشّر عليها.",
      stSlides: "أي شرايح؟", stSlide: "شريحة {n}", stNets: "وين", stWhen: "متى", stWith: "مع البوست (+{n} دقايق)", stAt: "اختار وقت", stNow: "الحين", stTypeGo: "اكتب «go» عشان ينزل",
      stGo: "جدول {n} ستوري", stGo1: "جدول الستوري", stGoNow: "نزّل {n} ستوري الحين", stGoNow1: "نزّل الستوري الحين", stPick: "أشّر على شريحة وحدة على الأقل.", stPickNet: "أشّر على منصة وحدة على الأقل.",
      stDone: "انجدولت {n} ستوري", stDone1: "الستوري انجدول", stDoneNow: "انرسلت {n} ستوري", stDoneNow1: "الستوري انرسل", stNoGo: "{n} ما نزلت", stMade: "انسوّى من هالبوست قبل: {n}",
      stVideoLong: "الفيديو أطول من 60 ثانية ممكن ينرفض كستوري.", stFormat: "انستقرام: انشره كـ", stFmtPost: "بوست / Reel", stFmtStory: "ستوري",
      stFmtHint: "الستوري يظل 24 ساعة ويعرض الصورة أو الفيديو بس: بدون كابشن ولا أول تعليق ولا موقع. الستيكرات والـGIF والروابط والموسيقى تنضاف بس من تطبيق انستقرام.",
      stFmtPostHint: "بوست عادي: صورة أو كاروسيل أو Reel، مع الكابشن.", tdOpen: "افتحه بانستقرام ↗", tdShared: "نشرته", tdKeep: "خلّه تجريبي", tdSharedOk: "تمام: انتشر لمتابعينك", tdKeptOk: "تمام: يظل تجريبي", trialRemindPref: "ذكّرني بعد 3 أيام من نزول الـTrial Reel", ibxDraftAll: "✨ خل PIX يكتب الردود", ibxHideGifted: "اخفِ اللي وصلتهم الهدية ({n})", ibxShowGifted: "أظهر اللي وصلتهم الهدية ({n})", ibxGiftedHidden: "انخفى {n} تعليق وصلت أصحابها الهدية. ما تغيّر شي بانستقرام.", ibxGiftedShown: "رجع {n} تعليق وصلت أصحابها الهدية للقائمة.", ibxHideReplied: "اخفِ اللي رديت عليها ({n})", ibxShowReplied: "أظهر اللي رديت عليها ({n})", ibxRepliedHidden: "انخفى {n} تعليق رديت عليه. ما تغيّر شي بانستقرام.", ibxRepliedShown: "رجع {n} تعليق رديت عليه للقائمة.", ntAll: "كل المنصات", nwBtn: "المنصات…", nwKicker: "منصات هالبوست", nwHint: "شغّل أو طفّ كل منصة. البوست يظل مجدول على اللي تظل شغّالة.", nwHintLocal: "شغّل أو طفّ كل منصة لهالمسودة.", nwHintPub: "انشر خلاص. تقدر تشيله من منصة إذا المنصة تسمح.", nwType: "اكتب «edit» عشان يتغيّر في Zernio", nwSave: "احفظ المنصات", nwKeepOne: "خلّ منصة وحدة شغّالة على الأقل. عشان توقف البوست كله، استخدم «ألغِ».", nwSaved: "انحدّثت المنصات", nwCheck: "انحفظ، بس Zernio يبين شي مختلف. شيّك على البوست.", nwCant: "ما تعرض {k}", nwNotOn: "مو على هالبوست", nwRemove: "شيله من {p}…", nwRemoveTitle: "تشيله من {p}؟", nwRemoveHint: "البوست ينحذف من هالمنصة بس؛ والباقي يظل. ما يرجع.", nwTypeRemove: "اكتب «remove» عشان تأكد", nwRemoved: "انشال من {p}", nwAppOnly: "{p} ما يسمح للتطبيقات تحذف البوستات: احذفه من تطبيق {p}.", cpGift: "انسخ الهدية بعد («{k}»)", cpGiftHint: "نفس الكلمة والرسالة والرابط والرد، على النسخة. تشتغل لما تنزل النسخة.", cpGiftDone: "انسخت الهدية", dayOpen: "افتح هاليوم", buildWord: "بناء", cpCopy: "انسخ", cpCopied: "انسخ. اضغط يوم في الخطة، وبعدين «الصق هني» (أو أشّر على يوم واضغط Ctrl+V).", cpOnClip: "منسوخ:", cpHow: "اضغط يوم ← الصق هني · أو Ctrl+V على يوم", cpClear: "انسَ النسخة", cpKicker: "الصق نسخة", cpWhat: "نفس الصور أو الفيديو والمنصات والحسابات والإعدادات. اختار الوقت؛ وعدّل الكابشن إذا تبي.", cpWhatLocal: "مسودة جديدة على جهازك بنفس الملفات والإعدادات. ما يروح شي لـZernio لين تنشره بـgo.", cpWhen: "اليوم والوقت", cpNets: "المنصات", cpCaption: "الكابشن", cpSchedule: "جدوله", cpDraft: "احفظه مسودة في Zernio", cpTypeGo: "اكتب «go» عشان تجدول النسخة", cpPasteBtn: "جدول النسخة", cpDraftBtn: "احفظ المسودة", cpLocalBtn: "سوّ النسخة", cpPickNet: "اختار منصة وحدة على الأقل.", cpDone: "انجدولت النسخة على {t}", cpDoneDraft: "انحفظت النسخة مسودة في Zernio على {t}", cpDoneLocal: "انسوت النسخة كمسودة على {t}", cpPasteHere: "الصق هني", dayPosts: "بوستات هاليوم ({n})", tgAccounts: "انشر على هالحسابات", tgHint: "علّم كل حساب تبي البوست ينزل عليه. نفس الكابشن والإعدادات على كل واحد.", tgLocked: "هالبوست صار في Zernio؛ ما تقدر تغيّر حساباته الحين.", tgOne: "خلّ حساب واحد على الأقل.", tgSaved: "انحفظت الحسابات", vView: "شوفه", ntPickNet: "المنصة", ntConnect: "اربط حساب", ntAllAcc: "كل حسابات {p} ({n})", ntPin: "ثبّته فوق", ntUnpin: "شيل التثبيت", ntFind: "دوّر على حساب…", ntAccount: "الحساب", ntCh7: "7 أيام", ntCh30: "30 يوم", ntCompare: "الحسابات جنب بعض", ntCompareHint: "آخر 30 يوم · اضغط عمود عشان ترتّب، وصف عشان تفتحه", ntGoalPerAcc: "الأهداف لكل حساب: افتح حساب عشان تحط هدفه.", ntBestPick: "أفضل الأوقات لكل حساب: افتح حساب عشان تشوفها.", nsTitle2: "وين ينزل هالبوست", nsWhen: "متى", nsAccount: "الحساب", nsStatusOf: "الحالة", nsMore: "+{n}", nsOpen: "افتحه في {p} ↗", nsNoTime: "ما في وقت للحين", nsLocalNote: "ما انرفع لـZernio للحين: بينزل على هالمنصات لما تنشره بـgo.", nsOpenPost: "افتح البوست", nsClick: "اضغط: تشوف وين ينزل، تفتحه بكل منصة، أو تغيّر منصاته", ntSince: "{n} من {d}", ntSinceTip: "Zernio عنده سجل متابعين لهالمنصة بس من هاليوم، فما نقدر نحسب تغيّر 30 يوم للحين.", ibxTz: "الوقت حسب", ibxTzMine: "{c} (وقتي)", ibxTzLocal: "ساعة هالجهاز", ibxTzAud: "وين جمهورك", ibxTzAll: "كل المناطق الزمنية", ntPosts: "البوستات", ntImpr: "الظهور", ntReach: "الوصول", ntEng: "التفاعلات", ntER: "متوسط نسبة التفاعل", ntNewF: "متابعين جدد", ntLast30: "آخر 30 يوم مقارنة بالـ30 اللي قبلها", ntWeek: "{n} هالأسبوع", ntMonth: "{n} خلال 30 يوم", ntGoal: "الهدف", ntSetGoal: "حط هدف", ntNoGoal: "ما في هدف لهالمنصة للحين.", ntBest: "أفضل الأوقات", ntBestNone: "ما في وقت بارز للحين على هالمنصة (ولا وقت أحسن من متوسطك). كل بوست يحسّن هالشي.", ntLift: "{l}% عن متوسطك", ntRhythm: "إيقاع النشر", ntRhythmHint: "بوستات بالأسبوع · آخر 8 أسابيع", ntTop: "أفضل البوستات", ntTopHint: "أكثر تفاعل · آخر 90 يوم", ntOpen: "افتح", ntNoPosts: "ما في بوستات بآخر 90 يوم على هالمنصة.", ntFollowers: "المتابعين", ntConf_high: "ثقة عالية", ntConf_medium: "ثقة متوسطة", ntConf_low: "ثقة قليلة", ntN: "{n} بوستات", "ibxSt_ig-replied": "✓ رديت عليه في Instagram", "ibxSt_ig-mentioned": "✓ منشنته بتعليقك", "ibxSt_ig-dm": "✓ رديت عليه بالخاص", "ibxSt_dm-gift": "✓ وصلته الهدية بالخاص · يتابعك", ibxGotGift: "وصلته الهدية بالخاص", ibxFollowUnknown: "المتابعة مو مؤكدة", ibxNoFollow: "ما يتابعك", ibxDmGiftTip: "هالشخص وصلته هدية هالبوست بالخاص (على تعليق ثاني له) ويتابعك، فانتقل هالتعليق لـ«انتهت» بروحه.", ibxGotGiftTip: "هالشخص وصلته هدية هالبوست بالخاص على تعليق ثاني له. هالتعليق انكتب قبل لا تطلع الهدية.", ibxFollowTip: "Instagram يقول إذا الشخص يتابعك بس بعد ما يراسلك، فالتعليق يبقى هني عشان تقرر. أول ما تتأكد المتابعة ينتقل لـ«انتهت» بروحه.", ibxIgTip: "تعاملت معاه من تطبيق Instagram، فانتقل لـ«انتهت» بروحه.", ibxYouWrote: "كتبت", ibxLiked: "♥ عجبك", ibxDraftSent: "انرسلت لـPIX: ردود لـ{n} تعليق", ibxDraftNone: "كل التعليقات اللي تنتظر عندها مسودة.", ibxDraftOf: "مسودة PIX", ibxSendAll: "أرسل كل المسودات ({n})", ibxSendAllTitle: "هالردود بتنتشر للكل:", ibxSendAllGo: "✓ انشر {n} ردود", ibxSendAllDone: "انرسلت {n} ردود", ibxSendAllFail: "ما قدرت أرسل لـ@{a}: {e}", ibxCancel: "إلغاء", ibxDraftUse: "استخدمها", ibxDraftNo: "لا، شكراً", fnTriggered: "علّق بالكلمة", fnGate: "وصلته «تابع أول»", fnPassed: "تابع وضغط", fnSent: "وصلته الهدية", fnClicked: "فتح الرابط", fnNone: "محد استخدمها للحين.", fnPost: "افتح البوست", folFresh: "تحدّث {t}", folFreshTip: "Zernio يحدّث عدد المتابعين تقريباً مرة باليوم، فالمتابع الجديد ممكن ياخذ لين يوم عشان يبين.", ibxUnmark: "رجّعه للانتظار", ibxAddLabel: "+ تصنيف", ibxLabelPh: "تصنيف جديد", ibxNone: "ما في تعليقات تنتظر. حلو.", ibxLikes: "لايك", ibxHiddenTag: "مخفي", nsTitle: "إعدادات المنصات", nsFB: "Facebook", nsFormat: "النوع", nsFeed: "بوست عادي", nsReel: "ريل", nsFbStory: "ستوري", nsFeedHint: "نص، صورة وحدة، لين 10 صور، أو فيديو. بدون خلط صور وفيديو.", nsReelHint: "فيديو واحد عمودي (9:16)، من 3 لين 90 ثانية.", nsFbStoryHint: "صورة أو فيديو واحد، تختفي بعد 24 ساعة. بدون كابشن.", nsReelTitle: "عنوان الريل (اختياري)", nsFirst: "أول تعليق (اختياري)", nsFbDraft: "احفظه كمسودة في أدوات النشر بفيسبوك بدال لا ينشر", nsPage: "صفحة Facebook", nsDefaultPage: "صفحتي الأساسية", nsTT: "TikTok", nsSC: "Snapchat", nsWho: "منو يشوفه", nsComments: "التعليقات", nsDuet: "الدويت", nsStitch: "الستيتش", nsDisclose: "محتوى ترويجي", nsNone: "مو ترويجي", nsOwnBrand: "براندك أنت", nsBranded: "محتوى مدفوع (شراكة)", nsAi: "مسوّى بالذكاء الاصطناعي (علّمه في TikTok)", nsDraft: "أرسله لصندوق TikTok كمسودة؛ وأكمله من التطبيق", nsConsent: "شفت البوست وأوافق أنشره على TikTok", nsConsentHint: "TikTok يطلبها. إذا غيّرت الكابشن أو الملفات، يسأل مرة ثانية.", nsLimit: "TikTok يقول هالحساب ما يقدر ينشر أكثر الحين. جرّب بعدين.", nsLoading: "قاعد نجيب خيارات TikTok مالتك…", nsStory: "ستوري", nsSaved: "ستوري محفوظة", nsSpot: "سبوتلايت", nsStoryHint: "تختفي بعد 24 ساعة. ما تبين الكابشن.", nsSavedHint: "تظل في بروفايلك العام. العنوان لين 45 حرف.", nsSpotHint: "فيد الفيديوهات العام. فيديو بس، والكابشن لين 160 حرف.", nsSkipped: "انتجاهل", nsChange: "غيّر…", nsPriv_PUBLIC_TO_EVERYONE: "الكل", nsPriv_MUTUAL_FOLLOW_FRIENDS: "الأصدقاء", nsPriv_FOLLOWER_OF_CREATOR: "المتابعين", nsPriv_SELF_ONLY: "أنا بس", nsPick: "اختار…", calPrev: "الشهر السابق", calNext: "الشهر الجاي", calToday: "اليوم", calMore: "+{n} ثانية",
      folViewLbl: "اعرض المتابعين", folV_total: "الإجمالي", folV_day: "يومي", folV_week: "أسبوعي", folV_month: "شهري",
      folTip_total: "عدد متابعينك مع الوقت", folTip_day: "المتابعين الجدد كل يوم (آخر 30 يوم)", folTip_week: "المتابعين الجدد كل أسبوع (كل 7 أيام، آخرها اليوم)", folTip_month: "المتابعين الجدد كل شهر",
      folRange_day: "{n} يوم", folRange_week: "{n} أسابيع", folRange_month: "{n} شهور", folSoFar: "لين الحين", folPartial: "جزء من الفترة بس (السجل يبدأ هني)",
      folAvg_day: "المتوسط {n} باليوم", folAvg_week: "المتوسط {n} بالأسبوع", folAvg_month: "المتوسط {n} بالشهر", folBest: "الأفضل: {p} ({n})", folLatest: "الأخير: {p} ({n})",
      goalHow: "شلون يشتغل الهدف", goalSet: "هدفك: {g} متابع.", goalSrc: "حددته وقت الإعداد. تقدر تغيّره أي وقت.",
      goalNow: "{c} الحين · باقي {r}", goalReached: "وصلت للهدف. اختار الهدف الجاي.", goalLive: "التقدم محسوب من عدد متابعينك في Zernio ويتحدث مع كل تحديث.",
      goalEdit: "غيّر الهدف", goalPh: "مثلاً 1000", goalQuick: "اختيارات سريعة", goalSaved: "انحدّث الهدف", goalBad: "اكتب رقم أكبر من عدد متابعينك الحين.",
      goalTitle: "هدف المتابعين", goalNeed: "اربط Zernio عشان نتابع التقدم.",
      bBtn: "جدولة مجموعة", bKicker: "جدولة مجموعة", bS1: "اختار البوستات", bS2: "حدد الأوقات", bS3: "نشر",
      upTitle: "طلعت نسخة جديدة من 200bps Publish: {v}", upHow: "في Claude Code اكتب:", upZip: "نزّل الـ zip الجديد وفكّه داخل .claude/skills/ (بدل المجلد القديم).", upZipBtn: "نزّله ↗", upNotes: "شنو الجديد ↗", upLater: "بعدين", upCopy: "انسخ", upCopied: "انسخ ✓", upPref: "دوّر مرة باليوم على نسخة جديدة من 200bps Publish", upNow: "دوّر على تحديث الحين", upNone: "عندك آخر نسخة ({v}).", upOff: "البحث عن تحديث مطفي (الإعدادات ← التفضيلات).", upFail: "ما قدرت أوصل GitHub. جرّب بعدين.", upAuto: "نصيحة: شغّل التحديث التلقائي مرة وحدة وما بتشوف هالرسالة: /plugin ← Marketplaces ← 200bps ← Enable auto-update.", upYours: "عندك {v}.",
      inTitle: "البوستات الواصلة", inHint: "بوستات وصلتك من برامج ثانية (مثل Content OS)، بترتيب وصولها. افتح أي واحد وراجعه؛ ما ينشر شي إلا لما تكتب go.", inNew: "جديد", inOpenNow: "مفتوح الحين", inSeen: "شفته", inSched: "✓ مجدول", inFix: "يبي تصليح", inNoTime: "بدون وقت", inOpen: "افتح", inNext: "البوست اللي بعده ←", inPrev: "→ السابق", inNextShort: "التالي ←", inAll: "جدول الكل ({n})", inClearDone: "شيل المجدولة", inClear: "شيله من هالقائمة (البوست يبقى في البوستات)", inEmpty: "ما في شي ينتظر.", inArrived: "📥 {from} أرسل {n} بوستات. آخر واحد مفتوح، والباقي ينتظرك في 📥 الواصلة.", inArrived1: "📥 {from} أرسل بوست، مفتوح الحين.", inStrip: "📥 من {from} · بوست {k} من {n}", inList: "كل الواصلة", inSkipped: "{n} ما يقدر يدخل للحين (بدون وقت، أو وقته فات، أو فيه شي يبي تصليح). افتح كل واحد وكمّله.", inNextNone: "ما في بوست ثاني ينتظر.", inFromApp: "برنامج ثاني", bBasisKept: "الوقت اللي وصل فيه",
      bPickTitle: "أي بوستات تبي تنزل؟", bPickHint: "كل مجلد في هالمساحة فيه كابشن. علّم على اللي تبي تجدوله.",
      bAllNew: "اختار كل الجديد", bNone: "مسح", bSel: "{n} مختار", bNext2: "التالي: الأوقات", bNext3: "التالي: المراجعة",
      bEmpty: "ما لقيت مجلدات بوستات هني. سوّ مجلد لكل بوست فيه caption.txt والصور أو الفيديو.",
      bSent: "انرسل قبل", bChecking: "قاعد أفحص {n} بوستات…", bTimesTitle: "متى ينزل كل بوست؟",
      bTimesHint: "اسحب عشان تغيّر الترتيب. كل بوست ياخذ الوقت اللي بعده، وتقدر تعدّل أي وقت مباشرة.",
      bStart: "البداية", bRhythm: "كم مرة", bEvery1: "كل يوم", bEvery2: "كل يومين", bDays: "اختار الأيام", bTime: "الوقت",
      bBest: "أفضل أوقاتي", bFixed: "نفس الوقت", bSkip: "تجاهل الأيام اللي فيها بوست", bTz: "الأوقات بتوقيت {tz}",
      bBasisBest: "أفضل وقت {d} · +{l}% · n={n}", bBasisOverall: "أفضل وقت عندك بشكل عام · +{l}%", bBasisFixed: "الوقت اللي اخترته",
      bBasisEdited: "حددته أنت", bLow: "ثقة قليلة", bRemove: "شيل", bFixAsk: "اطلب من PIX يصلحه",
      bBlocked: "ما ينفع ينجدول للحين:", bNoSlots: "ما في أيام فاضية كفاية. اختار أيام أكثر أو طفّي التجاهل.",
      bReviewTitle: "تجدول {n} بوستات؟", bReviewHint: "كل بوست ينسوى في Zernio كمجدول. ما ينزل شي الحين، وتقدر تنقل أو تلغي أي واحد بعدين في Zernio.",
      bGo: "جدول {n} بوستات", bWorking: "قاعد يجدول…", bQueued: "ينتظر", bSending: "قاعد يرفع", bDone: "انجدول", bFailed: "فشل",
      bAllDone: "انجدولت {n} بوستات", bSomeFailed: "{ok} انجدولت، {bad} فشلت", bSeeCal: "شوفها في التقويم",
      bRunning: "في مجموعة قاعدة تنجدول", bMoveUp: "فوق", bMoveDown: "تحت", bBack: "رجوع",
      cKicker: "إلغاء", cSchedQ: "تلغي هالبوست؟", cPubQ: "تشيل هالبوست المنشور؟", cDraftQ: "تحذف هالمسودة؟",
      cSchedHow: "ينشال من Zernio وما بينزل. مجلدك ومسودتك يظلون، وتقدر تجدوله مرة ثانية أي وقت.",
      cSending: "قاعد ينرسل الحين. الجزء اللي بدأ ممكن ينزل.",
      cWillRemove: "بينشال من هالمنصة", cManual: "Instagram ما يسمح للتطبيقات تحذف البوستات. احذفه من تطبيق Instagram (افتح البوست ← ⋯ ← حذف).",
      cDraftHow: "بس المسودة اللي على هالجهاز تنحط على جنب (في ‎.bps/trash‎). مجلدك وملفاتك ما تنلمس.",
      cKeep: "خلّه", cCancelBtn: "ألغِ البوست", cRemoveBtn: "شيله", cDelDraft: "احذف المسودة", cCancelShort: "إلغاء…", cDelShort: "حذف…",
      cDoneSched: "انلغى: ما بينزل. المسودة محفوظة تحت «ما انرفع».", cDoneRemoved: "انشال من {p}.", cDoneManual: "احذفه من {p} بنفسك.",
      cDraftGone: "انحذفت المسودة", cGone: "هالبوست مو موجود بالقائمة. حدّث من Zernio.",
      cPickTitle: "ألغِ بوست", cPickHint: "اختار شنو تبي تلغي. بتأكد بالشاشة الجاية.", cPickSched: "مجدولة وبالانتظار", cPickDrafts: "مسودات ما انرفعت",
      cPickPub: "البوستات المنشورة: افتح البوست من المنشورات واختار «شيله».", cThis: "ألغِ هالبوست",
      tipsLabel: "الشروحات", cbLabel: "وضع عمى الألوان", cCb: "شغّل / طفّ وضع عمى الألوان", guideTitle: "الدليل: كل الميزات", guideHint: "حط الماوس على أي شي عشان تطلع لك نصيحة سريعة.",
      bBrowse: "تصفح…", bBrowseWait: "اختار مجلد أو أكثر من النافذة اللي انفتحت…", bAdded: "انضاف {n} مجلد بوستات",
      bNoneFound: "ما في مجلدات بوستات في اللي اخترته. مجلد البوست فيه caption.txt مع الصور أو الفيديو.",
      bExplorer: "متصفح المجلدات", bUp: "فوق", bHome: "الرئيسية", bWs: "هالمساحة", bAddSel: "أضف {n}", bPostTag: "بوست",
      bExplorerHint: "علّم على مجلدات البوستات، أو مجلد فيه بوستات كثيرة. اضغط الاسم عشان تفتحه.", bDone: "تم",
      tabToday: "اليوم", tdyMorning: "صباح الخير", tdyAfternoon: "مساء الخير", tdyEvening: "مساء الخير",
      tdyNeed1: "شي واحد يحتاجك", tdyNeedN: "{n} أشياء تحتاجك", tdyClear: "كل شي تمام. ما في شي يحتاجك الحين.",
      tdyNeeds: "يحتاجك", tdyUpcoming: "الجاي · السبعة أيام الجاية", tdyQuick: "ابدأ شي",
      tdyQuestion: "PIX ينتظر جوابك", tdyAnswer: "جاوب",
      tdyFailed1: "بوست فشل", tdyFailedN: "{n} بوستات فشلت", tdyFailedSub: "افتحه وشوف السبب، أو خل PIX يصلّحه.",
      tdyDraft1: "بوست مو موجود بـZernio للحين", tdyDraftN: "{n} بوستات مو موجودة بـZernio للحين", tdyDraftSub: "لها وقت، بس ما ينزل شي إلا لما تضغط نشر وتكتب go.", tdyMissed: "فات وقته",
      tdyComments1: "تعليق واحد ينتظر", tdyCommentsN: "{n} تعليقات تنتظر", tdyCommentsGift: "{n} وصلتهم الهدية بالخاص", tdyCommentsDrafts: "{n} ردود جاهزة",
      tdyMsgs1: "محادثة وحدة تنتظر ردك", tdyMsgsN: "{n} محادثات تنتظر ردك", tdyMsgsSub: "الطرف الثاني هو اللي كتب آخر شي.",
      tdyTrials1: "ريل تجريبي صار له ٣ أيام", tdyTrialsN: "{n} ريلز تجريبية صار لها ٣ أيام", tdyTrialsSub: "شاركه لمتابعينك من انستقرام، أو خلّه تجريبي.",
      tdyIncoming1: "وصلك بوست من {from}", tdyIncomingN: "وصلتك {n} بوستات من {from}", tdyIncomingSub: "شيّك عليها وجدولها بـgo وحدة.",
      tdyOpen: "افتح", tdyOpenInbox: "افتح الوارد", tdyOpenMsgs: "افتح الرسائل", tdyReview: "راجع", tdyContinue: "كمّل",
      tdyNothing: "ما في شي مخطط", tdyPlanIt: "خطط بوست", tdyToday: "اليوم", tdyTomorrow: "باجر",
      tdyGaps: "{n} من السبعة أيام الجاية ما فيها بوست.", tdyNoGaps: "كل يوم من السبعة أيام الجاية فيه بوست.",
      tdyNew: "بوست جديد", tdyBatch: "جدولة دفعة", tdyImage: "سوّ صورة", tdyNote: "رسالة لـPIX", tdyPoint: "أشّر على شي",
      tdyModeHint: "البسيط يبين الأدوات اليومية. الاحترافي يبين كل شي.",
      tdyGapsNeed: "{n} أيام هالأسبوع ما فيها بوست", tdyGapsSub: "جدولة الدفعة تعبيها من فولدرات بوستاتك، كل واحد بأحسن وقت له.", tdyBestAt: "أحسن وقت {h}", tdyFolLbl: "المتابعين", tdyNumFol: "الحين", tdyGifts: "هدايا انرسلت بالخاص", tdyGiftsSub: "{n} فتحوا الرابط", tdyFree: "أيام فاضية", tdyProHint: "الاحترافي يبين بعد أرقامك، وأحسن ساعة لكل يوم فاضي، وكل الأدوات.", tdyToPro: "حوّل للاحترافي",
      hfFold: "اطوِ", hfOpen: "اعرض الهيدر الكبير", hfFoldTip: "اطوِ الهيدر لشريط رفيع", hfClear: "كل شي تمام", hfNext: "البوست الجاي {t}", hfNoNext: "ما في شي مخطط هالأسبوع",
      modeLabel: "الداشبورد", modeSimple: "بسيط", modePro: "احترافي", modeSaved: "الداشبورد: {m}", modeProOnly: "هذي أداة احترافية. حوّل للاحترافي عشان تستخدمها.",
      ldTab: "المهتمين", ldAll: "الكل", ldGot: "وصلتهم الهدية", ldClicked: "فتحوا الرابط", ldFollows: "يتابعونك", ldWaiting: "للحين لا",
      ldRead: "اقرا من جديد", ldReading: "أقرا قوائم الهدايا…", ldReadAt: "انقرت {t}", ldCsv: "نزّل CSV", ldCsvDone: "انحفظ {n} صف باسم {f}",
      ldSearch: "دوّر اسم أو كلمة", ldAllGifts: "كل الهدايا", ldNone: "محد طلب هدية للحين.", ldNoMatch: "محد يطابق.",
      ldNote: "كل اللي علّقوا بكلمة الهدية: من أتمتة Zernio للرسائل، والهدايا اللي أرسلتها من الوارد. يتابعونك = نعم بس إذا انستقرام أو Zernio قالوا. فتحوا الرابط = زر الرابط اللي يتتبعه Zernio. كل شي يبقى على جهازك.",
      ldSt_sent: "وصلته الهدية", ldSt_manual: "وصلته (منك)", ldSt_gated: "طلبنا منه يتابع أول", ldSt_failed: "فشل", ldSt_skipped: "ما انرسل",
      ldFolYes: "يتابعك", ldFolNo: "ما يتابعك", ldFolUnknown: "المتابعة مو معروفة", ldClickYes: "فتح الرابط", ldTimes: "{n} مرات",
      ldProfile: "البروفايل", ldPartial: "انقرا جزء بس من قائمة هدية طويلة وايد.", ldMore: "اعرض {n} زيادة",
      ldFunnel: "{a} طلبوا ← {b} وصلتهم ← {c} فتحوا الرابط ← {d} يتابعونك", ldInbox: "انرسلت من الوارد",
      ppTab: "المتفاعلين", ppReading: "أقرا منو يتفاعل وياك…",
      ppNote: "انستقرام ما يعطي أي تطبيق أسماء اللي بس يشوفون حسابك أو بوستاتك: لا أسماء ولا ID، بس عدد المشاهدات. هني كل واحد سوّى شي تقدر تشوفه: تعليق، رد، طلب هدية، محادثة بالخاص أو منشن، ومع البوستات اللي تفاعل وياها. كل شي يبقى على جهازك.",
      ppFunnel: "{a} شخص · {b} تعليق · {c} على بوستين أو أكثر · {d} يتابعونك",
      ppAll: "الكل", ppRepeat: "على بوستين أو أكثر", ppNew: "جداد هالأسبوع", ppFollows: "يتابعونك", ppDm: "بالخاص", ppGift: "طلبوا هدية",
      ppWatch: "شنو يشوفون الناس", ppWatchHint: "مشاهدات كل بوست، وكم واحد منهم تعرفه بالاسم. اضغط بوست وتشوفهم.",
      ppSeen: "{n} مشاهدة", ppKnown: "{n} معروفين", ppAllPosts: "كل البوستات", ppSortActive: "الأكثر تفاعل", ppSortNew: "الأحدث أول",
      ppSearch: "دوّر اسم أو رقم أو كلمة", ppPostNote: "هالبوست عليه {v} مشاهدة. انستقرام يعطي أسماء اللي تفاعلوا بس: {n} تحت.",
      ppPostNoteNoViews: "{n} تفاعلوا ويا هالبوست.", ppPostClear: "اعرض الكل",
      ppCopy: "انسخ الـ ID", ppCopied: "انتسخ الـ ID", ppChipC: "{n} تعليقات", ppChipC1: "تعليق واحد", ppChipR: "{n} ردود", ppChipR1: "رد واحد", ppChipM1: "منشن واحد", ppChipG: "طلب هدية", ppChipGot: "وصلته الهدية",
      ppChipDm: "محادثة بالخاص", ppChipM: "{n} منشن", ppChipNew: "جديد", ppOnPosts: "على {n} بوستات", ppOnPost1: "على بوست واحد",
      ppDetails: "شنو سوّى", ppOlder: "+{n} أقدم", ppNone: "محد تفاعل للحين. التعليقات وطلبات الهدايا ومحادثات الخاص تطلع هني بعد التحديث.",
      ppEv_comment: "علّق", ppEv_reply: "رد داخل نقاش", ppEv_gift: "طلب هدية", ppEv_mention: "سوّى لك منشن", ppEvDm: "محادثة بالخاص · آخر نشاط {t}",
      pkTitle: "أشّر وصلّح", pkHint: "اسحب خط من PIX لأي شي بالصفحة (أو اضغط عليه الحين) وقول شنو لازم يتغيّر.",
      pkPick: "اضغط على الشي اللي تقصده. Esc يلغي.", pkAsk: "شنو تبي يتغيّر هني؟", pkPh: "مثلاً: هالرقم شكله غلط · خل هالزر أوضح",
      pkSend: "أرسل لـPIX", pkSent: "انرسل لـPIX مع الشي اللي أشّرت عليه", pkAt: "أشّرت على", pkDrag: "اسحب من PIX عشان تأشّر على أي شي",
    },
  };

  const state = {
    lang: "en", view: "today", data: null, z: null, plat: null, dismissed: {}, counted: false, fixAsked: {},
    calMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  };
  state.h12 = (() => { try { const v = localStorage.getItem("bps.h12"); if (v != null) return v === "1"; } catch (e) {} return !!Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12; })();
  try { state.lang = localStorage.getItem("bps.lang") || state.lang; } catch (e) {}
  try { state.view = sessionStorage.getItem("bps.view") || state.view; } catch (e) {}   // a reload keeps your tab; a new visit opens Today
  try { const qv = new URLSearchParams(location.search).get("view"); if (qv) state.view = qv; } catch (e) {}   // a link can open a tab directly: ?view=post
  const t = (k) => (I18N[state.lang] && I18N[state.lang][k]) ?? I18N.en[k] ?? k;
  const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const loc = () => (state.lang === "ar" ? "ar-KW" : undefined);
  // one place for every time shown: follows the 12h / 24h toggle
  const hourLabel = (h, short) => {
    if (!state.h12) return String(h).padStart(2, "0") + (short ? "" : ":00");
    const ap = h < 12 ? (state.lang === "ar" ? "ص" : "AM") : (state.lang === "ar" ? "م" : "PM");
    const hh = h % 12 || 12;
    return short ? hh + (state.lang === "ar" ? ap : ap[0].toLowerCase()) : `${hh}:00 ${ap}`;
  };
  // full date + time for posts: "Thu, 29 Oct 2026 · 11:00 AM"
  const dtFull = (iso) => { try { const d = new Date(iso); return d.toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short", year: "numeric" }) + " · " + d.toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit", hour12: state.h12 }); } catch (e) { return iso; } };
  const dt = (iso, opts = {}) => { try { return new Date(iso).toLocaleString(loc(), { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: state.h12, ...opts }); } catch (e) { return iso; } };

  function applyLang() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
    const ht = $("#heroTitle"), parts = ht ? ht.textContent.split(/(?<=\.)\s+/) : [];     // the result is the lime phrase
    if (parts.length > 1) { ht.textContent = parts.slice(0, -1).join(" ") + " "; ht.append(el("span", { class: "hl" }, parts[parts.length - 1])); }
    $("#langBtn").textContent = state.lang === "ar" ? "English" : "العربية";
    document.querySelectorAll("[data-i18n-label]").forEach((n) => { n.setAttribute("aria-label", t(n.dataset.i18nLabel)); n.title = t(n.dataset.i18nLabel); });
    heroLabel();
  }

  const TABS = ["today", "post", "posts", "plan", "growth", "inbox"];
  function setView(v) {
    if (!TABS.includes(v)) v = { calendar: "plan", ideas: "growth", leads: "inbox", people: "inbox" }[v] || "today";
    if (state.view && state.view !== v && window.PIX3D) window.PIX3D.lookAtEl(document.querySelector(`.tab[data-view="${v}"]`), 900);
    if (state.view && state.view !== v && !matchMedia("(prefers-reduced-motion: reduce)").matches) {   // the aperture cut
      const a = el("div", { class: "aperture", "aria-hidden": "true" }); document.body.append(a);
      a.addEventListener("animationend", () => a.remove()); setTimeout(() => a.remove(), 800);
    }
    state.view = v;
    try { sessionStorage.setItem("bps.view", v); } catch (e) {}
    document.querySelectorAll(".tab").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === v)));
    document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + v));
    if (v === "today" && typeof renderToday === "function") renderToday(true);
    if (v === "inbox" && DM.mode === "leads" && !LD.data && !LD.busy) ldLoad(false);
    if (v === "inbox" && DM.mode === "people" && !PP.data && !PP.busy) ppLoad(false);
  }

  /* ---------- rings ---------- */
  // Notes to Claude: Enter sends; Shift+Enter or Ctrl+Enter adds a new line.
  // (Typing with an input method, e.g. while composing, never sends.)
  function enterSends(ta, send) {
    ta.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;
      if (e.shiftKey) return;                                    // browser adds the new line
      e.preventDefault();
      if (e.ctrlKey || e.metaKey || e.altKey) {                  // Ctrl/Cmd+Enter: new line too
        const a = ta.selectionStart, b = ta.selectionEnd;
        ta.setRangeText("\n", a, b, "end"); ta.dispatchEvent(new Event("input", { bubbles: true })); return;
      }
      if (ta.value.trim()) send();
    });
    ta.setAttribute("enterkeyhint", "send");
  }
  function ring(host, value, max, label) {
    const key = `${value}/${max}/${label}/${state.lang}`;
    if (host.dataset.key === key && host.firstChild) return;      // same value: keep it still
    const prevPct = host.dataset.pct != null ? +host.dataset.pct : 0;
    host.dataset.key = key;
    const r = 64, c = 2 * Math.PI * r, pct = Math.max(0, Math.min(1, max ? value / max : 0));
    host.dataset.pct = pct;
    host.classList.toggle("bt", label !== "goal" && max > 0 && value >= max);     // a perfect score is a breakthrough
    const col = pct >= 0.8 ? "var(--bps-lime)" : pct >= 0.5 ? "var(--bps-warn)" : "var(--bps-danger)";
    host.innerHTML = `
      <svg viewBox="0 0 150 150" aria-hidden="true">
        <circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--bps-slate)" stroke-width="10"/>
        <circle cx="75" cy="75" r="${r}" fill="none" stroke="${label === "goal" ? "var(--bps-lime)" : col}" stroke-width="10"
          stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - prevPct)}" stroke-linecap="round"/>
      </svg>
      <div><span class="num">${label === "goal" ? Math.round(pct * 100) + "%" : value}</span><span class="of${label === "goal" && (fmt(value) + fmt(max)).length > 8 ? " long" : ""}">${label === "goal" ? esc(fmt(value)) + " / " + esc(fmt(max)) : "/ 100"}</span></div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => { host.querySelectorAll("circle")[1].style.strokeDashoffset = String(c * (1 - pct)); }));
  }

  /* ---------- hover a video anywhere: a muted, looping preview ---------- */
  // Tiles carry data-hv (their video url): a preview layer fades in over the
  // thumbnail. Plain <video> elements just play muted while hovered.
  function hvStart(host) {
    if (host.dataset.hv) {
      let v = host.querySelector("video.hvp");
      if (!v) {
        v = el("video", { class: "hvp", src: host.dataset.hv, muted: true, loop: true, playsinline: true, preload: "auto", "aria-hidden": "true" });
        v.muted = true;
        v.addEventListener("playing", () => host.classList.add("hv-on"));
        v.addEventListener("error", () => { v.remove(); host.classList.remove("hv-on"); });
        host.append(v);
      }
      host.classList.add("hv-load");
      v.play().catch(() => {});
      return;
    }
    if (!host.paused) return;                       // already playing (e.g. the user pressed play)
    host.dataset.hvAuto = "1"; host.muted = true; host.loop = true;
    host.play().catch(() => {});
  }
  function hvStop(host) {
    if (host.dataset.hv) {
      host.classList.remove("hv-on", "hv-load");
      const v = host.querySelector("video.hvp");
      if (v) { v.pause(); setTimeout(() => { if (!host.classList.contains("hv-load")) v.remove(); }, 260); }
      return;
    }
    if (host.dataset.hvAuto) { delete host.dataset.hvAuto; host.pause(); try { host.currentTime = 0.5; } catch (e) {} }
  }
  const hvHost = (n) => n && n.closest && (n.closest("[data-hv]") || n.closest("video:not([controls])"));
  // mouse or pen only: on touch screens a tap opens the post as before
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.addEventListener("pointerover", (e) => { if (e.pointerType === "touch") return; const h = hvHost(e.target); if (h && !h.contains(e.relatedTarget)) hvStart(h); });
    document.addEventListener("pointerout", (e) => { if (e.pointerType === "touch") return; const h = hvHost(e.target); if (h && !h.contains(e.relatedTarget)) hvStop(h); });
  }

  /* ---------- cancel anything, anywhere: one window used by Posts, the calendar,
     the Post tab, the batch list and Ctrl+K. Remote changes need the typed word
     "cancel"; a local draft only needs a second click. ---------- */
  const PENDING = ["scheduled", "publishing", "pending", "processing", "uploading", "draft", "failed", "partial"];
  const rowByPost = (id) => postRows().find((r) => r.id === id) || null;
  async function cApi(body) {
    const r = await fetch("/api/cancel", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || "HTTP " + r.status);
    return j;
  }
  const refreshAll = () => { lastSig = ""; load(false); lastZSig = ""; loadZernio(); };
  function cSummary(r) {
    const when = r.scheduledFor || (r.platforms || []).map((p) => p.publishedAt).filter(Boolean)[0];
    return el("div", { class: "csum" }, badge(r.status),
      el("div", { class: "cmeta" }, el("b", { style: "unicode-bidi:plaintext" }, (r.caption || "").split("\n")[0] || "—"),
        el("small", {}, [(r.platforms || []).map((p) => NET_NAME[p.platform] || p.platform).join(" · "), when ? dt(when) : ""].filter(Boolean).join(" · "))));
  }
  function openCancel(r) {
    if (!r) { toast(t("cGone")); return; }
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      if (r.local) {
        const del = el("button", { class: "btn danger", type: "button" }, t("cDelDraft"));
        del.addEventListener("click", async () => {
          del.disabled = true;
          try { await cApi({ draft: r.planId }); closeModal(() => { toast(t("cDraftGone")); refreshAll(); }); }
          catch (e) { err.textContent = e.message; del.disabled = false; }
        });
        body.append(el("div", { class: "label kicker cdanger" }, t("cKicker")), el("h2", { id: "mTitle" }, t("cDraftQ")), cSummary(r),
          el("p", { class: "hint" }, t("cDraftHow")), err,
          el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cKeep")), del));
        return;
      }
      const published = r.status === "published";
      const plats = (r.platforms || []).filter((p) => !published || p.status === "published");
      const manual = published ? plats.filter((p) => ["instagram", "tiktok", "snapchat"].includes(p.platform)) : [];
      const removable = published ? plats.filter((p) => !manual.includes(p)) : plats;
      body.append(el("div", { class: "label kicker cdanger" }, t("cKicker")), el("h2", { id: "mTitle" }, published ? t("cPubQ") : t("cSchedQ")), cSummary(r));
      if (!published) body.append(el("p", { class: "hint" }, t("cSchedHow")));
      if (["publishing", "pending", "processing", "uploading"].includes(r.status)) body.append(el("p", { class: "warnline" }, t("cSending")));
      if (published) {
        const ul = el("ul", { class: "cplats" });
        removable.forEach((p) => ul.append(el("li", {}, el("b", {}, NET_NAME[p.platform] || p.platform), el("span", {}, t("cWillRemove")))));
        manual.forEach((p) => ul.append(el("li", { class: "manual" }, el("b", {}, NET_NAME[p.platform] || p.platform),
          el("span", {}, t("cManual")), p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener" }, t("openPost") + " ↗") : null)));
        body.append(ul);
      }
      const acts = el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, published && !removable.length ? t("close") : t("cKeep")));
      if (!published || removable.length) {
        const word = el("input", { type: "text", placeholder: "cancel", autocomplete: "off", spellcheck: "false", class: "bgo" });
        const go_ = el("button", { class: "btn danger", type: "button", disabled: true }, published ? t("cRemoveBtn") : t("cCancelBtn"));
        word.addEventListener("input", () => { go_.disabled = word.value.trim().toLowerCase() !== "cancel"; });
        word.addEventListener("keydown", (e) => { if (e.key === "Enter" && !go_.disabled) go_.click(); });
        go_.addEventListener("click", async () => {
          go_.disabled = true; err.textContent = "";
          try {
            const res = await cApi({ postId: r.id, confirm: word.value });
            closeModal(() => {
              refreshAll();
              const lines = [];
              if (res.deleted) lines.push(t("cDoneSched"));
              (res.removed || []).forEach((p) => lines.push(fill("cDoneRemoved", { p: NET_NAME[p] || p })));
              (res.manual || []).forEach((m) => lines.push(fill("cDoneManual", { p: NET_NAME[m.platform] || m.platform })));
              (res.failed || []).forEach((f) => lines.push((NET_NAME[f.platform] || f.platform) + ": " + f.error));
              toast(lines.join(" "));
            });
          } catch (e) { err.textContent = e.message; go_.disabled = false; }
        });
        body.append(el("label", { class: "bconfirm" }, el("span", {}, fill("typeGo", { w: "cancel" })), word));
        acts.append(go_);
      }
      body.append(err, acts);
    };
    modal.open ? closeModal(() => showModal("cancel", build)) : showModal("cancel", build);
  }
  function openCancelChooser() {
    const rows = postRows();
    const remote = rows.filter((r) => !r.local && PENDING.includes(r.status)).sort((a, b) => Date.parse(a.scheduledFor || 0) - Date.parse(b.scheduledFor || 0));
    const local = rows.filter((r) => r.local);
    showModal("cancelpick", (body) => {
      body.append(el("div", { class: "label kicker cdanger" }, t("cKicker")), el("h2", { id: "mTitle" }, t("cPickTitle")), el("p", { class: "hint" }, t("cPickHint")));
      const sec = (title, list, label) => {
        if (!list.length) return;
        const ul = el("ul", { class: "cpick" });
        list.forEach((r) => ul.append(el("li", {}, cSummary(r), el("button", { class: "btn cancel-btn", type: "button", onclick: () => openCancel(r) }, label))));
        body.append(el("h3", {}, title), ul);
      };
      sec(t("cPickSched"), remote, t("cCancelShort"));
      sec(t("cPickDrafts"), local, t("cDelShort"));
      if (!remote.length && !local.length) body.append(el("p", { class: "empty" }, t("zNone")));
      body.append(el("p", { class: "hint" }, t("cPickPub")),
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close"))));
    });
  }

  /* ---------- batch schedule: pick posts → set times → type go once ---------- */
  // Every post is created in Zernio as *scheduled*; the server re-checks the
  // whole list before anything is sent (all or nothing), then sends one by one.
  const B = { step: 1, folders: [], sel: new Set(), items: [], times: [], edited: {}, poll: null,
    opts: { start: "", every: 1, days: [], mode: "best", hour: 20, minute: 0, skipBusy: true } };
  async function bApi(path, body) {
    const r = await fetch(path, body ? { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) } : { cache: "no-store" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || "HTTP " + r.status);
    return j;
  }
  const fill = (k, o) => Object.entries(o).reduce((s, [a, b]) => s.replace("{" + a + "}", b), t(k));
  const bTz = () => ((state.data || {}).config || {}).timezone || "UTC";
  function bThumb(f, plan) {
    const box = el("div", { class: "zthumb bthumb" });
    const src = (file) => plan ? planMedia(plan, file) : "/fmedia?d=" + encodeURIComponent(f.folder) + "&f=" + encodeURIComponent(file);
    if (f.thumb) box.append(el("img", { src: src(f.thumb), alt: "", loading: "lazy" }));
    else if (f.video) box.append(el("video", { src: src(f.video) + "#t=0.5", muted: true, preload: "metadata", playsinline: true }));
    if (f.video) box.dataset.hv = src(f.video);
    box.append(el("span", { class: "zph" }, (f.caption || f.name || "·").trim().slice(0, 1)));
    return box;
  }
  function bStepper(body) {
    const s = el("ol", { class: "bsteps" });
    ["bS1", "bS2", "bS3"].forEach((k, i) => s.append(el("li", { class: i + 1 === B.step ? "on" : i + 1 < B.step ? "done" : "" }, el("b", {}, i + 1), t(k))));
    body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("bKicker")), s);
  }
  async function openBatch() {
    try { const st = await bApi("/api/batch"); if (st.state === "running") { B.step = 4; return bShow(); } } catch (e) {}
    B.step = 1; B.items = []; B.times = []; B.edited = {};
    bShow(true);
  }
  function bShow(loading) {
    const build = (body) => {
      bStepper(body);
      if (B.step === 1) bPick(body, loading);
      else if (B.step === 2) bTimes(body);
      else bReview(body);
    };
    if (modal.open && modal.open !== "batch") closeModal(() => showModal("batch", build));
    else { modal.open = null; showModal("batch", build); }
  }
  /* step 1 */
  async function bPick(body, loading) {
    body.append(el("h2", { id: "mTitle" }, t("bPickTitle")), el("p", { class: "hint" }, t("bPickHint")));
    const grid = el("div", { class: "bgrid" });
    const count = el("span", { class: "label" });
    const next = el("button", { class: "btn on", type: "button", onclick: bToTimes }, t("bNext2"));
    const sync = () => { count.textContent = fill("bSel", { n: B.sel.size }); next.disabled = !B.sel.size; };
    const draw = () => {
      grid.innerHTML = "";
      if (!B.folders.length) { grid.append(el("p", { class: "empty" }, t("bEmpty"))); return; }
      B.folders.forEach((f) => {
        const sent = ["scheduled", "published"].includes(f.status);
        const on = B.sel.has(f.folder);
        const card = el("button", { type: "button", class: "bcard" + (on ? " on" : "") + (sent ? " sent" : ""), "aria-pressed": on ? "true" : "false", disabled: sent, title: f.folder },
          bThumb(f), el("span", { class: "bcheck", "aria-hidden": "true" }),
          el("span", { class: "bmeta" }, el("b", {}, f.name), el("small", {}, (f.caption || "").split("\n")[0] || "—"),
            f.outside ? el("small", { class: "bpath", title: f.folder }, f.folder) : null,
            el("span", { class: "bkind" }, kindChip({ kind: { single: "post", reel: "reel", carousel: "carousel", document: "document", text: "text", archive: "archive" }[f.type] || "post", count: f.count }),
              sent ? el("span", { class: "zbadge st-pub" }, t("bSent")) : null)));
        card.addEventListener("click", () => { B.sel.has(f.folder) ? B.sel.delete(f.folder) : B.sel.add(f.folder); card.classList.toggle("on"); card.setAttribute("aria-pressed", B.sel.has(f.folder)); sync(); });
        grid.append(card);
      });
    };
    const added = async (paths) => {
      B.folders = (await bApi("/api/batch/folders")).folders;
      paths.forEach((x) => { const f = B.folders.find((g) => g.folder === x || g.folder.endsWith("/" + x) || x.endsWith("/" + g.folder));
        if (f && !["scheduled", "published"].includes(f.status)) B.sel.add(f.folder); });
      toast(paths.length ? fill("bAdded", { n: paths.length }) : t("bNoneFound"));
      draw(); sync();
    };
    const browse = el("button", { class: "btn on bbrowse", type: "button" }, t("bBrowse"));
    browse.addEventListener("click", async () => {
      browse.disabled = true; const was = browse.textContent; browse.textContent = t("bBrowseWait");
      try {
        const r = await fetch("/api/batch", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify({ op: "pick" }) }).then((x) => x.json());
        if (r.ok && r.folders && r.folders.length) await added(r.found || []);
        else if (!r.ok) bExplorer(grid, added);          // no system picker here: use the built-in one
      } catch (e) { toast(e.message); }
      browse.disabled = false; browse.textContent = was;
    });
    body.append(el("div", { class: "row2 btools" }, browse,
      el("button", { class: "btn bexpbtn", type: "button", onclick: () => bExplorer(grid, added) }, t("bExplorer")),
      el("button", { class: "btn", type: "button", onclick: () => { B.folders.filter((f) => !["scheduled", "published"].includes(f.status)).forEach((f) => B.sel.add(f.folder)); draw(); sync(); } }, t("bAllNew")),
      el("button", { class: "btn", type: "button", onclick: () => { B.sel.clear(); draw(); sync(); } }, t("bNone")), count), grid,
      el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")), next));
    sync();
    if (loading || !B.folders.length) {
      grid.append(el("p", { class: "empty" }, "…"));
      try { B.folders = (await bApi("/api/batch/folders")).folders; } catch (e) { grid.innerHTML = ""; grid.append(el("p", { class: "err" }, e.message)); return; }
      const known = new Set(B.folders.map((f) => f.folder)); [...B.sel].forEach((x) => known.has(x) || B.sel.delete(x));
    }
    draw(); sync();
  }
  // built-in folder browser (also the fallback when the computer has no folder picker)
  async function bExplorer(grid, added) {
    const box = el("div", { class: "bexp" });
    const picked = new Set();
    const addBtn = el("button", { class: "btn on", type: "button", disabled: true }, fill("bAddSel", { n: 0 }));
    const syncAdd = () => { addBtn.disabled = !picked.size; addBtn.textContent = fill("bAddSel", { n: picked.size }); };
    addBtn.addEventListener("click", async () => {
      try { const r = await bApi("/api/batch", { op: "add", folders: [...picked] }); box.remove(); grid.hidden = false; await added(r.found); }
      catch (e) { toast(e.message); }
    });
    const open = async (path) => {
      let d; try { d = await bApi("/api/fs?path=" + encodeURIComponent(path || "")); } catch (e) { toast(e.message); return; }
      box.innerHTML = "";
      const crumbs = el("div", { class: "bcrumbs" });
      const parts = d.path.split("/").filter(Boolean);
      parts.forEach((part, i) => {
        const full = "/" + parts.slice(0, i + 1).join("/");
        const reach = full.startsWith(d.home) || full.startsWith(d.workspace);   // the server only lists inside these
        crumbs.append(i ? el("span", { "aria-hidden": "true" }, "/") : "",
          reach ? el("button", { class: "lnk", type: "button", onclick: () => open(full) }, part) : el("span", {}, part));
      });
      const list = el("ul", { class: "bfs" });
      if (!d.dirs.length) list.append(el("li", { class: "empty" }, t("zNone")));
      d.dirs.forEach((x) => {
        const cb = el("input", { type: "checkbox", checked: picked.has(x.path), "aria-label": x.name });
        cb.addEventListener("change", () => { cb.checked ? picked.add(x.path) : picked.delete(x.path); syncAdd(); });
        list.append(el("li", { class: x.post ? "post" : "" }, cb,
          el("span", { class: "bfico", "aria-hidden": "true" }, x.post ? "▣" : "▸"),
          el("button", { class: "lnk", type: "button", onclick: () => open(x.path) }, x.name),
          x.post ? el("span", { class: "conf high" }, t("bPostTag")) : null));
      });
      box.append(el("div", { class: "bexp-head" }, el("h3", {}, t("bExplorer")),
          el("span", { class: "row2" },
            el("button", { class: "btn", type: "button", disabled: !d.parent, onclick: () => open(d.parent) }, "↑ " + t("bUp")),
            el("button", { class: "btn", type: "button", onclick: () => open(d.home) }, t("bHome")),
            el("button", { class: "btn", type: "button", onclick: () => open(d.workspace) }, t("bWs")))),
        crumbs, el("p", { class: "hint" }, t("bExplorerHint")), list,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => { box.remove(); grid.hidden = false; } }, t("cancel")), addBtn));
      syncAdd();
    };
    grid.parentNode.querySelectorAll(".bexp").forEach((x) => x.remove());
    grid.hidden = true; grid.before(box);
    await open("");
  }
  async function bToTimes() {
    const body = $("#modalBody");
    body.querySelectorAll("button").forEach((b) => b.disabled = true);
    body.append(el("p", { class: "hint bwait" }, fill("bChecking", { n: B.sel.size })));
    try {
      const order = B.folders.map((f) => f.folder).filter((x) => B.sel.has(x));
      B.items = (await bApi("/api/batch", { op: "prepare", folders: order })).items;
      B.edited = {};
      await bSuggest();
      B.step = 2; bShow();
    } catch (e) { toast(e.message); B.step = 1; bShow(); }
  }
  /* step 2 */
  const bReady = () => B.items.filter((i) => i.plan && !i.error && !i.sent && !(i.blocking || []).length);
  async function bSuggest() {
    const o = B.opts;
    const r = await bApi("/api/batch", { op: "suggest", count: bReady().length, start: o.start, every: o.every, days: o.days, mode: o.mode, hour: o.hour, minute: o.minute, skipBusy: o.skipBusy });
    B.times = r.times; B.edited = {};
  }
  const localVal = (iso) => (iso || "").slice(0, 16);
  function bBasis(tm) {
    if (!tm) return "";
    if (tm.basis === "edited") return t("bBasisEdited");
    if (tm.basis === "kept") return t("bBasisKept");
    if (tm.basis === "fixed") return t("bBasisFixed");
    const wd = new Date(tm.at).toLocaleDateString(loc(), { weekday: "short", timeZone: bTz() });
    const s = tm.basis === "best" ? fill("bBasisBest", { d: wd, l: tm.lift, n: tm.posts }) : fill("bBasisOverall", { l: tm.lift });
    return s + (tm.confidence === "low" ? " · " + t("bLow") : "");
  }
  function bTimes(body) {
    body.append(el("h2", { id: "mTitle" }, t("bTimesTitle")), el("p", { class: "hint" }, t("bTimesHint")));
    const o = B.opts;
    const redo = async () => { try { await bSuggest(); bShow(); } catch (e) { toast(e.message); } };
    const start = el("input", { type: "date", value: o.start || localDay(), min: localDay() });
    start.addEventListener("change", () => { o.start = start.value; redo(); });
    const segBtn = (lbl, on, fn) => el("button", { class: "btn" + (on ? " on" : ""), type: "button", onclick: fn }, lbl);
    const rhythm = el("span", { class: "seg brhythm" },
      segBtn(t("bEvery1"), !o.days.length && o.every === 1, () => { o.days = []; o.every = 1; redo(); }),
      segBtn(t("bEvery2"), !o.days.length && o.every === 2, () => { o.days = []; o.every = 2; redo(); }),
      segBtn(t("bDays"), !!o.days.length, () => { if (!o.days.length) { o.days = [0, 2, 4]; redo(); } }));
    const days = el("span", { class: "bdays" });
    if (o.days.length) t("days").forEach((d, i) => days.append(segBtn(state.lang === "ar" ? d : d.slice(0, 3), o.days.includes(i), () => {
      o.days = o.days.includes(i) ? o.days.filter((x) => x !== i) : [...o.days, i].sort();
      if (!o.days.length) o.days = [i];
      redo();
    })));
    const hh = el("input", { type: "time", value: String(o.hour).padStart(2, "0") + ":" + String(o.minute).padStart(2, "0"), step: "900" });
    hh.addEventListener("change", () => { const [a, b] = hh.value.split(":"); o.hour = +a; o.minute = +b || 0; o.mode = "fixed"; redo(); });
    const mode = el("span", { class: "seg bmode" },
      segBtn(t("bBest"), o.mode === "best", () => { o.mode = "best"; redo(); }),
      segBtn(t("bFixed"), o.mode === "fixed", () => { o.mode = "fixed"; redo(); }));
    const skip = el("label", { class: "bskip" }, el("input", { type: "checkbox", checked: o.skipBusy }), t("bSkip"));
    skip.firstChild.addEventListener("change", (e) => { o.skipBusy = e.target.checked; redo(); });
    body.append(el("div", { class: "bctl" },
      el("label", {}, el("span", { class: "label" }, t("bStart")), start),
      el("div", {}, el("span", { class: "label" }, t("bRhythm")), rhythm, days),
      el("div", {}, el("span", { class: "label" }, t("bTime")), mode, o.mode === "fixed" ? hh : null),
      skip), el("p", { class: "hint btz" }, fill("bTz", { tz: bTz() })));

    const list = el("ol", { class: "blist" });
    const ready = bReady();
    if (ready.length && B.times.length < ready.length) list.append(el("p", { class: "err" }, t("bNoSlots")));
    let dragFrom = null;
    ready.forEach((it, i) => {
      const tm = B.times[i];
      const at = el("input", { type: "datetime-local", value: localVal(tm && tm.at), min: localDay() + "T00:00" });
      at.addEventListener("change", () => { B.times[i] = { at: at.value, basis: "edited" }; row.querySelector(".bbasis").textContent = t("bBasisEdited"); });
      const move = (d) => { const a = B.items.indexOf(it), b = B.items.indexOf(ready[i + d]); if (b < 0) return; [B.items[a], B.items[b]] = [B.items[b], B.items[a]]; bShow(); };
      const sc = Object.entries(it.score || {}).map(([p, v]) => (NET[p] || p) + " " + v).join(" · ");
      const row = el("li", { class: "brow", draggable: "true" },
        el("span", { class: "bgrip", "aria-hidden": "true" }, "⋮⋮"), el("span", { class: "bnum" }, i + 1),
        bThumb({ ...it, thumb: it.hasCover ? "cover" : (it.media[0] || {}).kind === "image" ? it.media[0].file : null, video: (it.media[0] || {}).kind === "video" ? it.media[0].file : null }, it.plan),
        el("span", { class: "bmeta" }, el("b", {}, it.name), el("small", {}, (it.caption || "").split("\n")[0]),
          el("span", { class: "bscore" }, sc, (it.warnings || []).length ? el("span", { class: "conf medium", title: it.warnings.join("\n") }, "! " + it.warnings.length) : null)),
        el("span", { class: "bwhen" }, at, el("small", { class: "bbasis" }, bBasis(tm))),
        el("span", { class: "bmove" },
          el("button", { class: "btn icon-btn", type: "button", "aria-label": t("bMoveUp"), disabled: i === 0, onclick: () => move(-1) }, "↑"),
          el("button", { class: "btn icon-btn", type: "button", "aria-label": t("bMoveDown"), disabled: i === ready.length - 1, onclick: () => move(1) }, "↓")));
      row.addEventListener("dragstart", (e) => { dragFrom = i; row.classList.add("drag"); e.dataTransfer.effectAllowed = "move"; });
      row.addEventListener("dragend", () => row.classList.remove("drag"));
      row.addEventListener("dragover", (e) => { e.preventDefault(); row.classList.add("over"); });
      row.addEventListener("dragleave", () => row.classList.remove("over"));
      row.addEventListener("drop", (e) => {
        e.preventDefault(); row.classList.remove("over");
        if (dragFrom == null || dragFrom === i) return;
        const a = B.items.indexOf(ready[dragFrom]), [moved] = B.items.splice(a, 1);
        B.items.splice(B.items.indexOf(ready[i]) + (dragFrom < i ? 1 : 0), 0, moved);
        bShow();
      });
      list.append(row);
    });
    const blocked = B.items.filter((i) => !bReady().includes(i));
    if (blocked.length) {
      const sec = el("div", { class: "bblocked" }, el("h3", {}, t("bBlocked")));
      blocked.forEach((it) => sec.append(el("div", { class: "brow-x" }, el("b", {}, it.name),
        el("small", {}, it.error || (it.sent ? t("bSent") : (it.blocking || []).join(" · "))),
        el("span", { class: "row2" },
          (it.blocking || []).length ? el("button", { class: "btn", type: "button", onclick: async () => { try { await post("/api/note", { text: `Fix the post in '${it.folder}' so it can be batch scheduled: ${(it.blocking || []).join("; ")}` }); toast(t("sent")); } catch (e) { toast(e.message); } } }, t("bFixAsk")) : null,
          el("button", { class: "btn", type: "button", onclick: () => { B.items = B.items.filter((x) => x !== it); B.sel.delete(it.folder); bShow(); } }, t("bRemove"))))));
      body.append(list, sec);
    } else body.append(list);
    const n = Math.min(ready.length, B.times.length);
    body.append(el("div", { class: "actions" },
      el("button", { class: "btn", type: "button", onclick: () => { B.step = 1; bShow(); } }, t("bBack")),
      el("button", { class: "btn on", type: "button", disabled: !n || B.times.length < ready.length, onclick: () => { B.step = 3; bShow(); } }, t("bNext3") + " (" + n + ")")));
  }
  /* step 3 + progress */
  const bList = () => bReady().map((it, i) => ({ plan: it.plan, at: (B.times[i] || {}).at, name: it.name, it }));
  function bReview(body) {
    if (B.step === 4) return bProgress(body);
    const rows = bList();
    body.append(el("h2", { id: "mTitle" }, fill("bReviewTitle", { n: rows.length })), el("p", { class: "hint" }, t("bReviewHint")));
    const tl = el("ol", { class: "btimeline" });
    rows.forEach((r) => {
      const d = new Date(r.at.length === 16 ? r.at + ":00" : r.at);
      tl.append(el("li", {}, el("span", { class: "bday" }, el("b", {}, d.toLocaleDateString(loc(), { weekday: "short", timeZone: r.at.length === 16 ? undefined : bTz() })),
        el("small", {}, d.toLocaleDateString(loc(), { day: "numeric", month: "short", timeZone: r.at.length === 16 ? undefined : bTz() }))),
        el("span", { class: "btime" }, d.toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit", hour12: state.h12, timeZone: r.at.length === 16 ? undefined : bTz() })),
        el("span", { class: "bmeta" }, el("b", {}, r.name), el("small", {}, (r.it.caption || "").split("\n")[0]))));
    });
    const word = el("input", { type: "text", placeholder: "go", autocomplete: "off", spellcheck: "false", class: "bgo" });
    const err = el("div", { class: "err", role: "alert" });
    const goBtn = el("button", { class: "btn on big", type: "button", disabled: true }, fill("bGo", { n: rows.length }));
    word.addEventListener("input", () => { goBtn.disabled = word.value.trim().toLowerCase() !== "go"; });
    word.addEventListener("keydown", (e) => { if (e.key === "Enter" && !goBtn.disabled) goBtn.click(); });
    goBtn.addEventListener("click", async () => {
      goBtn.disabled = true; err.textContent = ""; goBtn.textContent = t("bWorking");
      try { await bApi("/api/batch", { op: "run", confirm: word.value, items: rows.map((r) => ({ plan: r.plan, at: r.at })) }); B.step = 4; bShow(); }
      catch (e) { err.textContent = e.message; goBtn.textContent = fill("bGo", { n: rows.length }); goBtn.disabled = false; }
    });
    body.append(tl, el("label", { class: "bconfirm" }, el("span", {}, fill("typeGo", { w: "go" })), word), err,
      el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => { B.step = 2; bShow(); } }, t("bBack")), goBtn));
  }
  function bProgress(body) {
    const head = el("h2", { id: "mTitle" }, t("bWorking"));
    const list = el("ol", { class: "bprog" });
    const acts = el("div", { class: "actions" });
    body.append(head, list, acts);
    const tick = async () => {
      let st; try { st = await bApi("/api/batch"); } catch (e) { return; }
      list.innerHTML = "";
      (st.items || []).forEach((r) => list.append(el("li", { class: "bp-" + r.state },
        el("i", { "aria-hidden": "true" }), el("b", {}, r.name), el("small", {}, dt(r.at)),
        el("span", { class: "label" }, t({ queued: "bQueued", sending: "bSending", done: "bDone", failed: "bFailed" }[r.state])),
        r.state === "done" && r.postId && st.state !== "running" ? el("button", { class: "btn danger-ghost cancel-btn", type: "button", onclick: () => openCancel(rowByPost(r.postId)) }, t("cCancelShort")) : "",
        r.error ? el("div", { class: "zerr" }, r.error) : null)));
      if (st.state !== "running") {
        clearInterval(B.poll); B.poll = null;
        const ok = (st.items || []).filter((r) => r.state === "done").length, bad = (st.items || []).length - ok;
        head.textContent = bad ? fill("bSomeFailed", { ok, bad }) : fill("bAllDone", { n: ok });
        acts.innerHTML = "";
        acts.append(el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close")),
          el("button", { class: "btn on", type: "button", onclick: () => closeModal(() => { lastZSig = ""; loadZernio(); go("plan"); }) }, t("bSeeCal")));
        B.sel.clear(); B.folders = []; lastSig = ""; load(false); lastZSig = ""; loadZernio();
      }
    };
    clearInterval(B.poll); B.poll = setInterval(tick, 900); tick();
  }

  /* ---------- follower goal: where it comes from, and changing it ---------- */
  const niceUp = (x) => { const e = 10 ** Math.floor(Math.log10(Math.max(1, x))); return [1, 2, 2.5, 5, 10].map((k) => k * e).find((v) => v >= x); };
  function goalPicks(cur) {
    const out = [];
    [1.25, 1.5, 2, 5].forEach((f) => { const v = niceUp(Math.max(cur + 1, cur * f)); if (!out.includes(v)) out.push(v); });
    return out.slice(0, 4);
  }
  function renderGoalInfo(g, cur) {
    const host = $("#goalInfo"); host.innerHTML = "";
    if (cur == null) { host.append(el("p", { class: "hint" }, t("goalNeed"))); return; }
    const reached = g && cur >= g;
    host.append(el("p", { class: "goal-now" + (reached ? " done" : "") }, reached ? t("goalReached")
      : t("goalNow").replace("{c}", fmt(cur)).replace("{r}", fmt(Math.max(0, (g || 0) - cur)))));
    host.append(el("details", { class: "goal-how" }, el("summary", {}, t("goalHow")),
      el("p", {}, t("goalSet").replace("{g}", fmt(g)) + " " + t("goalSrc")), el("p", {}, t("goalLive"))));
    host.append(el("button", { class: "btn" + (reached ? " on" : ""), type: "button", onclick: () => openGoal(g, cur) }, t("goalEdit")));
  }
  function openGoal(g, cur, pf, acc) {
    showModal("goal", (body) => {
      const inp = el("input", { type: "number", min: String(cur + 1), step: "1", inputmode: "numeric", placeholder: t("goalPh"), value: g || "" });
      const err = el("div", { class: "err", role: "alert" });
      const save = async (n) => {
        n = Math.round(Number(n));
        if (!n || n <= cur) { err.textContent = t("goalBad"); return; }
        try {
          const r = await fetch("/api/goal", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify({ followers: n, platform: pf || "", account: acc || "" }) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok || !j.ok) throw new Error(j.error || "HTTP " + r.status);
          closeModal(() => { toast(t("goalSaved")); lastSig = ""; load(false); lastZSig = ""; loadZernio(); });
        } catch (e) { err.textContent = e.message; }
      };
      const picks = el("div", { class: "opts goal-picks" });
      goalPicks(cur).forEach((v) => picks.append(el("button", { class: "btn" + (v === g ? " on" : ""), type: "button", onclick: () => { inp.value = v; save(v); } }, fmt(v))));
      const form = el("form", { class: "row2 keyform" }, inp, el("button", { class: "btn on", type: "submit" }, t("save")));
      form.addEventListener("submit", (e) => { e.preventDefault(); save(inp.value); });
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("goal")),
        el("h2", { id: "mTitle" }, t("goalTitle")),
        el("p", { class: "hint" }, t("goalNow").replace("{c}", fmt(cur)).replace("{r}", fmt(Math.max(0, (g || 0) - cur)))),
        el("div", { class: "label", style: "margin:14px 0 6px" }, t("goalQuick")), picks, form, err,
        el("p", { class: "hint" }, t("goalLive")),
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel"))));
    });
  }

  /* ---------- this post ---------- */
  function highlight(text) {
    return esc(text).replace(/(^|[\s(])(#[\w؀-ۿ_]+)/g, '$1<span class="ht">$2</span>');
  }

  function renderPost() {
    const p = state.data && state.data.plan;
    const status = $("#postStatus");
    status.innerHTML = "";
    if (!p) {
      status.append(el("div", { class: "status-banner" }, el("span", { class: "dot" }), t("noPlan")));
      ["#mediaStrip", "#platSwitch", "#captionBox", "#checkList", "#tipList", "#planList", "#bestTime"].forEach((s) => ($(s).innerHTML = ""));
      $("#scoreRing").innerHTML = "";
      return;
    }
    const msg = p.status === "published" ? t("published")
      : p.status === "scheduled" ? t("scheduled") + " " + dt(p.schedule.at)
      : p.status === "awaiting_approval" ? t("awaiting") : t("draft");
    const pid = (p.result || {}).postId;
    status.append(el("div", { class: "status-banner" }, el("span", { class: "dot" }), msg,
      pid && ["scheduled", "published"].includes(p.status) ? el("button", { class: "btn danger-ghost cancel-btn", type: "button", style: "margin-inline-start:auto",
        onclick: () => openCancel(rowByPost(pid)) }, p.status === "published" ? t("cRemoveBtn") + "…" : t("cThis") + "…") : ""));
    const inc = inRows(), ik = inc.findIndex((x) => x.id === p.id);
    if (ik >= 0) status.append(el("div", { class: "in-strip" },
      el("span", {}, fill("inStrip", { from: inFrom(inc[ik]), k: ik + 1, n: inc.length })),
      inc.length > 1 ? el("button", { class: "btn", type: "button", disabled: !inNextId(-1), onclick: () => inGoNext(-1) }, t("inPrev")) : null,
      inc.length > 1 ? el("button", { class: "btn", type: "button", disabled: !inNextId(1), onclick: () => inGoNext(1) }, t("inNextShort")) : null,
      el("button", { class: "btn", type: "button", onclick: (e) => { e.stopPropagation(); toggleIn(true); } }, t("inList"))));

    $("#postType").textContent = (p.type || "").toUpperCase() + " · " + (p.media || []).length + " FILE" + ((p.media || []).length === 1 ? "" : "S");
    const strip = $("#mediaStrip");
    const mkey = (p.media || []).map((m) => m.file + m.bytes).join("|") + p.id;
    if (strip.dataset.key !== mkey) { strip.dataset.key = mkey; strip.innerHTML = ""; } else { strip.dataset.same = "1"; }
    if (!strip.dataset.same) (p.media || []).forEach((m) => {
      const src = "/media?f=" + encodeURIComponent(m.file) + "&plan=" + encodeURIComponent(p.id);
      const node = m.kind === "video" ? el("video", { src, muted: true, controls: true, preload: "metadata", playsinline: true })
        : m.kind === "image" ? el("img", { src, alt: m.file, loading: "lazy" })
        : el("div", { class: "empty", style: "width:160px;height:200px;display:grid;place-items:center;border:1px solid var(--bps-line)" }, "PDF");
      strip.append(el("figure", {}, node, el("figcaption", {}, m.file + (m.width ? ` · ${m.width}×${m.height}` : "") + (m.duration ? ` · ${m.duration}s` : ""))));
    });

    delete strip.dataset.same;
    const plats = p.platforms || [];
    if (!plats.includes(state.plat)) state.plat = plats[0];
    renderPostTo(p);
    const sw = $("#platSwitch"); sw.innerHTML = "";
    plats.forEach((pl) => sw.append(el("button", { class: "btn" + (pl === state.plat ? " on" : ""), type: "button", onclick: () => { state.plat = pl; renderPost(); } },
      "📝 " + t("capOf").replace("{p}", NET_NAME[pl] || pl))));
    renderTargets(p);
    const cap = (p.captions || {})[state.plat] ?? (p.captions || {}).default ?? "";
    $("#captionBox").innerHTML = highlight(cap);
    $("#captionBox").parentNode.querySelectorAll(":scope > .li-pv-main").forEach((x) => x.remove());
    if (state.plat === "linkedin") { const lx = liExtraPreview(p); if (lx) $("#captionBox").after(lx); }
    $("#captionBox").parentNode.querySelectorAll(":scope > .rw-bar").forEach((x) => x.remove());
    { const bar = rwBar(p); if (bar) $("#captionBox").after(bar); }
    const pvh = $("#captionBox").closest(".card").querySelector("header"), abb = pvh.querySelector(".ab-open");
    if (abEligible(p) && !abb) pvh.insertBefore(el("button", { class: "btn sm ab-open", type: "button", onclick: () => openAbTest() }, "🅰🅱 " + t("abOpen")), $("#imgPreview"));
    else if (!abEligible(p) && abb) abb.remove();

    const list = $("#checkList"); list.innerHTML = "";
    const checks = (p.checks || []).filter((c) => !c.platform || c.platform === state.plat);
    const order = { fail: 0, warn: 1, info: 2, pass: 3 };
    const passed = checks.filter((c) => c.status === "pass"), open_ = checks.filter((c) => c.status !== "pass");
    const fold = passed.length > 2;
    const showList = fold && !state.showPass ? open_ : checks;
    showList.sort((a, b) => order[a.status] - order[b.status]).forEach((c) => {
      const fixable = c.status !== "pass";
      const li = el("li", fixable ? { class: "fixable", role: "button", tabindex: "0", title: t("clickToFix") } : {},
        el("span", { class: "tag " + c.status }, c.status.toUpperCase()),
        el("div", {}, el("div", {}, c.msg), c.fix ? el("div", { class: "fix" }, c.fix) : null, el("div", { class: "sub" }, c.id)),
        fixable ? el("span", { class: "fixme" }, (((state.data.plan || {}).fixRequests || {})[c.id + ":" + (c.platform || state.plat)] || (state.fixAsked && state.fixAsked[c.id + ":" + state.plat])) ? t("fixAsked") : t("fixIt")) : null);
      if (fixable) {
        const open = () => openFixRequest(c);
        li.addEventListener("click", open);
        li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
      }
      list.append(li);
    });
    if (fold) list.append(el("li", { class: "pass-sum", role: "button", tabindex: "0", "aria-expanded": String(!!state.showPass),
      onclick: () => { state.showPass = !state.showPass; renderAll(); },
      onkeydown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); state.showPass = !state.showPass; renderAll(); } } },
      el("span", { class: "tag pass" }, "✓"), el("div", {}, el("b", {}, t("passSum").replace("{n}", passed.length))), el("span", { class: "fixme" }, state.showPass ? t("passHide") : t("passShow"))));
    const bad = checks.filter((c) => c.status === "fail").length, warn = checks.filter((c) => c.status === "warn").length;
    $("#checkCount").textContent = `${bad} FAIL · ${warn} WARN`;

    const sc = (p.score && p.score[state.plat]) || p.score || {};
    ring($("#scoreRing"), sc.value ?? 0, 100, "score");
    const tips = $("#tipList"); tips.innerHTML = "";
    (sc.tips || []).forEach((tp) => tips.append(el("li", {}, el("b", {}, "+" + tp.points), tp.tip)));

    const pl = $("#planList"); pl.innerHTML = "";
    const row = (k, v) => { pl.append(el("dt", {}, t(k)), el("dd", {}, v)); };
    row("type", p.type || "–");
    row("platforms", plats.join(" · ") || "–");
    row("when", p.schedule && p.schedule.at ? dt(p.schedule.at) : t("now"));
    const ig = (p.settings || {}).instagram || {};
    if (plats.includes("instagram")) {
      if (p.type === "reel") row("trial", ig.trial ? t("on") + " · " + t(ig.graduation === "MANUAL" ? "trialManual" : "trialAuto") : t("off"));
      if (p.type === "reel") row("cover", p.cover ? p.cover.file : t("off"));
      row("location", ig.locationName || t("off"));
      row("firstComment", ig.firstComment || t("off"));
      row("collab", (ig.collaborators || []).map((u) => "@" + u).join(" ") || t("off"));
    }
    const dm = p.dm || {};
    row("dmGift", dm.enabled ? `“${dm.keyword}”${dm.followGate ? " · " + t("followGated") : ""}` : t("off"));
    if (hasNetSettings(p) || Object.keys(p.skipped_reasons || {}).length) {
      const tt = (p.settings || {}).tiktok || {}, sc = (p.settings || {}).snapchat || {};
      const bits = [];
      if (igReel(p)) bits.push("Instagram: " + t("trial") + " " + (ig.trial ? t("on") : t("off")));
      if (plats.includes("tiktok")) bits.push("TikTok: " + (tt.privacyLevel ? t("nsPriv_" + tt.privacyLevel) : t("nsPick")));
      if (plats.includes("snapchat")) bits.push("Snapchat: " + t({ story: "nsStory", saved_story: "nsSaved", spotlight: "nsSpot" }[sc.contentType || "story"]));
      if (plats.includes("linkedin")) { const lk = ((p.settings || {}).linkedin || {}).kind || "post"; bits.push("LinkedIn: " + t({ post: "liPost", poll: "liPoll", repost: "liRepost" }[lk])); }
      if (plats.includes("facebook")) { const ff = (p.settings || {}).facebook || {}; bits.push("Facebook: " + t({ feed: "nsFeed", reel: "nsReel", story: "nsFbStory" }[ff.format || (p.type === "reel" ? "reel" : "feed")]) + (ff.draft ? " · draft" : "")); }
      Object.values(p.skipped_reasons || {}).forEach((r) => bits.push(t("nsSkipped") + ": " + r));
      row("nsTitle", el("span", {}, bits.join(" · ") + " ", editableNow() ? el("button", { class: "btn sm ns-open", type: "button", onclick: openNetSettings }, t("nsChange")) : null));
    }

    const bt = p.bestTime || {};
    $("#btBasis").textContent = bt.basis === "data" ? t("basisData") + (bt.sample ? ` · n=${bt.sample}` : "") : t("basisNone");
    const bth = $("#bestTime"); bth.innerHTML = "";
    if (bt.slots && bt.slots.length) {
      bt.slots.slice(0, 3).forEach((s, i) => bth.append(el("div", { class: "bars" }, el("div", { class: "row" },
        el("span", { class: "mono" }, `${t("days")[s.day]} ${hourLabel(s.hour)}`),
        el("div", { class: "track" }, el("div", { class: "fill", style: `width:${Math.round(s.relative * 100)}%` })),
        el("span", { class: "n" }, i === 0 ? "BEST" : "")))));
    }
    if (bt.note) bth.append(el("p", { class: "empty" }, bt.note));
  }

  /* ---------- growth ---------- */
  function lineChart(host, series, rangeEl) {
    if (!series || series.length < 2) { host.innerHTML = `<p class="empty">${esc(t("noData"))}</p>`; return; }
    const W = Math.max(320, Math.round(host.clientWidth) || 640), H = 200, P = 30;
    const vs = series.map((d) => d.value), min = Math.min(...vs), max = Math.max(...vs), span = max - min || 1;
    const PR = 14 + 7.5 * Math.max(...[min, min + span / 2, max].map((v) => fmt(Math.round(v)).length));   // room for the y labels
    const x = (i) => P + (i * (W - P - PR)) / (series.length - 1);
    const y = (v) => H - P - ((v - min) * (H - P * 2)) / span;
    const pts = series.map((d, i) => `${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(" ");
    const area = `${x(0)},${H - P} ${pts} ${x(series.length - 1)},${H - P}`;
    const ticks = [min, min + span / 2, max].map((v) => `<line class="grid" x1="${P}" x2="${W - PR}" y1="${y(v)}" y2="${y(v)}"/><text x="${W - PR + 6}" y="${y(v) + 3}">${esc(fmt(Math.round(v)))}</text>`).join("");
    const lastI = series.length - 1;
    host.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="followers over time">
      ${ticks}<polygon class="area" points="${area}"/><polyline class="line" points="${pts}"/>
      <rect x="${x(lastI) - 4}" y="${y(series[lastI].value) - 4}" width="8" height="8" fill="var(--bps-lime)"/>
      <text x="${P}" y="${H - 8}">${esc(series[0].date)}</text><text x="${W - PR}" y="${H - 8}" text-anchor="end">${esc(series[lastI].date)}</text></svg>`;
    if (rangeEl) { rangeEl.textContent = t("daysN").replace("{n}", fmt(series.length)); folFresh(); }
  }

  /* Followers: the total line, or the growth per day / week / month as bars (the user picks; remembered). */
  state.folView = (() => { try { return localStorage.getItem("bps.folView") || "total"; } catch (e) { return "total"; } })();
  const FOL_VIEWS = ["total", "day", "week", "month"];
  function followersChart(host, series, rangeEl) {
    host.classList.add("fol-host");
    host._fol = () => followersChart(host, series, rangeEl);
    host.innerHTML = "";
    const seg = el("div", { class: "seg fol-seg", role: "group", "aria-label": t("folViewLbl") });
    FOL_VIEWS.forEach((v) => seg.append(el("button", { class: "btn sm" + (state.folView === v ? " on" : ""), type: "button", "aria-pressed": String(state.folView === v), title: t("folTip_" + v),
      onclick: () => {
        state.folView = v; try { localStorage.setItem("bps.folView", v); } catch (e) {}
        document.querySelectorAll(".fol-host").forEach((h) => h._fol && h._fol());   // every Followers card follows the choice
      } }, t("folV_" + v))));
    const box = el("div", { class: "fol-box" }), sum = el("p", { class: "fol-sum" });
    host.append(seg, box, sum);
    host._w = host.clientWidth;
    if (!series || series.length < 2 || state.folView === "total") lineChart(box, series, rangeEl);
    else gainChart(box, sum, series, state.folView, rangeEl);
    // drawn while hidden (another tab) or the window changed size: redraw at the real width, so labels stay readable
    if (!host._ro && window.ResizeObserver) {
      host._ro = new ResizeObserver(() => { const w = host.clientWidth; if (w && Math.abs(w - (host._w || 0)) > 8 && host._fol) host._fol(); });
      host._ro.observe(host);
    }
  }
  // New followers per period from the daily follower counts: the count at the end of the period minus the one before it.
  function folGains(series, unit) {
    const day = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
    const pts = series.filter((d) => d.date && d.value != null).map((d) => ({ t: day(d.date), v: d.value })).sort((a, b) => a.t - b.t);
    if (pts.length < 2) return [];
    const D = 86400000, at = (t) => { let r = null; for (const p of pts) { if (p.t <= t) r = p.v; else break; } return r; };
    const first = pts[0].t, last = pts[pts.length - 1].t, out = [];
    if (unit === "day") {
      for (let i = 1; i < pts.length; i++) out.push({ from: pts[i].t, to: pts[i].t, gain: pts[i].v - pts[i - 1].v });
      return out.slice(-30);
    }
    if (unit === "week") {          // 7-day blocks ending on the latest count (this week = the last 7 days)
      for (let end = last; end >= first && out.length < 13; end -= 7 * D) {
        const start = end - 6 * D, prev = at(start - D);
        const inside = pts.filter((p) => p.t >= start && p.t <= end);
        if (!inside.length) break;
        out.unshift({ from: start, to: end, gain: at(end) - (prev != null ? prev : inside[0].v), partial: prev == null });
        if (prev == null) break;
      }
      return out;
    }
    const months = {};                // calendar months; the current one is "so far"
    pts.forEach((p) => { const d = new Date(p.t), k = d.getUTCFullYear() * 12 + d.getUTCMonth(); (months[k] ||= []).push(p); });
    Object.keys(months).map(Number).sort((a, b) => a - b).forEach((k) => {
      const ps = months[k], prev = months[k - 1];
      const from = Date.UTC(Math.floor(k / 12), k % 12, 1), to = Date.UTC(Math.floor(k / 12), k % 12 + 1, 0);
      out.push({ from, to, month: true, gain: ps[ps.length - 1].v - (prev ? prev[prev.length - 1].v : ps[0].v), partial: !prev, soFar: last < to });
    });
    return out;
  }
  function gainChart(host, sum, series, unit, rangeEl) {
    const g = folGains(series, unit);
    if (!g.length) { host.innerHTML = `<p class="empty">${esc(t("noData"))}</p>`; return; }
    const dfmt = (ts, o) => new Intl.DateTimeFormat(loc(), { timeZone: "UTC", ...o }).format(new Date(ts));
    const lbl = (b) => b.month ? dfmt(b.from, { month: "short" }) : dfmt(b.from, { day: "numeric", month: "short" });
    const long = (b) => b.month ? dfmt(b.from, { month: "long", year: "numeric" }) + (b.soFar ? " · " + t("folSoFar") : "")
      : b.from === b.to ? dfmt(b.from, { weekday: "short", day: "numeric", month: "short" })
      : dfmt(b.from, { day: "numeric", month: "short" }) + " – " + dfmt(b.to, { day: "numeric", month: "short" });
    const sign = (v) => (v > 0 ? "+" : "") + fmt(v);
    const W = Math.max(320, Math.round(host.clientWidth) || 640), H = 200, P = 30, PR = 10;
    const vs = g.map((b) => b.gain), hi = Math.max(0, ...vs), lo = Math.min(0, ...vs), span = hi - lo || 1;
    const y = (v) => P - 6 + ((hi - v) * (H - P * 2 + 6)) / span, bw = (W - P - PR) / g.length, gap = Math.min(6, bw * 0.25);
    const every = Math.ceil(g.length / Math.max(2, Math.floor((W - P - PR) / 64)));   // x labels that fit
    const bars = g.map((b, i) => {
      const x0 = P + i * bw + gap / 2, w = Math.max(2, bw - gap), top = Math.min(y(b.gain), y(0)), h = Math.max(1.5, Math.abs(y(b.gain) - y(0)));
      const tip = `${long(b)}: ${sign(b.gain)} ${t("followers")}` + (b.partial ? " · " + t("folPartial") : "");
      return `<g class="fol-bar${b.gain < 0 ? " neg" : ""}${b.soFar || (unit !== "month" && i === g.length - 1) ? " now" : ""}"><title>${esc(tip)}</title>
        <rect x="${x0.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(3, w / 3).toFixed(1)}"/>
        ${g.length <= 14 && b.gain ? `<text class="v" x="${(x0 + w / 2).toFixed(1)}" y="${(top - 4).toFixed(1)}" text-anchor="middle">${esc(sign(b.gain))}</text>` : ""}
        ${i % every === (g.length - 1) % every ? `<text x="${(x0 + w / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle">${esc(lbl(b))}</text>` : ""}</g>`;
    }).join("");
    host.innerHTML = `<svg class="chart fol-gains" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(t("folV_" + unit))}">
      <line class="axis" x1="${P}" x2="${W - PR}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}"/>${bars}</svg>`;
    const full = g.filter((b) => !b.partial && !b.soFar), base = full.length ? full : g;
    const avg = Math.round(base.reduce((a, b) => a + b.gain, 0) / base.length);
    const whole = g.filter((b) => !b.partial), now = g[g.length - 1];          // a month so far can still be the best
    const best = (whole.length ? whole : g).reduce((a, b) => (b.gain > a.gain ? b : a), (whole.length ? whole : g)[0]);
    sum.innerHTML = "";
    sum.append(el("span", {}, t("folAvg_" + unit).replace("{n}", sign(avg))),
      el("span", {}, t("folBest").replace("{p}", long(best)).replace("{n}", sign(best.gain))),
      el("span", {}, t("folLatest").replace("{p}", long(now)).replace("{n}", sign(now.gain))));
    if (rangeEl) { rangeEl.textContent = t("folRange_" + unit).replace("{n}", fmt(g.length)); folFresh(); }
  }

  function delta(cur, prev) {
    if (cur == null || prev == null || prev === 0) return null;
    return Math.round(((cur - prev) / prev) * 100);
  }

  state.net = (() => { try { return localStorage.getItem("bps.net") || "all"; } catch (e) { return "all"; } })();
  // Growth → network → account. Tabs list networks (with how many accounts), so 20 accounts
  // never crowd the bar; inside a network, pick "All accounts" or one account.
  state.netAcc = (() => { try { return JSON.parse(localStorage.getItem("bps.netAcc") || "{}"); } catch (e) { return {}; } })();
  state.netPins = (() => { try { return JSON.parse(localStorage.getItem("bps.netPins") || "[]"); } catch (e) { return []; } })();
  state.netQ = ""; state.netSort = { key: "followers", dir: -1 };
  const saveNet = () => { try { localStorage.setItem("bps.net", state.net); localStorage.setItem("bps.netAcc", JSON.stringify(state.netAcc)); localStorage.setItem("bps.netPins", JSON.stringify(state.netPins)); } catch (e) {} };
  const netGroups = () => {
    const g = {};
    ((state.z && state.z.networks) || []).forEach((n) => (g[n.platform] ||= []).push(n));
    Object.values(g).forEach((l) => l.sort((a, b) => (state.netPins.includes(b.accountId) - state.netPins.includes(a.accountId)) || ((b.followers || 0) - (a.followers || 0))));
    return g;
  };
  // Growth tabs: one per network that has accounts in Zernio ("LinkedIn · 3"). A network with
  // several accounts opens a dropdown of them (All accounts + each one, with pins and search);
  // one account opens straight away. "+ Connect" adds another network or account through Zernio.
  state.netMenu = null;
  function renderNetTabs() {
    const host = $("#netTabs"); if (!host) return;
    const groups = netGroups(), pfs = Object.keys(groups);
    host.innerHTML = "";
    if (!pfs.length) { host.hidden = true; return; }
    host.hidden = false;
    if (state.net !== "all" && !groups[state.net]) state.net = "all";
    const bar = el("div", { class: "net-tabrow", role: "tablist" });
    bar.append(el("button", { class: "net-tab" + (state.net === "all" ? " on" : ""), type: "button", role: "tab", "aria-selected": String(state.net === "all"),
      onclick: () => { state.net = "all"; state.netMenu = null; saveNet(); renderGrowth(); } }, t("ntAll")));
    pfs.forEach((pf) => {
      const list = groups[pf], many = list.length > 1, on = state.net === pf;
      const cur = state.netAcc[pf] || "all", curN = list.find((n) => n.accountId === cur);
      const lbl = (NET_NAME[pf] || pf) + (many ? (on && curN ? " · " + handle(curN.username || curN.name || "?") : " · " + list.length) : list[0].username ? " · " + handle(list[0].username) : "");
      const wrap = el("div", { class: "net-tabwrap" });
      wrap.append(el("button", { class: "net-tab" + (on ? " on" : ""), type: "button", role: "tab", "aria-selected": String(on), "aria-haspopup": many ? "listbox" : null, "aria-expanded": many ? String(state.netMenu === pf) : null,
        onclick: () => { if (!many) { state.net = pf; state.netMenu = null; saveNet(); renderGrowth(); return; } state.netMenu = state.netMenu === pf ? null : pf; renderNetTabs(); } },
        lbl, many ? el("span", { class: "net-caret", "aria-hidden": "true" }, "▾") : null));
      if (many && state.netMenu === pf) wrap.append(netMenu(pf, list));
      bar.append(wrap);
    });
    bar.append(el("button", { class: "net-tab net-add", type: "button", onclick: () => openConnectChooser() }, "+ " + t("ntConnect")));
    host.append(bar);
  }
  function netMenu(pf, list) {
    const cur = state.net === pf ? (state.netAcc[pf] || "all") : null;
    const pick = (id) => { state.net = pf; state.netAcc[pf] = id; state.netMenu = null; state.netQ = ""; saveNet(); renderGrowth(); };
    const menu = el("div", { class: "net-menu", role: "listbox" });
    const q = state.netQ.trim().toLowerCase();
    if (list.length > 8) {
      const inp = el("input", { type: "search", class: "acc-search", placeholder: t("ntFind"), value: state.netQ, "aria-label": t("ntFind") });
      inp.addEventListener("input", () => { state.netQ = inp.value; renderNetTabs(); const x = $("#netTabs .acc-search"); if (x) { x.focus(); x.setSelectionRange(x.value.length, x.value.length); } });
      menu.append(inp);
    }
    const row = (id, label, n) => {
      const pinned = n && state.netPins.includes(n.accountId);
      return el("div", { class: "net-opt" + (cur === id ? " on" : ""), role: "option", "aria-selected": String(cur === id) },
        el("button", { class: "net-opt-main", type: "button", onclick: () => pick(id) },
          n ? (n.picture ? el("img", { src: n.picture, alt: "", referrerpolicy: "no-referrer", loading: "lazy" }) : el("span", { class: "net-opt-ph" }, (n.username || "?")[0].toUpperCase())) : el("span", { class: "net-opt-ph all" }, "∑"),
          el("span", { class: "net-opt-txt" }, el("b", {}, label), n && n.followers != null ? el("small", {}, fmt(n.followers) + " " + t("followers")) : null)),
        n ? el("button", { class: "acc-pin" + (pinned ? " on" : ""), type: "button", "aria-label": t(pinned ? "ntUnpin" : "ntPin"), title: t(pinned ? "ntUnpin" : "ntPin"),
          onclick: () => { state.netPins = pinned ? state.netPins.filter((x) => x !== n.accountId) : [...state.netPins, n.accountId]; saveNet(); renderNetTabs(); } }, pinned ? "★" : "☆") : null);
    };
    menu.append(row("all", t("ntAllAcc").replace("{n}", list.length).replace("{p}", NET_NAME[pf] || pf)));
    list.filter((n) => !q || (n.username || "").toLowerCase().includes(q) || (n.name || "").toLowerCase().includes(q))
      .forEach((n) => menu.append(row(n.accountId, handle(n.username || n.name || "?"), n)));
    return menu;
  }
  document.addEventListener("click", (e) => { if (state.netMenu && !e.target.closest(".net-tabwrap")) { state.netMenu = null; renderNetTabs(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && state.netMenu) { state.netMenu = null; renderNetTabs(); } });
  // the network dashboard for one account, or all accounts of a network added up
  function netView() {
    const list = netGroups()[state.net];
    if (!list) return null;
    const cur = state.netAcc[state.net] || "all";
    if (list.length === 1) return list[0];
    if (cur !== "all") { const one = list.find((n) => n.accountId === cur); if (one) return one; }
    const sum = (f) => { const v = list.map(f).filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
    const kp = (src) => { const o = {}; ["posts", "impressions", "reach", "views", "engagements", "comments", "shares", "saves", "followers"].forEach((k) => o[k] = sum((n) => (n[src] || {})[k]));
      const ers = list.map((n) => (n[src] || {}).er).filter((x) => x != null); o.er = ers.length ? Math.round(ers.reduce((a, b) => a + b, 0) / ers.length * 100) / 100 : null; return o; };
    const days = {}; list.forEach((n) => (n.series || []).forEach((r) => { days[r.date] = (days[r.date] || 0) + r.value; }));
    const full = Object.keys(days).sort().filter((d) => list.every((n) => (n.series || []).some((r) => r.date <= d)));
    const weeks = (list[0].weeks || []).map((w, i) => ({ from: w.from, posts: sum((n) => (n.weeks[i] || {}).posts), engagements: sum((n) => (n.weeks[i] || {}).engagements) }));
    return { platform: state.net, aggregate: true, accounts: list, name: t("ntAllAcc").replace("{n}", list.length).replace("{p}", NET_NAME[state.net] || state.net),
      followers: sum((n) => n.followers), change7: sum((n) => n.change7), change30: sum((n) => n.change30),
      series: full.map((d) => ({ date: d, value: days[d] })), kpis: kp("kpis"), kpisPrev: kp("kpisPrev"), weeks,
      top: list.flatMap((n) => (n.top || []).map((p) => ({ ...p, account: p.account || n.username }))).sort((a, b) =>
        ["likes", "comments", "shares", "saves"].reduce((s2, x) => s2 + (b.metrics[x] || 0), 0) - ["likes", "comments", "shares", "saves"].reduce((s2, x) => s2 + (a.metrics[x] || 0), 0)).slice(0, 5),
      bestTime: { basis: "pick" } };
  }
  // all accounts of a network side by side; click a row to open that account
  function accTable(list) {
    const S = state.netSort;
    const cols = [["account", "ntAccount"], ["followers", "ntFollowers"], ["change7", "ntCh7"], ["change30", "ntCh30"], ["posts", "ntPosts"], ["er", "ntER"], ["engagements", "ntEng"]];
    const val = (n, k) => k === "account" ? (n.username || "") : k === "posts" ? (n.kpis || {}).posts : k === "er" ? (n.kpis || {}).er : k === "engagements" ? (n.kpis || {}).engagements : n[k];
    const rows = list.slice().sort((a, b) => { const x = val(a, S.key), y = val(b, S.key); return (x == null) - (y == null) || (typeof x === "string" ? x.localeCompare(y) : (x - y)) * S.dir; });
    const sign = (v) => v == null ? "–" : (v > 0 ? "+" : "") + fmt(v);
    const tb = el("table", { class: "t acc-table" }, el("thead", {}, el("tr", {}, cols.map(([k, lbl], i) => el("th", { style: i ? "text-align:end" : "" },
      el("button", { class: "th-sort" + (S.key === k ? " on" : ""), type: "button", onclick: () => { state.netSort = { key: k, dir: S.key === k ? -S.dir : (k === "account" ? 1 : -1) }; renderGrowth(); } },
        t(lbl) + (S.key === k ? (S.dir > 0 ? " ↑" : " ↓") : "")))))));
    const body = el("tbody");
    rows.forEach((n) => { const go_ = () => { state.netAcc[state.net] = n.accountId; saveNet(); renderGrowth(); };
      const tr = el("tr", { class: "ntacc-row" },
      el("td", {}, el("button", { class: "acc-cell", type: "button", onclick: (e) => { e.stopPropagation(); go_(); } }, n.picture ? el("img", { src: n.picture, alt: "", referrerpolicy: "no-referrer", loading: "lazy" }) : null,
        el("b", {}, handle(n.username || n.name || "?")), state.netPins.includes(n.accountId) ? el("span", { class: "acc-star" }, "★") : null)),
      el("td", { class: "n" }, n.followers != null ? fmt(n.followers) : "–"), el("td", { class: "n" }, sign(n.change7)), el("td", { class: "n" }, sign(n.change30)),
      el("td", { class: "n" }, fmt((n.kpis || {}).posts)), el("td", { class: "n" }, (n.kpis || {}).er != null ? n.kpis.er + "%" : "–"), el("td", { class: "n" }, fmt((n.kpis || {}).engagements)));
      tr.addEventListener("click", go_);
      body.append(tr); });
    tb.append(body);
    return el("div", { class: "card" }, el("header", {}, el("h2", {}, t("ntCompare")), el("span", { class: "label" }, t("ntCompareHint"))), el("div", { class: "hscroll" }, tb));
  }
  const handle = (u) => /\s/.test(u) ? u : "@" + u;      // LinkedIn gives a name, not a handle
  function renderNetDash(n) {
    const host = $("#netDash"); host.innerHTML = "";
    const k = n.kpis || {}, kp = n.kpisPrev || {};
    const sign = (v) => v == null ? "–" : (v > 0 ? "+" : "") + fmt(v);
    // header
    host.append(el("div", { class: "card net-head" },
      n.picture ? el("img", { src: n.picture, alt: "", referrerpolicy: "no-referrer", loading: "lazy" }) : null,
      el("div", {}, el("div", { class: "label" }, NET_NAME[n.platform] || n.platform), el("h2", {}, [n.name, n.username && n.username !== n.name ? handle(n.username) : null].filter(Boolean).join(" "))),
      el("div", { class: "net-big" }, el("b", {}, n.followers != null ? fmt(n.followers) : "–"), el("span", { class: "label" }, t("ntFollowers"))),
      el("div", { class: "net-chips" },
        el("span", { class: "chip" + ((n.change7 || 0) > 0 ? " ok" : "") }, t("ntWeek").replace("{n}", sign(n.change7))),
        n.change30 != null ? el("span", { class: "chip" + (n.change30 > 0 ? " ok" : "") }, t("ntMonth").replace("{n}", sign(n.change30)))
          : n.changeSince != null ? el("span", { class: "chip" + (n.changeSince > 0 ? " ok" : ""), title: t("ntSinceTip") }, t("ntSince").replace("{n}", sign(n.changeSince)).replace("{d}", dt(n.since, { hour: undefined, minute: undefined, weekday: undefined }))) : null,
        n.followersUpdated ? el("span", { class: "label fol-fresh" }, t("folFresh").replace("{t}", ago(Date.parse(n.followersUpdated) / 1000))) : null)));
    if (n.aggregate) host.append(accTable(n.accounts));
    // KPIs: last 30 days vs the 30 before
    const tiles = [["ntPosts", "posts"], ["ntImpr", "impressions"], ["ntReach", "reach"], ["ntEng", "engagements"], ["ntER", "er"], ["ntNewF", "followers"]];
    const kg = el("div", { class: "grid g3 net-kpis" });
    tiles.forEach(([lbl, key]) => {
      const v = k[key], d = delta(v, kp[key]);
      kg.append(el("div", { class: "card kpi" }, el("div", { class: "label" }, t(lbl)),
        el("div", { class: "v" }, v == null ? "–" : key === "er" ? v + "%" : fmt(v)),
        el("div", { class: "d " + (d == null ? "" : d >= 0 ? "up" : "down") }, d == null ? " " : (d >= 0 ? "+" : "") + d + "%")));
    });
    host.append(el("p", { class: "label net-note" }, t("ntLast30")), kg);
    // followers + goal
    const chart = el("div", { class: "net-chart" }), ringHost = el("div", { class: "ring" });
    const goalBox = el("div", { class: "goal-info" });
    host.append(el("div", { class: "grid g-main" },
      el("div", { class: "card" }, el("header", {}, el("h2", {}, t("ntFollowers"))), chart),
      el("div", { class: "card net-goal" }, el("header", {}, el("h2", {}, t("ntGoal"))), ringHost, goalBox)));
    followersChart(chart, n.series);
    if (n.goal && n.followers != null) {
      ring(ringHost, n.followers, n.goal, "goal");
      goalBox.append(el("p", { class: "goal-now" + (n.followers >= n.goal ? " done" : "") }, n.followers >= n.goal ? t("goalReached")
        : t("goalNow").replace("{c}", fmt(n.followers)).replace("{r}", fmt(Math.max(0, n.goal - n.followers)))));
    } else { ringHost.innerHTML = ""; goalBox.append(el("p", { class: "hint" }, t(n.aggregate ? "ntGoalPerAcc" : "ntNoGoal"))); }
    if (n.followers != null && !n.aggregate) goalBox.append(el("button", { class: "btn", type: "button", onclick: () => openGoal(n.goal, n.followers, n.platform, n.accountId) }, n.goal ? t("goalEdit") : t("ntSetGoal")));
    // best times + rhythm
    const bt = n.bestTime || {}, bbox = el("div", { class: "net-best" });
    const good = (bt.slots || []).filter((sl) => sl.lift == null || sl.lift > 0);     // only times that beat your average
    if (bt.basis === "data" && good.length) good.forEach((sl, i) => bbox.append(el("div", { class: "net-slot" },
      el("b", { class: "mono" }, (i + 1) + " · " + t("days")[sl.day] + " " + hourLabel(sl.hour)),
      el("span", { class: "label" }, [sl.lift != null ? t("ntLift").replace("{l}", (sl.lift > 0 ? "+" : "") + sl.lift) : null, t("ntN").replace("{n}", sl.posts), t("ntConf_" + sl.confidence)].filter(Boolean).join(" · ")))));
    else bbox.append(el("p", { class: "hint" }, t(bt.basis === "pick" ? "ntBestPick" : "ntBestNone")));
    const wk = n.weeks || [], mx = Math.max(1, ...wk.map((w) => w.posts));
    const bars = el("div", { class: "net-bars" }, wk.map((w) => el("div", { class: "net-bar", title: `${w.from} · ${t("ntN").replace("{n}", w.posts)} · ${fmt(w.engagements)} ${t("ntEng").toLowerCase()}` },
      el("i", { style: `height:${Math.round(w.posts * 100 / mx)}%` }), el("small", {}, String(w.posts)))));
    host.append(el("div", { class: "grid g2" },
      el("div", { class: "card" }, el("header", {}, el("h2", {}, t("ntBest"))), bbox),
      el("div", { class: "card" }, el("header", {}, el("h2", {}, t("ntRhythm")), el("span", { class: "label" }, t("ntRhythmHint"))), bars)));
    // top posts
    const tp = el("div", {});
    if (!(n.top || []).length) tp.append(el("p", { class: "empty" }, t("ntNoPosts")));
    else {
      const tb = el("table", { class: "t" }, el("thead", {}, el("tr", {}, ["post", "ntImpr", "ntReach", "ntEng", "ntER"].map((h, i) => el("th", { style: i ? "text-align:end" : "" }, t(h))))));
      const body = el("tbody");
      n.top.forEach((p) => body.append(el("tr", {},
        el("td", {}, el("div", { class: "cap", style: "unicode-bidi:plaintext" }, (p.caption || "").split("\n")[0] || "—"),
          el("div", { class: "label tp-meta" }, (n.aggregate && p.account ? handle(p.account) + " · " : "") + (p.publishedAt || "").slice(0, 10), p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener" }, " · " + t("ntOpen") + " ↗") : null, viewBtn(rowFor(p.url)))),
        el("td", { class: "n" }, fmt(p.metrics.impressions)), el("td", { class: "n" }, fmt(p.metrics.reach)),
        el("td", { class: "n" }, fmt(["likes", "comments", "shares", "saves"].reduce((a, x) => a + (p.metrics[x] || 0), 0))),
        el("td", { class: "n" }, p.metrics.engagementRate != null ? p.metrics.engagementRate + "%" : "–"))));
      tb.append(body); tp.append(el("div", { class: "hscroll" }, tb));
    }
    host.append(el("div", { class: "card" }, el("header", {}, el("h2", {}, t("ntTop")), el("span", { class: "label" }, t("ntTopHint"))), tp));
    host.append(netAudience(n));
  }
  // where this account's followers are (or every account of the network, added up)
  function netAudience(n) {
    const box = el("div", { class: "net-aud" });
    let a = n.audience || {}, sub = t("ntAudSub");
    if (n.aggregate) {
      const ok = (n.accounts || []).filter((x) => x.audience && x.audience.status === "ok");
      if (ok.length) {
        const merged = {};
        ok.forEach((x) => Object.entries(x.audience.demo || {}).forEach(([k, rows]) => {
          const m = (merged[k] ||= {}); rows.forEach((r) => { m[r.name] = (m[r.name] || 0) + r.value; }); }));
        const demo = {};
        Object.entries(merged).forEach(([k, m]) => { demo[k] = Object.entries(m).map(([name, value]) => ({ name, value }));
          if (k !== "ages") demo[k].sort((p, q) => q.value - p.value); else demo[k].sort((p, q) => parseInt(p.name) - parseInt(q.name)); });
        a = { status: "ok", demo };
        sub = t("ntAudAll").replace("{n}", ok.length).replace("{t}", (n.accounts || []).length);
      } else a = (n.accounts || []).map((x) => x.audience || {}).find((x) => x.status) || {};
    }
    const msg = { personal: "ntAudPersonal", unsupported: "ntAudNone", empty: "ntAudEmpty", error: "ntAudErr" }[a.status];
    if (a.status === "ok") {
      demoBars(box, a.demo || {});
      if (a.zones && (a.zones.zones || []).length) box.append(audienceStrip(a.zones, {}));
    } else box.append(el("p", { class: "empty" }, t(msg || "noData").replace("{p}", NET_NAME[n.platform] || n.platform)));
    return el("div", { class: "card net-audience" }, el("header", {}, el("h2", {}, t("audience")), el("span", { class: "label" }, sub)), box);
  }

  // Heatmap shade by rank, not by raw value: one viral hour must not wash every other hour out to the faintest step.
  function heatLevels(grid) {
    const vals = (grid || []).flat().filter((v) => v > 0).sort((a, b) => a - b);
    return (v) => {
      if (!(v > 0) || !vals.length) return 0;
      if (vals.length === 1) return 5;
      let lo = 0; while (lo < vals.length - 1 && vals[lo] < v) lo++;   // first index of this value
      return Math.min(5, 1 + Math.floor((lo / (vals.length - 1)) * 4.999));   // 5 clear steps
    };
  }

  // The Plan tab's heatmap: drawn on its own, so a network picked in Growth can't leave it empty.
  function renderHeat() {
    const z = state.z || {};
    const bt = z.besttime || {};
    const heat = $("#heat"); heat.innerHTML = "";
    $("#heatTz").textContent = (bt.tz || "") + (bt.sample ? ` · n=${bt.sample}` : "");
    if (bt.grid) {
      const flat = bt.grid.flat().filter((v) => v > 0), mx = Math.max(...flat, 0) || 1;
      const top = (bt.slots || []).slice(0, 3);
      const rank = new Map(top.map((s, i) => [s.day + ":" + s.hour, i + 1]));
      const level = heatLevels(bt.grid);   // 5 steps by rank
      const hh = (h) => hourLabel(h);
      const g = el("div", { class: "heat" }, el("span"));
      for (let h = 0; h < 24; h++) g.append(el("span", { class: "h" }, h % 3 === 0 ? hourLabel(h, true) : ""));
      // mark the current plan's slot and scheduled posts on the map
      const tzName = bt.tz || undefined;
      const slotOf = (iso) => { try { const d = new Date(iso); const parts = new Intl.DateTimeFormat("en-US", { timeZone: tzName, weekday: "short", hour: "numeric", hour12: false }).formatToParts(d);
        const wd = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(parts.find((x) => x.type === "weekday").value); const hr = +parts.find((x) => x.type === "hour").value % 24; return wd + ":" + hr; } catch (e) { return ""; } };
      const planSlot = state.data && state.data.plan && state.data.plan.schedule && state.data.plan.schedule.at ? slotOf(state.data.plan.schedule.at) : "";
      const schedSlots = new Set((z.scheduled || []).map((x) => slotOf(x.scheduledFor)));
      bt.grid.forEach((row, d) => {
        g.append(el("span", { class: "dl" }, state.lang === "ar" ? t("days")[d] : t("days")[d].slice(0, 3)));
        row.forEach((v, h) => {
          const r = rank.get(d + ":" + h);
          const key = d + ":" + h;
          const cell = el("span", { class: `c click l${level(v)}` + (r ? ` r r${r}` : "") + (schedSlots.has(key) ? " sched" : "") + (planSlot === key ? " plan" : ""),
            role: "button", tabindex: "0", "data-d": d, "data-h": h, title: `${t("days")[d]} ${hh(h)}` + (r ? ` · #${r}` : "") + (v ? ` · ${(+v).toFixed(1)}` : "") }, r ? el("b", {}, r) : null);
          const openIt = () => openSlot(d, h, v, r, mx, (bt.counts && bt.counts[d] && bt.counts[d][h]) || 0);
          cell.addEventListener("click", openIt);
          cell.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openIt(); } });
          g.append(cell);
        });
      });
      heat.append(heatInsight(bt), el("div", { class: "hscroll" }, g));
      // the readout: what the hour under the pointer means, in words and numbers
      const read = el("p", { class: "heat-read", "aria-live": "polite" }, t("hiRead"));
      const cnt = (d, h) => (bt.counts && bt.counts[d] && bt.counts[d][h]) || 0;
      const avgAll = bt.average || 0;
      const schedCount = (key) => (z.scheduled || []).filter((x) => slotOf(x.scheduledFor) === key).length;
      const prof = slotProfile(bt, slotOf);
      const show = (c, ev) => {
        g.querySelectorAll(".xh").forEach((x) => x.classList.remove("xh"));
        verdictCard(c, bt, prof, ev);
        if (!c) { read.textContent = t("hiRead"); read.classList.remove("on"); return; }
        const d = +c.dataset.d, h = +c.dataset.h, v = bt.grid[d][h], n = cnt(d, h), slot = `${t("days")[d]} ${hh(h)}`;
        g.querySelectorAll(`.c[data-d="${d}"], .c[data-h="${h}"]`).forEach((x) => x.classList.add("xh"));
        const k = schedCount(d + ":" + h);
        read.classList.add("on");
        read.textContent = (!n && !v ? t("hrEmpty").replace("{slot}", slot)
          : t("hrLine").replace("{slot}", slot).replace("{avg}", (+v).toFixed(v >= 10 ? 0 : 1)).replace("{n}", n || "–")
              .replace("{lift}", avgAll ? liftTxt(Math.round((v / avgAll - 1) * 100)) : "–").replace("{conf}", t("conf_" + (n >= 5 ? "high" : n >= 3 ? "medium" : "low"))))
          + (k ? " · " + t("hrSched").replace("{k}", k) : "");
      };
      g.addEventListener("pointerover", (e) => show(e.target.closest && e.target.closest(".c[data-d]"), e));
      g.addEventListener("pointermove", (e) => verdictMove(e));
      g.addEventListener("focusin", (e) => show(e.target.closest && e.target.closest(".c[data-d]")));
      g.addEventListener("pointerleave", () => show(null));
      heat.append(read);
      const sample = (cls, txt) => el("span", {}, el("i", { class: "hk c " + cls }), txt);
      heat.append(el("div", { class: "heat-legend" },
        el("span", { class: "label" }, t("low")), ...[1, 2, 3, 4, 5].map((l) => el("i", { class: "c l" + l })), el("span", { class: "label" }, t("high") + " · " + t("heatScale")),
        el("span", { class: "sep" }), el("i", { class: "c r r1" }, el("b", {}, "1")), el("span", { class: "label" }, t("bestSlot"))));
      heat.append(el("div", { class: "heat-key" }, sample("l0", t("keyEmpty")), sample("l0 sched", t("keySched")), sample("l0 plan", t("keyPlan")), el("span", {}, t("keyClick"))));
      if (top.length) {
        const list = el("ol", { class: "toptimes" });
        const medal = [t("best"), t("second"), t("third")];
        top.forEach((s, i) => list.append(el("li", { class: "r" + (i + 1) },
          el("span", { class: "rk" }, i + 1),
          el("span", { class: "when" }, `${t("days")[s.day]} · ${hh(s.hour)}`),
          el("span", { class: "tag-" + (i + 1) }, medal[i]),
          el("span", { class: "track" }, el("span", { class: "fill", style: `width:${Math.round(s.relative * 100)}%` })),
          el("span", { class: "n" }, liftTxt(s.lift)),
          el("span", { class: "evi" }, `n=${s.posts}`, confChip(s.confidence)))));
        heat.append(list);
      }
      heat.append(el("details", { class: "heat-more" }, el("summary", {}, t("heatMore")), peaksByDay(bt), audienceStrip(z.audience, bt)));
      if (bt.note && !top.length) heat.append(el("p", { class: "empty" }, bt.note));
    } else heat.innerHTML = `<p class="empty">${esc(bt.note || t("noData"))}</p>`;
  }

  function renderGrowth() {
    const z = state.z;
    renderHeat();
    renderNetTabs();
    renderAbCard();
    const net = state.net !== "all" && netView();
    $("#netDash").hidden = !net; $("#growthAll").hidden = !!net;
    if (net) { renderNetDash(net); return; }
    const k = $("#kpis"); k.innerHTML = "";
    if (!z || !z.ok) {
      k.append(el("div", { class: "card", style: "grid-column:1/-1" }, el("p", { class: "empty" }, z && z.error ? z.error : t("zernioOff"))));
      return;
    }
    const kp = z.kpis || {};
    [["reach7", "reach"], ["views7", "views"], ["eng7", "engagement"], ["follows7", "follows"]].forEach(([lbl, key], i) => {
      const d = delta(kp[key], kp[key + "_prev"]);
      k.append(el("div", { class: "card kpi" + (state.kpiShown ? "" : " stagger"), style: `animation-delay:${i * 60}ms` },
        el("div", { class: "label" }, t(lbl)), (() => { const v = el("div", { class: "v" }, state.counted ? fmt(kp[key]) : "0"); if (!state.counted) countUp(v, kp[key]); return v; })(),
        el("div", { class: "d " + (d == null ? "" : d >= 0 ? "up" : "down") }, d == null ? " " : (d >= 0 ? "+" : "") + d + "%")));
    });
    state.counted = true; state.kpiShown = true;
    followersChart($("#folChart"), (z.followers || {}).series, $("#folRange"));

    const goal = (state.data.config || {}).goal || {};
    const cur = (z.followers || {}).current;
    if (goal.followers && cur != null) { ring($("#goalRing"), cur, goal.followers, "goal"); $("#goalLabel").textContent = `${fmt(goal.followers)} ${t("followers")}`; }
    else { $("#goalRing").innerHTML = `<p class="empty">${esc(t("noData"))}</p>`; $("#goalRing").dataset.key = ""; }
    renderGoalInfo(goal.followers, cur);
    const sg = $("#streakGrid"); sg.innerHTML = "";
    ((z.streak || {}).days || []).forEach((on) => sg.append(el("i", { class: on ? "on" : "" })));

    const tp = $("#topPosts"); tp.innerHTML = "";
    const tph = tp.closest(".card").querySelector("header");
    if (tph && !tph.querySelector(".rc-open")) tph.append(el("button", { class: "btn sm rc-open", type: "button", onclick: () => openRecycle() }, "♻ " + t("rcOpen")));
    const posts = (z.posts || []).slice().sort((a, b) => (b.metrics.follows || 0) - (a.metrics.follows || 0) || ((b.metrics.saves || 0) + (b.metrics.shares || 0)) - ((a.metrics.saves || 0) + (a.metrics.shares || 0))).slice(0, 8);
    if (!posts.length) tp.innerHTML = `<p class="empty">${esc(t("noData"))}</p>`;
    else {
      const tb = el("table", { class: "t" }, el("thead", {}, el("tr", {}, ["post", "reach", "saves", "shares", "follows"].map((h, i) => el("th", { style: i ? "text-align:end" : "" }, t(h))))));
      const body = el("tbody");
      posts.forEach((p) => body.append(el("tr", {},
        el("td", {}, el("div", { class: "cap" }, (p.caption || "").split("\n")[0]), el("div", { class: "label tp-meta" }, `${p.platform} · ${(p.publishedAt || "").slice(0, 10)}`, viewBtn(rowFor(p.url)),
          p.zid && p.platform !== "tiktok" ? el("button", { class: "btn sm rc-row", type: "button", title: t("rcBtn"), onclick: () => openRecycle(p.zid) }, "♻ " + t("rcBtn")) : null)),
        el("td", { class: "n" }, fmt(p.metrics.reach)), el("td", { class: "n" }, fmt(p.metrics.saves)),
        el("td", { class: "n" }, fmt(p.metrics.shares)), el("td", { class: "n" }, fmt(p.metrics.follows)))));
      tb.append(body); tp.append(el("div", { class: "hscroll" }, tb));
    }


    const demo = $("#demo"); demo.innerHTML = "";
    demoBars(demo, z.demographics || {});
  }
  // audience bars: Instagram (age, gender, city, country), Facebook (country, city), LinkedIn pages (country, region, industry, job, seniority)
  function demoBars(demo, d) {
    const genderName = (g) => ({ M: t("male"), F: t("female"), U: t("unknown") }[String(g).toUpperCase()] || g);
    const groups = [["countries", d.countries, 5], ["cities", d.cities, 6], ["ages", d.ages, 8], ["gender", d.gender, 3], ["regions", d.regions, 5],
      ["industries", d.industries, 5], ["functions", d.functions, 5], ["seniority", d.seniority, 5]].filter(([, v]) => v && v.length);
    if (!groups.length) demo.innerHTML = `<p class="empty">${esc(d.note || t("noData"))}</p>`;
    groups.forEach(([name, rows, limit]) => {
      const shown = rows.slice(0, limit);
      const total = rows.reduce((a, r) => a + r.value, 0) || 1;
      const mx = Math.max(...shown.map((r) => r.value)) || 1;
      demo.append(el("div", { class: "label", style: "margin:12px 0 6px" }, t(name)));
      const b = el("div", { class: "bars" });
      shown.forEach((r) => b.append(el("div", { class: "row" },
        el("span", {}, name === "gender" ? genderName(r.name) : name === "countries" ? countryName(r.name) : r.name),
        el("div", { class: "track" }, el("div", { class: "fill", style: `width:${(100 * r.value / mx).toFixed(1)}%` })),
        el("span", { class: "n" }, Math.round(100 * r.value / total) + "%"))));
      demo.append(b);
    });
  }

  /* ---------- calendar ---------- */
  // every dated post, as the Posts tab shows it; movable = can still change time
  const ZEDIT = ["scheduled", "draft", "failed", "partial", "cancelled"];
  function calEvents() {
    const z = state.z || {};
    const byUrl = Object.fromEntries((z.posts || []).filter((p) => p.url).map((p) => [p.url, p]));
    const out = [];
    postRows().forEach((r) => {
      const pubAt = (r.platforms || []).map((p) => p.publishedAt).filter(Boolean)[0];
      const when = r.status === "published" || r.status === "partial" ? (pubAt || r.scheduledFor) : (r.scheduledFor || pubAt);
      if (!when) return;
      const a = (r.platforms || []).map((p) => byUrl[p.url]).find(Boolean);
      const kind = ["published", "partial"].includes(r.status) ? "pub" : "sched";
      const future = Date.parse(when) > Date.now();
      const movable = future && (r.local ? !!r.planId : ZEDIT.includes(r.status) && !r.outside);
      out.push({ ...r, kind, at: when, scheduledFor: when, id: a ? a.id : r.id, metrics: a ? a.metrics : null, row: r, movable });
    });
    return out.sort((p, q) => Date.parse(p.at) - Date.parse(q.at));
  }
  state.calView = (() => { try { return localStorage.getItem("bps.calView") || "month"; } catch (e) { return "month"; } })();
  state.calDay = new Date(); state.calDay.setHours(0, 0, 0, 0);
  // what kind of post at a glance, and its time, on every calendar chip
  const evKind = (e) => {
    const r = e.row || e, f = fmtsOf(r);
    if (!f.length) { const { k, text } = kindLabel(r); return el("span", { class: "evkind k-" + k, title: text, "aria-label": text }, KIND_ICON[k] || "▢"); }
    const ks = [...new Set(f.map((x) => x.fmt))].slice(0, 3);
    const tip = f.map((x) => (NET_NAME[x.pf] || x.pf) + ": " + t("kind_" + x.fmt)).join(" · ");
    return el("span", { class: "evkind k-" + ks[0], title: tip, "aria-label": tip }, ks.map((k) => KIND_ICON[k] || "▢").join(""));
  };
  const shortTime = (iso) => { try { return new Date(iso).toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit", hour12: state.h12 }).replace(":00", "").replace(/\s/g, ""); } catch (e) { return ""; } };
  // Plan filter: all, one network, or one account
  state.planFilter = (() => { try { return localStorage.getItem("bps.planFilter") || "all"; } catch (e) { return "all"; } })();
  function planAccounts() {
    return ((state.z || {}).accounts || []).filter((a) => a.id && a.active !== false).map((a) => ({ id: a.id, platform: a.platform, username: a.username }));
  }
  function matchFilter(e, f) {
    if (!f || f === "all") return true;
    const [kind, v] = f.split(":");
    const ps = (e.row || e).platforms || [];
    if (kind === "net") return ps.some((p) => p.platform === v);
    const acc = planAccounts().find((a) => a.id === v);
    return ps.some((p) => p.accountId === v || (acc && p.platform === acc.platform && p.account && p.account === acc.username));
  }
  const calShown = () => calEvents().filter((e) => matchFilter(e, state.planFilter));
  function renderPlanFilter() {
    let host = $("#planFilter");
    if (!host) { host = el("div", { id: "planFilter", class: "plan-filter", role: "group" }); $("#cal").before(host); }
    host.innerHTML = "";
    const accs = planAccounts(), nets = [...new Set(accs.map((a) => a.platform))];
    if (nets.length < 2 && accs.length < 2) { host.hidden = true; return; }
    host.hidden = false;
    const all = calEvents();
    const set = (f) => { state.planFilter = f; try { localStorage.setItem("bps.planFilter", f); } catch (e) {} renderCalendar(); };
    const chip = (f, label, cls) => el("button", { class: "btn chip-f" + (state.planFilter === f ? " on" : "") + (cls ? " " + cls : ""), type: "button", "aria-pressed": String(state.planFilter === f),
      onclick: () => set(f) }, label, el("small", {}, String(all.filter((e) => matchFilter(e, f)).length)));
    host.append(chip("all", t("ntAll")));
    nets.forEach((pf) => {
      host.append(chip("net:" + pf, (NET[pf] || pf) + " " + (NET_NAME[pf] || pf)));
      const mine = accs.filter((a) => a.platform === pf);
      const open = state.planFilter === "net:" + pf || mine.some((a) => state.planFilter === "acc:" + a.id);
      if (mine.length > 1 && open) mine.forEach((a) => host.append(chip("acc:" + a.id, "@" + (a.username || a.id), "sub")));
    });
  }
  function renderCalViews() {
    renderPlanFilter();
    const host = $("#calViews"); if (!host) return;
    host.innerHTML = "";
    [["month", t("cvMonth")], ["week", t("cvWeek")], ["day", t("cvDay")]].forEach(([v, lbl]) => host.append(el("button", { class: "btn" + (state.calView === v ? " on" : ""), type: "button", "aria-pressed": String(state.calView === v),
      onclick: () => { state.calView = v; try { localStorage.setItem("bps.calView", v); } catch (e) {} renderCalendar(); } }, lbl)));
  }
  function renderCalendar() {
    renderCalViews();
    if (state.calView !== "month") return renderTimeGrid();
    const m = state.calMonth, y = m.getFullYear(), mo = m.getMonth();
    $("#calTitle").textContent = m.toLocaleDateString(loc(), { month: "long", year: "numeric" });
    // same rows as the Posts tab, so both always agree; days in local time
    const events = {};
    calShown().forEach((e) => (events[localDay(new Date(e.at))] ||= []).push(e));
    const cal = el("div", { class: "cal" });
    t("days").forEach((d) => cal.append(el("div", { class: "hd" }, state.lang === "ar" ? d : d.slice(0, 3))));
    const first = new Date(y, mo, 1).getDay(), days = new Date(y, mo + 1, 0).getDate();
    const today = localDay();
    for (let i = 0; i < first; i++) cal.append(el("div", { class: "d" }));
    for (let d = 1; d <= days; d++) {
      const key = `${y}-${String(mo + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const past = key < today;
      const cell = el("div", { class: "d click" + (key === today ? " today" : "") + (past ? " past" : "") + (state.clip && !past ? " can-paste" : ""), role: "button", tabindex: "0", title: t("dayHint"), "data-day": key }, el("div", { class: "n" }, d));
      const openIt = (e) => { if (e) e.preventDefault(); openDay(key, events[key] || []); };
      cell.addEventListener("click", () => openIt());
      cell.addEventListener("dblclick", (e) => { e.preventDefault(); if (!past && !(events[key] || []).length) quickSchedule(key); else openIt(); });
      cell.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") openIt(e); });
      // drop a post here: same time of day, this day
      cell.addEventListener("dragover", (e) => { if (state.dragEv && !past) { e.preventDefault(); cell.classList.add("drop"); } });
      cell.addEventListener("dragleave", () => cell.classList.remove("drop"));
      cell.addEventListener("drop", (e) => {
        e.preventDefault(); cell.classList.remove("drop");
        const ev = state.dragEv; state.dragEv = null; if (!ev) return;
        const old = new Date(ev.at), to = new Date(key + "T00:00:00"); to.setHours(old.getHours(), old.getMinutes());
        if (localDay(old) !== key) confirmMove(ev, to);
      });
      const evs = events[key] || [];
      evs.slice(0, 3).forEach((e) => {
        const st = ZST[e.status] || ZST.draft;
        const net = (e.platforms || [])[0];
        const evEl = el("div", { class: "ev " + st.cls.replace("st-", "ev-") + (e.movable ? " movable" : "") + (isTrial(e.row || e) ? " is-trial" : ""), draggable: e.movable ? "true" : null,
          title: t(st.key) + " · " + (e.caption || "").split("\n")[0] },
          el("i", { class: "evdot", "aria-hidden": "true" }),
          evKind(e), isTrial(e.row || e) ? trialMark() : null, el("b", { class: "evtime" }, shortTime(e.at)),
          netStack(e.row || e),
          el("span", { class: "evcap" }, (e.caption || "").split("\n")[0] || "—"), evCopyBtn(e));
        evEl._ev = e;
        if (e.movable) {
          evEl.addEventListener("dragstart", (x) => { state.dragEv = e; x.dataTransfer.effectAllowed = "move"; x.dataTransfer.setData("text/plain", e.id); x.stopPropagation(); });
          evEl.addEventListener("dragend", () => { state.dragEv = null; });
        }
        evEl.addEventListener("click", (x) => { x.stopPropagation(); openPostDetail(e.row); });
        cell.append(evEl);
      });
      if (evs.length > 3) cell.append(el("div", { class: "evmore" }, t("calMore").replace("{n}", evs.length - 3)));
      cal.append(cell);
    }
    const key = el("div", { class: "cal-key" });
    [["ev-pub", "stPublished"], ["ev-sched", "stScheduled"], ["ev-fail", "zAttention"], ["ev-local", "stLocal"]].forEach(([c, k]) =>
      key.append(el("span", { class: c }, el("i", { class: "evdot", "aria-hidden": "true" }), t(k))));
    key.append(el("span", { class: "key-trial" }, "🧪 " + t("kind_trial")));
    const host = $("#cal"); host.innerHTML = ""; host.append(cal, key);
  }

  /* ---------- inbox ---------- */
  function renderInbox() {
    const z = state.z || {};
    renderComments({ auto: true });
    const a = $("#automations"); a.innerHTML = "";
    const au = z.automations || [];
    if (!au.length) a.innerHTML = `<p class="empty">${esc(t("noData"))}</p>`;
    au.forEach((x) => {
      const po = (z.commentPosts || {})[x.postId] || {};
      const zp = (z.zposts || []).find((r) => r.id === x.zPostId) || {};
      const link = po.permalink || ((zp.platforms || []).find((p) => p.url) || {}).url;
      const cap = ((po.caption || zp.caption || "").split("\n")[0] || "").slice(0, 60);
      a.append(el("div", { class: "idea fn-card", style: "margin-bottom:8px" },
        el("div", { class: "fn-head" },
          el("span", { class: "fn-state" + (x.active === false ? " off" : "") }, x.active === false ? t("off") : t("on")),
          x.followGate ? el("span", { class: "chip" }, t("followGated")) : null),
        el("div", { class: "chips fn-kw" }, ...[...new Set(String(x.keyword || (x.keywords || []).join(",")).split(/\s*,\s*/).filter(Boolean))].slice(0, 14)
          .map((k) => el("span", { class: "chip", dir: "auto" }, k))),
        cap || link ? el("div", { class: "fn-post" }, cap ? el("span", { class: "fn-cap", dir: "auto" }, cap) : null,
          link ? el("a", { href: link, target: "_blank", rel: "noopener" }, t("fnPost") + " ↗") : null) : null,
        funnel(x)));
    });
    const ib = (z.iceBreakers || []);
    if (ib.length) {
      a.append(el("div", { class: "label", style: "margin:14px 0 6px" }, t("iceBreakers")));
      ib.forEach((q) => a.append(el("div", { class: "pill", style: "display:inline-block;margin:0 6px 6px 0;unicode-bidi:plaintext" }, q.question || q)));
    }
  }

  // A gift automation's funnel from Zernio's own counters: who commented the
  // keyword, got the follow-first message, followed and tapped, got the gift,
  // opened the link. Each bar is a share of the first step.
  function funnel(x) {
    const s = x.stats || {};
    const steps = [["fnTriggered", s.triggered], ...(x.followGate ? [["fnGate", s.followGateSent], ["fnPassed", s.followGatePassed]] : []),
      ["fnSent", s.dmsSent], ["fnClicked", s.uniqueClicks]].filter(([, v]) => v != null);
    const top = Number(s.triggered) || 0;
    if (!top) return el("p", { class: "label fn-none" }, t("fnNone"));
    return el("div", { class: "fn" }, steps.map(([k, v]) => {
      const pct = Math.max(0, Math.min(100, Math.round((Number(v) || 0) * 100 / top)));
      return el("div", { class: "fn-row" }, el("span", { class: "fn-l" }, t(k)),
        el("span", { class: "fn-bar" }, el("i", { style: `width:${pct}%` })),
        el("b", { class: "fn-n" }, fmt(Number(v) || 0)), el("small", { class: "fn-p" }, pct + "%"));
    }));
  }

  /* ---------- Inbox: every comment with its post and gift; reply, gift, hide, delete, labels ---------- */
  state.ibx = { filter: "waiting", label: null, open: null, draft: {}, asButton: {}, confirm: null };
  const inboxApi = (body) => post("/api/inbox", body);
  const IBX_PAGE = 40;               // comment cards drawn at a time
  // Comment times on the clock of the country the user picks (default: their own timezone)
  const ibxTz = () => { let v = null; try { v = localStorage.getItem("bps.ibxTz"); } catch (e) {} return v || bTz(); };
  const regionName = (c) => { try { return new Intl.DisplayNames([loc() || "en"], { type: "region" }).of(c); } catch (e) { return c; } };
  function ibxTime(iso, full) {
    const tz = ibxTz(), o = full ? { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", hour12: state.h12, timeZoneName: "short" }
      : { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: state.h12 };
    if (tz !== "local") o.timeZone = tz;
    try { return new Date(iso).toLocaleString(loc(), o); } catch (e) { return iso; }
  }
  // A commenter's name. Instagram gives none for some replies inside a thread: say "Someone", never "@null".
  const ibxName = (a) => (a ? "@" + a : t("ibxSomeone"));
  // A reply written inside a thread: who it answers and what that comment said, on one line
  // (the whole comment on hover; a click opens the line). Nothing for a top-level comment.
  function ibxReplyLine(x) {
    const rt = x.replyTo && typeof x.replyTo === "object" ? x.replyTo : null;
    if (!rt && !x.parentId) return null;
    const S = state.ibx, who = rt && rt.author ? String(rt.author) : "", text = rt && rt.text ? String(rt.text).trim() : "";
    const [before, after] = t("ibxReplyTo").split("{a}");
    return el("div", { class: "inbox-replyto" + (S.ctx === x.id ? " open" : ""), title: text || null, "data-tip-more": text || null,
      onclick: (e) => { S.ctx = S.ctx === x.id ? null : x.id; e.currentTarget.classList.toggle("open", S.ctx === x.id); } },
      el("span", { class: "irt-arrow", "aria-hidden": "true" }, "↳"),
      el("b", { class: "irt-who" }, who ? [before, el("bdi", {}, "@" + who), after || ""] : t("ibxReplyToAny"), text ? ":" : ""),
      text ? el("span", { class: "irt-q", dir: "auto" }, text) : null);
  }
  function ibxTzPicker() {
    const zones = ((state.z || {}).audience || {}).zones || [], mine = bTz(), cur = ibxTz();
    const zoneLabel = (z) => z.countries.slice(0, 2).map(regionName).join(state.lang === "ar" ? "، " : ", ") + (z.countries.length > 2 ? " +" + (z.countries.length - 2) : "") + (z.share ? ` · ${z.share < 0.005 ? "<1" : Math.round(z.share * 100)}%` : "");
    const myZone = zones.find((z) => z.tz === mine);
    const sel = el("select", { class: "ibx-tz", "aria-label": t("ibxTz") });
    const add = (host, v, lbl) => { const o = el("option", { value: v }, lbl); if (v === cur) o.selected = true; host.append(o); };
    add(sel, mine, t("ibxTzMine").replace("{c}", myZone ? regionName(myZone.countries[0]) : mine.split("/").pop().replace(/_/g, " ")));
    const aud = zones.filter((z) => z.tz !== mine);
    if (aud.length) { const g = el("optgroup", { label: t("ibxTzAud") }); aud.forEach((z) => add(g, z.tz, zoneLabel(z))); sel.append(g); }
    add(sel, "local", t("ibxTzLocal"));
    let all = []; try { all = Intl.supportedValuesOf("timeZone"); } catch (e) {}
    if (all.length) { const g = el("optgroup", { label: t("ibxTzAll") }); all.filter((z) => z !== mine && !aud.some((a) => a.tz === z)).forEach((z) => add(g, z, z.replace(/_/g, " "))); sel.append(g); }
    if (![...sel.options].some((o) => o.selected)) add(sel, cur, cur);
    sel.addEventListener("change", () => { try { localStorage.setItem("bps.ibxTz", sel.value); } catch (e) {} renderComments(); });
    return el("label", { class: "ibx-tzwrap" }, el("span", { class: "label" }, "🕒 " + t("ibxTz")), sel);
  }
  function renderComments(opts) {
    const z = state.z || {}, c = $("#comments"); if (!c) return;
    // A background refresh (every few seconds while Claude works) must not
    // rebuild the cards while a reply/gift box or a Confirm button is open:
    // that swallowed clicks and typing. User clicks always redraw.
    if (opts && opts.auto && (state.ibx.open || state.ibx.confirm || (document.activeElement && document.activeElement.classList.contains("ibx-tz")))) { state.ibx.stale = true; return; }
    state.ibx.stale = false;
    const S = state.ibx, ib = (state.data && state.data.inbox) || { labels: {}, catalog: [], handled: {} };
    const all = z.comments || [];
    const auto = z.autoLog || {};
    // A comment with a PIX draft waits for the user even if the automation or the app already handled it.
    const handled = (x) => ib.handled[x.id] || (!(ib.drafts || {})[x.id] && auto[x.id] && auto[x.id].how !== "auto-failed" ? auto[x.id] : null);
    // people who already got the gift by DM (Zernio's automation, or a gift sent from here); the user can hide them (local only)
    const gifted = (x) => (auto[x.id] && (auto[x.id].how === "auto-sent" || auto[x.id].how === "dm-gift")) || ((ib.handled[x.id] || {}).how === "gift");
    // comments you already replied to: here, or in the Instagram app (a reply, an @mention, a DM)
    const replied = (x) => ((ib.handled[x.id] || {}).how === "replied") || ["ig-replied", "ig-mentioned", "ig-dm"].includes((auto[x.id] || {}).how);
    const hideG = !!(ib.prefs || {}).hideGifted, hideR = !!(ib.prefs || {}).hideReplied;
    const waiting = all.filter((x) => !handled(x));
    const nGifted = all.filter((x) => gifted(x) && handled(x)).length;     // a gifted comment with a PIX draft still waits, so it never hides
    const nReplied = all.filter((x) => replied(x) && handled(x)).length;
    const hidden = (x) => !!handled(x) && ((hideG && gifted(x)) || (hideR && replied(x)));
    const nHidden = all.filter(hidden).length;
    $("#cmtCount").textContent = waiting.length ? String(waiting.length) : "";
    c.innerHTML = "";
    if (!z.ok && !all.length) { c.append(el("p", { class: "empty" }, t("zernioOff"))); return; }
    const used = [...new Set(Object.values(ib.labels).flat())];
    const drafts = ib.drafts || {};
    const needDraft = waiting.filter((x) => !drafts[x.id] && (x.can || {}).reply !== false);
    const withDraft = waiting.filter((x) => drafts[x.id] && (x.can || {}).reply !== false);
    c.append(el("div", { class: "ibx-bar" },
      waiting.length > 1 ? el("button", { class: "btn sm ibx-ignoreall", type: "button", onclick: () => {
        if (confirm(t("ibxIgnoreAllQ").replace("{n}", waiting.length))) ignoreComments(waiting.map((x) => x.id)); } }, "⊘ " + t("ibxIgnoreAll").replace("{n}", waiting.length)) : null,
      waiting.length ? el("button", { class: "btn sm ibx-draftall", type: "button", onclick: async (e) => {
        if (!needDraft.length) { toast(t("ibxDraftNone")); return; }
        e.target.disabled = true;
        const posts = z.commentPosts || {};
        try {
          // the server drafts 40 at a time and keeps 600 characters of each: send just that, so a busy Inbox still fits in one request.
          // A reply inside a thread also says what it answers (parentId, replyTo), so the draft fits the conversation.
          const r = await inboxApi({ op: "ask_drafts", items: needDraft.slice(0, 40).map((x) => ({ id: x.id, author: x.author, text: String(x.text || "").slice(0, 600), postId: x.postId, platform: x.platform,
            post: ((posts[x.postId] || {}).caption || "").split("\n")[0].slice(0, 600),
            ...(x.parentId || x.replyTo ? { parentId: x.parentId || null, replyTo: x.replyTo || null } : {}) })) });
          toast(t("ibxDraftSent").replace("{n}", r.count)); lastSig = ""; load(false);
        } catch (er) { toast(er.message); e.target.disabled = false; }
      } }, t("ibxDraftAll")) : null,
      withDraft.length ? el("button", { class: "btn sm on ibx-sendall", type: "button", onclick: () => { S.open = S.open === "sendall" ? null : "sendall"; S.confirm = null; renderComments(); } },
        "↩ " + t("ibxSendAll").replace("{n}", withDraft.length)) : null,
      seg([["waiting", t("ibxWaiting") + " " + waiting.length], ["done", t("ibxDone") + " " + (all.length - waiting.length - nHidden)], ["all", t("ibxAll") + " " + (all.length - nHidden)]],
        S.filter, (v) => { S.filter = v; renderComments(); }),
      nGifted ? el("button", { class: "btn sm ibx-hidegift" + (hideG ? " on" : ""), type: "button", "aria-pressed": String(hideG), onclick: async (e) => {
        e.target.disabled = true;
        try { await inboxApi({ op: "hide_gifted", on: !hideG }); toast(t(hideG ? "ibxGiftedShown" : "ibxGiftedHidden").replace("{n}", nGifted)); lastSig = ""; await load(false); renderComments(); }
        catch (er) { toast(er.message); e.target.disabled = false; }
      } }, "🎁 " + t(hideG ? "ibxShowGifted" : "ibxHideGifted").replace("{n}", nGifted)) : null,
      nReplied ? el("button", { class: "btn sm ibx-hidereplied" + (hideR ? " on" : ""), type: "button", "aria-pressed": String(hideR), onclick: async (e) => {
        e.target.disabled = true;
        try { await inboxApi({ op: "hide_replied", on: !hideR }); toast(t(hideR ? "ibxRepliedShown" : "ibxRepliedHidden").replace("{n}", nReplied)); lastSig = ""; await load(false); renderComments(); }
        catch (er) { toast(er.message); e.target.disabled = false; }
      } }, "↩ " + t(hideR ? "ibxShowReplied" : "ibxHideReplied").replace("{n}", nReplied)) : null,
      ibxTzPicker(),
      used.length ? el("div", { class: "ibx-labels" }, used.map((l) => el("button", { class: "chip" + (S.label === l ? " ok" : ""), type: "button",
        onclick: () => { S.label = S.label === l ? null : l; renderComments(); } }, "# " + l))) : null));
    if (S.open === "sendall" && withDraft.length) {
      const box = el("div", { class: "ibx-sendall-box" }, el("b", {}, t("ibxSendAllTitle")),
        el("ul", {}, withDraft.map((x) => el("li", { style: "unicode-bidi:plaintext" }, el("b", {}, ibxName(x.author) + ": "), drafts[x.id].text))));
      box.append(el("div", { class: "row2" },
        el("button", { class: "btn sm on big", type: "button", onclick: async (e) => {
          e.target.disabled = true; let ok = 0;
          for (const x of withDraft) {
            try { await inboxApi({ op: "reply", postId: x.postId, accountId: x.accountId, commentId: x.id, text: drafts[x.id].text }); ok++; }
            catch (er) { toast(t("ibxSendAllFail").replace("@{a}", ibxName(x.author)).replace("{e}", er.message)); }
          }
          toast(t("ibxSendAllDone").replace("{n}", ok)); S.open = null; lastSig = ""; await load(false); lastZSig = ""; loadZernio(); renderComments();
        } }, t("ibxSendAllGo").replace("{n}", withDraft.length)),
        el("button", { class: "btn sm", type: "button", onclick: () => { S.open = null; renderComments(); } }, t("ibxCancel"))));
      c.append(box);
    }
    const list = all.filter((x) => !hidden(x) && (S.filter === "all" || (S.filter === "done" ? handled(x) : !handled(x))) && (!S.label || (ib.labels[x.id] || []).includes(S.label)));
    if (!list.length) { c.append(el("p", { class: "empty" }, t("ibxNone"))); return; }
    // 40 cards at a time keeps the page fast; "Show 40 more" reaches every item. The longer list stays
    // while the same filter and label are picked, and starts again at 40 when either changes.
    const view = S.filter + "|" + (S.label || "");
    if (S.shownFor !== view) { S.shownFor = view; S.shown = IBX_PAGE; }
    const shown = Math.min(list.length, Math.max(IBX_PAGE, S.shown || 0));
    const capped = new Set();          // a post with more comments than are read says so once, on its first card
    list.slice(0, shown).forEach((x) => {
      const more = !!((z.commentPosts || {})[x.postId] || {}).more && !capped.has(x.postId);
      if (more) capped.add(x.postId);
      c.append(commentCard(x, ib, more));
    });
    if (list.length > shown) c.append(el("div", { class: "ibx-showmore" },
      el("span", { class: "label" }, t("ibxShowing").replace("{n}", shown).replace("{t}", list.length)),
      el("button", { class: "btn sm", type: "button", onclick: () => { S.shown = shown + IBX_PAGE; renderComments(); } },
        t("ibxShowMore").replace("{n}", Math.min(IBX_PAGE, list.length - shown)))));
  }
  function commentCard(x, ib, more) {
    const z = state.z || {}, S = state.ibx;
    const po = (z.commentPosts || {})[x.postId] || {};
    const au = (z.automations || []).find((a) => a.postId === x.postId && a.active !== false);
    const am = (z.autoLog || {})[x.id];
    const gi = (z.giftLog || {})[x.id];          // the post's gift already reached this person by DM (for another comment)
    const done = ib.handled[x.id] || (am && am.how !== "auto-failed" ? am : null);
    const isAuto = !!(done && am && done === am);
    const labels = ib.labels[x.id] || [];
    const card = el("div", { class: "ibx-card" + (done ? " done" : "") + (x.hidden ? " hid" : "") });
    // the post it's on
    card.append(el("a", { class: "ibx-post", href: po.permalink || "#", target: "_blank", rel: "noopener", title: t("ibxOpenPost") },
      po.thumb ? el("img", { src: po.thumb, alt: "", loading: "lazy", referrerpolicy: "no-referrer" }) : el("span", { class: "ibx-noimg" }, "▢"),
      el("span", { style: "unicode-bidi:plaintext" }, t("ibxOnPost") + ": " + ((po.caption || "").split("\n")[0] || "—").slice(0, 70)), el("small", {}, t("ibxOpenPost") + " ↗")));
    { const vr = rowFor(po.permalink, x.postId); if (vr) card.append(el("div", { class: "ibx-view" }, viewBtn(vr))); }
    if (more) card.append(el("p", { class: "hint ibx-more" }, t("ibxMore")));
    card.append(el("div", { class: "ibx-who" }, el("b", {}, el("bdi", {}, ibxName(x.author))),
      el("span", { class: "label ibx-when", title: x.createdAt ? ibxTime(x.createdAt, true) : "" }, (x.platform || "") + (x.createdAt ? " · " + ibxTime(x.createdAt) + " · " + ago(Date.parse(x.createdAt) / 1000) : "")),
      x.likes ? el("span", { class: "label" }, "♥ " + x.likes) : null, x.hidden ? el("span", { class: "chip bad" }, t("ibxHiddenTag")) : null,
      done ? el("span", { class: "chip ok", title: isAuto ? (String(done.how).startsWith("ig-") ? t("ibxIgTip") + (done.text ? " " + t("ibxYouWrote") + ": “" + done.text + "”" : "") : t(done.how === "auto-gated" ? "ibxAutoGatedTip" : done.how === "dm-gift" ? "ibxDmGiftTip" : "ibxAutoTip")) : "" }, t("ibxSt_" + done.how) || done.how) : null,
      gi && !done ? el("span", { class: "chip ok ibx-gotgift", title: t("ibxGotGiftTip") }, "🎁 " + t("ibxGotGift")) : null,
      gi && !done ? el("span", { class: "chip ibx-followq" + (gi.follows === false ? " bad" : ""), title: t("ibxFollowTip") }, t(gi.follows === false ? "ibxNoFollow" : "ibxFollowUnknown")) : null,
      x.liked && !done ? el("span", { class: "chip" }, t("ibxLiked")) : null,
      am && am.how === "auto-failed" ? el("span", { class: "chip bad", title: t("ibxAutoFailTip") + (am.error ? " · " + am.error : "") }, t("ibxSt_auto-failed")) : null),
      ibxReplyLine(x) || "",          // a node's append() would print a null as text
      el("p", { class: "ibx-text", style: "unicode-bidi:plaintext" }, x.text || ""));
    // the post's gift
    card.append(el("div", { class: "ibx-gift" + (au ? "" : " none") }, au
      ? [el("b", {}, "🎁 " + t("ibxGiftOf") + ": “" + (au.keywords || []).join(", ") + "”"), au.message ? el("span", { style: "unicode-bidi:plaintext" }, au.message.replace(/\{\{\s*(first_name|name|username|full_name)\s*\}\}/gi, x.author || "").slice(0, 120)) : null]
      : t("ibxNoGift")));
    // Claude's reply draft (nothing is sent until the user presses Send reply)
    const dr = (ib.drafts || {})[x.id];
    if (dr && !done && S.open !== x.id + ":reply") {
      card.append(el("div", { class: "ibx-draft" }, el("b", {}, "✨ " + t("ibxDraftOf")),
        el("p", { style: "unicode-bidi:plaintext" }, dr.text),
        el("div", { class: "row2" },
          el("button", { class: "btn sm on", type: "button", onclick: () => { S.draft[x.id + ":reply"] = dr.text; S.open = x.id + ":reply"; S.confirm = null; renderComments(); } }, "↩ " + t("ibxDraftUse")),
          el("button", { class: "btn sm", type: "button", onclick: async () => { try { const r = await inboxApi({ op: "drop_draft", commentId: x.id }); state.data.inbox = r.inbox; renderComments(); } catch (e) { toast(e.message); } } }, t("ibxDraftNo")))));
    }
    // labels (this computer only)
    const lab = el("div", { class: "ibx-lab" });
    ((ib.catalog || []).filter((l) => labels.includes(l) || S.open === x.id + ":label")).concat(labels.filter((l) => !(ib.catalog || []).includes(l))).forEach((l) =>
      lab.append(el("button", { class: "chip" + (labels.includes(l) ? " ok" : ""), type: "button", "aria-pressed": String(labels.includes(l)),
        onclick: () => setLabel(x.id, l, !labels.includes(l)) }, "# " + l)));
    if (S.open === x.id + ":label") {
      const inp = el("input", { type: "text", class: "ibx-newlab", placeholder: t("ibxLabelPh"), maxlength: "24" });
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && inp.value.trim()) setLabel(x.id, inp.value.trim(), true); });
      lab.append(inp);
    } else lab.append(el("button", { class: "chip ibx-addlab", type: "button", onclick: () => { S.open = x.id + ":label"; renderComments(); } }, t("ibxAddLabel")));
    card.append(lab);
    // actions
    const can = x.can || { reply: true, delete: true, hide: true };
    if (isAuto) return card;   // Zernio's automation owns it: no local mark to undo, no gift to send
    if (done) {
      card.append(el("div", { class: "row2 ibx-acts" }, el("button", { class: "btn sm", type: "button", onclick: async () => { try { await inboxApi({ op: "unhandle", commentId: x.id }); lastSig = ""; load(false); } catch (e) { toast(e.message); } } }, "↶ " + t("ibxUnmark"))));
      return card;
    }
    const ids = { postId: x.postId, accountId: x.accountId, commentId: x.id };
    card.append(el("div", { class: "row2 ibx-acts" },
      can.reply ? el("button", { class: "btn sm" + (S.open === x.id + ":reply" ? " on" : ""), type: "button", onclick: () => { S.open = S.open === x.id + ":reply" ? null : x.id + ":reply"; S.confirm = null; renderComments(); } }, "↩ " + t("ibxReply")) : null,
      (x.platform === "instagram" || x.platform === "facebook") && !(am && am.consumed) ? el("button", { class: "btn sm" + (S.open === x.id + ":gift" ? " on" : ""), type: "button",
        onclick: () => { S.open = S.open === x.id + ":gift" ? null : x.id + ":gift"; S.confirm = null; renderComments(); } }, "🎁 " + (au ? t("ibxGift") : t("ibxPrivate"))) : null,
      can.hide ? el("button", { class: "btn sm", type: "button", onclick: async () => {
        try { await inboxApi({ op: x.hidden ? "show" : "hide", ...ids }); toast(x.hidden ? t("ibxShown") : t("ibxHidden")); lastZSig = ""; loadZernio(); } catch (e) { toast(e.message); } } }, x.hidden ? t("ibxShow") : t("ibxHide")) : null,
      el("button", { class: "btn sm ibx-ignore", type: "button", onclick: () => ignoreComments([x.id]) }, "⊘ " + t("ibxIgnore")),
      can.delete ? el("button", { class: "btn sm danger-ghost", type: "button", onclick: () => deleteComment(x, ids) }, t("ibxDelete")) : null));
    if (am && am.consumed) card.append(el("p", { class: "hint" }, t("ibxAutoUsed")));
    // composers
    if (S.open === x.id + ":reply") {
      const ta = el("textarea", { rows: 2, placeholder: t("ibxReplyPh"), style: "unicode-bidi:plaintext" });
      ta.value = S.draft[x.id + ":reply"] || "";
      ta.addEventListener("input", () => { S.draft[x.id + ":reply"] = ta.value; });
      card.append(el("div", { class: "ibx-comp" }, ta, el("div", { class: "row2" }, el("button", { class: "btn sm on", type: "button", onclick: async (e) => {
        e.target.disabled = true;
        try { await inboxApi({ op: "reply", ...ids, text: ta.value }); toast(t("ibxSent")); delete S.draft[x.id + ":reply"]; S.open = null; lastSig = ""; await load(false); lastZSig = ""; loadZernio(); }
        catch (er) { toast(er.message); e.target.disabled = false; }
      } }, t("ibxSend")))));
      setTimeout(() => ta.focus(), 30);
    }
    if (S.open === x.id + ":gift") {
      const btn0 = ((au && au.buttons) || [])[0] || {};
      const ta = el("textarea", { rows: 3, style: "unicode-bidi:plaintext" });
      // the automation's {{first_name}} etc. only fill in automatically there: fill them here
      ta.value = S.draft[x.id + ":gift"] ?? ((au && au.message) || "").replace(/\{\{\s*(first_name|name|username|full_name)\s*\}\}/gi, x.author || "");
      ta.addEventListener("input", () => { S.draft[x.id + ":gift"] = ta.value; });
      const link = el("input", { type: "text", placeholder: "https://…", value: S.draft[x.id + ":link"] ?? (btn0.url || "") });
      link.addEventListener("input", () => { S.draft[x.id + ":link"] = link.value; });
      const asB = el("input", { type: "checkbox" }); asB.checked = !!S.asButton[x.id];
      asB.addEventListener("change", () => { S.asButton[x.id] = asB.checked; renderComments(); });
      const confirmBtn = S.confirm === x.id;
      card.append(el("div", { class: "ibx-comp gift" }, el("p", { class: "hint" }, t("ibxGiftHint")), ta, link,
        el("label", { class: "check-row" }, asB, el("span", {}, t("ibxAsButton"))), asB.checked ? el("p", { class: "warn-msg" }, t("ibxBtnWarn")) : null,
        el("div", { class: "row2" }, el("button", { class: "btn sm on" + (confirmBtn ? " big" : ""), type: "button", onclick: async (e) => {
          if (!confirmBtn) { S.confirm = x.id; renderComments(); return; }
          e.target.disabled = true;
          try {
            await inboxApi({ op: "gift", ...ids, text: ta.value, link: link.value, button: btn0.title || "", asButton: asB.checked });
            toast(t("ibxGiftSent").replace("@{a}", ibxName(x.author))); S.open = null; S.confirm = null; lastSig = ""; await load(false); lastZSig = ""; loadZernio();
          } catch (er) { toast(er.message); S.confirm = null; lastSig = ""; await load(false); renderComments(); }
        } }, confirmBtn ? "✓ " + t("ibxConfirm").replace("@{a}", ibxName(x.author)) : "🎁 " + (au ? t("ibxGift") : t("ibxPrivate"))))));
    }
    return card;
  }
  async function setLabel(id, name, on) {
    try { const r = await inboxApi({ op: "label", commentId: id, name, on }); state.data.inbox = r.inbox; state.ibx.open = null; renderComments(); }
    catch (e) { toast(e.message); }
  }
  function deleteComment(x, ids) {
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const inp = el("input", { type: "text", class: "go-input", placeholder: "delete", autocomplete: "off", spellcheck: "false", "aria-label": t("ibxDelType") });
      const btn = el("button", { class: "btn on big danger", type: "button", disabled: true }, t("ibxDelBtn"));
      inp.addEventListener("input", () => { btn.disabled = inp.value.trim().toLowerCase() !== "delete"; });
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        try { await inboxApi({ op: "delete", ...ids, confirm: inp.value }); closeModal(async () => { toast(t("ibxDeleted")); lastSig = ""; await load(false); lastZSig = ""; loadZernio(); }); }
        catch (e) { err.textContent = e.message; btn.disabled = false; }
      });
      body.append(el("div", { class: "label kicker", style: "color:var(--bps-danger)" }, t("tabInbox")), el("h2", { id: "mTitle" }, t("ibxDelTitle")),
        el("div", { class: "daypost" }, el("b", {}, el("bdi", {}, ibxName(x.author))), el("div", { style: "unicode-bidi:plaintext" }, x.text || "")),
        el("div", { class: "field" }, el("label", { class: "label" }, t("ibxDelType")), inp), err,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")), btn));
    };
    modal.open ? closeModal(() => showModal("delcmt", build)) : showModal("delcmt", build);
  }

  /* ---------- ideas + system ---------- */
  function ideaRequestForm(compact) {
    const topic = el("input", { type: "text", placeholder: t("ideaTopicPh"), spellcheck: "false" });
    const msg = el("div", { class: "err", role: "status" });
    const f = el("form", { class: "row2 keyform" }, topic, el("button", { class: "btn on", type: "submit" }, compact ? t("ideaMore") : t("ideaGet")));
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      try { await post("/api/ideas", { op: "request", topic: topic.value }); topic.value = ""; msg.className = "ok-msg";
        msg.textContent = state.data && state.data.listening ? t("ideaComing") : t("ideaQueued"); }
      catch (err) { msg.className = "err"; msg.textContent = err.message; }
    });
    return el("div", {}, f, msg);
  }
  state.ideaSel = new Set();
  const ideaApi = (body) => post("/api/ideas", body);
  function ideaToolbar(ideas) {
    const sel = [...state.ideaSel].filter((id) => ideas.some((i) => i.id === id));
    state.ideaSel = new Set(sel);
    const n = sel.length;
    const all = el("input", { type: "checkbox", "aria-label": t("ibAll"), checked: n && n === ideas.length ? "" : null });
    all.indeterminate = n > 0 && n < ideas.length;
    all.addEventListener("change", () => { state.ideaSel = new Set(all.checked ? ideas.map((i) => i.id) : []); renderIdeas(); });
    const loadIn = el("input", { type: "file", accept: ".json,application/json", hidden: true });
    loadIn.addEventListener("change", () => ideaImport(loadIn.files[0]));
    const u = state.data && state.data.ideasUndo;
    return el("div", { class: "ib-bar" },
      el("label", { class: "ib-all" }, all, el("span", {}, n ? t("ibSel").replace("{n}", n) : t("ibAll"))),
      n ? el("button", { class: "btn sm danger-ghost ib-del", type: "button", onclick: () => ideaDelete(sel) }, "🗑 " + t("ibDel")) : null,
      el("button", { class: "btn sm ib-md", type: "button", title: t("ibSaveHint"), onclick: () => ideaExport(sel, "md") }, "⤓ " + t("ibSaveMd")),
      el("button", { class: "btn sm ib-json", type: "button", title: t("ibSaveHint"), onclick: () => ideaExport(sel, "json") }, "⤓ " + t("ibSaveJson")),
      el("span", { class: "grow" }),
      el("button", { class: "btn sm on ib-add", type: "button", onclick: () => openIdeaForm(null) }, "＋ " + t("ibAdd")),
      el("button", { class: "btn sm ib-load", type: "button", title: t("ibLoadHint"), onclick: () => loadIn.click() }, t("ibLoad")), loadIn,
      ideas.length ? el("button", { class: "btn sm danger-ghost ib-clear", type: "button", onclick: () => ideaDelete(ideas.map((i) => i.id), true) }, t("ibClear")) : null,
      u && Date.now() / 1000 - u.ts < 600 ? el("div", { class: "ib-undo", role: "status" }, t("ibDeleted").replace("{n}", u.n),
        el("button", { class: "btn sm on", type: "button", onclick: ideaUndo }, "↶ " + t("ibUndo"))) : null);
  }
  function renderIdeas() {
    const h = $("#ideas"); h.innerHTML = "";
    const ideas = (state.data && state.data.ideas) || [];
    h.append(ideaToolbar(ideas));
    if (!ideas.length) {
      h.append(el("div", { class: "idea-empty" }, el("h3", {}, t("ideaEmptyTitle")), el("p", { class: "ctx" }, t("ideaEmptyHint")), ideaRequestForm(false)));
      return;
    }
    setTimeout(markIdeasShown, 600);
    const order = { new: 0, drafted: 1, posted: 2 };
    ideas.slice().sort((a, b) => (order[a.status || "new"] ?? 0) - (order[b.status || "new"] ?? 0)).forEach((i, n) => {
      const st = i.status || "new", on = state.ideaSel.has(i.id);
      const pick = el("input", { type: "checkbox", class: "ib-pick", "aria-label": t("ibSelectHint"), title: t("ibSelectHint"), checked: on ? "" : null });
      pick.addEventListener("click", (e) => e.stopPropagation());
      pick.addEventListener("change", () => { pick.checked ? state.ideaSel.add(i.id) : state.ideaSel.delete(i.id); renderIdeas(); });
      const card = el("div", { class: "idea click" + (state.ideasShown ? " seen" : "") + (st !== "new" ? " used" : "") + (on ? " picked" : ""), role: "button", tabindex: "0", title: t("ideaOpen"), style: `animation-delay:${n * 60}ms` },
        pick,
        el("div", { class: "label" }, (i.format || "") + (i.basedOn ? " · " + i.basedOn : "")),
        el("h3", { style: "unicode-bidi:plaintext" }, i.title),
        el("p", { style: "unicode-bidi:plaintext" }, i.why || ""),
        el("div", { class: "idea-tags" },
          st !== "new" ? el("span", { class: "conf " + (st === "posted" ? "high" : "medium") }, t("ideaSt_" + st)) : null,
          i.basis === "topics" ? el("span", { class: "conf low" }, t("ideaTopicsBasis")) : null,
          el("span", { class: "more" }, t("ideaOpen"))));
      card.addEventListener("click", () => openIdea(i));
      card.addEventListener("keydown", (e) => { if (e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openIdea(i); } });
      h.append(card);
    });
    h.append(el("div", { class: "idea-more" }, ideaRequestForm(true)));
  }
  async function ideaRefresh() { lastSig = ""; await load(false); renderIdeas(); }
  async function ideaDelete(ids, all) {
    if (all && !confirm(t("ibClearAsk").replace("{n}", ids.length))) return;
    try { const r = await ideaApi(all ? { op: "clear" } : { op: "delete", ids }); state.ideaSel.clear(); toast(t("ibDeleted").replace("{n}", r.deleted)); await ideaRefresh(); }
    catch (e) { toast(e.message); }
  }
  async function ideaUndo() {
    try { const r = await ideaApi({ op: "undo" }); toast(t("ibRestored").replace("{n}", r.restored)); await ideaRefresh(); }
    catch (e) { toast(e.message); }
  }
  async function ideaExport(ids, format) {
    try {
      const r = await ideaApi({ op: "export", ids, format });
      if (r.cancelled) return;
      if (r.download) {                                     // no file manager window: the browser saves it
        const a = el("a", { href: URL.createObjectURL(new Blob([r.content], { type: format === "json" ? "application/json" : "text/markdown" })), download: r.name });
        document.body.append(a); a.click(); a.remove(); return;
      }
      toast(t("ibSaved").replace("{f}", r.path));
    } catch (e) { toast(e.message); }
  }
  async function ideaImport(f) {
    if (!f) return;
    let data;
    try { data = JSON.parse(await f.text()); } catch (e) { toast(t("ibLoadHint")); return; }
    try { const r = await ideaApi({ op: "import", data }); toast(t("ibLoaded").replace("{a}", r.added).replace("{s}", r.skipped)); await ideaRefresh(); }
    catch (e) { toast(e.message); }
  }
  function openIdeaForm(i) {
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const f = (k, v, ta, hint) => {
        const n = el(ta ? "textarea" : "input", ta ? { rows: ta, style: "unicode-bidi:plaintext" } : { type: "text", style: "unicode-bidi:plaintext" });
        n.value = v || ""; n.dataset.k = k;
        return el("div", { class: "field" }, el("label", { class: "label" }, t(k === "title" ? "ibTitle" : k === "format" ? "ibFormat" : k === "hook" ? "ideaHook" : k === "why" ? "ideaWhy" :
          k === "outline" ? "ideaOutline" : k === "cta" ? "ideaCta" : k === "hashtags" ? "ideaTags" : "ideaWhen") + (hint ? " · " + t(hint) : "")), n);
      };
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("ideaKicker")),
        el("h2", { id: "mTitle" }, i ? t("ibEditTitle") : t("ibNewTitle")),
        el("div", { class: "ib-form" },
          f("title", i && i.title), f("format", i ? i.format : "reel"), f("hook", i && i.hook, 2), f("why", i && i.why, 2),
          f("outline", i && (i.outline || []).join("\n"), 5, "ibOutlineHint"), f("cta", i && i.cta),
          f("hashtags", i && (i.hashtags || []).join(" "), 0, "ibTagsHint"), f("bestTime", i && i.bestTime)), err,
        el("div", { class: "actions" },
          el("button", { class: "btn", type: "button", onclick: () => closeModal(() => (i ? openIdea(i) : null)) }, t("cancel")),
          el("button", { class: "btn on big", type: "button", onclick: async () => {
            const fields = {};
            body.querySelectorAll("[data-k]").forEach((n) => { fields[n.dataset.k] = n.value; });
            try {
              const r = await ideaApi(i ? { op: "edit", id: i.id, fields } : { op: "add", fields });
              await ideaRefresh(); closeModal(() => openIdea(r.idea));
            } catch (e) { err.textContent = e.message; }
          } }, t("ibSave"))));
    };
    modal.open ? closeModal(() => showModal("ideaform", build)) : showModal("ideaform", build);
  }

  function markIdeasShown() { state.ideasShown = true; }
  function openIdea(i) {
    const z = state.z || {};
    const src = i.basedOn ? (z.posts || []).find((p) => (p.caption || "").includes(i.basedOn) || i.basedOn.includes((p.caption || "").split("\n")[0])) : null;
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const note = el("textarea", { rows: 2, placeholder: t("notePh") });
      const send = async (text, action) => {
        try { await post("/api/note", { text: text + (note.value ? " " + note.value : "") }); closeModal(() => toast(t("sent"))); }
        catch (e) { err.textContent = e.message; }
      };
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("ideaKicker") + (i.format ? " · " + i.format : "") + (i.basis === "topics" ? " · " + t("ideaTopicsBasis") : "")),
        el("h2", { id: "mTitle", style: "unicode-bidi:plaintext" }, i.title));
      if (i.hook) body.append(el("div", { class: "idea-hook" }, el("span", { class: "label" }, t("ideaHook")), el("p", { style: "unicode-bidi:plaintext" }, i.hook)));
      if (i.why) body.append(el("div", { class: "slot-sec" }, el("h3", {}, t("ideaWhy")), el("p", { class: "ctx", style: "unicode-bidi:plaintext" }, i.why)));
      if (i.outline && i.outline.length) body.append(el("div", { class: "slot-sec" }, el("h3", {}, t("ideaOutline")),
        el("ol", { class: "outline" }, i.outline.map((x) => el("li", { style: "unicode-bidi:plaintext" }, x)))));
      const meta = el("dl", { class: "sum" });
      const add = (k, v) => v && meta.append(el("dt", {}, t(k)), el("dd", { style: "unicode-bidi:plaintext" }, v));
      add("ideaCta", i.cta); add("ideaTags", (i.hashtags || []).map((x) => "#" + x.replace(/^#/, "")).join(" ")); add("ideaWhen", i.bestTime);
      if (meta.childNodes.length) body.append(el("div", { class: "slot-sec" }, meta));
      if (i.basedOn) body.append(el("div", { class: "slot-sec" }, el("h3", {}, t("ideaBased")),
        el("div", { class: "daypost" }, el("div", { style: "unicode-bidi:plaintext" }, src ? (src.caption || "").split("\n")[0] : i.basedOn),
          src ? el("div", { class: "label" }, `${t("reach")} ${fmt(src.metrics.reach)} · ${t("saves")} ${fmt(src.metrics.saves)} · ${t("shares")} ${fmt(src.metrics.shares)}`) : null)));
      body.append(el("div", { class: "field" }, el("label", { class: "label" }, t("anythingElse")), note), err,
        el("div", { class: "actions" },
          el("button", { class: "btn ib-editone", type: "button", onclick: () => openIdeaForm(i) }, "✎ " + t("ibEdit")),
          el("button", { class: "btn", type: "button", onclick: async () => { try { await post("/api/ideas", { op: "drop", id: i.id }); } catch (e) {} send(`Drop the idea '${i.title}'; it's not for me.`); } }, t("ideaDrop")),
          el("button", { class: "btn", type: "button", onclick: () => closeModal(() => { go("plan"); toast(t("ideaPickDay")); }) }, t("ideaPlan")),
          el("button", { class: "btn on big", type: "button", onclick: async () => { try { await post("/api/ideas", { op: "mark", id: i.id, status: "drafted" }); } catch (e) {} send(`Draft a post from the idea '${i.title}'.`); } }, t("dayIdeaBtn"))));
    };
    modal.open ? closeModal(() => showModal("idea", build)) : showModal("idea", build);
  }

  function renderSystem() {
    const d = (state.data && state.data.doctor) || { checks: [] };
    const list = $("#doctorList"); list.innerHTML = "";
    d.checks.forEach((c) => list.append(el("li", {}, el("span", { class: "tag " + c.status }, c.status.toUpperCase()),
      el("div", {}, el("div", {}, c.msg), c.fix ? el("div", { class: "fix" }, c.fix) : null))));
    const ok = d.checks.filter((c) => c.status === "pass").length;
    $("#readyCount").textContent = `${ok}/${d.checks.length} ${t("ready")}`;
    renderAccountsCard($("#accounts"));
  }

  /* ---------- header: streak + since last visit + milestones ---------- */
  function renderHeader() {
    if (state.mini) state.mini.draw();
    const lp = $("#listenPill"), pres = (state.data && state.data.presence) || (state.data && state.data.listening ? "listening" : "closed");
    lp.classList.toggle("on", pres === "listening");
    dockPresence(pres);
    lp.classList.toggle("busy", pres === "working");
    lp.querySelector("span").textContent = pres === "listening" ? t("listening") : pres === "working" ? t("working") : t("away");
    lp.title = pres === "listening" ? t("listeningHint") : pres === "working" ? t("workingHint") : t("awayHint");
    const bd = $("#brandDot"); if (bd) { bd.classList.toggle("on", pres === "listening"); bd.classList.toggle("busy", pres === "working"); }
    const thr = (state.data && state.data.thread) || [];
    const sig = thr.map((m) => m.id + (m.read ? 1 : 0) + (m.status || "") + (m.step || "")).join();
    if (modal.open === "note" && state.chatDraw && sig !== state.chatSig) { state.chatSig = sig; state.chatDraw(); }
    state.chatSig = sig;
    const unseen = thr.filter((m) => m.from === "claude" && !m.seen).length;
    ["#noteTop", "#noteFab"].forEach((id) => { const b_ = $(id); if (!b_) return; let dot = b_.querySelector(".msg-dot");
      if (unseen && !dot) { dot = el("b", { class: "msg-dot" }); b_.append(dot); }
      if (dot) { if (unseen) dot.textContent = unseen; else dot.remove(); } });
    const z = state.z || {};
    const s = (z.streak || {}).current;
    $("#streakPill").innerHTML = s != null ? `<b>${esc(s)}</b> ${esc(t("streak"))}` : "&nbsp;";
    const vb = "v" + ((state.data && state.data.version) || "") + ((state.data && state.data.build) ? " · " + t("buildWord") + " " + state.data.build : "");
    $("#versionPill").textContent = vb;
    renderTrialPref();
    const fv = $("#footVersion"); if (fv) fv.textContent = vb;
    const spv = $("#spVer"); if (spv && state.data && state.data.version) spv.textContent = "v" + state.data.version;
    const tv = $("#topVersion"); if (tv) tv.textContent = "v" + ((state.data && state.data.version) || "") + ((state.data && state.data.build) ? " · " + state.data.build : "");
    renderTicker(z);
    const since = $("#since"); since.innerHTML = "";
    const prev = state.data && state.data.previousVisit;
    const cur = z.followers && z.followers.current;
    if (prev && cur != null && prev.followers != null) {
      const df = cur - prev.followers;
      since.append(el("span", { class: "pill" }, el("b", {}, (df >= 0 ? "+" : "") + fmt(df)), " " + t("newFollowers")));
      if (z.comments) since.append(el("span", { class: "pill" }, el("b", {}, fmt(z.comments.length)), " " + t("newComments")));
      since.append(el("span", { class: "label", style: "align-self:center" }, t("sinceLast")));
      const hit = milestone(prev.followers, cur);
      if (hit) celebrate(`${t("milestone")}: ${fmt(hit)} ${t("followers")}`);
    }
  }

  /* evidence ticker: the user's own numbers only, never invented */
  function renderTicker(z) {
    const tk = $("#ticker"), tr = $("#tickerTrack");
    if (!tk || !tr) return;
    const kp = z.kpis || {}, items = [];
    const fmt = (n) => n == null ? "–" : Intl.NumberFormat("en", { notation: n >= 10000 ? "compact" : "standard" }).format(n);   // metrics: Western digits
    let goTo = "growth";
    const add = (v, lbl, red) => { if (v != null && v !== "" && !Number.isNaN(v)) items.push([v, lbl, red, goTo]); };
    add(z.followers && z.followers.current != null ? fmt(z.followers.current) : null, t("tkFollowers"));
    add((z.streak || {}).current ? fmt(z.streak.current) : null, t("tkStreak"));
    add(kp.reach != null ? fmt(kp.reach) : null, t("tkReach"));
    add(kp.engagement != null ? fmt(kp.engagement) : null, t("tkEng"));
    add(kp.follows != null ? fmt(kp.follows) : null, t("tkFollows"));
    const p = state.data && state.data.plan, sc = p && p.score ? Object.values(p.score).map((x) => x.value) : [];
    goTo = "post"; if (sc.length) add(Math.min(...sc) + "/100", t("tkScore"), Math.min(...sc) >= 100);
    goTo = "plan";
    const bt = p && p.bestTime, top = bt && bt.basis === "data" && (bt.slots || [])[0];
    if (top && top.lift != null) add((top.lift >= 0 ? "+" : "") + top.lift + "%", t("tkBest") + " · n=" + top.posts + " · " + t("conf_" + top.confidence), top.lift > 0);
    const sig = items.map((x) => x.join("|")).join("/") + state.lang;
    tk.hidden = items.length < 2;
    if (tr.dataset.sig === sig) return;
    tr.dataset.sig = sig; tr.innerHTML = "";
    for (let k = 0; k < 2; k++) items.forEach(([v, lbl, red, view]) => tr.append(el("span", { class: "tk-go", role: "link", tabindex: k ? "-1" : "0", ...(k ? { "aria-hidden": "true" } : {}),
      onclick: () => { go(view); $(".tabs").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); },
      onkeydown: (e) => { if (e.key === "Enter") e.currentTarget.click(); } }, el("b", { class: red ? "red" : "" }, String(v)), " " + lbl)));
  }
  /* the header: big on the first visit of the day (or while the user keeps it open), else a slim strip.
     The <head> script already decided before the first paint; this keeps it and handles the button. */
  const HERO = { auto: false, busy: 0 };
  const heroDay = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  const heroPin = (v) => { try { if (v === undefined) return localStorage.getItem("bps.heroPin"); if (v) localStorage.setItem("bps.heroPin", v); else localStorage.removeItem("bps.heroPin"); } catch (e) {} return null; };
  function heroLabel() {
    const b = $("#heroFold"); if (!b) return;
    const folded = document.documentElement.classList.contains("hero-folded");
    b.setAttribute("aria-expanded", String(!folded));
    b.setAttribute("aria-label", t(folded ? "hfOpen" : "hfFoldTip")); b.title = t(folded ? "hfOpen" : "hfFoldTip");
    b.querySelector("span").textContent = folded ? "" : t("hfFold");
  }
  function heroFold(fold, anim) {
    const root = document.documentElement, h = $("#hero");
    if (!h || root.classList.contains("hero-folded") === fold) return false;
    const from = h.offsetHeight;
    root.classList.toggle("hero-folded", fold);
    const to = h.offsetHeight;
    heroLabel();
    if (anim && !reduced && h.animate && from !== to) {
      HERO.busy = Date.now() + 460;
      h.animate([{ height: from + "px", overflow: "hidden" }, { height: to + "px", overflow: "hidden" }], { duration: 440, easing: "cubic-bezier(.65, 0, .35, 1)" });
    }
    requestAnimationFrame(placeKnee);
    return true;
  }
  (function heroStart() {
    const pin = heroPin(), today = heroDay();
    let seen = null; try { seen = localStorage.getItem("bps.heroDay"); localStorage.setItem("bps.heroDay", today); } catch (e) {}
    HERO.auto = pin !== "open" && pin !== "fold" && seen !== today;     // open only because it's the first visit today
    heroLabel();
    const hn = $("#heroNote");
    if (hn) hn.addEventListener("click", () => { go("today"); scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); });
    const b = $("#heroFold");
    if (b) b.addEventListener("click", () => {
      const fold = !document.documentElement.classList.contains("hero-folded");
      HERO.auto = false; heroPin(fold ? "fold" : "open"); heroFold(fold, true);
      if (!fold) placeKnee();
    });
  })();
  // a tab click on the day's first visit folds it: the work moves up instead of the page scrolling down
  function heroAutoFold() { if (!HERO.auto) return false; HERO.auto = false; return heroFold(true, true); }

  // the red knee sits at 61.8% of the hero curve's length
  function placeKnee() {
    const k = $("#heroKnee"), path = $(".hero-art .hero-line"), host = $(".hero-art");
    if (!k || !path || !host || !path.getTotalLength) return;
    const svg = path.ownerSVGElement, L = path.getTotalLength(), pt = path.getPointAtLength(L * .618);
    const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), h = host.getBoundingClientRect();
    const rtl = document.documentElement.dir === "rtl";
    const x = (rtl ? r.right - (pt.x / vb.width) * r.width : r.left + (pt.x / vb.width) * r.width) - h.left;
    k.style.left = x + "px"; k.style.top = (r.top + (pt.y / vb.height) * r.height - h.top) + "px";
  }
  addEventListener("resize", placeKnee);
  requestAnimationFrame(placeKnee);
  new MutationObserver(placeKnee).observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });

  function milestone(a, b) {
    const marks = [100, 250, 500, 750, 1000, 2000, 2500, 5000, 7500, 10000, 25000, 50000, 100000];
    return marks.filter((m) => a < m && b >= m).pop();
  }

  let celebrated = false;
  function celebrate(text) {
    if (celebrated) return; celebrated = true;
    const box = el("div", { class: "confetti", "aria-hidden": "true" });
    for (let i = 0; i < 60; i++) box.append(el("i", { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 400}ms;animation-duration:${1200 + Math.random() * 900}ms` }));
    document.body.append(box, el("div", { class: "toast", role: "status" }, text));
    setTimeout(() => box.remove(), 2600);
  }

  function renderAll() {
    applyLang(); applyToggles(); renderHeader(); renderConnect(); renderNewPost(); renderKeys(); renderPosts(); renderJourney(); renderChanges(); renderPost(); renderCover(); renderGrowth(); renderCalendar(); renderInbox(); renderIdeas(); renderSystem(); renderQuestion(); renderTrialDue(); renderUpdate();
    if (typeof renderGuide === "function" && !$("#drawer").hidden) renderGuide();
    if (typeof renderIbxMode === "function") renderIbxMode();
    if (typeof applyMode === "function") { applyMode(); renderToday(); renderHeroNote(); }
  }

  /* ---------- human in the loop: pop-up questions, notes, cover ---------- */
  const TOKEN = (document.querySelector('meta[name="bps-token"]') || {}).content || "";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // remember which button started a send, so the "sent" chip can fly from it
  let lastBtn = null;
  document.addEventListener("pointerdown", (e) => { const b = e.target.closest && e.target.closest("button, .step, .c.click, .d.click, li.fixable, .idea.click"); if (b) lastBtn = b; }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && document.activeElement && document.activeElement.matches("button, [role=button]")) lastBtn = document.activeElement; }, true);

  async function post(path, body) {
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) });
    let j = {};
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) { const err = new Error(j.error || ("HTTP " + r.status)); err.data = j; throw err; }
    modal.sentMode = true;          // the next modal close uses the fly-away exit
    flyToClaude(lastBtn);
    return j;
  }

  // 2.5D "message chip": lifts off the button and flies to the listening light
  function flyToClaude(from) {
    const target = $("#listenPill");
    if (reduced || !from || !target || !from.getBoundingClientRect) return;
    const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (!a.width) return;
    const chip = el("div", { class: "flyer", "aria-hidden": "true" }, el("i"), el("span", {}, "→ PIX"));
    document.body.append(chip);
    const x0 = a.left + a.width / 2 - 50, y0 = a.top + a.height / 2 - 16;
    const x1 = b.left + b.width / 2 - 50, y1 = b.top + b.height / 2 - 16;
    const mx = (x0 + x1) / 2 + (x1 > x0 ? -60 : 60), my = Math.min(y0, y1) - 120;
    const anim = chip.animate([
      { transform: `translate3d(${x0}px, ${y0}px, 0) rotateX(0deg) rotateY(0deg) scale(.6)`, opacity: 0 },
      { transform: `translate3d(${x0}px, ${y0 - 24}px, 60px) rotateX(24deg) rotateY(-18deg) scale(1)`, opacity: 1, offset: .18 },
      { transform: `translate3d(${mx}px, ${my}px, 120px) rotateX(-12deg) rotateY(28deg) scale(1.05)`, opacity: 1, offset: .6 },
      { transform: `translate3d(${x1}px, ${y1}px, 0) rotateX(0deg) rotateY(0deg) scale(.3)`, opacity: 0 },
    ], { duration: 1100, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
    anim.onfinish = () => {
      chip.remove();
      target.classList.remove("ping"); void target.offsetWidth; target.classList.add("ping");
    };
  }

  function toast(text) {
    document.querySelectorAll(".toast").forEach((x) => x.remove());
    const n = el("div", { class: "toast", role: "status" }, el("span", { class: "toast-dot" }), el("span", {}, text));
    document.body.append(n);
    if (window.PIX3D) { window.PIX3D.lookAtEl(n, 1600); if (DOCK.p3) DOCK.p3.play([["happy", 1400]]); }
    const ms = Math.min(7000, 2600 + String(text).length * 35);
    setTimeout(() => n.classList.add("out"), ms);
    setTimeout(() => n.remove(), ms + 700);
  }

  const modal = { open: null, sentMode: false };
  const overlay = () => {
    document.body.classList.toggle("has-overlay", !$("#modal").hidden || !$("#drawer").hidden || !$("#palette").hidden);
    if (typeof updateBack === "function") setTimeout(updateBack, 0);
  };
  function closeModal(after) {
    const wrap = $("#modal"), box = wrap.querySelector(".modal");
    if (wrap.hidden) { after && after(); return; }
    const sent = modal.sentMode; modal.sentMode = false;
    const cls = sent ? "sent" : "out";
    const done = () => { wrap.hidden = true; box.classList.remove("out", "sent"); wrap.classList.remove("closing"); modal.open = null; overlay(); after && after(); };
    if (reduced) return done();
    box.classList.add(cls);
    wrap.classList.add("closing");
    setTimeout(done, sent ? 620 : 320);
  }
  function showModal(key, build) {
    const wrap = $("#modal"), body = $("#modalBody");
    wrap.querySelector(".modal").classList.toggle("wide", key === "batch" || key === "zpost" || key === "gift" || key === "trials");
    body.innerHTML = "";
    build(body);
    modal.open = key;
    wrap.hidden = false;
    overlay();
    // focus the window's own field (a button inside a chat message would scroll the chat away from the newest one)
    const f = body.querySelector("[autofocus]") || [...body.querySelectorAll("textarea, input, .btn.on")].find((x) => !x.closest(".chat-list"));
    if (f) setTimeout(() => f.focus({ preventScroll: true }), 360);
  }
  $("#modalDim").addEventListener("click", () => laterQuestion());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.open) laterQuestion(); });
  function laterQuestion() {
    const q = state.data && state.data.question;
    if (q && modal.open === "q:" + q.id) state.dismissed[q.id] = true;
    closeModal(renderQuestion);
  }

  // word-level diff (LCS) for the before/after view
  function diff(a, b) {
    const A = a.split(/(\s+)/), B = b.split(/(\s+)/);
    const n = A.length, m = B.length;
    if (n * m > 400000) return { before: esc(a), after: esc(b) };
    const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    let i = 0, j = 0, bo = "", ao = "";
    while (i < n && j < m) {
      if (A[i] === B[j]) { bo += esc(A[i]); ao += esc(B[j]); i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) { bo += /^\s+$/.test(A[i]) ? esc(A[i]) : `<del>${esc(A[i])}</del>`; i++; }
      else { ao += /^\s+$/.test(B[j]) ? esc(B[j]) : `<ins>${esc(B[j])}</ins>`; j++; }
    }
    while (i < n) { bo += /^\s+$/.test(A[i]) ? esc(A[i]) : `<del>${esc(A[i])}</del>`; i++; }
    while (j < m) { ao += /^\s+$/.test(B[j]) ? esc(B[j]) : `<ins>${esc(B[j])}</ins>`; j++; }
    return { before: bo, after: ao };
  }

  function mediaUrl(key) {
    const p = state.data && state.data.plan;
    return "/media?f=" + encodeURIComponent(key) + "&plan=" + encodeURIComponent(p ? p.id : "") + "&v=" + (p ? p.updated || 0 : 0);
  }

  function questionUI(q, body) {
    let selected = null;
    const err = el("div", { class: "err", role: "alert" });
    const note = el("textarea", { rows: 2, placeholder: t("notePh") });
    const noteField = el("div", { class: "field" }, el("label", { class: "label" }, t("anythingElse")), note);
    const send = async (answer, extra = {}) => {
      err.textContent = "";
      try {
        await post("/api/answer", { id: q.id, answer, note: note.value, ...extra });
        closeModal(() => toast(t("sent")));
        state.data.question = null;
      } catch (e) { err.textContent = e.message; }
    };
    body.append(el("div", { class: "label kicker", style: "color:var(--bps-lime)" }, t("needsYou")),
      el("h2", { id: "mTitle", style: "unicode-bidi:plaintext" }, q.question));
    if (q.context && q.kind !== "fix") body.append(el("p", { class: "ctx", style: "unicode-bidi:plaintext" }, q.context));
    const later = el("button", { class: "btn", type: "button", onclick: laterQuestion }, t("later"));

    if (q.kind === "publish") {
      const p = state.data.plan || {};
      const sum = el("dl", { class: "sum" });
      const add = (k, v) => sum.append(el("dt", {}, t(k)), el("dd", {}, v));
      add("platforms", (p.platforms || []).join(" · "));
      add("when", p.schedule && p.schedule.at ? dt(p.schedule.at) : t("now"));
      add("score", Object.entries(p.score || {}).map(([k, v]) => `${k} ${v.value}`).join(" · "));
      add("dmGift", p.dm && p.dm.enabled ? `“${p.dm.keyword}”` : t("off"));
      const word = q.confirm_word || "go";
      const inp = el("input", { type: "text", class: "go-input", placeholder: word, "aria-label": t("typeGo").replace("{w}", word), autocomplete: "off", spellcheck: "false" });
      const btn = el("button", { class: "btn on big", type: "button", disabled: true, onclick: () => doPublish(body, inp.value.trim()) }, t("publishNow"));
      inp.addEventListener("input", () => { btn.disabled = inp.value.trim().toLowerCase() !== word.toLowerCase(); });
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !btn.disabled) btn.click(); });
      body.append(sum, el("div", { class: "field" }, el("label", { class: "label" }, t("typeGo").replace("{w}", word)), inp), noteField, err,
        el("div", { class: "actions" }, later, btn));
      return;
    }

    if (q.kind === "fix") {
      const s = q.suggestion || {};
      const rows = s.rows || [];
      const r0 = rows[0] || { before: "", scoreBefore: 0, scoreAfter: 0, fixed: [], newIssues: [] };
      const d = diff(r0.before || "", s.after || "");
      body.append(
        el("div", { class: "scorejump" }, el("span", { class: "from" }, r0.scoreBefore), el("span", { class: "arrow" }), el("span", { class: "to" }, r0.scoreAfter),
          el("span", { class: "label", style: "align-self:center" }, (s.platforms || []).join(" · "))),
        s.reasons && s.reasons.length ? el("ul", { class: "reasons" }, s.reasons.map((x) => el("li", {}, x))) : null,
        el("div", { class: "chips" }, (r0.fixed || []).map((x) => el("span", { class: "chip ok" }, "✓ " + x)), (r0.newIssues || []).map((x) => el("span", { class: "chip bad" }, "! " + x))),
      );
      const beforeCol = el("div", { class: "fixcol", html: d.before });
      const afterCol = el("div", { class: "fixcol after", html: d.after });
      const editor = el("textarea", { rows: 10, style: "display:none" });
      editor.value = s.after || "";
      body.append(el("div", { class: "fixrow" },
        el("div", {}, el("div", { class: "label", style: "margin-bottom:6px" }, t("before")), beforeCol),
        el("div", {}, el("div", { class: "label", style: "margin-bottom:6px" }, t("after")), afterCol, editor)));
      const editBtn = el("button", { class: "btn", type: "button" }, t("edit"));
      let editing = false;
      editBtn.addEventListener("click", () => {
        if (!editing) { editing = true; afterCol.style.display = "none"; editor.style.display = "block"; editor.focus(); editBtn.textContent = t("saveEdit"); editBtn.classList.add("on"); }
        else send("edit", { edited: editor.value });
      });
      body.append(noteField, err, el("div", { class: "actions" },
        el("button", { class: "btn", type: "button", onclick: () => send("reject") }, t("reject")),
        later, editBtn,
        el("button", { class: "btn on big", type: "button", onclick: () => (editing ? send("edit", { edited: editor.value }) : send("approve")) }, t("approve"))));
      return;
    }

    const opts = el("div", { class: q.kind === "frames" ? "frames" : "opts" });
    (q.options || []).forEach((o) => {
      const b = q.kind === "frames"
        ? el("button", { type: "button", "aria-pressed": "false", title: o }, el("img", { src: mediaUrl(o), alt: o, loading: "lazy" }), el("span", {}, o.replace("frame:", "#").replace("design:", "D")))
        : el("button", { class: "btn", type: "button", "aria-pressed": "false" }, o);
      b.addEventListener("click", () => {
        opts.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true"); selected = o; if (txt) txt.value = "";
      });
      b.addEventListener("dblclick", () => send(o));
      opts.append(b);
    });
    if ((q.options || []).length) body.append(opts);
    let txt = null;
    if (q.allow_text || q.kind === "text") {
      txt = el(q.kind === "text" ? "textarea" : "input", { type: "text", rows: 3, placeholder: q.placeholder || t("typeAnswer") });
      txt.addEventListener("input", () => { if (txt.value) { selected = null; opts.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", "false")); } });
      body.append(el("div", { class: "field" }, el("label", { class: "label" }, (q.options || []).length ? t("orType") : t("yourAnswer")), txt));
    }
    body.append(noteField, err, el("div", { class: "actions" }, later,
      el("button", { class: "btn on big", type: "button", onclick: () => {
        const v = (txt && txt.value.trim()) || selected;
        if (!v && !note.value.trim()) { err.textContent = t("pickOne"); return; }
        send(v || "", {});
      } }, t("send"))));
  }

  // A message from Claude (bps.py say): pops up once; answer with a button, a reply, or "Got it".
  function claudeMsgUI(m, body) {
    const err = el("div", { class: "err", role: "alert" });
    const ta = el("textarea", { rows: m.expect ? 3 : 2, placeholder: t("chatReplyPh") });
    const done = () => { state.data.claudeMsg = null; (state.data.thread || []).forEach((x) => { if (x.id === m.id) x.seen = true; }); renderHeader(); };
    const reply = async (text) => {
      err.textContent = "";
      try { await post("/api/chat", { op: "reply", id: m.id, text }); done(); closeModal(() => { toast(t("noteSent")); renderQuestion(); }); }
      catch (e) { err.textContent = e.message; }
    };
    enterSends(ta, () => reply(ta.value));
    const opts = (m.options || []).length ? el("div", { class: "opts" }, ...(m.options || []).map((o) =>
      el("button", { class: "btn opt", type: "button", onclick: () => reply(o) }, o))) : null;
    body.append(pixHere("msg-av", "point", { shadow: false, zoom: 1.25 }), el("div", { class: "label kicker claude-kicker" }, el("i", { class: "cdot" }), t("claudeSays")),
      el("div", { class: "claude-say", id: "mTitle", style: "unicode-bidi:plaintext" }, m.text), opts,
      openBtn(m, (fn) => { (async () => { try { await post("/api/chat", { op: "seen", id: m.id }); } catch (e) {} })(); done(); closeModal(fn); }),
      el("div", { class: "field" }, el("label", { class: "label" }, t(m.expect ? "chatAnswer" : "chatReplyOpt")), ta, el("small", { class: "hint enter-hint" }, t("enterHint"))), err,
      el("div", { class: "actions" },
        el("button", { class: "btn", type: "button", onclick: async () => { try { await post("/api/chat", { op: "seen", id: m.id }); } catch (e) {} done(); closeModal(renderQuestion); } }, t("gotIt")),
        el("button", { class: "btn", type: "button", onclick: () => closeModal(() => openChat()) }, t("chatOpen")),
        el("button", { class: "btn on big", type: "button", onclick: () => reply(ta.value) }, t("send"))));
  }

  // PIX prepared a window: open it ready, the user only checks it and types the word
  function runOpen(o) {
    if (!o) return;
    if (o.kind === "paste") {
      const r = postRows().find((x) => String(x.id) === String(o.post) || String(x.planId) === String(o.post));
      if (!r) { toast(t("pxOpenGone")); return; }
      state.clip = { row: r, at: r.scheduledFor || (r.platforms || []).map((p) => p.publishedAt).filter(Boolean)[0] || null };
      renderClipBar(); go("plan");
      openPaste(o.day || localDay(), o.time || null, { nets: o.nets });
    }
    if (o.kind === "inbox") {          // the Inbox, filtered to what PIX picked (e.g. the label "🎁 Send gift")
      state.ibx.filter = ["all", "waiting", "done"].includes(o.filter) ? o.filter : "all";
      state.ibx.label = o.label || null;
      go("inbox"); renderComments();
    }
  }
  const openBtn = (m, after) => m.open ? el("button", { class: "btn on big px-open", type: "button", onclick: () => (after ? after(() => runOpen(m.open)) : runOpen(m.open)) }, "▶ " + t("pxOpen")) : null;
  function renderQuestion() {
    const q = state.data && state.data.question;
    const pill = $("#decisionPill");
    const cm = state.data && state.data.claudeMsg;
    if (!q && cm && !cm.status && !state.dismissed["m:" + cm.id]) {
      const ask = cm.expect || (cm.options || []).length || cm.open;
      if (!ask) { state.dismissed["m:" + cm.id] = true; dockSay(cm); }      // a reply: PIX says it, no window
      else if (!modal.open) { state.dismissed["m:" + cm.id] = true; showModal("m:" + cm.id, (body) => claudeMsgUI(cm, body)); }
    }
    if (!q) {
      pill.hidden = true;
      if (modal.open && modal.open.startsWith("q:")) closeModal();
      return;
    }
    pill.hidden = false;
    pill.innerHTML = `<b class="n1">1</b><span>${esc(t("decisionWaiting"))}</span>`;
    if (modal.open === "q:" + q.id || state.dismissed[q.id]) return;
    if (modal.open && modal.open !== "note") return;
    showModal("q:" + q.id, (body) => questionUI(q, body));
  }
  $("#decisionPill").addEventListener("click", () => {
    const q = state.data && state.data.question;
    if (!q) return;
    delete state.dismissed[q.id];
    const go = () => showModal("q:" + q.id, (body) => questionUI(q, body));
    modal.open ? closeModal(go) : go();
  });

  // where Claude is with one of your notes
  function noteState(m) {
    const st = m.status || (m.read ? "received" : "");
    const txt = st === "done" ? t("chatDone") : st === "failed" ? t("chatFailed") : st === "handled" ? t("chatHandled") : st === "stopped" ? "■ " + t("chatStopped")
      : st === "working" ? (m.step ? t("chatWorking").replace("{s}", m.step) : t("chatWorkingNo"))
      : st === "received" ? t("chatSeen") : t("chatWaiting");
    return el("div", { class: "chat-state st-" + (st || "new") }, st === "working" ? el("i", { class: "spin", "aria-hidden": "true" }) : null, txt);
  }
  // a notice when Claude finishes one of your notes; the dashboard refreshes itself
  const notices = el("div", { class: "notice-stack", role: "status", "aria-live": "polite" });
  document.body.append(notices);
  function showNotice(n) {
    const ok = n.status === "done";
    const card = el("div", { class: "notice " + (ok ? "ok" : "bad") },
      el("div", { class: "notice-head" }, bips(ok ? "party" : "fail", "notice-av"), el("b", {}, (ok ? "✓ " : "✗ ") + (ok ? t("ntDone") : t("ntFailed"))),
        el("button", { class: "x", type: "button", "aria-label": t("close"), onclick: () => card.remove() }, "×")),
      el("div", { class: "notice-note", style: "unicode-bidi:plaintext" }, t("ntYour") + ": “" + (n.text || "").slice(0, 90) + ((n.text || "").length > 90 ? "…" : "") + "”"),
      n.result ? el("div", { class: "notice-res", style: "unicode-bidi:plaintext" }, n.result) : null,
      el("div", { class: "row2" }, el("button", { class: "btn sm on", type: "button", onclick: () => { card.remove(); openChat(); } }, t("ntView"))));
    notices.prepend(card);
    let left = 12000;
    const tick = setInterval(() => { if (!card.matches(":hover")) left -= 500; if (left <= 0 || !card.isConnected) { clearInterval(tick); card.remove(); } }, 500);
    while (notices.children.length > 3) notices.lastChild.remove();
  }
  state.noteSt = null;
  function watchNotes() {
    const thr = (state.data && state.data.thread) || [];
    const now = {};
    thr.filter((m) => m.from === "you").forEach((m) => { now[m.id] = m.status || ""; });
    const before = state.noteSt;
    state.noteSt = now;
    if (!before) return;                                           // first load: no old news
    const finished = thr.filter((m) => m.from === "you" && ["done", "failed"].includes(now[m.id]) && before[m.id] !== now[m.id]);
    if (!finished.length) return;
    dockPose(finished.some((m) => now[m.id] === "done") ? "party" : "fail", 4000);
    finished.forEach((m) => {
      showNotice(m);
      thr.filter((r) => r.from === "claude" && r.to === m.id && !r.seen).forEach((r) => { r.seen = true; post("/api/chat", { op: "seen", id: r.id }).catch(() => {}); });
    });
    setTimeout(() => { lastSig = ""; load(false); loadZernio(); }, 400);   // show what Claude changed
  }

  /* ---------- Activity bell: every note and request, with its status and result ---------- */
  const ACT = { open: false, filter: "all" };
  const actPanel = el("div", { class: "jobs-panel act-panel", role: "dialog", "aria-label": "Activity", hidden: true });
  document.body.append(actPanel);
  const actSeen = () => { try { return +localStorage.getItem("bps.actSeen") || 0; } catch (e) { return 0; } };
  const actRows = () => (state.data && state.data.activity) || [];
  const isOpenSt = (st) => ["waiting", "received", "working"].includes(st);
  function renderBell() {
    const b = $("#bellBtn"); if (!b) return;
    const seenTs = actSeen();
    const fresh = actRows().filter((a) => ["done", "failed"].includes(a.status) && (a.statusTs || 0) > seenTs).length;
    const busy = actRows().some((a) => a.status === "working");
    let dot = b.querySelector(".bell-n");
    if (fresh && !dot) { dot = el("b", { class: "bell-n" }); b.append(dot); }
    if (dot) { if (fresh) dot.textContent = fresh > 9 ? "9+" : String(fresh); else dot.remove(); }
    b.classList.toggle("busy", busy);
    b.title = t("actTitle");
    if (ACT.open) drawAct();
  }
  function drawAct() {
    const rows = actRows(), seenTs = ACT.seenAtOpen || 0;
    const pick = { all: () => true, open: (a) => isOpenSt(a.status), done: (a) => ["done", "handled"].includes(a.status), failed: (a) => a.status === "failed" }[ACT.filter];
    const n = (f) => rows.filter({ all: () => true, open: (a) => isOpenSt(a.status), done: (a) => ["done", "handled"].includes(a.status), failed: (a) => a.status === "failed" }[f]).length;
    actPanel.innerHTML = "";
    actPanel.append(el("div", { class: "jobs-head" }, el("b", {}, t("actTitle")), el("span", { class: "hint" }, t("actHint"))),
      seg([["all", t("actAll") + " " + n("all")], ["open", t("actOpen") + " " + n("open")], ["done", t("actDone") + " " + n("done")], ["failed", t("actFailed") + " " + n("failed")]],
        ACT.filter, (v) => { ACT.filter = v; drawAct(); }, "act-seg"));
    const list = rows.filter(pick);
    if (!list.length) { actPanel.append(el("p", { class: "hint" }, t("actEmpty"))); return; }
    list.forEach((a) => {
      const isNew = ["done", "failed"].includes(a.status) && (a.statusTs || 0) > seenTs;
      actPanel.append(el("button", { class: "act-card st-" + a.status, type: "button", title: t("actOpenChat"), onclick: () => { toggleAct(false); openChat(); } },
        el("div", { class: "act-top" }, noteState({ status: a.status === "waiting" ? "" : a.status, step: a.step }),
          isNew ? el("span", { class: "act-new" }, t("actNew")) : null, el("span", { class: "label" }, ago(a.statusTs || a.ts))),
        el("div", { class: "act-note", style: "unicode-bidi:plaintext" }, a.text),
        a.result ? el("div", { class: "act-res", style: "unicode-bidi:plaintext" }, a.result) : null));
    });
  }
  function placeAct() {
    const r = $("#bellBtn").getBoundingClientRect(), w = Math.min(400, window.innerWidth - 24);
    actPanel.style.width = w + "px"; actPanel.style.top = (r.bottom + 8) + "px";
    actPanel.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.right - w)) + "px";
  }
  function toggleAct(force) {
    ACT.open = force ?? !ACT.open;
    actPanel.hidden = !ACT.open;
    if (ACT.open) {
      ACT.seenAtOpen = actSeen();                         // "new" marks stay while the panel is open
      try { localStorage.setItem("bps.actSeen", String(Math.floor(Date.now() / 1000))); } catch (e) {}
      placeAct(); drawAct(); renderBell();
    }
  }
  $("#bellBtn").addEventListener("click", (e) => { e.stopPropagation(); toggleAct(); });
  document.addEventListener("click", (e) => { if (ACT.open && !actPanel.contains(e.target)) toggleAct(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && ACT.open) toggleAct(false); });
  window.addEventListener("resize", () => ACT.open && placeAct());

  /* ---------- 📥 Incoming: posts another app (Content OS…) sent here ---------- */
  const IN = { open: false };
  const inPanel = el("div", { class: "jobs-panel in-panel", role: "dialog", "aria-label": "Incoming", hidden: true });
  document.body.append(inPanel);
  function inRows() { return (state.data && state.data.incoming) || []; }
  function inFrom(x) { return (x && x.from) || t("inFromApp"); }
  function inWaiting() { return inRows().filter((x) => x.state !== "scheduled"); }
  function inUsable(x) { return x.state !== "scheduled" && !x.blocking && !!x.at && new Date(x.at).getTime() > Date.now() + 15 * 60000; }
  async function openIncoming(id) {
    try { await post("/api/plan", { op: "select", id }); toggleIn(false); lastSig = ""; await load(false); go("post"); }
    catch (e) { toast(e.message); }
  }
  function inNextId(dir) {                      // the next (or previous) post still waiting, in arrival order
    const all = inRows(), cur = ((state.data || {}).plan || {}).id, i = all.findIndex((x) => x.id === cur);
    if (i < 0) { const w = inWaiting(); return w.length ? w[dir > 0 ? 0 : w.length - 1].id : null; }
    for (let k = 1; k < all.length; k++) { const x = all[((i + dir * k) % all.length + all.length) % all.length]; if (x.state !== "scheduled") return x.id; }
    return null;
  }
  function inGoNext(dir) { const id = inNextId(dir); if (id) openIncoming(id); else toast(t("inNextNone")); }
  function inScheduleAll() {                    // Batch schedule's Go step, each post at the time it came with
    const ok = inRows().filter(inUsable);
    if (!ok.length) return;
    toggleIn(false);
    B.items = ok.map((x) => ({ plan: x.id, name: x.line || x.id, caption: x.line || "", type: x.type, platforms: x.platforms, status: x.status,
      score: x.score, blocking: [], warnings: [], media: x.firstMedia ? [x.firstMedia] : [], sent: false }));
    const inTz = (iso) => {                       // the batch window works in the account's own clock ("YYYY-MM-DDTHH:MM")
      const f = new Intl.DateTimeFormat("en-CA", { timeZone: bTz(), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso));
      const g = (k) => (f.find((x) => x.type === k) || {}).value;
      return `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}`;
    };
    B.times = ok.map((x) => ({ at: inTz(x.at), basis: "kept" }));
    B.edited = {}; B.step = 3; bShow();
  }
  function inChip(x) {
    const fix = x.blocking && x.state !== "scheduled";
    return el("span", { class: "in-st st-" + (fix ? "fix" : x.state) },
      x.state === "scheduled" ? t("inSched") : fix ? t("inFix") : x.state === "open" ? t("inOpenNow") : x.state === "seen" ? t("inSeen") : t("inNew"));
  }
  async function inClear(id) { try { await post("/api/plan", { op: "incoming_clear", id }); lastSig = ""; load(false); } catch (e) { toast(e.message); } }
  function renderIn() {
    const b = $("#inBtn"); if (!b) return;
    const rows = inRows(), w = inWaiting();
    b.hidden = !rows.length;
    b.querySelector("span").textContent = "📥 " + (w.length ? w.length : "✓");
    b.classList.toggle("has", !!w.length);
    b.title = t("inTitle");
    inArrivals(rows);
    if (IN.open) drawIn();
  }
  function inArrivals(rows) {                   // a message when posts arrive, so a second one never hides the first
    let seen = null; try { seen = JSON.parse(localStorage.getItem("bps.inSeen") || "null"); } catch (e) {}
    const ids = rows.map((x) => x.id + ":" + x.arrived);
    const keep = () => { try { localStorage.setItem("bps.inSeen", JSON.stringify(ids.concat(seen || []).slice(0, 200))); } catch (e) {} };
    if (!Array.isArray(seen)) { seen = []; keep(); return; }
    const fresh = rows.filter((x) => !seen.includes(x.id + ":" + x.arrived));
    if (!fresh.length) return;
    keep();
    const last = fresh[fresh.length - 1], now = Date.now() / 1000;
    const n = rows.filter((x) => x.from === last.from && x.state !== "scheduled" && now - x.arrived < 600).length;
    toast(n > 1 ? fill("inArrived", { from: inFrom(last), n }) : fill("inArrived1", { from: inFrom(last) }));
    const b = $("#inBtn"); b.classList.remove("pulse"); void b.offsetWidth; b.classList.add("pulse");
  }
  function drawIn() {
    const rows = inRows();
    inPanel.innerHTML = "";
    inPanel.append(el("div", { class: "jobs-head" }, el("b", {}, t("inTitle") + " · " + rows.length), el("span", { class: "hint" }, t("inHint"))));
    if (!rows.length) { inPanel.append(el("p", { class: "hint" }, t("inEmpty"))); return; }
    const list = el("ol", { class: "in-list" });
    rows.forEach((x, i) => {
      const fm = x.firstMedia;
      const thumb = fm && fm.kind === "image" ? el("img", { src: "/media?f=" + encodeURIComponent(fm.file) + "&plan=" + encodeURIComponent(x.id), alt: "", loading: "lazy" })
        : el("span", { "aria-hidden": "true" }, x.type === "reel" ? "▶" : "▦");
      list.append(el("li", { class: "in-row st-" + x.state },
        el("span", { class: "in-n mono" }, String(i + 1)),
        el("button", { class: "in-thumb", type: "button", "aria-label": t("inOpen"), onclick: () => openIncoming(x.id) }, thumb),
        el("div", { class: "in-meta" },
          el("b", { style: "unicode-bidi:plaintext" }, x.line || x.id),
          el("small", {}, inChip(x), " ", x.at ? dt(x.at) : t("inNoTime"), " · ", inFrom(x), (x.platforms || []).length ? " · " + x.platforms.join(", ") : "")),
        el("span", { class: "in-acts" },
          x.state === "open" ? null : el("button", { class: "btn", type: "button", onclick: () => openIncoming(x.id) }, t("inOpen")),
          el("button", { class: "btn in-x", type: "button", "aria-label": t("inClear"), onclick: () => inClear(x.id) }, "✕"))));
    });
    inPanel.append(list);
    const usable = rows.filter(inUsable), skipped = inWaiting().length - usable.length;
    if (skipped > 0) inPanel.append(el("p", { class: "hint" }, fill("inSkipped", { n: skipped })));
    const done = rows.some((x) => x.state === "scheduled");
    inPanel.append(el("div", { class: "in-foot" },
      done ? el("button", { class: "btn", type: "button", onclick: () => inClear("done") }, t("inClearDone")) : null,
      el("button", { class: "btn", type: "button", disabled: !inNextId(1), onclick: () => inGoNext(1) }, t("inNext")),
      el("button", { class: "btn on in-all", type: "button", disabled: !usable.length, onclick: inScheduleAll }, fill("inAll", { n: usable.length }))));
  }
  function placeIn() {
    const b = $("#inBtn"), r = (b.hidden ? $("#bellBtn") : b).getBoundingClientRect(), w = Math.min(460, window.innerWidth - 24);
    inPanel.style.width = w + "px"; inPanel.style.top = (r.bottom + 8) + "px";
    inPanel.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r.right - w)) + "px";
  }
  function toggleIn(force) { IN.open = force ?? !IN.open; inPanel.hidden = !IN.open; if (IN.open) { placeIn(); drawIn(); } }
  $("#inBtn").addEventListener("click", (e) => { e.stopPropagation(); toggleIn(); });
  document.addEventListener("click", (e) => { if (IN.open && !inPanel.contains(e.target) && e.target.isConnected) toggleIn(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && IN.open) toggleIn(false); });
  window.addEventListener("resize", () => IN.open && placeIn());

  // keep a chat on its newest message while its content settles (avatars loading, the window opening);
  // stops as soon as the user scrolls up to read
  const nearBottom = (box) => box.scrollHeight - box.scrollTop - box.clientHeight < 48;
  function pinBottom(box) {
    const go = () => { if (!box.__pinOff) box.scrollTop = box.scrollHeight; };
    box.__pinOff = false;
    if (!box.__pinWatch) {                       // a scroll the user makes (wheel / touch / keys) releases the pin
      box.__pinWatch = true;
      const release = () => { box.__pinOff = !nearBottom(box); };
      ["wheel", "touchmove", "keydown"].forEach((ev) => box.addEventListener(ev, () => setTimeout(release, 0), { passive: true }));
    }
    go(); requestAnimationFrame(go);
    const ro = new ResizeObserver(go); ro.observe(box); [...box.children].forEach((c) => ro.observe(c));
    box.querySelectorAll("img").forEach((i) => { if (!i.complete) i.addEventListener("load", go, { once: true }); });
    clearTimeout(box.__pinT); box.__pinT = setTimeout(() => ro.disconnect(), 1800);
  }

  // "Note to PIX" is a chat: your notes and Claude's replies, newest at the bottom.
  function openChat() {
    const open = () => showModal("note", (body) => {
      const list = el("div", { class: "chat-list", role: "log", "aria-live": "polite" });
      let firstDraw = true;
      const draw = (force) => {
        const stick = firstDraw || force === true || nearBottom(list), keep = list.scrollTop;
        list.innerHTML = "";
        const rows = (state.data && state.data.thread) || [];
        if (!rows.length) list.append(el("p", { class: "empty" }, t("chatEmpty")));
        const mineIds = new Set(rows.filter((m) => m.from === "you").map((m) => m.id));
        const bubble = (m, reply) => {
          const mine = m.from === "you";
          const b_ = el("div", { class: "chat-msg " + (mine ? "me" : "claude") + (reply ? " reply" : "") },
            mine ? null : bips(reply ? "happy" : "focus", "chat-av"),
            el("div", { class: "chat-who" }, mine ? t("chatYou") : "PIX", el("span", {}, " · " + ago(m.ts))),
            el("div", { class: "chat-text", style: "unicode-bidi:plaintext" }, m.text));
          if (!mine && (m.options || []).length && !m.answered) b_.append(el("div", { class: "opts" }, ...m.options.map((o) =>
            el("button", { class: "btn opt", type: "button", onclick: () => send(o, m.id) }, o))));
          if (!mine && m.open) b_.append(openBtn(m, (fn) => closeModal(fn)));
          if (mine) b_.append(noteState(m));
          if (mine && !["done", "failed", "stopped", "handled"].includes(m.status || "") && !(m.read && !m.status))
            b_.append(el("button", { class: "btn sm chat-stop", type: "button", onclick: () => stopJob("n-" + m.id).then(draw) }, "■ " + t("chatStop")));
          return b_;
        };
        rows.forEach((m) => {
          if (m.from === "claude" && m.to && mineIds.has(m.to)) return;          // shown under its note
          list.append(bubble(m));
          if (m.from === "you") rows.filter((r) => r.from === "claude" && r.to === m.id).forEach((r) => list.append(bubble(r, true)));
        });
        if (stick) pinBottom(list); else list.scrollTop = keep;   // newest message in view; reading older ones isn't interrupted
        firstDraw = false;
        chatPixReact(rows);
        rows.filter((m) => m.from === "claude" && !m.seen).forEach((m) => { m.seen = true; post("/api/chat", { op: "seen", id: m.id }).catch(() => {}); });
        if (state.data) state.data.claudeMsg = null;
        renderHeader();
      };
      const ta = el("textarea", { rows: 3, placeholder: t("notePh2"), autofocus: "" });
      const err = el("div", { class: "err", role: "alert" });
      const cpix = pixHere("chat-pix", "listen", { zoom: 1.3 });
      state.chatPix = cpix;
      let typeT = 0;
      ta.addEventListener("input", () => {                       // PIX leans in and reads along while you type
        if (window.PIX3D) window.PIX3D.lookAtEl(ta, 1200);
        if (CHAT.waiting) return;
        const v = ta.value.toLowerCase();
        const m = /thank|شكر|مشكور|تسلم|love|حب/.test(v) ? "shy" : /\bpix|بيكس/.test(v) ? "hello" : /[?؟]\s*$/.test(v) ? "scratch"
          : /!\s*$/.test(v) ? "cheer" : /urgent|asap|بسرعة|ضروري/.test(v) ? "determined" : v.length > 80 ? "focus" : "curious";
        if (m !== CHAT.typeMood) { CHAT.typeMood = m; cpix.mood(m); }
        clearTimeout(typeT); typeT = setTimeout(() => { if (!CHAT.waiting) { CHAT.typeMood = ""; cpix.mood("listen"); } }, 2200);
      });
      cpix.addEventListener("click", () => cpix.pix && cpix.pix.react());
      list.addEventListener("pointerover", (e) => { const m = e.target.closest && e.target.closest(".chat-msg"); if (m && window.PIX3D) window.PIX3D.lookAtEl(m, 900); });
      const atts = el("div", { class: "chat-atts" });
      const drawAtts = () => { atts.innerHTML = ""; DOCK.att.forEach((a, k) => atts.append(el("span", { class: "chip att" }, "📎 " + a.name,
        el("button", { type: "button", class: "x", "aria-label": t("remove"), onclick: () => { DOCK.att.splice(k, 1); drawAtts(); } }, "×")))); };
      DOCK.drawAtts = drawAtts;
      const fileIn = el("input", { type: "file", multiple: true, hidden: true, accept: "image/*,video/*,application/pdf,.zip,.7z,.rar,.tar,.gz" });
      fileIn.addEventListener("change", () => addAttachments([...fileIn.files]));
      ta.addEventListener("paste", (e) => { const fs = [...((e.clipboardData || {}).files || [])]; if (fs.length) { e.preventDefault(); addAttachments(fs); } });
      ta.addEventListener("dragover", (e) => e.preventDefault());
      ta.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); e.stopPropagation(); addAttachments([...e.dataTransfer.files]); } });
      const send = async (text, to) => {
        err.textContent = "";
        if (DOCK.att.length) text = (text || "").trim() + "\n\n" + t("attWord") + ": " + DOCK.att.map((a) => a.path).join(", ");
        try {
          const lastClaude = [...((state.data && state.data.thread) || [])].reverse().find((m) => m.from === "claude" && m.expect && !m.answered);
          const target = to || (lastClaude && lastClaude.id);
          const r = target ? await post("/api/chat", { op: "reply", id: target, text }) : await post("/api/note", { text });
          if (r.thread) state.data.thread = r.thread;
          else state.data.thread = [...(state.data.thread || []), { id: r.note.id, ts: r.note.ts, from: "you", text: r.note.text, read: false }];
          const sentId = (r.note && r.note.id) || to;
          flyNote(ta, cpix, () => { cpix.play([["receive", 650], ["wait", 0]]); if (DOCK.p3) DOCK.p3.play([["receive", 650], ["wait", 2600]]); });
          CHAT.waiting = sentId; CHAT.seenReply = null;
          ta.value = ""; DOCK.att = []; drawAtts(); draw(true); toast(t("noteSent"));
        } catch (e) { err.textContent = e.message; }
      };
      enterSends(ta, () => send(ta.value));
      body.append(el("div", { class: "label kicker", style: "color:var(--bps-lime)" }, t("noteKicker")),
        el("div", { class: "chat-head" }, el("div", {}, el("h2", { id: "mTitle" }, t("chatTitle")), el("p", { class: "ctx" }, t("chatHint"))), cpix), list, atts, ta, fileIn, el("small", { class: "hint enter-hint" }, t("enterHint")), err,
        el("div", { class: "actions" },
          el("button", { class: "btn chat-attach", type: "button", title: t("attachHint"), onclick: () => fileIn.click() }, "📎 " + t("attach")),
          el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close")),
          el("button", { class: "btn on big", type: "button", onclick: () => send(ta.value) }, t("send"))));
      draw(); drawAtts();
      state.chatDraw = draw;
    });
    modal.open ? closeModal(open) : open();
  }
  $("#noteFab").addEventListener("click", openChat);
  // what PIX does in the chat while Claude handles your note
  const CHAT = { waiting: null, seenReply: null, lastSt: "" };
  function chatPixReact(rows) {
    const cp = state.chatPix; if (!cp || !CHAT.waiting) return;
    const n = rows.find((m) => m.id === CHAT.waiting && m.from === "you"), rep_ = rows.find((m) => m.from === "claude" && m.to === CHAT.waiting && m.text);
    const st_ = n ? (n.status || (n.read ? "received" : "")) : "";
    if (rep_ && CHAT.seenReply !== rep_.id) { CHAT.seenReply = rep_.id; cp.play([["reply", 2400], ["happy", 0]]); }
    if (st_ === CHAT.lastSt) return; CHAT.lastSt = st_;
    if (st_ === "working") cp.mood("work");
    else if (st_ === "done") { cp.play([["done", 1800], ["party", 1200], ["happy", 0]]); CHAT.waiting = null; }
    else if (st_ === "failed" || st_ === "stopped") { cp.play([["fail", 2200], ["listen", 0]]); CHAT.waiting = null; }
  }
  // the note flies from the text box into PIX
  function flyNote(from, to, done) {
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    if (reduced || !b.width) { done && done(); return; }
    const n = el("div", { class: "note-fly", "aria-hidden": "true" }, el("i"));
    document.body.append(n);
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height * .45;
    const mx = (x0 + x1) / 2 + (x1 > x0 ? -60 : 60), my = Math.min(y0, y1) - 120;
    const kf = []; for (let i = 0; i <= 12; i++) { const k = i / 12, u = 1 - k;
      const x = u * u * x0 + 2 * u * k * mx + k * k * x1, y = u * u * y0 + 2 * u * k * my + k * k * y1;
      kf.push({ transform: `translate(${x - 14}px, ${y - 10}px) rotate(${-20 + k * 40}deg) scale(${1 - k * .55})`, opacity: k > .92 ? 0 : 1 }); }
    n.animate(kf, { duration: 720, easing: "cubic-bezier(.4,0,.2,1)" }).onfinish = () => { n.remove(); done && done(); };
  }

  function renderCover() {
    const p = state.data && state.data.plan;
    const card = $("#coverCard");
    if (!p || p.type !== "reel") { card.hidden = true; return; }
    card.hidden = false;
    const img = $("#coverImg"), none = $("#noCover");
    if (p.cover) { const u = mediaUrl("cover"); if (img.dataset.src !== u) { img.src = u; img.dataset.src = u; } img.hidden = false; none.hidden = true; }
    else { img.hidden = true; none.hidden = false; }
    const box = $("#coverCands"); box.innerHTML = "";
    const cur = p.cover && p.cover.source;
    (p.coverCandidates || []).forEach((c) => {
      const key = `${c.kind}:${c.n}`;
      const b = el("button", { type: "button", class: cur === key ? "cur" : "", title: key },
        el("img", { src: mediaUrl(key), alt: key, loading: "lazy" }), el("span", {}, c.kind === "frame" ? "#" + c.n : "D" + c.n));
      b.addEventListener("click", async () => {
        const q = state.data.question;
        try {
          if (q && q.kind === "frames" && (q.options || []).includes(key)) await post("/api/answer", { id: q.id, answer: key, note: "" });
          else await post("/api/note", { text: `Use ${key} as the cover.` });
          toast(t("sent"));
        } catch (e) { toast(e.message); }
      });
      box.append(b);
    });
    if (!(p.coverCandidates || []).length) box.append(el("span", { class: "empty" }, t("noCands")));
  }
  $("#gridToggle").addEventListener("click", () => { const ph = $("#phone"); ph.classList.toggle("grid"); $("#gridToggle").classList.toggle("on", ph.classList.contains("grid")); });
  // the 3D cover follows the pointer a little and faces you while you look at it
  { const ph = $("#phone"), stage = ph.parentElement;
    if (!reduced && matchMedia("(pointer: fine)").matches) {
      stage.addEventListener("pointermove", (e) => { if (ph.classList.contains("grid")) return; const r = ph.getBoundingClientRect();
        ph.style.setProperty("--ry", (((e.clientX - r.left) / r.width - .5) * 14).toFixed(1) + "deg");
        ph.style.setProperty("--rx", (-((e.clientY - r.top) / r.height - .5) * 10).toFixed(1) + "deg"); });
      stage.addEventListener("pointerleave", () => { ph.style.removeProperty("--ry"); ph.style.removeProperty("--rx"); });
    } }

  /* ---------- 2.5D: tilt, parallax, count-up ---------- */
  // Gentle 2.5D tilt, only on small interactive tiles (steps, ideas, KPIs,
  // peak buttons). Eased with rAF so it never snaps; big content cards stay still.
  if (!reduced && matchMedia("(pointer: fine)").matches) {
    const SEL = ".step, .idea.click, .kpi, .pk, .aud-z";
    let cur = null, tx = 0, ty = 0, rx = 0, ry = 0, raf = 0;
    const tick = () => {
      rx += (tx - rx) * 0.18; ry += (ty - ry) * 0.18;
      if (cur) cur.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
      if (Math.abs(tx - rx) > 0.02 || Math.abs(ty - ry) > 0.02) raf = requestAnimationFrame(tick);
      else { raf = 0; if (cur && !tx && !ty) { cur.style.transform = ""; cur = null; } }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    document.addEventListener("pointermove", (e) => {
      const c = e.target.closest && e.target.closest(SEL);
      if (c !== cur) { if (cur) cur.style.transform = ""; cur = c; rx = ry = 0; }
      if (!c || c.closest(".modal")) { tx = ty = 0; return kick(); }
      const r = c.getBoundingClientRect();
      tx = -((e.clientY - r.top) / r.height - 0.5) * 6;       // max ~3deg each way
      ty = ((e.clientX - r.left) / r.width - 0.5) * 6;
      kick();
    }, { passive: true });
    document.addEventListener("pointerleave", () => { tx = ty = 0; kick(); });
  }
  function countUp(node, to) {
    if (reduced || to == null || !isFinite(to)) { node.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 900;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      node.textContent = fmt(Math.round(to * e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- peak evidence + audience clocks ---------- */
  const liftTxt = (l) => (l == null ? "" : (l >= 0 ? "+" : "") + l + "%");
  const confChip = (c) => el("span", { class: "conf " + (c || "low"), title: t("confHint") }, t("conf_" + (c || "low")));
  /* two sentences that say what the heatmap means, from the user's own posts only */
  function heatInsight(bt) {
    const box = el("div", { class: "heat-insight" });
    const best = (bt.slots || [])[0];
    if (best) box.append(el("p", {}, el("i", { class: "hi-dot", "aria-hidden": "true" }),
      t("hiBest").replace("{slot}", `${t("days")[best.day]} ${hourLabel(best.hour)}`).replace("{lift}", liftTxt(best.lift)).replace("{n}", best.posts).replace("{conf}", t("conf_" + best.confidence))));
    if (bt.grid && bt.counts) {
      let pick = null;
      for (let h = 0; h < 24; h++) {
        let sum = 0, n = 0;
        for (let d = 0; d < 7; d++) { const c = (bt.counts[d] && bt.counts[d][h]) || 0; sum += (bt.grid[d][h] || 0) * c; n += c; }
        if (n >= 5 && (!pick || sum / n > pick.v)) pick = { h, n, v: sum / n };
      }
      if (pick && bt.average) box.append(el("p", { class: "hint" }, t("hiHour").replace("{h}", hourLabel(pick.h)).replace("{n}", pick.n).replace("{lift}", liftTxt(Math.round((pick.v / bt.average - 1) * 100)))));
    }
    return box;
  }
  function peaksByDay(bt) {
    const wrap = el("div", { class: "pbd" }, el("h3", {}, t("peakByDay")), el("p", { class: "hint" }, t("peakHint")));
    if (!bt.byDay) return wrap;
    const tb = el("table", { class: "t pbd-t" }, el("thead", {}, el("tr", {},
      el("th", {}, t("day")), el("th", {}, t("peak1")), el("th", {}, t("peak2")), el("th", { style: "text-align:end" }, t("postsThatDay")))));
    const body = el("tbody");
    const cell = (x) => (x ? el("td", {}, el("button", { class: "pk", type: "button", onclick: () => openSlot(x.day, x.hour, x.avg, null, bt.slots && bt.slots[0] ? bt.slots[0].avg : x.avg, x.posts) },
      el("b", {}, hourLabel(x.hour)), el("span", { class: "lift " + (x.lift >= 0 ? "up" : "down") }, liftTxt(x.lift)), el("small", {}, "n=" + x.posts), confChip(x.confidence))) : el("td", { class: "empty" }, "–"));
    bt.byDay.forEach((d) => body.append(el("tr", {}, el("td", {}, el("b", {}, t("days")[d.day])), cell(d.peaks[0]), cell(d.peaks[1]), el("td", { class: "n" }, d.posts))));
    tb.append(body);
    wrap.append(el("div", { class: "hscroll" }, tb));
    return wrap;
  }
  function audienceStrip(a, bt) {
    const box = el("div", { class: "aud" }, el("h3", {}, t("audClocks")));
    if (!a || !a.zones || !a.zones.length) { box.append(el("p", { class: "empty" }, (a && a.note) || t("noData"))); return box; }
    const acc = a.account_offset;
    const row = el("div", { class: "aud-row" });
    a.zones.forEach((zn) => {
      const diff = zn.offset - acc;
      row.append(el("div", { class: "aud-z" + (diff === 0 ? " same" : "") },
        el("b", {}, Math.round(zn.share * 100) + "%"),
        el("span", {}, `UTC${zn.offset >= 0 ? "+" : ""}${zn.offset}` + (diff ? ` (${diff > 0 ? "+" : ""}${diff}h)` : "")),
        el("small", {}, zn.countries.map(countryName).join(" · ") + (zn.approx ? " ~" : ""))));
    });
    box.append(row);
    const best = bt && bt.slots && bt.slots[0];
    if (best && a.zones.length > 1) {
      const lines = a.zones.map((zn) => `${countryName(zn.countries[0])}: ${hourLabel((best.hour + (zn.offset - acc) + 24) % 24)}`);
      box.append(el("p", { class: "hint" }, t("bestLocal") + " " + lines.join(" · ")));
    }
    box.append(el("p", { class: "hint" + (a.mismatch ? " warn" : "") }, a.mismatch ? a.note : t("audOk").replace("{p}", Math.round((a.same_clock_share || 0) * 100))));
    return box;
  }
  function countryName(c) { try { return new Intl.DisplayNames([state.lang === "ar" ? "ar" : "en"], { type: "region" }).of(c) || c; } catch (e) { return c; } }

  /* "Send to PIX" with no folder: say what to type, and point to "Use this slot" when a post is open */
  function assignFolder(folder, err, act, p) {
    if (folder.value.trim()) return act({ action: "assign", folder: folder.value.trim() }, t("slotQueued"));
    const canPlan = p && !["published", "scheduled"].includes(p.status);
    err.textContent = t("slotNeedFolder") + (canPlan ? " " + t("slotUseHint").replace("{b}", t("slotPlanBtn")) : "");
    folder.focus();
  }

  /* ---------- heatmap slot panel ---------- */
  function openSlot(d, h, v, r, mx, n) {
    const z = state.z || {}, p = state.data && state.data.plan;
    const next = nextAt(d, h);
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const note = el("textarea", { rows: 2, placeholder: t("notePh") });
      const act = async (payload, okMsg) => {
        err.textContent = "";
        try { await post("/api/slot", { day: d, hour: h, note: note.value, ...payload }); closeModal(() => { toast(okMsg); load(false); }); }
        catch (e) { err.textContent = e.message; }
      };
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("slotKicker")),
        el("div", { class: "slot-head" },
          el("div", { class: "slot-badge" + (r ? " r" + r : "") }, r || "·"),
          el("div", { class: "slot-meta" }, el("b", { id: "mTitle" }, `${t("days")[d]} · ${hourLabel(h)}`),
            el("span", { class: "label" }, (r ? [t("best"), t("second"), t("third")][r - 1] + " · " : "") + (v ? Math.round((100 * v) / mx) + "% " + t("ofBest") : t("noHistory")) + (n ? ` · n=${n}` : "")),
            el("span", {}, t("nextOn") + " " + dt(next.toISOString())))));
      const btz = (state.z && state.z.besttime) || {};
      const dd = (btz.byDay || [])[d];
      const pk = dd && dd.peaks.find((x) => x.hour === h);
      if (n || pk) body.append(el("div", { class: "evidence" },
        el("span", {}, t("evPosts").replace("{n}", n)),
        pk && pk.lift != null ? el("span", { class: "lift " + (pk.lift >= 0 ? "up" : "down") }, liftTxt(pk.lift) + " " + t("vsAvg")) : null,
        confChip(pk ? pk.confidence : (n >= 5 ? "high" : n >= 3 ? "medium" : "low"))));
      const aud = state.z && state.z.audience;
      if (aud && aud.zones && aud.zones.length > 1) body.append(el("p", { class: "hint" },
        t("localFor") + " " + aud.zones.map((zn) => `${countryName(zn.countries[0])} ${hourLabel((h + (zn.offset - aud.account_offset) + 24) % 24)} (${Math.round(zn.share * 100)}%)`).join(" · ")));
      // 1. current post
      const s1 = el("div", { class: "slot-sec" }, el("h3", {}, t("slotPlan")));
      if (p && !["published", "scheduled"].includes(p.status)) {
        s1.append(el("p", { class: "ctx", style: "unicode-bidi:plaintext" }, (p.captions && Object.values(p.captions)[0] || "").split("\n")[0]),
          el("button", { class: "btn on", type: "button", onclick: () => act({ action: "plan" }, t("slotPlanned")) }, t("slotPlanBtn")));
      } else s1.append(el("p", { class: "empty" }, t("slotNoPlan")));
      // 2. move a scheduled post
      const s2 = el("div", { class: "slot-sec" }, el("h3", {}, t("slotMove")));
      const sched = z.scheduled || [];
      let pick = null;
      if (sched.length) {
        const list = el("div", { class: "radio-list" });
        sched.forEach((x) => {
          const rb = el("input", { type: "radio", name: "slotpost", value: x.id });
          rb.addEventListener("change", () => (pick = x.id));
          list.append(el("label", {}, rb, el("span", {}, `${dt(x.scheduledFor)} · ${(x.caption || "").split("\n")[0].slice(0, 60)}`)));
        });
        s2.append(list, el("button", { class: "btn", type: "button", onclick: () => (pick ? act({ action: "reschedule", postId: pick }, t("slotQueued")) : (err.textContent = t("pickOne"))) }, t("slotMoveBtn")));
      } else s2.append(el("p", { class: "empty" }, t("slotNoSched")));
      // 3. assign a folder
      const folder = el("input", { type: "text", placeholder: "posts/my-next-reel" });
      const s3 = el("div", { class: "slot-sec" }, el("h3", {}, t("slotAssign")), folder,
        el("div", { style: "margin-top:8px" }, el("button", { class: "btn slot-assign", type: "button", onclick: () => assignFolder(folder, err, act, p) }, t("slotAssignBtn"))));
      body.append(s1, s2, s3, el("div", { class: "field" }, el("label", { class: "label" }, t("anythingElse")), note), err,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel"))));
    };
    modal.open ? closeModal(() => showModal("slot", build)) : showModal("slot", build);
  }
  function nextAt(d, h) {
    const now = new Date();
    for (let i = 0; i < 8; i++) {
      const c = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, 0, 0);
      if (c.getDay() === d && c.getTime() > now.getTime() + 15 * 60000) return c;
    }
    return new Date(now.getTime() + 15 * 60000);
  }

  /* ---------- back navigation: tabs + pop-ups use browser history ---------- */
  state.navStack = [];
  function go(v) {
    if (v === state.view) return;
    state.navStack.push(state.view);
    try { history.pushState({ v }, ""); } catch (e) {}
    setView(v); updateBack();
  }
  function updateBack() {
    const b = $("#backBtn");
    if (b) b.hidden = !(state.navStack.length || modal.open || !$("#drawer").hidden || !$("#palette").hidden);
  }
  function goBack() {
    if (!$("#palette").hidden) { closePalette(); return updateBack(); }
    if (modal.open) { const k = modal.open; if (k.startsWith("q:")) laterQuestion(); else closeModal(renderQuestion); return; }
    if (!$("#drawer").hidden) { closeDrawer(); return; }
    if (state.navStack.length) { setView(state.navStack.pop()); updateBack(); }
  }
  addEventListener("popstate", () => goBack());
  $("#backBtn").addEventListener("click", () => { if (modal.open || !$("#drawer").hidden || !$("#palette").hidden) goBack(); else if (state.navStack.length) history.back(); });
  try { history.replaceState({ v: state.view }, ""); } catch (e) {}

  /* ---------- journey bar: one guided path ---------- */
  function journeySteps() {
    const p = state.data && state.data.plan;
    if (!p) return null;
    const checks = (p.checks || []).filter((c) => c.status === "fail" || c.status === "warn");
    const fails = checks.filter((c) => c.status === "fail").length;
    const live = ["published", "scheduled"].includes(p.status);
    const steps = [
      { id: "check", label: t("jCheck"), done: !checks.length, detail: checks.length ? `${checks.length} ${t("jToFix")}` : t("jAllGood"), blocking: fails > 0 },
    ];
    if (p.type === "reel") steps.push({ id: "cover", label: t("jCover"), done: !!p.cover, detail: p.cover ? t("jSet") : t("jNeeded") });
    steps.push(
      { id: "time", label: t("jTime"), done: !!(p.schedule && (p.schedule.at || p.schedule.mode === "now")), detail: p.schedule && p.schedule.at ? dt(p.schedule.at, { weekday: "short", day: undefined, month: undefined }) : p.schedule && p.schedule.mode === "now" ? t("now") : t("jPick") },
      { id: "gift", label: t("jGift"), optional: true, done: !!(p.dm && (p.dm.asked || p.dm.enabled)), detail: p.dm && p.dm.enabled ? `“${p.dm.keyword}”` : p.dm && p.dm.asked ? t("off") : t("jOptional") },
      { id: "go", label: t("jGo"), done: live, detail: live ? (p.status === "published" ? t("published") : t("jScheduled")) : p.status === "awaiting_approval" ? t("jTypeGo") : t("jLast") },
    );
    return steps;
  }
  function renderJourney() {
    const host = $("#journey");
    const steps = journeySteps();
    if (!steps) { host.hidden = true; return; }
    host.hidden = false;
    const next = steps.find((x) => !x.done);
    host.innerHTML = "";
    const track = el("ol", { class: "steps-track" });
    steps.forEach((st, i) => {
      const field = { check: "captions", cover: "cover", time: "schedule", gift: "dm" }[st.id];
      const canUndo = field && editableNow() && ((state.data.plan.history || []).some((h) => h.field === field));
      const undoBtn = canUndo ? el("button", { class: "undo", type: "button", title: t("undo") + " · " + st.label, "aria-label": t("undo") + " " + st.label }, "↺") : null;
      if (undoBtn) undoBtn.addEventListener("click", (e) => { e.stopPropagation(); planOp({ op: "undo", step: st.id }, t("undone") + " · " + st.label); });
      const li = el("li", { class: "step" + (st.done ? " done" : "") + (next && st.id === next.id ? " current" : "") + (st.blocking ? " blocking" : ""), role: "button", tabindex: "0", "data-step": st.id },
        el("span", { class: "dot" }, st.done ? "✓" : String(i + 1)),
        el("span", { class: "txt" }, el("b", {}, st.label), el("small", {}, st.detail)), undoBtn);
      li.addEventListener("click", () => runStep(st.id));
      li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); runStep(st.id); } });
      track.append(li);
    });
    const done = steps.filter((x) => x.done).length;
    const w = Math.round((100 * done) / steps.length);
    const fill = el("i", { style: `width:${state.jw ?? w}%` });
    const bar = el("div", { class: "progress" }, fill);
    if (state.jw !== w) requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = w + "%"; }));
    state.jw = w;
    const live = ["published", "scheduled"].includes((state.data.plan || {}).status);
    const cta = live
      ? el("button", { class: "btn big next", type: "button", onclick: () => { state.zfilter = "all"; go("posts"); } }, t("seeInPosts"))
      : next && next.id !== "go" && !next.optional
        ? el("button", { class: "btn on big next", type: "button", onclick: () => runStep(next.id) }, t("jNext") + ": " + next.label)
        : el("button", { class: "btn on big next publish-cta", type: "button", onclick: openPublish }, t("pubBtn"));
    const newBtn = el("button", { class: "btn newpost-btn", type: "button", title: t("newPostKeepShort"), onclick: confirmNewPost }, "+ " + t("newPost"));
    host.append(el("div", { class: "journey-head" }, el("div", {}, el("div", { class: "label" }, t("jTitle")), el("b", { class: "jcount" }, `${done}/${steps.length}`)),
      el("div", { class: "row2" }, newBtn, el("button", { class: "btn batch-btn post-batch", type: "button", onclick: () => openBatch() }, el("span", { "aria-hidden": "true" }, "▦ "), t("bBtn")), cta)), bar, track);
  }
  async function runStep(id) {
    const p = state.data && state.data.plan;
    if (!p) return;
    if (id === "check") {
      const c = (p.checks || []).filter((x) => x.platform === state.plat || !x.platform).find((x) => x.status === "fail") ||
                (p.checks || []).find((x) => x.status === "fail" || x.status === "warn");
      if (c) { state.plat = c.platform || state.plat; renderPost(); openFixRequest(c); } else toast(t("jAllGood"));
    } else if (id === "cover") {
      go("post"); $("#coverCard").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      if (!(p.coverCandidates || []).length) sendNote(t("jCoverNote"));
    } else if (id === "time") {
      go("plan"); window.scrollTo({ top: $("main").offsetTop - 60, behavior: reduced ? "auto" : "smooth" });
    } else if (id === "gift") {
      openGift();
    } else if (id === "go") {
      openPublish();
    }
  }
  async function sendNote(text) {
    try { await post("/api/note", { text }); toast(t("sent")); } catch (e) { toast(e.message); }
  }

  const editableNow = () => { const p = state.data && state.data.plan; return !!p && !["published", "scheduled"].includes(p.status); };
  async function planOp(body, msg) {
    try { await post("/api/plan", body); toast(msg || t("saved")); await load(false); }
    catch (e) { toast(e.message); }
  }

  /* ---------- changes timeline (revert any single choice) ---------- */
  // "updated 5 hours ago" by the follower count: Zernio refreshes it ~daily.
  function folFresh() {
    const z = state.z || {}, host = $("#folRange"); if (!host) return;
    const ig = (z.accounts || []).find((a) => a.platform === "instagram" && a.followersUpdated) || (z.accounts || []).find((a) => a.followersUpdated);
    const old = host.parentNode.querySelector(".fol-fresh"); if (old) old.remove();
    if (!ig) return;
    const ts = Date.parse(ig.followersUpdated) / 1000; if (!ts) return;
    host.after(el("span", { class: "label fol-fresh" + (Date.now() / 1000 - ts > 36 * 3600 ? " stale" : "") }, " · " + t("folFresh").replace("{t}", ago(ts))));
  }
  function ago(ts) {
    const s = Math.max(1, Math.round(Date.now() / 1000 - ts));
    const f = new Intl.RelativeTimeFormat(loc(), { numeric: "auto" });
    return s < 60 ? f.format(-s, "second") : s < 3600 ? f.format(-Math.round(s / 60), "minute") : s < 86400 ? f.format(-Math.round(s / 3600), "hour") : f.format(-Math.round(s / 86400), "day");
  }
  function renderChanges() {
    const box = $("#changes"), p = state.data && state.data.plan;
    const hist = (p && p.history) || [];
    if (!p || !hist.length) { box.hidden = true; return; }
    box.hidden = false;
    $("#changesCount").textContent = hist.length;
    const ol = $("#changesList"); ol.innerHTML = "";
    const fmtVal = (f, v) => (f === "schedule" && v && v.includes && v.includes("T") ? dt(v) : v);
    hist.slice().reverse().forEach((h) => {
      const rb = el("button", { class: "btn", type: "button", disabled: !editableNow() }, t("revert"));
      rb.addEventListener("click", () => planOp({ op: "revert", id: h.id }, t("reverted") + " · " + h.title));
      ol.append(el("li", {},
        el("span", { class: "ch-title" }, t("ch_" + h.field) || h.title),
        el("span", { class: "ch-diff", style: "unicode-bidi:plaintext" }, `${fmtVal(h.field, h.from)} → ${fmtVal(h.field, h.to)}`),
        el("span", { class: "label" }, `${ago(h.ts)} · ${h.via === "dashboard" ? t("viaYou") : h.via === "chat" ? t("viaChat") : "PIX"}`),
        rb));
    });
    if (!editableNow()) ol.append(el("li", { class: "empty" }, t("liveNoRevert")));
  }

  /* ---------- gift pop-up (local switch, saved instantly) ---------- */
  // one plain sentence for the whole gift: used in the window, the review step and the summary
  function giftSentence(dm) {
    if (!dm || !dm.enabled || !dm.keyword) return "";
    return t("gsSentence").replace("{k}", dm.keyword).replace("{l}", dm.link ? t("gsWithLink") : "").replace("{g}", dm.followGate ? t("gsGated") : "");
  }
  function openGift(after) {
    const p = state.data && state.data.plan;
    if (!p) return;
    const dm = p.dm || {};
    const acc = (state.data.config && state.data.config.accounts) || {};
    const me = "@" + ((acc.instagram && acc.instagram.username) || "you");
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      let on = !!dm.enabled;
      const onB = el("button", { class: "btn", type: "button", "aria-pressed": String(on) }, t("giftOn"));
      const offB = el("button", { class: "btn", type: "button", "aria-pressed": String(!on) }, t("giftOff"));
      const kw = el("input", { type: "text", value: dm.keyword || "", placeholder: "Agent", maxlength: "40" });
      const msg = el("textarea", { rows: 3, placeholder: t("giftMsgPh") }); msg.value = dm.message || "";
      const link = el("input", { type: "text", value: dm.link || "", placeholder: "https://…" });
      const btnT = el("input", { type: "text", value: dm.buttonTitle || "", placeholder: t("giftBtnPh"), maxlength: "20" });
      const gate = el("input", { type: "checkbox" }); gate.checked = dm.followGate !== false;
      const reply = el("input", { type: "text", value: dm.commentReply || "", placeholder: t("giftReplyPh") });
      const gMsg = el("textarea", { rows: 2, placeholder: t("gsDefGate") }); gMsg.value = dm.followGateMessage || "";
      const gBtn = el("input", { type: "text", value: dm.followGateButton || "", placeholder: t("gsDefBtn"), maxlength: "20" });
      const gNot = el("textarea", { rows: 2, placeholder: t("gsDefNot") }); gNot.value = dm.notFollowingMessage || "";
      const gateBox = el("details", { class: "gs-gate" }, el("summary", {}, t("gsEditGate")),
        el("div", { class: "field" }, el("label", { class: "label" }, t("gsGateMsg")), gMsg),
        el("div", { class: "field" }, el("label", { class: "label" }, t("gsGateBtn")), gBtn),
        el("div", { class: "field" }, el("label", { class: "label" }, t("gsNotMsg")), gNot));
      const fields = el("div", { class: "gift-fields" },
        el("div", { class: "field" }, el("label", { class: "label" }, "1 · " + t("gsStep1")), kw, el("small", { class: "hint" }, t("gsMatch"))),
        el("div", { class: "field" }, el("label", { class: "label" }, "2 · " + t("gsStep2")), msg),
        el("div", { class: "row2 field" }, el("div", { style: "flex:2 1 200px" }, el("label", { class: "label" }, t("giftLink")), link), el("div", { style: "flex:1 1 120px" }, el("label", { class: "label" }, t("giftBtn")), btnT)),
        el("div", { class: "label" }, "3 · " + t("gsStep3")),
        el("label", { class: "check-row" }, gate, el("span", {}, t("giftGate"))), gateBox,
        el("div", { class: "field" }, el("label", { class: "label" }, t("giftReply")), reply));
      // the story, redrawn as you type
      const sentence = el("p", { class: "gs-sentence", style: "unicode-bidi:plaintext" });
      const story = el("div", { class: "gs-story" });
      const bubble = (who, text, cls) => el("div", { class: "gs-b " + (cls || "") }, el("small", {}, who), el("div", { style: "unicode-bidi:plaintext" }, text));
      const scene = (title, where, ...kids) => el("div", { class: "gs-scene" }, el("div", { class: "gs-h" }, el("b", {}, title), el("span", { class: "label" }, where)), ...kids);
      const draw = () => {
        const k = kw.value.trim() || "Agent";
        const d = { enabled: on, keyword: k, link: link.value.trim(), followGate: gate.checked };
        sentence.textContent = on ? giftSentence(d) : t("gsOffHint");
        story.innerHTML = "";
        if (!on) return;
        story.append(scene(t("gs1"), t("gsOnPost"), bubble("@" + t("gsSomeone"), k + " 🙌")));
        if (reply.value.trim()) story.append(scene(t("gs2"), t("gsOnPost"), bubble(me, reply.value.trim(), "me")));
        if (gate.checked) story.append(scene(t("gs3"), t("gsInDm"),
          bubble(me, gMsg.value.trim() || t("gsDefGate"), "me"), el("div", { class: "gs-btn" }, gBtn.value.trim() || t("gsDefBtn")),
          el("small", { class: "hint" }, t("gs3Not") + " “" + (gNot.value.trim() || t("gsDefNot")) + "”")));
        story.append(scene(t("gs4"), t("gsInDm"), bubble(me, msg.value.trim() || t("giftMsgPh"), "me"),
          link.value.trim() ? el("div", { class: "gs-btn" }, (btnT.value.trim() || t("giftBtnPh")) + " ↗") : null));
      };
      [kw, msg, link, btnT, reply, gMsg, gBtn, gNot].forEach((n) => n.addEventListener("input", draw));
      gate.addEventListener("change", () => { gateBox.hidden = !gate.checked; draw(); });
      const sync = () => { onB.setAttribute("aria-pressed", String(on)); offB.setAttribute("aria-pressed", String(!on)); fields.classList.toggle("off", !on); fields.inert = !on; draw(); };
      onB.addEventListener("click", () => { on = true; sync(); setTimeout(() => kw.focus(), 50); });
      offB.addEventListener("click", () => { on = false; sync(); });
      gateBox.hidden = !gate.checked;
      const noIg = !(p.platforms || []).includes("instagram");
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("jGift")),
        el("h2", { id: "mTitle" }, t("giftTitle")), sentence,
        el("div", { class: "seg big-seg" }, onB, offB),
        el("div", { class: "gs-grid" }, fields,
          el("div", { class: "gs-side" }, el("div", { class: "label" }, t("gsHow")), story,
            el("div", { class: "gs-when" }, el("b", {}, t("gsWhen")), el("p", {}, t("gsWhenText")), noIg ? el("p", { class: "warn-msg" }, t("gsNoIg")) : null))),
        err,
        el("div", { class: "actions" },
          el("button", { class: "btn", type: "button", onclick: () => closeModal(after || renderQuestion) }, t("cancel")),
          el("button", { class: "btn on big", type: "button", onclick: async () => {
            err.textContent = "";
            try {
              await post("/api/plan", { op: "gift", dm: { enabled: on, keyword: kw.value, message: msg.value, link: link.value, buttonTitle: btnT.value, followGate: gate.checked, commentReply: reply.value,
                followGateMessage: gMsg.value, followGateButton: gBtn.value, notFollowingMessage: gNot.value } });
              closeModal(async () => { toast(on ? t("giftSavedOn") : t("giftSavedOff")); lastSig = ""; await load(false); if (after) after(); });
            } catch (e) { err.textContent = e.message; }
          } }, t("save"))));
      sync();
    };
    modal.open ? closeModal(() => showModal("gift", build)) : showModal("gift", build);
  }

  /* ---------- Publish from the dashboard: type go, upload to Zernio, verify ---------- */
  function openPublish() {
    const p = state.data && state.data.plan;
    if (!p) return;
    if (["published", "scheduled"].includes(p.status)) { state.zfilter = "all"; go("posts"); return; }
    const build = (body) => {
      const acc = (state.data.config && state.data.config.accounts) || {};
      const blocking = (p.checks || []).filter((c) => c.status === "fail");
      const sum = el("dl", { class: "sum" });
      const add = (k, v) => sum.append(el("dt", {}, t(k)), el("dd", {}, v));
      add("platforms", (p.platforms || []).map((pl) => pl + (acc[pl] && acc[pl].username ? " @" + acc[pl].username : "")).join(" · "));
      add("when", p.schedule && p.schedule.at ? dt(p.schedule.at) : t("pubNow"));
      add("score", Object.entries(p.score || {}).map(([k, v]) => `${k} ${v.value}`).join(" · "));
      if (p.type === "reel") add("cover", p.cover ? t("jSet") : t("off"));
      add("dmGift", p.dm && p.dm.enabled ? `“${p.dm.keyword}”` + (p.dm.followGate ? " · " + t("giftGate").toLowerCase() : "") : t("off"));
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("jGo")),
        el("h2", { id: "mTitle" }, t("pubTitle")), el("p", { class: "ctx" }, t("pubHint")), sum);
      if (blocking.length) {
        body.append(el("div", { class: "pub-block" }, el("b", {}, t("pubBlocked")),
          el("ul", {}, blocking.map((c) => el("li", {}, `${c.platform}: ${c.msg}`)))),
          el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")),
            el("button", { class: "btn on", type: "button", onclick: () => closeModal(() => runStep("check")) }, t("cFix"))));
        return;
      }
      const inp = el("input", { type: "text", class: "go-input", placeholder: "go", autocomplete: "off", spellcheck: "false", "aria-label": t("typeGo").replace("{w}", "go") });
      const btn = el("button", { class: "btn on big", type: "button", disabled: true }, t("pubBtn"));
      const err = el("div", { class: "err", role: "alert" });
      inp.addEventListener("input", () => { btn.disabled = inp.value.trim().toLowerCase() !== "go"; });
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !btn.disabled) btn.click(); });
      btn.addEventListener("click", () => doPublish(body, inp.value));
      body.append(el("div", { class: "field" }, el("label", { class: "label" }, t("typeGo").replace("{w}", "go")), inp), err,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")), btn));
    };
    modal.open ? closeModal(() => showModal("publish", build)) : showModal("publish", build);
  }
  async function doPublish(body, typed) {
    const steps = [t("pubS1"), t("pubS2"), t("pubS3"), t("pubS4")];
    body.innerHTML = "";
    const list = el("ol", { class: "pub-steps" }, steps.map((x) => el("li", {}, el("i"), el("span", {}, x))));
    body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("jGo")), el("h2", { id: "mTitle" }, t("pubWorking")), list,
      el("p", { class: "hint" }, t("pubDontClose")));
    let k = 0; const lis = list.querySelectorAll("li"); lis[0].classList.add("on");
    const timer = setInterval(() => { if (k < lis.length - 1) { lis[k].classList.add("done"); k++; lis[k].classList.add("on"); } }, 1400);
    try {
      const r = await post("/api/publish", { confirm: typed });
      clearInterval(timer); lis.forEach((li) => li.classList.add("done"));
      modal.sentMode = false;
      showPublished(body, r);
      lastSig = ""; lastZSig = ""; load(false); loadZernio();
    } catch (e) {
      clearInterval(timer);
      body.innerHTML = "";
      body.append(el("div", { class: "label kicker", style: "color:var(--bps-danger)" }, t("jGo")), el("h2", { id: "mTitle" }, t("pubFailed")),
        el("div", { class: "pub-block" }, e.message),
        el("p", { class: "hint" }, t("pubFailedHint")),
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close")),
          el("button", { class: "btn on", type: "button", onclick: () => closeModal(() => sendNote(`Publishing from the dashboard failed: ${e.message}. Please help me fix it.`)) }, t("zAskFix"))));
    }
  }
  function showPublished(body, r) {
    const v = r.verified || {};
    body.innerHTML = "";
    const ok = !v.error;
    body.append(el("div", { class: "pub-ok" }, el("span", { class: "tick" }, "✓"),
      el("div", {}, el("h2", { id: "mTitle" }, r.status === "scheduled" ? t("pubDoneSched") : t("pubDonePub")),
        el("p", { class: "ctx" }, ok ? t("pubVerified") : t("pubNotVerified")))));
    const sum = el("dl", { class: "sum" });
    const add = (k, val) => sum.append(el("dt", {}, t(k)), el("dd", {}, val));
    add("zPostId", el("span", { class: "mono" }, r.postId || "–"));
    add("zStatus", v.status ? badge(v.status) : (v.error || "–"));
    if (v.scheduledFor) add("when", dt(v.scheduledFor));
    body.append(sum);
    const plats = el("div", { class: "zplats" });
    (v.platforms || []).forEach((p) => plats.append(el("div", { class: "zplat" }, el("b", {}, p.platform), badge(p.status),
      p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener" }, t("openPost") + " ↗") : null, p.error ? el("div", { class: "zerr" }, p.error) : null)));
    body.append(plats);
    if (r.dm) body.append(el("p", { class: r.dm.ok ? "ok-msg" : "err" }, r.dm.ok ? t("pubGiftOn").replace("{k}", r.dm.keyword) : t("pubGiftFail") + " " + r.dm.error));
    body.append(el("div", { class: "actions" },
      el("a", { class: "btn", href: "https://zernio.com", target: "_blank", rel: "noopener" }, t("openZernio") + " ↗"),
      el("button", { class: "btn", type: "button", onclick: () => closeModal(() => { state.zfilter = "all"; go("posts"); }) }, t("seeInPosts")),
      el("button", { class: "btn on", type: "button", onclick: () => closeModal(confirmNewPost) }, "+ " + t("newPost"))));
  }

  /* ---------- New post: start fresh without deleting anything ---------- */
  function confirmNewPost() {
    const p = state.data && state.data.plan;
    if (!p) { renderNewPost(true); return; }
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("newPost")),
        el("h2", { id: "mTitle" }, t("newPostQ")),
        el("p", { class: "ctx" }, t("newPostKeep")),
        el("div", { class: "daypost" }, el("div", { style: "unicode-bidi:plaintext" }, (Object.values(p.captions || {})[0] || "").split("\n")[0] || p.id),
          el("div", { class: "label" }, (p.platforms || []).join(" · ") + " · " + t(p.status === "awaiting_approval" ? "stAwaiting" : (p.status === "published" ? "stPublished" : p.status === "scheduled" ? "stScheduled" : "stLocal")))),
        err,
        el("div", { class: "actions" },
          el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")),
          el("button", { class: "btn on big", type: "button", onclick: async () => {
            try { await post("/api/plan", { op: "clear" }); modal.sentMode = false; closeModal(async () => { lastSig = ""; await load(false); go("post"); window.scrollTo({ top: 0 }); toast(t("newPostDone")); }); }
            catch (e) { err.textContent = e.message; }
          } }, t("newPostGo"))));
    };
    modal.open ? closeModal(() => showModal("newpost", build)) : showModal("newpost", build);
  }
  function renderNewPost() {
    const card = $("#newPostCard"), p = state.data && state.data.plan;
    const keysOk = !((state.data && state.data.keys) || []).some((k) => k.required && !(k.set && k.valid));
    if (p || !keysOk) { card.hidden = true; card.innerHTML = ""; return; }
    if (!card.hidden && card.firstChild) return;           // keep it stable while typing
    card.hidden = false; card.innerHTML = "";
    const drafts = ((state.data && state.data.plans) || []).filter((x) => !x.postId);
    const folder = el("input", { type: "text", placeholder: "posts/my-next-post", spellcheck: "false" });
    const msg = el("div", { class: "err", role: "status" });
    const form = el("form", { class: "row2 keyform" }, folder, el("button", { class: "btn on", type: "submit" }, t("newPostSend")));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = folder.value.trim();
      if (!f) { msg.textContent = t("newPostNeedFolder"); return; }
      try { await post("/api/note", { text: `Start a new post from the folder '${f}': run /200bps-publish ${f}.` }); folder.value = ""; msg.className = "ok-msg"; msg.textContent = t("sent"); }
      catch (err) { msg.className = "err"; msg.textContent = err.message; }
    });
    card.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("newPost")),
      el("div", { class: "np-head" }, el("h2", {}, t("newPostTitle")), el("button", { class: "btn batch-btn post-batch", type: "button", onclick: () => openBatch() }, el("span", { "aria-hidden": "true" }, "▦ "), t("bBtn"))),
      el("div", { class: "np-ways" },
        el("button", { class: "np-way", type: "button", onclick: () => openNewPost() }, el("b", {}, "🖼  " + t("npFromPc")), el("span", { class: "hint" }, t("npFromPcHint"))),
        el("button", { class: "np-way", type: "button", onclick: () => openNewPost({ pick: "mine" }) }, el("b", {}, "✦  " + t("npFromMine")), el("span", { class: "hint" }, t("npFromMineHint"))),
        el("button", { class: "np-way", type: "button", onclick: () => { openNewPost(); setTimeout(npFolder, 400); } }, el("b", {}, "📁  " + t("npFromFolder")), el("span", { class: "hint" }, t("npFromFolderHint"))),
        el("button", { class: "np-way np-createimg", type: "button", onclick: () => { openNewPost(); IMG.edit = ""; IMG.last = []; setTimeout(() => openImage({ forNP: true }), 50); } }, el("b", {}, "✎  " + t("npCreateImg")), el("span", { class: "hint" }, t("npCreateImgHint")))),
      el("p", { class: "ctx" }, t("npOrType")),
      el("pre", { class: "code" }, "posts/my-next-post/\n  01.jpg   (or reel.mp4)\n  caption.txt"),
      form, msg,
      drafts.length ? el("p", { class: "hint" }, t("newPostDrafts").replace("{n}", drafts.length), " ",
        el("button", { class: "btn", type: "button", onclick: () => { state.zfilter = "local"; go("posts"); } }, t("zNotUploaded"))) : "");
  }

  /* ---------- API keys: entered here, saved to .env on this machine ---------- */
  // key calls stay on this computer, so no "→ PIX" flight; errors come back as text
  async function keyPost(body) {
    let r, j = {};
    try { r = await fetch("/api/keys", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error(t("keyNoServer")); }
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
    return j;
  }
  const KEY_PRESETS = [["OpenAI", "OPENAI_API_KEY"], ["Anthropic", "ANTHROPIC_API_KEY"]];
  const guessKeyName = (v) => /^sk-ant-/.test(v) ? "ANTHROPIC_API_KEY" : /^sk_[0-9a-fA-F]{64}$/.test(v) ? "ZERNIO_API_KEY" : /^sk-/.test(v) ? "OPENAI_API_KEY" : "";
  state.keyUI = state.keyUI || { open: {}, items: {}, busy: {}, filter: {}, kind: {} };

  function keyForm(opts) {
    // opts: {name, label, known, onDone}
    const wrap = el("form", { class: "keyform", autocomplete: "off" });
    const nameIn = opts.known ? null : el("input", { type: "text", placeholder: t("keyNamePh"), "aria-label": t("keyName"), spellcheck: "false" });
    const val = el("input", { type: "password", placeholder: opts.known ? t("keyValuePh") : t("keyValue"), "aria-label": opts.label || t("keyValue"),
      autocomplete: "new-password", spellcheck: "false" });
    const show = el("button", { class: "btn", type: "button", "aria-label": t("showKey") }, t("show"));
    show.addEventListener("click", () => { val.type = val.type === "password" ? "text" : "password"; show.textContent = val.type === "password" ? t("show") : t("hide"); });
    const msg = el("div", { class: "key-msg", role: "status", "aria-live": "polite" });
    const willBe = el("div", { class: "hint will-be" });
    const save = el("button", { class: "btn on", type: "submit" }, t("saveKey"));
    const presets = nameIn ? el("div", { class: "row2 presets" }, el("span", { class: "label" }, t("keyFor")),
      ...KEY_PRESETS.map(([lbl, nm]) => el("button", { class: "btn sm", type: "button", onclick: () => { nameIn.value = nm; upd(); val.focus(); } }, lbl)),
      el("button", { class: "btn sm", type: "button", onclick: () => { nameIn.value = ""; upd(); nameIn.focus(); } }, t("keyOther"))) : null;
    function upd() {
      if (!nameIn) return;
      const n = nameIn.value.trim(), g = guessKeyName(val.value.trim());
      willBe.textContent = n ? t("keyWillBe").replace("{n}", n.toUpperCase()) : g ? t("keyWillBe").replace("{n}", g) + " " + t("keyGuessed") : val.value ? t("keyNeedName") : "";
      wrap.querySelectorAll(".presets .btn").forEach((b) => b.classList.toggle("on", KEY_PRESETS.some(([l, nm]) => l === b.textContent && nm === n)));
    }
    if (nameIn) { nameIn.addEventListener("input", upd); val.addEventListener("input", upd); }
    wrap.append(...[presets, nameIn ? el("div", { class: "field keyname-field" }, el("label", { class: "label" }, t("keyName")), nameIn) : null,
      el("div", { class: "row2 field" }, val, show, save), willBe, msg].filter(Boolean));
    wrap.addEventListener("submit", async (e) => {
      e.preventDefault();
      msg.className = "key-msg busy"; msg.textContent = t("saving");
      save.disabled = true;
      try {
        const r = await keyPost({ op: "set", name: opts.known ? opts.name : (nameIn.value || ""), value: val.value });
        val.value = "";
        const nm = r.saved.name;
        if (r.test) { state.keyUI.items[nm] = r.test; if (r.test.ok && r.test.what === "models") state.keyUI.open[nm] = true; }
        if (r.test && r.test.ok === false) { msg.className = "key-msg bad"; msg.textContent = t("keySavedBad").replace("{n}", nm) + " " + r.test.error; }
        else {
          msg.className = "key-msg good";
          msg.textContent = t("keySavedAs").replace("{n}", nm) + (r.test && r.test.ok ? " · " + testLine(r.test) : "");
          toast(t("keySavedAs").replace("{n}", nm));
        }
        lastSig = ""; await load(false); renderKeys(true); opts.onDone && opts.onDone(r);
      } catch (err) { msg.className = "key-msg bad"; msg.textContent = "✗ " + err.message; }
      finally { save.disabled = false; }
    });
    return wrap;
  }

  function testLine(r) {
    if (!r) return "";
    if (r.ok === null) return r.error;
    if (!r.ok) return "✗ " + r.error;
    return "✓ " + t("keyConnected") + " · " + r.count + " " + t(r.what === "accounts" ? "accountsWord" : "modelsWord") + (r.ms != null ? " · " + r.ms + " ms" : "");
  }

  async function runKeyTest(name) {
    const ui = state.keyUI;
    ui.busy[name] = true; renderKeys(true);
    try {
      const r = await keyPost({ op: "test", name });
      ui.items[name] = r.test;
      if (r.test.ok && r.test.what) ui.open[name] = true;
      toast(r.test.provider ? r.test.provider + ": " + testLine(r.test) : r.test.error);
      lastSig = ""; await load(false);
    } catch (e) { ui.items[name] = { ok: false, error: e.message, ts: Date.now() / 1000 }; toast(e.message); }
    finally { ui.busy[name] = false; renderKeys(true); }
  }

  async function toggleModels(name) {
    const ui = state.keyUI;
    ui.open[name] = !ui.open[name];
    if (ui.open[name] && !(ui.items[name] && ui.items[name].items)) {
      try { const r = await fetch("/api/keytest?name=" + encodeURIComponent(name), { cache: "no-store" }).then((x) => x.json()); if (r.test) ui.items[name] = r.test; } catch (e) {}
    }
    renderKeys(true);
  }

  const KIND_ORDER = ["image", "text", "video", "audio", "embedding", "moderation", "account"];
  function modelPanel(name) {
    const ui = state.keyUI, r = ui.items[name];
    const box = el("div", { class: "models" });
    if (!r || !r.items) { box.append(el("p", { class: "hint" }, r && r.error ? "✗ " + r.error : t("modelsNone"))); return box; }
    const kinds = {};
    r.items.forEach((m) => { kinds[m.kind] = (kinds[m.kind] || 0) + 1; });
    const cur = ui.kind[name] || "all";
    const filt = el("input", { type: "search", class: "mfilter", placeholder: t("modelsFilter"), value: ui.filter[name] || "", spellcheck: "false", "aria-label": t("modelsFilter") });
    const list = el("ul", { class: "mlist" });
    const fill = () => {
      const q = (ui.filter[name] || "").toLowerCase(), k = ui.kind[name] || "all";
      list.innerHTML = "";
      const shown = r.items.filter((m) => (k === "all" || m.kind === k) && (!q || (m.id + " " + (m.name || "")).toLowerCase().includes(q)));
      shown.forEach((m) => list.append(el("li", { class: "m-" + m.kind },
        el("span", { class: "mono" }, m.id), m.name && m.name !== m.id ? el("span", { class: "hint" }, m.name) : null,
        r.what === "models" ? el("span", { class: "mkind" }, t("kind_" + m.kind)) : null)));
      if (!shown.length) list.append(el("li", { class: "hint" }, t("modelsNoMatch")));
    };
    filt.addEventListener("input", () => { ui.filter[name] = filt.value; fill(); });
    const chips = r.what === "models" ? el("div", { class: "row2 mkinds" },
      ...["all", ...KIND_ORDER.filter((k) => kinds[k]), ...Object.keys(kinds).filter((k) => !KIND_ORDER.includes(k))].map((k) =>
        el("button", { class: "btn sm" + (cur === k ? " on" : "") + (k === "image" ? " img" : ""), type: "button",
          onclick: () => { ui.kind[name] = k; renderKeys(true); } }, (k === "all" ? t("kind_all") : t("kind_" + k)) + " " + (k === "all" ? r.items.length : kinds[k])))) : null;
    box.append(...[el("div", { class: "mhead" }, el("b", {}, r.provider + " · " + r.count + " " + t(r.what === "accounts" ? "accountsWord" : "modelsWord")),
      r.ts ? el("span", { class: "label" }, t("tested") + " " + ago(r.ts)) : null),
      kinds.image ? el("p", { class: "hint ok-msg" }, "✓ " + t("modelsImageOk").replace("{n}", kinds.image)) :
        name === "OPENAI_API_KEY" ? el("p", { class: "hint warn-msg" }, t("modelsNoImage")) : null,
      chips, r.items.length > 8 ? filt : null, list].filter(Boolean));
    fill();
    return box;
  }

  function renderKeys(force) {
    const list = $("#keysList"), ks = (state.data && state.data.keys) || [];
    if (!force && list.contains(document.activeElement) && document.activeElement.matches("input")) return;   // don't wipe a key being typed
    if (!force && list.querySelector(".keyform")) return;                                                     // a form is open
    list.innerHTML = "";
    const ui = state.keyUI;
    ks.forEach((k) => {
      const lt = ui.items[k.name] || k.lastTest;
      const status = !k.set ? (k.required ? ["fail", t("missing")] : ["mute", t("notSet")])
        : lt && lt.ok === false ? ["fail", t("keyFailed")] : lt && lt.ok ? ["pass", t("connected")] : k.valid ? ["info", t("untested")] : ["warn", t("check")];
      const row = el("div", { class: "keyrow" + (k.set ? "" : " unset") },
        el("div", { class: "keyhead" }, el("b", {}, k.label), k.required ? el("span", { class: "conf medium" }, t("required")) : null,
          el("span", { class: "mono keyname" }, k.name), el("span", { class: "tag " + status[0] }, status[1])),
        k.use ? el("small", { class: "hint" }, k.use) : null,
        k.set ? el("div", { class: "mono masked" }, k.masked) : null,
        k.set && lt ? el("div", { class: "testline " + (lt.ok ? "good" : lt.ok === false ? "bad" : "") },
          testLine(lt), lt.ts ? el("span", { class: "label" }, " · " + t("tested") + " " + ago(lt.ts)) : null) : null);
      const acts = el("div", { class: "row2" });
      const replace = el("button", { class: "btn", type: "button" }, k.set ? t("replace") : t("addKey"));
      const holder = el("div");
      replace.addEventListener("click", () => { holder.innerHTML = ""; holder.append(keyForm({ name: k.name, label: k.label, known: true }));
        replace.hidden = true; holder.append(el("button", { class: "btn sm", type: "button", onclick: () => renderKeys(true) }, t("cancel"))); holder.querySelector("input[type=password]").focus(); });
      acts.append(replace);
      if (k.set) {
        const busy = ui.busy[k.name];
        acts.append(el("button", { class: "btn" + (busy ? " busy" : ""), type: "button", disabled: busy ? "" : null, onclick: () => runKeyTest(k.name) },
          busy ? t("testing") : t("test")));
        if (k.testable && lt && lt.ok) acts.append(el("button", { class: "btn" + (ui.open[k.name] ? " on" : ""), type: "button", "aria-expanded": String(!!ui.open[k.name]),
          onclick: () => toggleModels(k.name) }, (ui.open[k.name] ? "▾ " : "▸ ") + t(lt.what === "accounts" ? "showAccounts" : "showModels")));
      }
      if (k.set && !k.required) acts.append(el("button", { class: "btn", type: "button", onclick: async () => {
        if (!confirm(t("removeConfirm").replace("{k}", k.name))) return;
        try { await keyPost({ op: "remove", name: k.name }); delete ui.items[k.name]; ui.open[k.name] = false; lastSig = ""; await load(false); renderKeys(true); toast(t("removed")); } catch (e) { toast(e.message); } } }, t("remove")));
      if (k.help) row.append(el("small", { class: "hint" }, t("whereKey") + " ", el("a", { href: k.url, target: "_blank", rel: "noopener" }, k.help)));
      row.append(acts, holder);
      if (k.set && ui.open[k.name] && lt && lt.ok) row.append(modelPanel(k.name));
      if (k.name === "OPENAI_API_KEY" && k.set) row.append(imgModelRow());
      list.append(row);
    });
    const addHolder = el("div");
    const addBtn = el("button", { class: "btn", type: "button" }, "+ " + t("addOther"));
    addBtn.addEventListener("click", () => { addHolder.innerHTML = ""; addHolder.append(keyForm({ known: false }),
      el("button", { class: "btn sm", type: "button", onclick: () => renderKeys(true) }, t("cancel"))); addBtn.hidden = true; });
    list.append(el("div", { class: "keyrow" }, addBtn, addHolder), el("p", { class: "hint" }, t("keysSafe")));
  }
  function renderConnect() {
    const card = $("#connectCard"), ks = (state.data && state.data.keys) || [];
    const z = ks.find((k) => k.name === "ZERNIO_API_KEY");
    if (!z || (z.set && z.valid)) { card.hidden = true; card.innerHTML = ""; return; }
    if (!card.hidden && card.firstChild) return;         // keep the form stable while typing
    card.hidden = false; card.innerHTML = "";
    card.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("step1")),
      el("h2", {}, t("connectTitle")), el("p", { class: "ctx" }, t("connectHint")),
      el("ol", { class: "outline" }, el("li", {}, t("connect1"), " ", el("a", { href: "https://zernio.com", target: "_blank", rel: "noopener" }, "zernio.com")),
        el("li", {}, t("connect2")), el("li", {}, t("connect3"))),
      keyForm({ name: "ZERNIO_API_KEY", label: t("zernioKey"), known: true }),
      el("p", { class: "hint" }, t("keysSafe")));
  }

  /* ---------- Plan: week and day views with hours, drag to move, drag to plan ---------- */
  const HOUR_PX = 48, SNAP = 15;
  const snapMin = (m) => Math.max(0, Math.min(24 * 60 - SNAP, Math.round(m / SNAP) * SNAP));
  const atStr = (d) => d.toLocaleString(loc(), { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: state.h12 });
  // full day name + full date + time, e.g. "Thursday, November 19, 2026 · 9:35 PM"
  const fullStr = (d) => { try { d = new Date(d); return d.toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " · " +
    d.toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit", hour12: state.h12 }); } catch (e) { return String(d); } };
  function renderTimeGrid() {
    const day0 = new Date(state.calDay);
    if (state.calView === "week") day0.setDate(day0.getDate() - day0.getDay());
    const n = state.calView === "week" ? 7 : 1;
    const days = Array.from({ length: n }, (_, i) => { const d = new Date(day0); d.setDate(d.getDate() + i); return d; });
    const last = days[n - 1];
    $("#calTitle").textContent = n === 1 ? day0.toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })
      : day0.toLocaleDateString(loc(), { day: "numeric", month: "short" }) + " – " + last.toLocaleDateString(loc(), { day: "numeric", month: "short", year: "numeric" });
    const bt = (state.z && state.z.besttime) || {};
    const lvl = heatLevels(bt.grid);   // same 5 steps as the heatmap
    const evs = calShown();
    const wrap = el("div", { class: "tg" + (n === 1 ? " one" : "") });
    const head = el("div", { class: "tg-head" }, el("div", { class: "tg-gut" }));
    const today = localDay();
    days.forEach((d) => head.append(el("button", { class: "tg-dh" + (localDay(d) === today ? " today" : ""), type: "button",
      onclick: () => { state.calView = "day"; state.calDay = new Date(d); renderCalendar(); } },
      el("span", {}, d.toLocaleDateString(loc(), { weekday: "short" })), el("b", {}, d.getDate()))));
    const body = el("div", { class: "tg-body" });
    const gut = el("div", { class: "tg-gut" });
    for (let hr = 0; hr < 24; hr++) gut.append(el("div", { class: "tg-hl", style: `height:${HOUR_PX}px` }, hourLabel(hr, true)));
    body.append(gut);
    const cols = days.map((d) => {
      const key = localDay(d), row = (bt.grid || [])[d.getDay()] || [];
      const col = el("div", { class: "tg-col" + (key === today ? " today" : ""), "data-day": key });
      for (let hr = 0; hr < 24; hr++) col.append(el("div", { class: "tg-h" + (row[hr] ? " l" + lvl(row[hr]) : ""), style: `height:${HOUR_PX}px` }));
      const pastTo = key < today ? 24 * 60 : key === today ? new Date().getHours() * 60 + new Date().getMinutes() : 0;
      if (pastTo) col.append(el("div", { class: "tg-past", style: `height:${pastTo / 60 * HOUR_PX}px` }));
      if (key === today) col.append(el("div", { class: "tg-now", style: `top:${pastTo / 60 * HOUR_PX}px` }));
      evs.filter((e) => localDay(new Date(e.at)) === key).forEach((e) => col.append(tgEvent(e)));
      body.append(col);
      return col;
    });
    tgPointer(body, cols);
    wrap.append(head, body, el("p", { class: "hint tg-hint" }, t("tgDrag")));
    const key = el("div", { class: "cal-key" });
    [["ev-pub", "stPublished"], ["ev-sched", "stScheduled"], ["ev-fail", "zAttention"], ["ev-local", "stLocal"]].forEach(([c, k]) =>
      key.append(el("span", { class: c }, el("i", { class: "evdot", "aria-hidden": "true" }), t(k))));
    key.append(el("span", { class: "key-trial" }, "🧪 " + t("kind_trial")));
    const host = $("#cal"); host.innerHTML = ""; host.append(wrap, key);
    if (!state.tgScrolled) { state.tgScrolled = true; body.scrollTop = 8 * HOUR_PX; } else body.scrollTop = state.tgScroll || 8 * HOUR_PX;
    body.addEventListener("scroll", () => { state.tgScroll = body.scrollTop; }, { passive: true });
  }
  function tgEvent(e) {
    const d = new Date(e.at), min = d.getHours() * 60 + d.getMinutes();
    const st = ZST[e.status] || ZST.draft, net = (e.platforms || [])[0];
    const b = el("div", { class: "tg-ev ev " + st.cls.replace("st-", "ev-") + (e.movable ? " movable" : "") + (isTrial(e.row || e) ? " is-trial" : ""), style: `top:${min / 60 * HOUR_PX}px`,
      title: t(st.key) + " · " + (e.caption || "").split("\n")[0] + (e.movable ? "" : " · " + t("tgNoChange")), tabindex: "0", role: "button" },
      el("i", { class: "evdot", "aria-hidden": "true" }),
      el("b", {}, d.toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit", hour12: state.h12 })),
      evKind(e), isTrial(e.row || e) ? trialMark() : null, netStack(e.row || e, { full: state.calView === "day" }),
      el("span", { class: "evcap" }, (e.caption || "").split("\n")[0] || "—"), evCopyBtn(e));
    b._ev = e;
    b.addEventListener("keydown", (x) => { if (x.key === "Enter") openPostDetail(e.row); });
    return b;
  }
  // one pointer handler for the grid: drag a post to move it; click / drag on empty time to plan
  function tgPointer(body, cols) {
    let drag = null;
    const colAt = (x, y) => { const n = document.elementFromPoint(x, y); return n && n.closest && n.closest(".tg-col"); };
    const minAt = (col, y) => snapMin((y - col.getBoundingClientRect().top) / HOUR_PX * 60);
    body.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      const evEl = e.target.closest(".tg-ev"), col = e.target.closest(".tg-col");
      if (!col) return;
      drag = { x0: e.clientX, y0: e.clientY, evEl, col, start: minAt(col, e.clientY), moved: false };
      if (evEl) { const r = evEl.getBoundingClientRect(); drag.grab = e.clientY - r.top; }
      body.setPointerCapture(e.pointerId);
    });
    body.addEventListener("pointermove", (e) => {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
      drag.moved = true;
      const col = colAt(e.clientX, e.clientY) || drag.col;
      if (drag.evEl) {
        if (!drag.evEl._ev.movable) return;
        if (!drag.ghost) { drag.ghost = drag.evEl.cloneNode(true); drag.ghost.classList.add("ghost"); drag.evEl.classList.add("dragging"); }
        const m = snapMin((e.clientY - drag.grab - col.getBoundingClientRect().top) / HOUR_PX * 60);
        drag.ghost.style.top = m / 60 * HOUR_PX + "px";
        drag.ghost.querySelector("b").textContent = hourMin(m);
        if (drag.ghost.parentNode !== col) col.append(drag.ghost);
        drag.to = { col, m };
      } else {
        if (col !== drag.col) return;
        const a = Math.min(drag.start, minAt(col, e.clientY)), b = Math.max(drag.start, minAt(col, e.clientY)) + SNAP;
        if (!drag.sel) { drag.sel = el("div", { class: "tg-sel" }); col.append(drag.sel); }
        drag.sel.style.top = a / 60 * HOUR_PX + "px"; drag.sel.style.height = (b - a) / 60 * HOUR_PX + "px";
        drag.sel.textContent = hourMin(a) + " – " + hourMin(b);
        drag.range = [a, b];
      }
    });
    const end = () => {
      const d = drag; drag = null; if (!d) return;
      if (d.ghost) d.ghost.remove(); if (d.evEl) d.evEl.classList.remove("dragging");
      if (d.evEl && !d.moved) return openPostDetail(d.evEl._ev.row);
      if (d.evEl && d.to) {
        const when = new Date(d.to.col.dataset.day + "T00:00:00"); when.setMinutes(d.to.m);
        if (when.getTime() !== new Date(d.evEl._ev.at).getTime()) confirmMove(d.evEl._ev, when);
        return;
      }
      if (d.evEl) return;
      const startM = d.range ? d.range[0] : d.start;
      if (d.sel) setTimeout(() => d.sel.remove(), 400);
      const when = new Date(d.col.dataset.day + "T00:00:00"); when.setMinutes(startM);
      openSlotMenu(when);
    };
    body.addEventListener("pointerup", end);
    body.addEventListener("pointercancel", () => { if (drag) { if (drag.ghost) drag.ghost.remove(); if (drag.sel) drag.sel.remove(); } drag = null; });
  }
  const hourMin = (m) => { const d = new Date(2000, 0, 1, Math.floor(m / 60), m % 60); return d.toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit", hour12: state.h12 }); };

  // move: local drafts at once; posts in Zernio after a typed "move"
  async function confirmMove(ev, when) {
    if (when.getTime() < Date.now() + 15 * 60000) { toast(t("mvPast")); return; }
    const at = localIso(when);
    if (ev.local) {
      try { await post("/api/plan", { op: "time", at, planId: ev.planId }); toast(t("mvLocal").replace("{t}", atStr(when))); lastSig = ""; await load(false); renderCalendar(); }
      catch (e) { toast(e.message); }
      return;
    }
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const pick = el("input", { type: "datetime-local", value: at, min: localIso(new Date(Date.now() + 16 * 60000)) });
      const inp = el("input", { type: "text", class: "go-input", placeholder: "move", autocomplete: "off", spellcheck: "false", "aria-label": t("mvType") });
      const btn = el("button", { class: "btn on big", type: "button", disabled: true }, t("mvBtn"));
      inp.addEventListener("input", () => { btn.disabled = inp.value.trim().toLowerCase() !== "move"; });
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !btn.disabled) btn.click(); });
      btn.addEventListener("click", async () => {
        err.textContent = ""; btn.disabled = true;
        try {
          const r = await post("/api/zpost", { op: "move", postId: ev.id, at: pick.value, confirm: inp.value });
          closeModal(() => {
            toast(t("mvDone").replace("{t}", atStr(new Date(r.at))));
            if ((r.notMoved || []).length) toast(t("mvNotAll").replace("{p}", r.notMoved.join(", ")));
            lastSig = ""; lastZSig = ""; load(false); loadZernio();
          });
        } catch (e) { err.textContent = e.message; btn.disabled = false; }
      });
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("tabPlan")), el("h2", { id: "mTitle" }, t("mvTitle")),
        el("div", { class: "daypost", style: "unicode-bidi:plaintext" }, (ev.caption || "").split("\n")[0] || "—"),
        el("dl", { class: "sum" }, el("dt", {}, t("mvFrom")), el("dd", {}, fullStr(ev.at)), el("dt", {}, t("mvTo")), el("dd", {}, el("b", {}, fullStr(when)))),
        el("div", { class: "field" }, el("label", { class: "label" }, t("mvPick")), pick),
        el("div", { class: "field" }, el("label", { class: "label" }, t("mvType")), inp), err,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(() => renderCalendar()) }, t("cancel")), btn));
    };
    modal.open ? closeModal(() => showModal("move", build)) : showModal("move", build);
  }
  // Reschedule one post by hand: any day and minute, quick picks, live From → To.
  // In Zernio: typed "move" (read back). A local draft: just its time.
  function openReschedule(e) {
    const r = e.row || e, from = new Date(e.at || r.scheduledFor || Date.now());
    const soon = () => { const d = new Date(Date.now() + 60 * 60000); d.setMinutes(0, 0, 0); return d; };
    let when = from.getTime() > Date.now() + 16 * 60000 ? new Date(from) : soon();
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const day = el("input", { type: "date", min: localIso(new Date()).slice(0, 10) });
      const time = el("input", { type: "time", step: 300 });
      const to = el("b", {});
      const quick = el("div", { class: "opts rs-quick" });
      const inp = r.local ? null : el("input", { type: "text", class: "go-input", placeholder: "move", autocomplete: "off", spellcheck: "false", "aria-label": t("mvType") });
      const btn = el("button", { class: "btn on big", type: "button" }, t("rsBtn"));
      const ok = () => when.getTime() >= Date.now() + 15 * 60000 && Math.abs(when - from) >= 60000;
      const sync = () => {
        day.value = localIso(when).slice(0, 10); time.value = localIso(when).slice(11, 16);
        to.textContent = fullStr(when);
        btn.disabled = !ok() || (inp && inp.value.trim().toLowerCase() !== "move");
        err.textContent = when.getTime() < Date.now() + 15 * 60000 ? t("mvPast") : "";
        quick.innerHTML = "";
        const set = (d) => { when = d; sync(); };
        const plus = (days) => { const d = new Date(from.getTime() > Date.now() ? from : when); d.setDate(d.getDate() + days); return d; };
        quick.append(el("button", { class: "btn sm", type: "button", onclick: () => set(plus(1)) }, t("rsDay")),
          el("button", { class: "btn sm", type: "button", onclick: () => set(plus(7)) }, t("rsWeek")));
        weekdayBest(when.getDay()).forEach((x, i) => {
          const d = new Date(when); d.setHours(x.h, 0, 0, 0);
          quick.append(el("button", { class: "btn sm" + (when.getHours() === x.h && when.getMinutes() === 0 ? " on" : ""), type: "button", title: t("rsBestTip"), onclick: () => set(d) },
            el("b", { class: "rkn" }, i + 1), " " + hourLabel(x.h)));
        });
      };
      const read = () => { if (!day.value || !time.value) return; const d = new Date(day.value + "T" + time.value); if (!isNaN(d)) { when = d; sync(); } };
      day.addEventListener("change", read); time.addEventListener("change", read);
      if (inp) { inp.addEventListener("input", sync); inp.addEventListener("keydown", (x) => { if (x.key === "Enter" && !btn.disabled) btn.click(); }); }
      btn.addEventListener("click", async () => {
        err.textContent = ""; btn.disabled = true;
        try {
          if (r.local) {
            await post("/api/plan", { op: "time", at: localIso(when), planId: r.planId });
            closeModal(() => { toast(t("mvLocal").replace("{t}", atStr(when))); lastSig = ""; load(false); });
          } else {
            const res = await post("/api/zpost", { op: "move", postId: r.id, at: localIso(when).slice(0, 16), confirm: inp.value });
            closeModal(() => {
              toast(t("mvDone").replace("{t}", fullStr(res.at)));
              if ((res.notMoved || []).length) toast(t("mvNotAll").replace("{p}", res.notMoved.join(", ")));
              lastSig = ""; lastZSig = ""; load(false); loadZernio();
            });
          }
        } catch (x) { err.textContent = x.message; btn.disabled = false; }
      });
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("tabPlan")), el("h2", { id: "mTitle" }, "⇄ " + t("rsTitle")),
        el("div", { class: "rs-post" }, thumbEl(r), el("div", {}, el("div", { class: "daycard-top" }, fmtChips(r), netStack(r)),
          el("div", { dir: "auto" }, (r.caption || "").split("\n")[0] || "—"))),
        el("dl", { class: "sum" }, el("dt", {}, t("mvFrom")), el("dd", {}, e.at ? fullStr(from) : t("nsNoTime")), el("dt", {}, t("mvTo")), el("dd", {}, to)),
        el("div", { class: "rs-pick" }, el("div", { class: "field" }, el("label", { class: "label" }, t("rsDate")), day),
          el("div", { class: "field" }, el("label", { class: "label" }, t("rsTime")), time)),
        el("label", { class: "label" }, t("rsQuick")), quick,
        inp ? el("div", { class: "field" }, el("label", { class: "label" }, t("mvType")), inp) : el("p", { class: "hint" }, t("rsLocal")), err,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")), btn));
      sync();
    };
    modal.open ? closeModal(() => showModal("move", build)) : showModal("move", build);
  }
  /* ---------- small PIX chat, right where the post is (no big window) ---------- */
  state.miniIds = {};          // post -> ids of the notes sent from its small chat (this page session)
  state.mini = null;
  function closeMini() { if (state.mini) { state.mini.box.remove(); document.removeEventListener("pointerdown", state.mini.out, true); state.mini = null; } }
  function miniChat(anchor, r, at) {
    closeMini();
    const key = r.local ? "local:" + r.planId : r.id;
    const ids = (state.miniIds[key] ||= []);
    const first = ((r.caption || "").split("\n")[0] || "—").slice(0, 70);
    const when = at || r.scheduledFor || ((r.platforms || []).map((x) => x.publishedAt).filter(Boolean)[0]);
    const nets = (r.platforms || []).map((x) => (NET_NAME[x.platform] || x.platform) + (x.fmt ? " " + t("kind_" + x.fmt) : "") + (x.account ? " @" + x.account : "")).join(", ");
    const ctx = `[About ${r.local ? "local draft " + r.planId : "Zernio post " + r.id} · "${first}" · ${when ? fullStr(when) : "no time"} · ${t((ZST[r.status] || ZST.draft).key)} · ${nets}]`;
    const log = el("div", { class: "mc-log", role: "log", "aria-live": "polite" });
    const inp = el("textarea", { class: "mc-in", rows: 1, placeholder: t("mcPh"), autocomplete: "off", dir: "auto" });
    const grow = () => { inp.style.height = "auto"; inp.style.height = Math.min(inp.scrollHeight, 120) + "px"; };   // grows up to ~5 lines
    inp.addEventListener("input", grow);
    const sendB = el("button", { class: "btn on sm", type: "button", "aria-label": t("mcSend") }, "↑");
    const box = el("div", { class: "mini-chat", role: "dialog", "aria-label": t("mcTitle") },
      el("div", { class: "mc-head", title: t("mcDrag") }, el("b", {}, "PIX"), el("span", { class: "mc-sub", dir: "auto", title: r.caption || "" }, first),
        el("button", { class: "mc-x", type: "button", "aria-label": t("close"), onclick: closeMini }, "×")),
      log, el("div", { class: "mc-row" }, inp, sendB));
    let firstDraw = true;
    const draw = (force) => {
      const thr = (state.data && state.data.thread) || [];
      const stick = firstDraw || force === true || nearBottom(log), keep = log.scrollTop;
      log.innerHTML = "";
      const mine = thr.filter((m) => m.from === "you" && ids.includes(m.id));
      if (!mine.length) log.append(el("p", { class: "mc-hint" }, t("mcHint")));
      mine.forEach((m) => {
        log.append(el("div", { class: "mc-msg you", dir: "auto" }, String(m.text || "").replace(/^\[About [^\]]*\]\s*/, "")));
        const replies = thr.filter((x) => x.from === "claude" && x.to === m.id);
        replies.forEach((x) => log.append(el("div", { class: "mc-msg pix", dir: "auto" }, x.text)));
        if (m.result && !replies.some((x) => x.text === m.result)) log.append(el("div", { class: "mc-msg pix", dir: "auto" }, m.result));
        else if (!replies.length && !m.result) log.append(el("div", { class: "mc-msg pix wait" }, m.step || (m.status === "received" ? t("mcGot") : "…")));
      });
      if (stick) pinBottom(log); else log.scrollTop = keep;
      firstDraw = false;
      fit();
    };
    const send = async () => {
      const q = inp.value.trim(); if (!q) return;
      inp.value = ""; grow(); sendB.disabled = true;
      try { const j = await post("/api/note", { text: ctx + " " + q }); if (j.note && j.note.id) ids.push(j.note.id); lastSig = ""; await load(false); draw(true); }
      catch (e) { toast(e.message); } finally { sendB.disabled = false; inp.focus(); }
    };
    sendB.addEventListener("click", send);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } if (e.key === "Escape") closeMini(); });
    document.body.append(box);
    // keep the whole box on screen as it grows (new messages, resize by its corner)
    let moved = false;
    function fit() {
      const r = box.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
      if (r.bottom > vh - 12) box.style.top = Math.max(12, vh - 12 - r.height) + "px";
      if (r.right > vw - 12) box.style.left = Math.max(12, vw - 12 - r.width) + "px";
    }
    // drag it by its title bar
    const head = box.querySelector(".mc-head");
    head.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      const r = box.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      head.setPointerCapture(e.pointerId); box.classList.add("dragging"); moved = true;
      const mv = (ev) => { box.style.left = Math.max(4, Math.min(window.innerWidth - 60, ev.clientX - dx)) + "px"; box.style.top = Math.max(4, Math.min(window.innerHeight - 40, ev.clientY - dy)) + "px"; };
      const up = () => { head.removeEventListener("pointermove", mv); box.classList.remove("dragging"); fit(); };
      head.addEventListener("pointermove", mv); head.addEventListener("pointerup", up, { once: true }); head.addEventListener("pointercancel", up, { once: true });
    });
    new ResizeObserver(() => { if (!box.classList.contains("dragging")) fit(); }).observe(box);
    // place it next to what was clicked, inside the screen
    const W = Math.min(380, window.innerWidth - 24), H = Math.min(box.offsetHeight || 300, window.innerHeight - 24);
    let x = 12, y = 12;
    if (anchor && anchor.getBoundingClientRect) { const b = anchor.getBoundingClientRect(); x = b.left; y = b.bottom + 6; if (y + H > window.innerHeight - 12) y = Math.max(12, b.top - H - 6); }
    else if (anchor && anchor.x != null) { x = anchor.x; y = anchor.y; }
    x = Math.max(12, Math.min(x, window.innerWidth - W - 12)); y = Math.max(12, Math.min(y, window.innerHeight - H - 12));
    Object.assign(box.style, { left: x + "px", top: y + "px", width: W + "px" });
    const out = (e) => { if (!box.contains(e.target) && !(anchor && anchor.contains && anchor.contains(e.target))) closeMini(); };
    setTimeout(() => document.addEventListener("pointerdown", out, true), 0);
    state.mini = { box, draw, out };
    draw(); inp.focus();
  }
  const miniBtn = (r, at) => el("button", { class: "btn sm mc-open", type: "button", onclick: (e) => { e.stopPropagation(); miniChat(e.currentTarget, r, at); } }, "💬 " + t("mcAsk"));
  // the same actions everywhere a post shows up (right-click in Plan or Posts)
  function postMenu(r, at, x, y) {
    const future = at && Date.parse(at) > Date.now();
    const movable = future && (r.local ? !!r.planId : ZEDIT.includes(r.status) && !r.outside);
    return [
      ["▶ " + t("vView"), () => openPostDetail(r)],
      ["💬 " + t("mcAsk"), () => miniChat({ x, y }, r, at)],
      !r.outside ? ["⇆ " + t("nwBtn"), () => openNetEdit(r)] : null,
      movable ? ["⇄ " + t("pdMove"), () => openReschedule({ ...r, at, row: r })] : null,
      movable && !r.local ? ["✎ " + t("pdEdit"), () => openEditCaption(r)] : null,
      trialAble(r) ? ["🧪 " + t("trBtnOne"), () => openTrials(r.local ? r.planId : r.id)] : null,
      storyAble(r) ? ["⭕ " + t("stBtn"), () => openStory(r)] : null,
      ["⧉ " + t("cpCopy"), () => copyPost(r)],
      (r.local || future || ["failed", "partial"].includes(r.status)) ? [r.local ? t("cDelDraft") : t("cCancelBtn") + "…", () => openCancel(r), "danger"] : null];
  }
  document.addEventListener("contextmenu", (e) => {
    const view = $("#view-posts"); if (!view || !view.contains(e.target)) return;
    const card = e.target.closest("[data-rid]"); if (!card) return;
    const r = postRows().find((x) => String(x.id) === card.dataset.rid); if (!r) return;
    e.preventDefault();
    const at = r.scheduledFor || ((r.platforms || []).map((x) => x.publishedAt).filter(Boolean)[0]);
    ctxMenu(e.clientX, e.clientY, postMenu(r, at, e.clientX, e.clientY));
  });
  function openEditCaption(r) {
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const ta = el("textarea", { rows: 9, style: "unicode-bidi:plaintext" }); ta.value = r.caption || "";
      const inp = el("input", { type: "text", class: "go-input", placeholder: "edit", autocomplete: "off", spellcheck: "false", "aria-label": t("edType") });
      const btn = el("button", { class: "btn on big", type: "button", disabled: true }, t("edBtn"));
      inp.addEventListener("input", () => { btn.disabled = inp.value.trim().toLowerCase() !== "edit"; });
      btn.addEventListener("click", async () => {
        err.textContent = ""; btn.disabled = true;
        try { await post("/api/zpost", { op: "edit", postId: r.id, text: ta.value, confirm: inp.value }); closeModal(() => { toast(t("edDone")); lastSig = ""; lastZSig = ""; load(false); loadZernio(); }); }
        catch (e) { err.textContent = e.message; btn.disabled = false; }
      });
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("tabPlan")), el("h2", { id: "mTitle" }, t("edTitle")), ta,
        el("div", { class: "field" }, el("label", { class: "label" }, t("edType")), inp), err,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")), btn));
    };
    modal.open ? closeModal(() => showModal("editcap", build)) : showModal("editcap", build);
  }
  // click or drag on an empty time: what goes there?
  // ---- Copy a post, paste it on another day ----
  state.clip = null;
  // a small ⧉ on each calendar post copies it in one click
  function evCopyBtn(e) {
    const b = el("span", { class: "ev-copy", role: "button", tabindex: "0", title: t("cpCopy"), "aria-label": t("cpCopy") }, "⧉");
    const go_ = (x) => { x.preventDefault(); x.stopPropagation(); copyPost(e.row || e); };
    b.addEventListener("click", go_); b.addEventListener("keydown", (x) => { if (x.key === "Enter" || x.key === " ") go_(x); });
    ["pointerdown", "mousedown", "dragstart"].forEach((k) => b.addEventListener(k, (x) => x.stopPropagation()));
    return b;
  }
  // right-click menu in Plan: on a post (view, copy, move, edit, cancel) or on a day / hour (paste, plan)
  function ctxMenu(x, y, items) {
    document.querySelectorAll(".ctx-menu").forEach((m) => m.remove());
    const m = el("div", { class: "ctx-menu", role: "menu" }, items.filter(Boolean).map(([label, fn, cls]) =>
      el("button", { class: "ctx-item" + (cls ? " " + cls : ""), type: "button", role: "menuitem", onclick: () => { m.remove(); fn(); } }, label)));
    document.body.append(m);
    const r = m.getBoundingClientRect();
    m.style.left = Math.max(8, Math.min(x, innerWidth - r.width - 8)) + "px";
    m.style.top = Math.max(8, Math.min(y, innerHeight - r.height - 8)) + "px";
    const first = m.querySelector("button"); if (first) first.focus();
    const close = (ev) => { if (!m.contains(ev.target)) { m.remove(); document.removeEventListener("pointerdown", close, true); } };
    setTimeout(() => document.addEventListener("pointerdown", close, true), 0);
    m.addEventListener("keydown", (ev) => { if (ev.key === "Escape") m.remove(); });
  }
  document.addEventListener("contextmenu", (e) => {
    const view = $("#view-plan"); if (!view || !view.contains(e.target)) return;
    const evEl = e.target.closest(".ev, .tg-ev");
    if (evEl && evEl._ev) {
      e.preventDefault();
      const ev = evEl._ev, r = ev.row || ev, future = ev.at && Date.parse(ev.at) > Date.now();
      ctxMenu(e.clientX, e.clientY, [
        ["▶ " + t("vView"), () => openPostDetail(r)],
        ["💬 " + t("mcAsk"), () => miniChat({ x: e.clientX, y: e.clientY }, r, ev.at)],
        ["⧉ " + t("cpCopy"), () => copyPost(r)],
        !r.outside ? ["⇆ " + t("nwBtn"), () => openNetEdit(r)] : null,
        trialAble(r) ? ["🧪 " + t("trBtnOne"), () => openTrials(r.local ? r.planId : r.id)] : null,
        storyAble(r) ? ["⭕ " + t("stBtn"), () => openStory(r)] : null,
        ev.movable ? ["⇄ " + t("pdMove"), () => openReschedule(ev)] : null,
        ev.movable && !r.local ? ["✎ " + t("pdEdit"), () => openEditCaption(r)] : null,
        (r.local || future || ["failed", "partial"].includes(r.status)) ? [r.local ? t("cDelDraft") : t("cCancelBtn") + "…", () => openCancel(r), "danger"] : null]);
      return;
    }
    const day = e.target.closest("[data-day]");
    if (!day) return;
    e.preventDefault();
    const key = day.dataset.day, past = key < localDay();
    let hm = null;
    if (day.classList.contains("tg-col")) { const top = day.getBoundingClientRect().top; const m = Math.max(0, Math.round((e.clientY - top) / HOUR_PX * 60 / 15) * 15);
      hm = String(Math.min(23, Math.floor(m / 60))).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
    ctxMenu(e.clientX, e.clientY, [
      state.clip && !past ? ["📋 " + t("cpPasteHere") + (hm ? " · " + hm : ""), () => openPaste(key, hm)] : null,
      ["📅 " + t("dayOpen"), () => { const evs = calShown().filter((x) => localDay(new Date(x.at)) === key); openDay(key, evs); }],
      state.clip ? ["✕ " + t("cpClear"), () => { state.clip = null; renderClipBar(); renderCalendar(); }] : null]);
  });
  function copyPost(r) {
    if (!r) return;
    const when = r.scheduledFor || (r.platforms || []).map((p) => p.publishedAt).filter(Boolean)[0] || null;
    state.clip = { row: r, at: when };
    toast(t("cpCopied")); renderClipBar(); renderCalendar();
  }
  function renderClipBar() {
    const host = $("#clipBar"); if (!host) return;
    host.innerHTML = ""; host.hidden = !state.clip;
    if (!state.clip) return;
    const r = state.clip.row;
    host.append(el("span", { class: "clip-ico", "aria-hidden": "true" }, "📋"),
      el("span", { class: "clip-txt" }, el("b", {}, t("cpOnClip")), " ", el("span", { dir: "auto" }, ((r.caption || "").split("\n")[0] || "—").slice(0, 60))),
      el("span", { class: "hint" }, t("cpHow")),
      el("button", { class: "btn sm", type: "button", "aria-label": t("cpClear"), title: t("cpClear"), onclick: () => { state.clip = null; renderClipBar(); renderCalendar(); } }, "✕"));
  }
  function openPaste(dayKey, hm, opts = {}) {
    const c = state.clip; if (!c) return;
    const r = c.row, local = !!r.local;
    const srcTime = c.at ? new Date(c.at) : null;
    let time0 = hm || (srcTime ? String(srcTime.getHours()).padStart(2, "0") + ":" + String(srcTime.getMinutes()).padStart(2, "0") : "20:00");
    if (dayKey === localDay() && new Date(`${dayKey}T${time0}`) < new Date(Date.now() + 15 * 60000)) {   // today, already past: the next full hour
      const n = new Date(Date.now() + 75 * 60000); time0 = String(n.getHours()).padStart(2, "0") + ":00";
    }
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const date = el("input", { type: "date", value: dayKey, min: localDay() });
      const time = el("input", { type: "time", value: time0, step: "300" });
      const cap = el("textarea", { rows: 5, dir: "auto" }); cap.value = r.caption || "";
      const nets = [...new Set((r.platforms || []).map((p) => p.platform))];
      const picks = {};
      const netBox = el("div", { class: "cp-nets" }, nets.map((pf) => { const cb = el("input", { type: "checkbox" }); cb.checked = !opts.nets || opts.nets.includes(pf); picks[pf] = cb;
        const n = (r.platforms || []).filter((p) => p.platform === pf).length;
        return el("label", { class: "tg-acc" }, cb, el("span", {}, (NET_NAME[pf] || pf) + (n > 1 ? " ×" + n : ""))); }));
      let draft = false;
      // the source post's DM gift (opt-in: unticked until the user ticks it)
      const gift = local ? null : ((state.z || {}).automations || []).find((a) => a.active !== false && (a.zPostId === r.id || a.postId === r.id));
      const giftCb = el("input", { type: "checkbox" });
      const giftRow = gift ? el("label", { class: "tg-acc cp-gift" }, giftCb,
        el("span", {}, "🎁 " + t("cpGift").replace("{k}", (gift.keywords || [])[0] || ""))) : null;
      const word = el("input", { type: "text", class: "typed", placeholder: "go", autocomplete: "off", spellcheck: "false" });
      const wordRow = el("div", { class: "field" }, el("label", { class: "label" }, t("cpTypeGo")), word);
      const mode = local ? null : seg([["sched", t("cpSchedule")], ["draft", t("cpDraft")]], "sched", (v) => { draft = v === "draft"; wordRow.hidden = draft; go_.textContent = t(draft ? "cpDraftBtn" : "cpPasteBtn");
        mode.querySelectorAll("button").forEach((b, k) => { const on = (k === 1) === draft; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }); }, "cp-mode");
      const go_ = el("button", { class: "btn on big", type: "button", onclick: async () => {
        err.textContent = "";
        const platforms = nets.filter((pf) => picks[pf].checked);
        if (!platforms.length) { err.textContent = t("cpPickNet"); return; }
        if (!date.value || !time.value) { err.textContent = t("mvPick"); return; }
        go_.disabled = true;
        try {
          const body = { op: "copy", at: `${date.value}T${time.value}`, platforms, draft, confirm: word.value, copyGift: !!(gift && giftCb.checked) };
          if (opts.noTrial) body.noTrial = true;
          if (cap.value !== (r.caption || "")) body.text = cap.value;
          if (local) body.planId = r.planId; else body.postId = r.id;
          const res = await post("/api/zpost", body);
          closeModal(() => { toast(t(res.local ? "cpDoneLocal" : draft ? "cpDoneDraft" : "cpDone").replace("{t}", atStr(new Date(`${date.value}T${time.value}`))) + (res.gifts ? " · 🎁 " + t("cpGiftDone") : "")); lastSig = ""; lastZSig = ""; load(false); loadZernio(); });
        } catch (e) { err.textContent = e.message; go_.disabled = false; }
      } }, t(local ? "cpLocalBtn" : "cpPasteBtn"));
      word.addEventListener("keydown", (e) => { if (e.key === "Enter") go_.click(); });
      put(body, el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("cpKicker")),
        el("h2", { id: "mTitle", dir: "auto" }, ((r.caption || "").split("\n")[0] || "—").slice(0, 80)),
        el("div", { class: "cp-src" }, el("div", { class: "cp-thumb" }, thumbEl(r)), el("p", { class: "hint" }, t(local ? "cpWhatLocal" : "cpWhat"))),
        opts.noTrial ? el("p", { class: "cp-normal" }, "🧪 " + t("cpNormal")) : null,
        el("div", { class: "cp-when" }, el("label", { class: "label" }, t("cpWhen")), el("div", { class: "row2" }, date, time)),
        el("div", { class: "field" }, el("label", { class: "label" }, t("cpNets")), netBox),
        el("div", { class: "field" }, el("label", { class: "label" }, t("cpCaption")), cap),
        giftRow ? el("div", { class: "field" }, giftRow, el("small", { class: "hint" }, t("cpGiftHint"))) : null,
        mode, local ? null : wordRow, err,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")), go_));
    };
    modal.open ? closeModal(() => showModal("paste", build)) : showModal("paste", build);
  }
  // Ctrl+C on a post you're pointing at in Plan; Ctrl+V on a day
  state.hoverEv = null; state.hoverDay = null;
  document.addEventListener("mouseover", (e) => {
    const ev = e.target.closest && e.target.closest(".ev, .tg-ev"); state.hoverEv = ev && ev._ev ? ev._ev : null;
    const day = e.target.closest && e.target.closest("[data-day]");
    state.hoverDay = day ? { key: day.dataset.day, col: day.classList.contains("tg-col") ? day : null, y: e.clientY } : null;
  });
  document.addEventListener("mousemove", (e) => { if (state.hoverDay) state.hoverDay.y = e.clientY; }, { passive: true });
  document.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || modal.open) return;
    const a = document.activeElement;
    if (a && (a.matches("input, textarea, select, [contenteditable]") || String(window.getSelection() || ""))) return;
    if (e.key.toLowerCase() === "c" && state.hoverEv) { e.preventDefault(); copyPost(state.hoverEv.row || state.hoverEv); }
    else if (e.key.toLowerCase() === "v" && state.clip && state.hoverDay) {
      e.preventDefault();
      let hm = null;
      if (state.hoverDay.col) { const top = state.hoverDay.col.getBoundingClientRect().top; const m = Math.max(0, Math.round((state.hoverDay.y - top) / HOUR_PX * 60 / 15) * 15);
        hm = String(Math.min(23, Math.floor(m / 60))).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
      openPaste(state.hoverDay.key, hm);
    }
  });
  function openSlotMenu(when) {
    if (when.getTime() < Date.now() + 15 * 60000) { toast(t("mvPast")); return; }
    const at = localIso(when), p = state.data && state.data.plan;
    const drafts = ((state.data && state.data.plans) || []).filter((x) => !x.postId && !["published", "scheduled"].includes(x.status));
    const ideas = ((state.data && state.data.ideas) || []).filter((i) => (i.status || "new") === "new").slice(0, 6);
    const setTime = async (planId) => {
      try { await post("/api/plan", { op: "time", at, planId }); closeModal(async () => { toast(t("slSet").replace("{t}", atStr(when))); lastSig = ""; await load(false); renderCalendar(); }); }
      catch (e) { toast(e.message); }
    };
    const build = (body) => {
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("tabPlan")), el("h2", { id: "mTitle" }, t("slTitle").replace("{t}", atStr(when))));
      const opts = el("div", { class: "sl-opts" });
      if (state.clip) opts.append(el("button", { class: "np-way cp-way", type: "button", onclick: () => closeModal(() => openPaste(localDay(when), String(when.getHours()).padStart(2, "0") + ":" + String(when.getMinutes()).padStart(2, "0"))) },
        el("b", {}, "📋 " + t("cpPasteHere")), el("span", { class: "hint", dir: "auto" }, ((state.clip.row.caption || "").split("\n")[0] || "").slice(0, 80))));
      if (p && editableNow()) opts.append(el("button", { class: "np-way", type: "button", onclick: () => setTime(p.id) },
        el("b", {}, "▶ " + t("slCurrent")), el("span", { class: "hint", style: "unicode-bidi:plaintext" }, (Object.values(p.captions || {})[0] || p.folder || "").split("\n")[0].slice(0, 80))));
      opts.append(el("button", { class: "np-way", type: "button", onclick: () => closeModal(() => { openNewPost(); NP.when = at; }) },
        el("b", {}, "＋ " + t("slNew")), el("span", { class: "hint" }, t("npStep1") + " → " + t("npStep4"))));
      body.append(opts, el("h3", {}, t("slDrafts")));
      const others = drafts.filter((x) => !p || x.id !== p.id);
      body.append(others.length ? el("div", { class: "sl-list" }, others.slice(0, 8).map((x) => el("button", { class: "daypost sl-item", type: "button", onclick: () => setTime(x.id) },
        el("div", { style: "unicode-bidi:plaintext" }, (x.caption || x.folder || "").split("\n")[0].slice(0, 90) || "—"),
        el("div", { class: "label" }, (x.kind || "") + (x.at ? " · " + dt(x.at) : ""))))) : el("p", { class: "hint" }, t("slNoDrafts")));
      if (ideas.length) body.append(el("h3", {}, t("slIdea")), el("div", { class: "sl-list" }, ideas.map((i) => el("button", { class: "daypost sl-item", type: "button", onclick: async () => {
        try { await post("/api/slot", { date: localDay(when), hour: when.getHours(), action: "idea", idea: i.title }); closeModal(() => toast(t("slIdeaSent").replace("{t}", atStr(when)))); }
        catch (e) { toast(e.message); }
      } }, el("div", { style: "unicode-bidi:plaintext" }, i.title), el("div", { class: "label" }, i.format || "")))));
      body.append(el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close"))));
    };
    modal.open ? closeModal(() => showModal("slot", build)) : showModal("slot", build);
  }

  /* ---------- TikTok and Snapchat options for the open post ---------- */
  const TT_PRIV = ["PUBLIC_TO_EVERYONE", "FOLLOWER_OF_CREATOR", "MUTUAL_FOLLOW_FRIENDS", "SELF_ONLY"];
  async function ttInfo(kind) {
    const k = kind === "reel" ? "video" : "photo";
    if (state.tt && state.tt[k]) return state.tt[k];
    try { const r = await fetch("/api/tiktok?mediaType=" + k, { cache: "no-store" }); const j = await r.json(); (state.tt ||= {})[k] = j.ok ? j : { failed: true }; }
    catch (e) { (state.tt ||= {})[k] = { failed: true }; }
    return state.tt[k];
  }
  // the poll or repost under the LinkedIn caption, as it will look
  function liExtraPreview(p) {
    const ls = (p.settings || {}).linkedin || {}, kind = ls.kind || "post";
    if (kind === "repost") return el("div", { class: "li-poll-pv li-pv-main" }, el("small", { class: "label" }, "↻ " + t("liRepost")),
      el("span", { class: "hint", style: "word-break:break-all" }, ls.reshareUrl || "…"));
    if (kind !== "poll") return null;
    const poll = ls.poll || {}, filled = (poll.options || []).filter((o) => o.trim());
    const d = { ONE_DAY: "liD1", THREE_DAYS: "liD3", SEVEN_DAYS: "liD7", FOURTEEN_DAYS: "liD14" }[poll.duration || "SEVEN_DAYS"];
    return el("div", { class: "li-poll-pv li-pv-main" }, el("small", { class: "label" }, t("liPoll")),
      el("b", { style: "unicode-bidi:plaintext" }, poll.question || "…"),
      ...(filled.length ? filled : ["…", "…"]).map((o) => el("span", { class: "li-pv-opt", style: "unicode-bidi:plaintext" }, o)),
      el("small", { class: "hint" }, t("liPvFoot").replace("{d}", t(d))));
  }
  // A poll or repost already in Zernio (scheduled or live): the card, how long it's open, LinkedIn's numbers
  function liPostedCard(r) {
    const li = r.li || {};
    const card = liExtraPreview({ settings: { linkedin: { kind: li.kind, poll: li.poll, reshareUrl: li.reshareUrl } } });
    if (!card) return null;
    card.classList.add("li-posted");
    const lp = (r.platforms || []).find((p) => p.platform === "linkedin") || {};
    if (li.kind === "poll") {
      const days = { ONE_DAY: 1, THREE_DAYS: 3, SEVEN_DAYS: 7, FOURTEEN_DAYS: 14 }[(li.poll || {}).duration || "SEVEN_DAYS"];
      const d = t({ 1: "liD1", 3: "liD3", 7: "liD7", 14: "liD14" }[days]);
      const start = lp.status === "published" ? Date.parse(lp.publishedAt || r.scheduledFor || r.createdAt) : NaN;
      let line;
      if (isNaN(start)) line = t("pollOpensWhen").replace("{d}", d);
      else {
        const end = start + days * 864e5, left = end - Date.now();
        const lt = left > 864e5 ? t("pollDays").replace("{n}", Math.ceil(left / 864e5)) : t("pollHours").replace("{n}", Math.max(1, Math.ceil(left / 36e5)));
        line = left > 0 ? t("pollLeft").replace("{l}", lt).replace("{c}", dt(new Date(end).toISOString())) : t("pollClosed").replace("{c}", dt(new Date(end).toISOString()));
      }
      put(card, el("p", { class: "li-poll-when" }, "⏱ " + line));
    }
    const st = r.liStats;
    if (st) put(card, el("div", { class: "rc-metrics" }, ...[["impressions", "pollStatImpr"], ["likes", "pollStatReact"], ["comments", "pollStatCom"], ["shares", "pollStatShare"]]
      .map(([k, l]) => el("span", { class: "rc-chip" }, el("b", {}, fmt(st[k] || 0)), " " + t(l)))));
    if (li.kind === "poll") put(card, lp.url ? el("a", { class: "btn sm on", href: lp.url, target: "_blank", rel: "noopener" }, t("pollVotes") + " ↗") : null,
      el("small", { class: "hint" }, t("pollNoVotes")));
    return card;
  }
  const igReel = (p) => (p.platforms || []).includes("instagram") && ((p.types || {}).instagram || p.type) === "reel";
  const igStory = (p) => ((p.settings || {}).instagram || {}).format === "story";
  const igCanStory = (p) => (p.platforms || []).includes("instagram") && ["reel", "single", "carousel"].includes((p.types || {}).instagram || p.type);
  function hasNetSettings(p) { return igReel(p) || igCanStory(p) || (p.platforms || []).some((x) => ["tiktok", "snapchat", "facebook", "linkedin"].includes(x)); }
  // Instagram: a normal post (photo, carousel, Reel) or a Story (24 hours, the photo or video only)
  function igFormatCard(p, set) {
    const story = igStory(p);
    return el("div", { class: "ns-card ig-format" }, el("h3", {}, "IG · " + t("nsIG")),
      el("label", { class: "label" }, t("stFormat")),
      seg([["post", t("stFmtPost")], ["story", "⭕ " + t("stFmtStory")]], story ? "story" : "post", (v) => v !== (story ? "story" : "post") && set("instagram.format", v), "ig-format-seg"),
      el("p", { class: "hint" }, t(story ? "stFmtHint" : "stFmtPostHint")));
  }
  // Instagram Reel: Trial Reel (non-followers first) + what happens after the trial
  function igTrialCard(p, set) {
    const s = (p.settings || {}).instagram || {};
    const on = !!s.trial, grad = s.graduation || "SS_PERFORMANCE";
    const c = el("input", { type: "checkbox", class: "ig-trial-tick" }); c.checked = on;
    c.addEventListener("change", () => set("instagram.trial", c.checked));
    return el("div", { class: "ns-card ig-trial" }, el("h3", {}, "IG · " + t("nsIG")),
      el("label", { class: "check-row" }, c, el("span", { style: "display:grid;gap:2px" }, el("b", {}, t("trialTick")), el("small", { class: "hint" }, t("trialHint")))),
      on ? el("label", { class: "label" }, t("trialAfter")) : null,
      on ? seg([["SS_PERFORMANCE", t("trialAuto")], ["MANUAL", t("trialManual")]], grad, (v) => v !== grad && set("instagram.graduation", v), "ig-grad-seg") : null,
      on ? el("p", { class: "hint" }, t(grad === "MANUAL" ? "trialManualHint" : "trialAutoHint")) : null);
  }
  // LinkedIn: a normal post, a poll (question + 2-4 choices + how long) or a repost of a LinkedIn post link
  function liKindCard(p, set) {
    const ls = (p.settings || {}).linkedin || {};
    const kind = ls.kind || "post";
    const liMedia = ((p.types || {}).linkedin || p.type) !== "text";
    const card = el("div", { class: "ns-card li-kind" }, el("h3", {}, "in · LinkedIn"),
      el("label", { class: "label" }, t("liKind")),
      seg([["post", t("liPost")], ["poll", t("liPoll")], ["repost", t("liRepost")]], kind, (v) => v !== kind && set("linkedin.kind", v), "li-kind-seg"));
    if (kind === "post") { card.append(el("p", { class: "hint" }, t(liMedia ? "liPostHint" : "liPostTextHint"))); return card; }
    if (liMedia) card.append(el("p", { class: "warn-msg" }, t("liNoMedia")));
    if (kind === "repost") {
      const u = el("input", { type: "text", inputmode: "url", class: "li-url", value: ls.reshareUrl || "", placeholder: "https://www.linkedin.com/posts/…", spellcheck: "false" });
      u.addEventListener("change", () => set("linkedin.reshareUrl", u.value));
      card.append(el("div", { class: "field" }, el("label", { class: "label" }, t("liUrl")), u), el("p", { class: "hint" }, t("liRepostHint")));
      return card;
    }
    const poll = Object.assign({ question: "", options: ["", ""], duration: "SEVEN_DAYS" }, ls.poll || {});
    const opts = poll.options.length ? poll.options.slice() : ["", ""];
    const save = () => set("linkedin.poll", { question: poll.question, options: opts, duration: poll.duration });
    const count = (inp, max) => { const c = el("small", { class: "hint li-count" }, inp.value.length + " / " + max);
      inp.addEventListener("input", () => { c.textContent = inp.value.length + " / " + max; c.classList.toggle("over", inp.value.length > max); }); c.classList.toggle("over", inp.value.length > max); return c; };
    const q = el("input", { type: "text", class: "li-q", value: poll.question, placeholder: t("liQPh") });
    q.addEventListener("change", () => { poll.question = q.value; save(); });
    const rows = opts.map((o, i) => {
      const inp = el("input", { type: "text", value: o, placeholder: t("liOptPh").replace("{n}", i + 1) });
      inp.addEventListener("change", () => { opts[i] = inp.value; save(); });
      return el("div", { class: "li-opt" }, inp, count(inp, 30),
        opts.length > 2 ? el("button", { class: "btn sm danger-ghost", type: "button", "aria-label": t("remove"), onclick: () => { opts.splice(i, 1); save(); } }, "×") : null);
    });
    const durs = [["ONE_DAY", t("liD1")], ["THREE_DAYS", t("liD3")], ["SEVEN_DAYS", t("liD7")], ["FOURTEEN_DAYS", t("liD14")]];
    const filled = opts.filter((o) => o.trim());
    put(card, el("div", { class: "field" }, el("label", { class: "label" }, t("liQ")), q, count(q, 140)),
      el("label", { class: "label" }, t("liOpts")), ...rows,
      opts.length < 4 ? el("button", { class: "btn sm li-add", type: "button", onclick: () => { opts.push(""); save(); } }, "+ " + t("liAddOpt")) : null,
      el("label", { class: "label" }, t("liDur")), seg(durs, poll.duration, (v) => { poll.duration = v; save(); }),
      el("div", { class: "li-poll-pv", "aria-label": t("liPreview") }, el("small", { class: "label" }, t("liPreview")),
        el("b", { style: "unicode-bidi:plaintext" }, poll.question || "…"),
        ...(filled.length ? filled : ["…", "…"]).map((o) => el("span", { class: "li-pv-opt", style: "unicode-bidi:plaintext" }, o)),
        el("small", { class: "hint" }, t("liPvFoot").replace("{d}", (durs.find((d) => d[0] === poll.duration) || durs[2])[1]))),
      el("p", { class: "hint" }, t("liPollHint")));
    return card;
  }
  function netSettingsUI(p, redraw) {
    const box = el("div", { class: "ns" });
    const set = async (path, value) => {
      try { await post("/api/plan", { op: "setting", path, value }); lastSig = ""; await load(false); if (redraw) redraw(); }
      catch (e) { toast(e.message); }
    };
    const plats = p.platforms || [];
    if (igCanStory(p) && (isPro() || igStory(p))) box.append(igFormatCard(p, set));                        // Simple: only when it's already a Story
    if (igReel(p) && !igStory(p) && (isPro() || ((p.settings || {}).instagram || {}).trial)) box.append(igTrialCard(p, set));
    if (plats.includes("linkedin")) box.append(liKindCard(p, set));
    if (plats.includes("tiktok")) {
      const s = (p.settings || {}).tiktok || {};
      const consentOk = !(p.checks || []).some((c) => c.id === "tiktok.consent");
      const info = state.tt && state.tt[p.type === "reel" ? "video" : "photo"];
      const privs = info && !info.failed && (info.privacyLevels || []).length ? info.privacyLevels.map((x) => x.value) : TT_PRIV;
      const sel = el("select", { "aria-label": t("nsWho") }, el("option", { value: "" }, t("nsPick")),
        ...privs.map((v) => el("option", { value: v, selected: s.privacyLevel === v ? "" : null }, t("nsPriv_" + v) || v)));
      sel.addEventListener("change", () => sel.value && set("tiktok.privacyLevel", sel.value));
      const tog = (key, label, on) => { const c = el("input", { type: "checkbox" }); c.checked = on; c.addEventListener("change", () => set("tiktok." + key, c.checked)); return el("label", { class: "check-row" }, c, el("span", {}, label)); };
      const disc = el("select", {}, [["none", "nsNone"], ["brand_organic", "nsOwnBrand"], ["brand_content", "nsBranded"]].map(([v, k]) =>
        el("option", { value: v, selected: (s.commercialContentType || "none") === v ? "" : null }, t(k))));
      disc.addEventListener("change", () => set("tiktok.commercialContentType", disc.value));
      const consent = el("input", { type: "checkbox" }); consent.checked = consentOk;
      consent.addEventListener("change", () => set("tiktok.consent", consent.checked));
      box.append(el("div", { class: "ns-card" }, el("h3", {}, "TT · " + t("nsTT")),
        info && info.creator && info.creator.canPostMore === false ? el("p", { class: "warn-msg" }, t("nsLimit")) : null,
        !info ? el("p", { class: "hint pulse" }, t("nsLoading")) : null,
        el("div", { class: "field" }, el("label", { class: "label" }, t("nsWho")), sel),
        el("div", { class: "ns-row" }, tog("allowComment", t("nsComments"), s.allowComment !== false),
          p.type === "reel" ? tog("allowDuet", t("nsDuet"), s.allowDuet !== false) : null,
          p.type === "reel" ? tog("allowStitch", t("nsStitch"), s.allowStitch !== false) : null),
        el("div", { class: "field" }, el("label", { class: "label" }, t("nsDisclose")), disc),
        tog("videoMadeWithAi", t("nsAi"), !!s.videoMadeWithAi), tog("draft", t("nsDraft"), !!s.draft),
        el("label", { class: "check-row ns-consent" + (consentOk ? " ok" : "") }, consent, el("span", {}, el("b", {}, t("nsConsent")), el("small", { class: "hint" }, t("nsConsentHint"))))));
      if (!info) ttInfo(p.type).then(() => redraw && redraw());
    }
    if (plats.includes("snapchat")) {
      const ct = ((p.settings || {}).snapchat || {}).contentType || "story";
      const opts = [["story", "nsStory"], ["saved_story", "nsSaved"]].concat(p.type === "reel" ? [["spotlight", "nsSpot"]] : []);
      box.append(el("div", { class: "ns-card" }, el("h3", {}, "SC · " + t("nsSC")),
        seg(opts.map(([v, k]) => [v, t(k)]), ct, (v) => set("snapchat.contentType", v)),
        el("p", { class: "hint" }, t({ story: "nsStoryHint", saved_story: "nsSavedHint", spotlight: "nsSpotHint" }[ct]))));
    }
    if (plats.includes("facebook")) {
      const fs = (p.settings || {}).facebook || {};
      const fmt = fs.format || (p.type === "reel" ? "reel" : "feed");
      const opts = [["feed", "nsFeed"]].concat(p.type === "reel" ? [["reel", "nsReel"]] : []).concat((p.media || []).length === 1 ? [["story", "nsFbStory"]] : []);
      const text = (key, label, val) => { const i = el("input", { type: "text", value: val || "" }); i.addEventListener("change", () => set("facebook." + key, i.value)); return el("div", { class: "field" }, el("label", { class: "label" }, label), i); };
      const draft = el("input", { type: "checkbox" }); draft.checked = !!fs.draft; draft.addEventListener("change", () => set("facebook.draft", draft.checked));
      const pages = state.fbPages;
      const pageSel = pages && pages.ok && pages.pages.length > 1 ? el("select", {}, el("option", { value: "" }, t("nsDefaultPage")),
        ...pages.pages.map((x) => el("option", { value: x.id, selected: fs.pageId === x.id ? "" : null }, x.name || x.id))) : null;
      if (pageSel) pageSel.addEventListener("change", () => set("facebook.pageId", pageSel.value));
      box.append(el("div", { class: "ns-card" }, el("h3", {}, "f · " + t("nsFB")),
        el("label", { class: "label" }, t("nsFormat")), seg(opts.map(([v, k]) => [v, t(k)]), fmt, (v) => set("facebook.format", v)),
        el("p", { class: "hint" }, t({ feed: "nsFeedHint", reel: "nsReelHint", story: "nsFbStoryHint" }[fmt])),
        fmt === "reel" ? text("title", t("nsReelTitle"), fs.title) : null,
        fmt !== "story" ? text("firstComment", t("nsFirst"), fs.firstComment) : null,
        fmt !== "story" ? el("label", { class: "check-row" }, draft, el("span", {}, t("nsFbDraft"))) : null,
        pageSel ? el("div", { class: "field" }, el("label", { class: "label" }, t("nsPage")), pageSel) : null));
      if (!pages) { state.fbPages = { loading: true }; fetch("/api/facebook-pages", { cache: "no-store" }).then((r) => r.json()).then((j) => { state.fbPages = j; if (redraw) redraw(); }).catch(() => { state.fbPages = { ok: false }; }); }
    }
    const sk = p.skipped_reasons || {};
    if (Object.keys(sk).length) box.append(el("p", { class: "hint" }, t("nsSkipped") + ": " + Object.values(sk).join(" · ")));
    return box;
  }
  function openNetSettings() {
    const p = state.data && state.data.plan;
    if (!p) return;
    const build = (body) => {
      const draw = () => { if (modal.open !== "netset") return; body.innerHTML = ""; fill(); };
      const fill = () => body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("tabPost")), el("h2", { id: "mTitle" }, t("nsTitle")),
        netSettingsUI(state.data.plan, draw), el("div", { class: "actions" }, el("button", { class: "btn on", type: "button", onclick: () => closeModal(renderQuestion) }, t("close"))));
      fill();
    };
    modal.open ? closeModal(() => showModal("netset", build)) : showModal("netset", build);
  }

  /* ---------- Posts tab: every post, local or in Zernio, with its real status ---------- */
  state.zfilter = "all";
  const ZST = {
    local: { cls: "st-local", key: "stLocal" }, draft: { cls: "st-draft", key: "stDraft" }, awaiting_approval: { cls: "st-local", key: "stAwaiting" },
    scheduled: { cls: "st-sched", key: "stScheduled" }, publishing: { cls: "st-sched", key: "stPublishing" }, published: { cls: "st-pub", key: "stPublished" },
    partial: { cls: "st-warn", key: "stPartial" }, failed: { cls: "st-fail", key: "stFailed" }, cancelled: { cls: "st-draft", key: "stCancelled" },
    pending: { cls: "st-sched", key: "stPending" }, processing: { cls: "st-sched", key: "stPublishing" }, uploading: { cls: "st-sched", key: "stPublishing" },
  };
  const badge = (st) => { const m = ZST[st] || { cls: "st-draft", key: st }; return el("span", { class: "zbadge " + m.cls }, t(m.key)); };
  function postRows() {
    const z = state.z || {}, zp = z.zposts || [];
    const local = ((state.data && state.data.plans) || []).filter((p) => !p.postId).map((p) => ({
      id: "local:" + p.id, planId: p.id, status: p.status === "awaiting_approval" ? "awaiting_approval" : "local", caption: p.caption,
      thumbLocal: p.hasCover ? "cover" : (p.firstMedia && p.firstMedia.kind === "image" ? p.firstMedia.file : null),
      videoLocal: p.firstMedia && p.firstMedia.kind === "video" && !p.hasCover ? p.firstMedia.file : null, mediaCount: p.mediaCount,
      kind: p.kind, count: p.mediaCount, created: p.created,
      scheduledFor: p.at, platforms: (p.platforms || []).map((pl) => ({ platform: pl, status: "local", fmt: (p.fmts || {})[pl],
        account: (((state.data.config || {}).accounts || {})[pl] || {}).username })), local: true, folder: p.folder, score: p.score, mediaList: p.mediaList }));
    const planByPost = Object.fromEntries(((state.data && state.data.plans) || []).filter((p) => p.postId).map((p) => [p.postId, p.id]));
    const planCreated = Object.fromEntries(((state.data && state.data.plans) || []).filter((p) => p.postId).map((p) => [p.postId, p.created]));
    const remote = zp.map((p) => ({ ...p, planId: planByPost[p.id], created: planCreated[p.id] }));
    const ts = (r) => Date.parse(r.scheduledFor || (r.platforms || []).map((p) => p.publishedAt).filter(Boolean)[0] || r.createdAt || 0) || 0;
    return [...local, ...remote.sort((a, b) => ts(b) - ts(a))];
  }
  state.zview = (() => { try { return localStorage.getItem("bps.zview") || "grid"; } catch (e) { return "grid"; } })();
  // Posts tab order: by post date (when it goes out / went out) or by date created; newest or oldest first. Remembered.
  state.zsort = (() => { try { return localStorage.getItem("bps.zsort") === "created" ? "created" : "post"; } catch (e) { return "post"; } })();
  state.zdir = (() => { try { return localStorage.getItem("bps.zdir") === "asc" ? "asc" : "desc"; } catch (e) { return "desc"; } })();
  // when it goes out (scheduled) or went out (published); 0 = no time yet
  const postWhen = (r) => Date.parse(r.scheduledFor || (r.platforms || []).map((p) => p.publishedAt).filter(Boolean).sort()[0] || "") || 0;
  // when the post was made: the earliest we know (the local plan, or Zernio's createdAt); 0 = unknown
  const postCreated = (r) => {
    const a = r.created ? Number(r.created) * 1000 : 0, b = Date.parse(r.createdAt || "") || 0;
    return a && b ? Math.min(a, b) : a || b;
  };
  function sortPosts(rows, by, dir) {
    const key = by === "created" ? postCreated : postWhen, other = by === "created" ? postWhen : postCreated;
    // no time yet: a draft still to come, so it sits with the newest (top when newest first)
    const k = (r) => key(r) || (by === "post" ? Infinity : 0);
    const cmp = (x, y) => { const d = dir === "asc" ? x - y : y - x; return Number.isNaN(d) ? 0 : d; };
    return rows.slice().sort((a, b) => cmp(k(a), k(b)) || cmp(other(a), other(b)));      // a tie: the other date decides
  }
  const planMedia = (planId, key) => "/media?f=" + encodeURIComponent(key) + "&plan=" + encodeURIComponent(planId);
  function thumbEl(r, big) {
    const box = el("div", { class: "zthumb" + (big ? " big" : "") });
    let node = null;
    if (r.local && r.thumbLocal) node = el("img", { src: planMedia(r.planId, r.thumbLocal), alt: "", loading: "lazy" });
    else if (r.local && r.videoLocal) node = el("video", { src: planMedia(r.planId, r.videoLocal) + "#t=0.5", muted: true, preload: "metadata", playsinline: true });
    const cands = (r.thumbs || (r.thumb ? [r.thumb] : [])).slice();
    const tryNext = () => {
      if (node) node.remove();
      const u = cands.shift();
      if (u) { node = el("img", { src: u, alt: "", loading: "lazy", referrerpolicy: "no-referrer" }); node.addEventListener("error", tryNext); box.prepend(node); }
      else if (r.video && !box.dataset.v) { box.dataset.v = 1; node = el("video", { src: r.video + "#t=0.5", muted: true, preload: "metadata", playsinline: true }); node.addEventListener("error", tryNext); box.prepend(node); }
      else { node = null; box.classList.add("none"); }
    };
    if (node) { node.addEventListener("error", () => { node.remove(); box.classList.add("none"); }); box.append(node); }
    else tryNext();
    const hv = r.local && r.videoLocal ? planMedia(r.planId, r.videoLocal) : r.video;
    if (hv) box.dataset.hv = hv;
    box.append(el("span", { class: "zph" }, (r.caption || "").trim().slice(0, 1) || "·"));
    box.append(kindChip(r, "zkind"));
    return box;
  }
  const KIND_ICON = { poll: "☰", archive: "🗜", carousel: "▣", reel: "▶", trial: "▷", video: "▶", short: "▶", story: "⭕", saved_story: "◑", spotlight: "✦",
    document: "▤", article: "¶", text: "¶", post: "▢", photo: "▢", repost: "↻" };
  // what a post is on each of its networks: [{pf, fmt}] (Reel on Instagram, Video on LinkedIn…)
  const isTrial = (r) => (r.platforms || []).some((p) => p.platform === "instagram" && (p.fmt === "trial" || p.trial));
  const trialMark = () => el("span", { class: "trial-mark", title: t("kind_trial") + " · " + t("trialMarkTip"), "aria-label": t("kind_trial") }, "🧪");
  const fmtsOf = (r) => (r.platforms || []).map((p) => ({ pf: p.platform, fmt: p.fmt || null })).filter((x) => x.fmt);
  function fmtChips(r) {
    const seen = new Map();
    fmtsOf(r).forEach((x) => { const k = x.fmt; if (!seen.has(k)) seen.set(k, []); if (!seen.get(k).includes(x.pf)) seen.get(k).push(x.pf); });
    if (!seen.size) return kindChip(r);
    return el("span", { class: "fmt-chips", title: t("fmtTip") }, ...[...seen.entries()].map(([k, pfs]) =>
      el("span", { class: "kchip k-" + k }, (KIND_ICON[k] || "▢") + " " + t("kind_" + k) + " ", el("small", {}, pfs.map((pf) => NET[pf] || pf).join(" ")))));
  }
  function kindLabel(r) {
    const k = r.kind || (r.videoLocal || r.video ? "video" : ((r.count || r.mediaCount || 0) > 1 ? "carousel" : "post"));
    const n = r.count || r.mediaCount || 0;
    return { k, text: t("kind_" + k) + (k === "carousel" && n > 1 ? " · " + n : "") };
  }
  function kindChip(r, cls) { const { k, text } = kindLabel(r); return el("span", { class: (cls || "kchip") + " k-" + k }, (KIND_ICON[k] || "▢") + " " + text); }
  const NET = { instagram: "IG", linkedin: "in", facebook: "f", threads: "@", twitter: "X", x: "X", tiktok: "TT", snapchat: "SC", youtube: "YT", pinterest: "P", bluesky: "BS", reddit: "R", telegram: "TG", googlebusiness: "G" };
  // A post's networks at a glance: the first network's icon, "+N" for the rest.
  // Click it for each network's account, status, time, link and error.
  // one badge per network (never per account): "IG·3" when it goes to 3 accounts; the colour is the
  // worst status among them (red ! failed, outline waiting, lime ✓ all live); hover lists every account
  const ST_RANK = { failed: 0, partial: 1, cancelled: 2, draft: 4, local: 4, published: 5 };
  function netGroupsOf(ps) {
    const g = {};
    ps.forEach((p) => (g[p.platform] ||= []).push(p));
    return Object.entries(g).map(([pf, items]) => {
      const worst = items.map((p) => p.status || "local").sort((a, b) => (ST_RANK[a] ?? 3) - (ST_RANK[b] ?? 3))[0];
      return { pf, items, worst };
    });
  }
  function netStack(r, opts = {}) {
    const ps = r.platforms || [];
    if (!ps.length) return null;
    const groups = netGroupsOf(ps);
    const mark = (st) => st === "published" ? "✓" : st === "failed" || st === "partial" ? "!" : "";
    const tip = (p) => (NET_NAME[p.platform] || p.platform) + (p.account ? " @" + p.account : "") + (p.fmt ? " · " + t("kind_" + p.fmt) : "") + " · " + t((ZST[p.status] || ZST[r.status] || ZST.draft).key);
    const label = (g) => opts.full
      ? (NET[g.pf] || g.pf) + " " + g.items.map((p) => p.account ? "@" + p.account : "").filter(Boolean).slice(0, 2).join(", ") + (g.items.length > 2 ? " +" + (g.items.length - 2) : "") + mark(g.worst)
      : (NET[g.pf] || g.pf) + (g.items.length > 1 ? "·" + g.items.length : "") + (g.items.some((p) => p.fmt === "trial" || (g.pf === "instagram" && p.trial)) ? "🧪" : "") + mark(g.worst);
    const b = el("span", { class: "netstack" + (opts.full ? " full" : ""), role: "button", tabindex: "0", title: ps.map(tip).join("\n") + "\n" + t("nsClick") },
      ...groups.slice(0, 4).map((g) => el("span", { class: "net nb n-" + g.pf + " s-" + g.worst, dir: "ltr" }, label(g))),
      groups.length > 4 ? el("span", { class: "netmore" }, t("nsMore").replace("{n}", groups.length - 4)) : null);
    const open = (e) => { e.preventDefault(); e.stopPropagation(); openNets(r); };
    b.addEventListener("click", open);
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") open(e); });
    ["pointerdown", "mousedown", "dragstart"].forEach((k) => b.addEventListener(k, (e) => e.stopPropagation()));
    return b;
  }
  // Turn networks (and accounts) on or off for one post.
  // Not published yet: switches, saved with the typed word "edit" (a local draft: no word).
  // Already published on a network: "Remove from …" (typed "remove"), where the network allows it.
  const NET_FITS = { instagram: ["reel", "single", "carousel"], tiktok: ["reel", "single", "carousel"], snapchat: ["reel", "single"], facebook: ["reel", "single", "carousel", "text"] };
  const NO_UNPUBLISH = ["instagram", "tiktok", "snapchat"];
  function postKind(r) {
    const k = r.kind || "";
    return k === "reel" || k === "video" || k === "short" ? "reel" : k === "carousel" ? "carousel" : k === "document" ? "document" : k === "text" || k === "article" ? "text" : "single";
  }
  function openNetEdit(r) {
    const accs = ((state.z || {}).accounts || []).filter((a) => a.active !== false && !a.needsReconnection);
    const cfgAcc = ((state.data && state.data.config) || {}).accounts || {};
    const local = !!r.local, kind = postKind(r);
    const ents = r.platforms || [];
    const isOn = (a) => ents.some((p) => p.platform === a.platform && (p.accountId ? p.accountId === a.id : (local ? ((cfgAcc[a.platform] || {}).id === a.id) : true)));
    const pubEnt = (a) => ents.find((p) => p.platform === a.platform && (!p.accountId || p.accountId === a.id) && ["published"].includes(p.status));
    const editable = local || ZEDIT.includes(r.status);
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const boxes = [];
      const list = el("div", { class: "netsw-list" });
      [...new Set(accs.map((a) => a.platform))].forEach((pf) => {
        accs.filter((a) => a.platform === pf).forEach((a) => {
          const fits = !NET_FITS[pf] || NET_FITS[pf].includes(kind);
          const pub = pubEnt(a);
          const row = el("div", { class: "netsw" + (fits ? "" : " off") },
            el("span", { class: "net n-" + pf }, NET[pf] || pf), el("b", {}, NET_NAME[pf] || pf), el("span", { class: "label", dir: "ltr" }, handle(a.username || "?")));
          if (pub) {
            row.append(badge("published"), NO_UNPUBLISH.includes(pf)
              ? el("small", { class: "hint" }, t("nwAppOnly").replace("{p}", NET_NAME[pf] || pf))
              : el("button", { class: "btn sm danger-ghost", type: "button", onclick: () => closeModal(() => openRemoveOne(r, pf, a)) }, t("nwRemove").replace("{p}", NET_NAME[pf] || pf)));
          } else if (editable) {
            const cb = el("input", { type: "checkbox", class: "switch", disabled: fits ? null : "" }); cb.checked = isOn(a) && fits;
            boxes.push([a, cb]);
            if (!fits) row.append(el("small", { class: "hint" }, t("nwCant").replace("{k}", t("kind_" + (kind === "single" ? "post" : kind)))));
            row.append(el("label", { class: "sw" }, cb, el("span", { class: "sw-track", "aria-hidden": "true" })));
          } else row.append(isOn(a) ? badge(r.status) : el("small", { class: "hint" }, t("nwNotOn")));
          list.append(row);
        });
      });
      const word = el("input", { type: "text", class: "typed", placeholder: "edit", autocomplete: "off", spellcheck: "false" });
      const save = el("button", { class: "btn on big", type: "button", onclick: async () => {
        err.textContent = "";
        const wanted = boxes.filter(([, cb]) => cb.checked).map(([a]) => ({ platform: a.platform, accountId: a.id }));
        if (!wanted.length) { err.textContent = t("nwKeepOne"); return; }
        save.disabled = true;
        try {
          if (local) await post("/api/plan", { op: "networks", planId: r.planId, platforms: wanted });
          else {
            const res = await post("/api/zpost", { op: "networks", postId: r.id, platforms: wanted, confirm: word.value });
            if (res.matches === false) toast(t("nwCheck"));
          }
          closeModal(() => { toast(t("nwSaved")); lastSig = ""; lastZSig = ""; load(false); loadZernio(); });
        } catch (e) { err.textContent = e.message; save.disabled = false; }
      } }, t("nwSave"));
      word.addEventListener("keydown", (e) => { if (e.key === "Enter") save.click(); });
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("nwKicker")),
        el("h2", { id: "mTitle", dir: "auto" }, ((r.caption || "").split("\n")[0] || "—").slice(0, 80)),
        el("p", { class: "hint" }, t(editable ? (local ? "nwHintLocal" : "nwHint") : "nwHintPub")), list,
        editable && !local && boxes.length ? el("div", { class: "field" }, el("label", { class: "label" }, t("nwType")), word) : null, err,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")), editable && boxes.length ? save : null));
    };
    modal.open ? closeModal(() => showModal("netedit", build)) : showModal("netedit", build);
  }
  /* ---------- Trial Reels: every Instagram Reel not published yet, with advice from your own results ---------- */
  // A post that is in Zernio (waiting or live), on Instagram or a Facebook Page, with a photo or video: its Story can be made here
  const storyAble = (r) => isPro() && r && !r.local && !r.outside && r.kind !== "story" && ["scheduled", "published", "partial", "draft"].includes(r.status) &&
    (r.platforms || []).some((p) => p.platform === "instagram" || p.platform === "facebook") && (r.items || []).some((i) => i.type === "image" || i.type === "video");
  function openStory(r) {
    const build = (body) => {
      const items = (r.items || []).filter((i) => i.type === "image" || i.type === "video");
      const picked = new Set([0]);
      const nets = [...new Set((r.platforms || []).map((p) => p.platform))].filter((pf) => pf === "instagram" || pf === "facebook");
      const netOn = { instagram: nets.includes("instagram"), facebook: !nets.includes("instagram") };
      const waiting = r.status === "scheduled" && r.scheduledFor && Date.parse(r.scheduledFor) > Date.now() + 10 * 60000;
      let when = waiting ? "with" : "at";
      const soon = new Date(Date.now() + 75 * 60000);
      const date = el("input", { type: "date", value: localDay(), min: localDay() });
      const time = el("input", { type: "time", value: String(soon.getHours()).padStart(2, "0") + ":00", step: "300" });
      const word = el("input", { type: "text", class: "typed", placeholder: "go", autocomplete: "off", spellcheck: "false" });
      const err = el("div", { class: "err", role: "alert" });
      const grid = el("div", { class: "st-grid" }), whenBox = el("div", { class: "st-when" }), netBox = el("div", { class: "cp-nets" });
      const go_ = el("button", { class: "btn on big st-go", type: "button" });
      const label = () => { const n = picked.size, now = when === "now";
        go_.textContent = (n === 1 ? t(now ? "stGoNow1" : "stGo1") : t(now ? "stGoNow" : "stGo").replace("{n}", n)); go_.disabled = !n; };
      const drawGrid = () => { grid.innerHTML = "";
        items.forEach((it, i) => {
          const on = picked.has(i);
          const media = it.type === "video" ? (it.thumb ? el("img", { src: it.thumb, alt: "", loading: "lazy", referrerpolicy: "no-referrer" })
            : el("video", { src: it.url + "#t=0.5", muted: true, preload: "metadata", playsinline: true })) : el("img", { src: it.url, alt: "", loading: "lazy", referrerpolicy: "no-referrer" });
          grid.append(el("button", { class: "st-item" + (on ? " on" : ""), type: "button", "aria-pressed": String(on), title: t("stSlide").replace("{n}", i + 1),
            onclick: () => { if (items.length === 1) return; on ? picked.delete(i) : picked.add(i); drawGrid(); label(); } },
            media, el("span", { class: "st-num" }, (on ? "✓ " : "") + (i + 1)), it.type === "video" ? el("span", { class: "st-vid" }, "▶") : null));
        }); };
      const drawWhen = () => { whenBox.innerHTML = "";
        const opts = (waiting ? [["with", t("stWith").replace("{n}", 5)]] : []).concat([["at", t("stAt")], ["now", t("stNow")]]);
        whenBox.append(...[seg(opts, when, (v) => { when = v; drawWhen(); label(); }, "st-when-seg"), when === "at" ? el("div", { class: "row2" }, date, time) : null,
          when === "with" ? el("small", { class: "hint" }, atStr(new Date(Date.parse(r.scheduledFor) + 5 * 60000))) : null].filter(Boolean)); };
      nets.forEach((pf) => { const cb = el("input", { type: "checkbox" }); cb.checked = netOn[pf]; cb.addEventListener("change", () => { netOn[pf] = cb.checked; });
        netBox.append(el("label", { class: "tg-acc" }, cb, el("span", {}, NET_NAME[pf] || pf))); });
      go_.addEventListener("click", async () => {
        err.textContent = "";
        const networks = nets.filter((pf) => netOn[pf]);
        if (!picked.size) { err.textContent = t("stPick"); return; }
        if (!networks.length) { err.textContent = t("stPickNet"); return; }
        if (when === "at" && (!date.value || !time.value)) { err.textContent = t("mvPick"); return; }
        go_.disabled = true;
        try {
          // items are numbered among the post's photos and videos, in order
          const res = await post("/api/story", { op: "create", postId: r.id, items: [...picked].sort((a, b) => a - b), networks, when, at: when === "at" ? `${date.value}T${time.value}` : "", confirm: word.value });
          const n = res.done || 0, now = when === "now";
          closeModal(() => { toast((n === 1 ? t(now ? "stDoneNow1" : "stDone1") : t(now ? "stDoneNow" : "stDone").replace("{n}", n)) + (res.failed ? " · " + t("stNoGo").replace("{n}", res.failed) + ": " + ((res.results || []).find((x) => !x.ok) || {}).error : ""));
            lastSig = ""; lastZSig = ""; load(false); loadZernio(); });
        } catch (e) { err.textContent = e.message; label(); }
      });
      word.addEventListener("keydown", (e) => { if (e.key === "Enter") go_.click(); });
      drawGrid(); drawWhen(); label();
      put(body, el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, "⭕ " + t("stKicker")),
        el("h2", { id: "mTitle", dir: "auto" }, ((r.caption || "").split("\n")[0] || t("stTitle")).slice(0, 80)),
        el("p", { class: "hint" }, t("stWhat")),
        items.length > 1 ? el("label", { class: "label" }, t("stSlides")) : null, grid,
        items.some((i) => i.type === "video") ? el("small", { class: "hint" }, t("stVideoLong")) : null,
        nets.length > 1 ? el("div", { class: "field" }, el("label", { class: "label" }, t("stNets")), netBox) : null,
        el("div", { class: "field" }, el("label", { class: "label" }, t("stWhen")), whenBox),
        el("p", { class: "hint st-limits" }, t("stFmtHint")),
        el("div", { class: "field" }, el("label", { class: "label" }, t("stTypeGo")), word), err,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")), go_));
    };
    modal.open ? closeModal(() => showModal("story", build)) : showModal("story", build);
  }
  const trialAble = (r) => isPro() && r && r.kind === "reel" && !r.outside && (r.local || ZEDIT.includes(r.status)) &&
    (r.platforms || []).some((x) => x.platform === "instagram" && x.status !== "published");
  async function trialApi(body) {
    const r = await fetch("/api/trial", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) });
    let j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
    return j;
  }
  async function openTrials(focusId) {
    let adv;
    try { adv = await trialApi({ op: "advice" }); } catch (e) { toast(e.message); return; }
    const want = {};            // id -> {trial, graduation}: what the user picked here
    let only = !!focusId;       // opened from one Reel: only that Reel, unless the user asks for all
    const build = (body) => {
      const draw = () => { body.innerHTML = ""; fill(); };
      const fill = () => {
        const st = adv.stats || {}, tr = st.trial || {}, nm = st.normal || {};
        const data = el("div", { class: "tr-data" }, el("div", { class: "label" }, t("trData")));
        if (["trial", "normal", "same"].includes(st.verdict)) {
          data.append(el("p", {}, el("b", {}, t("trVerdict_" + st.verdict))),
            el("p", { class: "hint" }, t("trDataLine").replace("{tv}", fmt(tr.views)).replace("{tn}", tr.n).replace("{nv}", fmt(nm.views)).replace("{nn}", nm.n)
              .replace("{l}", (st.viewsLift > 0 ? "+" : "") + st.viewsLift) + " · " + t("ntConf_" + (st.confidence || "low"))));
          if (st.confidence === "low") data.append(el("p", { class: "hint" }, t("trLowConf")));
        } else data.append(el("p", { class: "hint" }, t("trFew").replace("{tn}", tr.n || 0).replace("{nn}", nm.n || 0)));
        const facts = el("details", { class: "tr-facts" }, el("summary", {}, t("trFacts")),
          el("ul", {}, ...(adv.facts || []).map((f) => el("li", {}, state.lang === "ar" ? f.ar : f.en))),
          el("a", { href: adv.source, target: "_blank", rel: "noopener" }, t("trSource") + " ↗"));
        // the tracker: every live Trial Reel, how long it has been one, its views, and what you did with it
        const liveRows = only ? [] : (adv.live || []);
        const liveBox = only ? null : el("details", { class: "tr-live", open: liveRows.some((x) => !x.answer) ? "" : null },
          el("summary", {}, t("tlTitle") + " · " + liveRows.length), el("p", { class: "hint" }, t(liveRows.length ? "tlHint" : "tlNone")),
          ...liveRows.map((x) => el("div", { class: "td-row" }, tdThumb(x),
            el("div", { class: "td-txt" }, el("div", { class: "td-line", style: "unicode-bidi:plaintext" }, x.firstLine || "Reel"), el("small", { class: "label" }, trialLine(x))),
            el("div", { class: "td-acts" }, x.answer
              ? [el("small", { class: "conf " + (x.answer === "keep" ? "low" : "high") }, (x.answer === "keep" ? "" : "✓ ") + t({ shared: "tlShared", keep: "tlKept", again: "tlAgain" }[x.answer] || "tlKept")),
                el("button", { class: "btn sm", type: "button", onclick: async (e) => { if (await trialAnswer(x.id, "undo", e.target)) { adv = await trialApi({ op: "advice" }); draw(); } } }, t("tlUndo"))]
              : el("button", { class: "btn sm on tg-btn", type: "button", onclick: () => openGraduate(x, () => openTrials()) }, t("tgBtn"))))));
        const list = el("div", { class: "tr-list" });
        const every = adv.items || [];
        const items = only ? every.filter((i) => i.id === focusId) : every;
        if (only) list.append(el("p", { class: "hint tr-only" }, t("trOnly"), " ",
          every.length > 1 ? el("button", { class: "btn sm", type: "button", onclick: () => { only = false; draw(); } }, t("trShowAll").replace("{n}", every.length)) : null));
        else if (focusId) list.append(el("p", { class: "hint tr-only" }, el("button", { class: "btn sm", type: "button", onclick: () => { only = true; draw(); } }, t("trJustThis"))));
        if (!items.length) list.append(el("p", { class: "empty" }, t("trNone")));
        items.forEach((it) => {
          const cur = want[it.id] || { trial: it.trial, graduation: it.graduation || adv.default };
          const changed = !!want[it.id] && (cur.trial !== it.trial || (cur.trial && cur.graduation !== (it.graduation || adv.default)));
          const tick = el("input", { type: "checkbox", class: "tr-tick" }); tick.checked = cur.trial;
          tick.addEventListener("change", () => { want[it.id] = { ...cur, trial: tick.checked }; draw(); });
          const rec = (v) => (v === adv.default ? "★ " : "");
          const row = el("div", { class: "tr-row" + (changed ? " changed" : "") + (it.id === focusId ? " focus" : ""), "data-id": it.id },
            it.thumb ? el("img", { src: it.thumb, alt: "", loading: "lazy", referrerpolicy: "no-referrer", onerror: (e) => e.target.replaceWith(el("div", { class: "tr-thumb" }, "🎬")) }) : el("div", { class: "tr-thumb" }, "🎬"),
            el("div", { class: "tr-main" },
              el("b", { dir: "auto" }, ((it.caption || "").split("\n")[0] || "—").slice(0, 90)),
              el("small", { class: "label" }, [it.at ? fullStr(it.at) : t("nsNoTime"), it.where === "local" ? t("trLocal") : t(ZST[it.status] ? ZST[it.status].key : it.status),
                t("trNow") + ": " + (it.trial ? t("on") + " · " + t(it.graduation === "MANUAL" ? "trialManual" : "trialAuto") : t("off"))].join(" · ")),
              ...(it.notes || []).map((n) => el("small", { class: "warn-msg" }, t(n.key).replace("{n}", n.n))),
              !it.trial && it.recTrial ? el("small", { class: "tr-rec" }, t("trRec")) : null,
              el("label", { class: "check-row" }, tick, el("span", {}, t("trialTick"))),
              cur.trial ? seg([["SS_PERFORMANCE", rec("SS_PERFORMANCE") + t("trialAuto")], ["MANUAL", rec("MANUAL") + t("trialManual")]], cur.graduation,
                (v) => { want[it.id] = { ...cur, graduation: v }; draw(); }, "ig-grad-seg") : null));
          list.append(row);
        });
        const changes = items.filter((it) => {
          const w = want[it.id]; if (!w) return false;
          return w.trial !== it.trial || (w.trial && w.graduation !== (it.graduation || adv.default));
        }).map((it) => ({ id: it.id, where: it.where, trial: want[it.id].trial, graduation: want[it.id].graduation }));
        const needWord = changes.some((c) => c.where !== "local");
        const word = el("input", { type: "text", class: "typed", placeholder: "edit", autocomplete: "off", spellcheck: "false" });
        const err = el("div", { class: "err", role: "alert" });
        const apply = el("button", { class: "btn on big", type: "button", disabled: changes.length ? null : "", onclick: async () => {
          err.textContent = ""; apply.disabled = true;
          try {
            const res = await trialApi({ op: "apply", changes, typed: word.value });
            const bad = (res.results || []).filter((x) => !x.ok);
            closeModal(() => { toast(t("trApplied").replace("{n}", res.done) + (bad.length ? " · " + t("trFailed").replace("{n}", bad.length) + ": " + bad[0].error : ""));
              lastSig = ""; lastZSig = ""; load(false); loadZernio(); });
          } catch (e) { err.textContent = e.message; apply.disabled = false; }
        } }, t("trApply").replace("{n}", changes.length));
        word.addEventListener("keydown", (e) => { if (e.key === "Enter") apply.click(); });
        const ask = el("button", { class: "btn tr-ask", type: "button", onclick: async () => {
          try { await trialApi({ op: "ask", ids: items.map((i) => i.id) }); toast(t("trAsked")); } catch (e) { toast(e.message); } } }, "✨ " + t("trAsk"));
        put(body, el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, "Instagram"),
          el("h2", { id: "mTitle" }, "🧪 " + (only ? t("trBtnOne").replace("…", "") : t("trTitle"))), el("p", { class: "hint" }, t("trHint")),
          data, facts, liveBox, list,
          needWord ? el("div", { class: "field" }, el("label", { class: "label" }, t("trType")), word) : null, err,
          el("div", { class: "actions" }, ask, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close")), apply));
        const f = focusId && !only && body.querySelector(`.tr-row[data-id="${CSS.escape(focusId)}"]`);
        if (f) setTimeout(() => f.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" }), 60);
      };
      fill();
    };
    modal.open ? closeModal(() => showModal("trials", build)) : showModal("trials", build);
  }
  function openRemoveOne(r, pf, a) {
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const word = el("input", { type: "text", class: "typed", placeholder: "remove", autocomplete: "off", spellcheck: "false" });
      const go_ = el("button", { class: "btn danger big", type: "button", onclick: async () => {
        err.textContent = ""; go_.disabled = true;
        try { await post("/api/zpost", { op: "unpublish", postId: r.id, platform: pf, accountId: a.id, confirm: word.value });
          closeModal(() => { toast(t("nwRemoved").replace("{p}", NET_NAME[pf] || pf)); lastSig = ""; lastZSig = ""; load(false); loadZernio(); }); }
        catch (e) { err.textContent = e.message; go_.disabled = false; }
      } }, t("nwRemove").replace("{p}", NET_NAME[pf] || pf));
      body.append(el("div", { class: "label kicker", style: "color:var(--bps-danger)" }, t("nwKicker")),
        el("h2", { id: "mTitle" }, t("nwRemoveTitle").replace("{p}", NET_NAME[pf] || pf)),
        el("p", { class: "hint" }, t("nwRemoveHint")),
        el("div", { class: "field" }, el("label", { class: "label" }, t("nwTypeRemove")), word), err,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")), go_));
    };
    modal.open ? closeModal(() => showModal("netremove", build)) : showModal("netremove", build);
  }
  function openNets(r) {
    const build = (body) => {
      const postWhen = r.scheduledFor;
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("nsTitle2")),
        el("h2", { id: "mTitle", style: "unicode-bidi:plaintext" }, ((r.caption || "").split("\n")[0] || "—").slice(0, 90)),
        el("div", { class: "zrow-head" }, badge(r.status), kindChip(r)));
      const list = el("div", { class: "nets-list" });
      (r.platforms || []).forEach((p) => {
        const when = p.publishedAt || postWhen;
        list.append(el("div", { class: "nets-row" },
          el("div", { class: "nets-name" }, el("span", { class: "net n-" + p.platform }, NET[p.platform] || p.platform), el("b", {}, NET_NAME[p.platform] || p.platform),
            p.trial ? el("small", { class: "conf medium" }, t("trialShort")) : null),
          el("dl", { class: "nets-facts" },
            el("dt", {}, t("nsAccount")), el("dd", {}, p.account ? "@" + p.account : "—"),
            el("dt", {}, t("nsStatusOf")), el("dd", {}, badge(p.status || r.status)),
            el("dt", {}, t("nsWhen")), el("dd", {}, when ? dtFull(when) : t("nsNoTime"))),
          p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener" }, t("nsOpen").replace("{p}", NET_NAME[p.platform] || p.platform)) : null,
          p.error ? el("div", { class: "zerr" }, (p.errorCategory ? p.errorCategory + ": " : "") + p.error) : null));
      });
      body.append(list);
      if (r.local) body.append(el("p", { class: "hint" }, t("nsLocalNote")));
      body.append(el("div", { class: "actions" },
        el("button", { class: "btn", type: "button", onclick: () => closeModal(() => openPostDetail(r)) }, t("nsOpenPost")),
        !r.outside ? el("button", { class: "btn nw-btn", type: "button", onclick: () => openNetEdit(r) }, "⇆ " + t("nwBtn")) : null,
        trialAble(r) ? el("button", { class: "btn tr-open", type: "button", onclick: () => openTrials(r.local ? r.planId : r.id) }, "🧪 " + t("trBtnOne")) : null,
        el("button", { class: "btn on", type: "button", onclick: () => closeModal(renderQuestion) }, t("close"))));
    };
    modal.open ? closeModal(() => showModal("nets", build)) : showModal("nets", build);
  }
  const netTag = (p) => el("span", { class: "net n-" + p.platform, title: p.platform + (p.account ? " @" + p.account : "") }, NET[p.platform] || p.platform, p.account ? el("small", {}, "@" + p.account) : null);
  /* ---------- post viewer: every slide, the full video, or the PDF ---------- */
  let curViewer = null;
  function viewerItems(r) {
    if (r.local) return (r.mediaList || []).map((m) => ({ type: m.kind, url: planMedia(r.planId, m.file) }));
    return (r.items || []).map((m) => ({ ...m, type: m.type === "document" || /\.pdf($|\?)/i.test(m.url) ? "document" : m.type }));
  }
  // find a post's full row (media for the viewer) from its link or platform post id
  function rowFor(url, platformPostId) {
    const norm = (u) => String(u || "").replace(/[?#].*$/, "").replace(/\/+$/, "");
    const rows = postRows();
    return (url && rows.find((r) => (r.platforms || []).some((p) => p.url && norm(p.url) === norm(url)))) ||
      (platformPostId && rows.find((r) => (r.platforms || []).some((p) => p.url && p.url.includes(platformPostId)))) || null;
  }
  const viewBtn = (row) => row ? el("button", { class: "btn sm view-btn", type: "button", onclick: (e) => { e.stopPropagation(); openPostDetail(row); } }, "▶ " + t("vView")) : null;
  // Which accounts this post goes to, per network (only shown when a network has
  // more than one connected account in Zernio). Saved at once; recorded in Changes.
  function renderTargets(p) {
    const host = $("#accTargets"); if (!host) return;
    const accs = ((state.z || {}).accounts || []).filter((a) => a.active !== false && !a.needsReconnection);
    const cfgAcc = ((state.data && state.data.config) || {}).accounts || {};
    const multi = (p.platforms || []).filter((pf) => accs.filter((a) => a.platform === pf).length > 1);
    host.innerHTML = "";
    if (!multi.length) { host.hidden = true; return; }
    host.hidden = false;
    const locked = ["published", "scheduled"].includes(p.status);
    host.append(el("div", { class: "label" }, t("tgAccounts")));
    multi.forEach((pf) => {
      const mine = accs.filter((a) => a.platform === pf);
      const chosen = ((p.targets || {})[pf] || []).length ? p.targets[pf] : [(cfgAcc[pf] || {}).id].filter(Boolean);
      const row = el("div", { class: "tg-row" }, el("b", {}, NET_NAME[pf] || pf));
      mine.forEach((a) => {
        const cb = el("input", { type: "checkbox", disabled: locked ? "" : null }); cb.checked = chosen.includes(a.id);
        cb.addEventListener("change", async () => {
          const next = mine.filter((x) => x.id === a.id ? cb.checked : chosen.includes(x.id)).map((x) => x.id);
          if (!next.length) { cb.checked = true; toast(t("tgOne")); return; }
          try { await post("/api/plan", { op: "targets", targets: { [pf]: next } }); toast(t("tgSaved")); lastSig = ""; load(false); }
          catch (e) { cb.checked = !cb.checked; toast(e.message); }
        });
        row.append(el("label", { class: "tg-acc" }, cb, el("span", {}, handle(a.username || "?")),
          a.followers != null ? el("small", {}, fmt(a.followers)) : null));
      });
      host.append(row);
    });
    host.append(el("small", { class: "hint" }, t(locked ? "tgLocked" : "tgHint")));
  }
  function postViewer(r) {
    const items = viewerItems(r);
    if (!items.length) return thumbEl(r, true);
    let i = 0;
    const stage = el("div", { class: "pv-stage" });
    const count = el("span", { class: "pv-count mono" });
    const dots = el("div", { class: "pv-dots" });
    const rtl = () => document.documentElement.dir === "rtl";
    const show = (n) => {
      stage.querySelectorAll("video").forEach((v) => v.pause());
      i = (n + items.length) % items.length;
      const m = items[i];
      stage.innerHTML = "";
      let node;
      const fail = () => { node.remove(); stage.append(el("div", { class: "pv-none" }, t("vNoMedia"))); };
      if (m.type === "video") {
        node = el("video", { src: m.url, controls: true, playsinline: true, preload: "auto", poster: m.thumb || null });
        node.muted = false; node.volume = 1;
        node.addEventListener("volumechange", () => { if (!node.muted) stage.classList.remove("needs-sound"); });
      }
      else if (m.type === "document") node = el("div", { class: "pv-doc" }, el("iframe", { src: m.url, title: "PDF" }),
        el("a", { class: "btn", href: m.url, target: "_blank", rel: "noopener" }, t("vOpenDoc") + " ↗"));
      else node = el("img", { src: m.url, alt: "", referrerpolicy: "no-referrer" });
      if (node.tagName === "IMG" || node.tagName === "VIDEO") node.addEventListener("error", () => {
        if (m.thumb && node.src !== m.thumb && node.tagName === "IMG") node.src = m.thumb; else fail(); });
      stage.classList.toggle("vid", m.type === "video");
      stage.append(node);
      count.textContent = items.length > 1 ? `${i + 1} / ${items.length}` : "";
      dots.querySelectorAll("button").forEach((d, k) => d.classList.toggle("on", k === i));
    };
    const box = el("div", { class: "pv" }, stage);
    if (items.length > 1) {
      items.forEach((m, k) => dots.append(el("button", { type: "button", "aria-label": `${k + 1}`, onclick: () => show(k) })));
      box.append(
        el("button", { class: "pv-nav prev", type: "button", "aria-label": t("vPrev"), title: t("vPrev"), onclick: () => show(i - 1) }, "‹"),
        el("button", { class: "pv-nav next", type: "button", "aria-label": t("vNext"), title: t("vNext"), onclick: () => show(i + 1) }, "›"));
    }
    const bar = el("div", { class: "pv-bar" }, count, items.length > 1 ? dots : el("span"),
      el("button", { class: "btn icon-btn", type: "button", title: t("vFull"), "aria-label": t("vFull"),
        html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
        onclick: () => (document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen && box.requestFullscreen()) }));
    let x0 = null;
    stage.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
    stage.addEventListener("pointerup", (e) => {
      if (x0 == null || items.length < 2) return; const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) show(i + ((dx < 0) !== rtl() ? 1 : -1));
    });
    curViewer = { step: (d) => items.length > 1 && show(i + (rtl() ? -d : d)) };
    show(0);
    return el("div", { class: "pv-wrap" }, box, bar);
  }
  document.addEventListener("keydown", (e) => {
    if (modal.open !== "zpost" || !curViewer || /INPUT|TEXTAREA/.test((e.target || {}).tagName || "")) return;
    if (e.key === "ArrowRight") { e.preventDefault(); curViewer.step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); curViewer.step(-1); }
  });
  // play a post's video with sound; if the browser blocks it, one big button does it
  function playWithSound(v) {
    if (!v) return;
    v.muted = false; v.volume = 1;
    const st = v.closest(".pv-stage");
    const btn = () => {
      if (!st || st.querySelector(".pv-sound")) return;
      st.append(el("button", { class: "pv-sound", type: "button", onclick: (e) => { e.currentTarget.remove(); v.muted = false; v.volume = 1; v.currentTime = 0; v.play().catch(() => {}); } },
        el("i", { "aria-hidden": "true" }), t("pdPlay")));
    };
    v.play().then(() => { if (v.muted) btn(); }).catch(btn);
  }
  function openPostDetail(r, opt) {
    const build = (body) => {
      const pollLeft = r.li && !(r.items || []).length && !r.media;     // a text poll/repost: the poll is the picture
      setTimeout(() => { const md = $("#modal .modal"); if (md) md.classList.add("wide"); });
      body.append(el("div", { class: "zdetail" }, pollLeft ? liPostedCard(r) : postViewer(r),
        el("div", {}, el("div", { class: "zrow-head" }, badge(r.status), kindChip(r),
            el("span", { class: "label" }, r.local ? t("zLocalHint") : r.outside ? t("zOutside") : (r.fromSkill ? t("zFromSkill") : t("zFromZernio")))),
          el("div", { class: "zfullcap", style: "unicode-bidi:plaintext" }, r.caption || "—"),
          r.li && !pollLeft ? liPostedCard(r) : null,
          (r.scheduledFor || (r.platforms || [])[0]) ? el("p", { class: "hint" }, r.scheduledFor ? t("scheduled") + " " + dt(r.scheduledFor) : "") : null)));
      const plats = el("div", { class: "zplats" });
      (r.platforms || []).forEach((p) => plats.append(el("div", { class: "zplat" }, el("b", {}, p.platform), badge(p.status),
        p.account ? el("small", {}, "@" + p.account) : null, p.trial ? el("small", { class: "conf medium" }, t("trialShort")) : null,
        p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener" }, t("openPost") + " ↗") : null,
        p.error ? el("div", { class: "zerr" }, (p.errorCategory ? p.errorCategory + ": " : "") + p.error) : null)));
      body.append(plats);
      const ps_ = postStats(r); if (ps_) body.append(ps_);
      if (opt && opt.play) setTimeout(() => playWithSound($("#modalBody .pv video")), 300);
      const acts = el("div", { class: "actions" });
      if (r.local || PENDING.includes(r.status) || r.status === "published")
        acts.append(el("button", { class: "btn danger-ghost cancel-btn", type: "button", onclick: () => openCancel(r) },
          r.local ? t("cDelDraft") : r.status === "published" ? t("cRemoveBtn") + "…" : t("cCancelBtn") + "…"));
      const future = r.scheduledFor && Date.parse(r.scheduledFor) > Date.now();
      if (future && (r.local ? r.planId : ZEDIT.includes(r.status) && !r.outside)) {
        acts.append(el("button", { class: "btn", type: "button", onclick: () => openReschedule({ ...r, at: r.scheduledFor, row: r }) }, "⇄ " + t("pdMove")));
        if (!r.local) acts.append(el("button", { class: "btn", type: "button", onclick: () => openEditCaption(r) }, "✎ " + t("pdEdit")));
      }
      if (!r.local && ["failed", "partial"].includes(r.status)) acts.append(el("button", { class: "btn", type: "button",
        onclick: () => closeModal(() => sendNote(`Post ${r.id} ${r.status} in Zernio. Explain the error and help me fix and retry it.`)) }, t("zAskFix")));
      if (r.planId) acts.append(el("button", { class: "btn on", type: "button", onclick: () => closeModal(async () => {
        try { await post("/api/plan", { op: "select", id: r.planId }); lastSig = ""; await load(false); go("post"); } catch (e) { toast(e.message); } }) }, r.local ? t("zContinue") : t("zOpenPlan")));
      if (!r.outside && (r.local || ZEDIT.includes(r.status) || ["published", "partial"].includes(r.status)))
        acts.append(el("button", { class: "btn nw-btn", type: "button", onclick: () => openNetEdit(r) }, "⇆ " + t("nwBtn")));
      acts.append(miniBtn(r, r.scheduledFor));
      if (trialAble(r)) acts.append(el("button", { class: "btn tr-open", type: "button", onclick: () => openTrials(r.local ? r.planId : r.id) }, "🧪 " + t("trBtnOne")));
      if (storyAble(r)) acts.append(el("button", { class: "btn st-btn", type: "button", onclick: () => openStory(r) }, "⭕ " + t("stBtn")));
      acts.append(el("button", { class: "btn cp-btn", type: "button", onclick: () => closeModal(() => { copyPost(r); go("plan"); }) }, "⧉ " + t("cpCopy")));
      acts.append(el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close")));
      body.append(acts);
    };
    modal.open ? closeModal(() => showModal("zpost", build)) : showModal("zpost", build);
  }
  function renderPosts() {
    const z = state.z || {};
    const rows = postRows();
    // account strip
    const acc = $("#zAccounts"); acc.innerHTML = "";
    if (!z.ok) acc.append(el("p", { class: "empty" }, z.error || t("zernioOff")));
    (z.accounts || []).forEach((a) => acc.append(el("div", { class: "aud-z" + (a.needsReconnection || a.active === false ? " warnz" : " same") },
      el("b", {}, a.platform), el("span", {}, "@" + (a.username || "")),
      el("small", {}, (a.needsReconnection || a.active === false) ? t("reconnect") : (a.followers != null ? fmt(a.followers) + " " + t("followers") : t("connected"))),
      a.followersUpdated && Date.parse(a.followersUpdated) ? el("small", { class: "fol-fresh" }, t("folFresh").replace("{t}", ago(Date.parse(a.followersUpdated) / 1000))) : null)));
    acc.append(el("button", { class: "aud-z add-acc", type: "button", onclick: openConnectChooser }, el("b", {}, "+"), el("span", {}, t("accConnectShort"))));
    $("#zSynced").textContent = z.synced_at ? t("synced") + " " + ago(z.synced_at) : "";
    // counts
    const count = (f) => rows.filter(f).length;
    const groups = [
      ["all", t("zAll"), () => true],
      ["local", t("zNotUploaded"), (r) => r.local],
      ["scheduled", t("stScheduled"), (r) => ["scheduled", "publishing"].includes(r.status)],
      ["published", t("stPublished"), (r) => r.status === "published"],
      ["attention", t("zAttention"), (r) => ["failed", "partial"].includes(r.status) || (r.platforms || []).some((p) => p.status === "failed")],
      ["draft", t("stDraft"), (r) => ["draft", "cancelled"].includes(r.status)],
    ];
    const cnt = $("#zCounts"); cnt.innerHTML = "";
    groups.slice(1).forEach(([k, label, f]) => cnt.append(el("div", { class: "zcount " + k }, el("b", {}, count(f)), el("span", {}, label))));
    const seg = $("#zFilter"); seg.innerHTML = "";
    const asProfile = state.zview === "profile";       // your live posts as people see them: no status filters, no sort
    if (!asProfile) groups.forEach(([k, label, f]) => seg.append(el("button", { class: "btn" + (state.zfilter === k ? " on" : ""), type: "button", onclick: () => { state.zfilter = k; renderPosts(); } }, `${label} · ${count(f)}`)));
    const setView_ = (v) => { state.zview = v; try { localStorage.setItem("bps.zview", v); } catch (e) {} renderPosts(); };
    seg.append(el("span", { class: "seg zview", role: "group", "aria-label": t("zViewLabel") },
      el("button", { class: "btn" + (state.zview === "grid" ? " on" : ""), type: "button", title: t("zGrid"), "aria-pressed": String(state.zview === "grid"), onclick: () => setView_("grid") }, "▦ " + t("zGrid")),
      el("button", { class: "btn" + (state.zview === "list" ? " on" : ""), type: "button", title: t("zList"), "aria-pressed": String(state.zview === "list"), onclick: () => setView_("list") }, "☰ " + t("zList")),
      el("button", { class: "btn zview-profile" + (asProfile ? " on" : ""), type: "button", "aria-pressed": String(asProfile), onclick: () => setView_("profile") }, "👤 " + t("pfTab"))));
    if (asProfile) { const ab = $("#zAccFilter"); if (ab) ab.innerHTML = ""; renderProfile(); return; }
    { const old = $("#zList .pf"); if (old) old.remove(); }
    const setSort_ = (k, v) => { state[k] = v; try { localStorage.setItem("bps." + k, v); } catch (e) {} renderPosts(); };
    seg.append(el("span", { class: "seg zsort", role: "group", "aria-label": t("zSortLabel"), title: t("zSortTip") },
      el("span", { class: "label" }, t("zSortLabel")),
      el("button", { class: "btn zsort-post" + (state.zsort === "post" ? " on" : ""), type: "button", "aria-pressed": String(state.zsort === "post"), onclick: () => setSort_("zsort", "post") }, "📅 " + t("zSortPost")),
      el("button", { class: "btn zsort-created" + (state.zsort === "created" ? " on" : ""), type: "button", "aria-pressed": String(state.zsort === "created"), onclick: () => setSort_("zsort", "created") }, "🆕 " + t("zSortCreated")),
      el("button", { class: "btn zdir", type: "button", title: state.zdir === "desc" ? t("zNewest") : t("zOldest"), onclick: () => setSort_("zdir", state.zdir === "desc" ? "asc" : "desc") },
        state.zdir === "desc" ? "↓ " + t("zNewest") : "↑ " + t("zOldest"))));
    // list
    // account / network filter (for many connected accounts)
    const accKey = (p) => p.platform + ":" + (p.account || "");
    const accs = {};
    rows.forEach((r) => (r.platforms || []).forEach((p) => { const k = accKey(p); accs[k] = accs[k] || { p, n: 0 }; accs[k].n++; }));
    let accBar = $("#zAccFilter");
    if (!accBar) { accBar = el("div", { id: "zAccFilter", class: "zaccfilter" }); $("#zFilter").after(accBar); }
    accBar.innerHTML = "";
    state.zacc = state.zacc || "all";
    if (Object.keys(accs).length > 1 || state.zacc !== "all") {
      accBar.append(el("span", { class: "label" }, t("zAccounts")),
        el("button", { class: "btn" + (state.zacc === "all" ? " on" : ""), type: "button", onclick: () => { state.zacc = "all"; renderPosts(); } }, t("zAllAccounts")));
      Object.entries(accs).forEach(([k, v]) => accBar.append(el("button", { class: "btn" + (state.zacc === k ? " on" : ""), type: "button", onclick: () => { state.zacc = k; renderPosts(); } },
        netTag(v.p), " · " + v.n)));
    }
    const list = $("#zList"); list.innerHTML = "";
    const f0 = (groups.find((g) => g[0] === state.zfilter) || groups[0])[2];
    const f = (r) => f0(r) && (state.zacc === "all" || (r.platforms || []).some((p) => accKey(p) === state.zacc));
    const shown = sortPosts(rows.filter(f), state.zsort, state.zdir);
    // the date each card shows follows the sort: when it goes out, or when it was made
    const shownWhen = (r) => {
      if (state.zsort === "created") { const c = postCreated(r); return c ? { text: t("zCreatedOn") + " · " + dtFull(c), full: dtFull(c) } : null; }
      const w = r.status === "published" ? (r.platforms || []).map((p) => p.publishedAt).filter(Boolean).sort()[0] : r.scheduledFor;
      return w ? { text: dtFull(w), full: dtFull(w) } : null;
    };
    list.classList.toggle("zgrid", state.zview === "grid");
    if (!shown.length) list.append(el("p", { class: "empty" }, t("zNone")));
    if (state.zview === "grid") {
      shown.forEach((r) => {
        const when = shownWhen(r);
        const vid = viewerItems(r).some((m) => m.type === "video");
        const card = el("button", { class: "ztile" + (vid ? " has-vid" : ""), type: "button", title: (r.caption || "").split("\n")[0], "data-rid": r.id },
          thumbEl(r),
          vid ? el("span", { class: "ztile-play", "aria-hidden": "true" }, el("i")) : null,
          el("span", { class: "ztile-badge" }, badge(r.status), isTrial(r) ? el("span", { class: "zbadge trial-chip" }, "🧪 " + t("trialShort")) : null),
          el("span", { class: "ztile-body" },
            el("span", { class: "zcap2", style: "unicode-bidi:plaintext" }, (r.caption || "").split("\n")[0] || "—"),
            el("span", { class: "ztile-meta" }, netStack(r),
              when ? el("span", { class: "ztile-when", title: when.full }, when.text) : null)));
        if (r.outside) card.classList.add("outside");
        if ((r.platforms || []).some((p) => p.status === "failed")) card.classList.add("has-err");
        card.addEventListener("click", () => openPostDetail(r, { play: vid }));
        list.append(card);
      });
      return;
    }
    shown.forEach((r) => {
      const when = shownWhen(r);
      const plats = el("div", { class: "zplats" });
      (r.platforms || []).forEach((p) => plats.append(el("div", { class: "zplat" },
        el("b", {}, p.platform), badge(p.status),
        p.account ? el("small", {}, "@" + p.account) : null,
        p.trial ? el("small", { class: "conf medium" }, t("trialShort")) : null,
        p.url ? el("a", { href: p.url, target: "_blank", rel: "noopener" }, t("openPost") + " ↗") : null,
        p.error ? el("div", { class: "zerr" }, (p.errorCategory ? p.errorCategory + ": " : "") + p.error) : null)));
      const actions = el("div", { class: "row2" });
      if (r.planId) actions.append(el("button", { class: "btn" + (r.local ? " on" : ""), type: "button", onclick: async () => {
        try { await post("/api/plan", { op: "select", id: r.planId }); lastSig = ""; await load(false); go("post"); } catch (e) { toast(e.message); } } }, r.local ? t("zContinue") : t("zOpenPlan")));
      if (!r.local && (r.status === "failed" || r.status === "partial")) actions.append(el("button", { class: "btn", type: "button",
        onclick: () => sendNote(`Post ${r.id} ${r.status} in Zernio. Explain the error and help me fix and retry it.`) }, t("zAskFix")));
      list.append(el("div", { class: "zrow card", "data-rid": r.id },
        el("div", { class: "zrow-head" }, el("div", { class: "zrow-thumb" }, thumbEl(r)), badge(r.status), kindChip(r), isTrial(r) ? el("span", { class: "zbadge trial-chip" }, "🧪 " + t("trialShort")) : null,
          el("span", { class: "label" }, r.local ? t("zLocalHint") : r.outside ? t("zOutside") : (r.fromSkill ? t("zFromSkill") : t("zFromZernio"))),
          netStack(r), when ? el("span", { class: "zwhen", title: when.full }, when.text) : null),
        el("div", { class: "zcap", style: "unicode-bidi:plaintext" }, (r.caption || "").split("\n")[0] || "—"),
        plats, actions));
    });
  }
  $("#zRefresh").addEventListener("click", async () => {
    const b = $("#zRefresh"); b.disabled = true; b.textContent = t("zRefreshing");
    try { const r = await fetch("/api/zernio?force=1", { cache: "no-store" }); state.z = await r.json(); lastZSig = ""; lastSig = ""; await load(false); renderAll(); toast(t("zUpdated")); }
    catch (e) { toast(String(e)); }
    b.disabled = false; b.textContent = t("zRefresh");
  });

  /* ---------- connect social accounts (Zernio OAuth; approve on the network's own site) ---------- */
  const NET_NAME = { instagram: "Instagram", linkedin: "LinkedIn", facebook: "Facebook", threads: "Threads", twitter: "X (Twitter)",
    tiktok: "TikTok", snapchat: "Snapchat", youtube: "YouTube", pinterest: "Pinterest", bluesky: "Bluesky" };
  function renderAccountsCard(host) {
    host.innerHTML = "";
    const cfg = (state.data && state.data.config) || {};
    const conn = cfg.connectable || ["instagram", "linkedin"], soon = cfg.comingSoon || [];
    const accounts = (state.z && state.z.accounts) || [];
    conn.forEach((p) => {
      const mine = accounts.filter((a) => a.platform === p);
      const row = el("div", { class: "acc-row" }, el("span", { class: "net-big n-" + p }, NET[p] || p), el("div", { class: "acc-main" }, el("b", {}, NET_NAME[p] || p),
        mine.length ? el("span", {}, mine.map((a) => "@" + (a.username || "") + (a.needsReconnection || a.active === false ? " · " + t("reconnect") : "")).join(", "))
                    : el("span", { class: "hint" }, t("accNotConnected"))));
      const needs = mine.some((a) => a.needsReconnection || a.active === false);
      row.append(el("button", { class: "btn" + (!mine.length || needs ? " on" : ""), type: "button", onclick: () => startConnect(p) },
        !mine.length ? t("accConnect") : needs ? t("accReconnect") : "+ " + t("accAddAnother")));
      host.append(row);
    });
    const lim = accLimit();
    if (lim) host.prepend(el("div", { class: "acc-limit" }, el("span", {}, lim.max ? t("accLimUsed").replace("{u}", accounts.length).replace("{n}", lim.max) : t("accLimTitleAny")),
      el("button", { class: "btn sm", type: "button", onclick: () => showAccLimit(null, { max: lim.max, used: accounts.length }) }, t("accLimInfo"))));
    if (soon.length) host.append(el("div", { class: "acc-soon" }, el("span", { class: "label" }, t("accSoon")),
      ...soon.map((p) => el("span", { class: "chip" }, NET_NAME[p] || p))));
    if (!(state.z && state.z.ok)) host.append(el("p", { class: "hint" }, t("zernioOff")));
  }
  function openConnectChooser() {
    const build = (body) => {
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("accKicker")), el("h2", { id: "mTitle" }, t("accTitle")),
        el("p", { class: "ctx" }, t("accHint")));
      const box = el("div", {}); renderAccountsCard(box); body.append(box,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close"))));
    };
    modal.open ? closeModal(() => showModal("connect", build)) : showModal("connect", build);
  }
  let connectPoll = 0;
  // Zernio's own account limit (its 402 "add a payment method"), remembered by the server after the first refusal.
  // Shown only while the connected count is still at or over it (adding a payment method lifts it).
  function accLimit() {
    const lim = state.data && state.data.config && state.data.config.accountLimit;
    const n = ((state.z && state.z.accounts) || []).length;
    return lim && (lim.max == null || n >= lim.max) ? lim : null;
  }
  function showAccLimit(platform, info) {
    const n = info && info.max, u = info && info.used;
    const build = (body) => {
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("accKicker")),
        el("h2", { id: "mTitle" }, n ? t("accLimTitle").replace("{n}", n) : t("accLimTitleAny")),
        n && u != null ? el("p", { class: "acc-limit" }, t("accLimUsed").replace("{u}", u).replace("{n}", n)) : "",
        el("p", { class: "ctx" }, t("accLimWhy").replace("{n}", n || "2")), el("p", { class: "hint" }, t("accLimHow")),
        el("div", { class: "actions" },
          el("a", { class: "btn on acc-lim-open", href: "https://zernio.com", target: "_blank", rel: "noopener" }, t("accLimOpen")),
          platform ? el("button", { class: "btn acc-lim-retry", type: "button", onclick: () => startConnect(platform, true) }, t("accLimRetry")) : "",
          el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close"))));
    };
    modal.open ? closeModal(() => showModal("acclimit", build)) : showModal("acclimit", build);
  }
  async function startConnect(platform, retry) {
    const accounts = (state.z && state.z.accounts) || [];
    const fix = accounts.some((a) => a.platform === platform && (a.needsReconnection || a.active === false));
    const lim = accLimit();
    if (lim && !retry && !fix) return showAccLimit(platform, { max: lim.max, used: accounts.length });   // known: say why first
    const win = window.open("about:blank", "_blank");            // open now (inside the click) so it isn't blocked
    let r;
    try { r = await post("/api/connect", { platform }); }
    catch (e) {
      if (win) win.close();
      if (e.data && e.data.code === "account_limit") {
        if (state.data && state.data.config) state.data.config.accountLimit = { max: e.data.max, at: Date.now() / 1000 };
        return showAccLimit(platform, e.data);
      }
      toast(e.message); return;
    }
    if (win) win.location.href = r.authUrl; else window.location.assign(r.authUrl);
    const build = (body) => {
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("accKicker")),
        el("h2", { id: "mTitle" }, t("accWaiting").replace("{n}", NET_NAME[platform] || platform)),
        el("ol", { class: "pub-steps" }, el("li", { class: "done" }, el("i"), el("span", {}, t("accW1"))),
          el("li", { class: "on" }, el("i"), el("span", {}, t("accW2").replace("{n}", NET_NAME[platform] || platform))),
          el("li", {}, el("i"), el("span", {}, t("accW3")))),
        el("p", { class: "hint" }, t("accPrivacy")),
        el("div", { class: "actions" },
          el("a", { class: "btn", href: r.authUrl, target: "_blank", rel: "noopener" }, t("accOpenAgain") + " ↗"),
          el("button", { class: "btn", type: "button", onclick: () => { clearInterval(connectPoll); closeModal(renderQuestion); } }, t("cancel"))));
    };
    modal.open ? closeModal(() => showModal("connecting", build)) : showModal("connecting", build);
    clearInterval(connectPoll);
    const t0 = Date.now();
    const check = async () => {
      if (Date.now() - t0 > 10 * 60000) { clearInterval(connectPoll); return; }
      try {
        const a = await fetch("/api/accounts", { cache: "no-store" }).then((x) => x.json());
        if (a.new && a.new.length) {
          clearInterval(connectPoll);
          const n = a.new[0];
          if (modal.open === "connecting") closeModal(() => toast(t("accDone").replace("{a}", (NET_NAME[n.platform] || n.platform) + " @" + (n.username || ""))));
          else toast(t("accDone").replace("{a}", (NET_NAME[n.platform] || n.platform) + " @" + (n.username || "")));
          lastSig = ""; lastZSig = "";
          const z = await fetch("/api/zernio?force=1", { cache: "no-store" }).then((x) => x.json()); state.z = z; await load(false); renderAll();
        }
      } catch (e) {}
    };
    connectPoll = setInterval(check, 3000);
    addEventListener("message", (e) => { if (e.origin === location.origin && e.data && e.data.bps === "connected") check(); }, { once: true });
  }

  /* ---------- Create image (OpenAI gpt-image): describe → optional guide pictures → Create ---------- */
  document.addEventListener("paste", (e) => {
    if (modal.open !== "image" || !IMG.st || !IMG.st.hasKey) return;
    const files = [...(e.clipboardData && e.clipboardData.files || [])].filter((f) => f.type.startsWith("image/"));
    if (files.length) { e.preventDefault(); addRefFiles(files); }
  });
  const put = (parent, ...kids) => parent.append(...kids.flat().filter((k) => k != null && k !== false));
  const IMG = { engine: (() => { try { return localStorage.getItem("bps.imgEngine") || "openai"; } catch (e) { return "openai"; } })(), clAsked: 0, clEdit: "", mdBusy: false,
    st: null, prompt: "", refs: [], edit: "", marks: [], maskOn: true, tool: "mark", brush: .06, forNP: false, shape: null, quality: null, n: null, nMode: null, kind: null, nRun: 1, sel: [], selOn: false, proj: null, model: null, busy: false, t0: 0, last: [], err: "", askedAt: 0, note: "" };
  async function imgApi(body) {
    let r, j = {};
    try { r = body ? await fetch("/api/images", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) })
                   : await fetch("/api/images", { cache: "no-store" }); }
    catch (e) { throw new Error(t("keyNoServer")); }
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
    return j;
  }
  const imgUrl = (g) => "/img?id=" + encodeURIComponent(g.id) + (g.v ? "&v=" + g.v : "");
  const refUrl = (p) => "/img?p=" + encodeURIComponent(p);
  async function imgRefresh() { IMG.st = await imgApi(); return IMG.st; }

  async function openImage(preset) {
    try { await imgRefresh(); } catch (e) { toast(e.message); return; }
    IMG.forNP = !!(preset && preset.forNP);
    const s = IMG.st.settings;
    IMG.shape = IMG.shape || s.shape; IMG.quality = IMG.quality || s.quality; IMG.n = IMG.n || s.n; IMG.model = IMG.model || s.model;
    IMG.nMode = IMG.nMode || s.nMode || "fixed"; IMG.kind = IMG.kind || s.kind || "single";
    if (preset && preset.refs) IMG.refs = [...new Set([...IMG.refs, ...preset.refs])].slice(0, IMG.st.maxRefs);
    const cl = IMG.st.claude;                 // a Claude design still on its way: keep waiting for it
    if (cl && cl.status === "asked" && !IMG.clAsked) { IMG.clAsked = cl.ts - 1; pollClaude(); }
    const build = (body) => drawImage(body);
    if (modal.open && modal.open !== "image") closeModal(() => showModal("image", build));
    else { modal.open = null; showModal("image", build); }
    $("#modal .modal").classList.add("wide");
  }
  function redrawImage() { if (modal.open === "image") { const b = $("#modalBody"); const keep = b.scrollTop; b.innerHTML = ""; drawImage(b); b.scrollTop = keep; } }

  function seg(opts, cur, onPick, cls) {
    return el("div", { class: "seg " + (cls || ""), role: "group" }, ...opts.map(([v, lbl]) =>
      el("button", { class: "btn" + (v === cur ? " on" : ""), type: "button", "aria-pressed": String(v === cur), onclick: () => onPick(v) }, lbl)));
  }

  /* ---------- how many: any number, PIX's pick, or what the prompt says; one image or a carousel ---------- */
  const NUM_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
    fifteen: 15, twenty: 20, "واحدة": 1, "واحد": 1, "وحدة": 1, "اثنتين": 2, "اثنين": 2, "ثنتين": 2, "ثلاثة": 3, "ثلاث": 3, "أربعة": 4, "اربعة": 4,
    "أربع": 4, "اربع": 4, "خمسة": 5, "خمس": 5, "ستة": 6, "ست": 6, "سبعة": 7, "سبع": 7, "ثمانية": 8, "ثماني": 8, "ثمان": 8, "تسعة": 9, "تسع": 9, "عشرة": 10, "عشر": 10 };
  const COUNT_NOUNS = "images|image|pictures|picture|photos|photo|pics|slides|slide|versions|version|variations|variation|variants|designs|design|covers|cover|cards|card|options|frames|thumbnails|posters|illustrations|شرائح|شريحة|سلايدات|سلايد|صورة|صوره|صور|نسخة|نسخ|تصاميم|تصميم|كفرات|بطاقات|بطاقة|خيارات|أغلفة|اغلفة";
  const SLIDE_MARK = /^\s*[#*>\-\s]*(?:slide|شريحة|سلايد|الشريحة|السلايد)\s*[0-9٠-٩]{1,2}\s*[:：.\-–—)]/gim;
  // the number the prompt asks for ("6 slides", "خمس صور", or a "Slide 1: … Slide 2: …" list); 0 = none
  function countInPrompt(text, max) {
    const s = String(text || "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
    const marks = (s.match(SLIDE_MARK) || []).length;
    if (marks >= 2) return Math.min(max, marks);
    const words = Object.keys(NUM_WORDS).sort((a, b) => b.length - a.length).join("|");
    const m = s.match(new RegExp("(?:^|[^\\w\\u0600-\\u06FF])(\\d{1,3}|" + words + ")\\s+(?:(?:new|different|separate|square|tall|wide|story|carousel|instagram|linkedin)\\s+)?(?:" + COUNT_NOUNS + ")(?![\\w\\u0600-\\u06FF])", "i"));
    if (!m) return 0;
    const n = /^\d+$/.test(m[1]) ? +m[1] : NUM_WORDS[m[1].toLowerCase()] || 0;
    return n ? Math.max(1, Math.min(max, n)) : 0;
  }
  // what will be asked for: { n, why }; n = 0 means "PIX decides" (PIX designs only)
  function imgCount(claude) {
    const max = (IMG.st && IMG.st.maxN) || 20, car = IMG.kind === "carousel" && !IMG.edit;
    const found = countInPrompt(IMG.prompt, max), unit = (k) => t(car ? "nSlides" : "nImages").replace("{n}", k);
    if (IMG.nMode === "prompt" && !IMG.edit) return found ? { n: found, why: t("nFound").replace("{x}", unit(found)) } : { n: 1, why: t("nNotFound") };
    if (IMG.nMode === "auto" && !IMG.edit) {
      if (claude) return { n: 0, why: t(car ? "nPixSlides" : "nPixImages").replace("{max}", max) };
      if (found) return { n: found, why: t("nRecFound").replace("{x}", unit(found)) };
      const n = car ? 5 : ({ draft: 4, standard: 2, best: 1 }[IMG.quality] || 2);
      return { n, why: t(car ? "nRecCar" : "nRecQ_" + IMG.quality).replace("{x}", unit(n)) };
    }
    return { n: Math.max(1, Math.min(max, +IMG.n || 1)), why: "" };
  }
  function kindControl() {
    return [el("label", { class: "label" }, t("imgKind")),
      seg([["single", "◻ " + t("kindSingle")], ["carousel", "▦ " + t("kindCarousel")]], IMG.kind, (v) => { IMG.kind = v; redrawImage(); }, "img-kind")];
  }
  function countControl(claude) {
    const max = (IMG.st && IMG.st.maxN) || 20, mode = IMG.edit ? "fixed" : IMG.nMode || "fixed";
    const cur = mode !== "fixed" ? mode : [1, 2, 4].includes(+IMG.n) && !IMG.nCustom ? +IMG.n : "custom";
    const pick = (v) => {
      if (v === "prompt" || v === "auto") IMG.nMode = v;
      else { IMG.nMode = "fixed"; IMG.nCustom = v === "custom"; if (v !== "custom") IMG.n = v; else if ([1, 2, 4].includes(+IMG.n)) IMG.n = Math.min(max, IMG.kind === "carousel" ? 6 : 3); }
      redrawImage();
    };
    const set = (v) => { IMG.n = Math.max(1, Math.min(max, parseInt(v, 10) || 1)); IMG.nCustom = true; redrawImage(); };
    const num = el("input", { type: "number", min: "1", max: String(max), step: "1", value: String(IMG.n), class: "img-n-input", "aria-label": t("nCustom") });
    num.addEventListener("change", () => set(num.value));
    num.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); set(num.value); } });
    const r = imgCount(claude), opts = [[1, "1"], [2, "2"], [4, "4"], ["custom", t("nCustomBtn")]];
    if (!IMG.edit) opts.push(["prompt", "❝ " + t("nPromptBtn")], ["auto", "✨ " + t("nAutoBtn")]);
    return [el("label", { class: "label img-n-lbl" }, t(IMG.kind === "carousel" && !IMG.edit ? "imgCountSlides" : IMG.edit ? "imgCountVersions" : "imgCountTries")),
      el("div", { class: "img-count" }, seg(opts, cur, pick, "img-nseg"),
        cur === "custom" ? el("div", { class: "img-n-wrap" },
          el("button", { class: "btn sm", type: "button", "aria-label": "−", onclick: () => set(+IMG.n - 1) }, "−"), num,
          el("button", { class: "btn sm", type: "button", "aria-label": "+", onclick: () => set(+IMG.n + 1) }, "+"),
          el("span", { class: "hint" }, t("nMax").replace("{max}", max))) : null,
        el("p", { class: "hint img-n-why" }, r.why),
        !claude && r.n > 4 ? el("p", { class: "hint img-n-cost" }, t("nCost").replace("{n}", r.n)) : null)];
  }
  function refreshCountHint() {            // typing changes what "from the prompt" finds; update it without a redraw
    const why = $(".img-n-why");
    if (why && (IMG.nMode === "prompt" || IMG.nMode === "auto")) why.textContent = imgCount(IMG.engine === "claude" && !IMG.edit).why;
  }

  function drawImage(body) {
    const st = IMG.st;
    put(body, el("h2", { id: "mTitle" }, t("imgTitle")), el("p", { class: "hint" }, t("imgSub")));
    const claude = IMG.engine === "claude" && !IMG.edit;
    if (!IMG.edit) put(body, imgEngineSwitch());
    if (!st.hasKey && !claude) {
      put(body, el("div", { class: "img-nokey" }, el("b", {}, t("imgNoKey")), el("p", { class: "hint" }, t("imgNoKeyHint") + " " + t("clNoKeyOk")),
        keyForm({ name: "OPENAI_API_KEY", label: "OpenAI API key", known: true, onDone: async (r) => { if (r.saved) { await imgRefresh(); redrawImage(); } } })));
      return;
    }
    if (!claude && !IMG.edit && st.models && (st.models.new || []).length) put(body, imgNewModels());
    const grid = el("div", { class: "img-grid" });
    const left = el("div", { class: "img-form" }), right = el("div", { class: "img-out" });
    grid.append(left, right); put(body, grid);

    // editing one picture: show it on top, the prompt says what changes
    const editIn = el("input", { type: "file", accept: "image/png,image/jpeg,image/webp", hidden: true });
    editIn.addEventListener("change", () => editFromPc(editIn.files[0]));
    const clRow = claude && IMG.clEdit ? st.gallery.find((g) => g.id === IMG.clEdit) : null;
    if (IMG.edit) put(left, annotator());
    else if (claude) { if (clRow) put(left, el("div", { class: "img-claude-wait" }, el("b", {}, t("clEditing")),
        el("div", { class: "orbit-row" }, el("img", { src: imgUrl(clRow), alt: "", style: "width:84px;border-radius:10px" }),
          el("button", { class: "btn sm", type: "button", onclick: () => { IMG.clEdit = ""; redrawImage(); } }, t("clCancelEdit"))))); }
    else put(left, el("div", { class: "row2" }, editIn,
      el("button", { class: "btn sm img-editpc-btn", type: "button", title: t("imgEditHint"), onclick: () => editIn.click() }, "✎ " + t("imgEditPc"))));

    // 1 · describe
    const ta = el("textarea", { rows: "5", class: "img-prompt", placeholder: IMG.edit ? t("imgEditPh") : t("imgPh"), "aria-label": IMG.edit ? t("imgEditStep") : t("imgStep1") });
    ta.value = IMG.prompt;
    ta.addEventListener("input", () => { IMG.prompt = ta.value; refreshCountHint(); });
    ta.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); IMG.engine === "claude" && !IMG.edit ? runClaude() : runImage(); } });
    const sug = st.suggested && st.suggested.ts >= IMG.askedAt && IMG.askedAt ? st.suggested : null;
    if (!IMG.edit) put(left, el("div", { class: "img-step" }, el("span", { class: "n1" }, "1"), el("b", {}, t("imgStep1"))), ta,
      el("div", { class: "row2 img-askrow" },
        el("button", { class: "btn sm", type: "button", onclick: askClaudePrompt }, "✨ " + t("imgAsk")),
        IMG.askedAt && !sug ? el("span", { class: "hint pulse" }, t("imgAsking")) : null),
      sug ? el("div", { class: "img-sug" }, el("div", { class: "label" }, t("imgSuggested")), el("p", {}, sug.text),
        sug.note ? el("p", { class: "hint" }, sug.note) : null,
        el("button", { class: "btn on sm", type: "button", onclick: () => { IMG.prompt = sug.text; IMG.askedAt = 0; redrawImage(); } }, t("imgUseIt"))) : null);

    // 2 · guide pictures
    const fileIn = el("input", { type: "file", accept: "image/png,image/jpeg,image/webp", multiple: true, hidden: true });
    fileIn.addEventListener("change", () => addRefFiles([...fileIn.files]));
    const drop = el("div", { class: "img-drop", tabindex: "0", role: "button", "aria-label": t("imgDrop") },
      IMG.refs.length ? el("div", { class: "img-refs" }, ...IMG.refs.map((p) => el("figure", {},
        el("img", { src: refUrl(p), alt: "", loading: "lazy" }),
        el("button", { class: "x", type: "button", "aria-label": t("remove"), onclick: (e) => { e.stopPropagation(); IMG.refs = IMG.refs.filter((x) => x !== p); redrawImage(); } }, "×"))))
        : el("p", { class: "hint" }, t("imgDrop")));
    drop.addEventListener("click", (e) => { if (e.target === drop || e.target.tagName === "P") fileIn.click(); });
    drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileIn.click(); } });
    drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("over"));
    drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); addRefFiles([...e.dataTransfer.files]); });
    const postImgs = (st.post && st.post.media) || [];
    const pickers = el("div", { class: "row2 img-pickers" },
      el("button", { class: "btn sm", type: "button", onclick: () => fileIn.click() }, "＋ " + t("imgFromPc")),
      postImgs.length ? el("button", { class: "btn sm", type: "button", onclick: () => pickRefs("post") }, t("imgFromPost") + " (" + postImgs.length + ")") : null,
      st.gallery.length ? el("button", { class: "btn sm", type: "button", onclick: () => pickRefs("mine") }, t("imgFromMine") + " (" + st.gallery.length + ")") : null);
    put(left, el("div", { class: "img-step" }, el("span", { class: "n1" }, "2"), el("b", {}, t("imgStep2")),
      el("span", { class: "label" }, IMG.refs.length ? IMG.refs.length + " / " + st.maxRefs : t("jOptional"))), drop, fileIn, pickers);
    if (IMG.picker) put(left, refPicker());

    // 3 · options (plain words; the defaults live in Settings)
    const allModels = [...st.models.main, ...st.models.pinned];
    if (!allModels.includes(IMG.model)) allModels.unshift(IMG.model);
    const sel = el("select", { class: "img-model", "aria-label": t("imgModel") },
      el("optgroup", { label: t("imgModelsMain") }, ...st.models.main.map((m) => el("option", { value: m, selected: m === IMG.model ? "" : null }, m + (m === st.settings.model ? "  ★" : "")))),
      st.models.pinned.length ? el("optgroup", { label: t("imgModelsPinned") }, ...st.models.pinned.map((m) => el("option", { value: m, selected: m === IMG.model ? "" : null }, m))) : null);
    sel.addEventListener("change", () => { IMG.model = sel.value; redrawImage(); });
    const isDefault = IMG.model === st.settings.model && IMG.shape === st.settings.shape && IMG.quality === st.settings.quality && +IMG.n === +st.settings.n
      && IMG.nMode === (st.settings.nMode || "fixed") && IMG.kind === (st.settings.kind || "single");
    if (claude) {
      const cs = st.claudeShapes || { square: [1080, 1080], tall: [1080, 1350], wide: [1920, 1080], story: [1080, 1920] };
      if (!cs[IMG.shape]) IMG.shape = "tall";
      put(left, el("div", { class: "img-step" }, el("span", { class: "n1" }, "3"), el("b", {}, t("imgStep3"))),
        el("div", { class: "img-opts" },
          clRow ? null : el("label", { class: "label" }, t("imgShape")),
          clRow ? null : seg([["square", "■ " + t("shapeSquare")], ["tall", "▮ " + t("shapeTall")], ["wide", "▬ " + t("shapeWide")], ["story", "▯ " + t("shapeStory")]], IMG.shape, (v) => { IMG.shape = v; redrawImage(); }),
          ...(clRow ? [] : kindControl()), ...(clRow ? [] : countControl(true))),
        el("p", { class: "hint img-shapehint" }, t("clShapeHint").replace("{w}", (cs[(clRow && clRow.shape) || IMG.shape] || [])[0]).replace("{h}", (cs[(clRow && clRow.shape) || IMG.shape] || [])[1])));
      const waiting = IMG.clAsked && st.claude && st.claude.status === "asked";
      const go = el("button", { class: "btn on img-go cl-go", type: "button", disabled: waiting ? "" : null, onclick: runClaude },
        waiting ? t("clWaiting") : "✦ " + (clRow ? t("clGoEdit") : t("clGo")));
      put(left, go, IMG.err ? el("div", { class: "key-msg bad" }, "✗ " + IMG.err) : null, el("p", { class: "hint" }, t("imgWhere")));
      if (waiting) put(right, el("div", { class: "img-claude-wait" }, el("div", { class: "orbit-row" }, el("i", { class: "jobs-spin" }), el("b", {}, t("clWaiting"))),
        el("p", { class: "hint" }, t("clWaitHint"))));
      imgResults(right, st);
      return;
    }
    put(left, el("div", { class: "img-step" }, el("span", { class: "n1" }, "3"), el("b", {}, t("imgStep3"))),
      el("div", { class: "img-opts" },
        IMG.edit ? null : el("label", { class: "label" }, t("imgShape")),
        IMG.edit ? null : seg([["square", "■ " + t("shapeSquare")], ["tall", "▮ " + t("shapeTall")], ["wide", "▬ " + t("shapeWide")]], IMG.shape, (v) => { IMG.shape = v; redrawImage(); }),
        el("label", { class: "label" }, t("imgQuality")), seg([["draft", t("qDraft")], ["standard", t("qStandard")], ["best", t("qBest")]], IMG.quality, (v) => { IMG.quality = v; redrawImage(); }),
        ...(IMG.edit ? [] : kindControl()), ...countControl(false),
        el("label", { class: "label" }, t("imgModel")), sel),
      el("p", { class: "hint img-shapehint" }, IMG.edit ? "" : t("shapeHint_" + IMG.shape) + " · ", t("qHint_" + IMG.quality)),
      !isDefault ? el("button", { class: "btn sm ghost", type: "button", onclick: saveImgDefaults }, "★ " + t("imgMakeDefault")) : null,
      modelCheckRow(st));

    // go
    const go = el("button", { class: "btn on img-go", type: "button", disabled: IMG.busy ? "" : null, onclick: runImage },
      IMG.busy ? el("span", { class: "img-timer" }, t("imgMaking")) : IMG.edit ? "✎ " + t("imgEditGo") : (IMG.refs.length ? t("imgGoRefs").replace("{n}", IMG.refs.length) : t("imgGo")));
    put(left, go, IMG.err ? el("div", { class: "key-msg bad" }, "✗ " + IMG.err) : null,
      el("p", { class: "hint" }, t("imgWhere")));
    if (IMG.busy) tickTimer(go);

    imgResults(right, st);
  }
  function imgResults(right, st) {
    if (IMG.proj) put(right, projPanel());
    // results + your images
    if (IMG.busy) put(right, el("div", { class: "img-step" }, el("b", {}, t(IMG.runKind === "carousel" ? "imgMakingCar" : "imgMakingN").replace("{n}", IMG.nRun))),
      el("div", { class: "img-tiles" }, ...Array.from({ length: Math.min(+IMG.nRun || 1, 20) }, () => el("div", { class: "img-tile ghost shape-" + (IMG.edit ? "square" : IMG.shape) }))));
    const set = IMG.last.length > 1 && IMG.last.every((g) => g.set && g.set === IMG.last[0].set)
      ? [...IMG.last].sort((a, b) => (a.slide || 0) - (b.slide || 0)) : null;
    if (set) put(right, el("div", { class: "img-step" }, el("b", {}, t("imgNewCar").replace("{n}", set.length))),
      el("div", { class: "row2 img-car-acts" },
        el("button", { class: "btn on sm img-car-post", type: "button", onclick: () => carouselToPost(set) }, "▦ " + t("imgCarPost").replace("{n}", set.length)),
        el("button", { class: "btn sm img-proj-btn", type: "button", onclick: () => openProject(set.map((g) => g.id), set[0].prompt) }, "💾 " + t("projSaveAll"))),
      el("div", { class: "img-tiles img-car" }, ...set.map((g) => el("div", { class: "img-car-slide" }, el("span", { class: "img-car-n" }, (g.slide || 0) + " / " + set.length), imgTile(g, true, set)))));
    else if (IMG.last.length) put(right, el("div", { class: "img-step" }, el("b", {}, t("imgNew")),
        IMG.last.length > 1 ? el("button", { class: "btn sm img-proj-btn", type: "button", onclick: () => openProject(IMG.last.map((g) => g.id), IMG.last[0].prompt) }, "💾 " + t("projSaveAll")) : null),
      el("div", { class: "img-tiles" }, ...IMG.last.map((g) => imgTile(g, true, IMG.last))));
    if (IMG.last.length && IMG.engine === "claude" && st.claude && st.claude.note && st.claude.status === "ready") put(right, el("p", { class: "img-claude-note" }, st.claude.note));
    const older = IMG.selOn ? st.gallery : st.gallery.filter((g) => !IMG.last.some((x) => x.id === g.id));
    put(right, el("div", { class: "img-step" }, el("b", {}, t("imgMine")), el("span", { class: "label" }, String(st.gallery.length)),
      st.gallery.length ? el("button", { class: "btn sm img-select-btn" + (IMG.selOn ? " on" : ""), type: "button", "aria-pressed": String(IMG.selOn),
        onclick: () => { IMG.selOn = !IMG.selOn; if (!IMG.selOn) IMG.sel = []; redrawImage(); } }, (IMG.selOn ? "✓ " : "☐ ") + t("projSelect")) : null),
      !IMG.selOn && st.gallery.length > 1 ? el("button", { class: "btn sm", type: "button", onclick: () => openNewPost({ pick: "mine" }) }, "▦ " + t("npCarouselFromMine")) : null,
      IMG.selOn ? selBar(st) : null,
      older.length ? el("div", { class: "img-tiles small" }, ...older.slice(0, IMG.selOn ? 120 : 24).map((g) => IMG.selOn ? selTile(g) : imgTile(g, false, older))) : el("p", { class: "hint" }, t("imgNone")));
  }

  /* ---------- edit with marks: pins and areas on the picture, a note each ---------- */
  function startEdit(path) {
    Object.assign(IMG, { edit: path, prompt: "", last: [], marks: [], err: "" });
    redrawImage(); $("#modalBody").scrollTop = 0;
  }
  const pct = (v) => Math.round(v * 100) + "%";
  const bounds = (pts) => { const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; };
  function markWhere(m) {
    if (m.pts) {
      const b = bounds(m.pts);
      return markWhere({ type: "box", ...b }).replace("In the marked area", m.type === "paint" ? "In the painted area" : "Inside the circled area");
    }
    const cx = m.type === "box" ? m.x + m.w / 2 : m.x, cy = m.type === "box" ? m.y + m.h / 2 : m.y;
    const words = (cy < .34 ? "top" : cy > .66 ? "bottom" : "middle") + "-" + (cx < .34 ? "left" : cx > .66 ? "right" : "center");
    return m.type === "box"
      ? `In the marked area ${pct(m.x)}-${pct(m.x + m.w)} from the left and ${pct(m.y)}-${pct(m.y + m.h)} from the top (${words})`
      : `At the marked spot about ${pct(m.x)} from the left and ${pct(m.y)} from the top (${words})`;
  }
  function editRequest() {
    const bad = IMG.marks.findIndex((m) => !m.note.trim());
    if (bad >= 0) return { err: t("annNeedNote").replace("{n}", bad + 1) };
    const gen = IMG.prompt.trim();
    if (!IMG.marks.length && !gen) return { err: t("annNeed") };
    const notes = IMG.marks.map((m, i) => `${i + 1}. ${markWhere(m)}: ${m.note.trim()}`);
    const prompt = (notes.length ? "Make these changes at the marked places:\n" + notes.join("\n") : "") + (gen ? (notes.length ? "\nAlso: " : "") + gen : "");
    return { prompt, notes };
  }
  // the marks as filled shapes on a W×H canvas context (pad grows each shape a little)
  function paintMarks(g, W, H, pad) {
    const r = Math.min(W, H) * .09;
    IMG.marks.forEach((m) => {
      g.beginPath();
      if (m.pts) {
        m.pts.forEach((p, k) => (k ? g.lineTo(p.x * W, p.y * H) : g.moveTo(p.x * W, p.y * H)));
        g.lineCap = g.lineJoin = "round";
        if (m.type === "lasso") { g.closePath(); g.fill(); g.lineWidth = 2 * pad; g.stroke(); }
        else { if (m.pts.length === 1) g.lineTo(m.pts[0].x * W + .1, m.pts[0].y * H); g.lineWidth = m.size * Math.min(W, H) + 2 * pad; g.stroke(); }
        return;
      }
      if (m.type === "box") g.rect(m.x * W - pad, m.y * H - pad, m.w * W + 2 * pad, m.h * H + 2 * pad);
      else g.arc(m.x * W, m.y * H, r + pad, 0, Math.PI * 2);
      g.fill();
    });
  }
  const loadImg = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error("A picture couldn't be read.")); im.src = src; });
  // Guarantee: the edited pixels only inside the marks (soft edge), the original everywhere else.
  async function keepOutside(g) {
    const [orig, edited] = await Promise.all([loadImg(refUrl(IMG.edit)), loadImg(imgUrl(g))]);
    const W = orig.naturalWidth, H = orig.naturalHeight, mn = Math.min(W, H);
    const soft = document.createElement("canvas"); soft.width = W; soft.height = H;
    const sg = soft.getContext("2d");
    sg.filter = `blur(${Math.max(2, Math.round(mn * .008))}px)`;
    sg.fillStyle = sg.strokeStyle = "#fff";
    paintMarks(sg, W, H, mn * .015);
    const ed = document.createElement("canvas"); ed.width = W; ed.height = H;
    const eg = ed.getContext("2d");
    eg.drawImage(edited, 0, 0, W, H);                        // same framing, original size
    eg.globalCompositeOperation = "destination-in"; eg.drawImage(soft, 0, 0);
    const out = document.createElement("canvas"); out.width = W; out.height = H;
    const og = out.getContext("2d");
    og.drawImage(orig, 0, 0); og.drawImage(ed, 0, 0);
    const r = await imgApi({ op: "keep_outside", id: g.id, data: out.toDataURL("image/png") });
    return r.image;
  }
  // OpenAI answers in 3 sizes; send the picture at the nearest one so the
  // answer lines up exactly with the original when it's scaled back
  const EDIT_SIZES = { square: [1024, 1024], tall: [1024, 1536], wide: [1536, 1024] };
  async function editSource() {
    const im = await loadImg(refUrl(IMG.edit));
    const r = im.naturalWidth / im.naturalHeight, shape = r < .83 ? "tall" : r > 1.2 ? "wide" : "square";
    const [W, H] = EDIT_SIZES[shape], c = document.createElement("canvas");
    c.width = W; c.height = H; c.getContext("2d").drawImage(im, 0, 0, W, H);
    const up = await imgApi({ op: "upload", name: "edit-source.png", data: c.toDataURL("image/png") });
    return { path: up.path, shape, W, H };
  }
  // transparent where the marks are = the only places OpenAI may change
  function editMask(size) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => {
        const W = size ? size.W : im.naturalWidth, H = size ? size.H : im.naturalHeight, c = document.createElement("canvas");
        c.width = W; c.height = H;
        const g = c.getContext("2d");
        g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = "destination-out";
        g.fillStyle = g.strokeStyle = "#000";
        paintMarks(g, W, H, Math.min(W, H) * .02);
        res(c.toDataURL("image/png"));
      };
      im.onerror = () => rej(new Error("The picture couldn't be read for the mask."));
      im.src = refUrl(IMG.edit);
    });
  }
  function annotator() {
    const img = el("img", { src: refUrl(IMG.edit), alt: "", draggable: "false" });
    const layer = el("div", { class: "ann-layer" });
    const stage = el("div", { class: "ann-stage", title: t("annHint") }, img, layer);
    const list = el("ol", { class: "ann-list" });
    const wrap = el("div", { class: "ann" });
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "ann-svg"); svg.setAttribute("preserveAspectRatio", "none");
    const dims = () => { const W = img.naturalWidth || 1000, H = img.naturalHeight || 1000; svg.setAttribute("viewBox", `0 0 ${W} ${H}`); return { W, H }; };
    const pathFor = (m, cls) => {
      const { W, H } = dims(), d = m.pts.map((p, k) => (k ? "L" : "M") + (p.x * W).toFixed(1) + " " + (p.y * H).toFixed(1)).join(" ");
      const n = document.createElementNS(NS, "path");
      n.setAttribute("d", d + (m.type === "lasso" ? " Z" : (m.pts.length === 1 ? " l0.1 0" : "")));
      n.setAttribute("class", "ann-path " + m.type + (cls ? " " + cls : ""));
      if (m.type === "paint") n.setAttribute("stroke-width", String(m.size * Math.min(W, H)));
      return n;
    };
    const drawMarks = () => {
      layer.innerHTML = ""; svg.innerHTML = ""; layer.append(svg);
      IMG.marks.forEach((m, i) => {
        const tag = el("button", { class: "ann-n", type: "button", "aria-label": String(i + 1), onclick: (e) => { e.stopPropagation(); focusNote(i); } }, String(i + 1));
        if (m.pts) {
          svg.append(pathFor(m));
          layer.append(el("div", { class: "ann-pin tagonly", style: `left:${pct(m.pts[0].x)};top:${pct(m.pts[0].y)}` }, tag));
          return;
        }
        layer.append(m.type === "box"
          ? el("div", { class: "ann-box", style: `left:${pct(m.x)};top:${pct(m.y)};width:${pct(m.w)};height:${pct(m.h)}` }, tag)
          : el("div", { class: "ann-pin", style: `left:${pct(m.x)};top:${pct(m.y)}` }, tag));
      });
    };
    const focusNote = (i) => { const ta = list.querySelectorAll("textarea")[i]; if (ta) ta.focus(); };
    const drawList = () => {
      list.innerHTML = "";
      if (!IMG.marks.length) list.append(el("li", { class: "hint ann-empty" }, t("annNone")));
      IMG.marks.forEach((m, i) => {
        const ta = el("textarea", { rows: "2", placeholder: t("annNote"), "aria-label": t("annNote") + " " + (i + 1) });
        ta.value = m.note;
        ta.addEventListener("input", () => { m.note = ta.value; });
        ta.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); IMG.engine === "claude" && !IMG.edit ? runClaude() : runImage(); } });
        list.append(el("li", {}, el("span", { class: "ann-n" }, String(i + 1)), ta,
          el("button", { class: "btn sm danger-ghost", type: "button", "aria-label": t("remove"), onclick: () => { IMG.marks.splice(i, 1); drawMarks(); drawList(); } }, "×")));
      });
      clearBtn.hidden = !IMG.marks.length;
    };
    // click = pin, drag = area (positions are 0..1 of the picture)
    let start = null, ghost = null;
    const at = (e) => { const r = img.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
    let stroke = null, live = null;
    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest(".ann-n")) return;
      e.preventDefault(); stage.setPointerCapture(e.pointerId); start = at(e);
      if (IMG.tool !== "mark") { stroke = { type: IMG.tool, pts: [start], size: IMG.brush, note: "" }; live = pathFor(stroke, "live"); svg.append(live); }
    });
    stage.addEventListener("pointermove", (e) => {
      if (!start) return;
      if (stroke) {
        const p = at(e), q = stroke.pts[stroke.pts.length - 1];
        if (Math.hypot(p.x - q.x, p.y - q.y) < .004) return;
        stroke.pts.push(p); const n = pathFor(stroke, "live"); live.replaceWith(n); live = n;
        return;
      }
      const p = at(e), x = Math.min(start.x, p.x), y = Math.min(start.y, p.y), w = Math.abs(p.x - start.x), h = Math.abs(p.y - start.y);
      if (w < .02 && h < .02) return;
      if (!ghost) { ghost = el("div", { class: "ann-box ghost" }); layer.append(ghost); }
      Object.assign(ghost.style, { left: pct(x), top: pct(y), width: pct(w), height: pct(h) });
    });
    stage.addEventListener("pointerup", (e) => {
      if (!start) return;
      if (stroke) {
        const ok = stroke.type === "paint" || stroke.pts.length > 4;    // a loop needs a real shape
        if (ok) IMG.marks.push(stroke);
        start = null; stroke = null; live = null;
        drawMarks(); drawList(); if (ok) focusNote(IMG.marks.length - 1);
        return;
      }
      const p = at(e), w = Math.abs(p.x - start.x), h = Math.abs(p.y - start.y);
      IMG.marks.push(w < .02 && h < .02 ? { type: "pin", x: start.x, y: start.y, note: "" }
        : { type: "box", x: Math.min(start.x, p.x), y: Math.min(start.y, p.y), w, h, note: "" });
      start = null; ghost = null;
      drawMarks(); drawList(); focusNote(IMG.marks.length - 1);
    });
    stage.addEventListener("pointercancel", () => { start = null; stroke = null; if (live) live.remove(); live = null; if (ghost) ghost.remove(); ghost = null; });
    img.addEventListener("load", drawMarks);
    // tools
    const tools = el("div", { class: "ann-tools" });
    const drawTools = () => {
      tools.innerHTML = "";
      tools.append(seg([["mark", "● " + t("annToolMark")], ["paint", "🖌 " + t("annToolPaint")], ["lasso", "◯ " + t("annToolLasso")]], IMG.tool,
        (v) => { IMG.tool = v; stage.dataset.tool = v; drawTools(); }));
      if (IMG.tool === "paint") tools.append(el("span", { class: "label" }, t("annSize")),
        seg([[.03, "S"], [.06, "M"], [.12, "L"]], IMG.brush, (v) => { IMG.brush = v; drawTools(); }));
      tools.append(el("small", { class: "hint" }, t({ mark: "annToolMarkHint", paint: "annToolPaintHint", lasso: "annToolLassoHint" }[IMG.tool])));
    };
    stage.dataset.tool = IMG.tool; drawTools();
    const general = el("textarea", { rows: "2", class: "img-prompt", placeholder: t("imgEditPh"), "aria-label": t("annGeneral") });
    general.value = IMG.prompt;
    general.addEventListener("input", () => { IMG.prompt = general.value; });
    general.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); runImage(); } });
    const maskBox = el("input", { type: "checkbox", checked: IMG.maskOn ? "" : null });
    maskBox.addEventListener("change", () => { IMG.maskOn = maskBox.checked; });
    const clearBtn = el("button", { class: "btn sm ann-clear", type: "button", onclick: () => { IMG.marks = []; drawMarks(); drawList(); } }, t("annClear"));
    const fsBtn = el("button", { class: "btn sm ann-fs", type: "button", onclick: () => (document.fullscreenElement ? document.exitFullscreen() : wrap.requestFullscreen && wrap.requestFullscreen()) }, "⛶ " + t("vFull"));
    wrap.addEventListener("fullscreenchange", () => { fsBtn.textContent = document.fullscreenElement ? t("annExit") : "⛶ " + t("vFull"); });
    wrap.append(
      el("div", { class: "ann-head" }, el("b", {}, "✎ " + t("imgEditing")), el("span", { class: "grow" }),
        fsBtn, el("button", { class: "btn sm", type: "button", onclick: () => { IMG.edit = ""; IMG.marks = []; redrawImage(); } }, t("imgEditCancel"))),
      el("p", { class: "hint" }, t("annHint")), tools,
      el("div", { class: "ann-body" }, stage,
        el("div", { class: "ann-side" }, list, clearBtn,
          el("label", { class: "label" }, t("annGeneral")), general,
          el("label", { class: "ann-mask" }, maskBox, el("span", {}, el("b", {}, t("annMaskOn")), el("small", { class: "hint" }, t("annMaskHint")))),
          el("button", { class: "btn on ann-go", type: "button", disabled: IMG.busy ? "" : null, onclick: runImage },
            IMG.keeping ? t("annKeeping") : IMG.busy ? el("span", { class: "img-timer" }, t("annWorking")) : "✎ " + t("imgEditGo")),
          IMG.err ? el("div", { class: "key-msg bad", role: "alert" }, "✗ " + IMG.err) : null,
          IMG.last.length && IMG.lastFor === IMG.edit ? el("div", { class: "ann-result" },
            el("b", {}, "✓ " + t("annResult")),
            IMG.last.some((g) => g.kept === "outside") ? el("p", { class: "hint" }, t("annKeptHint")) : null,
            el("p", { class: "hint" }, t("annResultHint")),
            el("div", { class: "img-tiles" }, ...IMG.last.map((g) => imgTile(g, true)))) : null,
          el("p", { class: "hint" }, t("imgEditKeep")))));
    drawMarks(); drawList();
    return wrap;
  }

  function tickTimer(btn) {
    clearInterval(IMG.tick);
    IMG.tick = setInterval(() => {
      if (!IMG.busy || modal.open !== "image") return clearInterval(IMG.tick);
      const s = Math.round((Date.now() - IMG.t0) / 1000);
      document.querySelectorAll("#modalBody .img-timer").forEach((sp) => { sp.textContent = (IMG.edit ? t("annWorking") : t("imgMaking")) + " " + s + " s"; });
    }, 500);
  }

  function imgTile(g, big, list) {
    const st = IMG.st, canPost = st.post && st.post.editable;
    const byClaude = g.engine === "claude";
    const fig = el("figure", { class: "img-tile shape-" + g.shape + (big ? " big" : ""), style: "position:relative" },
      byClaude ? el("span", { class: "img-badge" }, "PIX") : null,
      el("button", { class: "img-open", type: "button", title: t("ivOpen"), "aria-label": t("ivOpen") + ": " + g.prompt.slice(0, 80),
        onclick: () => { const L = list && list.length ? list : IMG.st.gallery; openImgViewer(L, Math.max(0, L.findIndex((x) => x.id === g.id))); } },
        el("img", { src: imgUrl(g), alt: g.prompt.slice(0, 120), loading: "lazy" })),
      el("figcaption", {}, el("span", { class: "label" }, g.model + " · " + t("q" + g.quality[0].toUpperCase() + g.quality.slice(1)) + (g.refs && g.refs.length ? " · " + g.refs.length + " " + t("imgGuides") : "")),
        el("div", { class: "row2 img-acts" },
          IMG.forNP ? el("button", { class: "btn sm on keep img-tonp-btn", type: "button", onclick: () => imgToNewPost(g) }, "＋ " + t("imgToNP")) : null,
          el("button", { class: "btn sm img-folder-btn" + (big && !IMG.forNP ? " on" : ""), type: "button", onclick: () => imgToPost(g, canPost) }, canPost ? "＋ " + t("imgAddPost") : t("imgSaveFolder")),
          byClaude ? el("button", { class: "btn sm keep img-cledit-btn", type: "button", onclick: () => { setEngine("claude"); Object.assign(IMG, { clEdit: g.id, prompt: "", err: "" }); redrawImage(); $("#modalBody").scrollTop = 0; } }, "✦ " + t("clChange"))
            : el("button", { class: "btn sm keep img-edit-btn", type: "button", title: t("imgEditHint"), onclick: () => startEdit(".bps/images/" + g.file) }, "✎ " + t("imgEdit")),
          el("button", { class: "btn sm img-saveas-btn", type: "button", title: t("imgSaveAsHint"), onclick: () => imgSaveAs(g) }, t("imgSaveAs")),
          IMG.forNP ? null : el("button", { class: "btn sm", type: "button", title: t("npFromImageHint"), onclick: () => openNewPost({ images: [g] }) }, "＋ " + t("npFromImage")),
          el("button", { class: "btn sm", type: "button", title: t("imgUseGuideHint"), onclick: () => { useAsGuide(g); } }, t("imgUseGuide")),
          el("button", { class: "btn sm", type: "button", title: t("imgAgainHint"), onclick: () => { if (byClaude) { setEngine("claude"); Object.assign(IMG, { prompt: g.prompt, shape: g.shape, clEdit: "" }); } else { setEngine("openai"); Object.assign(IMG, { prompt: g.prompt, refs: [...(g.refs || [])], shape: g.shape, quality: g.quality, model: g.model }); } redrawImage(); $("#modalBody").scrollTop = 0; } }, "↻ " + t("imgAgain")),
          el("a", { class: "btn sm", href: imgUrl(g), download: g.file }, "⤓"),
          el("button", { class: "btn sm danger-ghost", type: "button", "aria-label": t("remove"), onclick: () => imgDelete(g) }, "🗑"))));
    return fig;
  }

  /* ---------- in-app viewer: scroll through a carousel, the new results or all your images ---------- */
  let IV = null;
  function openImgViewer(list, start) {
    if (!list || !list.length) return;
    closeImgViewer();
    const back = document.activeElement;
    const rtl = () => document.documentElement.dir === "rtl";
    const isSet = list.length > 1 && list.every((g) => g.set && g.set === list[0].set);
    const big = el("img", { class: "iv-img", alt: "" });
    const count = el("span", { class: "iv-count mono", "aria-live": "polite" });
    const cap = el("p", { class: "iv-cap" });
    const meta = el("span", { class: "iv-meta label" });
    const strip = el("div", { class: "iv-strip", role: "listbox", "aria-label": t("ivAll") });
    const dl = el("a", { class: "btn sm", download: "" }, "⤓ " + t("ivDownload"));
    const show = (n) => {
      IV.i = (n + list.length) % list.length;
      const g = list[IV.i];
      big.src = imgUrl(g); big.alt = g.prompt.slice(0, 160);
      count.textContent = (isSet ? t("ivSlide") + " " : "") + (IV.i + 1) + " / " + list.length;
      cap.textContent = g.prompt.length > 220 ? g.prompt.slice(0, 220) + "…" : g.prompt;
      meta.textContent = [g.engine === "claude" ? "PIX" : g.model, g.size || g.shape].filter(Boolean).join(" · ");
      dl.href = imgUrl(g); dl.setAttribute("download", g.file);
      strip.querySelectorAll("button").forEach((b, k) => { b.classList.toggle("on", k === IV.i); b.setAttribute("aria-selected", String(k === IV.i)); });
      const on = strip.children[IV.i]; if (on) on.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced ? "auto" : "smooth" });
    };
    list.forEach((g, k) => strip.append(el("button", { type: "button", role: "option", "aria-label": (k + 1) + " / " + list.length, onclick: () => show(k) },
      el("img", { src: imgUrl(g), alt: "", loading: "lazy" }), isSet ? el("span", {}, String(k + 1)) : null)));
    const step = (d) => list.length > 1 && show(IV.i + d);
    const stage = el("div", { class: "iv-stage" }, big,
      list.length > 1 ? el("button", { class: "iv-nav prev", type: "button", "aria-label": t("vPrev"), title: t("vPrev") + " (←)", onclick: () => step(rtl() ? 1 : -1) }, "‹") : null,
      list.length > 1 ? el("button", { class: "iv-nav next", type: "button", "aria-label": t("vNext"), title: t("vNext") + " (→)", onclick: () => step(rtl() ? -1 : 1) }, "›") : null);
    const closeB = el("button", { class: "btn sm iv-close", type: "button", "aria-label": t("close"), title: t("close") + " (Esc)", onclick: closeImgViewer }, "✕");
    const box = el("div", { class: "iv", role: "dialog", "aria-modal": "true", "aria-label": t("ivTitle") },
      el("div", { class: "iv-top" }, count, meta, el("span", { class: "iv-gap" }), dl,
        el("button", { class: "btn sm", type: "button", onclick: () => { const g = list[IV.i]; closeImgViewer(); useAsGuide(g); } }, t("imgUseGuide")),
        isSet ? el("button", { class: "btn sm on", type: "button", onclick: () => { closeImgViewer(); carouselToPost(list); } }, "▦ " + t("imgCarPost").replace("{n}", list.length)) : null,
        closeB),
      stage, cap, list.length > 1 ? strip : null,
      el("p", { class: "hint iv-keys" }, t(list.length > 1 ? "ivKeys" : "ivKeys1")));
    box.addEventListener("click", (e) => { if (e.target === box) closeImgViewer(); });
    let x0 = null, wheelAt = 0;
    stage.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
    stage.addEventListener("pointerup", (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) step((dx < 0) !== rtl() ? 1 : -1); });
    box.addEventListener("wheel", (e) => {
      if (list.length < 2 || strip.contains(e.target)) return;
      e.preventDefault();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 8 || Date.now() - wheelAt < 280) return;
      wheelAt = Date.now(); step(d > 0 ? 1 : -1);
    }, { passive: false });
    const keys = (e) => {
      const k = e.key;
      if (k === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); closeImgViewer(); return; }
      if (k === "ArrowRight" || k === "ArrowLeft") { e.preventDefault(); e.stopImmediatePropagation(); step((k === "ArrowRight") !== rtl() ? 1 : -1); }
      else if (k === "ArrowDown" || k === "PageDown" || (k === " " && e.target.tagName !== "BUTTON")) { e.preventDefault(); e.stopImmediatePropagation(); step(1); }
      else if (k === "ArrowUp" || k === "PageUp") { e.preventDefault(); e.stopImmediatePropagation(); step(-1); }
      else if (k === "Home") { e.preventDefault(); show(0); } else if (k === "End") { e.preventDefault(); show(list.length - 1); }
      else if (k === "Tab") {                    // keep focus inside the viewer
        const f = [...box.querySelectorAll("button, a[href]")].filter((x) => x.offsetParent);
        if (f.length && e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (f.length && !e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    window.addEventListener("keydown", keys, true);
    IV = { box, keys, back, i: 0 };
    document.body.append(box);
    show(start || 0);
    closeB.focus();
  }
  function closeImgViewer() {
    if (!IV) return;
    window.removeEventListener("keydown", IV.keys, true);
    IV.box.remove();
    const back = IV.back; IV = null;
    if (back && back.isConnected) back.focus();
  }

  async function useAsGuide(g) {
    const p = ".bps/images/" + g.file;
    if (!IMG.refs.includes(p)) IMG.refs = [...IMG.refs, p].slice(0, IMG.st.maxRefs);
    redrawImage(); $("#modalBody").scrollTop = 0; toast(t("imgAddedGuide"));
  }

  async function addRefFiles(files) {
    const imgs = files.filter((f) => /^image\/(png|jpeg|webp)$/.test(f.type));
    if (!imgs.length) { toast(t("imgBadFile")); return; }
    for (const f of imgs) {
      if (IMG.refs.length >= IMG.st.maxRefs) { toast(t("imgMaxRefs").replace("{n}", IMG.st.maxRefs)); break; }
      if (f.size > 20 * 1024 * 1024) { toast(t("imgTooBig")); continue; }
      const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
      try { const r = await imgApi({ op: "upload", name: f.name, data }); IMG.refs.push(r.path); } catch (e) { toast(e.message); }
    }
    redrawImage();
  }

  function pickRefs(which) { IMG.picker = IMG.picker === which ? null : which; redrawImage(); }
  function refPicker() {
    const st = IMG.st;
    const items = IMG.picker === "post" ? st.post.media.map((m) => ({ path: m.path, label: m.file }))
      : st.gallery.map((g) => ({ path: ".bps/images/" + g.file, label: g.prompt }));
    return el("div", { class: "img-picker" }, el("div", { class: "row2" }, el("span", { class: "label" }, t("imgPickHint")),
      el("button", { class: "btn sm", type: "button", onclick: () => { IMG.picker = null; redrawImage(); } }, t("imgPickDone"))),
      el("div", { class: "img-refs pick" }, ...items.map((it) => {
        const on = IMG.refs.includes(it.path);
        return el("button", { class: "pickref" + (on ? " on" : ""), type: "button", title: it.label, "aria-pressed": String(on), onclick: () => {
          IMG.refs = on ? IMG.refs.filter((x) => x !== it.path) : [...IMG.refs, it.path].slice(0, st.maxRefs); redrawImage(); } },
          el("img", { src: refUrl(it.path), alt: "", loading: "lazy" }), on ? el("i", {}, "✓") : null);
      })));
  }

  async function runImage() {
    if (IMG.busy) return;
    let ed = null;
    if (IMG.edit) {
      ed = editRequest();
      if (ed.err) { IMG.err = ed.err; redrawImage(); return; }
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } else if (!IMG.prompt.trim()) { IMG.err = t("imgNeedPrompt"); redrawImage(); $(".img-prompt") && $(".img-prompt").focus(); return; }
    const cnt = imgCount(false);
    IMG.nRun = cnt.n; IMG.runKind = IMG.edit ? "single" : IMG.kind;
    IMG.busy = true; IMG.err = ""; IMG.t0 = Date.now(); IMG.picker = null; redrawImage();
    try {
      const masked = ed && IMG.maskOn && IMG.marks.length;
      const src = masked ? await editSource() : null;
      const mask = masked ? await editMask(src) : "";
      const r = await imgApi({ op: "generate", prompt: ed ? ed.prompt : IMG.prompt, refs: IMG.refs, model: IMG.model,
                               shape: src ? src.shape : IMG.edit ? "auto" : IMG.shape,
                               quality: IMG.quality, n: IMG.nRun, kind: IMG.runKind, editOf: src ? src.path : IMG.edit || "", mask, notes: ed ? ed.notes : [] });
      if (mask && r.images.length) {
        IMG.keeping = true; redrawImage();
        r.images = await Promise.all(r.images.map((g) => keepOutside(g).catch((e) => { IMG.err = e.message; return g; })));
      }
      IMG.last = r.images; IMG.lastFor = IMG.edit;
      if (r.errors && r.errors.length) IMG.err = r.errors[0];
      toast(t("imgDone").replace("{n}", r.images.length).replace("{s}", Math.round(r.secs)));
      await imgRefresh();
    } catch (e) { IMG.err = e.message; }
    finally {
      IMG.busy = false; IMG.keeping = false; redrawImage();
      const hit = $(".ann-result") || ($(".ann .key-msg.bad"));
      if (hit) hit.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    }
  }

  async function imgToPost(g, canPost) {
    let folder = "", r;
    try {
      if (!canPost) {
        try { r = await imgApi({ op: "copy", id: g.id, pick: true }); }
        catch (e) {
          if (e.message !== "no-native-picker") throw e;
          toast(t("imgNoPicker"));
          folder = prompt(t("imgFolderAsk"), (IMG.st.post && IMG.st.post.folder) || "my-posts/new-post");
          if (!folder) return;
        }
        if (r && r.cancelled) return;
      }
      r = r || await imgApi({ op: "copy", id: g.id, folder });
      toast(r.addedToPost ? t("imgAddedPost").replace("{f}", r.file) : t("imgSavedTo").replace("{f}", r.folder + "/" + r.file));
      lastSig = ""; load(false); await imgRefresh(); redrawImage();
    } catch (e) { toast(e.message); }
  }

  async function imgSaveAs(g) {
    try {
      const r = await imgApi({ op: "saveas", id: g.id });
      if (!r.cancelled) toast(t("imgSavedAs").replace("{f}", r.path));
    } catch (e) {
      if (e.message !== "no-native-picker") return toast(e.message);
      const a = el("a", { href: imgUrl(g), download: g.file }); document.body.append(a); a.click(); a.remove();   // browser download instead
    }
  }

  async function editFromPc(f) {
    if (!f) return;
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { toast(t("imgBadFile")); return; }
    if (f.size > 20 * 1024 * 1024) { toast(t("imgTooBig")); return; }
    const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
    try { const r = await imgApi({ op: "upload", name: f.name, data }); startEdit(r.path); }
    catch (e) { toast(e.message); }
  }

  // New post → "Create an image": make it, then bring it back into the new post
  function imgToNewPost(g) {
    IMG.forNP = false;
    if (!NP.items.some((x) => x.image === g.id)) NP.items.push({ image: g.id, name: g.prompt.slice(0, 40), kind: "image" });
    closeModal(() => showModal("np", (b) => drawNewPost(b)));
  }

  async function imgDelete(g) {
    if (!confirm(t("imgDelConfirm"))) return;
    try { await imgApi({ op: "delete", id: g.id }); IMG.last = IMG.last.filter((x) => x.id !== g.id); IMG.refs = IMG.refs.filter((p) => p !== ".bps/images/" + g.file); await imgRefresh(); redrawImage(); toast(t("removed")); }
    catch (e) { toast(e.message); }
  }

  /* ---------- save together: a project folder, or each image as it is ---------- */
  function selTile(g) {
    const k = IMG.sel.indexOf(g.id);
    return el("button", { class: "img-tile img-seltile shape-" + g.shape + (k >= 0 ? " picked" : ""), type: "button", "aria-pressed": String(k >= 0), title: g.prompt,
      onclick: () => { IMG.sel = k >= 0 ? IMG.sel.filter((x) => x !== g.id) : [...IMG.sel, g.id]; redrawImage(); } },
      el("img", { src: imgUrl(g), alt: g.prompt.slice(0, 120), loading: "lazy" }), k >= 0 ? el("span", { class: "img-selno" }, String(k + 1)) : null);
  }
  function selBar(st) {
    const n = IMG.sel.length, picked = IMG.sel.map((id) => st.gallery.find((g) => g.id === id)).filter(Boolean);
    return el("div", { class: "img-selbar" },
      el("span", { class: "label" }, n ? t("projPicked").replace("{n}", n) : t("projPickHint")),
      el("button", { class: "btn on sm img-proj-btn", type: "button", disabled: n ? null : "", onclick: () => openProject(IMG.sel, picked[0] && picked[0].prompt) }, "💾 " + t("projSave")),
      el("button", { class: "btn sm img-loose-btn", type: "button", disabled: n ? null : "", onclick: () => saveProject({ ids: IMG.sel, mode: "loose" }) }, "📁 " + t("projLoose")),
      n > 1 ? el("button", { class: "btn sm", type: "button", onclick: () => carouselToPost(picked) }, "▦ " + t("imgCarPost").replace("{n}", n)) : null,
      n ? el("button", { class: "btn sm ghost", type: "button", onclick: () => { IMG.sel = []; redrawImage(); } }, t("projClear")) : null);
  }
  async function openProject(ids, prompt) {
    const rows = ids.map((id) => (IMG.st.gallery || []).find((g) => g.id === id)).filter(Boolean);
    const isSet = rows.length > 1 && rows.every((g) => g.set && g.set === rows[0].set);
    const name = (isSet ? "carousel-" : rows.length > 1 ? "images-" : "image-") + new Date().toISOString().slice(0, 10);
    IMG.proj = { ids: [...ids], name, mode: "new", folder: "", list: [], busy: false, done: null };
    redrawImage();
    try { const r = await imgApi({ op: "projects" }); if (IMG.proj) { IMG.proj.list = r.projects; IMG.proj.folder = (r.projects[0] || {}).folder || ""; redrawImage(); } } catch (e) {}
    const box = $(".img-proj"); if (box) box.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
  }
  function projPanel() {
    const P = IMG.proj;
    if (!P) return null;
    if (P.done) return el("div", { class: "img-proj done", role: "status" },
      el("b", {}, "✓ " + t("projSaved").replace("{n}", P.done.files.length)), el("code", { class: "img-proj-path" }, P.done.folder),
      el("p", { class: "hint" }, t("projAsPost")),
      el("div", { class: "row2" },
        P.ids && P.ids.length ? el("button", { class: "btn on sm img-proj-post", type: "button", onclick: () => {
          const rows = P.ids.map((id) => IMG.st.gallery.find((g) => g.id === id)).filter(Boolean); IMG.proj = null; carouselToPost(rows); } },
          "▦ " + t(P.ids.length > 1 ? "imgCarPost" : "projOnePost").replace("{n}", P.ids.length)) : null,
        el("button", { class: "btn sm", type: "button", onclick: () => { IMG.proj = null; redrawImage(); } }, t("close"))));
    const nm = el("input", { type: "text", class: "img-proj-name", value: P.name, placeholder: t("projNamePh"), maxlength: "60", "aria-label": t("projName") });
    nm.addEventListener("input", () => { P.name = nm.value; });
    const opt = (v, lbl, extra) => el("label", { class: "img-proj-opt" + (P.mode === v ? " on" : "") },
      el("input", { type: "radio", name: "projmode", checked: P.mode === v ? "" : null, onchange: () => { P.mode = v; redrawImage(); } }), el("span", {}, lbl), extra || null);
    const sel = P.list.length ? el("select", { class: "img-proj-list", "aria-label": t("projExisting"), onchange: (e) => { P.folder = e.target.value; P.mode = "existing"; } },
      ...P.list.map((x) => el("option", { value: x.folder, selected: x.folder === P.folder ? "" : null }, x.name + " (" + x.images + ")"))) : null;
    return el("div", { class: "img-proj" },
      el("div", { class: "img-step" }, el("b", {}, "💾 " + t("projTitle").replace("{n}", P.ids.length))),
      el("p", { class: "hint" }, t("projSub")),
      P.mode !== "existing" ? el("label", { class: "label" }, t("projName")) : null, P.mode !== "existing" ? nm : null,
      el("div", { class: "img-proj-opts" },
        opt("new", t("projNew")),
        P.list.length ? opt("existing", t("projExisting"), P.mode === "existing" ? sel : null) : null,
        opt("pick", t("projPick"), P.mode === "pick" ? el("small", { class: "hint" }, t("projPickHint2")) : null)),
      el("div", { class: "row2" },
        el("button", { class: "btn on sm img-proj-go", type: "button", disabled: P.busy ? "" : null, onclick: () => saveProject(P) }, P.busy ? t("projSaving") : "💾 " + t("projSaveGo")),
        el("button", { class: "btn sm ghost", type: "button", onclick: () => { IMG.proj = null; redrawImage(); } }, t("cancel"))));
  }
  async function saveProject(P) {
    if (P.mode === "new" || P.mode === "pick") { if (!String(P.name || "").trim()) { toast(t("projNeedName")); return; } }
    if (IMG.proj === P) { P.busy = true; redrawImage(); }
    try {
      const r = await imgApi({ op: "project", ids: P.ids, name: P.name || "", mode: P.mode, folder: P.folder || "" });
      if (r.cancelled) { if (IMG.proj === P) P.busy = false; redrawImage(); return; }
      toast(t("projSaved").replace("{n}", r.files.length) + " · " + r.folder);
      if (IMG.proj === P) { P.done = r; P.busy = false; } else IMG.proj = { done: r, ids: P.ids };
      IMG.sel = []; IMG.selOn = false; redrawImage();
    } catch (e) {
      if (IMG.proj === P) P.busy = false;
      toast(e.message === "no-native-picker" ? t("imgNoPicker") : e.message); redrawImage();
    }
  }
  function carouselToPost(set) {          // the slides, in order, as one carousel post
    if (IMG.forNP) {
      IMG.forNP = false;
      set.forEach((g) => { if (!NP.items.some((x) => x.image === g.id)) NP.items.push({ image: g.id, name: g.prompt.slice(0, 40), kind: "image" }); });
      closeModal(() => showModal("np", (b) => drawNewPost(b))); return;
    }
    openNewPost({ images: set });
  }
  async function saveImgDefaults() {
    try { const r = await imgApi({ op: "settings", model: IMG.model, shape: IMG.shape, quality: IMG.quality, n: IMG.n, nMode: IMG.nMode, kind: IMG.kind }); IMG.st.settings = r.settings; toast(t("imgDefSaved")); redrawImage(); }
    catch (e) { toast(e.message); }
  }

  /* ---------- two engines: OpenAI paints, Claude designs in code ---------- */
  function setEngine(v) { IMG.engine = v; try { localStorage.setItem("bps.imgEngine", v); } catch (e) {} }
  function imgEngineSwitch() {
    const b = (v, title, sub) => el("button", { type: "button", "aria-pressed": String(IMG.engine === v), onclick: () => { setEngine(v); IMG.err = ""; redrawImage(); } },
      el("b", {}, title), el("small", {}, sub));
    return el("div", { class: "img-engine", role: "group" }, b("openai", t("engOpenAI"), t("engOpenAISub")), b("claude", t("engClaude"), t("engClaudeSub")));
  }
  function imgNewModels() {
    const st = IMG.st, nw = st.models.new;
    return el("div", { class: "img-newmodel", role: "status" }, el("i", { class: "nm-dot", "aria-hidden": "true" }),
      el("span", { class: "grow" }, el("span", { class: "label" }, t("nmTitle") + " "), el("b", {}, nw.join(" · "))),
      el("button", { class: "btn sm", type: "button", onclick: () => { IMG.model = nw[0]; redrawImage(); } }, t("nmTry")),
      el("button", { class: "btn sm on", type: "button", onclick: async () => {
        try { const r = await imgApi({ op: "settings", model: nw[0] }); IMG.st.settings = r.settings; IMG.model = nw[0];
              const m = await imgApi({ op: "models_seen" }); IMG.st.models = m.models; toast(t("imgDefSaved")); redrawImage(); } catch (e) { toast(e.message); } } }, "★ " + t("nmDefault")),
      el("button", { class: "btn sm ghost", type: "button", onclick: async () => { try { const m = await imgApi({ op: "models_seen" }); IMG.st.models = m.models; redrawImage(); } catch (e) { toast(e.message); } } }, t("nmGotIt")));
  }
  function modelCheckRow(st, after) {
    const md = st.models || {};
    return el("div", { class: "img-modelcheck" },
      el("span", { class: "hint" }, t("mdChecked").replace("{t}", md.tested ? ago(md.tested) : t("mdNever"))),
      el("button", { class: "btn sm img-modelcheck-btn", type: "button", disabled: IMG.mdBusy || md.checking ? "" : null, onclick: async () => {
        IMG.mdBusy = true; after ? after() : redrawImage();
        try { const r = await imgApi({ op: "models_refresh" }); IMG.st.models = r.models; toast(r.models.new.length ? t("mdFound").replace("{n}", r.models.new.length) : t("mdNone")); }
        catch (e) { toast(e.message); }
        finally { IMG.mdBusy = false; after ? after() : redrawImage(); } } }, IMG.mdBusy || md.checking ? t("mdChecking") : "↻ " + t("mdCheckNow")));
  }
  async function runClaude() {
    if (!IMG.prompt.trim()) { IMG.err = t("imgNeedPrompt"); redrawImage(); $(".img-prompt") && $(".img-prompt").focus(); return; }
    try {
      const cnt = imgCount(true);
      await imgApi({ op: "claude", prompt: IMG.prompt, shape: IMG.shape, n: IMG.clEdit ? 1 : cnt.n || "auto", kind: IMG.clEdit ? "single" : IMG.kind, refs: IMG.refs, editOf: IMG.clEdit || "" });
      IMG.clAsked = Math.floor(Date.now() / 1000) - 2; IMG.err = ""; IMG.last = [];
      flyToClaude(lastBtn); await imgRefresh(); redrawImage(); pollClaude();
    } catch (e) { IMG.err = e.message; redrawImage(); }
  }
  function pollClaude() {
    clearInterval(IMG.clTick);
    IMG.clTick = setInterval(async () => {
      if (!IMG.clAsked) return clearInterval(IMG.clTick);
      try {
        const st = await imgApi(), c = st.claude;
        if (c && c.status !== "asked" && (c.answered || 0) >= IMG.clAsked) {
          clearInterval(IMG.clTick); IMG.st = st; IMG.clAsked = 0; IMG.clEdit = "";
          IMG.last = st.gallery.filter((g) => (c.images || []).includes(g.id));
          if (c.status === "ready") toast(t("clReady")); else IMG.err = (c.errors || [])[0] || "PIX couldn't render it.";
          if (modal.open === "image") redrawImage();
        }
      } catch (e) {}
    }, 3000);
  }

  async function askClaudePrompt() {
    const idea = IMG.prompt.trim();
    if (!idea) { IMG.err = t("imgAskNeed"); redrawImage(); return; }
    try { await imgApi({ op: "ask", text: idea, refs: IMG.refs }); IMG.askedAt = Math.floor(Date.now() / 1000) - 2; IMG.err = ""; flyToClaude(lastBtn); redrawImage(); pollSuggestion(); }
    catch (e) { toast(e.message); }
  }
  function pollSuggestion() {
    clearInterval(IMG.sugTick);
    IMG.sugTick = setInterval(async () => {
      if (modal.open !== "image" || !IMG.askedAt) return clearInterval(IMG.sugTick);
      try { const st = await imgApi(); const s = st.suggested; if (s && s.ts >= IMG.askedAt) { IMG.st = st; clearInterval(IMG.sugTick); redrawImage(); toast(t("imgSugArrived")); } } catch (e) {}
    }, 3000);
  }

  // Settings → OpenAI row: the default image model, one dropdown
  function imgModelRow() {
    const box = el("div", { class: "img-defrow" }, el("span", { class: "label" }, t("imgDefModel")));
    const fillRow = (st) => {
      const sel = el("select", { class: "img-model", "aria-label": t("imgDefModel") },
        el("optgroup", { label: t("imgModelsMain") }, ...st.models.main.map((m) => el("option", { value: m, selected: m === st.settings.model ? "" : null }, m))),
        st.models.pinned.length ? el("optgroup", { label: t("imgModelsPinned") }, ...st.models.pinned.map((m) => el("option", { value: m, selected: m === st.settings.model ? "" : null }, m))) : null);
      sel.addEventListener("change", async () => { try { const r = await imgApi({ op: "settings", model: sel.value }); IMG.st && (IMG.st.settings = r.settings); IMG.model = sel.value; toast(t("imgDefSaved")); } catch (e) { toast(e.message); } });
      put(box, sel, el("button", { class: "btn sm on", type: "button", onclick: () => { closeDrawer(); openImage(); } }, "✦ " + t("imgOpen")));
      const redo = () => { const old = box.querySelector(".img-modelcheck"); const nu = modelCheckRow(IMG.st, redo); old ? old.replaceWith(nu) : box.append(nu); };
      IMG.st = IMG.st || st; redo();
    };
    if (IMG.st) fillRow(IMG.st); else imgRefresh().then(fillRow).catch(() => {});
    return box;
  }

  /* ---------- One post, every network: Claude writes a version per network, the user picks ---------- */
  async function rwApi(body) {
    let r, j = {};
    try { r = await fetch("/api/rewrite", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error(t("keyNoServer")); }
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
    return j;
  }
  function rwEligible(p) { return !!(p && (p.platforms || []).length >= 2 && !["published", "scheduled"].includes(p.status)); }
  // the button + the "versions are ready" banner, used in the Post tab and New post step 2
  function rwBar(p, after) {
    if (!rwEligible(p)) return null;
    const rw = p.rewrite || {};
    const asking = rw.status === "asked" && Date.now() / 1000 - (rw.ts || 0) < 600;
    const ready = rw.status === "ready" || rw.status === "partial";
    const ask = el("button", { class: "btn sm rw-ask", type: "button", disabled: asking ? "" : null, onclick: async (e) => {
      try { await rwApi({ op: "ask" }); flyToClaude(e.target); lastSig = ""; await load(false); after && after(); } catch (x) { toast(x.message); } } },
      asking ? t("rwAsking") : "✨ " + t("rwAsk"));
    return el("div", { class: "rw-bar" + (ready ? " ready" : "") },
      ready ? el("span", {}, "✨ " + t("rwReady").replace("{n}", rw.rows.filter((r) => !r.applied).length)) : null,
      ready ? el("button", { class: "btn sm on rw-review", type: "button", onclick: () => openRewrite(after) }, t("rwReview")) : ask,
      !ready && !asking ? el("span", { class: "hint" }, t("rwHint")) : null);
  }
  function openRewrite(after) {
    const edits = {};
    const build = (body) => {
      const p = state.data.plan, rw = (p && p.rewrite) || {};
      if (!rw.rows) { body.append(el("p", { class: "hint" }, t("rwNone"))); return; }
      put(body, el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, "✨ " + t("rwKicker")), el("h2", { id: "mTitle" }, t("rwTitle")),
        rw.note ? el("p", { class: "hint" }, "PIX: " + rw.note) : null);
      rw.rows.forEach((r) => {
        const ta = el("textarea", { rows: "7", class: "rw-ta", style: "unicode-bidi:plaintext", "aria-label": r.platform }); ta.value = edits[r.platform] ?? r.after;
        const cnt = el("small", { class: "hint li-count" }, ta.value.length + (r.max ? " / " + r.max : ""));
        ta.addEventListener("input", () => { edits[r.platform] = ta.value; cnt.textContent = ta.value.length + (r.max ? " / " + r.max : ""); cnt.classList.toggle("over", r.max && ta.value.length > r.max); });
        const d = r.scoreAfter - r.scoreBefore;
        body.append(el("div", { class: "rw-row" + (r.applied ? " done" : "") },
          el("div", { class: "row2" }, el("b", {}, r.platform),
            el("span", { class: "chip " + (d > 0 ? "ok" : d < 0 ? "bad" : "") }, `${r.scoreBefore} → ${r.scoreAfter}`),
            r.applied ? el("span", { class: "ok-msg" }, "✓ " + t("rwUsed")) : el("button", { class: "btn sm on rw-use", type: "button", onclick: () => use([r.platform]) }, t("rwUse"))),
          r.newIssues && r.newIssues.length ? el("p", { class: "warn-msg" }, t("rwNew") + " " + r.newIssues.join(", ")) : null,
          ta, cnt,
          el("details", {}, el("summary", {}, t("rwNow")), el("div", { class: "zfullcap", style: "unicode-bidi:plaintext" }, r.before || "—"))));
      });
      const left = rw.rows.filter((r) => !r.applied).map((r) => r.platform);
      body.append(el("p", { class: "hint" }, t("rwUndo")),
        el("div", { class: "actions" },
          el("button", { class: "btn", type: "button", onclick: async () => { try { await rwApi({ op: "drop" }); lastSig = ""; await load(false); closeModal(after || renderQuestion); } catch (e) { toast(e.message); } } }, t("rwNo")),
          left.length ? el("button", { class: "btn on big rw-all", type: "button", onclick: () => use(left) }, t("rwUseAll").replace("{n}", left.length)) :
            el("button", { class: "btn on", type: "button", onclick: () => closeModal(after || renderQuestion) }, t("close"))));
    };
    const use = async (pls) => {
      try {
        const ed = {}; pls.forEach((pl) => { if (edits[pl] != null) ed[pl] = edits[pl]; });
        await rwApi({ op: "apply", platforms: pls, edited: ed }); toast(t("rwApplied").replace("{p}", pls.join(", ")));
        lastSig = ""; NP.sig = ""; await load(false);
        if (modal.open === "rw") { const b = $("#modalBody"), k = b.scrollTop; b.innerHTML = ""; build(b); b.scrollTop = k; }
      } catch (e) { toast(e.message); }
    };
    modal.open ? closeModal(() => showModal("rw", build)) : showModal("rw", build);
  }

  /* ---------- Hook A/B test: two Instagram Trial Reels (non-followers only), compare, share the winner ---------- */
  const AB = { word: "", busy: "", err: "", asked: 0, timer: 0, capB: null, tests: null };
  async function abApi(body) {
    let r, j = {};
    try { r = await fetch("/api/abtest", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error(t("keyNoServer")); }
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
    return j;
  }
  function abEligible(p) { return !!(isPro() && p && (p.platforms || []).includes("instagram") && ((p.types || {}).instagram || p.type) === "reel" && !["published", "scheduled"].includes(p.status)); }
  function openAbTest() {
    const p = state.data && state.data.plan;
    if (!abEligible(p)) { toast(t("abNotReel")); return; }
    Object.assign(AB, { word: "", busy: "", err: "", capB: null });
    const build = (body) => drawAbTest(body);
    modal.open ? closeModal(() => showModal("abtest", build)) : showModal("abtest", build);
  }
  function redrawAB() { if (modal.open === "abtest") { const b = $("#modalBody"), k = b.scrollTop; b.innerHTML = ""; drawAbTest(b); b.scrollTop = k; } }
  function abWaitHook() {
    clearInterval(AB.timer);
    const before = ((state.data.plan || {}).abtest || {}).captionB || "", until = Date.now() + 5 * 60000;
    AB.timer = setInterval(async () => {
      if (modal.open !== "abtest" || Date.now() > until) { clearInterval(AB.timer); return; }
      lastSig = ""; await load(false);
      const ab = (state.data.plan || {}).abtest || {};
      if (ab.via === "claude" && (ab.captionB || "") !== before) { AB.capB = null; AB.asked = 0; clearInterval(AB.timer); redrawAB(); toast(t("abHookIn")); }
    }, 4000);
  }
  function drawAbTest(body) {
    const p = state.data.plan, ab = p.abtest || {};
    const capA = (p.captions || {}).instagram || "";
    if (AB.capB === null) AB.capB = ab.captionB || capA;
    const cands = p.coverCandidates || [];
    const coverA = p.cover ? el("img", { src: planMedia(p.id, "cover"), alt: "" }) : el("div", { class: "np-vid" }, "▶");
    const ta = el("textarea", { rows: "7", class: "ab-cap", style: "unicode-bidi:plaintext", "aria-label": t("abCapB") }); ta.value = AB.capB;
    const isSame = () => AB.capB.trim() === capA.trim() && !ab.coverB;
    const sync = () => { goBtn.disabled = AB.word.trim().toLowerCase() !== "go" || isSame() || !!AB.busy; sameMsg.hidden = !isSame(); };
    ta.addEventListener("input", () => { AB.capB = ta.value; sync(); });
    ta.addEventListener("change", () => abApi({ op: "setup", captionB: ta.value }).catch((e) => toast(e.message)));
    const same = AB.capB.trim() === capA.trim() && !ab.coverB;
    const sameMsg = el("p", { class: "warn-msg", hidden: same ? null : "" }, t("abSame"));
    const asking = AB.asked && Date.now() - AB.asked < 5 * 60000;
    const coverPick = el("div", { class: "ab-covers" },
      el("button", { class: "btn sm" + (!ab.coverB ? " on" : ""), type: "button", onclick: async () => { await abApi({ op: "setup", coverB: "" }); lastSig = ""; await load(false); redrawAB(); } }, t("abSameCover")),
      ...cands.map((c) => { const k = c.kind + ":" + c.n; return el("button", { class: "ab-cv" + (ab.coverB === k ? " on" : ""), type: "button", title: k,
        onclick: async () => { try { await abApi({ op: "setup", coverB: k }); lastSig = ""; await load(false); redrawAB(); } catch (e) { toast(e.message); } } }, el("img", { src: planMedia(p.id, k), alt: k })); }));
    const sched = (p.schedule || {}).at;
    const others = (p.platforms || []).filter((x) => x !== "instagram");
    const word = el("input", { type: "text", class: "ab-word", value: AB.word, placeholder: "go", spellcheck: "false", autocomplete: "off" });
    const goBtn = el("button", { class: "btn on big ab-go", type: "button", disabled: AB.word.trim().toLowerCase() !== "go" || same || AB.busy ? "" : null, onclick: async () => {
      AB.busy = t("abStarting"); AB.err = ""; redrawAB();
      try {
        await abApi({ op: "setup", captionB: AB.capB });
        const r = await abApi({ op: "start", confirm: AB.word });
        AB.busy = ""; AB.word = ""; AB.tests = null; toast(t("abStarted")); lastSig = ""; await load(false);
        closeModal(() => openAbResults(r.test.id));
      } catch (e) { AB.err = e.message; AB.busy = ""; redrawAB(); } } }, AB.busy || t("abStart"));
    word.addEventListener("input", () => { AB.word = word.value; sync(); });
    put(body, el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, "🅰🅱 " + t("abKicker")),
      el("h2", { id: "mTitle" }, t("abTitle")), el("p", { class: "hint" }, t("abSub")),
      el("div", { class: "ab-cols" },
        el("div", { class: "ab-col" }, el("h3", {}, "A · " + t("abYours")), el("div", { class: "ab-cover" }, coverA),
          el("div", { class: "ab-hook", style: "unicode-bidi:plaintext" }, capA.split("\n")[0] || "—"),
          el("details", {}, el("summary", {}, t("abFullCap")), el("div", { class: "zfullcap", style: "unicode-bidi:plaintext" }, capA))),
        el("div", { class: "ab-col" }, el("h3", {}, "B · " + t("abOther")),
          el("label", { class: "label" }, t("abCoverB")), cands.length ? coverPick : el("p", { class: "hint" }, t("abNoCovers")),
          el("label", { class: "label" }, t("abCapB")), ta,
          el("button", { class: "btn sm ab-ask", type: "button", disabled: asking ? "" : null, onclick: async (e) => {
            try { await abApi({ op: "ask_hook" }); flyToClaude(e.target); AB.asked = Date.now(); abWaitHook(); redrawAB(); } catch (x) { toast(x.message); } } },
            asking ? t("abAsking") : "✨ " + t("abAsk")))),
      sameMsg,
      el("div", { class: "rc-sum" }, el("p", {}, t("abWhen").replace("{t}", sched ? dt(sched) : t("abNow"))),
        el("p", { class: "hint" }, t("abHow")),
        others.length ? el("p", { class: "hint" }, t("abOthers").replace("{n}", others.join(", "))) : null),
      el("label", { class: "label" }, t("abType")), word,
      AB.err ? el("div", { class: "key-msg bad" }, "✗ " + AB.err) : null,
      el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close")), goBtn));
  }
  // results: side by side, the rule in plain words, and how to share the winner
  async function openAbResults(id) {
    let test = null, err = "";
    const build = (body) => {
      put(body, el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, "🅰🅱 " + t("abKicker")), el("h2", { id: "mTitle" }, t("abResults")));
      if (!test) { body.append(err ? el("div", { class: "key-msg bad" }, "✗ " + err) : el("p", { class: "hint pulse" }, t("abChecking"))); return; }
      const ms = test.metrics || [{}, {}], v = test.verdict || {};
      const rows = [["views", "abViews", (x) => fmt(x)], ["reach", "reach", (x) => fmt(x)], ["reelsSkipRate", "abSkip", (x) => x == null ? "–" : Math.round(x * 100) + "%"],
        ["igReelsAvgWatchTime", "abWatch", (x) => x ? (x / 1000).toFixed(1) + "s" : "–"], ["likes", "abLikes", fmt], ["shares", "shares", fmt], ["saves", "saves", fmt], ["follows", "follows", fmt]];
      const tb = el("table", { class: "t ab-table" }, el("thead", {}, el("tr", {}, el("th", {}), ...["A", "B"].map((l) => el("th", { class: "n" + (v.winner === l ? " ab-win" : "") }, l + (v.winner === l ? " ★" : ""))))),
        el("tbody", {}, ...rows.map(([k, lbl, f]) => el("tr", {}, el("td", {}, t(lbl) || lbl), ...ms.map((m) => el("td", { class: "n" }, f(m[k])))))));
      const win = v.winner ? test.variants.find((x) => x.label === v.winner) : null, wm = win ? ms[v.winner === "A" ? 0 : 1] : null;
      put(body, el("div", { class: "ab-hooks" }, ...test.variants.map((x) => el("p", { style: "unicode-bidi:plaintext" }, el("b", {}, x.label + ": "), (x.caption || "").split("\n")[0]))),
        el("div", { class: "hscroll" }, tb),
        el("p", { class: v.winner ? "ok-msg" : "hint" }, (v.winner ? "★ " : "") + (v.why || "")),
        win ? el("div", { class: "rc-sum" }, el("p", {}, el("b", {}, t("abShareWin").replace("{l}", win.label))), el("p", { class: "hint" }, t("abShareHow")),
          wm && wm.url ? el("a", { class: "btn sm on", href: wm.url, target: "_blank", rel: "noopener" }, t("abOpenWin").replace("{l}", win.label) + " ↗") : null) : null,
        el("p", { class: "hint" }, t("abRule")),
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => { test = null; redraw(); fetchIt(); } }, "↻ " + t("abCheckAgain")),
          el("button", { class: "btn on", type: "button", onclick: () => closeModal(renderQuestion) }, t("close"))));
    };
    const redraw = () => { if (modal.open === "abres") { const b = $("#modalBody"); b.innerHTML = ""; build(b); } };
    const fetchIt = async () => { try { test = (await abApi({ op: "results", test: id })).test; AB.tests = null; } catch (e) { err = e.message; } redraw(); renderAbCard(); };
    modal.open ? closeModal(() => showModal("abres", build)) : showModal("abres", build);
    fetchIt();
  }
  async function renderAbCard() {
    const card = $("#abCard"), box = $("#abTests");
    if (!card) return;
    if (!AB.tests) { try { AB.tests = (await abApi({ op: "list" })).tests || []; } catch (e) { AB.tests = []; } }
    card.hidden = !AB.tests.length; box.innerHTML = "";
    AB.tests.slice(0, 6).forEach((x) => box.append(el("div", { class: "ab-row" },
      el("div", {}, el("b", { style: "unicode-bidi:plaintext" }, (x.variants[0].caption || "").split("\n")[0].slice(0, 70) || x.id),
        el("div", { class: "label" }, (x.at ? dt(x.at) : dt(new Date(x.created * 1000).toISOString())) + " · " +
          (x.verdict && x.verdict.winner ? t("abWinner").replace("{l}", x.verdict.winner) : x.verdict ? t("abNoWinner") : t("abRunning")))),
      el("button", { class: "btn sm ab-check", type: "button", onclick: () => openAbResults(x.id) }, t("abCheck")))));
  }

  /* ---------- Recycle your best posts: Zernio re-posts a published post every N weeks/months with new hooks ---------- */
  const RC = { list: null, pid: "", gap: 1, freq: "month", times: 3, start: "", vs: null, word: "", busy: "", err: "", done: null, asked: 0, timer: 0 };
  async function rcApi(body) {
    let r, j = {};
    try { r = await fetch("/api/recycle", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error(t("keyNoServer")); }
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
    return j;
  }
  const rcDay = (d) => { const z = new Date(d); z.setMinutes(z.getMinutes() - z.getTimezoneOffset()); return z.toISOString().slice(0, 10); };
  function rcDefaultStart() { const d = new Date(); RC.freq === "week" ? d.setDate(d.getDate() + 7 * RC.gap) : d.setMonth(d.getMonth() + RC.gap); return rcDay(d); }
  const rcEveryTxt = (n, u) => n === 1 ? t(u === "week" ? "rcEveryWeek" : "rcEveryMonth") : t("rcEveryN").replace("{n}", n).replace("{u}", t(u === "week" ? "rcWeeks" : "rcMonths"));
  function rcStateLine(s) {
    if (!s || !s.enabled) return "";
    const every = rcEveryTxt(s.gap || 1, s.gapFreq);
    const made = s.expireCount ? t("rcMadeOf").replace("{a}", s.recycleCount || 0).replace("{b}", s.expireCount) : t("rcMade").replace("{a}", s.recycleCount || 0);
    return "♻ " + every + " · " + made + (s.nextRecycleAt ? " · " + t("rcNext") + " " + dt(s.nextRecycleAt) : "");
  }
  async function openRecycle(pid) {
    Object.assign(RC, { pid: pid || "", word: "", busy: "", err: "", done: null, vs: null });
    const build = (body) => drawRecycle(body);
    modal.open ? closeModal(() => showModal("recycle", build)) : showModal("recycle", build);
    try { RC.list = await rcApi({ op: "list", n: 8 }); } catch (e) { RC.err = e.message; }
    if (RC.pid) await rcLoad();
    redrawRC();
  }
  async function rcLoad() {
    const row = rcRow();
    if (!row) return;
    try { const st = await rcApi({ op: "state", postId: RC.pid }); row.state = { ...(st.recycling || {}), status: st.status }; } catch (e) { RC.err = e.message; }
    const s = row.state || {};
    if (s.enabled) Object.assign(RC, { gap: s.gap || 1, freq: s.gapFreq || "month", times: s.expireCount || 0 });
    RC.vs = (row.draft && row.draft.variations && row.draft.variations.length) ? row.draft.variations.slice() : (s.contentVariations || []).slice();
    RC.start = rcDefaultStart();
  }
  const rcRow = () => ((RC.list || {}).posts || []).find((r) => r.postId === RC.pid);
  function redrawRC() { if (modal.open === "recycle") { const b = $("#modalBody"), k = b.scrollTop; b.innerHTML = ""; drawRecycle(b); b.scrollTop = k; } }
  function rcSaveVs() { rcApi({ op: "variations", postId: RC.pid, variations: RC.vs }).catch((e) => toast(e.message)); }
  function rcWaitHooks() {
    clearInterval(RC.timer);
    const since = RC.asked, until = Date.now() + 5 * 60000;
    RC.timer = setInterval(async () => {
      if (modal.open !== "recycle" || Date.now() > until) { clearInterval(RC.timer); return; }
      try {
        const l = await rcApi({ op: "list", n: 8 }); const r = (l.posts || []).find((x) => x.postId === RC.pid);
        if (r && r.draft && r.draft.ts * 1000 > since && r.draft.via === "claude") { RC.list = l; RC.vs = r.draft.variations.slice(); RC.asked = 0; clearInterval(RC.timer); redrawRC(); toast(t("rcHooksIn")); }
      } catch (e) {}
    }, 4000);
  }
  function rcMetrics(m) {
    return el("div", { class: "rc-metrics" }, ...[["follows", m.follows], ["rcSavesShares", (m.saves || 0) + (m.shares || 0)], ["reach", m.reach]]
      .map(([k, v]) => el("span", { class: "rc-chip" }, el("b", {}, fmt(v)), " " + t(k))));
  }
  function drawRecycle(body) {
    put(body, el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, "♻ " + t("rcKicker")));
    const L = RC.list;
    if (!L) { body.append(el("h2", { id: "mTitle" }, t("rcTitle")), el("p", { class: "hint pulse" }, "…")); return; }
    if (!RC.pid) return drawRecycleList(body, L);
    const r = rcRow();
    if (!r) { RC.pid = ""; return drawRecycleList(body, L); }
    const s = r.state || {};
    const on = !!s.enabled;
    put(body, el("div", { class: "rc-head" }, r.thumb ? el("img", { src: r.thumb, alt: "", referrerpolicy: "no-referrer", loading: "lazy" }) : null,
        el("div", {}, el("h2", { id: "mTitle", style: "unicode-bidi:plaintext" }, (r.caption || "").split("\n")[0].slice(0, 90) || t("rcTitle")),
          el("div", { class: "label" }, r.platforms.join(" · ") + " · " + (r.publishedAt || "").slice(0, 10)), rcMetrics(r.metrics))),
      on ? el("p", { class: "ok-msg rc-on" }, rcStateLine(s)) : null,
      el("button", { class: "btn sm", type: "button", onclick: () => { RC.pid = ""; redrawRC(); } }, "← " + t("rcAll")));
    // rhythm
    const gapSel = el("select", { "aria-label": t("rcEvery") }, ...Array.from({ length: 12 }, (_, i) => el("option", { value: i + 1, selected: RC.gap === i + 1 ? "" : null }, String(i + 1))));
    gapSel.addEventListener("change", () => { RC.gap = +gapSel.value; RC.start = rcDefaultStart(); redrawRC(); });
    const timesSel = el("select", { "aria-label": t("rcStopAfter") }, el("option", { value: 0, selected: !RC.times ? "" : null }, t("rcUntilStop")),
      ...Array.from({ length: 12 }, (_, i) => el("option", { value: i + 1, selected: RC.times === i + 1 ? "" : null }, t("rcTimes").replace("{n}", i + 1))));
    timesSel.addEventListener("change", () => { RC.times = +timesSel.value; redrawRC(); });
    const startIn = el("input", { type: "date", value: RC.start, min: rcDay(new Date()) });
    startIn.addEventListener("change", () => { RC.start = startIn.value; redrawRC(); });
    put(body, el("h3", {}, t("rcRhythm")),
      el("div", { class: "rc-rhythm" }, el("span", {}, t("rcEvery")), gapSel, seg([["week", t("rcWeeks")], ["month", t("rcMonths")]], RC.freq, (v) => { RC.freq = v; RC.start = rcDefaultStart(); redrawRC(); }, "rc-freq")),
      el("div", { class: "rc-rhythm" }, el("span", {}, t("rcStopAfter")), timesSel),
      el("div", { class: "rc-rhythm" }, el("span", {}, t("rcFirst")), startIn));
    // versions
    const vs = RC.vs || [];
    const rows = vs.map((v, i) => {
      const ta = el("textarea", { rows: "4", style: "unicode-bidi:plaintext", "aria-label": t("rcVersion").replace("{n}", i + 1) }); ta.value = v;
      ta.addEventListener("change", () => { vs[i] = ta.value; rcSaveVs(); });
      return el("div", { class: "rc-v" }, el("div", { class: "row2" }, el("b", {}, t("rcVersion").replace("{n}", i + 1)),
        el("button", { class: "btn sm danger-ghost", type: "button", "aria-label": t("remove"), onclick: () => { vs.splice(i, 1); rcSaveVs(); redrawRC(); } }, "×")), ta);
    });
    const asking = RC.asked && Date.now() - RC.asked < 5 * 60000;
    put(body, el("h3", {}, t("rcVersions") + (vs.length ? " · " + vs.length : "")),
      el("p", { class: "hint" }, t("rcVersionsHint")),
      r.draft && r.draft.note ? el("p", { class: "hint" }, "PIX: " + r.draft.note) : null,
      ...rows,
      el("div", { class: "row2 rc-vbtns" },
        el("button", { class: "btn sm rc-ask", type: "button", disabled: asking ? "" : null, onclick: async (e) => {
          try { await rcApi({ op: "ask_hooks", postId: RC.pid }); flyToClaude(e.target); RC.asked = Date.now(); rcWaitHooks(); redrawRC(); } catch (x) { toast(x.message); } } },
          asking ? t("rcAsking") : "✨ " + t("rcAsk")),
        vs.length < 20 ? el("button", { class: "btn sm", type: "button", onclick: () => { vs.push(""); RC.vs = vs; redrawRC(); } }, "+ " + t("rcAdd")) : null),
      vs.filter((v) => v.trim()).length === 1 ? el("p", { class: "warn-msg" }, t("rcNeedTwo")) : null);
    // summary + go
    const nv = vs.filter((v) => v.trim()).length;
    const sentence = t("rcSentence").replace("{every}", rcEveryTxt(RC.gap, RC.freq))
      .replace("{times}", RC.times ? t("rcTimes").replace("{n}", RC.times) : t("rcUntilStop").toLowerCase())
      .replace("{what}", nv >= 2 ? t("rcWithN").replace("{n}", nv) : t("rcSame")).replace("{d}", RC.start || "…");
    const word = el("input", { type: "text", class: "rc-word", value: RC.word, placeholder: "go", spellcheck: "false", autocomplete: "off" });
    const goBtn = el("button", { class: "btn on big rc-go", type: "button", disabled: RC.word.trim().toLowerCase() !== "go" || RC.busy ? "" : null, onclick: async () => {
      RC.busy = t("rcStarting"); RC.err = ""; redrawRC();
      try {
        const res = await rcApi({ op: "enable", postId: RC.pid, gap: RC.gap, freq: RC.freq, times: RC.times || null, variations: vs.filter((v) => v.trim()), start: RC.start ? new Date(RC.start + "T09:00").toISOString() : "", confirm: RC.word });
        r.state = { ...(res.recycling || {}), status: res.status }; RC.word = ""; RC.busy = "";
        toast(res.verified ? t("rcStarted") : t("rcCheck")); RC.list = await rcApi({ op: "list", n: 8 }); redrawRC();
      } catch (e) { RC.err = e.message; RC.busy = ""; redrawRC(); } } }, RC.busy || (on ? t("rcUpdate") : t("rcStart")));
    word.addEventListener("input", () => { RC.word = word.value; goBtn.disabled = word.value.trim().toLowerCase() !== "go" || !!RC.busy; });
    put(body, el("div", { class: "rc-sum" }, el("p", {}, sentence),
        r.platforms.includes("instagram") ? el("p", { class: "hint" }, t("rcIgNote")) : null,
        el("p", { class: "hint" }, t("rcLimits"))),
      el("label", { class: "label" }, t("rcType")), word,
      RC.err ? el("div", { class: "key-msg bad" }, "✗ " + RC.err) : null,
      el("div", { class: "actions" },
        on ? el("button", { class: "btn danger-ghost rc-stop", type: "button", onclick: async () => {
          try { const res = await rcApi({ op: "disable", postId: RC.pid }); r.state = { ...(res.recycling || {}), status: res.status }; toast(res.verified ? t("rcStopped") : t("rcCheck")); RC.list = await rcApi({ op: "list", n: 8 }); redrawRC(); }
          catch (e) { RC.err = e.message; redrawRC(); } } }, t("rcStop")) : null,
        el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close")), goBtn));
  }
  function drawRecycleList(body, L) {
    put(body, el("h2", { id: "mTitle" }, t("rcTitle")), el("p", { class: "hint" }, t("rcSub")),
      RC.err ? el("div", { class: "key-msg bad" }, "✗ " + RC.err) : null,
      !L.posts.length ? el("p", { class: "empty" }, L.note || t("noData")) : null,
      el("p", { class: "label" }, t("rcActive").replace("{a}", (L.active || []).length).replaceAll("{b}", L.max || 10)),
      el("ol", { class: "rc-list" }, ...L.posts.map((r, i) => el("li", {},
        r.thumb ? el("img", { src: r.thumb, alt: "", referrerpolicy: "no-referrer", loading: "lazy" }) : el("div", { class: "np-vid" }, "—"),
        el("div", { class: "rc-li" }, el("b", { style: "unicode-bidi:plaintext" }, (r.caption || "").split("\n")[0].slice(0, 80)),
          el("span", { class: "label" }, r.platforms.join(" · ") + " · " + (r.publishedAt || "").slice(0, 10)), rcMetrics(r.metrics),
          r.state && r.state.enabled ? el("span", { class: "ok-msg" }, rcStateLine(r.state)) : null),
        el("button", { class: "btn sm on", type: "button", onclick: async () => { RC.pid = r.postId; await rcLoad(); redrawRC(); } }, r.state && r.state.enabled ? t("rcManage") : "♻ " + t("rcBtn"))))),
      el("p", { class: "hint" }, t("rcRanked")),
      el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close"))));
  }

  /* ---------- New post: from computer files, made images, or a folder (no typing paths) ---------- */
  const NP = { items: [], name: "", caption: "", busy: "", err: "", pick: null, fs: null, step: 1, folder: null, sig: "", when: null };
  const npThumb = (it) => it.image ? "/img?id=" + encodeURIComponent(it.image) : "/upl?p=" + encodeURIComponent(it.path);
  const npKey = (it) => it.image ? "image:" + it.image : it.path;
  async function npPost(body) {
    let r, j = {};
    try { r = await fetch("/api/newpost", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error(t("keyNoServer")); }
    try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
    return j;
  }
  function openNewPost(preset) {
    const today = new Date().toISOString().slice(0, 10);
    Object.assign(NP, { items: [], name: "post-" + today, caption: "", busy: "", err: "", pick: null, fs: null, step: 1, folder: null, sig: "", when: null });
    (preset && preset.images || []).forEach((g) => NP.items.push({ image: g.id, name: g.prompt.slice(0, 40), kind: "image" }));
    if (preset && preset.pick) NP.pick = preset.pick;
    const build = (body) => drawNewPost(body);
    if (modal.open && modal.open !== "np") closeModal(() => showModal("np", build));
    else { modal.open = null; showModal("np", build); }
    if (preset && preset.pick === "mine" && !IMG.st) imgRefresh().then(redrawNP).catch(() => {});
  }
  function redrawNP() { if (modal.open === "np") { const b = $("#modalBody"), k = b.scrollTop; b.innerHTML = ""; drawNewPost(b); b.scrollTop = k; } }

  function drawNewPost(body) {
    body.append(npTrack());
    if (NP.step > 1) return drawNpStep(body);
    const fileIn = el("input", { type: "file", accept: "image/png,image/jpeg,image/webp,video/mp4,video/quicktime,application/pdf," + ARCHIVE_EXT.join(","), multiple: true, hidden: true });
    fileIn.addEventListener("change", () => npUpload([...fileIn.files]));
    const n = NP.items.length, kinds = NP.items.map((x) => x.kind);
    const typeLbl = !n ? (NP.caption.trim() ? t("npTextPost") : "") : kinds.includes("archive") ? t("npArchive") : kinds.includes("video") && n === 1 ? t("npReel") : kinds.includes("document") ? "PDF" : n > 1 ? t("npCarousel").replace("{n}", n) : t("npSingle");
    put(body, el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("newPost")),
      el("h2", { id: "mTitle" }, t("npTitle")), el("p", { class: "hint" }, t("npSub")), fileIn,
      el("div", { class: "np-ways" },
        el("button", { class: "np-way", type: "button", onclick: () => fileIn.click() }, el("b", {}, "🖼  " + t("npFromPc")), el("span", { class: "hint" }, t("npFromPcHint"))),
        el("button", { class: "np-way" + (NP.pick === "mine" ? " on" : ""), type: "button", onclick: async () => { NP.pick = NP.pick === "mine" ? null : "mine"; if (!IMG.st) { try { await imgRefresh(); } catch (e) {} } redrawNP(); } },
          el("b", {}, "✦  " + t("npFromMine")), el("span", { class: "hint" }, t("npFromMineHint"))),
        el("button", { class: "np-way", type: "button", onclick: npFolder }, el("b", {}, "📁  " + t("npFromFolder")), el("span", { class: "hint" }, t("npFromFolderHint"))),
        el("button", { class: "np-way np-createimg", type: "button", onclick: () => { IMG.edit = ""; IMG.last = []; openImage({ forNP: true }); } }, el("b", {}, "✎  " + t("npCreateImg")), el("span", { class: "hint" }, t("npCreateImgHint")))));
    if (NP.pick === "mine") body.append(npMinePicker());
    if (NP.fs) body.append(npExplorer());
    const drop = el("div", { class: "np-drop" + (n ? " has" : "") },
      n ? el("ol", { class: "np-items" }, ...NP.items.map((it, i) => el("li", {},
        el("span", { class: "np-n" }, String(i + 1)),
        it.kind === "archive" ? el("div", { class: "np-vid" }, "🗜 " + (it.name || "archive")) : it.kind === "video" ? el("div", { class: "np-vid" }, "▶ " + (it.name || "video")) : it.kind === "document" ? el("div", { class: "np-vid" }, "PDF") : el("img", { src: npThumb(it), alt: "" }),
        el("div", { class: "np-ctl" },
          el("button", { class: "btn sm", type: "button", disabled: i === 0 ? "" : null, "aria-label": t("npEarlier"), onclick: () => { NP.items.splice(i - 1, 0, NP.items.splice(i, 1)[0]); redrawNP(); } }, "←"),
          el("button", { class: "btn sm", type: "button", disabled: i === n - 1 ? "" : null, "aria-label": t("npLater"), onclick: () => { NP.items.splice(i + 1, 0, NP.items.splice(i, 1)[0]); redrawNP(); } }, "→"),
          el("button", { class: "btn sm danger-ghost", type: "button", "aria-label": t("remove"), onclick: () => { NP.items.splice(i, 1); redrawNP(); } }, "×")))))
        : el("p", { class: "hint" }, t("npDrop")));
    drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("over"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("over"));
    drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); npUpload([...e.dataTransfer.files]); });
    const nameIn = el("input", { type: "text", class: "np-name", value: NP.name, spellcheck: "false", "aria-label": t("npName") });
    nameIn.addEventListener("input", () => { NP.name = nameIn.value; });
    const cap = el("textarea", { rows: "4", class: "np-cap", placeholder: t("npCapPh"), "aria-label": t("npCap") });
    cap.value = NP.caption; cap.addEventListener("input", () => { NP.caption = cap.value; createBtn.textContent = (NP.caption.trim() ? t("npNextCheck") : t("npNextClaude")) + " →";
      createBtn.disabled = (!n && !NP.caption.trim()) || !!NP.busy; const tl = body.querySelector(".np-typelbl"); if (tl && !n) tl.textContent = NP.caption.trim() ? t("npTextPost") : ""; });
    const createBtn = el("button", { class: "btn on big", type: "button", disabled: (!n && !NP.caption.trim()) || NP.busy ? "" : null, onclick: npCreate },
      NP.busy || (NP.caption.trim() ? t("npNextCheck") + " →" : t("npNextClaude") + " →"));
    put(body, el("div", { class: "img-step" }, el("b", {}, t("npMedia")), el("span", { class: "label np-typelbl" }, typeLbl)), drop,
      !n ? el("p", { class: "hint np-texthint" }, t("npTextHint")) : null,
      el("div", { class: "np-fields" },
        el("label", { class: "label" }, t("npName")), el("div", {}, nameIn, el("small", { class: "hint" }, t("npWhere").replace("{f}", "my-posts/" + (NP.name || "…")))),
        el("label", { class: "label" }, t("npCap")), el("div", {}, cap, el("small", { class: "hint" }, t("npCapHint")))),
      NP.err ? el("div", { class: "key-msg bad" }, "✗ " + NP.err) : null,
      el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")), createBtn),
      el("p", { class: "hint" }, t("npChat")));
  }

  function npMinePicker() {
    const g = (IMG.st && IMG.st.gallery) || [];
    const on = new Set(NP.items.filter((x) => x.image).map((x) => x.image));
    return el("div", { class: "img-picker" }, el("div", { class: "row2" }, el("span", { class: "label" }, g.length ? t("npMineHint") : t("imgNone")),
      el("button", { class: "btn sm", type: "button", onclick: () => { NP.pick = null; redrawNP(); } }, t("imgPickDone"))),
      el("div", { class: "img-refs pick" }, ...g.map((x) => el("button", { class: "pickref" + (on.has(x.id) ? " on" : ""), type: "button", title: x.prompt, "aria-pressed": String(on.has(x.id)),
        onclick: () => { if (on.has(x.id)) NP.items = NP.items.filter((y) => y.image !== x.id); else NP.items.push({ image: x.id, name: x.prompt.slice(0, 40), kind: "image" }); redrawNP(); } },
        el("img", { src: "/img?id=" + encodeURIComponent(x.id), alt: "", loading: "lazy" }), on.has(x.id) ? el("i", {}, String(NP.items.findIndex((y) => y.image === x.id) + 1)) : null))));
  }

  const ARCHIVE_EXT = [".zip", ".tar", ".tar.gz", ".tgz", ".tar.bz2", ".tbz2", ".tbz", ".tar.xz", ".txz", ".7z", ".rar", ".iso", ".cab", ".xar", ".lzh", ".cpio"];
  async function npUpload(files) {
    const isArc = (f) => ARCHIVE_EXT.some((e) => f.name.toLowerCase().endsWith(e));
    const ok = files.filter((f) => isArc(f) || /^(image\/(png|jpeg|webp)|video\/(mp4|quicktime)|application\/pdf)$/.test(f.type));
    if (!ok.length) { NP.err = t("npBadFile"); redrawNP(); return; }
    if ((ok.some(isArc) && (ok.length > 1 || NP.items.length)) || NP.items.some((x) => x.kind === "archive")) { NP.err = t("npArchiveAlone"); redrawNP(); return; }
    NP.err = "";
    for (let i = 0; i < ok.length; i++) {
      NP.busy = t("npUploading").replace("{i}", i + 1).replace("{n}", ok.length); redrawNP();
      try {
        const r = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": "application/octet-stream", "X-BPS-Token": TOKEN, "X-File-Name": encodeURIComponent(ok[i].name) }, body: ok[i] }).then((x) => x.json());
        if (!r.ok) throw new Error(r.error);
        NP.items.push({ path: r.path, name: r.name, kind: r.kind });
      } catch (e) { NP.err = e.message; }
    }
    NP.busy = ""; redrawNP();
  }

  async function npCreate() {
    if ((!NP.items.length && !NP.caption.trim()) || NP.busy) return;
    NP.busy = t("npCreating"); NP.err = ""; redrawNP();
    try {
      const r = await npPost({ op: "create", files: NP.items.map(npKey), name: NP.name, caption: NP.caption });
      npDone(r);
    } catch (e) { NP.err = e.message; NP.busy = ""; redrawNP(); }
  }
  async function npDone(r) {
    if (r.posts && r.posts.length > 1) { NP.busy = ""; toast(t("npArchiveMany").replace("{n}", r.posts.length)); closeModal(() => openBatch()); return; }
    NP.busy = ""; NP.folder = r.folder; NP.step = 2; NP.sig = "";
    lastSig = ""; await load(false);
    redrawNP();
  }

  /* ---------- New post steps 2-4: check & improve → time → review & schedule ---------- */
  function npTrack() {
    const names = ["npStep1", "npStep2", "npStep3", "npStep4"];
    return el("ol", { class: "np-track" }, names.map((k, i) => el("li", { class: (i + 1 < NP.step ? "done" : i + 1 === NP.step ? "current" : "") },
      el("span", { class: "dot" }, i + 1 < NP.step ? "✓" : String(i + 1)), el("span", {}, t(k)))));
  }
  const npPlan = () => {
    const p = state.data && state.data.plan, f = (NP.folder || "").replace(/\/+$/, "");
    return p && f && String(p.folder || "").replace(/\/+$/, "").endsWith(f) ? p : null;
  };
  // the window follows the plan live (checks, Claude's fixes, score) without losing what you type
  function npLive() {
    if (modal.open !== "np" || NP.step < 2 || NP.step > 4) return;     // 5 = publishing / result on screen
    const p = npPlan(), q = state.data && state.data.question;
    const sig = JSON.stringify([p && [p.captions, p.checks, p.score, p.schedule, p.dm, p.fixRequests, p.status, p.cover], q && q.id]);
    if (sig === NP.sig) return;
    const a = document.activeElement;
    if (NP.sig && a && $("#modalBody").contains(a) && /TEXTAREA|INPUT/.test(a.tagName) && a.dataset.dirty) return;
    redrawNP();
  }
  const npHead = (n, title) => [el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("newPost") + " · " + t("npStepOf").replace("{n}", n)), el("h2", { id: "mTitle" }, title)];
  function drawNpStep(body) {
    const p = npPlan();
    const q = state.data && state.data.question;
    NP.sig = JSON.stringify([p && [p.captions, p.checks, p.score, p.schedule, p.dm, p.fixRequests, p.status, p.cover], q && q.id]);
    const closeBtn = el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("npCloseKeep"));
    if (!p) {
      body.append(...npHead(2, t("npStep2")), el("div", { class: "np-wait" }, el("b", { class: "pulse" }, NP.items.length && !NP.caption.trim() ? t("npWriting") : t("npChecking")),
        el("p", { class: "hint" }, t("npWritingHint"))), el("div", { class: "actions" }, closeBtn));
      return;
    }
    if (["published", "scheduled"].includes(p.status)) { NP.step = 4; }
    if (NP.step === 2) return npChecks(body, p, q, closeBtn);
    if (NP.step === 3) return npTime(body, p, closeBtn);
    return npReview(body, p, closeBtn);
  }

  function npChecks(body, p, q, closeBtn) {
    body.append(...npHead(2, t("npStep2")));
    // media strip + scores
    const strip = el("div", { class: "np-strip" }, (p.media || []).slice(0, 10).map((m) =>
      m.kind === "image" ? el("img", { src: planMedia(p.id, m.file), alt: "" }) : el("div", { class: "np-vid" }, m.kind === "video" ? "▶" : "PDF")));
    const scores = el("div", { class: "chips" }, Object.entries(p.score || {}).map(([pl, v]) =>
      el("span", { class: "chip " + (v.value >= 80 ? "ok" : v.value >= 60 ? "" : "bad") }, `${pl} ${v.value}/100`)));
    body.append(strip, scores);
    // caption: one box when all platforms share it
    const caps = p.captions || {}, plats = p.platforms || [];
    const same = new Set(plats.map((pl) => caps[pl] || "")).size <= 1;
    const err = el("div", { class: "err", role: "alert" });
    const boxes = (same ? [null] : plats).map((pl) => {
      const ta = el("textarea", { rows: 7, class: "np-cap np-cap2", style: "unicode-bidi:plaintext", "aria-label": pl ? t("npCaptionFor").replace("{p}", pl) : t("npCaptionAll") });
      ta.value = pl ? caps[pl] || "" : caps[plats[0]] || "";
      ta.addEventListener("input", () => { ta.dataset.dirty = "1"; });
      return { pl, ta };
    });
    body.append(...boxes.map(({ pl, ta }) => el("div", { class: "field" }, el("label", { class: "label" }, pl ? t("npCaptionFor").replace("{p}", pl) : t("npCaptionAll")), ta)),
      el("div", { class: "row2" }, el("button", { class: "btn", type: "button", onclick: async () => {
        err.textContent = "";
        try {
          for (const { pl, ta } of boxes) if (ta.dataset.dirty) await post("/api/plan", { op: "caption", text: ta.value, ...(pl ? { platform: pl } : {}) });
          boxes.forEach(({ ta }) => delete ta.dataset.dirty);
          toast(t("npSavedCheck")); lastSig = ""; NP.sig = ""; await load(false);
        } catch (e) { err.textContent = e.message; }
      } }, "↻ " + t("npSaveCheck"))), err);
    { const bar = rwBar(p, () => showModal("np", (b) => drawNewPost(b))); if (bar) body.append(bar); }
    // Claude's suggestion, right here (the pop-up waits while this window is open)
    if (q && q.kind === "fix") body.append(npSuggestion(q));
    // what to fix
    const bad = (p.checks || []).filter((c) => c.status === "fail" || c.status === "warn").sort((a, b) => (a.status === "fail" ? -1 : 1) - (b.status === "fail" ? -1 : 1));
    const good = (p.checks || []).filter((c) => c.status === "pass");
    if (bad.length) {
      const ul = el("ul", { class: "np-checks" });
      bad.forEach((c) => {
        const key = c.id + ":" + (c.platform || "");
        const fr = (p.fixRequests || {})[key];
        const busy = fr && fr.status === "requested";
        ul.append(el("li", { class: c.status },
          el("span", { class: "tag " + c.status }, c.status.toUpperCase()),
          el("div", {}, el("b", {}, c.msg), c.fix ? el("div", { class: "hint" }, c.fix) : null, el("small", { class: "label" }, c.platform || "")),
          /^(tiktok|snapchat)\./.test(c.id) ? el("span", { class: "hint" }, "↓ " + t("nsTitle"))
          : busy ? el("span", { class: "hint pulse" }, t("npFixing"))
            : el("button", { class: "btn sm", type: "button", onclick: async (e) => {
              e.target.disabled = true;
              try { await post("/api/fixrequest", { check: c.id, platform: c.platform || "", msg: c.msg }); flyToClaude(e.target); lastSig = ""; NP.sig = ""; await load(false); }
              catch (x) { toast(x.message); e.target.disabled = false; }
            } }, "✨ " + t("npAskFix"))));
      });
      body.append(el("h3", {}, t("npToFix") + " · " + bad.length), ul);
    } else body.append(el("p", { class: "ok-msg" }, "✓ " + t("npAllGood")));
    if (hasNetSettings(p)) body.append(el("h3", {}, t("nsTitle")), netSettingsUI(p, () => { NP.sig = ""; npLive(); }));
    if (good.length) body.append(el("details", { class: "np-passed" }, el("summary", {}, "✓ " + t("npPassed").replace("{n}", good.length)),
      el("ul", {}, good.map((c) => el("li", {}, (c.platform ? c.platform + ": " : "") + c.msg)))));
    const blocking = (p.checks || []).some((c) => c.status === "fail");
    put(body, blocking ? el("p", { class: "warn-msg" }, t("npBlockedNext")) : null,
      el("div", { class: "actions" }, closeBtn,
        el("button", { class: "btn on big", type: "button", onclick: () => { NP.step = 3; redrawNP(); } }, t("npNextTime") + " →")));
  }

  function npSuggestion(q) {
    const s = q.suggestion || {}, r0 = (s.rows || [])[0] || {};
    const d = diff(r0.before || "", s.after || "");
    const editor = el("textarea", { rows: 7, style: "display:none;unicode-bidi:plaintext" }); editor.value = s.after || "";
    editor.addEventListener("input", () => { editor.dataset.dirty = "1"; });
    const after = el("div", { class: "fixcol after", html: d.after });
    const err = el("div", { class: "err", role: "alert" });
    const send = async (answer, extra = {}) => {
      try { await post("/api/answer", { id: q.id, answer, ...extra }); toast(t("npSugSent")); state.data.question = null; lastSig = ""; NP.sig = ""; await load(false); redrawNP(); }
      catch (e) { err.textContent = e.message; }
    };
    let editing = false;
    return el("div", { class: "np-sug" },
      el("div", { class: "row2" }, el("b", {}, "✨ " + t("npSugReady")),
        el("span", { class: "scorejump sm" }, el("span", { class: "from" }, r0.scoreBefore), el("span", { class: "arrow" }), el("span", { class: "to" }, r0.scoreAfter))),
      s.reasons && s.reasons.length ? el("ul", { class: "reasons" }, s.reasons.map((x) => el("li", {}, x))) : null,
      el("div", { class: "fixrow" }, el("div", {}, el("div", { class: "label" }, t("before")), el("div", { class: "fixcol", html: d.before })),
        el("div", {}, el("div", { class: "label" }, t("after")), after, editor)), err,
      el("div", { class: "actions" },
        el("button", { class: "btn", type: "button", onclick: () => send("reject") }, t("npReject")),
        el("button", { class: "btn", type: "button", onclick: (e) => {
          if (!editing) { editing = true; after.style.display = "none"; editor.style.display = "block"; editor.focus(); e.target.textContent = t("saveEdit"); }
          else send("edit", { edited: editor.value });
        } }, t("npEditSug")),
        el("button", { class: "btn on", type: "button", onclick: () => (editing ? send("edit", { edited: editor.value }) : send("approve")) }, "✓ " + t("npApprove"))));
  }

  function npNextAt(day, hour) {         // the next time this weekday + hour comes round, at least 15 min ahead
    const d = new Date(); d.setSeconds(0, 0); d.setMinutes(0); d.setHours(hour);
    let add = (day - d.getDay() + 7) % 7;
    d.setDate(d.getDate() + add);
    if (d.getTime() < Date.now() + 15 * 60000) d.setDate(d.getDate() + 7);
    return d;
  }
  const localIso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  function npTime(body, p, closeBtn) {
    body.append(...npHead(3, t("npStep3")));
    const sch = p.schedule || {};
    if (!NP.when) NP.when = sch.mode === "now" ? "now" : sch.at ? localIso(new Date(sch.at)) : null;
    const err = el("div", { class: "err", role: "alert" });
    const slots = ((p.bestTime && p.bestTime.slots) || []).slice(0, 3);
    const pick = (v) => { NP.when = v; redrawNP(); };
    if (slots.length) {
      body.append(el("h3", {}, t("npBest")), el("p", { class: "hint" }, t("npBestHint")),
        el("div", { class: "np-slots" }, slots.map((sl, i) => {
          const at = npNextAt(sl.day, sl.hour), v = localIso(at);
          return el("button", { class: "np-slot" + (NP.when === v ? " on" : ""), type: "button", "aria-pressed": String(NP.when === v), onclick: () => pick(v) },
            el("span", { class: "rk" }, String(i + 1)),
            el("b", {}, at.toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short" }) + " · " + hourLabel(sl.hour)),
            el("small", {}, (sl.lift >= 0 ? "+" : "") + sl.lift + "% · n=" + sl.posts + " · " + sl.confidence));
        })));
    } else body.append(el("p", { class: "hint" }, t("npNoBest")));
    const any = el("input", { type: "datetime-local", min: localIso(new Date(Date.now() + 16 * 60000)), value: NP.when && NP.when !== "now" ? NP.when : "" });
    any.addEventListener("change", () => { NP.when = any.value || null; });
    const now = el("label", { class: "check-row" }, el("input", { type: "radio", name: "npnow", checked: NP.when === "now" ? "" : null, onchange: () => pick("now") }), el("span", {}, t("npNow")));
    body.append(el("h3", {}, t("npPickAny")), el("div", { class: "row2" }, any), now, err,
      el("div", { class: "actions" },
        el("button", { class: "btn", type: "button", onclick: () => { NP.step = 2; redrawNP(); } }, "← " + t("npBack")),
        el("button", { class: "btn on big", type: "button", onclick: async () => {
          err.textContent = "";
          if (!NP.when) { err.textContent = t("npNoTime"); return; }
          try {
            await post("/api/plan", NP.when === "now" ? { op: "time", now: true } : { op: "time", at: NP.when });
            NP.step = 4; lastSig = ""; NP.sig = ""; await load(false); redrawNP();
          } catch (e) { err.textContent = e.message; }
        } }, t("npNextReview") + " →")));
  }

  function npReview(body, p, closeBtn) {
    body.append(...npHead(4, t("npStep4")));
    if (["published", "scheduled"].includes(p.status)) {
      body.append(el("p", { class: "ok-msg" }, "✓ " + (p.status === "published" ? t("published") : t("jScheduled"))),
        el("div", { class: "actions" }, el("button", { class: "btn on", type: "button", onclick: () => closeModal(() => { state.zfilter = "all"; go("posts"); }) }, t("seeInPosts"))));
      return;
    }
    const acc = (state.data.config && state.data.config.accounts) || {};
    const sch = p.schedule || {};
    const sum = el("dl", { class: "sum" });
    const add = (k, v) => sum.append(el("dt", {}, t(k)), el("dd", {}, v));
    add("platforms", (p.platforms || []).map((pl) => pl + (acc[pl] && acc[pl].username ? " @" + acc[pl].username : "")).join(" · "));
    add("when", sch.mode === "now" ? t("pubNow") : sch.at ? dt(sch.at) : "—");
    add("score", Object.entries(p.score || {}).map(([k, v]) => `${k} ${v.value}`).join(" · "));
    add("dmGift", p.dm && p.dm.enabled ? giftSentence(p.dm) : t("off"));
    const capOne = (p.captions || {})[(p.platforms || [])[0]] || "";
    put(body, el("div", { class: "np-strip" }, (p.media || []).slice(0, 10).map((m) =>
      m.kind === "image" ? el("img", { src: planMedia(p.id, m.file), alt: "" }) : el("div", { class: "np-vid" }, m.kind === "video" ? "▶" : "PDF"))),
      el("div", { class: "np-capview", style: "unicode-bidi:plaintext" }, capOne), sum,
      hasNetSettings(p) ? netSettingsUI(p, () => { NP.sig = ""; npLive(); }) : null,
      p.type === "reel" && !p.cover ? el("p", { class: "hint" }, t("npCoverHint")) : null,
      el("div", { class: "row2" }, el("button", { class: "btn sm", type: "button", onclick: () => openGift(() => showModal("np", (b) => drawNewPost(b))) },
        "🎁 " + (p.dm && p.dm.enabled ? t("npGiftEdit") : t("npGiftAdd")))));
    const blocking = (p.checks || []).filter((c) => c.status === "fail");
    const back = el("button", { class: "btn", type: "button", onclick: () => { NP.step = blocking.length ? 2 : 3; redrawNP(); } }, "← " + t("npBack"));
    if (blocking.length || !(sch.mode === "now" || sch.at)) {
      if (blocking.length) body.append(el("div", { class: "pub-block" }, el("b", {}, t("pubBlocked")), el("ul", {}, blocking.map((c) => el("li", {}, `${c.platform}: ${c.msg}`)))));
      body.append(el("div", { class: "actions" }, back));
      return;
    }
    const inp = el("input", { type: "text", class: "go-input", placeholder: "go", autocomplete: "off", spellcheck: "false", "aria-label": t("typeGo").replace("{w}", "go") });
    const btn = el("button", { class: "btn on big", type: "button", disabled: true }, sch.mode === "now" ? t("npPublishNow") : t("npSchedule"));
    inp.addEventListener("input", () => { inp.dataset.dirty = "1"; btn.disabled = inp.value.trim().toLowerCase() !== "go"; });
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !btn.disabled) btn.click(); });
    btn.addEventListener("click", () => { NP.step = 5; doPublish($("#modalBody"), inp.value); });
    body.append(el("div", { class: "field" }, el("label", { class: "label" }, t("typeGo").replace("{w}", "go")), inp),
      el("div", { class: "actions" }, back, btn));
  }

  async function npFolder() {
    NP.busy = t("bBrowseWait"); NP.err = ""; redrawNP();
    try {
      const r = await npPost({ op: "pick" });
      const pk = r.pick || {};
      if (pk.ok && pk.folders && pk.folders.length) { NP.busy = t("npCreating"); redrawNP(); npDone(await npPost({ op: "folder", path: pk.folders[0] })); return; }
      if (pk.ok) { NP.busy = ""; redrawNP(); return; }           // cancelled
      NP.busy = ""; await npOpenFs("");                          // no system picker: built-in browser
    } catch (e) { NP.err = e.message; NP.busy = ""; redrawNP(); }
  }
  async function npOpenFs(path) {
    try { NP.fs = await fetch("/api/fs?path=" + encodeURIComponent(path || ""), { cache: "no-store" }).then((x) => x.json()); } catch (e) { NP.err = e.message; }
    redrawNP();
  }
  function npExplorer() {
    const d = NP.fs;
    const list = el("ul", { class: "bfs" });
    if (!d.dirs.length) list.append(el("li", { class: "empty" }, t("zNone")));
    d.dirs.forEach((x) => list.append(el("li", { class: x.post ? "post" : "" },
      el("span", { class: "bfico", "aria-hidden": "true" }, x.post ? "▣" : "▸"),
      el("button", { class: "lnk", type: "button", onclick: () => npOpenFs(x.path) }, x.name),
      x.post ? el("span", { class: "conf high" }, t("bPostTag")) : null)));
    return el("div", { class: "bexp" }, el("div", { class: "bexp-head" }, el("h3", {}, t("bExplorer")),
        el("span", { class: "row2" },
          el("button", { class: "btn", type: "button", disabled: d.parent ? null : "", onclick: () => npOpenFs(d.parent) }, "↑ " + t("bUp")),
          el("button", { class: "btn", type: "button", onclick: () => npOpenFs(d.home) }, t("bHome")),
          el("button", { class: "btn", type: "button", onclick: () => npOpenFs(d.workspace) }, t("bWs")))),
      el("div", { class: "mono hint" }, d.path), list,
      el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => { NP.fs = null; redrawNP(); } }, t("cancel")),
        el("button", { class: "btn on", type: "button", onclick: async () => { try { NP.busy = t("npCreating"); redrawNP(); npDone(await npPost({ op: "folder", path: d.path })); } catch (e) { NP.err = e.message; NP.busy = ""; redrawNP(); } } },
          t("npUseFolder"))));
  }

  /* ---------- settings drawer ---------- */
  const drawer = $("#drawer");
  const openDrawer = () => { drawer.hidden = false; overlay(); requestAnimationFrame(() => drawer.classList.add("open")); };
  const closeDrawer = () => { drawer.classList.remove("open"); setTimeout(() => { drawer.hidden = true; overlay(); }, reduced ? 0 : 260); };
  $("#drawerBtn").addEventListener("click", () => { openDrawer(); renderGuide(); });
  $("#drawerClose").addEventListener("click", closeDrawer);
  $("#drawerDim").addEventListener("click", closeDrawer);

  /* ---------- the full guide (Settings → About): every feature and how to use it ---------- */
  const GUIDE = {
    en: [
      ["Get started", [
        "Open Claude Code in your posts folder and type <code>/200bps-publish set me up</code>. This dashboard opens by itself.",
        "<b>The top of the dashboard</b>: the curve is your growth (lime is steady work, the red dot is the breakthrough). The strip under it rolls your own numbers from Zernio: followers, streak, 7-day reach, engagement, follows, the post score and your best slot (hover to pause). A post score of 100 gets the red breakthrough dot. Move the mouse to light up the grid.",
        "<b>PIX, your assistant</b>: PIX (the 200bps screen mascot) in the bottom corner is always there. Click it or press <b>N</b> to write to PIX. <b>Drop files anywhere</b> on the page (or <b>📎 Attach</b>, or paste) to send them with the note. PIX is a live 3D figure: it follows your mouse, blinks, bounces when you press it, and shows what PIX is doing (listening, typing, thinking, thumbs-up, shrug). PIX's replies pop up right next to it; questions still open a window. Anything running can be stopped: <b>■ Stop</b> in the jobs list or under your note. A short splash plays when you open the dashboard; click it to skip.",
        "<b>Talk to PIX like a person</b>: ask how anything here works (\"how do I recycle a post?\"), or ask it to do things (\"fit this caption for LinkedIn\", \"make a carousel cover\", \"move Friday's post to 7 PM\"). It does them and tells you the result; anything public still waits for your yes or a typed go. Hover PIX for a trick, wiggle the mouse over it, or press it.",
        "<b>Post to</b> (Post tab): tap a network to switch it on or off for this post. <b>Posts</b>: ▶ on a video plays it with sound inside the dashboard, with its results (reach, likes, saves…). <b>Inbox</b>: <b>⊘ Ignore</b> a comment that needs no reply (or <b>Ignore all</b>); Undo is right there.",
        "<b>Heatmap verdict</b>: point at any hour for a small card: <b>Good / OK / Weak time</b> compared with a typical hour, and how carousels, videos and photos did there, per network. From your own posts only.",
        "<b>Quick moves</b>: press <b>1-6</b> to switch tabs (Today, Post, Posts, Plan, Growth, Inbox); click any number in the strip to jump to it. In <b>Checks</b>, passed checks fold into one line so what needs you stands out. In the <b>heatmap</b>, the two lines on top say what it means; point at an hour to read its numbers.",
        "Paste your Zernio API key in the <b>Connect Zernio</b> card and press Save. It's tested right away and stays in this folder's .env file.",
        "Answer the one-time setup questions (accounts, keywords, words to avoid, goal…), or say \"defaults\".",
        "Connect Instagram, LinkedIn, <b>Facebook</b>, <b>TikTok</b> or <b>Snapchat</b> from <b>Posts → + Connect account</b>. You approve on the network's own site.",
        "<b>Zernio's account limit</b>: Zernio connects only 2 accounts until you add a payment method to your Zernio account. If you reach it, the dashboard says so in a window (and Settings → Accounts shows “2 of 2 accounts used”), with <b>Open Zernio ↗</b> and <b>Try again</b>. It's Zernio's rule; your posts and connected accounts keep working.",
        "A post goes to every connected network that can show it: TikTok takes videos and photo posts (no PDFs); Snapchat takes one photo or one video. Skipped networks are listed with the reason.",
        "<b>TikTok</b> needs two things from you before it can be scheduled: who can see it, and your OK that you previewed the post and agree to post it (asked again if the caption or media change). You can also set comments, duets, stitches, a promotional label, an AI label, or send it to your TikTok inbox as a draft.",
        "<b>Facebook</b> (a Page): Feed post (text, a photo, up to 10 photos, or a video; no mixing), Reel (one vertical video, 3-90 s, optional title) or Story (one item, 24 hours, no caption). Add a first comment, save it as a draft in Facebook's Publishing Tools, and pick the Page if you have several.",
        "<b>Snapchat</b>: choose Story (24 hours, no caption), Saved story (stays on your Public Profile, title up to 45 characters) or Spotlight (video only, caption up to 160). Snapchat needs a Public Profile."]],
      ["Today: start here", [
        "<b>Today</b> is the first tab (press <b>1</b>). At the top: how many things need you, or <b>All clear</b>.",
        "<b>Needs you</b>, most urgent first, each with one button: PIX waiting for an answer, a post that failed, a post with a time that is only on this computer (nothing goes out until you press Publish and type go), comments and messages waiting for you, Trial Reels at 3 days, posts that arrived from Content OS.",
        "<b>Coming up</b>: the next 7 days, every post with its time, type and networks. Click one to open it. A day with no post shows <b>＋ Plan a post</b>.",
        "<b>Today in Simple</b>: only the essentials: what needs you, the days that have posts (the free days together in one row of <b>＋</b> buttons) and three big buttons: New post, Note to PIX, Point at something. A line at the bottom says what Pro adds.",
        "<b>Today in Pro</b>: also <b>your numbers</b> on top (followers, reach, engagement and new follows for 7 days, DM gifts sent and how many opened the link; click one for Growth or Leads), an alert when 3 or more days this week have no post (with Batch schedule), <b>★ the best hour</b> next to each free day (from your own results, only when it beats your average), Trial Reels at 3 days, and every tool (Batch schedule, Create an image, Trial Reels, Leads).",
        "<b>Start something</b>: New post, Batch schedule, Create an image, Note to PIX, Point at something.",
        "<b>Simple or Pro</b> (top of Today, Settings → Preferences, or Ctrl+K): Simple shows the everyday tools and hides the advanced ones (hook tests, recycling, Stories from a post, Trial Reels, the Profile view, Interactions, the change list, Growth per network, Audience, the build number). Pro shows everything. Nothing is switched off. New users start Simple; if you already had posts you start Pro.",
      ]],
      ["Publish one post", [
        "Make one folder per post: <code>caption.txt</code> plus images, one video (Reel) or a PDF. Optional: <code>caption.linkedin.txt</code>, <code>cover.jpg</code> (the Reel cover; with no video it is the first slide).",
        "Type <code>/200bps-publish posts/my-post</code> in Claude Code, or use the <b>New post</b> card: photos or video from your computer, your images, a post folder, or <b>Create an image</b>.",
        "<b>Archive (.zip, .7z, .rar…):</b> add it like a photo, or pick a folder that holds it. It's unpacked and opened as the post.",
        "<b>PDF + photos:</b> LinkedIn gets the PDF; the other networks get the photos.",
        "<b>Instagram Reels</b> can be up to 15 minutes long.",
        "<b>🧪 Trial Reel</b> (an Instagram Reel: Post tab → Network settings → Instagram, or New post step 2): tick <b>Trial Reel</b> and Instagram shows it to non-followers first. <b>After the trial</b>: <b>Automatic</b> shares it to your followers if it does well; <b>Manual</b> lets you share it yourself in the Instagram app. Only when it's first posted: a Reel already live can't become a trial. The default for new Reels is in Settings → Preferences (Off unless you change it). Posts shows a <b>Trial</b> badge.",
        "<b>🧪 Trial tracker</b> (Posts → <b>Trial Reels</b>, or Ctrl+K → trial): <b>Live now</b> lists every Trial Reel that is live, with how many days it has been a trial and its views. From day 3 a card also appears at the top. <b>Make it a regular Reel</b> shows the two real ways: <b>1. Share it in Instagram</b> (opens the Reel; you press Share there, then <b>I shared it</b> here) or <b>2. Post it again as a normal Reel</b> (same video and caption, a time you pick, your typed go). <b>Keep it a trial</b> closes the question. No app can switch a live Trial Reel itself: Instagram allows that only inside its own app.",
        "<b>⭕ Story</b>: two ways. <b>A new post as a Story</b>: Post tab → Network settings → Instagram → <b>Story</b> (one photo or video; no caption, first comment or gift on a Story). <b>A post you already have</b>: right-click it in Posts or the calendar (or open it) → <b>Story…</b>: tick the slides (the cover is ticked), choose Instagram and/or Facebook, then <b>With the post</b> (5 minutes after it), <b>Pick a time</b> or <b>Now</b>, and type go. Each slide is its own Story, a minute apart. Instagram lets apps post only the photo or video: stickers, GIFs, links, music and the re-share sticker are added in the Instagram app.",
        "<b>Text post, LinkedIn poll or repost:</b> in <b>New post</b>, add no media and just write the caption. In step 2 (or Post tab → Network settings → LinkedIn) pick <b>Poll</b> (a question, 2-4 choices up to 30 characters, open 1 day to 2 weeks) or <b>Repost</b> (paste a LinkedIn post link; your caption becomes your comment). Facebook, if on, gets the caption as a text post.",
        "<b>See your poll any time:</b> before scheduling, in the Post tab's Preview; after scheduling or posting, open it in Posts or Plan: the poll card, how long it's open (time left once live), LinkedIn's impressions, reactions and comments, and <b>See the votes on LinkedIn ↗</b> (LinkedIn doesn't share votes with apps).",
        "<b>Fix = one version per network</b>: on a post with 2+ networks, <b>Ask PIX to fix</b> on any check writes a caption for each network (its own length, hook, tone and hashtags) and the same Fix button opens them side by side: use all, some, edit, or no thanks.",
        "<b>The gift is Instagram only</b>: people follow you, comment your keyword, and the link comes in their DM (the follow is checked inside the DM). The Instagram caption must say so (a check warns if it doesn't); other networks don't ask for the keyword, because nothing is sent there: on LinkedIn and Facebook the link goes right in the caption, with a follow line and a question; TikTok and Snapchat say “link in bio”. Checks warn if a caption gets this wrong.",
        "<b>✨ Fit it for every network</b> (Post tab under the caption, New post step 2, or Ctrl+K; a post with 2+ networks): PIX writes one version per network (hook placement, tone, length and hashtag limits), same message in your voice. <b>Review</b> shows each next to the current caption with the score change; edit, <b>Use this</b>, <b>Use all</b> or <b>No thanks</b>. Undo from Changes.",
        "<b>Several accounts on one network?</b> Tick them under <b>Post to these accounts</b>. Same caption on each.",
        "<b>New post in 4 steps:</b> pick the media and type a caption (or leave it to PIX), then <b>Check & improve</b> (edit the caption yourself or ask PIX to fix each item; its before/after appears right there), <b>Time</b> (your best slots, any day and minute, or right away) and <b>Review & schedule</b> (add a gift, type <b>go</b>).",
        "Follow the path at the top of the Post tab: <b>Check → Cover → Time → Gift → Go</b>. \"Next step\" always does the next thing.",
        "<b>Check:</b> red items block publishing. Click one and PIX shows a before/after; approve, edit or reject. Your original is kept.",
        "<b>Score (0-100):</b> how ready the post is, with the tips that raise it.",
        "<b>Cover</b> (Reels): a frame, your image, or a design by PIX. It sits on a 3D phone that follows your pointer; \"Grid view\" lays it flat and shows the profile crop.",
        "<b>Time:</b> your best time from your own data, or any day/hour you click.",
        "<b>Gift</b> (optional): people who comment a keyword on Instagram get your DM (with a link button if you like), and you can require them to follow you first. The gift window says it in one sentence and shows each scene people will see, live as you type; it starts only when the post goes live.",
        "<b>Go:</b> press Publish and type <b>go</b>. The dashboard uploads to Zernio, then reads the post back to prove it's there."]],
      ["Create and edit images", [
        "Open it from <b>Image</b> at the top, <b>+ Create image</b> in the Post tab, <b>New post → Create an image</b>, or Ctrl+K.",
        "<b>Two engines:</b> <b>OpenAI image</b> paints photos and illustrations (needs your OpenAI key, uses its credit). <b>PIX designs it</b> builds the picture in code (text, carousel slides, quote cards, charts) at the exact post size (square, tall 4:5, wide or story), free. Claude Code must be open; the design appears in the window by itself. <b>✦ Ask PIX to change</b> edits a PIX design.",
        "<b>New models:</b> the OpenAI model list refreshes by itself once a day. A new model shows a notice: <b>Try it</b>, <b>Make it my default</b> or <b>Got it</b>. <b>↻ Check now</b> (in the window and in Settings → Keys → OpenAI) asks OpenAI right away.",
        "<b>Create:</b> describe the picture (or press \"Ask PIX to improve it\"), add guide pictures to keep a style, face or product, pick shape, quality and how many.",
        "<b>One image or a carousel:</b> <b>One image</b> makes several tries of the same picture so you keep the best. <b>Carousel</b> makes slides that go together (same style, in order: cover, points, closing) and <b>▦ Make a carousel post</b> opens New post with them in order. Write <b>Slide 1: … Slide 2: …</b> to say what each slide shows.",
        "<b>View here:</b> click any image to see it big inside Publish, not in a new tab. Scroll through the carousel (Slide 2 / 6), the new results or all your images with <b>← →</b>, the mouse wheel, a swipe or the thumbnail strip. <b>⤓ Download</b>, <b>Use as guide</b> and <b>▦ Make a carousel post</b> are right there; <b>Esc</b> closes.",
        "<b>Save as a project:</b> <b>💾 Save all as a project…</b> on new results, or <b>☐ Select</b> in Your images to pick any (click order = save order). Save them as a <b>new project</b> (my-projects/<name>, files 01, 02 … plus project.json with the prompts), <b>add to a project</b>, or make the project <b>anywhere on your computer</b> (pick an empty folder and it becomes the project; a folder with files gets a project folder inside). After saving, <b>▦ Make a carousel post</b> starts the post right away. <b>Save each to a folder…</b> copies them one by one without a project folder; one image still has <b>Save to folder</b> and <b>Save as…</b>.",
        "<b>How many:</b> 1, 2, 4 or <b>Any number</b> (up to 20). <b>As my prompt says</b> uses the number you wrote (\"6 slides\", \"خمس صور\", or your Slide list). <b>Recommended</b>: PIX decides for its designs; with OpenAI it uses your prompt's number, else a sensible count (5 slides for a carousel; for one image 4 drafts, 2 standard, 1 best). OpenAI makes 4 at a time, and each image uses credit.",
        "<b>Edit:</b> press <b>✎ Edit</b> on any image, or <b>Edit a picture from my computer</b>. Mark the picture with <b>Pin / Area</b> (click or drag), <b>Paint</b> (brush S, M, L) or <b>Surround</b> (draw a loop), and write a note for each numbered mark.",
        "<b>Only change the marked spots</b> (on by default): only your marks change, and everything else stays pixel-for-pixel the original. The edit keeps the original's size.",
        "<b>Full screen</b> shows the picture large with your notes beside it. The edited version appears right in the editor; the original is never changed.",
        "<b>Save to folder</b> and <b>Save as…</b> open your computer's own file manager, so you choose where it goes. <b>Add to post</b> puts it in the open draft.",
        "In <b>New post → Create an image</b>, press <b>Add to new post</b> on the result to drop it into the post you're making."]],
      ["Batch schedule (many posts at once)", [
        "Open it from <b>Post</b>, <b>Plan</b> or <b>Posts</b> → <b>Batch schedule</b>, or Ctrl+K.",
        "<b>1 Pick posts:</b> every post folder here appears as a card. Click to select, or \"Select all new\".",
        "<b>Browse…</b> opens your computer's folder window, for folders anywhere. <b>Folder browser</b> does the same inside the dashboard.",
        "<b>2 Set times:</b> choose the start day, how often (every day, every 2 days, or chosen weekdays) and the time (your best times or one fixed time). Days that already have a post are skipped.",
        "Each time shows why it was picked (e.g. \"best Wed · +96% · n=5\"). Drag ⋮⋮ or use ↑↓ to reorder; edit any time directly.",
        "<b>3 Go:</b> review the list, type <b>go</b> once. Every post is created in Zernio as <i>scheduled</i>, with a live tick per post. Nothing goes out now.",
        "Posts that can't be scheduled yet are listed apart, with \"Ask PIX to fix\"."]],
      ["Incoming posts (from Content OS)", [
        "When another app (like <b>Content OS</b>) sends posts here, the <b>📥</b> button appears in the top bar. Its number counts the posts not scheduled yet.",
        "Click it to see every post that arrived, oldest first, each marked <b>New</b>, <b>Open now</b>, <b>Seen</b>, <b>Fix first</b> or <b>✓ Scheduled</b>, with its time.",
        "<b>Open</b> shows a post in the Post tab. The post you had open is kept, with all its changes. <b>Next post →</b> goes through the waiting ones in order.",
        "On an incoming post, the Post tab shows <b>📥 From Content OS · post 1 of 2</b> with <b>‹ Previous</b> and <b>Next ›</b>.",
        "<b>Schedule all</b> opens the Go step of Batch schedule with every post that has a time, at that time: check the list, type <b>go</b> once. Posts with no time, a time that has passed or something to fix wait until you open them.",
        "<b>✕</b> takes a post off the list (the post stays in Posts); <b>Clear scheduled</b> removes the ones already done. A post leaves the list by itself 14 days after it arrived.",
        "When several posts arrive at once, a message tells you how many, so none gets lost.",
        "Keep clicking around while PIX works: PIX changes the exact post you asked about, never the one you just opened, and a caption fix you approve lands on the post it was made for."]],
      ["Updates: always the newest version", [
        "Once a day the dashboard checks GitHub for a newer 200bps Publish. Nothing about you, your posts or your keys is sent: it only reads a small release file.",
        "When one is out, a card at the top shows <b>what's new</b> and the exact command for your install, with <b>Copy</b>: <code>/plugin marketplace update 200bps</code>, then <code>/reload-plugins</code>. Installed from the zip? It links the new zip instead.",
        "<b>Later</b> hides the card until the next version. <b>Ctrl+K → Check for updates now</b> asks right away. Settings → Preferences turns the daily check off.",
        "Best of all: turn on auto-update once (<code>/plugin</code> → Marketplaces → 200bps → Enable auto-update) and every update reaches you by itself.",
        "Posts that arrive from another app in a folder with a generic name (like <code>output/instagram</code>) are copied into <code>my-posts/</code> under the first words of their caption, so every post folder has a real name."]],
      ["Plan: calendar and best hours", [
        "The calendar shows exactly the posts in the Posts tab. Colours: <b>lime</b> published, <b>blue</b> scheduled, <b>red</b> needs attention, <b>outline</b> not uploaded.",
        "‹ and › change month (or week, or day); <b>Today</b> jumps back. Switch <b>Month · Week · Day</b> at the top.",
        "<b>Week and Day</b> show the hours, with your best hours shaded and a red line for now. <b>Drag a post</b> to another time to move it (in Month, drag it to another day). Posts already in Zernio ask you to type <b>move</b>; drafts move at once.",
        "<b>Click or drag on an empty time</b> to plan it: put your open draft or any draft there, start a new post for that time, or have PIX draft one from an idea.",
        "<b>Copy a post:</b> press <b>⧉</b> on it (or right-click → Copy, or Ctrl+C). Click a day → <b>Paste here</b> (or Ctrl+V). Pick the time and type go, or save it as a Zernio draft. Tick 🎁 to copy its gift too.",
        "<b>Right-click</b> a post for View, Copy, Move, Edit or Cancel; right-click a day or hour to Paste or plan it.",
        "Click a post for <b>Move…</b>, <b>Edit caption…</b> (type <b>edit</b>) and <b>Cancel…</b> (type <b>cancel</b>). Published posts can't be moved or edited.",
        "Click a day to see its posts or plan it. Double-click an empty future day to schedule the current post at that day's best hour.",
        "<b>When your audience engages:</b> darker cells had more engagement. 1-2-3 mark your best slots; click any cell to schedule there.",
        "<b>Peak times by day:</b> each weekday's best hours with lift, number of posts (n) and confidence."]],
      ["Posts: everything in Zernio", [
        "Every post (scheduled, published, failed) plus local drafts. Filter at the top; switch Grid or List.",
        "<b>Sort by</b>: 📅 <b>Post date</b> (when it goes out or went out) or 🆕 <b>Date created</b> (when the post was made); <b>↓ Newest first / ↑ Oldest first</b>. Each card then shows that date. Works with every filter and is remembered.",
        "Hover a video to see a muted preview. Click any post to see all of it: swipe every carousel slide (arrows, dots or ← →), play the full video with sound, or read the PDF; full screen too. Links, per-platform status and errors are there as well.",
        "<b>Networks:</b> each post shows its first network's icon and <b>+N</b>. Click it for every network's account, status and time.",
        "<b>⇆ Networks…</b> (in a post's window, or right-click it in Plan): switch any network on or off. Type edit to save; at least one stays on.",
        "<b>Copy</b> in a post's window: paste it on another day in Plan.",
        "Failed post? \"Ask PIX to fix\". A draft? \"Continue this post\".",
        "\"Refresh from Zernio\" reloads everything now (it also refreshes every 5 minutes).",
        "<b>👤 Profile</b> (the third view button, next to Grid and List): your account as people see it. Every post that is live on the network, newest first, with its likes, comments and views; posts made outside this app are there too. Pick the network at the top; your Stories that are live now sit above the grid; <b>Load more</b> goes further back. Click a post to open it: picture or video, caption, numbers, and its <b>comments as a conversation</b> (replies under their comment, yours marked). From there: <b>Reply</b> to a comment, write a <b>comment of your own</b>, <b>Hide</b> or <b>Delete</b> one (you type delete), and <b>♥ Like</b>. Everything you write is public and goes out only when you press the button. Likes: Instagram allows them only for accounts connected through Facebook Login; if yours isn't, a message says so once and the hearts hide. The page is read when you open it and kept 5 minutes; <b>↻ Read again</b> reads it now.",
        "<b>Fast refreshes (saved answers)</b>: the dashboard keeps what Zernio already told it and asks again only for what can have changed. Your posts, accounts and comment counts are always read fresh. A post's comments are read again when its comment count changes; your numbers (reach, best time, audience) every few minutes or hours, because they move slowly. So after you schedule, move or cancel a post, the page updates in a few seconds instead of a minute. <b>Refresh from Zernio</b> reads the numbers again right away. If Zernio fails to answer, the last good answer stays on screen. Everything kept is on this computer only.",
        "<b>Cancel</b> any post: open it and press Cancel post (or use the calendar, the Post tab, or Ctrl+K → Cancel a post), then type <b>cancel</b>. Scheduled posts never go out and the draft stays; Instagram posts that are already live are deleted in the Instagram app."]],
      ["Growth", [
        "<b>🅰🅱 Test two hooks</b> (an Instagram Reel, Post tab → Preview → Test two hooks, or Ctrl+K): B gets a different first line (write it, or <b>✨ Ask PIX for hook B</b>) and optionally a different cover. Type <b>go</b>: both go out as Trial Reels at the same time, seen only by non-followers. After 48 hours, Growth → <b>Hook tests</b> → Check results compares views, reach, skip rate and watch time; a winner only with 100+ views each and a clear gap. Share the winner to your followers in the Instagram app (··· → Share to followers).",
        "<b>♻ Recycle best posts</b> (Top posts card, a ♻ on each row, or Ctrl+K): Zernio re-posts a published post every few weeks or months. Pick how often, how many times and the first date; add 2 or more new versions (or press <b>✨ Ask PIX for new hooks</b>) and each repost uses the next one. Type <b>go</b> to start; it's read back from Zernio with the next repost date. <b>Stop recycling</b> any time. Up to 10 at once; TikTok posts can't be recycled.",
        "Reach, views, engagement and new follows for 7 days, compared with the 7 days before.",
        "<b>Tabs = networks</b> (Instagram · 6). Click one with several accounts to pick <b>All accounts</b> or one account.",
        "<b>All accounts</b> adds them up and lists them side by side; click a column to sort. ☆ pins an account to the top.",
        "<b>+ Connect</b> adds a network or account through Zernio.",
        "Each network shows followers, its own goal, the last 30 days, best times, posting rhythm and top posts. <b>▶ View</b> plays a top post here.",
        "<b>updated …</b> next to followers: when Zernio last refreshed them (about once a day).",
        "<b>Followers: Total · Daily · Weekly · Monthly</b> (Growth, and each network's own dashboard): <b>Total</b> is your follower count over time. <b>Daily</b>, <b>Weekly</b> and <b>Monthly</b> show how many followers you gained in each period as bars (a red bar is a loss); the brightest bar is the latest. Under the chart: your average, your best period and the latest one. Hover a bar for its dates and number. Weeks are 7-day blocks ending today; the current month says \"so far\". Your choice is remembered and applies to every Followers chart. From Zernio's daily follower counts (about 90 days).",
        "<b>Goal:</b> progress from your Zernio follower count, with how many are left. \"How this goal works\" explains it; <b>Change goal</b> sets a new one in two clicks.",
        "Streak (last 14 days), top posts (ranked by follows, then saves + shares) and your audience.",
        "<b>🧪 Trial Reels for waiting Reels</b> (Posts → 🧪 Trial Reels, Ctrl+K, a post's window, or right-click it in Plan): every Instagram Reel that isn't live yet. See what your own results say (trial vs normal Reels, with how many and how sure) and what Instagram says. Tick <b>Trial Reel</b>, pick <b>Automatic</b> or <b>Manual</b> (★ = your default), type <b>edit</b> and <b>Apply</b>: only the Instagram part changes, and it's read back from Zernio. <b>✨ Ask PIX</b> gives advice per Reel in the chat. Trial Reels are easy to spot: 🧪 and a dashed outline in Plan, a lime 🧪 Trial chip in Posts.",
        "<b>🧪 3-day reminder</b>: Instagram's Automatic shares a Trial Reel with your followers only if it does well in its first 72 hours, and Instagram lets no app (not Zernio, not PIX) share it later. So 3 days after a Trial Reel goes live, a card at the top of the dashboard lists it (last 30 days, until you answer): <b>Open in Instagram</b> → ··· → Share to followers (it keeps its views, likes and comments), then <b>I shared it</b> or <b>Keep it a trial</b>. Turn it off in Settings → Preferences.",
        "<b>What it is on each network</b>: one video can be a Reel on Instagram, a Video on LinkedIn, a Spotlight on Snapchat. Every post shows its format per network: ▶ Reel, ▷ Trial Reel, ▣ Carousel, ▢ Photo, ⭕ Story, ◑ Saved story, ✦ Spotlight, ▤ Document, ¶ Text, ☰ Poll, ↻ Repost (point at the icon, or see the day card).",
        "<b>💬 Ask PIX about one post</b> (day cards, a post's window, right-click a post in Plan or Posts): a small chat opens right there. PIX knows which post you mean and answers in the same box. Drag it by its title, resize it from its corner, and it scrolls through the whole chat. The big PIX chat always opens on the newest message. Public changes still need your yes.",
        "<b>Plan at a glance</b>: every post shows its type (▶ Reel, ▣ carousel, ▢ photo, ▤ PDF, ¶ text, ☰ poll), its time and one badge per network (IG·3 = 3 Instagram accounts; lime ✓ all live, outline waiting, red ! something failed; point at it for every account). <b>Show only</b> chips at the top: all, one network or one account. Day view shows full account names.",
        "<b>Click a day</b>: a card per post with its picture, type, time, status and networks, and every action: View, Networks…, <b>Reschedule…</b>, Edit caption…, Trial Reel…, Copy, Cancel. <b>Reschedule</b>: pick any day and minute or a quick pick (+1 day, +1 week, your best hours); From → To shows the full day name and date; type <b>move</b> for a post in Zernio.",
        "<b>Every network on each post</b> (Plan and Posts): each network is its own badge: lime with ✓ = live, outline = waiting, red ! = failed. Click the badges to see where it goes, open it on each network, change its networks or make it a Trial Reel.",
        "<b>Audience per account</b> (Growth → a network tab → one account → Audience): where that account's followers are. Instagram: countries, cities, ages, gender and their clocks. Facebook Pages: countries and cities. LinkedIn company pages: country, region, industry, job and seniority. <b>All accounts</b> adds them up. Personal LinkedIn profiles, TikTok and Snapchat don't share it. Refreshed every 6 hours.",
        "<b>The idea bank is on every Growth tab</b> (All networks and each network), at the bottom.",
        "<b>Idea bank:</b> ideas from your best posts. Click one for hook, outline, hashtags and best time; plan it on a day, or <b>✎ Edit</b> it.",
        "<b>Idea bank tools:</b> tick ideas (or Select all) to <b>Delete</b> them (Undo brings them back) or save them as a readable document (.md) or a backup (.json) wherever you choose. <b>Add an idea</b> writes your own; <b>Load ideas from a file</b> brings a backup back; <b>Clear all</b> empties the bank (with Undo)."]],
      ["Inbox", [
        "<b>🎯 Leads</b> (the fourth switch at the top of the Inbox, or Ctrl+K → leads): everyone who asked for one of your DM gifts, newest first: the gift reached them or not, whether they follow you (yes only when Instagram or Zernio said so) and whether they opened the link (Zernio's tracked link button). Filter All · Got the gift · Opened the link · Follow you · Not yet, pick one gift, or search a name or word. <b>⬇ Download CSV</b> saves exactly what you see as a spreadsheet (Arabic names show correctly in Excel). <b>↻ Read again</b> asks Zernio now. It all stays on this computer.",
        "<b>👥 People: who is watching you</b> (the fifth switch at the top of the Inbox, or Ctrl+K → people). Instagram never tells any app who only looked at your profile or posts: no names, no IDs, only view counts. So this lists everyone who did something you can see: commented, replied in a thread, asked for a gift, has a DM thread with you or mentioned you. Each row: @username, name, <b>Instagram ID</b> (⧉ copies it; it stays the same when they change their username), what they did, whether they follow you (only when known) and small pictures of the posts they touched (×n = how many times). Click a row for every comment and gift request with its post and time. <b>👁 What people watch</b> on top shows each post's views next to how many of those viewers you know by name; click a post to list them. Filter All · On 2+ posts · New this week · Follow you · In your DMs · Asked for a gift, sort by most active or latest, search a name, ID or word, and <b>⬇ Download CSV</b>. Opening it asks Zernio nothing new; <b>↻ Read again</b> refreshes first. It all stays on this computer.",
        "<b>Comments waiting:</b> each comment shows the post it's on (click to open it) and that post's gift. Filter Waiting · Handled · All, or by label. The list shows 40 at a time; <b>Show 40 more</b> under it brings the rest.",
        "<b>↳ Replies inside a thread</b> show as their own items: when someone answers under a comment (for example after you replied to them), it appears here with <b>Reply to @name</b> and the comment it answers. Hover or click that line to read the whole comment. Reply, send a gift, label, hide or delete it like any comment. <b>Every comment</b> of a post is read; a post with more than 2,000 shows its newest 2,000 and says so.",
        "<b>Reply</b> answers publicly under the comment. <b>Send gift</b> sends the post's gift (or any message) privately: one per comment, within 7 days. The link goes in the text; a link button is optional, because Instagram may refuse buttons to non-followers and a refused try uses up the message.",
        "<b>🎁 Hide gift received</b>: takes the comments whose authors already got the gift by DM (from the automation or from here) out of the list, so you see only what still needs you. The number says how many. Local only: nothing is hidden or deleted on Instagram. <b>Show gift received</b> brings them back. <b>↩ Hide replied</b> does the same for comments you already replied to (here, or in the Instagram app: a reply, an @mention or a DM). PIX can switch both for you.",
        "<b>Someone who commented twice</b>: people often write a nice comment or a misspelled keyword, then the right keyword, so the automation sends the gift once and the other comment used to stay waiting. Each refresh now checks their DM thread: if the gift reached them <b>and they follow you</b>, the other comment moves to Handled by itself (<b>✓ Got the gift by DM · follows you</b>) and hides with 🎁 Hide gift received. If the gift reached them but the follow can't be confirmed, the comment stays in Waiting with <b>🎁 Got the gift by DM</b> and <b>Follow not confirmed</b> (or <b>Doesn't follow you</b>): Instagram only tells an app whether someone follows after they have messaged you. Reply, or press Ignore. A comment written after the gift went out always stays for you.",
        "<b>Labels</b> (Question, Lead, Spam… or your own) stay on this computer. <b>Hide</b> keeps a comment from others; <b>Delete</b> removes it for good after you type <b>delete</b>. Handled comments move to Handled; \"Back to waiting\" undoes the mark.",
        "<b>🕒 Times in:</b> comment times on your clock, an audience country's, or any time zone.",
        "<b>Auto-handled:</b> comments your DM gift already answered move to Handled by themselves.",
        "<b>✨ Ask PIX to draft replies</b> → <b>Use it</b> → <b>Send reply</b>, or <b>Send all drafts</b> at once. Nothing sends without your click.",
        "<b>Gift funnel</b> (DM automations): commented → followed → got the gift → opened the link.",
        "Answered in the Instagram app (a reply, an @mention or a DM)? It moves to Handled too. <b>▶ View</b> opens the post a comment is on.",
        "<b>✉ Messages</b> (the switch at the top of the Inbox: Comments | Messages): your Instagram and Facebook direct messages. Pick a conversation to read it; <b>Unread</b> shows only new ones, ↻ refreshes. <b>Reading is private</b>: nothing is marked as read and the person doesn't see “Seen” until you press <b>✓ Mark as read</b>.",
        "<b>Reply to a message</b>: write in the box and press <b>Send</b> (Ctrl+Enter). <b>✨ Ask PIX to draft a reply</b> puts a draft in the box: edit it, then Send. Nothing is sent without your click. The line above the box says how long you can still reply: Instagram allows 24 hours after their last message, up to 7 days for a reply you type yourself, and nothing after that until they write again.",
        "<b>Unread numbers are yours</b>: a conversation shows a number only when the other person wrote last, and the number is their messages since your last one. <b>Open the conversation and its number goes</b>, here only: the other person doesn't see “Seen” until you press <b>✓ Mark as read</b>. A new message from them brings a number back. A thread you already answered in the Instagram app shows none (the network's own count would still say 27). A small dot means the dashboard is still looking at who wrote last.",
        "<b>⚡ Interactions</b> (the third switch at the top of the Inbox): everything people did in one list, newest first: comments, replies inside threads, messages waiting for you, and mentions. It is read <b>on demand</b>: when you open it, and when you press <b>↻ Check now</b>. Nothing there checks in the background. <b>New</b> marks what came since your last look. Click a row to act: a comment opens its post's conversation, a message opens the chat, a mention opens a small window where you can answer it (Instagram) or open it on the network. Mentions cover the last 7 days: LinkedIn company pages, Facebook Pages, and Instagram accounts connected through Facebook Login.",
        "Below: your keyword → DM automations and ice breakers."]],
      ["Working with PIX", [
        "<b>🎯 Point and fix</b>: drag from PIX (bottom corner) to anything on the page. A line follows your mouse like connecting two nodes; let go on the thing you mean, write what should change, and PIX gets your note together with exactly what you pointed at (its label, card, tab and place on the page). No drag? Press <b>Point at something</b> (Today, or Ctrl+K) and click it. Esc cancels.",
        "<b>Enter</b> sends your note; <b>Shift+Enter</b> or <b>Ctrl+Enter</b> adds a new line.",
        "The <b>PIX is listening</b> light: green means your clicks reach Claude Code right away.",
        "<b>Note to PIX</b>: tell PIX anything (\"use frame 4\", \"shorter hook\"). Each note shows where PIX is: waiting → PIX got it → working (with the current step) → <b>done</b> or <b>couldn't do it</b>. PIX's answer appears right under your note.",
        "When PIX finishes a note, a <b>notice</b> slides in with the result and the dashboard refreshes itself, so you see the change without reloading.",
        "The <b>Activity</b> bell (top bar) lists every note and request with its status and result; filter by In progress, Done or Couldn't. Its number counts new results.",
        "When PIX needs you, a pop-up asks. Answer there or in the chat; the first answer wins.",
        "<b>Background jobs</b> (the jobs meter in the top bar): nothing runs for ever. Every job has a time limit and stops by itself when it passes it (the row says <b>stops by itself in…</b>); publishing is never cut halfway. A refresh marked <b>background</b> waits whenever your own click needs Zernio, so the app stays fast. A note PIX hasn't picked up shows as <b>waiting</b>, not spinning. <b>■ Stop</b> really ends the work. In a background tab the page asks for news rarely, to leave your computer alone.",
        "<b>Ctrl+K</b> (⌘K): the command bar. Type cover, fix, time, batch, dark, guide…"]],
      ["Look and settings", [
        "<b>The header</b>: big on your first visit of the day, then it folds into a slim strip with a small growth curve, what needs you and your next post (click it to open Today) and your live numbers, so your work starts at the top. ⌃ folds it, ⌄ opens it (open stays open until you fold it). On a phone the listening light is the small dot on the logo.",
        "<b>Windows, Mac and Linux</b>: the plugin runs on all three with Python 3.9 or newer. <b>Settings → Readiness</b> checks Python, time zones, ffmpeg and Chrome on your computer, and each missing one shows the exact install command for your system (Windows: winget, Mac: brew, Linux: apt). PIX offers to install it and runs it only after your yes. No Python 3? PIX tells you and offers to install it first.",
        "<b>Version and build</b> (top bar, footer, Settings): \"v1.18.0 · build YYYYMMDD.HHMM\", updated by itself with every change. Tell PIX this number when reporting a problem.",
        "English and Arabic look and read the same; switch in Settings → Language.",
        "12h/24h time, light/dark theme, and <b>Hover tips</b> (these explanations) on or off.",
        "<b>Color-blind mode</b> (Settings, or Ctrl+K → color): safer colors plus shapes, so no status relies on color alone. Badges get ✓ → ! ×, calendar dots become ■ ○ ✕ ▲, changes get ▲▼ arrows, and the heatmap turns blue-to-yellow.",
        "The quiet background of your mark and name follows the mouse with depth. It stops when your computer's \"reduce motion\" setting is on.",
        "API keys: Settings → Keys. Stored only in this folder's .env file and never shown in full."]],
      ["Safety", [
        "Nothing is published, scheduled or automated until you type <b>go</b> (or say yes in the chat).",
        "One go covers one post, or exactly one batch list you reviewed.",
        "Every change to a draft is recorded: use ↺ on a step, or revert one change under Changes.",
        "This dashboard runs only on your computer (127.0.0.1) and never sees your social passwords."]],
      ["From the chat", [
        "<code>/200bps-publish FOLDER</code>: check and publish one post. \"open my dashboard\", \"report on my last post\", \"give me post ideas\", \"set my ice breakers\".",
        "Batch from the chat: <code>bps.py batch scan</code>, <code>batch prepare FOLDERS</code>, <code>batch suggest --count N</code>, then <code>batch run --confirm</code> after your go."]],
    ],
    ar: [
      ["البداية", [
        "افتح Claude Code في مجلد البوستات واكتب <code>/200bps-publish set me up</code>. هاللوحة تنفتح بروحها.",
        "<b>أعلى اللوحة</b>: المنحنى هو نموك (الأخضر شغل ثابت، والنقطة الحمرا هي الاختراق). والشريط تحته يمشي بأرقامك الحقيقية من Zernio: المتابعين، الأيام المتواصلة، الوصول والتفاعل والمتابعين الجدد بآخر 7 أيام، تقييم البوست وأفضل وقت (وقّف عليه بالماوس عشان يوقف). وتقييم 100 ياخذ نقطة الاختراق الحمرا. حرّك الماوس عشان تنور الشبكة.",
        "<b>PIX، مساعدك</b>: PIX اللي بالزاوية تحت دايماً موجود. اضغط عليه أو اضغط <b>N</b> عشان تكتب لـPIX. <b>اسحب ملفات لأي مكان</b> بالصفحة (أو <b>📎 أرفق</b>، أو الصق) عشان ترسلها مع الرسالة. وPIX شكل ثلاثي الأبعاد حي: يلحق الماوس، يرمش، ينط لما تضغط عليه، ويوريك شنو يسوي PIX (يسمع، يكتب، يفكر، 👍، يهز كتوفه). ردوده تطلع جنبه؛ والأسئلة تفتح نافذة. وأي شي قاعد يشتغل تقدر توقفه: <b>■ وقّف</b> بقائمة الشغل أو تحت رسالتك. ولما تفتح اللوحة تطلع شاشة افتتاحية قصيرة؛ اضغط عليها عشان تتخطاها.",
        "<b>كلّم PIX كأنه إنسان</b>: اسأله عن أي شي هني («شلون أعيد نشر بوست؟»)، أو اطلب منه يسوي أشياء («فصّل الكابشن للينكدإن»، «سوّ غلاف للكاروسيل»، «انقل بوست الجمعة للساعة 7»). يسويها ويقولك النتيجة؛ وأي شي ينشر للناس يظل ينتظر موافقتك أو تكتب go. أشّر على PIX عشان يسوي حركة، أو حرّك الماوس فوقه، أو اضغطه.",
        "<b>انشر على</b> (تبويب البوست): اضغط على منصة عشان تشغّلها أو تطفيها لهالبوست. <b>المنشورات</b>: ▶ على الفيديو يشغّله بالصوت داخل اللوحة، مع نتايجه (الوصول، اللايكات، الحفظ…). <b>الرسائل</b>: <b>⊘ تجاهل</b> التعليق اللي ما يحتاج رد (أو <b>تجاهل الكل</b>)؛ والتراجع موجود.",
        "<b>حكم خريطة التفاعل</b>: أشّر على أي ساعة وتطلع بطاقة صغيرة: <b>وقت حلو / عادي / ضعيف</b> مقارنة بساعة عادية، وشلون سوّت الكاروسيل والفيديو والصور فيها، لكل منصة. من بوستاتك بس.",
        "<b>حركات سريعة</b>: اضغط <b>1-6</b> عشان تبدّل التبويبات (اليوم، البوست، المنشورات، الخطة، النمو، الرسائل)؛ واضغط أي رقم بالشريط عشان تروح له. في <b>الفحوصات</b>، اللي نجحت تنطوي بسطر واحد عشان اللي يحتاجك يبين. وفي <b>خريطة التفاعل</b>، السطرين فوق يشرحون معناها؛ وأشّر على أي ساعة عشان تقرا أرقامها.",
        "الصق مفتاح Zernio في بطاقة <b>اربط Zernio</b> واضغط حفظ. ينختبر على طول ويظل في ملف ‎.env‎ بهالمجلد.",
        "جاوب أسئلة الإعداد مرة وحدة (الحسابات، الكلمات، الكلمات الممنوعة، الهدف…)، أو قول «defaults».",
        "اربط Instagram أو LinkedIn أو <b>Facebook</b> أو <b>TikTok</b> أو <b>Snapchat</b> من <b>المنشورات ← + اربط حساب</b>. توافق في موقع الشبكة نفسها.",
        "<b>حد الحسابات في Zernio</b>: Zernio يربط حسابين بس لين ما تضيف طريقة دفع بحسابك فيه. إذا وصلت للحد، اللوحة تقولك بنافذة (والإعدادات ← الحسابات تبين «2 من 2 حسابات مستخدمة»)، مع <b>افتح Zernio ↗</b> و<b>جرّب مرة ثانية</b>. هذا شرط Zernio؛ بوستاتك وحساباتك المربوطة تشتغل عادي.",
        "البوست يروح لكل منصة مربوطة تقدر تعرضه: TikTok ياخذ فيديو وبوستات صور (بدون PDF)؛ وSnapchat ياخذ صورة وحدة أو فيديو واحد. المنصات اللي انتجاهلت تطلع مع السبب.",
        "<b>TikTok</b> يحتاج منك شيئين قبل الجدولة: منو يشوفه، وموافقتك إنك شفت البوست وتبي تنشره (تنطلب مرة ثانية إذا تغيّر الكابشن أو الملفات). وتقدر بعد تحدد التعليقات والدويت والستيتش، علامة ترويج، علامة ذكاء اصطناعي، أو ترسله لصندوق TikTok كمسودة.",
        "<b>Facebook</b> (صفحة): بوست عادي (نص، صورة، لين 10 صور، أو فيديو؛ بدون خلط)، ريل (فيديو عمودي واحد، 3-90 ثانية، وعنوان اختياري) أو ستوري (عنصر واحد، 24 ساعة، بدون كابشن). أضف أول تعليق، احفظه كمسودة في أدوات النشر بفيسبوك، واختار الصفحة إذا عندك أكثر من وحدة.",
        "<b>Snapchat</b>: اختار ستوري (24 ساعة، بدون كابشن)، ستوري محفوظة (تظل في بروفايلك العام، العنوان لين 45 حرف) أو سبوتلايت (فيديو بس، الكابشن لين 160). Snapchat يحتاج بروفايل عام."]],
      ["اليوم: ابدأ من هني", [
        "<b>اليوم</b> أول تبويب (اضغط <b>1</b>). فوق: كم شي يحتاجك، أو <b>كل شي تمام</b>.",
        "<b>يحتاجك</b>، الأهم أول، وكل سطر له زر واحد: PIX ينتظر جوابك، بوست فشل، بوست له وقت بس موجود على جهازك بس (ما ينزل شي إلا لما تضغط نشر وتكتب go)، تعليقات ورسايل تنتظرك، ريلز تجريبية صار لها ٣ أيام، بوستات وصلت من Content OS.",
        "<b>الجاي</b>: السبعة أيام الجاية، كل بوست بوقته ونوعه ومنصاته. اضغط عليه عشان تفتحه. واليوم اللي ما فيه بوست يبين <b>＋ خطط بوست</b>.",
        "<b>اليوم بالبسيط</b>: الأساسيات بس: اللي يحتاجك، والأيام اللي فيها بوستات (والأيام الفاضية مع بعض بسطر واحد من أزرار <b>＋</b>)، وثلاث أزرار كبيرة: بوست جديد، رسالة لـPIX، أشّر على شي. وسطر تحت يقول شنو يزيد الاحترافي.",
        "<b>اليوم بالاحترافي</b>: وفوق بعد <b>أرقامك</b> (المتابعين، الوصول، التفاعل والمتابعين الجدد لسبعة أيام، والهدايا اللي انرسلت بالخاص وكم واحد فتح الرابط؛ اضغط وحدة تروح للنمو أو المهتمين)، وتنبيه إذا ٣ أيام أو أكثر هالأسبوع ما فيها بوست (مع جدولة دفعة)، و<b>★ أحسن ساعة</b> جنب كل يوم فاضي (من نتايجك، بس إذا أحسن من معدلك)، والريلز التجريبية اللي صار لها ٣ أيام، وكل الأدوات (جدولة دفعة، سوّ صورة، الريلز التجريبية، المهتمين).",
        "<b>ابدأ شي</b>: بوست جديد، جدولة دفعة، سوّ صورة، رسالة لـPIX، أشّر على شي.",
        "<b>بسيط أو احترافي</b> (فوق بـاليوم، أو الإعدادات ← التفضيلات، أو Ctrl+K): البسيط يبين الأدوات اليومية ويخفي المتقدمة (اختبار الهوك، إعادة النشر، الستوري من بوست، الريلز التجريبية، عرض البروفايل، التفاعلات، قائمة التغييرات، النمو لكل منصة، الجمهور، رقم البناء). الاحترافي يبين كل شي. ولا شي ينطفي. المستخدم الجديد يبدأ بسيط؛ واللي عنده بوستات من قبل يبدأ احترافي.",
      ]],
      ["انشر بوست واحد", [
        "سوّ مجلد لكل بوست: <code>caption.txt</code> مع الصور، أو فيديو واحد (ريل)، أو PDF. اختياري: <code>caption.linkedin.txt</code> و<code>cover.jpg</code> (كفر الريل؛ وإذا ما في فيديو يصير أول شريحة).",
        "اكتب <code>/200bps-publish posts/my-post</code> في Claude Code، أو استخدم بطاقة <b>بوست جديد</b>: صور أو فيديو من جهازك، صورك، مجلد بوست، أو <b>سوّ صورة</b>.",
        "<b>ملف مضغوط (.zip, .7z, .rar…):</b> ضيفه مثل الصورة، أو اختار المجلد اللي فيه. ينفك وينفتح كبوست.",
        "<b>PDF وصور:</b> LinkedIn ياخذ الـPDF؛ والمنصات الثانية ياخذون الصور.",
        "<b>ريلز Instagram</b> تقدر توصل لين 15 دقيقة.",
        "<b>التصليح = نسخة لكل منصة</b>: بالبوست اللي ينزل على منصتين أو أكثر، <b>اطلب من PIX يصلحه</b> على أي فحص يكتب كابشن لكل منصة (طولها وهوكها وأسلوبها وهاشتاقاتها)، ونفس زر التصليح يفتحهم جنب بعض: استخدم الكل، بعضها، عدّل، أو لا شكراً.",
        "<b>الهدية بانستقرام بس</b>: الشخص يتابعك، يعلّق بالكلمة، ويوصله الرابط بالخاص (والمتابعة تنفحص داخل الخاص). كابشن انستقرام لازم يقول جذي (فحص ينبهك إذا لا)؛ والمنصات الثانية ما تطلب الكلمة، لأن ما ينرسل شي هناك: بلينكدإن وفيسبوك الرابط ينحط مباشرة بالكابشن مع سطر «تابعني» وسؤال؛ وتيك توك وسناب «الرابط بالبايو». الفحوصات تنبهك إذا الكابشن غلط.",
        "<b>✨ فصّله لكل منصة</b> (تبويب البوست تحت الكابشن، الخطوة 2 بالبوست الجديد، أو Ctrl+K؛ لبوست فيه منصتين أو أكثر): PIX يكتب نسخة لكل منصة (مكان الهوك، الأسلوب، حدود الطول والهاشتاقات)، نفس الرسالة وبأسلوبك. <b>راجعها</b> يعرض كل وحدة جنب الكابشن الحالي مع تغيّر السكور؛ عدّل، أو <b>استخدم هذي</b>، أو <b>استخدم الكل</b>، أو <b>لا شكراً</b>. وتتراجع من التغييرات.",
        "<b>🧪 Trial Reel</b> (ريل انستقرام: تبويب البوست ← إعدادات المنصات ← Instagram، أو بوست جديد خطوة 2): فعّل <b>Trial Reel</b> وانستقرام يعرضه لغير المتابعين أول. <b>بعد التجربة</b>: <b>تلقائي</b> ينشره لمتابعينك إذا أدّى زين؛ <b>يدوي</b> تنشره أنت من تطبيق انستقرام. ينختار بس وقت النشر: الريل المنشور ما يصير تجريبي. الافتراضي للريلز الجديدة في الإعدادات ← التفضيلات (مطفي إلا إذا غيّرته). المنشورات تحط عليه شارة <b>تجريبي</b>.",
        "<b>🧪 متابعة الـTrial Reels</b> (المنشورات ← <b>Trial Reels</b>، أو Ctrl+K ← trial): قسم <b>نازلة الحين</b> يعرض كل Trial Reel نازل، كم يوم صار له تجريبي وكم مشاهدة. ومن اليوم الثالث يطلع كرت فوق بعد. <b>خلّه ريل عادي</b> يوريك الطريقتين الحقيقيتين: <b>1. انشره من انستقرام</b> (يفتح الريل؛ تضغط Share هناك، وبعدين <b>نشرته</b> هني) أو <b>2. انشره مرة ثانية كريل عادي</b> (نفس الفيديو والكابشن، بوقت تختاره، وتكتب go). <b>خلّه تجريبي</b> يسكّر السؤال. ولا تطبيق يقدر يحوّل Trial Reel نازل: انستقرام يسمح بهالشي بس من تطبيقه.",
        "<b>⭕ ستوري</b>: طريقتين. <b>بوست جديد كستوري</b>: تبويب البوست ← إعدادات الشبكات ← انستقرام ← <b>ستوري</b> (صورة أو فيديو واحد؛ الستوري ما له كابشن ولا أول تعليق ولا هدية). <b>بوست عندك</b>: كليك يمين عليه بالمنشورات أو التقويم (أو افتحه) ← <b>ستوري…</b>: علّم السلايدات (الكفر معلّم)، اختار انستقرام و/أو فيسبوك، وبعدين <b>مع البوست</b> (5 دقايق بعده) أو <b>اختار وقت</b> أو <b>الحين</b>، واكتب go. كل سلايد ستوري بروحه، بينهم دقيقة. انستقرام يخلي التطبيقات تنشر الصورة أو الفيديو بس: الستيكرات والـGIF والروابط والموسيقى وستيكر إعادة النشر تنضاف من تطبيق انستقرام.",
        "<b>بوست نص، تصويت أو إعادة نشر في LinkedIn:</b> في <b>بوست جديد</b> لا تضيف صور، اكتب الكابشن بس. بالخطوة 2 (أو تبويب البوست ← إعدادات المنصات ← LinkedIn) اختار <b>تصويت</b> (سؤال، و2 إلى 4 خيارات كل واحد لين 30 حرف، مفتوح من يوم لين أسبوعين) أو <b>إعادة نشر</b> (الصق رابط بوست LinkedIn؛ الكابشن مالك يصير تعليقك). وFacebook إذا شغّال ياخذ الكابشن كبوست نص.",
         "<b>شوف تصويتك أي وقت:</b> قبل الجدولة في معاينة تبويب البوست؛ وبعد الجدولة أو النشر افتحه من المنشورات أو الخطة: كرت التصويت، وكم يظل مفتوح (والوقت الباقي لما ينتشر)، ومشاهدات وتفاعل وتعليقات LinkedIn، وزر <b>شوف التصويت في LinkedIn ↗</b> (LinkedIn ما يعطي الأصوات للتطبيقات).",
        "<b>عندك كذا حساب على نفس المنصة؟</b> علّمهم في <b>انشر على هالحسابات</b>. نفس الكابشن على كل واحد.",
        "<b>بوست جديد بـ4 خطوات:</b> اختار الملفات واكتب الكابشن (أو خله على PIX)، بعدين <b>افحص وحسّن</b> (عدّل الكابشن بنفسك أو اطلب من PIX يصلّح كل نقطة؛ قبل/بعد يطلع هني)، <b>الوقت</b> (أفضل أوقاتك، أي يوم ودقيقة، أو على طول) و<b>راجع وجدول</b> (أضف هدية، واكتب <b>go</b>).",
        "امشِ على المسار فوق تبويب البوست: <b>فحص ← غلاف ← وقت ← هدية ← نشر</b>. «التالي» دايماً يسوي الخطوة الجاية.",
        "<b>الفحص:</b> الأحمر يمنع النشر. اضغطه وPIX يوريك قبل/بعد؛ وافق، عدّل أو ارفض. النص الأصلي محفوظ.",
        "<b>التقييم (0-100):</b> قد إيش البوست جاهز، مع النصايح اللي ترفعه.",
        "<b>الغلاف</b> (للريلز): لقطة، صورتك، أو تصميم من PIX. يطلع على جوال 3D يلحق الماوس؛ و«عرض الشبكة» يسطّحه ويوريك القص بالبروفايل.",
        "<b>الوقت:</b> أفضل وقت من بياناتك، أو أي يوم/ساعة تضغطها.",
        "<b>الهدية</b> (اختياري): اللي يعلّق بكلمة على Instagram توصله رسالتك بالخاص (مع زر لرابطك إذا تبي)، وتقدر تشترط إنه يتابعك أول. نافذة الهدية تقولها بجملة وحدة وتوريك كل مشهد بيشوفونه الناس وأنت تكتب؛ وما تبدأ إلا لما البوست ينزل.",
        "<b>نشر:</b> اضغط انشر واكتب <b>go</b>. اللوحة ترفعه على Zernio وبعدها تقراه منه عشان تتأكد إنه موجود."]],
      ["سوّ وعدّل صور", [
        "افتحها من <b>صورة</b> فوق، أو <b>+ سوّ صورة</b> في تبويب البوست، أو <b>بوست جديد ← سوّ صورة</b>، أو Ctrl+K.",
        "<b>طريقتين:</b> <b>صورة OpenAI</b> ترسم صور ورسومات (تحتاج مفتاح OpenAI وتستهلك رصيده). <b>PIX يصممها</b> تبني الصورة بالكود (كتابة، سلايدات كاروسيل، اقتباسات، رسوم بيانية) بنفس مقاس البوست (مربع، طولي 4:5، عرضي أو ستوري)، ببلاش. لازم Claude Code يكون مفتوح؛ والتصميم يطلع بالنافذة بروحه. <b>✦ خل PIX يعدّلها</b> يعدّل تصميم PIX.",
        "<b>موديلات جديدة:</b> قائمة موديلات OpenAI تتحدث بروحها مرة باليوم. أي موديل جديد يطلع له تنبيه: <b>جرّبه</b>، <b>خله الافتراضي</b> أو <b>تمام</b>. <b>↻ افحص الحين</b> (بالنافذة وبالإعدادات ← المفاتيح ← OpenAI) يسأل OpenAI على طول.",
        "<b>سوّ:</b> اوصف الصورة (أو اضغط «خل PIX يحسّنه»)، أضف صور مرشدة عشان تحافظ على أسلوب أو وجه أو منتج، واختار الشكل والجودة والعدد.",
        "<b>صورة وحدة أو كاروسيل:</b> <b>صورة وحدة</b> تسوي كذا محاولة لنفس الصورة وتختار الأحلى. <b>كاروسيل</b> يسوي شرائح تمشي مع بعض (نفس الأسلوب وبالترتيب: غلاف، نقاط، ختام)، و<b>▦ سوّ بوست كاروسيل</b> يفتح بوست جديد فيها بالترتيب. اكتب <b>شريحة ١: … شريحة ٢: …</b> عشان تحدد شنو بكل شريحة.",
        "<b>شوفها هني:</b> اضغط على أي صورة وتشوفها كبيرة داخل Publish، مو بتبويب جديد. قلّب بالكاروسيل (شريحة ٢ / ٦) أو النتايج الجديدة أو كل صورك بـ<b>← →</b>، أو عجلة الماوس، أو السحب، أو شريط الصور المصغّرة. و<b>⤓ نزّلها</b> و<b>استخدمها كمرشدة</b> و<b>▦ سوّ بوست كاروسيل</b> موجودين هناك؛ و<b>Esc</b> يسكّر.",
        "<b>احفظ كمشروع:</b> <b>💾 احفظهم كلهم كمشروع…</b> على النتايج الجديدة، أو <b>☐ اختيار</b> في صورك عشان تختار اللي تبي (ترتيب الضغط = ترتيب الحفظ). احفظها <b>مشروع جديد</b> (my-projects/<الاسم>، ملفات 01، 02 … ومعاها project.json فيه الأوصاف)، أو <b>أضفها لمشروع</b>، أو سوّ المشروع <b>بأي مكان بجهازك</b> (اختار مجلد فاضي ويصير هو المشروع؛ والمجلد اللي فيه ملفات ينسوى داخله مجلد مشروع). وبعد الحفظ، <b>▦ سوّ بوست كاروسيل</b> يبدأ البوست على طول. <b>احفظ كل وحدة بمجلد…</b> ينسخها وحدة وحدة بدون مجلد مشروع؛ والصورة الوحدة بعدها فيها <b>احفظ بمجلد</b> و<b>احفظ باسم…</b>.",
        "<b>كم وحدة:</b> ١، ٢، ٤ أو <b>أي عدد</b> (لين ٢٠). <b>مثل ما كتبت</b> ياخذ الرقم اللي بالوصف («٦ شرائح»، «خمس صور»، أو قائمة الشرائح). <b>المقترح</b>: PIX يقرر لتصاميمه؛ وفي OpenAI ياخذ رقم الوصف، وإذا ما في عدد مناسب (٥ شرائح للكاروسيل؛ ولصورة وحدة ٤ مسودة، ٢ عادية، ١ أفضل). OpenAI يسوي ٤ ٤، وكل صورة تاخذ رصيد.",
        "<b>عدّل:</b> اضغط <b>✎ عدّل</b> على أي صورة، أو <b>عدّل صورة من جهازك</b>. علّم على الصورة بـ<b>دبوس / مربع</b> (ضغطة أو سحب)، <b>لوّن</b> (فرشاة S، M، L) أو <b>حوّط</b> (ارسم دايرة)، واكتب ملاحظة لكل علامة مرقّمة.",
        "<b>غيّر بس الأماكن المحددة</b> (شغّال من البداية): بس علاماتك تتغيّر، وكل شي ثاني يبقى نفس الأصلية بالضبط. والتعديل يحافظ على مقاس الأصلية.",
        "<b>ملء الشاشة</b> يكبّر الصورة وملاحظاتك جنبها. النسخة المعدّلة تطلع داخل المحرر نفسه؛ والأصلية ما تتغيّر أبداً.",
        "<b>احفظ بمجلد</b> و<b>احفظ باسم…</b> يفتحون مدير الملفات بجهازك، فتختار وين تروح. <b>أضفها للبوست</b> تحطها بالمسودة المفتوحة.",
        "في <b>بوست جديد ← سوّ صورة</b>، اضغط <b>أضفها للبوست الجديد</b> على النتيجة عشان تنحط بالبوست اللي تسويه."]],
      ["جدولة مجموعة (بوستات كثيرة مرة وحدة)", [
        "افتحها من <b>البوست</b> أو <b>الخطة</b> أو <b>المنشورات</b> ← <b>جدولة مجموعة</b>، أو Ctrl+K.",
        "<b>1 اختار البوستات:</b> كل مجلد بوست هني يطلع كبطاقة. اضغط عشان تختار، أو «اختار كل الجديد».",
        "<b>تصفح…</b> يفتح نافذة المجلدات بجهازك، لمجلدات من أي مكان. <b>متصفح المجلدات</b> نفس الشي داخل اللوحة.",
        "<b>2 حدد الأوقات:</b> اختار يوم البداية، كم مرة (كل يوم، كل يومين، أو أيام تختارها) والوقت (أفضل أوقاتك أو وقت ثابت). الأيام اللي فيها بوست تنتجاهل.",
        "كل وقت يقول ليش انختار (مثلاً «أفضل وقت الأربعاء · +96% · n=5»). اسحب ⋮⋮ أو ↑↓ عشان ترتب؛ وعدّل أي وقت مباشرة.",
        "<b>3 نشر:</b> راجع القائمة واكتب <b>go</b> مرة وحدة. كل بوست ينسوى في Zernio <i>كمجدول</i>، مع علامة ✓ لكل واحد. ما ينزل شي الحين.",
        "البوستات اللي ما ينفع تنجدول تطلع لحالها، مع «اطلب من PIX يصلحه»."]],
      ["البوستات الواصلة (من Content OS)", [
        "لما برنامج ثاني (مثل <b>Content OS</b>) يرسل بوستات هني، يطلع زر <b>📥</b> فوق. الرقم اللي عليه يعد البوستات اللي ما انجدلت للحين.",
        "اضغطه وتشوف كل بوست وصل، الأقدم أول، وعلى كل واحد: <b>جديد</b>، <b>مفتوح الحين</b>، <b>شفته</b>، <b>يبي تصليح</b> أو <b>✓ مجدول</b>، مع وقته.",
        "<b>افتح</b> يعرض البوست في تبويب البوست. البوست اللي كان مفتوح يبقى بكل تعديلاته. <b>البوست اللي بعده</b> يمشي على اللي ينتظرون بالترتيب.",
        "على البوست الواصل، تبويب البوست يعرض <b>📥 من Content OS · بوست 1 من 2</b> مع <b>السابق</b> و<b>التالي</b>.",
        "<b>جدول الكل</b> يفتح خطوة النشر في «جدولة مجموعة» بكل بوست عنده وقت، على وقته: راجع القائمة واكتب <b>go</b> مرة وحدة. اللي بدون وقت أو وقته فات أو فيه شي يبي تصليح ينتظر لين تفتحه.",
        "<b>✕</b> يشيل البوست من القائمة (البوست يبقى في البوستات)؛ <b>شيل المجدولة</b> يشيل اللي خلصوا. والبوست يطلع من القائمة بروحه بعد 14 يوم من وصوله.",
        "لما توصل كذا بوست مرة وحدة، تطلع لك رسالة بعددهم، عشان ما يضيع ولا واحد.",
        "تقدر تتنقل بين البوستات وPIX يشتغل: PIX يعدّل البوست اللي طلبته بالضبط، مو اللي فتحته توّك، والكابشن اللي توافق عليه ينحط على البوست اللي انكتب له."]],
      ["التحديثات: دايماً آخر نسخة", [
        "مرة باليوم اللوحة تشيّك على GitHub إذا فيه نسخة أحدث من 200bps Publish. ولا ينرسل شي عنك أو عن بوستاتك أو مفاتيحك: بس تقرا ملف إصدار صغير.",
        "لما تطلع نسخة، تطلع بطاقة فوق فيها <b>شنو الجديد</b> والأمر بالضبط حسب طريقة تثبيتك، مع زر <b>انسخ</b>: <code>/plugin marketplace update 200bps</code> وبعدها <code>/reload-plugins</code>. مثبّته من الـ zip؟ تعطيك رابط الـ zip الجديد.",
        "<b>بعدين</b> تخفي البطاقة لين النسخة اللي بعدها. <b>Ctrl+K ← دوّر على تحديث الحين</b> يسأل على طول. والإعدادات ← التفضيلات تطفي الفحص اليومي.",
        "الأحسن: شغّل التحديث التلقائي مرة وحدة (<code>/plugin</code> ← Marketplaces ← 200bps ← Enable auto-update) وكل تحديث يوصلك بروحه.",
        "البوستات اللي توصل من برنامج ثاني بمجلد اسمه عام (مثل <code>output/instagram</code>) تنسخ داخل <code>my-posts/</code> باسم أول كلمات من الكابشن، عشان كل مجلد بوست يكون له اسم واضح."]],
      ["الخطة: التقويم وأفضل الساعات", [
        "التقويم يعرض نفس البوستات اللي في تبويب المنشورات. الألوان: <b>ليموني</b> منشور، <b>أزرق</b> مجدول، <b>أحمر</b> يحتاج انتباه، <b>إطار</b> ما انرفع.",
        "‹ و› يغيرون الشهر (أو الأسبوع أو اليوم)؛ <b>اليوم</b> يرجعك. بدّل <b>شهر · أسبوع · يوم</b> من فوق.",
        "<b>الأسبوع واليوم</b> يعرضون الساعات، مع تظليل أفضل ساعاتك وخط أحمر للحين. <b>اسحب أي بوست</b> لوقت ثاني عشان تنقله (في الشهر اسحبه ليوم ثاني). بوستات Zernio تطلب تكتب <b>move</b>؛ والمسودات تنتقل على طول.",
        "<b>اضغط أو اسحب على وقت فاضي</b> عشان تخطط له: حط المسودة المفتوحة أو أي مسودة، أو ابدأ بوست جديد لهالوقت، أو خل PIX يكتب واحد من فكرة.",
        "<b>انسخ بوست:</b> اضغط <b>⧉</b> عليه (أو كلك يمين ← انسخ، أو Ctrl+C). اضغط يوم ← <b>الصق هني</b> (أو Ctrl+V). اختار الوقت واكتب go، أو احفظه مسودة في Zernio. علّم 🎁 عشان تنسخ الهدية بعد.",
        "<b>كلك يمين</b> على بوست: شوفه، انسخ، انقل، عدّل أو ألغِ؛ وعلى يوم أو ساعة: الصق أو خطّط له.",
        "اضغط أي بوست لـ<b>انقل…</b> و<b>عدّل الكابشن…</b> (اكتب <b>edit</b>) و<b>ألغِ…</b> (اكتب <b>cancel</b>). المنشور ما ينقل ولا يتعدّل.",
        "اضغط يوم عشان تشوف بوستاته أو تخطط له. اضغط مرتين على يوم فاضي جاي عشان تجدول البوست الحالي بأفضل ساعة.",
        "<b>متى يتفاعل جمهورك:</b> الأغمق تفاعله أكثر. 1-2-3 أفضل أوقاتك؛ اضغط أي خانة عشان تجدول فيها.",
        "<b>أفضل الأوقات لكل يوم:</b> أفضل ساعات كل يوم مع الزيادة وعدد البوستات (n) ودرجة الثقة."]],
      ["المنشورات: كل شي في Zernio", [
        "كل البوستات (مجدولة، منشورة، فاشلة) والمسودات المحلية. فلتر من فوق؛ وبدّل بين شبكة وقائمة.",
        "<b>رتّب حسب</b>: 📅 <b>تاريخ النشر</b> (متى ينزل أو نزل) أو 🆕 <b>تاريخ الإنشاء</b> (متى انسوى البوست)؛ و<b>↓ الأحدث أول / ↑ الأقدم أول</b>. وكل بوست يبين هالتاريخ. يشتغل مع كل فلتر وينحفظ.",
        "حط الماوس على أي فيديو عشان تشوف معاينة بدون صوت. اضغط أي بوست عشان تشوفه كامل: قلّب كل شرائح الكاروسيل (الأسهم أو النقاط أو ← →)، شغّل الفيديو كامل بالصوت، أو اقرا الـPDF، وبملء الشاشة بعد. والروابط والحالة والأخطاء موجودة هناك.",
        "<b>المنصات:</b> كل بوست يبين أيقونة أول منصة و<b>+N</b>. اضغطها عشان تشوف حساب كل منصة وحالتها ووقتها.",
        "<b>⇆ المنصات…</b> (من نافذة البوست، أو كلك يمين في الخطة): شغّل أو طفّ أي منصة. اكتب edit عشان تحفظ؛ ومنصة وحدة لازم تظل.",
        "<b>انسخ</b> من نافذة البوست: والصقه على يوم ثاني في الخطة.",
        "بوست فشل؟ «اطلب من PIX يصلحه». مسودة؟ «كمّل هالبوست».",
        "«تحديث من Zernio» يجيب كل شي الحين (ويتحدث بروحه كل 5 دقايق).",
        "<b>👤 البروفايل</b> (زر العرض الثالث، عدال شبكة وقائمة): حسابك مثل ما يشوفونه الناس. كل بوست نازل على المنصة، الأحدث أول، مع اللايكات والتعليقات والمشاهدات؛ ومعاهم البوستات اللي نزلت من برّا هالتطبيق. اختار المنصة من فوق؛ وستورياتك النازلة الحين فوق الشبكة؛ و<b>حمّل بوستات أكثر</b> يرجع لورا. اضغط بوست عشان تفتحه: الصورة أو الفيديو، الكابشن، الأرقام، و<b>تعليقاته كمحادثة</b> (الردود تحت تعليقها، وردودك معلّمة). ومن هناك: <b>رد</b> على تعليق، اكتب <b>تعليق منك</b>، <b>اخفِ</b> أو <b>احذف</b> تعليق (تكتب delete)، و<b>♥ لايك</b>. كل اللي تكتبه عام وما ينزل إلا لما تضغط الزر. اللايكات: انستقرام يسمح فيها بس للحسابات المربوطة عن طريق Facebook Login؛ وإذا حسابك مو جذي، رسالة تقول لك مرة وحدة والقلوب تختفي. الصفحة تنقرا لما تفتحها وتنحفظ 5 دقايق؛ و<b>↻ اقرا مرة ثانية</b> يقراها الحين.",
        "<b>تحديث سريع (إجابات محفوظة)</b>: اللوحة تحتفظ باللي قاله Zernio وتسأل مرة ثانية بس عن اللي ممكن يتغيّر. بوستاتك وحساباتك وعدد التعليقات تنقرا جديدة دايماً. تعليقات البوست تنقرا مرة ثانية إذا تغيّر عددها؛ وأرقامك (الوصول، أفضل وقت، الجمهور) كل كم دقيقة أو ساعة لأنها تتغيّر ببطء. فبعد ما تجدول أو تنقل أو تلغي بوست، الصفحة تتحدث بثواني بدل دقيقة. و<b>تحديث من Zernio</b> يقرا الأرقام مرة ثانية فوراً. وإذا Zernio ما رد، آخر إجابة زينة تظل على الشاشة. وكل المحفوظ على هالجهاز بس.",
        "<b>ألغِ</b> أي بوست: افتحه واضغط «ألغِ البوست» (أو من التقويم، أو تبويب البوست، أو Ctrl+K ← ألغِ بوست)، واكتب <b>cancel</b>. المجدول ما ينزل والمسودة تظل؛ وبوستات Instagram المنشورة تنحذف من تطبيق Instagram."]],
      ["النمو", [
        "<b>🅰🅱 جرّب هوكين</b> (ريل انستقرام، تبويب البوست ← المعاينة ← جرّب هوكين، أو Ctrl+K): B ياخذ أول سطر مختلف (اكتبه، أو <b>✨ اطلب من PIX هوك B</b>) وكفر مختلف إذا تبي. اكتب <b>go</b>: النسختين ينزلون كـ Trial Reels بنفس الوقت ويشوفهم بس اللي ما يتابعونك. بعد 48 ساعة، النمو ← <b>تجارب الهوك</b> ← شوف النتايج يقارن المشاهدات والوصول ونسبة التخطي ووقت المشاهدة؛ وما في فايز إلا مع 100 مشاهدة لكل وحدة وفرق واضح. شارك الفايز مع متابعينك من تطبيق انستقرام (··· ← Share to followers).",
        "<b>♻ أعد تدوير الأفضل</b> (كرت أفضل البوستات، أو ♻ جنب كل بوست، أو Ctrl+K): Zernio يعيد نشر البوست المنشور كل كم أسبوع أو شهر. اختار كل قد إيش، وكم مرة، وأول تاريخ؛ وأضف نسختين أو أكثر (أو اضغط <b>✨ اطلب من PIX هوكات جديدة</b>) وكل إعادة تاخذ النسخة اللي بعدها. اكتب <b>go</b> عشان يبدأ؛ ونقرا اللي انحفظ في Zernio مع تاريخ الإعادة الجاية. <b>وقّف إعادة التدوير</b> متى ما تبي. لين 10 بوستات مرة وحدة؛ بوستات TikTok ما تنعاد.",
        "الوصول والمشاهدات والتفاعل والمتابعين الجدد لآخر 7 أيام، مقارنة بالأسبوع اللي قبله.",
        "<b>التبويبات = المنصات</b> (Instagram · 6). اضغط منصة فيها كذا حساب واختار <b>كل الحسابات</b> أو حساب واحد.",
        "<b>كل الحسابات</b> يجمعهم ويعرضهم جنب بعض؛ اضغط عمود عشان ترتّب. ☆ تثبّت الحساب فوق.",
        "<b>+ اربط حساب</b> يضيف منصة أو حساب عن طريق Zernio.",
        "كل منصة تبين متابعينها وهدفها وآخر 30 يوم وأفضل أوقاتها وإيقاع نشرك وأفضل بوستاتها. <b>▶ شوفه</b> يشغّل البوست هني.",
        "<b>تحدّث …</b> جنب المتابعين: متى آخر مرة Zernio حدّثهم (تقريباً مرة باليوم).",
        "<b>المتابعين: الإجمالي · يومي · أسبوعي · شهري</b> (النمو، ولوحة كل منصة): <b>الإجمالي</b> عدد متابعينك مع الوقت. <b>يومي</b> و<b>أسبوعي</b> و<b>شهري</b> يبينون كم متابع زاد عندك بكل فترة كأعمدة (العمود الأحمر يعني نقص)؛ وأوضح عمود هو الأخير. تحت الرسمة: متوسطك، وأفضل فترة، وآخر فترة. وقّف الماوس على أي عمود عشان تشوف تاريخه ورقمه. الأسبوع = 7 أيام آخرها اليوم؛ والشهر الحالي مكتوب عليه «لين الحين». اختيارك ينحفظ ويمشي على كل رسمات المتابعين. من أرقام المتابعين اليومية في Zernio (تقريباً 90 يوم).",
        "<b>الهدف:</b> تقدمك من عدد متابعينك في Zernio وكم باقي. «شلون يشتغل الهدف» يشرحه؛ و<b>غيّر الهدف</b> بضغطتين.",
        "الأيام المتواصلة (آخر 14 يوم)، أفضل البوستات (حسب المتابعين ثم الحفظ والمشاركة) وجمهورك.",
        "<b>🧪 Trial Reels للريلز اللي تنتظر</b> (المنشورات ← 🧪 Trial Reels، أو Ctrl+K، أو نافذة البوست، أو كليك يمين عليه بالخطة): كل ريل انستقرام لسا ما نزل. تشوف شنو تقول نتايجك (التجريبي ضد العادي، مع كم وحدة وشكثر متأكدين) وشنو يقول انستقرام. فعّل <b>Trial Reel</b>، اختار <b>تلقائي</b> أو <b>يدوي</b> (★ = الافتراضي مالك)، اكتب <b>edit</b> واضغط <b>طبّق</b>: بس جزء انستقرام يتغير، وينقرا من Zernio. <b>✨ اسأل PIX</b> يعطيك نصيحة لكل ريل بالشات. الـTrial Reels واضحة: 🧪 وإطار متقطع بالخطة، وشارة 🧪 تجريبي بالمنشورات.",
        "<b>🧪 تذكير الـ3 أيام</b>: التلقائي بانستقرام ينشر الـTrial Reel لمتابعينك بس إذا أدّى زين أول 72 ساعة، وانستقرام ما يخلّي أي تطبيق (لا Zernio ولا PIX) ينشره بعدين. عشان جذي بعد 3 أيام يطلع كرت فوق الداشبورد لكل Trial Reel ما جاوبت عليه (آخر 30 يوم): <b>افتحه بانستقرام</b> ← ··· ← Share to followers (يحتفظ بمشاهداته ولايكاته وتعليقاته)، وبعدها <b>نشرته</b> أو <b>خلّه تجريبي</b>. تطفيه من الإعدادات ← التفضيلات.",
        "<b>شنو هو بكل منصة</b>: الفيديو الواحد ممكن يكون ريل بانستقرام، فيديو بلينكدإن، سبوتلايت بسناب. كل بوست يبين نوعه بكل منصة: ▶ ريل، ▷ Trial Reel، ▣ كاروسيل، ▢ صورة، ⭕ ستوري، ◑ ستوري محفوظة، ✦ سبوتلايت، ▤ مستند، ¶ نص، ☰ تصويت، ↻ إعادة نشر (أشّر على الأيقونة، أو شوف كرت اليوم).",
        "<b>💬 اسأل PIX عن بوست</b> (كروت اليوم، نافذة البوست، كليك يمين على بوست بالخطة أو المنشورات): شات صغير يطلع بمكانه. PIX يعرف أي بوست تقصد ويرد بنفس المربع. اسحبه من عنوانه، وكبّره من الزاوية، ويتمرر لين آخر الشات. وشات PIX الكبير دايماً يفتح على آخر رسالة. أي تغيير عام يحتاج موافقتك.",
        "<b>الخطة بنظرة</b>: كل بوست يبين نوعه (▶ ريل، ▣ كاروسيل، ▢ صورة، ▤ PDF، ¶ نص، ☰ تصويت)، ووقته، وشارة لكل منصة (IG·3 = 3 حسابات انستقرام؛ ليموني ✓ كله منشور، إطار ينتظر، أحمر ! شي فشل؛ أشّر عليها تطلع كل الحسابات). أزرار <b>اعرض بس</b> فوق: الكل، منصة وحدة أو حساب واحد. عرض اليوم يبين أسماء الحسابات كاملة.",
        "<b>اضغط على يوم</b>: كرت لكل بوست بصورته ونوعه ووقته وحالته ومنصاته، وكل الأفعال: شوفه، المنصات…، <b>أعد الجدولة…</b>، عدّل الكابشن…، Trial Reel…، انسخ، ألغِ. <b>أعد الجدولة</b>: اختار أي يوم ودقيقة أو اختيار سريع (+يوم، +أسبوع، أفضل ساعاتك)؛ من ← إلى يبين اسم اليوم والتاريخ كامل؛ اكتب <b>move</b> لبوست بـZernio.",
        "<b>كل منصات البوست</b> (الخطة والمنشورات): كل منصة لها شارة: ليموني مع ✓ = منشور، إطار = ينتظر، أحمر ! = فشل. اضغط الشارات عشان تشوف وين ينزل، تفتحه بكل منصة، تغيّر منصاته أو تخليه Trial Reel.",
        "<b>الجمهور لكل حساب</b> (النمو ← تبويب منصة ← حساب ← الجمهور): وين متابعين هالحساب. انستقرام: الدول والمدن والأعمار والجنس وساعاتهم. صفحات فيسبوك: الدول والمدن. صفحات شركات لينكدإن: الدولة والمنطقة والمجال والوظيفة والمستوى. <b>كل الحسابات</b> يجمعهم. لينكدإن الشخصي وتيك توك وسناب ما يشاركونها. تتحدث كل 6 ساعات.",
        "<b>بنك الأفكار بكل تبويبات النمو</b> (كل المنصات وكل منصة)، تحت.",
        "<b>بنك الأفكار:</b> أفكار من أفضل بوستاتك. اضغط وحدة للافتتاحية والمخطط والهاشتاقات وأفضل وقت؛ خطط لها بيوم، أو <b>✎ عدّلها</b>.",
        "<b>أدوات بنك الأفكار:</b> علّم على الأفكار (أو اختار الكل) عشان <b>تحذفها</b> («تراجع» يرجعها) أو تحفظها كمستند مقروء (‎.md‎) أو نسخة احتياطية (‎.json‎) وين ما تبي. <b>أضف فكرة</b> تكتب فكرتك؛ <b>حمّل أفكار من ملف</b> يرجّع نسخة؛ <b>امسح الكل</b> يفضي البنك (مع تراجع)."]],
      ["الرسائل", [
        "<b>🎯 المهتمين</b> (رابع زر فوق بالرسائل، أو Ctrl+K ← leads): كل اللي طلبوا وحدة من هداياك بالخاص، الأحدث أول: وصلتهم الهدية أو لا، إذا يتابعونك (نعم بس إذا انستقرام أو Zernio قالوا) وإذا فتحوا الرابط (زر الرابط اللي يتتبعه Zernio). فلتر الكل · وصلتهم الهدية · فتحوا الرابط · يتابعونك · للحين لا، اختار هدية وحدة، أو دوّر اسم أو كلمة. <b>⬇ نزّل CSV</b> يحفظ اللي تشوفه بالضبط كجدول (الأسماء العربية تطلع صح بالإكسل). <b>↻ اقرا من جديد</b> يسأل Zernio الحين. كل شي يبقى على جهازك.",
        "<b>👥 المتفاعلين: منو يراقبك</b> (خامس زر فوق بالوارد، أو Ctrl+K ← people). انستقرام ما يعطي أي تطبيق أسماء اللي بس يشوفون حسابك أو بوستاتك: لا أسماء ولا ID، بس عدد المشاهدات. فهني كل واحد سوّى شي تقدر تشوفه: علّق، رد داخل نقاش، طلب هدية، عنده محادثة بالخاص وياك أو سوّى لك منشن. كل صف: اليوزر، الاسم، <b>ID انستقرام</b> (⧉ ينسخه؛ يبقى نفسه لو غيّر اليوزر)، شنو سوّى، إذا يتابعك (بس لما ينعرف)، وصور صغيرة للبوستات اللي تفاعل وياها (×n = كم مرة). اضغط الصف وتشوف كل تعليق وطلب هدية مع بوسته ووقته. <b>👁 شنو يشوفون الناس</b> فوق يعرض مشاهدات كل بوست وجنبها كم واحد منهم تعرفه بالاسم؛ اضغط بوست وتطلع أسماءهم. فلتر الكل · على بوستين أو أكثر · جداد هالأسبوع · يتابعونك · بالخاص · طلبوا هدية، رتّب بالأكثر تفاعل أو الأحدث، دوّر اسم أو ID أو كلمة، و<b>⬇ نزّل CSV</b>. فتحها ما يسأل Zernio شي يديد؛ <b>↻ اقرا من جديد</b> يحدّث أول. كل شي يبقى على جهازك.",
        "<b>تعليقات تنتظر:</b> كل تعليق يوريك البوست اللي عليه (اضغط عشان تفتحه) وهدية البوست. فلتر تنتظر · انتهت · الكل، أو حسب التصنيف. القائمة تعرض 40 كل مرة؛ و<b>اعرض 40 بعد</b> تحتها يطلّع الباقي.",
        "<b>↳ الردود داخل التعليق</b> تطلع كعناصر بروحها: لما أحد يرد تحت تعليق (مثلاً بعد ما رديت عليه)، يطلع هني وعليه <b>ردّ على @name</b> والتعليق اللي رد عليه. مرّر الماوس على هالسطر أو اضغط عليه عشان تقرا التعليق كامل. رد عليه، أرسل له هدية، صنّفه، اخفه أو احذفه مثل أي تعليق. و<b>كل تعليقات</b> البوست تنقرا؛ والبوست اللي عليه أكثر من 2,000 يعرض أحدث 2,000 ويقول لك.",
        "<b>رد</b> يجاوب علناً تحت التعليق. <b>أرسل الهدية</b> يرسل هدية البوست (أو أي رسالة) بالخاص: وحدة لكل تعليق، خلال 7 أيام. الرابط ينحط في النص؛ والزر اختياري، لأن Instagram ممكن يرفض الأزرار للي ما يتابعونك والمحاولة المرفوضة تستهلك الرسالة.",
        "<b>🎁 اخفِ اللي وصلتهم الهدية</b>: يخفي من القائمة التعليقات اللي أصحابها وصلتهم الهدية بالخاص (من الأتمتة أو من هني)، عشان تشوف بس اللي يحتاجك. الرقم يبين كم وحدة. محلي بس: ولا شي ينخفي أو ينحذف بانستقرام. اضغط «أظهر اللي وصلتهم الهدية» عشان يرجعون. و<b>↩ اخفِ اللي رديت عليها</b> نفس الشي للتعليقات اللي رديت عليها (من هني، أو من تطبيق انستقرام: رد أو منشن أو رسالة خاصة). وPIX يقدر يشغّلهم لك.",
        "<b>اللي علّق مرتين</b>: وايد ناس يكتبون تعليق حلو أو الكلمة غلط، وبعدها الكلمة الصح، فالأتمتة ترسل الهدية مرة والتعليق الثاني كان يبقى ينتظر. الحين كل تحديث يشيّك على محادثتهم بالخاص: إذا الهدية وصلتهم <b>ويتابعونك</b>، التعليق الثاني ينتقل لـ«انتهت» بروحه (<b>✓ وصلته الهدية بالخاص · يتابعك</b>) وينخفي مع 🎁 اخفِ اللي وصلتهم الهدية. وإذا الهدية وصلت بس المتابعة مو مؤكدة، التعليق يبقى في «تنتظر» وعليه <b>🎁 وصلته الهدية بالخاص</b> و<b>المتابعة مو مؤكدة</b> (أو <b>ما يتابعك</b>): Instagram يقول للتطبيقات إذا الشخص يتابعك بس بعد ما يراسلك. رد عليه أو اضغط «تجاهل». والتعليق اللي انكتب بعد ما طلعت الهدية يبقى لك دايماً.",
        "<b>التصنيفات</b> (سؤال، عميل، سبام… أو تصنيفك) تظل على هالجهاز. <b>اخفِ</b> يخفي التعليق عن الناس؛ <b>احذف</b> يشيله نهائياً بعد ما تكتب <b>delete</b>. اللي خلصت تروح لـ«انتهت»؛ و«رجّعه للانتظار» يلغي العلامة.",
        "<b>🕒 الوقت حسب:</b> وقت التعليقات على ساعتك، أو دولة من جمهورك، أو أي منطقة زمنية.",
        "<b>تلقائي:</b> التعليقات اللي ردّت عليها هدية الرسائل تنتقل لـ«انتهت» بروحها.",
        "<b>✨ خل PIX يكتب الردود</b> ← <b>استخدمها</b> ← <b>أرسل الرد</b>، أو <b>أرسل كل المسودات</b> مرة وحدة. ما ينرسل شي بدون ضغطتك.",
        "<b>مسار الهدية</b> (الرسائل التلقائية): علّق ← تابع ← وصلته الهدية ← فتح الرابط.",
        "رديت من تطبيق Instagram (رد، أو منشن، أو بالخاص)؟ ينتقل لـ«انتهت» بعد. <b>▶ شوفه</b> يفتح البوست اللي عليه التعليق.",
        "<b>✉ الرسايل</b> (المفتاح فوق بالرسائل: التعليقات | الرسايل): رسايلك الخاصة بانستقرام وفيسبوك. اختار محادثة عشان تقراها؛ <b>مو مقروءة</b> يعرض الجديدة بس، و↻ يحدّث. <b>القراية خاصة</b>: ما ينحط شي كمقروء والشخص ما يشوف «Seen» إلا إذا ضغطت <b>✓ علّمها مقروءة</b>.",
        "<b>رد على رسالة</b>: اكتب بالمربع واضغط <b>أرسل</b> (Ctrl+Enter). <b>✨ خل PIX يكتب رد</b> يحط مسودة بالمربع: عدّلها وبعدين أرسل. ما ينرسل شي بدون ضغطتك. والسطر فوق المربع يقول لك لمتى تقدر ترد: انستقرام يسمح 24 ساعة بعد آخر رسالة منهم، ولين 7 أيام لرد تكتبه بيدك، وبعدها لا لين يراسلونك مرة ثانية.",
        "<b>أرقام «مو مقروءة» صارت لك</b>: المحادثة يطلع عليها رقم بس إذا الطرف الثاني كتب آخر شي، والرقم هو رسايله من بعد آخر رسالة منك. <b>افتح المحادثة ورقمها يروح</b>، هني بس: الطرف الثاني ما يشوف «شوهدت» إلا إذا ضغطت <b>✓ علّمها مقروءة</b>. ورسالة جديدة منه ترجّع رقم. والمحادثة اللي رديت عليها من تطبيق انستقرام ما يطلع عليها شي (عدّاد المنصة نفسه كان بيقول 27). والنقطة الصغيرة معناها إن اللوحة قاعدة تشوف منو كتب آخر شي.",
        "<b>⚡ التفاعلات</b> (المفتاح الثالث فوق بالرسائل): كل اللي سووه الناس بقائمة وحدة، الأحدث أول: تعليقات، ردود داخل المحادثات، رسايل تنتظرك، ومنشن. تنقرا <b>عند الطلب</b>: لما تفتحها، ولما تضغط <b>↻ شيّك الحين</b>. وما في شي هناك يشيّك بالخلفية. <b>جديد</b> يعلّم اللي وصل من آخر مرة شفتها. اضغط سطر عشان تتصرف: التعليق يفتح محادثة بوسته، الرسالة تفتح الشات، والمنشن يفتح نافذة صغيرة ترد منها (انستقرام) أو تفتحه بالمنصة. المنشن يغطي آخر 7 أيام: صفحات شركات لينكدإن، صفحات فيسبوك، وحسابات انستقرام المربوطة عن طريق Facebook Login.",
        "تحت: الرسائل التلقائية بالكلمات وأسئلة البداية."]],
      ["الشغل مع PIX", [
        "<b>🎯 أشّر وصلّح</b>: اسحب من PIX (الزاوية تحت) لأي شي بالصفحة. خط يلحق الماوس مثل توصيل عقدتين؛ فكّه على الشي اللي تقصده، اكتب شنو لازم يتغيّر، ويوصل PIX رسالتك مع الشي اللي أشّرت عليه بالضبط (اسمه، الكارت، التبويب ومكانه بالصفحة). ما تبي تسحب؟ اضغط <b>أشّر على شي</b> (من اليوم أو Ctrl+K) واضغط عليه. Esc يلغي.",
        "<b>Enter</b> يرسل رسالتك؛ و<b>Shift+Enter</b> أو <b>Ctrl+Enter</b> لسطر جديد.",
        "ضوء <b>PIX يسمعك</b>: الأخضر يعني ضغطاتك توصل Claude Code فوراً.",
        "<b>رسالة لـPIX</b>: قول له أي شي («استخدم اللقطة 4»، «قصّر الافتتاحية»). كل ملاحظة توريك وين وصل PIX: ينتظر ← وصلت PIX ← قاعد يشتغل (مع الخطوة) ← <b>خلصت</b> أو <b>ما قدر</b>. وجواب PIX يطلع تحت ملاحظتك على طول.",
        "لما PIX يخلّص ملاحظة، يطلع <b>تنبيه</b> فيه النتيجة واللوحة تتحدث بروحها، فتشوف التغيير بدون ما تعيد التحميل.",
        "جرس <b>النشاط</b> (فوق) يعرض كل ملاحظة وطلب مع حالته ونتيجته؛ فلتر حسب قيد الشغل أو خلصت أو ما قدر. والرقم يعد النتايج الجديدة.",
        "لما PIX يحتاجك، تطلع نافذة تسألك. جاوب فيها أو بالمحادثة؛ أول جواب يعتمد.",
        "<b>المهام بالخلفية</b> (عدّاد المهام فوق): ما في شي يشتغل للأبد. كل مهمة لها وقت محدد وتوقف بروحها إذا عدّته (السطر يقول <b>توقف بروحها بعد…</b>)؛ والنشر ما ينقطع بالنص أبداً. التحديث المكتوب عليه <b>بالخلفية</b> ينتظر كل ما ضغطتك تحتاج Zernio، فالتطبيق يظل سريع. والملاحظة اللي PIX ما أخذها تبين <b>تنتظر</b> مو تدور. <b>■ وقّف</b> يوقف الشغل فعلاً. وبتبويب بالخلفية الصفحة تسأل عن الجديد قليل، عشان تريّح جهازك.",
        "<b>Ctrl+K</b> (⌘K): شريط الأوامر. اكتب غلاف، تصحيح، وقت، جدولة، دليل…"]],
      ["الشكل والإعدادات", [
        "<b>الهيدر</b>: كبير بأول زيارة باليوم، وبعدها ينطوي لشريط رفيع فيه منحنى نمو صغير، شنو يحتاجك وبوستك الجاي (اضغطه يفتح اليوم) وأرقامك الحية، فشغلك يبدأ من فوق. ⌃ تطويه، و⌄ تفتحه (وإذا فتحته يبقى مفتوح لين ما تطويه). بالجوال، ضوء الاستماع هو النقطة الصغيرة على الشعار.",
        "<b>ويندوز وماك ولينكس</b>: الإضافة تشتغل على الثلاثة مع بايثون 3.9 أو أحدث. <b>الإعدادات ← الجاهزية</b> تفحص بايثون والتوقيت وffmpeg وكروم على جهازك، وأي شي ناقص يطلع معاه أمر التنصيب لنظامك بالضبط (ويندوز: winget، ماك: brew، لينكس: apt). PIX يعرض عليك ينصّبه، وما يسويه إلا بعد موافقتك. ما عندك بايثون 3؟ PIX يقول لك ويعرض ينصّبه أول.",
        "<b>الإصدار والبِلد</b> (الشريط العلوي، أسفل الصفحة، الإعدادات): \"v1.18.0 · build YYYYMMDD.HHMM\"، يتحدّث بروحه مع كل تعديل. عطه PIX إذا بلّغت عن مشكلة.",
        "العربي والإنجليزي نفس الشكل والمحتوى؛ بدّل من الإعدادات ← اللغة.",
        "12/24 ساعة، فاتح/داكن، و<b>الشروحات</b> (هالتوضيحات) تشغيل أو إطفاء.",
        "<b>وضع عمى الألوان</b> (الإعدادات، أو Ctrl+K ← color): ألوان أوضح مع أشكال، عشان ما تعتمد أي حالة على اللون بس. الشارات تاخذ ✓ → ! ×، ونقاط التقويم تصير ■ ○ ✕ ▲، والتغييرات تاخذ أسهم ▲▼، والخريطة الحرارية تصير من أزرق لأصفر.",
        "الخلفية الهادية لشعارك واسمك تتبع الماوس بعمق. تتوقف إذا إعداد «تقليل الحركة» بجهازك شغّال.",
        "مفاتيح API: الإعدادات ← المفاتيح. محفوظة بس في ملف ‎.env‎ بهالمجلد وما تنعرض كاملة."]],
      ["الأمان", [
        "ما ينزل أو ينجدول أو يشتغل أي شي إلا لما تكتب <b>go</b> (أو توافق بالمحادثة).",
        "كل go يغطي بوست واحد، أو قائمة مجموعة وحدة راجعتها بالضبط.",
        "كل تعديل على المسودة ينحفظ: استخدم ↺ على أي خطوة، أو رجّع تعديل واحد من التغييرات.",
        "هاللوحة تشتغل بس على جهازك (127.0.0.1) وما تشوف كلمات سر حساباتك."]],
      ["من المحادثة", [
        "<code>/200bps-publish FOLDER</code>: فحص ونشر بوست واحد. «افتح اللوحة»، «تقرير آخر بوست»، «عطني أفكار»، «حط أسئلة البداية».",
        "جدولة مجموعة من المحادثة: <code>bps.py batch scan</code>، <code>batch prepare FOLDERS</code>، <code>batch suggest --count N</code>، وبعدها <code>batch run --confirm</code> بعد موافقتك."]],
    ],
  };
  function renderGuide() {
    const host = $("#guide"); if (!host) return;
    const key = state.lang; if (host.dataset.lang === key) return; host.dataset.lang = key;
    host.innerHTML = "";
    (GUIDE[key] || GUIDE.en).forEach(([title, items], i) => {
      const d = el("details", { class: "gsec" }, el("summary", {}, el("span", { class: "gnum" }, String(i + 1).padStart(2, "0")), title));
      const ul = el("ul");
      items.forEach((x) => ul.append(el("li", { html: x })));      // our own fixed text, not user data
      d.append(ul); host.append(d);
    });
  }
  function openGuide() {
    openDrawer(); renderGuide();
    setTimeout(() => { const g = $("#guide"); if (g) { const f = g.querySelector("details"); if (f) f.open = true; g.scrollIntoView({ behavior: "smooth", block: "start" }); } }, 300);
  }

  /* ---------- command bar (Ctrl/Cmd + K) ---------- */
  function commands() {
    const p = state.data && state.data.plan;
    const list = [
      { k: "next", label: t("cNext"), hint: t("jTitle"), run: () => { const n = (journeySteps() || []).find((x) => !x.done); n && runStep(n.id); }, show: !!p },
      { k: "fix", label: t("cFix"), hint: "checks", run: () => runStep("check"), show: !!p },
      { k: "cover", label: t("cCover"), hint: "reel", run: () => runStep("cover"), show: !!(p && p.type === "reel") },
      { k: "time", label: t("cTime"), hint: t("tabPlan"), run: () => runStep("time") },
      { k: "gift", label: t("cGift"), hint: "DM", run: () => runStep("gift"), show: !!p },
      { k: "go", label: t("pubBtn"), hint: "go", run: openPublish, show: !!p },
      { k: "note", label: t("noteTitle"), hint: "PIX", run: () => $("#noteFab").click() },
      { k: "new", label: t("newPost"), hint: t("newPostKeepShort"), run: confirmNewPost },
      { k: "today needs home", label: t("tabToday"), hint: "tab", run: () => go("today") },
      { k: "post", label: t("tabPost"), hint: "tab", run: () => go("post") },
      { k: "posts", label: t("tabPosts"), hint: "Zernio", run: () => go("posts") },
      { k: "plan", label: t("tabPlan"), hint: "tab", run: () => go("plan") },
      { k: "image", label: t("imgTitle"), hint: "OpenAI · gpt-image", run: () => openImage() },
      { k: "jobs", label: t("jobsTitle"), hint: "%", run: () => toggleJobs(true) },
      { k: "newfiles", label: t("npTitle"), hint: t("npPaletteHint"), run: () => openNewPost() },
      { k: "incoming", label: t("inTitle"), hint: "📥", run: () => setTimeout(() => toggleIn(true), 60) },
      { k: "update", label: t("upNow"), hint: "⬆", run: () => checkUpdateNow() },
      { k: "batch", label: t("bBtn"), hint: "Plan", run: () => openBatch() },
      { k: "trial reels instagram viral non-followers test", label: "🧪 " + t("trTitle"), hint: "Instagram", run: () => openTrials(), show: isPro() },
      { k: "guide", label: t("guideTitle"), hint: "?", run: () => openGuide() },
      { k: "instagram trial reel linkedin poll repost tiktok snapchat facebook network settings", label: t("nsTitle"), hint: "Instagram Trial Reel · LinkedIn poll/repost · TikTok · Snapchat · Facebook", run: openNetSettings, show: !!(p && hasNetSettings(p)) },
      { k: "activity notes results bell", label: t("actTitle"), hint: t("actHint"), run: () => setTimeout(() => toggleAct(true), 50) },
      { k: "cancel", label: t("cPickTitle"), hint: "Posts", run: () => openCancelChooser() },
      { k: "rewrite every network fit caption each platform versions", label: "✨ " + t("rwAsk"), hint: t("rwHintShort"), run: () => { const pp = state.data.plan; (pp && pp.rewrite && ["ready", "partial"].includes(pp.rewrite.status)) ? openRewrite() : rwApi({ op: "ask" }).then(() => { toast(t("rwSent")); lastSig = ""; load(false); }).catch((e) => toast(e.message)); }, show: rwEligible(p) },
      { k: "hook a/b test ab trial reels two hooks", label: "🅰🅱 " + t("abOpen"), hint: "Instagram Reel", run: () => openAbTest(), show: abEligible(p) },
      { k: "recycle repost best posts again evergreen", label: "♻ " + t("rcOpen"), hint: "Growth", run: () => openRecycle(), show: isPro() },
      { k: "growth", label: t("tabGrowth"), hint: "tab", run: () => go("growth") },
      { k: "inbox", label: t("tabInbox"), hint: "tab", run: () => go("inbox") },
      { k: "people who watches views stalk fans audience instagram id interacted commenters", label: "👥 " + t("ppTab"), hint: t("tabInbox"), run: () => openPeople() },
      { k: "leads gift people csv export followers clicked", label: "🎯 " + t("ldTab"), hint: t("tabInbox"), run: () => openLeads() },
      { k: "point fix element pick target show pix", label: "🎯 " + t("tdyPoint"), hint: t("pkTitle"), run: () => setTimeout(pkPick, 80) },
      { k: "simple pro mode dashboard advanced", label: t("modeLabel") + ": " + t(isPro() ? "modeSimple" : "modePro"), hint: t("tdyModeHint"), run: () => setMode(isPro() ? "simple" : "pro") },
      { k: "back", label: t("back"), hint: "Esc", run: () => goBack(), show: !!state.navStack.length },
      { k: "theme", label: t("cTheme"), hint: "light / dark", run: () => $("#themeBtn").click() },
      { k: "color blind colorblind cb", label: t("cCb"), hint: "colors", run: () => $("#cbBtn").click() },
      { k: "time12", label: t("cClock"), hint: "12h / 24h", run: () => setH12(!state.h12) },
      { k: "lang", label: t("cLang"), hint: "EN / ع", run: () => $("#langBtn").click() },
      { k: "settings", label: t("settings"), hint: "", run: openDrawer },
      { k: "connect", label: t("accTitle"), hint: "Instagram · LinkedIn", run: openConnectChooser },
      { k: "keys", label: t("keysTitle"), hint: "Zernio", run: () => { openDrawer(); setTimeout(() => $(".keys-card").scrollIntoView(), 300); } },
      { k: "about", label: t("tabAbout"), hint: "200BPS.ai", run: () => { openDrawer(); setTimeout(() => $(".drawer-about").scrollIntoView(), 300); } },
    ];
    return list.filter((c) => c.show !== false);
  }
  const pal = { sel: 0, items: [] };
  function renderPalette() {
    const qv = $("#paletteInput").value.trim().toLowerCase();
    pal.items = commands().filter((c) => !qv || (c.label + " " + c.hint + " " + c.k).toLowerCase().includes(qv));
    pal.sel = Math.min(pal.sel, Math.max(pal.items.length - 1, 0));
    const ul = $("#paletteList"); ul.innerHTML = "";
    pal.items.forEach((c, i) => {
      const li = el("li", { role: "option", "aria-selected": String(i === pal.sel), class: i === pal.sel ? "sel" : "" }, el("span", {}, c.label), el("small", {}, c.hint));
      li.addEventListener("mouseenter", () => { pal.sel = i; renderPalette(); });
      li.addEventListener("click", () => runCmd(c));
      ul.append(li);
    });
    if (!pal.items.length) ul.append(el("li", { class: "empty" }, t("noMatch")));
  }
  function openPalette() { $("#palette").hidden = false; overlay(); const i = $("#paletteInput"); i.value = ""; i.placeholder = t("cPh"); pal.sel = 0; renderPalette(); setTimeout(() => i.focus(), 20); }
  function closePalette() { $("#palette").hidden = true; overlay(); }
  function runCmd(c) { closePalette(); setTimeout(c.run, 60); }
  $("#cmdBtn").addEventListener("click", openPalette);
  $("#paletteDim").addEventListener("click", closePalette);
  $("#paletteInput").addEventListener("input", () => { pal.sel = 0; renderPalette(); });
  $("#paletteInput").addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); pal.sel = Math.min(pal.sel + 1, pal.items.length - 1); renderPalette(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); pal.sel = Math.max(pal.sel - 1, 0); renderPalette(); }
    else if (e.key === "Enter") { e.preventDefault(); pal.items[pal.sel] && runCmd(pal.items[pal.sel]); }
    else if (e.key === "Escape") closePalette();
  });
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#palette").hidden ? openPalette() : closePalette(); }
    else if (e.key === "Escape" && !drawer.hidden) closeDrawer();
  });
  if (/Mac|iPhone|iPad/.test(navigator.platform)) $("#cmdBtn kbd").textContent = "⌘K";

  /* ---------- click a check -> ask Claude for a fix ---------- */
  function openFixRequest(c) {
    const p = state.data && state.data.plan;
    const key = c.id + ":" + (c.platform || state.plat);
    const open_ = p && p.fixRequests && p.fixRequests[key];
    const q = state.data && state.data.question;
    if (open_ && open_.status === "suggested" && q && q.id === open_.questionId) {   // show the open suggestion instead
      delete state.dismissed[q.id];
      const go_ = () => showModal("q:" + q.id, (b) => questionUI(q, b));
      return modal.open ? closeModal(go_) : go_();
    }
    if (open_ && open_.status === "rewrite" && p.rewrite && ["ready", "partial"].includes(p.rewrite.status)) return openRewrite(() => renderAll());
    if (open_ && open_.status === "requested") {
      const build2 = (body) => body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("fixKicker")),
        el("h2", { id: "mTitle" }, t("fixInProgress")), el("p", { class: "ctx" }, c.msg), el("p", { class: "hint" }, t("fixInProgressHint")),
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(() => $("#noteTop").click()) }, t("noteFab")),
          el("button", { class: "btn on", type: "button", onclick: () => closeModal(renderQuestion) }, t("ok"))));
      return modal.open ? closeModal(() => showModal("fixwait", build2)) : showModal("fixwait", build2);
    }
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const note = el("textarea", { rows: 3, placeholder: t("fixNotePh") });
      enterSends(note, () => note.closest(".modal").querySelector(".actions .btn.on.big").click());
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, t("fixKicker")),
        el("h2", { id: "mTitle" }, c.msg),
        el("div", { class: "chips" }, el("span", { class: "tag " + c.status }, c.status.toUpperCase()), el("span", { class: "chip ok" }, c.platform || state.plat), el("span", { class: "chip" }, c.id)),
        c.fix ? el("p", { class: "ctx" }, c.fix) : null,
        el("p", { class: "ctx" }, t("fixHow")),
        el("div", { class: "field" }, el("label", { class: "label" }, t("anythingElse")), note),
        state.data && state.data.listening ? null : el("p", { class: "empty" }, t("awayHint")),
        err,
        el("div", { class: "actions" },
          el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel")),
          el("button", { class: "btn on big", type: "button", onclick: async () => {
            try {
              const r = await post("/api/fixrequest", { check: c.id, platform: c.platform || state.plat, msg: c.msg, note: note.value });
              if (r.duplicate) { closeModal(() => toast(t("fixInProgress"))); return; }
              state.fixAsked[c.id + ":" + (c.platform || state.plat)] = true;
              closeModal(() => { toast(t("fixSent")); renderPost(); renderQuestion(); });
            } catch (e) { err.textContent = e.message; }
          } }, t("askFix"))));
    };
    modal.open ? closeModal(() => showModal("fixreq", build)) : showModal("fixreq", build);
  }

  /* ---------- calendar day panel ---------- */
  function weekdayBest(dow) {
    const bt = (state.z && state.z.besttime) || {};
    if (!bt.grid) return [];
    const row = bt.grid[dow] || [];
    return row.map((v, h) => ({ h, v })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 3);
  }
  async function quickSchedule(key) {
    const dow = new Date(key + "T12:00:00").getDay();
    const best = weekdayBest(dow)[0];
    const p = state.data && state.data.plan;
    if (!best || !p || ["published", "scheduled"].includes(p.status)) return openDay(key, []);
    try { await post("/api/slot", { date: key, hour: best.h, action: "plan" }); toast(t("slotPlanned")); load(false); }
    catch (e) { openDay(key, []); }
  }
  // View + Copy for a post listed in the day window
  const dayActs = (e) => e.row ? [
    el("button", { class: "btn", type: "button", onclick: () => closeModal(() => openPostDetail(e.row)) }, "▶ " + t("vView")),
    el("button", { class: "btn cp-btn", type: "button", onclick: () => closeModal(() => copyPost(e.row)) }, "⧉ " + t("cpCopy"))] : [];
  function openDay(key, evs) {
    const today = localDay();
    const past = key < today;
    const date = new Date(key + "T12:00:00");
    const dow = date.getDay();
    const z = state.z || {}, p = state.data && state.data.plan;
    const build = (body) => {
      const err = el("div", { class: "err", role: "alert" });
      const note = el("textarea", { rows: 2, placeholder: t("notePh") });
      let hour = null;
      const act = async (payload, msg) => {
        err.textContent = "";
        if (payload.action !== "report" && hour == null) { err.textContent = t("pickHour"); return; }
        try {
          if (payload.action === "report") await post("/api/report", { postId: payload.postId });
          else await post("/api/slot", { date: key, hour, note: note.value, ...payload });
          closeModal(() => { toast(msg); load(false); });
        } catch (e) { err.textContent = e.message; }
      };
      body.append(el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, past ? t("dayPast") : t("dayPlan")),
        el("h2", { id: "mTitle" }, date.toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })));

      if (state.clip && !past) body.append(el("div", { class: "slot-sec" }, el("button", { class: "btn on", type: "button", onclick: () => closeModal(() => openPaste(key)) }, "📋 " + t("cpPasteHere")),
        el("p", { class: "hint", dir: "auto" }, ((state.clip.row.caption || "").split("\n")[0] || "").slice(0, 80))));
      // posts on this day: one card each, everything visible, every change one click away
      const pub = evs.filter((e) => e.kind === "pub");
      if (evs.length) {
        const sec = el("div", { class: "slot-sec daylist" }, el("h3", {}, t("dayPosts").replace("{n}", evs.length)));
        evs.slice().sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).forEach((e) => {
          const r = e.row || e, st = ZST[e.status] || ZST.draft;
          const m = e.metrics || {};
          const btn = (label, fn, cls) => el("button", { class: "btn sm" + (cls ? " " + cls : ""), type: "button", onclick: fn }, label);
          sec.append(el("div", { class: "daycard " + st.cls + (isTrial(r) ? " is-trial" : "") },
            thumbEl(r),
            el("div", { class: "daycard-main" },
              el("div", { class: "daycard-top" }, el("b", { class: "evtime" }, shortTime(e.at)), fmtChips(r), badge(e.status), netStack(r)),
              el("div", { class: "daycard-cap", dir: "auto" }, (e.caption || "").split("\n")[0] || "—"),
              e.kind === "pub" && e.metrics ? el("div", { class: "label" }, `${t("reach")} ${fmt(m.reach)} · ${t("saves")} ${fmt(m.saves)} · ${t("shares")} ${fmt(m.shares)}`) : null,
              el("div", { class: "row2 daycard-acts" },
                btn("▶ " + t("vView"), () => closeModal(() => openPostDetail(r))), miniBtn(r, e.at),
                !r.outside ? btn("⇆ " + t("nwBtn"), () => openNetEdit(r), "nw-btn") : null,
                e.movable ? btn("⇄ " + t("pdMove"), () => openReschedule(e), "rs-btn") : null,
                e.movable && !r.local ? btn("✎ " + t("pdEdit"), () => openEditCaption(r)) : null,
                trialAble(r) ? btn("🧪 " + t("trBtnOne"), () => openTrials(r.local ? r.planId : r.id), "tr-open") : null,
                storyAble(r) ? btn("⭕ " + t("stBtn"), () => openStory(r), "st-btn") : null,
                btn("⧉ " + t("cpCopy"), () => closeModal(() => copyPost(r)), "cp-btn"),
                e.kind === "pub" ? btn(t("getReport"), () => act({ action: "report", postId: e.id }, t("slotQueued"))) : null,
                e.kind !== "pub" ? btn(r.local ? t("cDelShort") : t("cCancelShort"), () => openCancel(r), "danger-ghost cancel-btn") : null))));
        });
        body.append(sec);
      }
      if (past) {
        if (!pub.length) body.append(el("p", { class: "empty" }, t("dayNothing")));
        body.append(el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel"))));
        return;
      }

      // pick an hour: best 3 for this weekday + any hour
      const hsec = el("div", { class: "slot-sec" }, el("h3", {}, t("pickTime")));
      const opts = el("div", { class: "opts" });
      const setHour = (h, btn) => { hour = h; opts.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false")); if (btn) btn.setAttribute("aria-pressed", "true"); };
      weekdayBest(dow).forEach((x, i) => {
        const b = el("button", { class: "btn", type: "button", "aria-pressed": "false" }, el("b", { class: "rkn" }, i + 1), " " + hourLabel(x.h));
        b.addEventListener("click", () => { setHour(x.h, b); any.value = ""; });
        opts.append(b);
      });
      const any = el("select", { "aria-label": t("anyHour") }, el("option", { value: "" }, t("anyHour")),
        ...Array.from({ length: 24 }, (_, h) => el("option", { value: h }, hourLabel(h))));
      any.addEventListener("change", () => { if (any.value !== "") setHour(+any.value, null); });
      opts.append(any);
      hsec.append(opts);
      if (!weekdayBest(dow).length) hsec.append(el("p", { class: "empty" }, t("noHistory")));
      body.append(hsec);

      const acts = el("div", { class: "slot-sec daygrid" });
      // schedule current post
      const canPlan = p && !["published", "scheduled"].includes(p.status);
      acts.append(el("div", {}, el("h3", {}, t("slotPlan")),
        canPlan ? el("button", { class: "btn on", type: "button", onclick: () => act({ action: "plan" }, t("slotPlanned")) }, t("slotPlanBtn"))
                : el("p", { class: "empty" }, t("slotNoPlan"))));
      // move a scheduled post
      const sched = z.scheduled || [];
      const sel = el("select", {}, el("option", { value: "" }, t("choosePost")), ...sched.map((x) => el("option", { value: x.id }, `${dt(x.scheduledFor)} · ${(x.caption || "").split("\n")[0].slice(0, 40)}`)));
      acts.append(el("div", {}, el("h3", {}, t("slotMove")),
        sched.length ? el("div", { class: "row2" }, sel, el("button", { class: "btn", type: "button", onclick: () => (sel.value ? act({ action: "reschedule", postId: sel.value }, t("slotQueued")) : (err.textContent = t("pickOne"))) }, t("slotMoveBtn")))
                     : el("p", { class: "empty" }, t("slotNoSched"))));
      // idea bank
      const ideas = (state.data && state.data.ideas) || [];
      const isel = el("select", {}, el("option", { value: "" }, t("chooseIdea")), ...ideas.map((i) => el("option", { value: i.title }, i.title)));
      acts.append(el("div", {}, el("h3", {}, t("dayIdea")),
        ideas.length ? el("div", { class: "row2" }, isel, el("button", { class: "btn", type: "button", onclick: () => (isel.value ? act({ action: "idea", idea: isel.value }, t("slotQueued")) : (err.textContent = t("pickOne"))) }, t("dayIdeaBtn")))
                     : el("p", { class: "empty" }, t("noData"))));
      // assign folder
      const folder = el("input", { type: "text", placeholder: "posts/my-next-reel" });
      acts.append(el("div", {}, el("h3", {}, t("slotAssign")), el("div", { class: "row2" }, folder,
        el("button", { class: "btn slot-assign", type: "button", onclick: () => assignFolder(folder, err, act, p) }, t("slotAssignBtn")))));
      body.append(acts, el("div", { class: "field" }, el("label", { class: "label" }, t("anythingElse")), note), err,
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("cancel"))));
    };
    modal.open ? closeModal(() => showModal("day", build)) : showModal("day", build);
  }

  /* ---------- toggles: 12h / 24h, light / dark ---------- */
  const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="8" height="8"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>';
  function applyToggles() {
    $("#h12Btn").classList.toggle("on", state.h12);
    $("#h24Btn").classList.toggle("on", !state.h12);
    const light = document.documentElement.getAttribute("data-theme") === "light";
    $("#themeBtn").innerHTML = light ? MOON : SUN;
    $("#themeBtn").title = light ? t("toDark") : t("toLight");
    $("#tipsBtn").textContent = state.tips ? t("on") : t("off");
    $("#tipsBtn").classList.toggle("on", state.tips);
    const cb = document.documentElement.getAttribute("data-cb") === "on";
    $("#cbBtn").textContent = cb ? t("on") : t("off");
    $("#cbBtn").classList.toggle("on", cb);
  }
  $("#cbBtn").addEventListener("click", () => {
    const on = document.documentElement.getAttribute("data-cb") !== "on";
    if (on) document.documentElement.setAttribute("data-cb", "on"); else document.documentElement.removeAttribute("data-cb");
    try { localStorage.setItem("bps.cb", on ? "1" : "0"); } catch (e) {}
    applyToggles();
  });
  // Settings: do new Instagram Reels start as Trial Reels, and what happens after the trial
  function renderTrialPref() {
    const d = ((state.data && state.data.config) || {}).reelDefaults || { trial: false, graduation: "SS_PERFORMANCE" };
    $("#trialDefBtn").textContent = d.trial ? t("on") : t("off");
    $("#trialDefBtn").classList.toggle("on", !!d.trial);
    $("#trialGradRow").style.display = d.trial ? "" : "none";
    $("#trialAutoBtn").classList.toggle("on", d.graduation !== "MANUAL");
    $("#trialManBtn").classList.toggle("on", d.graduation === "MANUAL");
    const rem = d.remind !== false;
    $("#trialRemBtn").textContent = rem ? t("on") : t("off");
    $("#trialRemBtn").classList.toggle("on", rem);
    const upOn = ((state.data || {}).config || {}).updatesCheck !== false;
    $("#upPrefBtn").textContent = upOn ? t("on") : t("off");
    $("#upPrefBtn").classList.toggle("on", upOn);
  }
  async function saveTrialPref(body) {
    try {
      const r = await fetch("/api/reeldefaults", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
      if (state.data) state.data.config = Object.assign({}, state.data.config, { reelDefaults: j.reelDefaults });
      renderTrialPref(); toast(t("trialSaved"));
    } catch (e) { toast(e.message); }
  }
  $("#trialDefBtn").addEventListener("click", () => saveTrialPref({ trial: !(((state.data || {}).config || {}).reelDefaults || {}).trial }));
  $("#trialAutoBtn").addEventListener("click", () => saveTrialPref({ graduation: "SS_PERFORMANCE" }));
  $("#trialManBtn").addEventListener("click", () => saveTrialPref({ graduation: "MANUAL" }));
  $("#upPrefBtn").addEventListener("click", async () => {
    const on = (((state.data || {}).config || {}).updatesCheck === false);
    try { await post("/api/update", { op: "check", on }); lastSig = ""; load(false); } catch (e) { toast(e.message); }
  });
  $("#trialRemBtn").addEventListener("click", async () => { await saveTrialPref({ remind: (((state.data || {}).config || {}).reelDefaults || {}).remind === false }); lastSig = ""; load(false); });

  /* 3-day reminder: live Trial Reels 72 h+ old. No app can share a live trial with followers,
     so PIX reminds the user to do it in the Instagram app (··· → Share to followers keeps the views). */
  function tdThumb(x) {             // same fallbacks as the Posts tab: each thumbnail, then the video, else nothing
    const box = el("div", { class: "td-thumb" }), cands = (x.thumbs || []).slice();
    const next = () => {
      box.innerHTML = "";
      const u = cands.shift();
      if (u) { const i = el("img", { src: u, alt: "", loading: "lazy", referrerpolicy: "no-referrer" }); i.addEventListener("error", next); box.append(i); }
      else if (x.video && !box.dataset.v) { box.dataset.v = 1; const v = el("video", { src: x.video + "#t=0.5", muted: true, preload: "metadata", playsinline: true }); v.addEventListener("error", next); box.append(v); }
      else box.classList.add("none");
    };
    next();
    return box;
  }
  function renderUpdate() {                      // a newer 200bps Publish on GitHub: the exact way to update this install
    const host = $("#updateBanner"); if (!host) return;
    const up = (state.data && state.data.update) || {};
    host.innerHTML = ""; host.hidden = !up.available;
    if (!up.available) return;
    const L = up.latest || {}, how = up.how || {};
    const notes = state.lang === "ar" ? (L.notes_ar || L.notes) : L.notes;
    const cmd = (c) => { const b = el("button", { class: "btn sm up-copy", type: "button" }, t("upCopy"));
      b.onclick = () => { try { navigator.clipboard.writeText(c); b.textContent = t("upCopied"); } catch (e) {} };
      return el("div", { class: "up-cmd" }, el("code", {}, c), b); };
    host.append(...[el("div", { class: "up-head" }, el("b", {}, "⬆ " + fill("upTitle", { v: L.version || "" })),
        el("span", { class: "label" }, fill("upYours", { v: (up.current || {}).version || "" }) + (L.date ? " · " + L.date : ""))),
      notes ? el("p", { class: "up-notes", style: "unicode-bidi:plaintext" }, notes) : null,
      how.kind === "zip" ? el("p", { class: "hint" }, t("upZip"))
        : el("div", { class: "up-how" }, el("span", { class: "hint" }, t("upHow")), ...(how.commands || []).map(cmd)),
      how.kind === "zip" ? null : el("p", { class: "hint up-auto" }, t("upAuto")),
      el("div", { class: "up-acts" },
        how.kind === "zip" ? el("a", { class: "btn sm on", href: how.url, target: "_blank", rel: "noopener" }, t("upZipBtn")) : null,
        L.release ? el("a", { class: "btn sm", href: L.release, target: "_blank", rel: "noopener" }, t("upNotes")) : null,
        el("button", { class: "btn sm", type: "button", onclick: async () => { try { await post("/api/update", { op: "dismiss", build: L.build }); lastSig = ""; load(false); } catch (e) { toast(e.message); } } }, t("upLater")))].filter(Boolean));
  }
  async function checkUpdateNow() {
    try {
      const r = await post("/api/update", { op: "refresh" }); const u = r.update || {};
      if (!u.enabled) toast(t("upOff")); else if (u.newer) { lastSig = ""; await load(false); toast(fill("upTitle", { v: (u.latest || {}).version || "" })); }
      else toast(u.error ? t("upFail") : fill("upNone", { v: (u.current || {}).version || "" }));
    } catch (e) { toast(e.message); }
  }
  // One line for a live Trial Reel: how long it has been a trial, its views, what happens after
  function trialLine(x) {
    const age = x.hours < 24 ? t("tdHours").replace("{n}", x.hours) : x.days === 1 ? t("tdDay1") : t("tdDays").replace("{n}", x.days);
    return [age, x.views != null ? t("tdViews").replace("{n}", fmt(x.views)) : t("tdNoViews"), t(x.graduation === "MANUAL" ? "trialManual" : "trialAuto")].join(" · ");
  }
  async function trialAnswer(id, how, btn) {
    if (btn) btn.disabled = true;
    try {
      await post("/api/trial", { op: "remind_done", postId: id, how });
      toast(t({ shared: "tdSharedOk", keep: "tdKeptOk", again: "tdAgainOk", undo: "tdUndoOk" }[how]));
      lastSig = ""; await load(false); renderTrialDue(); renderUpdate(); return true;
    } catch (e) { toast(e.message); if (btn) btn.disabled = false; return false; }
  }
  // The two ways to turn a live Trial Reel into a regular one (Instagram allows neither from an app, so:
  // share it in Instagram, which keeps its views; or post the same video again as a normal Reel).
  function openGraduate(x, back) {
    const build = (body) => {
      const again = () => {
        const r = postRows().find((p) => String(p.id) === String(x.id));
        if (!r) { toast(t("tgGone")); return; }
        state.clip = { row: r, at: null }; renderClipBar();
        openPaste(localDay(), null, { nets: ["instagram"], noTrial: true });
      };
      put(body, el("div", { class: "label kicker", style: "color:var(--accent-ink)" }, "🧪 Trial Reel"),
        el("h2", { id: "mTitle" }, t("tgTitle")),
        el("div", { class: "td-row tg-src" }, tdThumb(x), el("div", { class: "td-txt" },
          el("div", { class: "td-line", style: "unicode-bidi:plaintext" }, x.firstLine || "Reel"), el("small", { class: "label" }, trialLine(x)))),
        el("p", { class: "hint" }, t("tgWhy")),
        el("div", { class: "tg-way" }, el("b", {}, "1 · " + t("tgWay1"), " ", el("small", { class: "conf high" }, t("tgRec"))), el("p", { class: "hint" }, t("tgWay1Hint")),
          el("div", { class: "td-acts" },
            x.url ? el("a", { class: "btn sm on", href: x.url, target: "_blank", rel: "noopener" }, t("tdOpen")) : null,
            el("button", { class: "btn sm tg-shared", type: "button", onclick: async (e) => { if (await trialAnswer(x.id, "shared", e.target)) closeModal(back || renderQuestion); } }, "✓ " + t("tgWay1Done")))),
        el("div", { class: "tg-way" }, el("b", {}, "2 · " + t("tgWay2")), el("p", { class: "hint" }, t("tgWay2Hint")),
          el("div", { class: "td-acts" }, el("button", { class: "btn sm tg-again", type: "button", onclick: again }, t("tgWay2Btn")))),
        el("div", { class: "actions" }, el("button", { class: "btn", type: "button", onclick: () => closeModal(back || renderQuestion) }, t("close"))));
    };
    modal.open ? closeModal(() => showModal("graduate", build)) : showModal("graduate", build);
  }
  function renderTrialDue() {
    const host = $("#trialDue"); if (!host) return;
    const items = (state.data && state.data.trialDue) || [];
    host.innerHTML = ""; host.hidden = !items.length;
    if (!items.length) return;
    host.append(el("div", { class: "td-head" }, el("b", {}, "🧪 " + t(items.length === 1 ? "tdTitle1" : "tdTitle").replace("{n}", items.length)),
      el("span", { class: "hint" }, t("tdHow"))));
    items.slice(0, 2).forEach((x) => host.append(el("div", { class: "td-row" },
      tdThumb(x),
      el("div", { class: "td-txt" }, el("div", { class: "td-line", style: "unicode-bidi:plaintext" }, x.firstLine || "Reel"),
        el("small", { class: "label" }, trialLine(x))),
      el("div", { class: "td-acts" },
        el("button", { class: "btn sm on tg-btn", type: "button", onclick: () => openGraduate(x) }, t("tgBtn")),
        el("button", { class: "btn sm", type: "button", onclick: (e) => trialAnswer(x.id, "keep", e.target) }, t("tdKeep"))))));
    if (items.length > 2) host.append(el("button", { class: "btn sm td-more", type: "button", onclick: () => openTrials() }, t("tdMore").replace("{n}", items.length - 2) + " →"));   // the rest live in the Trial Reels window
  }
  $("#tipsBtn").addEventListener("click", () => { state.tips = !state.tips; try { localStorage.setItem("bps.tips", state.tips ? "1" : "0"); } catch (e) {} if (!state.tips) tipHide(); applyToggles(); });
  const setH12 = (v) => { state.h12 = v; try { localStorage.setItem("bps.h12", v ? "1" : "0"); } catch (e) {} renderAll(); };
  $("#h12Btn").addEventListener("click", () => setH12(true));
  $("#h24Btn").addEventListener("click", () => setH12(false));
  $("#themeBtn").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("bps.theme", next); } catch (e) {}
    applyToggles();
  });

  /* ---------- background jobs meter: what's working, and how far along ---------- */
  const JOBS = { data: null, open: false, timer: 0 };
  const jobsPanel = el("div", { class: "jobs-panel", role: "dialog", "aria-label": "Background jobs", hidden: true });
  document.body.append(jobsPanel);
  function fmtSecs(s) {
    s = Math.max(0, Math.round(s || 0));
    return s < 60 ? s + "s" : Math.floor(s / 60) + "m " + String(s % 60).padStart(2, "0") + "s";
  }
  async function loadJobs() {
    clearTimeout(JOBS.timer);
    if (document.hidden && !JOBS.open) { JOBS.timer = setTimeout(loadJobs, 15000); return; }   // nobody is looking: ask rarely
    try { JOBS.data = await (await fetch("/api/jobs", { cache: "no-store" })).json(); } catch (e) { /* keep the last view */ }
    // PIX reacts when something in the background finishes
    const nowSt = {}; ((JOBS.data && JOBS.data.items) || []).forEach((j) => { nowSt[j.id] = j.state; });
    if (JOBS.prev && DOCK.p3) for (const [id, s_] of Object.entries(nowSt)) if (JOBS.prev[id] === "running" && s_ !== "running" && s_ !== "waiting")
      DOCK.p3.play(s_ === "done" ? [["done", 1600], ["party", 900]] : s_ === "stopped" ? [["sad", 1400]] : [["fail", 1800]]);
    JOBS.prev = nowSt;
    drawJobs();
    JOBS.timer = setTimeout(loadJobs, JOBS.data && JOBS.data.running ? 1000 : 4000);
  }
  function jobLabel(j) {
    if (state.lang === "ar" && I18N.ar["jk_" + j.kind]) return t("jk_" + j.kind);
    return j.label;
  }
  function drawJobs() {
    const d = JOBS.data || { running: 0, items: [] }, pill = $("#jobsPill");
    const items = d.items || [];
    if (pill) {
      pill.hidden = !items.length;
      pill.classList.toggle("busy", d.running > 0);
      pill.classList.toggle("bad", !d.running && items.some((j) => j.state === "failed" || j.state === "lost"));
      pill.classList.toggle("wait", !d.running && d.waiting > 0);
      pill.querySelector("span").textContent = d.running
        ? t("jobsRunning").replace("{n}", d.running) + (d.pct != null ? " · " + d.pct + "%" : "")
        : d.waiting ? "⏸ " + t(items.some((j) => j.state === "waiting" && j.why !== "busy") ? "jobsWaitingN" : "jobsWaitingBusy").replace("{n}", d.waiting) : "✓ " + t("jobsDoneShort");
      const mini = pill.querySelector(".jobs-mini s");
      mini.style.width = (d.running ? (d.pct ?? 30) : 100) + "%";
      pill.querySelector(".jobs-mini").classList.toggle("ind", d.running > 0 && d.pct == null);
    }
    if (!JOBS.open) return;
    jobsPanel.innerHTML = "";
    jobsPanel.append(el("div", { class: "jobs-head" }, el("b", {}, t("jobsTitle")), el("span", {}, t("jobsSub"))));
    if (!items.length) { jobsPanel.append(el("p", { class: "jobs-none" }, t("jobsNone"))); return; }
    const list = el("ul", { class: "jobs-list" });
    for (const j of items) {
      const run = j.state === "running", wait = j.state === "waiting", ind = run && (j.pct == null || j.indeterminate);
      const icon = run ? el("i", { class: "jobs-spin" }) : el("i", { class: "jobs-ic " + j.state }, j.state === "done" ? "✓" : wait ? "⏸" : j.state === "lost" || j.state === "stopped" ? "■" : "✕");
      const pct = run ? (ind ? "" : j.pct + "%") : j.state === "done" ? "100%" : t(wait ? "jobsWaiting" : j.state === "lost" ? "jobsLost" : j.state === "stopped" ? "jobsStopped" : "jobsFailed");
      const step = wait ? t(j.why === "busy" ? "jobsBusyStep" : "jobsWaitStep") : !run && j.reason === "timeout" ? t("jobsTimeout") : !run && j.error ? j.error : j.step || (j.text || "");
      const left = run && j.left != null && j.left < 120 ? " · " + t("jobsLeft").replace("{t}", fmtSecs(j.left)) : "";
      list.append(el("li", { class: "job " + j.state },
        icon,
        el("div", { class: "job-main" },
          el("div", { class: "job-top" }, el("b", {}, jobLabel(j)), run && j.prio === "low" ? el("em", { class: "job-low", title: t("jobsLowTip") }, t("jobsLow")) : null, el("span", { class: "job-pct" }, pct)),
          el("div", { class: "job-bar" + (ind ? " ind" : "") }, el("s", { style: "width:" + (ind ? 35 : run ? j.pct : wait ? 0 : 100) + "%" })),
          el("div", { class: "job-sub" }, el("span", {}, step), el("span", { class: "job-time" }, fmtSecs(j.secs) + " · " + (run ? t("jobsWorking") : wait ? t("jobsWaiting") : j.state === "stopped" ? t("jobsStopped") : t("jobsFinished")) + left)),
          (run || wait) && j.stoppable ? el("div", { class: "job-acts" }, el("button", { class: "btn sm job-stop", type: "button", onclick: (e) => { e.stopPropagation(); stopJob(j.id); } }, "■ " + t("jobsStop"))) : null
        )));
    }
    jobsPanel.append(list);
  }
  function placeJobs() {
    const pill = $("#jobsPill"), r = pill && !pill.hidden ? pill.getBoundingClientRect() : null;
    const w = Math.min(380, window.innerWidth - 24);
    jobsPanel.style.width = w + "px";
    jobsPanel.style.top = ((r ? r.bottom : 58) + 8) + "px";
    jobsPanel.style.left = Math.max(12, Math.min(window.innerWidth - w - 12, r ? r.right - w : window.innerWidth - w - 12)) + "px";
  }
  function toggleJobs(force) {
    JOBS.open = force ?? !JOBS.open;
    jobsPanel.hidden = !JOBS.open;
    if (JOBS.open) { placeJobs(); drawJobs(); loadJobs(); }
  }
  $("#jobsPill").addEventListener("click", (e) => { e.stopPropagation(); toggleJobs(); });
  document.addEventListener("click", (e) => { if (JOBS.open && !jobsPanel.contains(e.target)) toggleJobs(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && JOBS.open) toggleJobs(false); });
  window.addEventListener("resize", () => JOBS.open && placeJobs());

  /* ---------- Inbox → Messages: read DM threads and reply ---------- */
  // Reading is quiet (nothing is marked read, no "Seen"); a reply goes out only when you press Send.
  const DM = { mode: "comments", threads: [], next: null, unread: null, only: false, cur: null, data: null, busy: false, listAt: 0, chatAt: 0, err: "" };
  try { const m = localStorage.getItem("bps.ibxMode"); DM.mode = ["messages", "activity", "leads", "people"].includes(m) ? m : "comments"; } catch (e) {}
  const quietApi = async (path, body) => {      // an action of the user's own that sends nothing to PIX
    const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) });
    let j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
    return j;
  };
  const dmApi = async (body) => {      // like post(), without the "sent to PIX" fly-away: reading a thread sends nothing to PIX
    const r = await fetch("/api/dms", { method: "POST", headers: { "Content-Type": "application/json", "X-BPS-Token": TOKEN }, body: JSON.stringify(body) });
    let j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok || !j.ok) throw new Error(j.error || ("HTTP " + r.status));
    return j;
  };
  const dmSpan = (hours) => hours >= 48 ? t("dmDays").replace("{n}", Math.floor(hours / 24)) : t("dmHours").replace("{n}", Math.max(1, Math.floor(hours)));
  const dmWhen = (iso) => { const d = new Date(iso); if (isNaN(d)) return ""; const same = localDay(d) === localDay();
    return same ? d.toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit", hour12: state.h12 }) : d.toLocaleDateString(loc(), { day: "numeric", month: "short" }); };
  const dmSafe = (u) => /^https?:\/\//i.test(String(u || "")) ? u : null;
  function renderIbxMode() {
    const host = $("#ibxMode"); if (!host) return;
    host.innerHTML = "";
    const pick = (m) => { DM.mode = m; try { localStorage.setItem("bps.ibxMode", m); } catch (e) {} renderIbxMode(); if (m === "messages") dmLoad(true); if (m === "activity") { IX.base = null; ixLoad(false); } if (m === "leads" && !LD.data) ldLoad(false); if (m === "people" && !PP.data) ppLoad(false); };
    host.append(el("div", { class: "seg ibx-mode-seg", role: "group" },
      el("button", { class: "btn" + (DM.mode === "comments" ? " on" : ""), type: "button", "aria-pressed": String(DM.mode === "comments"), onclick: () => pick("comments") }, "💬 " + t("dmTabC")),
      el("button", { class: "btn dm-tab" + (DM.mode === "messages" ? " on" : ""), type: "button", "aria-pressed": String(DM.mode === "messages"), onclick: () => pick("messages") },
        "✉ " + t("dmTabM"), DM.unread ? el("span", { class: "dm-badge" }, String(DM.unread)) : null),
      el("button", { class: "btn ix-tab" + (DM.mode === "activity" ? " on" : ""), type: "button", "aria-pressed": String(DM.mode === "activity"), onclick: () => pick("activity") }, "⚡ " + t("ixTab")),
      el("button", { class: "btn ld-tab" + (DM.mode === "leads" ? " on" : ""), type: "button", "aria-pressed": String(DM.mode === "leads"), onclick: () => pick("leads") }, "🎯 " + t("ldTab")),
      el("button", { class: "btn pp-tab" + (DM.mode === "people" ? " on" : ""), type: "button", "aria-pressed": String(DM.mode === "people"), onclick: () => pick("people") }, "👥 " + t("ppTab"))));
    $("#dmView").hidden = DM.mode !== "messages";
    $("#ixView").hidden = DM.mode !== "activity";
    $("#ldView").hidden = DM.mode !== "leads";
    $("#ppView").hidden = DM.mode !== "people";
    if (DM.mode === "people") { if (!PP.data && !PP.busy && !PP.err) { if (state.view === "inbox") ppLoad(false); } else renderPeople(); }
    if (DM.mode === "leads") { if (!LD.data && !LD.busy && !LD.err) { if (state.view === "inbox") ldLoad(false); } else renderLeads(); }
    $("#ibxComments").hidden = DM.mode !== "comments";
    if (DM.mode === "messages") { renderDmList(); renderDmChat(); }
    if (DM.mode === "activity") renderIx();
  }
  async function dmLoad(fresh, more) {
    if (DM.busy) return;
    DM.busy = true; DM.err = "";
    try {
      const r = await dmApi({ op: "list", unread: DM.only, fresh: !!fresh, cursor: more ? DM.next : "" });
      DM.threads = more ? DM.threads.concat(r.threads || []) : (r.threads || []);
      DM.next = r.next || null; DM.listAt = Date.now();
      // the open conversation is read again only when the list says it changed (one request watches them all)
      const cur = DM.cur && DM.threads.find((x) => x.id === DM.cur.id);
      if (cur && DM.data && cur.at !== DM.cur.at) { DM.cur = cur; DM.chatAt = Date.now(); dmOpen(cur, true); }
      // the number on the tab: conversations here where they wrote last (not Zernio's count, which includes ones you answered)
      if (!more && r.waiting != null && r.waiting !== DM.unread) { DM.unread = r.waiting; renderIbxMode(); }
      // some numbers are still being looked at: ask again in a moment (a few times), so they settle without a click
      DM.checks = r.checking ? (DM.checks || 0) + 1 : 0;
      if (r.checking && DM.checks < 6 && !more) setTimeout(() => { if (DM.mode === "messages" && state.view === "inbox") dmLoad(false); }, 3000);
    } catch (e) { DM.err = e.message; }
    DM.busy = false;
    renderDmList();
  }
  function renderDmList() {
    const host = $("#dmList"); if (!host || DM.mode !== "messages") return;
    host.innerHTML = "";
    const setOnly = (v) => { DM.only = v; DM.threads = []; renderDmList(); dmLoad(true); };
    host.append(el("div", { class: "dm-bar" },
      el("div", { class: "seg", role: "group" },
        el("button", { class: "btn sm" + (!DM.only ? " on" : ""), type: "button", onclick: () => setOnly(false) }, t("dmAll")),
        el("button", { class: "btn sm dm-only" + (DM.only ? " on" : ""), type: "button", onclick: () => setOnly(true) }, t("dmOnlyUnread") + (DM.unread ? " · " + DM.unread : ""))),
      el("button", { class: "btn sm dm-refresh", type: "button", "aria-label": t("dmRefresh"), title: t("dmRefresh"), onclick: () => dmLoad(true) }, "↻")));
    if (DM.err) host.append(el("p", { class: "err" }, DM.err));
    if (!DM.threads.length) { host.append(el("p", { class: "empty" }, DM.busy || !DM.listAt ? t("dmLoading") : t("dmNone"))); return; }
    const ul = el("div", { class: "dm-threads", role: "list" });
    DM.threads.forEach((th) => {
      const on = DM.cur && DM.cur.id === th.id;
      const av = dmSafe(th.picture) ? el("img", { class: "dm-av", src: th.picture, alt: "", loading: "lazy", referrerpolicy: "no-referrer", onerror: (e) => e.target.replaceWith(el("span", { class: "dm-av none" }, (th.name || "?").slice(0, 1).toUpperCase())) })
        : el("span", { class: "dm-av none" }, (th.name || "?").slice(0, 1).toUpperCase());
      ul.append(el("button", { class: "dm-th" + (on ? " on" : "") + (th.unread && !th.unsure ? " unread" : ""), type: "button", role: "listitem", onclick: () => dmOpen(th) },
        av, el("span", { class: "dm-th-main" },
          el("span", { class: "dm-th-top" }, el("b", { dir: "auto" }, th.name || "—"), el("small", {}, dmWhen(th.at))),
          el("span", { class: "dm-th-last", dir: "auto" }, th.last || "…")),
        th.unsure ? el("span", { class: "dm-dot", title: t("dmUnsure"), "aria-label": t("dmUnsure") }) : th.unread ? el("span", { class: "dm-badge" }, th.unread > 99 ? "99+" : String(th.unread))
          : th.draft ? el("small", { class: "conf medium" }, t("dmHasDraft")) : null));
    });
    host.append(ul);
    if (DM.next) host.append(el("button", { class: "btn sm dm-more", type: "button", onclick: () => dmLoad(false, true) }, t("dmLoadMore")));
  }
  async function dmOpen(th, quiet) {
    if (!quiet) { DM.cur = th; DM.data = null; DM.text = null; renderDmList(); renderDmChat(); }
    try {
      const r = await dmApi({ op: "open", thread: th.id, accountId: th.accountId });
      if (!DM.cur || DM.cur.id !== th.id) return;
      const sig = JSON.stringify(r.messages) + "|" + (r.draft || "");
      if (quiet && sig === DM.sig) return;
      DM.sig = sig; DM.data = r; DM.chatAt = Date.now();
      if (th.unread || th.unsure) {                                // you opened it: its number goes (here only; they don't see "Seen")
        if (th.unread && !th.unsure && DM.unread) DM.unread -= 1;
        th.unseen = !!(r.waiting && r.waiting.n); th.unread = 0; th.unsure = false;
        const b = document.querySelector("#ibxMode .dm-badge");      // the switch's number, without redrawing the open chat
        if (b) { if (DM.unread) b.textContent = String(DM.unread); else b.remove(); }
        renderDmList(); }
      renderDmChat(quiet);
    } catch (e) { if (!quiet) { DM.data = { messages: [], window: { state: "closed" }, error: e.message }; renderDmChat(); } }
  }
  function renderDmChat(keepBox) {
    const host = $("#dmChat"); if (!host || DM.mode !== "messages") return;
    const th = DM.cur, d = DM.data;
    const old = host.querySelector(".dm-box textarea");
    const typed = keepBox && old ? old.value : null, focused = keepBox && old && document.activeElement === old;
    host.innerHTML = "";
    if (!th) { host.append(el("div", { class: "dm-empty" }, el("p", {}, "✉ " + t("dmPick")), el("p", { class: "hint" }, t("dmQuiet")))); return; }
    const seenBtn = th.unseen ? el("button", { class: "btn sm dm-seen", type: "button", title: t("dmSeenTip"), onclick: async (e) => {
      e.target.disabled = true;
      try { await dmApi({ op: "read", thread: th.id, accountId: th.accountId }); th.unread = 0; th.unseen = false; toast(t("dmSeenOk")); renderDmList(); renderDmChat(true); dmLoad(true); }
      catch (x) { toast(x.message); e.target.disabled = false; } } }, "✓ " + t("dmSeen")) : null;
    host.append(el("header", { class: "dm-head" },
      el("button", { class: "btn sm dm-back", type: "button", "aria-label": t("back") || "Back", onclick: () => { DM.cur = null; DM.data = null; renderDmList(); renderDmChat(); } }, "←"),
      el("div", { class: "dm-who" }, el("b", { dir: "auto" }, th.name || "—"),
        el("small", { dir: "ltr" }, [th.username ? "@" + th.username : "", NET_NAME[th.platform] || th.platform, th.follows ? t("dmFollows") : ""].filter(Boolean).join(" · "))),
      seenBtn, dmSafe(th.url) ? el("a", { class: "btn sm", href: th.url, target: "_blank", rel: "noopener" }, t("dmOpenIG")) : null));
    if (!d) { host.append(el("p", { class: "empty pulse" }, t("dmLoading"))); return; }
    const log = el("div", { class: "dm-log" });
    if (d.error) log.append(el("p", { class: "err" }, d.error));
    if (d.more) log.append(el("p", { class: "hint dm-older" }, t("dmMore")));
    let day = "";
    (d.messages || []).forEach((m) => {
      const k = localDay(new Date(m.at));
      if (k !== day) { day = k; log.append(el("div", { class: "dm-day" }, new Date(m.at).toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short" }))); }
      const atts = (m.attachments || []).map((a) => { const u = dmSafe(a.url); if (!u) return null;
        return a.type === "image" ? el("a", { href: u, target: "_blank", rel: "noopener" }, el("img", { class: "dm-img", src: u, alt: t("dmAttach"), loading: "lazy", referrerpolicy: "no-referrer", onerror: (e) => e.target.replaceWith(document.createTextNode("📎 " + t("dmAttach"))) }))
          : el("a", { class: "dm-file", href: u, target: "_blank", rel: "noopener" }, "📎 " + t("dmAttach") + (a.type ? " · " + a.type : "")); }).filter(Boolean);
      const body = m.deleted ? el("i", {}, t("dmDeleted")) : m.text ? el("span", { dir: "auto", style: "white-space:pre-wrap" }, m.text) : !atts.length ? el("i", {}, t(m.story ? "dmStory" : "dmEmptyMsg")) : null;
      log.append(el("div", { class: "dm-msg" + (m.mine ? " mine" : "") },
        el("div", { class: "dm-bubble" }, body, ...atts),
        el("small", { class: "dm-meta" }, [m.mine ? t("dmYou") : "", m.mine && m.via && /automation|workflow|sequence/.test(m.via) ? t("dmAuto") : "",
          new Date(m.at).toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit", hour12: state.h12 })].filter(Boolean).join(" · "))));
    });
    host.append(log);
    const w = d.window || { state: "closed" };
    const closed = w.state === "closed";
    host.append(el("p", { class: "dm-win " + w.state }, closed ? t(w.lastIn ? "dmWinClosed" : "dmWinNone") : t(w.state === "human" ? "dmWinHuman" : "dmWinOpen").replace("{t}", dmSpan(w.hoursLeft))));
    if (!closed) {
      const ta = el("textarea", { rows: 3, dir: "auto", placeholder: t("dmPh"), maxlength: "1000" });
      const fromDraft = typed == null && DM.text == null && d.draft;
      ta.value = typed != null ? typed : DM.text != null ? DM.text : (d.draft || "");
      ta.addEventListener("input", () => { DM.text = ta.value; cnt.textContent = ta.value.length + " / 1000"; send.disabled = !ta.value.trim(); });
      const cnt = el("small", { class: "hint dm-count" }, ta.value.length + " / 1000");
      const err = el("div", { class: "err", role: "alert" });
      const send = el("button", { class: "btn on dm-send", type: "button", disabled: ta.value.trim() ? null : "", onclick: async () => {
        const text = ta.value.trim(); if (!text) return;
        send.disabled = true; err.textContent = "";
        try { const r = await dmApi({ op: "send", thread: th.id, accountId: th.accountId, text });
          DM.text = null; DM.data = r; DM.sig = ""; toast("✓ " + t("dmSent")); th.last = text; th.draft = false; renderDmList(); renderDmChat(); }
        catch (x) { err.textContent = x.message; send.disabled = false; } } }, t("dmSend"));
      ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) send.click(); });
      const ask = el("button", { class: "btn sm dm-ask", type: "button", onclick: async (e) => {
        e.target.disabled = true;
        try { await post("/api/dms", { op: "ask_draft", thread: th.id, accountId: th.accountId, name: th.name || "" }); toast(t("dmAsked")); }
        catch (x) { toast(x.message); e.target.disabled = false; } } }, "✨ " + t("dmAsk"));
      host.append(el("div", { class: "dm-box" },
        d.draft && (fromDraft || ta.value === d.draft) ? el("div", { class: "dm-draft-note" }, el("small", { class: "conf medium" }, "✨ " + t("dmDraft")),
          el("button", { class: "btn sm", type: "button", onclick: async () => { try { await dmApi({ op: "drop_draft", thread: th.id }); d.draft = null; DM.text = ""; th.draft = false; renderDmList(); renderDmChat(); } catch (x) { toast(x.message); } } }, t("dmDraftDrop"))) : null,
        ta, err, el("div", { class: "dm-acts" }, ask, cnt, send)));
      if (focused) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
    }
    if (!keepBox) log.scrollTop = log.scrollHeight; else if (log.scrollHeight - log.clientHeight < 80) log.scrollTop = log.scrollHeight;
    requestAnimationFrame(() => { if (!keepBox) log.scrollTop = log.scrollHeight; });
  }

  /* ---------- Posts → Profile: your live posts as people see them; one post's conversation ---------- */
  // Read when you look (a page is kept 5 minutes); nothing here runs in the background.
  const PF = { acc: "", data: null, busy: false, err: "", at: 0 };
  try { PF.acc = localStorage.getItem("bps.pfAcc") || ""; } catch (e) {}
  const pfApi = (body) => quietApi("/api/profile", body);
  const pfCode = (u) => { const m = /\/(?:p|reel|reels|tv)\/([^/?#]+)/.exec(String(u || "")); return m ? m[1] : String(u || "").split("?")[0].replace(/\/+$/, ""); };
  const pfImg = (u, cls) => dmSafe(u)
    ? el("img", { class: cls || "", src: u, alt: "", loading: "lazy", referrerpolicy: "no-referrer", onerror: (e) => e.target.replaceWith(el("span", { class: "pf-noimg" }, "▦")) })
    : el("span", { class: "pf-noimg" }, "▦");
  async function pfLoad(fresh, more) {
    if (PF.busy) return;
    PF.busy = true; PF.err = ""; pfDraw();
    try {
      const r = await pfApi({ op: "grid", accountId: PF.acc, fresh: !!fresh, cursor: more && PF.data ? PF.data.next : "" });
      if (more && PF.data) { PF.data.posts = PF.data.posts.concat(r.posts || []); PF.data.next = r.next || null; }
      else { PF.data = r; PF.acc = (r.account || {}).id || PF.acc; }
      PF.at = Date.now();
    } catch (e) { PF.err = e.message; }
    PF.busy = false; pfDraw();
  }
  function renderProfile() {                    // from renderPosts, each time the page is drawn: cheap unless the view just opened
    const host = $("#zList");
    if (!host.querySelector(".pf")) { host.innerHTML = ""; host.classList.remove("zgrid"); host.append(el("div", { class: "pf" })); pfDraw(); }
    if (!PF.busy && !PF.err && (!PF.data || Date.now() - PF.at > 5 * 60000) && state.view === "posts") pfLoad(false);
  }
  function pfTile(p) {
    return el("button", { class: "pf-tile", type: "button", title: (p.caption || "").split("\n")[0].slice(0, 120), "data-pid": p.id, onclick: () => openProfilePost(p) },
      pfImg(p.thumb), p.kind === "reel" ? el("span", { class: "pf-kind", "aria-hidden": "true" }, "▶") : null,
      el("span", { class: "pf-over" }, p.likes != null ? el("span", {}, "♥ " + fmt(p.likes)) : null, el("span", {}, "💬 " + fmt(p.comments || 0)),
        p.views != null ? el("span", {}, "👁 " + fmt(p.views)) : null));
  }
  function pfDraw() {
    const host = $("#zList .pf"); if (!host) return;
    const d = PF.data, a = (d && d.account) || {};
    host.innerHTML = "";
    const accs = (d && d.accounts) || [];
    const bar = el("div", { class: "pf-bar" });
    if (accs.length > 1) bar.append(el("div", { class: "seg pf-accs", role: "group", "aria-label": t("pfAccount") }, accs.map((x) =>
      el("button", { class: "btn sm" + (x.id === a.id ? " on" : ""), type: "button", "aria-pressed": String(x.id === a.id), title: x.username ? "@" + x.username : "",
        onclick: () => { if (x.id === a.id || PF.busy) return; PF.acc = x.id; try { localStorage.setItem("bps.pfAcc", x.id); } catch (e) {} PF.data = null; pfLoad(false); } },
        NET_NAME[x.platform] || x.platform))));
    bar.append(el("span", { class: "label pf-when" }, PF.busy ? t("pfLoading") : PF.at ? t("pfUpdated").replace("{t}", ago(PF.at / 1000)) : ""),
      el("button", { class: "btn sm pf-refresh", type: "button", disabled: PF.busy ? "" : null, onclick: () => pfLoad(true) }, "↻ " + t("pfRefresh")));
    host.append(bar);
    if (PF.err) host.append(el("p", { class: "err" }, PF.err));
    if (!d) { if (!PF.err) host.append(el("p", { class: "empty pulse" }, t("pfLoading"))); return; }
    const net = NET_NAME[a.platform] || a.platform, letter = String(a.name || a.username || "?").slice(0, 1).toUpperCase();
    host.append(el("header", { class: "pf-head" },
      dmSafe(a.picture) ? el("img", { class: "pf-av", src: a.picture, alt: "", referrerpolicy: "no-referrer", onerror: (e) => e.target.replaceWith(el("span", { class: "pf-av none" }, letter)) })
        : el("span", { class: "pf-av none" }, letter),
      el("div", { class: "pf-who" },
        el("h2", { dir: "auto" }, a.name || a.username || "—"),
        el("small", { dir: "ltr" }, (a.username && a.username !== a.name ? "@" + a.username + " · " : "") + net),
        a.bio ? el("p", { class: "pf-bio", dir: "auto" }, a.bio) : null,
        el("div", { class: "pf-nums" }, a.followers != null ? el("span", {}, el("b", {}, fmt(a.followers)), " " + t("followers")) : null,
          el("span", {}, el("b", {}, d.posts.length + (d.next ? "+" : "")), " " + t("pfPosts")))),
      dmSafe(a.url) ? el("a", { class: "btn sm pf-open", href: a.url, target: "_blank", rel: "noopener" }, t("pfOpenOn").replace("{net}", net) + " ↗") : null));
    if ((d.stories || []).length) host.append(el("div", { class: "pf-stories" }, el("span", { class: "label" }, "⭕ " + t("pfStories").replace("{n}", d.stories.length)),
      d.stories.map((s) => el("a", { class: "pf-story", href: dmSafe(s.url) || dmSafe(s.media) || "#", target: "_blank", rel: "noopener", title: s.at ? dt(s.at) : "" },
        dmSafe(s.thumb) ? el("img", { src: s.thumb, alt: "", loading: "lazy", referrerpolicy: "no-referrer", onerror: (e) => e.target.replaceWith(document.createTextNode("⭕")) }) : (s.video ? "▶" : "⭕")))));
    if (!d.posts.length) host.append(el("p", { class: "empty" }, t("pfNone")));
    host.append(el("div", { class: "pf-grid" }, d.posts.map(pfTile)));
    if (d.next) host.append(el("button", { class: "btn pf-more", type: "button", disabled: PF.busy ? "" : null, onclick: () => pfLoad(false, true) }, PF.busy ? t("pfLoading") : t("pfMore")));
    host.append(el("p", { class: "hint pf-note" }, t("pfNote")));
  }
  // One post: picture or video, caption, numbers, and its comments as a conversation. Reply, comment, like, hide, delete.
  function openProfilePost(p, focusId) {
    const build = (body) => {
      const zp = (state.z || {}).zposts || [];
      const zrow = (p.zid && zp.find((r) => r.id === p.zid)) || (p.url && zp.find((r) => (r.platforms || []).some((pp) => pp.url && pfCode(pp.url) === pfCode(p.url)))) || null;
      const S = { data: null, err: "", busy: true, replyTo: null, del: null, liked: false, focused: false };
      const net = NET_NAME[p.platform] || p.platform;
      const ids = (c) => ({ postId: p.id, accountId: p.accountId, commentId: c.id });
      const thread = el("div", { class: "pp-thread", "aria-live": "polite" }), title = el("h3", { class: "pp-title" }), box = el("div", { class: "pp-box" }), nums = el("div", { class: "pp-nums" });
      const canLike = () => !(S.data && S.data.can && S.data.can.like === false);
      const changed = () => { lastZSig = ""; loadZernio(); if (PF.data) PF.at = 0; };       // the Inbox and the grid read again
      const pull = async (fresh) => {
        S.busy = true; draw();
        try { S.data = await pfApi({ op: "post", postId: p.id, accountId: p.accountId, count: !fresh && Number.isInteger(p.comments) ? p.comments : null, fresh: !!fresh }); S.err = ""; }
        catch (e) { S.err = e.message; }
        S.busy = false; draw(); drawNums();
      };
      const act = async (fn, okMsg) => { try { await fn(); if (okMsg) toast(okMsg); await pull(true); changed(); } catch (e) { toast(e.message); } };
      const like = async (c) => {
        try {
          const r = await pfApi({ op: "like", postId: p.id, accountId: p.accountId, commentId: c ? c.id : "", on: c ? !c.liked : !S.liked });
          if (c) { c.liked = r.liked; c.likes = Math.max(0, (c.likes || 0) + (r.liked ? 1 : -1)); }
          else { S.liked = r.liked; if (p.likes != null) p.likes = Math.max(0, p.likes + (r.liked ? 1 : -1)); }
          draw(); drawNums();
        } catch (e) { toast(e.message); await pull(false); }                          // the answer says whether likes are possible at all
      };
      const node = (c, top) => {
        const row = el("div", { class: "pp-c" + (c.mine ? " mine" : "") + (c.hidden ? " is-hidden" : "") + (focusId && c.id === focusId ? " focus" : ""), "data-cid": c.id });
        const acts = el("div", { class: "pp-acts" });
        if (canLike()) acts.append(el("button", { class: "btn sm pp-like" + (c.liked ? " on" : ""), type: "button", "aria-pressed": String(!!c.liked), "aria-label": t("pfLike"), onclick: () => like(c) }, "♥" + (c.likes ? " " + fmt(c.likes) : "")));
        else if (c.likes) acts.append(el("small", { class: "pp-likes" }, "♥ " + fmt(c.likes)));
        if (!c.mine && c.can.reply) acts.append(el("button", { class: "btn sm pp-reply", type: "button", onclick: () => { S.replyTo = c; drawBox(); const ta = box.querySelector("textarea"); if (ta) ta.focus(); } }, "↩ " + t("pfReply")));
        if (!c.mine && c.can.hide) acts.append(el("button", { class: "btn sm pp-hide", type: "button",
          onclick: () => act(() => quietApi("/api/inbox", { op: c.hidden ? "show" : "hide", ...ids(c) }), t(c.hidden ? "pfShown" : "pfHidden")) }, t(c.hidden ? "pfShow" : "pfHide")));
        if (c.can.delete) acts.append(el("button", { class: "btn sm danger-ghost pp-del-btn", type: "button", onclick: () => { S.del = S.del === c.id ? null : c.id; draw(); } }, t("pfDelete") + "…"));
        row.append(el("div", { class: "pp-top" }, el("b", { dir: "auto" }, c.mine ? t("dmYou") : ibxName(c.author)), c.hidden ? el("small", { class: "conf low" }, t("pfHiddenTag")) : null,
            el("small", {}, c.at ? ibxTime(c.at) : "")),
          el("div", { class: "pp-text", dir: "auto" }, c.text || "…"), acts);
        if (S.del === c.id) {
          const inp = el("input", { type: "text", class: "go-input", placeholder: "delete", autocomplete: "off", spellcheck: "false", "aria-label": t("ibxDelType") });
          const ok = el("button", { class: "btn sm on danger", type: "button", disabled: "" }, t("ibxDelBtn"));
          inp.addEventListener("input", () => { ok.disabled = inp.value.trim().toLowerCase() !== "delete"; });
          ok.addEventListener("click", () => { const typed = inp.value; S.del = null; act(() => quietApi("/api/inbox", { op: "delete", ...ids(c), confirm: typed }), t("ibxDeleted")); });
          row.append(el("div", { class: "pp-del" }, el("small", {}, t("ibxDelType")), inp, ok));
        }
        if (top && (c.replies || []).length) row.append(el("div", { class: "pp-replies" }, c.replies.map((r) => node(r, false))));
        return row;
      };
      const draw = () => {
        title.textContent = "💬 " + t("pfComments") + (S.data ? " · " + S.data.count : "");
        thread.innerHTML = "";
        if (S.err) thread.append(el("p", { class: "err" }, S.err));
        if (S.busy && !S.data) thread.append(el("p", { class: "empty pulse" }, t("pfLoading")));
        else if (S.data && !S.data.comments.length) thread.append(el("p", { class: "empty" }, t("pfNoComments")));
        else if (S.data) { S.data.comments.forEach((c) => thread.append(node(c, true))); if (S.data.more) thread.append(el("p", { class: "hint" }, t("pfMoreOlder"))); }
        const f = focusId && !S.focused && thread.querySelector(".pp-c.focus");
        if (f) { S.focused = true; setTimeout(() => f.scrollIntoView({ block: "center" }), 60); }
      };
      const drawNums = () => {
        nums.innerHTML = "";
        [["♥", p.likes, "pfLikes"], ["💬", S.data ? S.data.count : p.comments, "pfComments"], ["👁", p.views, "pfViews"], ["◎", p.reach, "pfReach"], ["🔖", p.saves, "pfSaves"], ["↗", p.shares, "pfShares"]]
          .filter(([, v]) => v != null).forEach(([i, v, k]) => nums.append(el("span", { class: "chip" }, i + " " + fmt(v) + " " + t(k))));
        if (canLike()) nums.append(el("button", { class: "btn sm pp-like-post" + (S.liked ? " on" : ""), type: "button", "aria-pressed": String(S.liked), onclick: () => like(null) }, "♥ " + t(S.liked ? "pfLiked" : "pfLike")));
      };
      const drawBox = () => {
        const old = box.querySelector("textarea"), val = old ? old.value : "";
        box.innerHTML = "";
        const ta = el("textarea", { rows: 2, dir: "auto", maxlength: "2200", placeholder: S.replyTo ? t("pfReplyPh").replace("{name}", ibxName(S.replyTo.author)) : t("pfCommentPh") });
        ta.value = val;
        const err = el("div", { class: "err", role: "alert" });
        const send = el("button", { class: "btn on pp-send", type: "button", disabled: val.trim() ? null : "" }, S.replyTo ? t("pfSendReply") : t("pfSendComment"));
        ta.addEventListener("input", () => { send.disabled = !ta.value.trim(); });
        ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) send.click(); });
        send.addEventListener("click", async () => {
          const text = ta.value.trim(); if (!text) return;
          send.disabled = true; err.textContent = "";
          try {
            const reply = S.replyTo;
            if (reply) await quietApi("/api/inbox", { op: "reply", ...ids(reply), text });
            else await pfApi({ op: "comment", postId: p.id, accountId: p.accountId, text });
            ta.value = ""; S.replyTo = null; toast("✓ " + t(reply ? "pfReplySent" : "pfCommentSent")); drawBox();
            if (Number.isInteger(p.comments)) p.comments += 1;
            await pull(true); changed();
          } catch (e) { err.textContent = e.message; send.disabled = false; }
        });
        box.append(...[S.replyTo ? el("div", { class: "pp-replyto" }, el("small", {}, "↩ " + t("pfReplyingTo").replace("{name}", ibxName(S.replyTo.author))),
            el("button", { class: "btn sm", type: "button", "aria-label": t("cancel"), onclick: () => { S.replyTo = null; drawBox(); } }, "✕")) : null,
          ta, err, el("div", { class: "pp-box-acts" }, el("small", { class: "hint" }, t("pfPublic")), send)].filter(Boolean));      // a bare null would print as text
      };
      body.append(el("div", { class: "zdetail pp" },
        zrow ? postViewer(zrow) : el("div", { class: "pp-media" }, pfImg(p.thumb, "pp-big"),
          p.kind === "reel" && dmSafe(p.url) ? el("a", { class: "btn sm", href: p.url, target: "_blank", rel: "noopener" }, "▶ " + t("pfWatch").replace("{net}", net) + " ↗") : null),
        el("div", { class: "pp-side" },
          el("div", { class: "zrow-head" }, el("span", { class: "net n-" + p.platform }, NET[p.platform] || p.platform), el("span", { class: "label" }, p.at ? dt(p.at) : ""),
            dmSafe(p.url) ? el("a", { class: "pp-open", href: p.url, target: "_blank", rel: "noopener" }, t("pfOpenOn").replace("{net}", net) + " ↗") : null),
          el("div", { class: "zfullcap pp-cap", style: "unicode-bidi:plaintext" }, p.caption || "—"),
          nums,
          el("div", { class: "pp-chead" }, title, el("button", { class: "btn sm pp-refresh", type: "button", title: t("pfRefresh"), "aria-label": t("pfRefresh"), onclick: () => pull(true) }, "↻")),
          thread, box)));
      const acts = el("div", { class: "actions" });
      if (zrow) acts.append(el("button", { class: "btn pp-details", type: "button", onclick: () => openPostDetail(zrow) }, t("pfDetails")));
      acts.append(el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close")));
      body.append(acts);
      drawNums(); draw(); drawBox(); pull(false);
    };
    modal.open ? closeModal(() => showModal("zpost", build)) : showModal("zpost", build);
  }

  /* ---------- Inbox → Interactions: comments, messages and mentions in one list, on demand ---------- */
  const IX = { data: null, busy: false, err: "", filter: "all", at: 0, shown: 60, base: null, tries: 0 };
  async function ixLoad(fresh) {
    if (IX.busy) return;
    IX.busy = true; IX.err = ""; renderIx();
    try {
      const r = await quietApi("/api/activity", { op: "check", fresh: !!fresh });
      IX.data = r; IX.at = Date.now();
      if (IX.base == null) { IX.base = r.seen || 0; quietApi("/api/activity", { op: "seen" }).catch(() => {}); }      // "New" = since your last look
      if (fresh) { lastZSig = ""; loadZernio(); }
      IX.tries = r.checking ? IX.tries + 1 : 0;
      if (r.checking && IX.tries < 5) setTimeout(() => { if (DM.mode === "activity" && state.view === "inbox") ixLoad(false); }, 3500);
    } catch (e) { IX.err = e.message; }
    IX.busy = false; renderIx();
  }
  function ixItems() {
    const z = state.z || {}, d = IX.data || {}, base = (IX.base || 0) * 1000, out = [];
    (z.comments || []).forEach((c) => { const po = (z.commentPosts || {})[c.postId] || {};
      out.push({ kind: c.parentId ? "reply" : "comment", group: "comments", at: Date.parse(c.createdAt) || 0, who: ibxName(c.author), text: c.text, platform: c.platform,
        sub: (po.caption || "").split("\n")[0].slice(0, 70), thumb: po.thumb, c, po }); });
    (d.messages || []).filter((m) => m.unread || m.unsure).forEach((m) => out.push({ kind: "message", group: "messages", at: Date.parse(m.at) || 0, who: m.name || "—", text: m.last || "…",
      platform: m.platform, thumb: m.picture, n: m.unsure ? 0 : m.unread, m }));
    (d.mentions || []).forEach((x) => out.push({ kind: "mention", group: "mentions", at: Date.parse(x.at) || 0, who: x.who ? (x.platform === "instagram" ? "@" + x.who : x.who) : t("ibxSomeone"),
      text: x.text || t("ixMentionNoText"), platform: x.platform, thumb: x.picture, x }));
    out.forEach((i) => { i.fresh = base > 0 && i.at > base; });
    return out.sort((a, b) => b.at - a.at);
  }
  function ixOpen(i) {
    if (i.kind === "message") { DM.mode = "messages"; try { localStorage.setItem("bps.ibxMode", "messages"); } catch (e) {} renderIbxMode(); dmLoad(false); dmOpen(i.m); return; }
    if (i.kind === "mention") return openMention(i.x);
    const c = i.c, po = i.po;
    openProfilePost({ id: c.postId, accountId: c.accountId, platform: c.platform, url: po.permalink, thumb: po.thumb, caption: po.caption, comments: null, at: null,
      kind: /\/reels?\//.test(po.permalink || "") ? "reel" : "post", zid: null }, c.id);
  }
  function openMention(x) {
    const build = (body) => {
      const ta = el("textarea", { rows: 3, dir: "auto", maxlength: "2200", placeholder: t("ixMentionPh") });
      const err = el("div", { class: "err", role: "alert" });
      const send = el("button", { class: "btn on ix-send", type: "button", disabled: "" }, t("pfSendReply"));
      ta.addEventListener("input", () => { send.disabled = !ta.value.trim(); });
      send.addEventListener("click", async () => {
        send.disabled = true; err.textContent = "";
        try { await quietApi("/api/activity", { op: "reply_mention", accountId: x.accountId, mediaId: x.mediaId, commentId: x.commentId || "", text: ta.value });
          closeModal(() => { toast("✓ " + t("pfReplySent")); renderQuestion(); }); }
        catch (e) { err.textContent = e.message; send.disabled = false; }
      });
      const who = x.who ? (x.platform === "instagram" ? "@" + x.who : x.who) : t("ibxSomeone");
      body.append(el("div", { class: "label kicker" }, t("ixMentions") + " · " + (NET_NAME[x.platform] || x.platform)), el("h2", { id: "mTitle", dir: "auto" }, t("ixMentionTitle").replace("{name}", who)),
        el("div", { class: "daypost" }, el("div", { style: "unicode-bidi:plaintext" }, x.text || t("ixMentionNoText"))),
        x.canReply ? el("div", { class: "field" }, ta, el("small", { class: "hint" }, t("pfPublic"))) : el("p", { class: "hint" }, t("ixMentionOpenOnly")), err,
        el("div", { class: "actions" }, dmSafe(x.url) ? el("a", { class: "btn", href: x.url, target: "_blank", rel: "noopener" }, t("ixOpenLink") + " ↗") : null,
          el("button", { class: "btn", type: "button", onclick: () => closeModal(renderQuestion) }, t("close")), x.canReply ? send : null));
    };
    modal.open ? closeModal(() => showModal("mention", build)) : showModal("mention", build);
  }
  function renderIx() {
    const host = $("#ixView"); if (!host || DM.mode !== "activity") return;
    host.innerHTML = "";
    const all = ixItems();
    const n = (g) => all.filter((i) => i.group === g).length;
    const tabs = [["all", t("ixAll"), all.length], ["comments", t("dmTabC"), n("comments")], ["messages", t("dmTabM"), n("messages")], ["mentions", t("ixMentions"), n("mentions")]];
    host.append(el("header", { class: "ix-bar" },
      el("div", { class: "seg", role: "group" }, tabs.map(([k, label, c]) => el("button", { class: "btn sm ix-f" + (IX.filter === k ? " on" : ""), type: "button", "data-f": k, "aria-pressed": String(IX.filter === k),
        onclick: () => { IX.filter = k; IX.shown = 60; renderIx(); } }, label + " · " + c))),
      el("span", { class: "label ix-when" }, IX.busy ? t("ixChecking") : IX.at ? t("ixChecked").replace("{t}", ago(IX.at / 1000)) : ""),
      el("button", { class: "btn sm on ix-check", type: "button", disabled: IX.busy ? "" : null, onclick: () => { IX.base = null; IX.tries = 0; ixLoad(true); } }, "↻ " + t("ixCheck"))));
    host.append(el("p", { class: "hint ix-note" }, t("ixNote")));
    if (IX.err) host.append(el("p", { class: "err" }, IX.err));
    ((IX.data || {}).notes || []).forEach((x) => host.append(el("p", { class: "hint" }, x)));
    const rows = all.filter((i) => IX.filter === "all" || i.group === IX.filter);
    if (!rows.length) { host.append(el("p", { class: "empty" + (IX.busy ? " pulse" : "") }, IX.busy ? t("ixChecking") : IX.filter === "mentions" ? t("ixNoMentions") : t("ixNone"))); return; }
    const list = el("div", { class: "ix-list", role: "list" });
    let day = "";
    rows.slice(0, IX.shown).forEach((i) => {
      const when = new Date(i.at), k = i.at ? localDay(when) : "";
      if (k !== day) { day = k; if (k) list.append(el("div", { class: "dm-day" }, when.toLocaleDateString(loc(), { weekday: "short", day: "numeric", month: "short" }))); }
      const icon = { comment: "💬", reply: "↩", message: "✉", mention: "@" }[i.kind];
      const what = i.kind === "message" ? t("ixMsg") + (i.n ? " · " + i.n : "") : i.kind === "mention" ? t("ixMentioned")
        : t(i.kind === "reply" ? "ixReplied" : "ixCommented") + (i.sub ? " · " + i.sub : "");
      list.append(el("button", { class: "ix-row" + (i.fresh ? " fresh" : ""), type: "button", role: "listitem", "data-kind": i.kind, onclick: () => ixOpen(i) },
        el("span", { class: "ix-ico", "aria-hidden": "true" }, icon),
        el("span", { class: "ix-main" },
          el("span", { class: "ix-top" }, el("b", { dir: "auto" }, i.who), el("span", { class: "net n-" + i.platform }, NET[i.platform] || i.platform),
            i.fresh ? el("span", { class: "ix-new" }, t("ixNew")) : null, el("small", {}, i.at ? ibxTime(when.toISOString()) : "")),
          el("span", { class: "ix-text", dir: "auto" }, i.text || "…"),
          el("span", { class: "ix-sub", dir: "auto" }, what)),
        dmSafe(i.thumb) ? el("img", { class: "ix-thumb" + (i.kind === "comment" || i.kind === "reply" ? "" : " round"), src: i.thumb, alt: "", loading: "lazy", referrerpolicy: "no-referrer", onerror: (e) => e.target.remove() }) : null));
    });
    host.append(list);
    if (rows.length > IX.shown) host.append(el("button", { class: "btn sm ix-more", type: "button", onclick: () => { IX.shown += 60; renderIx(); } }, t("ixMore").replace("{n}", rows.length - IX.shown)));
  }
  // While Messages is on screen: the list every 20 s; the open thread when the list shows it changed,
  // and every 2 minutes in any case (never in a background tab)
  setInterval(() => {
    // Interactions is on demand: read once when it is first on screen, then only when you press Check now
    if (!document.hidden && state.view === "inbox" && DM.mode === "activity" && !IX.data && !IX.busy && !IX.err) ixLoad(false);
    if (!document.hidden && state.view === "posts" && state.zview === "profile" && !PF.data && !PF.busy && !PF.err) pfLoad(false);
    if (document.hidden || state.view !== "inbox" || DM.mode !== "messages") return;
    if (Date.now() - DM.listAt > 20000) dmLoad(false);
    if (DM.cur && DM.data && Date.now() - DM.chatAt > 120000) { DM.chatAt = Date.now(); dmOpen(DM.cur, true); }
  }, 5000);

  /* ---------- v1.25: Simple / Pro ----------
     Simple hides the advanced tools (hook tests, recycling, Stories from a post, Trial Reels, the Profile view,
     Interactions, the change list); nothing is switched off and Pro is one click away. New workspaces start Simple. */
  const isPro = () => ((((state.data || {}).config || {}).uiMode) || (document.documentElement.getAttribute("data-mode") === "simple" ? "simple" : "pro")) !== "simple";
  function applyMode() {
    const pro = isPro();
    document.documentElement.setAttribute("data-mode", pro ? "pro" : "simple");
    try { localStorage.setItem("bps.mode", pro ? "pro" : "simple"); } catch (e) {}
    [["#modeSimpleBtn", !pro], ["#modeProBtn", pro]].forEach(([id, on]) => { const b = $(id); if (b) { b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); } });
    if (!pro && DM.mode === "activity") { DM.mode = "comments"; renderIbxMode(); }
    if (!pro && state.zview === "profile") { state.zview = "grid"; renderPosts(); }
    if (!pro && state.net !== "all") { state.net = "all"; state.netMenu = null; renderGrowth(); }
  }
  async function setMode(m) {
    try {
      const r = await quietApi("/api/uimode", { mode: m });
      if (state.data) state.data.config = Object.assign({}, state.data.config, { uiMode: r.mode });
      TDY.sig = ""; renderAll();
      toast(t("modeSaved").replace("{m}", t(r.mode === "pro" ? "modePro" : "modeSimple")));
    } catch (e) { toast(e.message); }
  }
  $("#modeSimpleBtn").addEventListener("click", () => setMode("simple"));
  $("#modeProBtn").addEventListener("click", () => setMode("pro"));

  /* ---------- v1.25: Today: everything that needs you now, and the next 7 days ----------
     Built from what the page already has (the same numbers as the Posts, Inbox and Plan tabs). The only
     extra read is the top of the DM list, at most every 2 minutes while Today is on screen. */
  const TDY = { sig: "", dmAt: 0, dmBusy: false };
  function commentsWaiting() {      // the Inbox's own rule: not handled here, by the automation or in the app (a PIX draft still waits)
    const z = state.z || {}, ib = (state.data && state.data.inbox) || {}, auto = z.autoLog || {}, done = ib.handled || {}, dr = ib.drafts || {};
    return (z.comments || []).filter((x) => !done[x.id] && (dr[x.id] || !auto[x.id] || auto[x.id].how === "auto-failed"));
  }
  const tdyTime = (iso) => { try { return new Date(iso).toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit", hour12: state.h12 }); } catch (e) { return ""; } };
  const firstLine = (s) => (String(s || "").trim().split("\n")[0] || "").slice(0, 110);
  const plural = (n, one, many) => n === 1 ? t(one) : t(many).replace("{n}", n);
  function todayModel() {
    const d = state.data || {}, needs = [], now = Date.now();
    const rows = postRows();
    if (d.question) needs.push({ k: "question", icon: "?", tone: "on", title: t("tdyQuestion"), sub: String(d.question.question || "").slice(0, 160),
      act: [t("tdyAnswer"), () => $("#decisionPill").click()] });
    const failed = rows.filter((r) => ["failed", "partial"].includes(r.status) && (Date.parse(r.scheduledFor || r.createdAt || 0) || now) > now - 14 * 864e5);
    if (failed.length) needs.push({ k: "failed", icon: "!", tone: "bad", title: plural(failed.length, "tdyFailed1", "tdyFailedN"), sub: t("tdyFailedSub"), posts: failed,
      act: [t("tdyOpen"), () => openPostDetail(failed[0])] });
    const drafts = rows.filter((r) => r.local && r.scheduledFor);
    if (drafts.length) needs.push({ k: "draft", icon: "◌", tone: "warn", title: plural(drafts.length, "tdyDraft1", "tdyDraftN"), sub: t("tdyDraftSub"), posts: drafts,
      act: [t("tdyContinue"), () => openPostDetail(drafts[0])] });
    const cw = commentsWaiting();
    if (cw.length) {
      const gl = (state.z || {}).giftLog || {}, dr = ((d.inbox || {}).drafts) || {};
      const g = cw.filter((x) => gl[x.id]).length, nd = cw.filter((x) => dr[x.id]).length;
      needs.push({ k: "comments", icon: "💬", title: plural(cw.length, "tdyComments1", "tdyCommentsN"),
        sub: [g ? t("tdyCommentsGift").replace("{n}", g) : "", nd ? t("tdyCommentsDrafts").replace("{n}", nd) : ""].filter(Boolean).join(" · "),
        act: [t("tdyOpenInbox"), () => { DM.mode = "comments"; try { localStorage.setItem("bps.ibxMode", "comments"); } catch (e) {} go("inbox"); renderIbxMode(); }] });
    }
    if (DM.unread) needs.push({ k: "messages", icon: "✉", title: plural(DM.unread, "tdyMsgs1", "tdyMsgsN"), sub: t("tdyMsgsSub"),
      act: [t("tdyOpenMsgs"), () => { DM.mode = "messages"; try { localStorage.setItem("bps.ibxMode", "messages"); } catch (e) {} go("inbox"); renderIbxMode(); dmLoad(true); }] });
    const due = isPro() ? (d.trialDue || []) : [];          // Trial Reels are a Pro tool
    if (due.length) needs.push({ k: "trials", icon: "🧪", title: plural(due.length, "tdyTrials1", "tdyTrialsN"), sub: t("tdyTrialsSub"),
      act: [t("tdyReview"), () => { const c = $("#trialDue"); if (c && !c.hidden) c.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" }); else openTrials(); }] });
    const inc = (d.incoming || []).filter((x) => x.state !== "scheduled");
    if (inc.length) {
      const from = [...new Set(inc.map((x) => x.from).filter(Boolean))].join(", ") || "Content OS";
      needs.push({ k: "incoming", icon: "📥", title: (inc.length === 1 ? t("tdyIncoming1") : t("tdyIncomingN").replace("{n}", inc.length)).replace("{from}", from),
        sub: t("tdyIncomingSub"), act: [t("tdyOpen"), () => setTimeout(() => toggleIn(true), 60)] });
    }
    // the next 7 days on this computer's clock: each day's posts, or a gap
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(); day.setHours(0, 0, 0, 0); day.setDate(day.getDate() + i);
      const key = localDay(day);
      const posts = rows.filter((r) => r.scheduledFor && r.status !== "cancelled" && localDay(new Date(r.scheduledFor)) === key)
        .sort((a, b) => Date.parse(a.scheduledFor) - Date.parse(b.scheduledFor));
      days.push({ key, day, posts });
    }
    const free = days.filter((x) => !x.posts.length).length;
    if (isPro() && free >= 3) needs.push({ k: "gaps", icon: "▦", title: t("tdyGapsNeed").replace("{n}", fmt(free)), sub: t("tdyGapsSub"),
      act: [t("tdyBatch"), () => openBatch()] });
    return { needs, days };
  }
  // Pro: the best hour of a weekday from the user's own results (Zernio best time), only when it beats their average
  function tdyBest(day) {
    const bt = (state.z && state.z.besttime) || {};
    if (bt.basis !== "data") return null;
    const pk = (((bt.byDay || [])[day.getDay()] || {}).peaks || []).filter((x) => x.lift != null && x.lift > 0 && x.confidence !== "low")[0];
    return pk || null;
  }
  // Pro: four numbers that move, each opens Growth; the DM gifts tile opens Leads
  function tdyNumbers() {
    const z = state.z || {}, kp = z.kpis || {};
    if (!z.ok) return null;
    const tile = (lbl, v, d, fn, extra) => el("button", { class: "tdy-num", type: "button", onclick: fn },
      el("span", { class: "label" }, lbl), el("b", { class: "mono" }, v == null ? "–" : fmt(v)),
      el("small", { class: "d " + (d == null ? "" : d >= 0 ? "up" : "down") }, extra || (d == null ? " " : (d >= 0 ? "▲ +" : "▼ ") + d + "%")));
    const growth = () => go("growth");
    const au = z.automations || [], sum = (k) => au.reduce((a, x) => a + (((x.stats || {})[k]) || 0), 0);
    const sent = sum("dmsSent"), clicks = sum("uniqueClicks");
    return el("div", { class: "tdy-nums" },
      tile(t("tdyFolLbl"), (z.followers || {}).current, null, growth, (z.followers || {}).current != null ? t("tdyNumFol") : " "),
      tile(t("reach7"), kp.reach, delta(kp.reach, kp.reach_prev), growth),
      tile(t("eng7"), kp.engagement, delta(kp.engagement, kp.engagement_prev), growth),
      tile(t("follows7"), kp.follows, delta(kp.follows, kp.follows_prev), growth),
      au.length ? tile(t("tdyGifts"), sent, null, () => openLeads(), t("tdyGiftsSub").replace("{n}", fmt(clicks))) : null);
  }
  function tdyDm() {        // the DM number for Today: the top of the list, at most every 2 minutes, only while Today is on screen
    if (TDY.dmBusy || document.hidden || state.view !== "today" || Date.now() - TDY.dmAt < 120000) return;
    const accs = ((state.data || {}).config || {}).accounts || {};
    if (!accs.instagram && !accs.facebook) return;
    TDY.dmBusy = true;
    dmApi({ op: "list", unread: false, fresh: false, cursor: "" }).then((r) => {
      if (r.waiting != null && r.waiting !== DM.unread) { DM.unread = r.waiting; renderIbxMode(); }
      TDY.dmAt = r.checking ? Date.now() - 105000 : Date.now();      // still checking threads: look again in 15 s
    }).catch(() => { TDY.dmAt = Date.now(); }).finally(() => { TDY.dmBusy = false; renderToday(); });
  }
  function tdyPostRow(r) {
    return el("button", { class: "tdy-post", type: "button", onclick: () => openPostDetail(r) },
      el("span", { class: "mono tdy-t" }, r.scheduledFor ? tdyTime(r.scheduledFor) : "–"),
      kindChip(r, "tdy-k"),
      el("span", { class: "tdy-line", dir: "auto" }, firstLine(r.caption) || "—"),
      el("span", { class: "tdy-nets" }, (r.platforms || []).slice(0, 4).map((p) => el("span", { class: "net n-" + p.platform }, NET[p.platform] || p.platform))),
      r.local ? el("span", { class: "zbadge st-local" }, t("stLocal")) : null);
  }
  // the slim header strip says the day in one line: what needs you, and the next post. A click opens Today.
  function renderHeroNote() {
    const b = $("#heroNote"); if (!b) return;
    const m = todayModel(), n = m.needs.length, now = Date.now();
    const next = m.days.flatMap((d) => d.posts).filter((r) => Date.parse(r.scheduledFor) > now).sort((a, c) => Date.parse(a.scheduledFor) - Date.parse(c.scheduledFor))[0];
    const sig = [state.lang, state.h12, n, next && next.id, next && next.scheduledFor].join("|");
    if (b.dataset.sig === sig) return;
    b.dataset.sig = sig;
    b.replaceChildren(el("b", { class: n ? "warn" : "ok" }, n ? (n === 1 ? t("tdyNeed1") : t("tdyNeedN").replace("{n}", fmt(n))) : "✓ " + t("hfClear")),
      el("span", { class: "hn-sep", "aria-hidden": "true" }, "·"), el("span", { class: "hn-next" }, next ? t("hfNext").replace("{t}", dt(next.scheduledFor)) : t("hfNoNext")));
  }
  function renderToday(force) {
    const host = $("#today"); if (!host) return;
    if (state.view !== "today" && !force && host.firstChild) return;
    tdyDm();
    const m = todayModel();
    const zk = state.z || {}, sig = JSON.stringify([state.lang, state.h12, isPro(), zk.kpis, (zk.followers || {}).current, (zk.automations || []).length, (zk.besttime || {}).basis, m.needs.map((n) => [n.k, n.title, n.sub, (n.posts || []).map((r) => r.id)]),
      m.days.map((d) => [d.key, d.posts.map((r) => [r.id, r.status, r.scheduledFor, firstLine(r.caption)])]), new Date().getHours() < 12, localDay()]);
    if (sig === TDY.sig && host.firstChild) return;
    TDY.sig = sig;
    host.innerHTML = "";
    const h = new Date().getHours();
    const hello = t(h < 12 ? "tdyMorning" : h < 17 ? "tdyAfternoon" : "tdyEvening");
    const n = m.needs.length;
    const modeSeg = el("span", { class: "seg tdy-mode", role: "group", "aria-label": t("modeLabel") },
      el("button", { class: "btn sm" + (!isPro() ? " on" : ""), type: "button", "aria-pressed": String(!isPro()), onclick: () => !isPro() || setMode("simple") }, t("modeSimple")),
      el("button", { class: "btn sm" + (isPro() ? " on" : ""), type: "button", "aria-pressed": String(isPro()), onclick: () => isPro() || setMode("pro") }, t("modePro")));
    host.append(el("header", { class: "tdy-head" },
      el("div", {}, el("div", { class: "label kicker" }, hello + " · " + new Date().toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" })),
        el("h2", { class: "tdy-sum" + (n ? "" : " clear") }, n ? el("b", {}, String(n)) : el("b", {}, "✓"), " ", n ? (n === 1 ? t("tdyNeed1") : t("tdyNeedN").replace("{n}", n)).replace(/^\d+\s*/, "") : t("tdyClear"))),
      el("div", { class: "tdy-modebox" }, modeSeg, el("small", { class: "hint" }, t("tdyModeHint")))));
    const pro = isPro();
    if (pro) { const nums = tdyNumbers(); if (nums) host.append(nums); }
    if (n) {
      const box = el("div", { class: "card tdy-needs" }, el("header", {}, el("h2", {}, t("tdyNeeds"))));
      m.needs.forEach((x) => {
        box.append(el("div", { class: "tdy-need" + (x.tone ? " tone-" + x.tone : ""), "data-k": x.k },
          el("span", { class: "tdy-ico", "aria-hidden": "true" }, x.icon),
          el("div", { class: "tdy-main" }, el("b", {}, x.title), x.sub ? el("span", { class: "hint", dir: "auto" }, x.sub) : null,
            x.posts ? el("div", { class: "tdy-plist" }, x.posts.slice(0, 3).map((r) => el("button", { class: "tdy-mini", type: "button", onclick: () => openPostDetail(r) },
              el("span", { dir: "auto" }, firstLine(r.caption) || "—"),
              r.scheduledFor ? el("small", { class: "mono" }, dt(r.scheduledFor) + (x.k === "draft" && Date.parse(r.scheduledFor) < Date.now() ? " · " + t("tdyMissed") : "")) : null))) : null),
          el("button", { class: "btn sm on tdy-go", type: "button", onclick: x.act[1] }, x.act[0])));
      });
      host.append(box);
    }
    const gaps = m.days.filter((d) => !d.posts.length).length;
    const dayName = (d, i) => i === 0 ? t("tdyToday") : i === 1 ? t("tdyTomorrow") : d.day.toLocaleDateString(loc(), { weekday: "long" });
    const up = el("div", { class: "card tdy-up" }, el("header", {}, el("h2", {}, t("tdyUpcoming")), el("span", { class: "label" }, gaps ? t("tdyGaps").replace("{n}", gaps) : t("tdyNoGaps"))));
    if (pro) {                     // Pro: every day; a free day shows its best hour from your own results
      m.days.forEach((d, i) => {
        const bp = d.posts.length ? null : tdyBest(d.day);
        up.append(el("div", { class: "tdy-day" + (d.posts.length ? "" : " gap"), "data-day": d.key },
          el("div", { class: "tdy-dl" }, el("b", {}, dayName(d, i)), el("small", { class: "mono" }, d.day.toLocaleDateString(loc(), { day: "numeric", month: "short" }))),
          d.posts.length ? el("div", { class: "tdy-dposts" }, d.posts.map(tdyPostRow))
            : el("div", { class: "tdy-dposts" }, el("span", { class: "tdy-empty" }, t("tdyNothing")),
              bp ? el("span", { class: "tdy-best" }, "★ ", el("bdi", {}, t("tdyBestAt").replace("{h}", hourLabel(bp.hour))), " · ",
                el("bdi", { dir: "ltr" }, liftTxt(bp.lift)), " · ", el("bdi", { dir: "ltr" }, "n=" + bp.posts)) : null,
              el("button", { class: "btn sm tdy-plan", type: "button", onclick: () => openDay(d.key, []) }, "＋ " + t("tdyPlanIt")))));
      });
    } else {                       // Simple: the days that have posts, then the free days together in one row
      m.days.forEach((d, i) => { if (d.posts.length) up.append(el("div", { class: "tdy-day", "data-day": d.key },
        el("div", { class: "tdy-dl" }, el("b", {}, dayName(d, i)), el("small", { class: "mono" }, d.day.toLocaleDateString(loc(), { day: "numeric", month: "short" }))),
        el("div", { class: "tdy-dposts" }, d.posts.map(tdyPostRow)))); });
      const freeDays = m.days.map((d, i) => [d, i]).filter(([d]) => !d.posts.length);
      if (freeDays.length) up.append(el("div", { class: "tdy-free" }, el("span", { class: "label" }, t("tdyFree")),
        el("div", { class: "tdy-freerow" }, freeDays.map(([d, i]) => el("button", { class: "btn sm tdy-plan", type: "button", "data-day": d.key, onclick: () => openDay(d.key, []) },
          "＋ " + dayName(d, i) + " " + d.day.toLocaleDateString(loc(), { day: "numeric" }))))));
    }
    host.append(up);
    const q = (label, fn, cls) => el("button", { class: "btn tdy-q " + (cls || ""), type: "button", onclick: fn }, label);
    const qs = pro
      ? [q("＋ " + t("tdyNew"), () => openNewPost(), "on"), q("▦ " + t("tdyBatch"), () => openBatch()), q("🖼 " + t("tdyImage"), () => openImage()),
         q("🧪 " + t("trTitle"), () => openTrials()), q("🎯 " + t("ldTab"), () => openLeads()), q("💬 " + t("tdyNote"), () => openChat()), q("🎯 " + t("tdyPoint"), () => pkPick(), "tdy-point")]
      : [q("＋ " + t("tdyNew"), () => openNewPost(), "on big"), q("💬 " + t("tdyNote"), () => openChat(), "big"), q("🎯 " + t("tdyPoint"), () => pkPick(), "tdy-point big")];
    host.append(el("div", { class: "card tdy-quick" + (pro ? "" : " simple") }, el("header", {}, el("h2", {}, t("tdyQuick"))), el("div", { class: "tdy-qrow" }, qs)));
    if (!pro) host.append(el("p", { class: "tdy-prohint" }, t("tdyProHint") + " ",
      el("button", { class: "btn sm", type: "button", onclick: () => setMode("pro") }, t("tdyToPro"))));
  }
  setInterval(() => { if (state.view === "today" && !document.hidden) { tdyDm(); renderToday(); } }, 30000);     // the clock moves on (greeting, "time passed")

  /* ---------- v1.25: Inbox → Leads: everyone who asked for a gift ---------- */
  const LD = { data: null, busy: false, err: "", show: "all", gift: "", q: "", shown: 80, at: 0 };
  async function ldLoad(fresh) {
    if (LD.busy) return;
    LD.busy = true; LD.err = ""; renderLeads();
    try { LD.data = await quietApi("/api/leads", { op: "list", fresh: !!fresh }); LD.at = Date.now(); }
    catch (e) { LD.err = e.message; }
    LD.busy = false; renderLeads();
  }
  function openLeads() {
    DM.mode = "leads"; try { localStorage.setItem("bps.ibxMode", "leads"); } catch (e) {}
    go("inbox"); renderIbxMode(); if (!LD.data) ldLoad(false);
  }
  function ldRows() {
    const q = LD.q.trim().toLowerCase().replace(/^@/, "");
    return ((LD.data || {}).people || []).filter((p) => (!LD.gift || p.gifts.some((g) => g.gift === LD.gift))
      && (LD.show === "all" || (LD.show === "got" && p.got) || (LD.show === "clicked" && p.clicked) || (LD.show === "follows" && p.follows === true) || (LD.show === "waiting" && !p.got))
      && (!q || (p.username || "").toLowerCase().includes(q) || (p.name || "").toLowerCase().includes(q) || p.gifts.some((g) => (g.word || "").toLowerCase().includes(q))));
  }
  async function ldCsv() {
    try {
      const r = await quietApi("/api/leads", { op: "csv", show: LD.show, gift: LD.gift, q: LD.q });
      const a = el("a", { href: URL.createObjectURL(new Blob([r.csv], { type: "text/csv;charset=utf-8" })), download: r.name });
      document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast("⬇ " + t("ldCsvDone").replace("{n}", r.rows).replace("{f}", r.name));
    } catch (e) { toast(e.message); }
  }
  function renderLeads() {
    const host = $("#ldView"); if (!host || DM.mode !== "leads") return;
    host.innerHTML = "";
    const d = LD.data || {}, tot = d.totals || {}, all = d.people || [];
    const pool = all.filter((p) => !LD.gift || p.gifts.some((g) => g.gift === LD.gift));
    const cnt = { all: pool.length, got: pool.filter((p) => p.got).length, clicked: pool.filter((p) => p.clicked).length,
      follows: pool.filter((p) => p.follows === true).length, waiting: pool.filter((p) => !p.got).length };
    host.append(el("header", { class: "ld-bar" },
      el("h2", {}, "🎯 " + t("ldTab")),
      el("span", { class: "label ld-when" }, LD.busy ? t("ldReading") : LD.at ? t("ldReadAt").replace("{t}", ago(LD.at / 1000)) : ""),
      el("button", { class: "btn sm ld-read", type: "button", disabled: LD.busy ? "" : null, onclick: () => ldLoad(true) }, "↻ " + t("ldRead")),
      el("button", { class: "btn sm on ld-csv", type: "button", disabled: !all.length ? "" : null, onclick: ldCsv }, "⬇ " + t("ldCsv"))));
    if (tot.people) host.append(el("p", { class: "ld-funnel mono", dir: "auto" }, t("ldFunnel").replace("{a}", fmt(tot.people)).replace("{b}", fmt(tot.got)).replace("{c}", fmt(tot.clicked)).replace("{d}", fmt(tot.follows))));
    host.append(el("p", { class: "hint ld-note" }, t("ldNote")));
    if (d.partial) host.append(el("p", { class: "hint" }, "⚠ " + t("ldPartial")));
    if (LD.err) host.append(el("p", { class: "err" }, LD.err));
    const gsel = el("select", { class: "ld-gift", "aria-label": t("ldAllGifts") }, el("option", { value: "" }, t("ldAllGifts")),
      (d.gifts || []).filter((g) => g.people).map((g) => { const o = el("option", { value: g.id }, (g.name || g.post || g.id).slice(0, 70) + " · " + g.people); if (g.id === LD.gift) o.selected = true; return o; }));
    gsel.addEventListener("change", () => { LD.gift = gsel.value; LD.shown = 80; renderLeads(); });
    const qin = el("input", { type: "search", class: "ld-q", placeholder: t("ldSearch"), value: LD.q, dir: "auto" });
    const list = el("div", { class: "ld-list", role: "list" });
    qin.addEventListener("input", () => { LD.q = qin.value; LD.shown = 80; drawList(); });
    host.append(el("div", { class: "ld-tools" },
      el("div", { class: "seg ld-seg", role: "group" }, [["all", "ldAll"], ["got", "ldGot"], ["clicked", "ldClicked"], ["follows", "ldFollows"], ["waiting", "ldWaiting"]].map(([k, key]) =>
        el("button", { class: "btn sm ld-f" + (LD.show === k ? " on" : ""), type: "button", "data-f": k, "aria-pressed": String(LD.show === k), onclick: () => { LD.show = k; LD.shown = 80; renderLeads(); } }, t(key) + " · " + fmt(cnt[k])))),
      gsel, qin), list);
    function drawList() {
      list.innerHTML = "";
      const rows = ldRows();
      if (!rows.length) { list.append(el("p", { class: "empty" + (LD.busy ? " pulse" : "") }, LD.busy ? t("ldReading") : all.length ? t("ldNoMatch") : t("ldNone"))); return; }
      rows.slice(0, LD.shown).forEach((p) => {
        const g0 = p.gifts[0] || {};
        const words = [...new Set(p.gifts.map((g) => (g.word || "").trim()).filter(Boolean))].slice(0, 3);
        const names = [...new Set(p.gifts.map((g) => g.name || t("ldInbox")))];
        const user = p.username || p.name || "?";
        list.append(el("div", { class: "ld-row", role: "listitem" },
          el("span", { class: "ld-av", "aria-hidden": "true" }, user.replace(/^[._]+/, "").slice(0, 1).toUpperCase() || "·"),
          el("span", { class: "ld-main" },
            el("span", { class: "ld-top" }, el("b", { dir: "auto" }, "@" + user), p.count > 1 ? el("span", { class: "ld-times mono" }, t("ldTimes").replace("{n}", p.count)) : null,
              el("small", {}, p.last ? ibxTime(p.last) : "")),
            el("span", { class: "ld-chips" },
              el("span", { class: "ld-chip st-" + p.status }, t("ldSt_" + p.status)),
              el("span", { class: "ld-chip fol-" + (p.follows === true ? "yes" : p.follows === false ? "no" : "unk") }, t(p.follows === true ? "ldFolYes" : p.follows === false ? "ldFolNo" : "ldFolUnknown")),
              p.clicked ? el("span", { class: "ld-chip clk" }, "🔗 " + t("ldClickYes")) : null),
            // the line follows the page's direction; each word keeps its own (an Arabic word on an English page stays in place)
            el("span", { class: "ld-sub" }, ...words.flatMap((w, i) => [i ? ", " : "", "“", el("bdi", {}, w), "”"]), words.length && names.length ? " · " : "", el("bdi", {}, names.join(" · ")))),
          p.username ? el("a", { class: "btn sm ld-prof", href: "https://www.instagram.com/" + encodeURIComponent(p.username) + "/", target: "_blank", rel: "noopener" }, t("ldProfile") + " ↗") : null));
        void g0;
      });
      if (rows.length > LD.shown) list.append(el("button", { class: "btn sm ld-more", type: "button", onclick: () => { LD.shown += 120; drawList(); } }, t("ldMore").replace("{n}", fmt(rows.length - LD.shown))));
    }
    drawList();
  }

  /* ---------- Inbox → People: everyone who left a trace, and on which posts ----------
     Instagram names no one who only looked. So: one row per person who commented, replied, asked for a gift,
     has a DM thread or mentioned you, with their Instagram id and the posts they touched; and per post, its
     own views next to how many of those viewers are known by name. */
  const PP = { data: null, busy: false, err: "", show: "all", post: "", q: "", sort: "active", shown: 60, at: 0, open: "" };
  async function ppLoad(fresh) {
    if (PP.busy) return;
    PP.busy = true; PP.err = ""; renderPeople();
    try { PP.data = await quietApi("/api/people", { op: "list", fresh: !!fresh }); PP.at = Date.now(); }
    catch (e) { PP.err = e.message; }
    PP.busy = false; renderPeople();
  }
  function openPeople(post) {
    DM.mode = "people"; if (post !== undefined) PP.post = post || "";
    try { localStorage.setItem("bps.ibxMode", "people"); } catch (e) {}
    go("inbox"); renderIbxMode(); if (!PP.data) ppLoad(false);
  }
  const ppN = (key, n) => n === 1 ? t(key + "1") : t(key).replace("{n}", fmt(n));
  const ppIs = (p, k) => k === "all" || (k === "repeat" && p.repeat) || (k === "new" && p.new) || (k === "follows" && p.follows === true) || (k === "dm" && !!p.dm) || (k === "gift" && p.gifts > 0);
  function ppRows() {
    const q = PP.q.trim().toLowerCase().replace(/^@/, "");
    const rows = ((PP.data || {}).people || []).filter((p) => (!PP.post || p.posts.some((x) => x.id === PP.post)) && ppIs(p, PP.show)
      && (!q || (p.username || "").toLowerCase().includes(q) || (p.name || "").toLowerCase().includes(q) || String(p.id || "").includes(q) || p.events.some((e) => (e.text || "").toLowerCase().includes(q))));
    return PP.sort === "new" ? rows.slice().sort((a, b) => String(b.last || "").localeCompare(String(a.last || ""))) : rows;
  }
  async function ppCsv() {
    try {
      const r = await quietApi("/api/people", { op: "csv", show: PP.show, post: PP.post, q: PP.q, sort: PP.sort });
      const a = el("a", { href: URL.createObjectURL(new Blob([r.csv], { type: "text/csv;charset=utf-8" })), download: r.name });
      document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast("⬇ " + t("ldCsvDone").replace("{n}", r.rows).replace("{f}", r.name));
    } catch (e) { toast(e.message); }
  }
  function ppCopyId(id, btn) {
    const done = () => { toast("⧉ " + t("ppCopied")); if (btn) { btn.classList.add("ok"); setTimeout(() => btn.classList.remove("ok"), 1200); } };
    try { navigator.clipboard.writeText(String(id)).then(done, () => {}); }
    catch (e) { const ta = el("textarea", { style: "position:fixed;opacity:0" }, String(id)); document.body.append(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e2) {} ta.remove(); }
  }
  const ppImg = (src, cls) => { const im = el("img", { class: cls, src, alt: "", loading: "lazy", referrerpolicy: "no-referrer" }); im.addEventListener("error", () => im.classList.add("gone")); return im; };
  function renderPeople() {
    const host = $("#ppView"); if (!host || DM.mode !== "people") return;
    host.innerHTML = "";
    const d = PP.data || {}, tot = d.totals || {}, all = d.people || [], posts = d.posts || [];
    const byId = {}; posts.forEach((x) => { byId[x.id] = x; });
    if (PP.post && !byId[PP.post]) PP.post = "";
    const pool = all.filter((p) => !PP.post || p.posts.some((x) => x.id === PP.post));
    host.append(el("header", { class: "ld-bar pp-bar" },
      el("h2", {}, "👥 " + t("ppTab")),
      el("span", { class: "label ld-when" }, PP.busy ? t("ppReading") : PP.at ? t("ldReadAt").replace("{t}", ago(PP.at / 1000)) : ""),
      el("button", { class: "btn sm pp-read", type: "button", disabled: PP.busy ? "" : null, onclick: () => ppLoad(true) }, "↻ " + t("ldRead")),
      el("button", { class: "btn sm on pp-csv", type: "button", disabled: !all.length ? "" : null, onclick: ppCsv }, "⬇ " + t("ldCsv"))));
    if (tot.people) host.append(el("p", { class: "ld-funnel pp-funnel", dir: "auto" }, t("ppFunnel").replace("{a}", fmt(tot.people)).replace("{b}", fmt(tot.comments)).replace("{c}", fmt(tot.repeat)).replace("{d}", fmt(tot.follows))));
    host.append(el("p", { class: "hint ld-note pp-note" }, t("ppNote")));
    if (PP.err) host.append(el("p", { class: "err" }, PP.err));
    // what people watch: each post's own views next to the viewers known by name
    const seen = posts.filter((x) => x.views || x.people).slice(0, 10);
    if (seen.length) host.append(el("section", { class: "pp-watch" },
      el("div", { class: "pp-watch-h" }, el("b", {}, "👁 " + t("ppWatch")), el("span", { class: "hint" }, t("ppWatchHint"))),
      el("div", { class: "pp-posts", role: "group" }, seen.map((x) =>
        el("button", { class: "pp-post" + (PP.post === x.id ? " on" : ""), type: "button", "data-post": x.id, "aria-pressed": String(PP.post === x.id), title: x.line || "",
          onclick: () => { PP.post = PP.post === x.id ? "" : x.id; PP.shown = 60; renderPeople(); } },
          x.thumb ? ppImg(x.thumb, "pp-post-im") : el("span", { class: "pp-post-im none" }, "▢"),
          el("span", { class: "pp-post-t", dir: "auto" }, x.line || "—"),
          el("span", { class: "pp-post-n" }, x.views ? el("span", { class: "pp-v" }, "👁 ", el("bdi", {}, fmt(x.views))) : null, el("span", { class: "pp-k" }, "👥 ", el("bdi", {}, fmt(x.people)))))))));
    if (PP.post) { const x = byId[PP.post];
      host.append(el("p", { class: "pp-postnote", dir: "auto" }, el("bdi", { class: "pp-postline" }, "«" + (x.line || "—").slice(0, 70) + "»"), " ",
        (x.views ? t("ppPostNote").replace("{v}", fmt(x.views)) : t("ppPostNoteNoViews")).replace("{n}", fmt(x.people)),
        x.url ? el("a", { class: "btn sm", href: x.url, target: "_blank", rel: "noopener" }, t("ibxOpenPost") + " ↗") : null,
        el("button", { class: "btn sm pp-clear", type: "button", onclick: () => { PP.post = ""; renderPeople(); } }, "✕ " + t("ppPostClear")))); }
    const psel = el("select", { class: "ld-gift pp-postsel", "aria-label": t("ppAllPosts") }, el("option", { value: "" }, t("ppAllPosts")),
      posts.filter((x) => x.people).map((x) => { const o = el("option", { value: x.id }, (x.line || x.id).slice(0, 60) + " · " + x.people); if (x.id === PP.post) o.selected = true; return o; }));
    psel.addEventListener("change", () => { PP.post = psel.value; PP.shown = 60; renderPeople(); });
    const ssel = el("select", { class: "ld-gift pp-sort", "aria-label": t("ppSortActive") }, [["active", "ppSortActive"], ["new", "ppSortNew"]].map(([k, key]) => { const o = el("option", { value: k }, t(key)); if (k === PP.sort) o.selected = true; return o; }));
    ssel.addEventListener("change", () => { PP.sort = ssel.value; drawList(); });
    const qin = el("input", { type: "search", class: "ld-q pp-q", placeholder: t("ppSearch"), value: PP.q, dir: "auto" });
    const list = el("div", { class: "ld-list pp-list", role: "list" });
    qin.addEventListener("input", () => { PP.q = qin.value; PP.shown = 60; drawList(); });
    host.append(el("div", { class: "ld-tools pp-tools" },
      el("div", { class: "seg ld-seg pp-seg", role: "group" }, [["all", "ppAll"], ["repeat", "ppRepeat"], ["new", "ppNew"], ["follows", "ppFollows"], ["dm", "ppDm"], ["gift", "ppGift"]].map(([k, key]) =>
        el("button", { class: "btn sm pp-f" + (PP.show === k ? " on" : ""), type: "button", "data-f": k, "aria-pressed": String(PP.show === k), onclick: () => { PP.show = k; PP.shown = 60; renderPeople(); } },
          t(key) + " · " + fmt(pool.filter((p) => ppIs(p, k)).length)))),
      psel, ssel, qin), list);
    const evIcon = { comment: "💬", reply: "↩", gift: "🎁", mention: "@" };
    function row(p) {
      const user = p.username || p.name || "?", open = PP.open === p.key;
      const chip = (cls, ...kids) => el("span", { class: "ld-chip " + cls }, ...kids);
      const ths = p.posts.slice(0, 4).map((x) => { const po = byId[x.id] || {};
        return el("a", { class: "pp-th", href: po.url || "#", target: "_blank", rel: "noopener", title: (po.line || "") + (x.n > 1 ? " ×" + x.n : ""), onclick: (e) => e.stopPropagation() },
          po.thumb ? ppImg(po.thumb, "") : el("span", { class: "none" }, "▢"), x.n > 1 ? el("i", {}, "×" + x.n) : null); });
      const r = el("div", { class: "pp-row" + (open ? " open" : ""), role: "listitem", "data-key": p.key },
        el("span", { class: "ld-av", "aria-hidden": "true" }, user.replace(/^[._]+/, "").slice(0, 1).toUpperCase() || "·"),
        el("span", { class: "ld-main pp-main" },
          el("span", { class: "ld-top" }, el("b", { dir: "auto" }, "@" + user), p.name ? el("span", { class: "pp-name", dir: "auto" }, p.name) : null,
            el("small", {}, p.last ? ibxTime(p.last) : "")),
          p.id ? el("span", { class: "pp-idline" }, el("span", { class: "pp-idk" }, "ID"), el("code", { class: "pp-id", dir: "ltr" }, String(p.id)),
            el("button", { class: "pp-copy", type: "button", title: t("ppCopy"), "aria-label": t("ppCopy"), onclick: (e) => { e.stopPropagation(); ppCopyId(p.id, e.currentTarget); } }, "⧉")) : null,
          el("span", { class: "ld-chips" },
            p.comments ? chip("", "💬 " + ppN("ppChipC", p.comments)) : null,
            p.replies ? chip("", "↩ " + ppN("ppChipR", p.replies)) : null,
            p.gifts ? chip(p.got ? "st-sent" : "st-gated", "🎁 " + t(p.got ? "ppChipGot" : "ppChipG")) : null,
            p.clicked ? chip("clk", "🔗 " + t("ldClickYes")) : null,
            p.dm ? chip("", "✉ " + t("ppChipDm")) : null,
            p.mentions ? chip("", "@ " + ppN("ppChipM", p.mentions)) : null,
            p.follows === true ? chip("fol-yes", "✓ " + t("ldFolYes")) : p.follows === false ? chip("fol-no", t("ldFolNo")) : null,
            p.new ? chip("pp-new", t("ppChipNew")) : null),
          p.nposts ? el("span", { class: "pp-ths" }, ...ths, el("span", { class: "pp-on" }, p.nposts === 1 ? t("ppOnPost1") : t("ppOnPosts").replace("{n}", fmt(p.nposts)))) : null),
        el("span", { class: "pp-side" },
          p.username && p.platform === "instagram" ? el("a", { class: "btn sm ld-prof", href: "https://www.instagram.com/" + encodeURIComponent(p.username) + "/", target: "_blank", rel: "noopener", onclick: (e) => e.stopPropagation() }, t("ldProfile") + " ↗") : null,
          el("button", { class: "btn sm pp-open", type: "button", "aria-expanded": String(open), title: t("ppDetails"), "aria-label": t("ppDetails"), onclick: (e) => { e.stopPropagation(); PP.open = open ? "" : p.key; drawList(); } }, open ? "▴" : "▾")));
      r.addEventListener("click", (e) => { if (e.target.closest("a, button, code")) return; PP.open = open ? "" : p.key; drawList(); });
      if (open) r.append(el("div", { class: "pp-detail" },
        el("div", { class: "label kicker" }, t("ppDetails")),
        p.events.map((e) => { const po = byId[e.post] || {};
          return el("div", { class: "pp-ev" }, el("span", { class: "pp-ev-i", "aria-hidden": "true" }, evIcon[e.kind] || "·"),
            el("span", { class: "pp-ev-m" },
              el("span", { class: "pp-ev-t" }, e.text ? ["“", el("bdi", {}, e.text), "”"] : t("ppEv_" + e.kind)),
              el("small", {}, t("ppEv_" + e.kind), po.line ? [" · ", el("bdi", {}, po.line.slice(0, 60))] : null, e.at ? " · " + ibxTime(e.at) : "")),
            e.url || po.url ? el("a", { class: "btn sm", href: e.url || po.url, target: "_blank", rel: "noopener" }, "↗") : null); }),
        p.dm ? el("div", { class: "pp-ev" }, el("span", { class: "pp-ev-i", "aria-hidden": "true" }, "✉"),
          el("span", { class: "pp-ev-m" }, el("span", { class: "pp-ev-t" }, t("ppEvDm").replace("{t}", p.dm.at ? ibxTime(p.dm.at) : "—")))) : null,
        p.more ? el("p", { class: "hint" }, t("ppOlder").replace("{n}", fmt(p.more))) : null));
      return r;
    }
    function drawList() {
      list.innerHTML = "";
      const rows = ppRows();
      if (!rows.length) { list.append(el("p", { class: "empty" + (PP.busy ? " pulse" : "") }, PP.busy ? t("ppReading") : all.length ? t("ldNoMatch") : t("ppNone"))); return; }
      rows.slice(0, PP.shown).forEach((p) => list.append(row(p)));
      if (rows.length > PP.shown) list.append(el("button", { class: "btn sm ld-more pp-more", type: "button", onclick: () => { PP.shown += 120; drawList(); } }, t("ldMore").replace("{n}", fmt(rows.length - PP.shown))));
    }
    drawList();
  }

  /* ---------- v1.25: point and fix ----------
     Drag a line from PIX (bottom corner) onto anything on the page, like connecting two nodes, or press
     "Point at something" and click it. A small box opens by that thing: say what should change, and the note
     goes to PIX together with what you pointed at (its label, card, tab, hover-tip name and a CSS path). */
  const PK = { mode: "", svg: null, path: null, dot: null, hl: null, chip: null, target: null, box: null, noclick: false, onMove: null, onClick: null, onKey: null };
  const pkTxt = (s) => String(s || "").replace(/\s+/g, " ").trim();
  function pkHelpKey(n) {
    for (const [sel, key] of HELP_MAP) { const m = n.closest && n.closest(sel); if (m) { const k = typeof key === "function" ? key(m) : key; if ((HELP.en || {})[k]) return k; } }
    return "";
  }
  function pkLabel(n) {
    // what the user sees first (a tab's title is a keyboard hint, not its name); the hints only when nothing is written on it
    const shown = pkTxt(n.innerText || ""), own = n.getAttribute("aria-label") || n.dataset.tipTitle;
    let s = pkTxt(own || (shown && shown.length <= 80 ? shown : "") || n.getAttribute("title") || n.getAttribute("placeholder") || n.getAttribute("alt") || shown || n.value || "");
    if (!s && n.querySelector) { const im = n.querySelector("img[alt], [aria-label]"); if (im) s = pkTxt(im.getAttribute("alt") || im.getAttribute("aria-label")); }
    return (s || n.tagName.toLowerCase()).slice(0, 160);
  }
  function pkSelector(n) {
    const parts = [];
    for (let x = n, i = 0; x && x.nodeType === 1 && i < 5; x = x.parentElement, i++) {
      if (x.id) { parts.unshift("#" + x.id); break; }
      let p = x.tagName.toLowerCase();
      const cls = [...x.classList].filter((c) => !/^(on|in|out|active|pulse|swap|fresh|is-3d)$/.test(c)).slice(0, 2);
      if (cls.length) p += "." + cls.join(".");
      const sib = x.parentElement ? [...x.parentElement.children].filter((c) => c.tagName === x.tagName) : [];
      if (sib.length > 1) p += `:nth-of-type(${sib.indexOf(x) + 1})`;
      parts.unshift(p);
    }
    return parts.join(" > ");
  }
  function pkDescribe(n) {
    const wrap = n.closest(".modal, .card, .drawer-panel, .tdy-day, .pref, header, section.view");
    const head = wrap ? pkTxt((wrap.querySelector("h2, h3, .label.kicker") || {}).textContent).slice(0, 120) : "";
    const key = pkHelpKey(n);
    const withId = n.closest("[data-post], [data-plan], [data-id], [data-day]");
    return { label: pkLabel(n), role: n.getAttribute("role") || n.tagName.toLowerCase(), card: head, view: state.view,
      mode: state.view === "inbox" ? DM.mode : state.view === "posts" ? state.zview : "", modal: modal.open || "",
      selector: pkSelector(n), help: key, helpTitle: key ? ((HELP.en || {})[key] || [""])[0] : "",
      post: withId ? (withId.dataset.post || withId.dataset.id || withId.dataset.day || "") : "", plan: (withId && withId.dataset.plan) || ((state.data || {}).plan || {}).id || "",
      html: (n.outerHTML || "").replace(/\s+/g, " ").slice(0, 600), lang: state.lang, size: innerWidth + "x" + innerHeight };
  }
  function pkOverlay() {
    if (PK.svg) return;
    const ns = "http://www.w3.org/2000/svg";
    PK.svg = document.createElementNS(ns, "svg"); PK.svg.setAttribute("class", "pk-svg"); PK.svg.setAttribute("aria-hidden", "true");
    PK.path = document.createElementNS(ns, "path"); PK.path.setAttribute("class", "pk-line");
    PK.dot = document.createElementNS(ns, "circle"); PK.dot.setAttribute("r", "7"); PK.dot.setAttribute("class", "pk-dot");
    const start = document.createElementNS(ns, "circle"); start.setAttribute("r", "5"); start.setAttribute("class", "pk-start");
    PK.start = start;
    PK.svg.append(PK.path, start, PK.dot);
    PK.hl = el("div", { class: "pk-hl", "aria-hidden": "true", hidden: true });
    PK.chip = el("div", { class: "pk-chip", "aria-hidden": "true", hidden: true });
    document.body.append(PK.svg, PK.hl, PK.chip);
    document.body.classList.add("pk-on");
  }
  function pkFrom() {
    const f = $("#noteFab"); if (!f || f.offsetParent === null) return { x: innerWidth - 40, y: innerHeight - 40 };
    const r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 30) };
  }
  function pkDraw(x, y) {
    if (!PK.path) return;
    const a = pkFrom(), k = Math.max(70, Math.abs(y - a.y) * 0.55), up = y < a.y ? -1 : 1;
    PK.path.setAttribute("d", `M ${a.x} ${a.y} C ${a.x} ${a.y + up * k}, ${x} ${y - up * k}, ${x} ${y}`);     // a node-editor curve: leaves PIX, arrives at the target
    PK.start.setAttribute("cx", a.x); PK.start.setAttribute("cy", a.y);
    PK.dot.setAttribute("cx", x); PK.dot.setAttribute("cy", y);
  }
  const pkOurs = (n) => !n || n === document.body || n === document.documentElement || !!(n.closest && n.closest(".pk-svg, .pk-hl, .pk-chip, .pk-box, #noteFab, .tip, .toast"));
  function pkTargetAt(x, y) {
    const n = document.elementFromPoint(x, y);
    if (pkOurs(n)) return null;
    const pick = n.closest("button, a, input, select, textarea, label, [role=button], [role=tab], [role=listitem], .kpi, .ztile, .zrow, .ev, .daycard, .c, .pill, .zbadge, .chip, .net, .tdy-need, .tdy-post, .ld-row, .ix-row, .dm-th, li, h2, h3, img, video, canvas, .ring, .pref, .card > header") || n;
    const r = pick.getBoundingClientRect();
    return r.width * r.height > innerWidth * innerHeight * 0.55 ? n : pick;      // never the whole page: the thing under the pointer instead
  }
  function pkPlace() {
    const n = PK.target; if (!n || !PK.hl) return;
    if (!n.isConnected) { pkEnd(); return; }
    const r = n.getBoundingClientRect();
    Object.assign(PK.hl.style, { left: r.left - 4 + "px", top: r.top - 4 + "px", width: r.width + 8 + "px", height: r.height + 8 + "px" });
    PK.hl.hidden = false;
    PK.chip.textContent = "🎯 " + pkLabel(n).slice(0, 60);
    PK.chip.hidden = !!PK.box;
    const cw = Math.min(280, PK.chip.offsetWidth || 200);
    PK.chip.style.left = Math.max(8, Math.min(innerWidth - cw - 8, r.left)) + "px";
    PK.chip.style.top = Math.max(8, r.top - 34) + "px";
    if (PK.box) {
      const bw = PK.box.offsetWidth, bh = PK.box.offsetHeight, below = r.bottom + 12 + bh < innerHeight - 8;
      const top = below ? r.bottom + 12 : Math.max(8, r.top - bh - 12);
      PK.box.style.left = Math.max(8, Math.min(innerWidth - bw - 8, r.left + r.width / 2 - bw / 2)) + "px";
      PK.box.style.top = Math.min(innerHeight - bh - 8, top) + "px";
      const br = PK.box.getBoundingClientRect();
      pkDraw(br.left + br.width / 2, below ? br.top : br.bottom);
    }
  }
  function pkHover(x, y) {
    pkDraw(x, y);
    const n = pkTargetAt(x, y);
    if (n !== PK.target) { PK.target = n; if (n) pkPlace(); else { PK.hl.hidden = true; PK.chip.hidden = true; } }
  }
  function pkEnd() {
    if (PK.onMove) removeEventListener("pointermove", PK.onMove, true);
    if (PK.onClick) removeEventListener("click", PK.onClick, true);
    if (PK.onKey) removeEventListener("keydown", PK.onKey, true);
    removeEventListener("scroll", pkPlace, true); removeEventListener("resize", pkPlace);
    [PK.svg, PK.hl, PK.chip, PK.box].forEach((x) => x && x.remove());
    Object.assign(PK, { mode: "", svg: null, path: null, dot: null, hl: null, chip: null, target: null, box: null, onMove: null, onClick: null, onKey: null });
    document.body.classList.remove("pk-on", "pk-picking");
  }
  function pkBegin(mode) {
    if (PK.mode) pkEnd();
    if (modal.open && modal.open !== "note") { /* point at things inside a window too */ }
    PK.mode = mode; pkOverlay();
    PK.onKey = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); pkEnd(); } };
    addEventListener("keydown", PK.onKey, true);
    addEventListener("scroll", pkPlace, true); addEventListener("resize", pkPlace);
  }
  function pkPick() {                 // "Point at something": click the thing (or Esc)
    if (modal.open === "note") closeModal();
    pkBegin("pick");
    document.body.classList.add("pk-picking");
    toast("🎯 " + t("pkPick"));
    PK.onMove = (e) => { if (!PK.box) pkHover(e.clientX, e.clientY); };
    PK.onClick = (e) => {
      if (PK.box || !PK.mode) return;
      if (e.target.closest && e.target.closest(".pk-box")) return;
      e.preventDefault(); e.stopPropagation();
      const n = pkTargetAt(e.clientX, e.clientY);
      if (n) pkAsk(n);
    };
    addEventListener("pointermove", PK.onMove, true);
    setTimeout(() => PK.mode && addEventListener("click", PK.onClick, true), 0);
  }
  function pkAsk(n) {
    PK.target = n; document.body.classList.remove("pk-picking");
    if (PK.onMove) { removeEventListener("pointermove", PK.onMove, true); PK.onMove = null; }
    const info = pkDescribe(n);
    const ta = el("textarea", { rows: 3, dir: "auto", maxlength: "2000", placeholder: t("pkPh"), "aria-label": t("pkAsk") });
    const send = el("button", { class: "btn on sm pk-send", type: "button", disabled: "" }, t("pkSend"));
    ta.addEventListener("input", () => { send.disabled = !ta.value.trim(); });
    const doSend = async () => {
      if (!ta.value.trim()) return;
      send.disabled = true;
      try {
        await post("/api/note", { text: "🎯 [" + info.label.slice(0, 80) + "] " + ta.value.trim(), target: info });
        pkEnd(); toast("✓ " + t("pkSent")); if (typeof dockPose === "function") dockPose("point", 1800);
      } catch (e) { toast(e.message); send.disabled = false; }
    };
    send.addEventListener("click", doSend);
    enterSends(ta, doSend);
    PK.box = el("div", { class: "pk-box", role: "dialog", "aria-label": t("pkTitle") },
      el("div", { class: "label kicker" }, "🎯 " + t("pkTitle")),
      el("div", { class: "pk-at" }, el("small", { class: "hint" }, t("pkAt")), el("b", { dir: "auto" }, info.label.slice(0, 90)),
        info.card && info.card !== info.label ? el("small", { class: "hint", dir: "auto" }, info.card) : null),
      el("label", { class: "pk-q" }, t("pkAsk")), ta,
      el("div", { class: "actions" }, el("button", { class: "btn sm", type: "button", onclick: pkEnd }, t("close")), send));
    document.body.append(PK.box);
    PK.chip.hidden = true;
    pkPlace();
    setTimeout(() => ta.focus(), 30);
  }
  (function pkDock() {               // drag from PIX: the line follows the pointer; let go on the thing you mean
    const fab = $("#noteFab"); if (!fab) return;
    let st = null;
    fab.addEventListener("pointerdown", (e) => { if (e.button !== 0) return; st = { x: e.clientX, y: e.clientY, id: e.pointerId, drag: false }; });
    addEventListener("pointermove", (e) => {
      if (!st || e.pointerId !== st.id) return;
      if (!st.drag && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 14) {
        st.drag = true; pkBegin("drag"); try { fab.setPointerCapture(e.pointerId); } catch (x) {}
        if (typeof dockPose === "function") dockPose("point");
      }
      if (st.drag && !PK.box) { e.preventDefault(); pkHover(e.clientX, e.clientY); }
    }, { passive: false });
    const up = (e) => {
      if (!st || e.pointerId !== st.id) return;
      const was = st.drag; st = null;
      try { fab.releasePointerCapture(e.pointerId); } catch (x) {}
      if (!was) return;
      PK.noclick = true; setTimeout(() => { PK.noclick = false; }, 80);
      const n = e.type === "pointerup" ? pkTargetAt(e.clientX, e.clientY) : null;
      if (n) pkAsk(n); else pkEnd();
    };
    addEventListener("pointerup", up); addEventListener("pointercancel", up);
    document.addEventListener("click", (e) => { if (PK.noclick && e.target.closest && e.target.closest("#noteFab")) { e.preventDefault(); e.stopPropagation(); } }, true);
  })();

  /* ---------- data ---------- */
  // Redraw only when something actually changed; a redraw would otherwise
  // restart every entrance animation on the page (the "jumping" effect).
  let lastSig = "", lastZSig = "", stateTag = "", zTag = "";
  async function load(first) {
    try {
      // The server answers 304 (a few bytes) when nothing changed since the last answer: nothing to parse, compare or redraw.
      const r = await fetch("/api/state" + (first ? "?visit=1" : ""), { cache: "no-store", headers: !first && stateTag && lastSig ? { "If-None-Match": stateTag } : {} });
      if (r.status === 304) return;
      stateTag = r.headers.get("ETag") || "";
      const d = await r.json();
      if (d.boot) {
        if (state.boot && state.boot !== d.boot) { try { sessionStorage.setItem("bps.quiet", "1"); } catch (e) {} location.reload(); return; }   // dashboard restarted: load the new version
        state.boot = d.boot;
      }
      if (d.ui) {                                   // the dashboard's files changed: reload quietly when you're not in the middle of something
        if (state.ui && state.ui !== d.ui) {
          const ae = document.activeElement, busy = modal.open || !$("#palette").hidden || !$("#drawer").hidden || (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) && ae.value);
          if (!busy) { try { sessionStorage.setItem("bps.quiet", "1"); } catch (e) {} location.reload(); return; }
        } else state.ui = d.ui;
      }
      const sig = JSON.stringify({ ...d, previousVisit: undefined });
      if (!first && sig === lastSig) return;
      lastSig = sig;
      state.data = d;
      setTimeout(npLive, 0);
      setTimeout(watchNotes, 0);
      setTimeout(renderBell, 0);
      setTimeout(renderIn, 0);
      setTimeout(() => { const k = JSON.stringify(d.inbox || {}); if (k !== state.ibxSig) { state.ibxSig = k; renderComments({ auto: true }); } }, 0);
      if (first && !state.langChosen && !localStorageLang() && state.data.config && state.data.config.language === "ar") state.lang = "ar";
    } catch (e) { state.data = state.data || { doctor: { checks: [] } }; }
    renderAll();
  }
  async function loadZernio() {
    try {
      const r = await fetch("/api/zernio", { cache: "no-store", headers: zTag && lastZSig ? { "If-None-Match": zTag } : {} });
      if (r.status === 304) return;
      zTag = r.headers.get("ETag") || "";
      const z = await r.json();
      const sig = JSON.stringify({ ...z, _ts: undefined });
      if (sig === lastZSig) return;
      lastZSig = sig;
      state.z = z;
    } catch (e) { state.z = { ok: false, error: String(e) }; }
    renderAll();
  }
  function localStorageLang() { try { return localStorage.getItem("bps.lang"); } catch (e) { return null; } }

  const toContent = () => { const tb = $(".tabs"); if (Date.now() < HERO.busy) return; if (tb && innerWidth > 700 && tb.getBoundingClientRect().top > 140) window.scrollTo({ top: scrollY + tb.getBoundingClientRect().top - 72, behavior: reduced ? "auto" : "smooth" }); };
  document.querySelectorAll(".tab[data-view]").forEach((b) => { b.addEventListener("click", () => { heroAutoFold(); go(b.dataset.view); toContent(); }); b.title = t("kbTabs"); });
  document.addEventListener("keydown", (e) => {                 // 1-6: switch tabs (never while typing or in a window)
    if (e.ctrlKey || e.metaKey || e.altKey || modal.open || !$("#palette").hidden || !$("#drawer").hidden) return;
    const tg = e.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
    const v = TABS[+e.key - 1];
    if (v && /^[1-6]$/.test(e.key)) { e.preventDefault(); heroAutoFold(); go(v); toContent(); }
  });
  ["#noteTop", "#noteTab"].forEach((id) => $(id).addEventListener("click", () => $("#noteFab").click()));
  $("#langBtn").addEventListener("click", () => { state.langChosen = true; state.lang = state.lang === "ar" ? "en" : "ar"; try { localStorage.setItem("bps.lang", state.lang); } catch (e) {} renderAll(); });
  const calStep = (d) => {
    if (state.calView === "month") state.calMonth = new Date(state.calMonth.getFullYear(), state.calMonth.getMonth() + d, 1);
    else { const x = new Date(state.calDay); x.setDate(x.getDate() + d * (state.calView === "week" ? 7 : 1)); state.calDay = x; }
    renderCalendar();
  };
  $("#calPrev").addEventListener("click", () => calStep(-1));
  $("#calNext").addEventListener("click", () => calStep(1));
  ["#batchBtn", "#zBatch"].forEach((id) => $(id).addEventListener("click", openBatch));
  $("#zTrials").addEventListener("click", () => openTrials());
  ["#imgTop", "#imgPreview"].forEach((id) => { const b = $(id); if (b) b.addEventListener("click", () => openImage()); });
  $("#calToday").addEventListener("click", () => { state.calMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1); state.calDay = new Date(); state.calDay.setHours(0, 0, 0, 0); renderCalendar(); });

  /* ---------- hover tips: rest the mouse (or keyboard focus) on anything to
     see what it is and how to use it. Settings → Preferences turns them off. ---------- */
  const HELP = {
    en: {
      brand: ["200bps.ai", "Opens 200bps.ai in a new tab."],
      listen: ["PIX is listening", "Green: anything you click here reaches Claude Code right away. Grey: Claude Code is closed, and your requests wait until it opens."],
      decision: ["A decision is waiting", "PIX asked you something. Click to answer here, or answer in the chat. The first answer wins."],
      streak: ["Posting streak", "Days in a row with at least one post. Keep it going to stay visible."],
      note: ["Note to PIX", "PIX, bottom corner, is always there: click it or press N from anywhere. Drop files anywhere on the page (or 📎 Attach, or paste) to send them with your note. PIX's replies pop up next to PIX."],
      postTo: ["Post to", "Switch each network on or off for this post with one tap. A post already in Zernio opens its networks window instead."],
      zplay: ["Play", "Opens the post and plays the whole video with sound, with its results. If your browser blocks sound, press the big ▶ Play with sound."],
      ibxIgnore: ["Ignore", "No reply needed: moves the comment to Handled on this computer only. Nothing is posted or deleted. Undo is in the message that pops up."],
      jobStop: ["Stop", "Stops this job or withdraws a note PIX hasn't finished. Publishing and batch scheduling can't stop halfway, so they don't have this button."],
      chatAttach: ["Attach", "Photos, a video, a PDF or a zip, sent to PIX with your note. You can also paste them or drop them anywhere on the page."],
      search: ["Command bar", "Press Ctrl+K (⌘K on Mac) and type: cover, fix, batch, dark… Then Enter. The fastest way to do anything here."],
      menu: ["Settings", "API keys, language, 12h/24h, light/dark, readiness, connected accounts, and the full guide."],
      tabPost: ["Post", "The post you're working on now: preview, checks, score, cover, time, gift and the Publish button."],
      tabPosts: ["Posts", "Every post in your Zernio account (scheduled, published, failed) plus drafts not uploaded yet. Hover a video to preview it; click a post to see all of it: every slide, the full video, or the PDF."],
      tabPlan: ["Plan", "The calendar and your best hours. Click a day or an hour to schedule; use Batch schedule for many posts."],
      tabGrowth: ["Growth", "Reach, followers, your goal, top posts, audience and the idea bank."],
      tabInbox: ["Inbox", "Comments waiting for a reply, DM automations and ice breakers."],
      journey: ["Your post's path", "Check → Cover → Time → Gift → Go. Click any step to do it; ↺ undoes that step."],
      step_check: ["Check", "Caption, hashtags and media checks. Red items block publishing; click one and PIX writes a fix you approve."],
      step_cover: ["Cover", "Reels only: pick a video frame, your own image, or a cover PIX designs."],
      step_time: ["Time", "When it goes out. Pick the suggested best time, or click any calendar day or heatmap hour."],
      step_gift: ["DM gift (optional)", "People who comment a keyword get a DM, e.g. a link. Only switched on with your yes."],
      step_go: ["Go", "Press Publish and type go. Nothing goes live before that."],
      preview: ["Preview", "Your media in posting order. Hover a video to play it."],
      platSwitch: ["Caption and checks for", "Picks whose caption and checks you see below. It doesn't turn a network on or off: that's Post to, above."],
      caption: ["Caption", "Hashtags are highlighted. PIX suggests edits; your original is always kept."],
      checks: ["Checks", "Red blocks publishing, amber is a tip. Click a fixable check to ask PIX for a before/after."],
      fixable: ["Fix this", "Click: PIX writes an improved caption and shows a before/after with the score change. Approve, edit or reject."],
      score: ["Post score (0-100)", "How ready the post is: hook, keyword, question, hashtags, media and timing. The tips below raise it."],
      cover: ["Cover", "What people see in your profile grid. \"Grid view\" shows the square crop."],
      planCard: ["Plan", "Everything that will be sent: platforms, time, type, settings and gift."],
      bestTime: ["Best time", "From your own posts only: lift vs your average, number of posts and confidence. Never a generic guess."],
      changes: ["Changes", "Every edit to this draft. Revert any single one before publishing."],
      connect: ["Connect Zernio", "Paste your Zernio API key and press Save. It stays on this computer."],
      newPost: ["New post", "Type a post folder name and send it to PIX, or use Batch schedule for many at once."],
      refresh: ["Refresh from Zernio", "Reads your posts, numbers and statuses from Zernio again now. Between refreshes the dashboard reuses answers that can't have changed, so it stays fast."],
      batch: ["Batch schedule", "Schedule many posts at once: pick folders → set times → type go once. Each is created in Zernio as scheduled."],
      zfilter: ["Filter", "Show all posts, or only scheduled, published, needing attention, or not uploaded."],
      zview: ["Grid or list", "Thumbnails or a compact list. Your choice is remembered."],
      zsort: ["Sort by date", "📅 Post date: when each post goes out (or went out). 🆕 Date created: when the post was made. ↓/↑ switches newest or oldest first. Each card then shows that date. Your choice is remembered."],
      ztile: ["Post", "Click for details, links and errors. Hover a video to preview it."],
      connectAcc: ["Connect account", "Add Instagram or LinkedIn. You approve on the network's own site; your password never comes here."],
      account: ["Connected account", "Followers and connection status from Zernio."],
      calPrev: ["Previous month", ""], calNext: ["Next month", ""], calToday: ["Today", "Jump back to this month."],
      calDay: ["Calendar day", "Click: see posts and plan this day. Double-click an empty future day: schedule the current post at its best hour."],
      calEv: ["Post on this day", "Colour = status: lime published, blue scheduled, red needs attention, outline not uploaded."],
      calKey: ["Legend", "The same colours as the Posts tab badges."],
      heat: ["When your audience engages", "Each square is one hour of the week. The brighter it is, the more engagement your past posts got at that hour (5 steps, by rank). Empty squares: you haven't posted then yet. 1-2-3 are your best slots. Point at a square to read its numbers under the map (posts, average, vs your average, confidence); click it to plan a post there."],
      heatRead: ["This hour in numbers", "The hour under your pointer: average engagement per post, how many of your posts it's based on, how it compares with your average, the confidence, and any post already scheduled there."],
      passSum: ["Passed checks", "Checks that passed are folded into one line so the ones that need you stand out. Click to show or hide them."],
      peaks: ["Peak times by day", "Each weekday's two best hours, with lift, number of posts (n) and confidence."],
      kpi: ["Last 7 days", "Compared with the 7 days before (the % below)."],
      followers: ["Followers", "Your follower count over time, from Zernio."],
      hideGifted: ["Hide gift received", "Hides the comments whose authors already got your gift by DM (sent by Zernio's automation or from here), so the Inbox shows only what still needs you. Only this dashboard changes: nothing is hidden or deleted on Instagram. Press again to show them."],
      gotGift: ["Got the gift by DM", "This person already got this post's gift by DM, for another comment of theirs (people often comment twice). If they follow you, the comment moves to Handled by itself. Here the follow isn't confirmed, so it waits for you: reply, or press Ignore."],
      followQ: ["Do they follow you?", "Instagram only tells an app whether someone follows you after they have messaged you. Follow not confirmed = Instagram wouldn't say. Doesn't follow you = Instagram said no. Checked again at each refresh (at most every 6 hours per person)."],
      trialDue: ["3 days after a Trial Reel", "Instagram's Automatic shares a Trial Reel with your followers only if it does well in its first 72 hours, and no app can share it later. So after 3 days PIX reminds you: open it in Instagram → ··· → Share to followers (it keeps its views). Then press I shared it or Keep it a trial."],
      trialRemind: ["3-day reminder", "On: 3 days after a Trial Reel goes live, a card at the top reminds you to share it with your followers if Instagram hasn't. Off: no reminders."],
      hideReplied: ["Hide replied", "Hides the comments you already replied to: here, or in the Instagram app (a reply under it, an @mention, or a DM). Only this dashboard changes; nothing is hidden on Instagram. Press again to show them."],
      folSeg: ["Total · Daily · Weekly · Monthly", "Total: your follower count over time. Daily, Weekly or Monthly: how many followers you gained in each period, as bars (red = a loss), with your average, best and latest period. Hover a bar for its dates. Your choice is remembered."],
      goal: ["Follower goal", "Progress to your goal from your Zernio follower count. It updates with every refresh."],
      changeGoal: ["Change goal", "Pick a quick option or type any number above your current followers."],
      streakGrid: ["Last 14 days", "Filled = you posted that day."],
      topPosts: ["Top posts", "Ranked by follows they brought, then saves + shares. PIX uses these for new ideas."],
      audience: ["Audience", "Age, gender, cities and countries of your followers."],
      ideas: ["Idea bank", "Post ideas based on your best posts. Click one for its hook, outline and best time, or edit it. Tick ideas to delete or save them; add your own; load a backup."],
      comments: ["Comments waiting", "Recent comments you haven't answered, each with the post it's on and that post's gift. Reply, send the gift, label, hide or delete."],
      rwAsk: ["Fit it for every network", "PIX rewrites this caption for each network in the post: Instagram's hook before 'more', LinkedIn's professional tone, TikTok's short punch, each network's length and hashtag limits. Same message, your voice. Nothing changes until you pick."],
      rwReview: ["Versions per network", "Each network's version next to the current one, with the score change and character count. Edit any, use one, use all, or no thanks. Undo from Changes."],
      abOpen: ["Test two hooks", "Post this Reel twice as Instagram Trial Reels (non-followers only) with two different first lines or covers. After 2 days, compare skip rate and watch time and share the winner to your followers."],
      abAsk: ["Hook B from PIX", "PIX writes a different first line (a new angle, not a rewording) in your voice. It appears in B's caption to edit."],
      abGo: ["Start the test", "Type go to create both Trial Reels in Zernio at the same time. Your other networks in this post aren't posted by the test."],
      abCheck: ["Hook test results", "A vs B from your own Zernio numbers: views, reach, skip rate, watch time. A winner only with 100+ views each, 48 hours and a clear gap."],
      rcOpen: ["Recycle best posts", "Zernio re-posts your best published posts every few weeks or months, with new hooks PIX writes (you review them). Starts only after you type go."],
      rcRow: ["Recycle this post", "Open the Recycle window for this post: how often, how many times, and new caption versions."],
      rcAsk: ["New hooks from PIX", "PIX writes 3-5 new versions of this post: same message, a fresh first line, your voice. They appear here to edit or remove."],
      rcGo: ["Start recycling", "Type go to turn it on in Zernio. It's read back, so you see what Zernio really has, including the next repost date."],
      liPosted: ["Your LinkedIn poll", "The poll as it goes out: question, choices, how long it's open (time left once it's live), and LinkedIn's impressions, reactions and comments. The votes themselves are on LinkedIn."],
      liPreviewMain: ["LinkedIn poll / repost", "How the poll (question, choices, how long it's open) or the reposted link will show under your caption. Change it in Network settings → LinkedIn."],
      liKind: ["LinkedIn post type", "Normal post (caption + photos, video or PDF), Poll (question, 2-4 choices, open 1 day to 2 weeks) or Repost (a LinkedIn post link; your caption becomes your comment). Polls and reposts can't have media."],
      npTextPost: ["Text post", "No photos or video needed: write the caption and it becomes a text post for LinkedIn and Facebook. Make it a LinkedIn poll or repost in step 2."],
      ns: ["Network settings", "LinkedIn: normal post, poll or repost. Facebook: feed post, Reel or Story, Reel title, first comment, save as a Facebook draft, which Page. TikTok: who can see it, comments/duets/stitches, promotional label, AI label, send as a draft, and TikTok's required OK (asked again after any change). Snapchat: Story, Saved story or Spotlight."],
      ibxPost: ["The post", "The post this comment is on. Click to open it on Instagram."],
      ibxGift: ["This post's gift", "The keyword DM set up for this post. Send gift sends it to this person now, as a private message."],
      cpBtn: ["Copy this post", "Copies it so you can paste it on another day in Plan. Same media, networks, accounts and settings; you pick the time."],
      clipBar: ["Copied post", "Click a day (or point at one and press Ctrl+V) and choose Paste here. ✕ forgets the copy."],
      accTargets: ["Post to these accounts", "Shown when a network has more than one account in Zernio. Tick each account this post goes to; it's saved at once and listed in Changes (undo there)."],
      nwBtn: ["Networks on or off", "Switch each network (or account) on or off for this post. Scheduled posts change in Zernio after you type edit; a published post can be taken off one network where it allows it."],
      viewBtn: ["View the whole post", "Opens it here: every carousel slide, the full video with sound, or the PDF, with full screen."],
      netStack: ["Networks for this post", "The first network's icon; +N means it also goes to N more. Click to see each network: account, status, time, link and any error."],
      postBatch: ["Batch schedule", "Pick several posts and schedule them at once (the same window as in Plan and Posts)."],
      ibxTz: ["Times in…", "Shows every comment's time on the clock you pick: your own country (default), a country where your audience is, this computer's clock, or any time zone. Remembered on this computer."],
      ibxWhen: ["When they commented", "Day and time on the clock picked above, then how long ago. Hover for the full date and time zone."],
      ibxReplyTo: ["A reply inside a thread", "This person answered under another comment, often under your own reply. The line says who they answered and what that comment said; click it to read all of it. Reply, gift, labels, hide and delete work as on any comment."],
      ibxMore: ["Newest 2,000 comments", "Every comment of a post is read, up to 2,000. This post has more, so the oldest ones are not listed here. They are still on the post."],
      ibxShowMore: ["Show more comments", "The list shows 40 comments at a time so the page stays fast. Press the button for the next 40, as often as you need. The counts at the top always include every comment. Changing the filter or label starts again at 40."],
      accPick: ["Accounts in this network", "Your accounts on this network in Zernio. All accounts adds them up; pick one for its own dashboard. ☆ pins an account to the top. With many accounts a search box appears."],
      netAdd: ["Connect", "Add another network or account. It opens Zernio's sign-in for that network; it shows up here once connected."],
      accLimit: ["Zernio's account limit", "Zernio connects only a set number of accounts until a payment method is added to your Zernio account. Why? shows how to lift it. It's Zernio's rule, not this dashboard's."],
      accLimOpen: ["Open Zernio", "Opens zernio.com in a new tab. Sign in, go to Billing and add a payment method; then come back and press Try again."],
      accLimRetry: ["Try again", "Asks Zernio again for the sign-in page. Works once the payment method is added in Zernio."],
      accTable: ["Accounts side by side", "Each account's followers, change, posts, engagement rate and engagements for the last 30 days. Click a column to sort, a row to open that account."],
      netTabs: ["One dashboard per network", "All networks shows the overview. Pick a network for its own followers, goal, last 30 days, best times, posting rhythm and top posts."],
      netKpis: ["Last 30 days", "From this network's own posts and follower count, compared with the 30 days before (the % below). Engagements = likes + comments + shares + saves."],
      netGoal: ["This network's goal", "Each network has its own follower goal. Set or change it here."],
      netBest: ["Best times on this network", "From this network's own past posts: lift vs your average, number of posts and confidence."],
      netRhythm: ["Posting rhythm", "How many posts you published each week (last 8 weeks). Hover a bar for that week's engagements."],
      ibxDraftAll: ["Ask PIX to draft replies", "PIX writes a reply in your voice for every waiting comment. Nothing is sent: each draft waits on its comment until you press Use it, then Send reply."],
      ibxSendAll: ["Send all drafts", "Posts every draft as a public reply under its comment. You see the full list first and press Post to confirm."],
      ibxDraft: ["PIX's draft", "A suggested public reply. Use it opens the reply box with this text (edit it if you like), then Send reply posts it. No thanks drops it."],
      funnel: ["Gift funnel", "Zernio's own counts for this automation: commented the keyword → got the follow-first message → followed and tapped → got the gift → opened the link. % = share of everyone who commented the keyword."],
      folFresh: ["When the follower count was updated", "Zernio refreshes follower counts about once a day, so a new follower can take up to a day to show here."],
      ibxLab: ["Labels", "Your own tags (Question, Lead, Spam…), saved on this computer only. Filter by them at the top."],
      ibxActs: ["Answer it", "Reply: a public answer under the comment. Send gift: a private message (one per comment, within 7 days). Hide: only you and them see it. Delete: removes it for good (type delete)."],
      automations: ["DM automations", "Your keyword → DM gifts and ice breakers."],
      jobs: ["Background jobs", "What's working right now (making images, publishing, uploads, refreshing from Zernio, PIX writing for you) and how far along each one is. Click to see the list."],
      image: ["Create an image", "Two ways: OpenAI paints a picture (photos, illustrations), or PIX designs one in code (text, carousel slides, quote cards, charts). Edit any picture by marking the places to change. Nothing is posted until you add it to a post."],
      imgEngine: ["OpenAI or PIX", "OpenAI image: gpt-image paints photos and illustrations (uses your OpenAI credit). PIX designs it: Claude Code writes the design in HTML and it's rendered at the exact post size, in your brand. Free, and great for text-heavy slides. Claude Code must be open."],
      imgNewModel: ["New OpenAI model", "OpenAI added an image model since your last look. Try it once, make it your default, or dismiss the notice. The list is re-checked by itself once a day."],
      imgModelCheck: ["Model list", "The list of OpenAI image models refreshes by itself once a day when you open this window. Check now asks OpenAI right away."],
      clChange: ["Ask PIX to change", "PIX edits its own design (the HTML is kept), so text and layout stay sharp. Say what to change."],
      ticker: ["Your numbers", "A live strip of your own results from Zernio: followers, streak, 7-day reach, engagement and follows, the post score and your best slot. Hover to pause; click a number to open where it lives. Nothing here is estimated."],
      imgDrop: ["Guide pictures", "Drop, paste or pick pictures. The new image follows them: style, people, products, layout."],
      imgModel: ["Image model", "Which OpenAI model draws the picture. The ★ one is your default (Settings → Keys → OpenAI)."],
      keys: ["API keys", "Stored only in this folder's .env file, readable by you. Never shown in full and never sent to the chat."],
      lang: ["Language", "Switch between English and Arabic."], clock: ["Time format", "12-hour or 24-hour times."],
      theme: ["Theme", "Light or dark."], version: ["Version", "The installed version of this skill and its build time (updates by itself with every change)."],
      tipsPref: ["Hover tips", "Turn these explanations on or off."],
      miniChat: ["Ask PIX", "A small chat about this post, right here. PIX knows which post you mean and answers in the same box. Drag it by its title, resize it from the corner, Shift+Enter for a new line. Anything public still needs your yes."],
      reschedule: ["Reschedule", "Pick any day and minute, or a quick pick (+1 day, +1 week, your best hours for that weekday). From → To shows the full date. A post in Zernio moves after you type move, and is read back."],
      planFilter: ["Show only", "All networks, one network, or one account. The number is how many posts it has. Pick a network to see its accounts."],
      dayCard: ["Post on this day", "Its type, time, status and networks. View it, change its networks, reschedule it, edit the caption, make it a Trial Reel, copy or cancel it."],
      trials: ["Trial Reels", "Every Instagram Reel that isn't live yet, with what your own results say and what Instagram says. Tick Trial (non-followers first) and pick Automatic or Manual. Posts in Zernio change after you type edit, and are read back."],
      trAskTip: ["Ask PIX", "PIX looks at your waiting Reels and your results, and tells you which to try as Trial Reels and why. Nothing changes until you say so."],
      netAudience: ["Audience", "Where this account's followers are: countries, cities, ages and gender on Instagram; countries and cities on Facebook Pages; country, region, industry, job and seniority on LinkedIn company pages. Personal LinkedIn, TikTok and Snapchat don't share it. Refreshed every 6 hours."],
      trialCard: ["Trial Reel", "Show this Reel to non-followers first. After the trial: Automatic shares it to your followers if it does well; Manual lets you share it in the Instagram app. Only when it's first posted."],
      trialPref: ["New Reels as Trial", "Whether every new Reel starts as a Trial Reel, and what happens after the trial. You can still change it per Reel in Network settings."],
      cbPref: ["Color-blind mode", "Safer colors for red-green and blue-yellow color blindness, plus shapes and marks so no status relies on color alone."],
      viewer: ["Post viewer", "The whole post: swipe a carousel (‹ › arrows, dots, or ← → keys), play the full video with sound, or read the PDF. The full-screen button opens it large."],
      imgView: ["View it here", "Opens the image big, inside Publish (no new tab). Scroll through the carousel, the new results or all your images with ← →, the mouse wheel, a swipe or the thumbnails; Esc closes."],
      imgProj: ["Save as a project", "Copies the images, in order, into one folder: a new project in my-projects, an existing project, or a new folder anywhere on your computer. A project.json keeps the prompts."],
      imgSelect: ["Select images", "Pick several images (the click order is the save order), then save them as a project, each to a folder, or make a carousel post."],
      imgLoose: ["Save each to a folder", "Pick any folder on your computer; each image is copied in with its own name, no project folder."],
      imgKind: ["One image or a carousel", "One image: several tries of the same picture, you keep the best. Carousel: slides that go together (same style, in order), ready to become one carousel post."],
      imgCountCtl: ["How many", "1, 2, 4 or any number up to 20. \"As my prompt says\" reads the number you wrote (\"6 slides\", \"خمس صور\", or a Slide 1: … Slide 2: … list). \"Recommended\": PIX decides for its designs; for OpenAI it uses your prompt's number, else a sensible count for the quality."],
      imgCarPost: ["Make a carousel post", "Opens New post with these slides in order as one carousel. Drag to reorder there."],
      imgEditBtn: ["Edit this picture", "Mark the places to change (pin, box, paint or loop), write a note for each, and get a new version. The original is never changed."],
      imgEditPc: ["Edit a picture from your computer", "Pick any PNG, JPG or WEBP and edit it the same way: mark it, write notes, make the edited version."],
      imgSaveAs: ["Save as…", "Your computer's own Save window opens: choose any folder and file name."],
      imgFolder: ["Save to folder / Add to post", "With a draft open, the image is added to that post. Otherwise your computer's folder window opens and you choose where it goes."],
      imgToNP: ["Add to new post", "Puts this image into the New post you were making and takes you back there."],
      npCreateImg: ["Create an image", "Describe a picture, OpenAI draws it, then press Add to new post to use it here."],
      annTools: ["Marking tools", "Pin / Area: click for a pin, drag for a box. Paint: brush over the exact place (S, M, L). Surround: draw a loop around something."],
      annStage: ["Your picture", "Mark it with the tool above. Every mark gets a number and its own note. Click a number to jump to its note."],
      annList: ["Notes per mark", "Say what should change at each numbered mark. × removes a mark. Ctrl+Enter makes the edit."],
      annMask: ["Only change the marked spots", "On: OpenAI may only change your marks, and the dashboard pastes just those areas onto the original, so everything else stays pixel-for-pixel the same. Off: the whole picture may be redrawn."],
      annFs: ["Full screen", "The picture large on the left, your notes on the right. Esc or Exit full screen returns."],
      annResult: ["Edited version", "The result, saved in Your images. Edit it again, save it anywhere, or add it to a post."],
      ibAll: ["Select", "Tick ideas to delete or save several at once. This box selects or clears all."],
      ibPick: ["Select this idea", "Tick it to include it in Delete or Save."],
      ibDel: ["Delete selected", "Removes the ticked ideas. Undo brings them back; they're also kept in .bps/trash."],
      ibMd: ["Save as document", "A readable Markdown file of the selected ideas (or all), saved where you choose."],
      ibJson: ["Save backup", "A .json backup of the selected ideas (or all). Load it back any time with Load ideas from a file."],
      ibAdd: ["Add an idea", "Write your own idea: title, hook, outline, call to action, hashtags, time."],
      ibLoad: ["Load ideas from a file", "Load a .json backup. Ideas already in the bank are skipped."],
      ibClear: ["Clear all", "Deletes every idea. You can undo right after."],
      ibUndo: ["Undo", "Brings back the ideas you just deleted, in their places."],
      ibEditOne: ["Edit this idea", "Change any part of it: title, hook, why, outline, call to action, hashtags, time."],
      npTrack: ["New post in 4 steps", "1 Media & caption → 2 Check & improve → 3 Time → 4 Review & schedule. Close any time: the draft is kept in the Post tab."],
      npChecks: ["What to fix", "Red blocks scheduling, amber is advice. Ask PIX to fix one: its suggestion appears right here with before/after, and you choose Use it, Edit or No thanks."],
      npCapEdit: ["Your caption", "Edit it yourself and press Save and check again: the score and checks update at once."],
      npSlots: ["Your best times", "The next date of each of your best slots, from your own results. Or pick any day and minute below, or post right after you confirm."],
      npSug: ["PIX's suggestion", "Before and after, with the score change. Use it, edit it first, or say no thanks."],
      noteState: ["Where PIX is", "Waiting → PIX got it → Working (with the current step) → Done or Couldn't do it. PIX's answer appears right under your note."],
      gsSentence: ["The gift in one sentence", "Exactly what will happen, updated as you type."],
      gsStory: ["What people will see", "The scenes in order: their comment, your public reply, the follow-first step, and your DM with its button. It changes as you type."],
      gsWhen: ["When it starts", "Nothing runs until the post goes live with your go. Instagram only."],
      gsGate: ["Follow-first messages", "What non-followers get first, the button they tap once they follow, and the message if they tap too early."],
      calViews: ["Month · Week · Day", "Week and Day show the hours: your best hours are shaded, the red line is now. Click a day's name to open that day."],
      tgCol: ["Plan a time", "Click or drag on an empty time (15-minute steps) to put a draft there, start a new post for that time, or have PIX draft one from an idea."],
      tgEv: ["A post", "Click to see it, move it, edit its caption or cancel it. Drag it to another time to move it: posts in Zernio ask you to type move; drafts move at once. Published posts can't change."],
      bell: ["Activity", "Every note and request you sent PIX, with where it is (waiting, working, done, couldn't) and the result. The number counts new results."],
      updateBanner: ["A new version is out", "200bps Publish checks GitHub once a day (nothing about you is sent). When a newer version is out, this card shows the exact command for your install: copy it into Claude Code, then /reload-plugins. Later hides it until the next version. Turn the check off in Settings → Preferences."],
      upPref: ["Check for a new version", "On: once a day the dashboard reads the small release file on GitHub and tells you when a newer 200bps Publish is out. Off: it never asks. Ctrl+K → Check for updates now asks right away."],
      inBox: ["Incoming posts", "Posts other apps (Content OS) sent here, in the order they arrived, each marked New, Open now, Seen or Scheduled. Open any to review it, Next post to go through them, Schedule all to send them at their own times with one typed go. The number counts the ones not scheduled yet."],
      inStrip: ["Incoming post", "This post came from another app. ‹ Previous and Next › switch between the posts that arrived; All incoming opens the list."],
      inAllBtn: ["Schedule all", "Opens the Go step of Batch schedule with every incoming post that has a time, at that time. You check the list and type go once. Posts with no time (or something to fix) wait: open them first."],
      inClearBtn: ["Take off the list", "Removes the post from this list only. The post itself stays in Posts (or in Zernio if it's scheduled)."],
      notice: ["PIX finished", "Shown when PIX completes one of your notes, with the result. The dashboard refreshes itself so you see the change. View opens the conversation."],
      readiness: ["Readiness", "What's set up: Python, time zones, ffprobe, Chrome, your key, Zernio and add-ons. Each problem shows its fix, with the install command for your system (Windows, Mac or Linux)."],
      accounts: ["Connected accounts", "The Instagram and LinkedIn accounts posts go to."],
      bsteps: ["Three steps", "Pick posts → Set times → Go. Nothing is sent before you type go."],
      bbrowse: ["Browse…", "Opens your computer's folder window. Pick one post folder, several, or a folder that holds many posts."],
      bexp: ["Folder browser", "A simple folder list inside the dashboard. Tick folders and press Add."],
      bcard: ["Post folder", "Click to select or unselect. Greyed out = already sent."],
      bstart: ["Start", "The first day posts may go out."],
      brhythm: ["How often", "Every day, every 2 days, or only on the weekdays you pick."],
      bmode: ["Time", "\"My best times\" uses each weekday's best hour from your own data. \"Same time\" uses one hour you choose."],
      bskip: ["Skip busy days", "Days that already have a scheduled or published post are left free."],
      brow: ["Order", "Drag the ⋮⋮ handle (or ↑↓) to change which post goes first. Times stay in order."],
      bwhen: ["Time for this post", "Edit it directly. The line below says why this time was picked."],
      bgo: ["Confirm", "Type go to schedule exactly this list."],
      bblocked: ["Can't be scheduled yet", "Fix these first (PIX can help), or remove them from the batch."],
      tgBtn: ["Make it a regular Reel", "Shows the two real ways: share it in Instagram yourself, or post it again here as a normal Reel. No app can switch a live Trial Reel."],
      tgWay: ["Two ways", "1: open the Reel in Instagram and share it there (it keeps its views and likes). 2: post the same video again as a normal Reel at a time you pick (a new post; the trial stays as it is)."],
      trLive: ["Live Trial Reels", "Every Trial Reel that is live now: days as a trial and views so far. After the trial period Instagram decides by itself (Automatic) or waits for you (Manual)."],
      stBtn: ["Post it as a Story", "Sends this post's own photo or video as a Story on Instagram or Facebook: with the post, at a time you pick, or now. You tick the slides and type go."],
      stGrid: ["Slides for the Story", "Each ticked slide becomes its own Story, in order, a minute apart. The cover is ticked for you."],
      stWhen: ["When", "With the post: 5 minutes after it goes out. Pick a time: any later time. Now: right away."],
      igFormat: ["Post or Story", "Story: one photo or video for 24 hours, without caption, first comment or DM gift. Stickers and links are added only in the Instagram app."],
      jobLow: ["Background job", "Runs behind whatever you click: it waits while your own action talks to Zernio, and stops by itself at its time limit."],
      dmTab: ["Messages", "Your Instagram and Facebook direct messages. Reading them here marks nothing as read."],
      dmSeen: ["Mark as read", "Clears the unread mark. The person then sees “Seen” in Instagram, so it happens only when you press it."],
      dmSend: ["Send", "Sends exactly this text as a private message. Nothing is sent without this click. Ctrl+Enter works too."],
      dmAsk: ["Ask PIX to draft a reply", "PIX reads the last messages of this conversation and puts a draft in the box. You edit it and send it yourself."],
      dmWin: ["Reply window", "Instagram allows a reply for 24 hours after their last message, up to 7 days when you type it yourself. After that they must write first."],
      dmOnly: ["Unread", "Shows only conversations where the other person wrote last. The number is their messages since your last one, so a thread you already answered in Instagram isn't counted. Opening a conversation clears its number here; they don't see “Seen” from that."],
      dmDot: ["Checking", "The dashboard is looking at who wrote last in this conversation. The number appears in a moment."],
      pfTab: ["Profile", "Your account as people see it: every live post, newest first, with likes and comments. Click a post to read its comments and reply."],
      pfRefresh: ["Read again", "Reads this page from the network again now. Otherwise a page is kept 5 minutes."],
      pfTile: ["A post", "Click to open it: picture or video, caption, numbers, and its comments as a conversation."],
      ppSend: ["Comment / Send reply", "Posts exactly this text publicly as your account. Nothing is sent without this click. Ctrl+Enter works too."],
      ppLike: ["Like", "Likes it as your account. Instagram allows this only for accounts connected through Facebook Login; if yours isn't, the hearts hide and a message says why."],
      ixTab: ["Interactions", "One list of what people did, newest first: comments, replies, messages waiting for you, and mentions. Read only when you open it or press Check now."],
      ixCheck: ["Check now", "Reads your posts' comment counts, the newest messages and the mentions now (a few requests, a few seconds). Nothing here checks in the background."],
      hfFold: ["The header", "Big on your first visit of the day, then a slim strip: your growth curve, what needs you, your next post (click it for Today) and your live numbers, so your work starts at the top. ⌃ folds it, ⌄ opens it; open stays open until you fold it again."],
      tabToday: ["Today", "Start here: everything that needs you now (a failed post, a draft not in Zernio, comments and messages waiting, Trial Reels at 3 days, posts that arrived), then the next 7 days. Press 1."],
      tdyNeeds: ["Needs you", "Most urgent first. Each line has one button that takes you straight to it. When nothing needs you, it says All clear."],
      tdyUp: ["Coming up", "Your next 7 days on this computer's clock: every post with its time, type and networks. Click one to open it. A day with no post shows Plan a post."],
      tdyNums: ["Your numbers (Pro)", "Followers now, then reach, engagement and new follows for the last 7 days with the change against the 7 before, and the DM gifts sent with how many opened the link. Click one for Growth (or Leads)."],
      tdyBest: ["Best hour (Pro)", "The best hour for that weekday from your own results: how much better than your average, and on how many posts (n). Shown only when it beats your average with enough posts."],
      tdyFree: ["Free days", "The days of the next 7 with no post. Press one to plan a post for it."],
      tdyProHint: ["What Pro adds", "Pro shows the same Today plus your numbers, the best hour on each free day, an alert for free days, Trial Reels and every tool. Switch back any time."],
      tdyPlan: ["Plan a post", "Opens that day: put your open draft there, start a new post for it, or have PIX draft one from an idea."],
      tdyQuick: ["Start something", "The everyday starts in one place: a new post, a batch, an image, a note to PIX, or point at something on the page."],
      tdyMode: ["Simple or Pro", "Simple shows the everyday tools and hides the advanced ones (hook tests, recycling, Stories from a post, Trial Reels, the Profile view, Interactions, the change list, Growth per network, Audience, the build number). Pro shows everything. Nothing is switched off; switch any time."],
      ldTab: ["Leads", "Everyone who asked for one of your DM gifts: who got it, who follows you, who opened the link. Download them as a CSV. It stays on this computer."],
      ldSeg: ["Filter people", "All, Got the gift, Opened the link (Zernio's tracked link button), Follow you (only when Instagram or Zernio said so), or Not yet (asked to follow first, failed or not sent)."],
      ldGift: ["Which gift", "Show the people of one gift (one DM automation) only."],
      ldCsv: ["Download CSV", "Saves the people you see now (filter, gift and search) as a spreadsheet: username, profile link, status, follows, opened the link, gifts, words, first and last time. Arabic names show correctly in Excel."],
      ldRead: ["Read again", "Asks Zernio for every gift list again now. Lists that didn't change aren't read again, so it's quick."],
      ldRow: ["One person", "Their status, whether they follow you and opened the link, the words they commented and which gifts. Profile ↗ opens them on Instagram."],
      ppTab: ["People", "Everyone who left a trace on your account: comments, replies, gift requests, DM threads and mentions, with their Instagram ID and the posts they touched. Instagram names no one who only looked."],
      ppWatch: ["What people watch", "Each post's own views (a count from Instagram) next to how many of those viewers you know by name, because they interacted. Click a post to list them; click again for everyone."],
      ppSeg: ["Who to show", "All · On 2+ posts (they came back) · New this week (first seen in the last 7 days) · Follow you (only when Instagram or Zernio said so) · In your DMs (a DM thread exists) · Asked for a gift."],
      ppRow: ["One person", "Their @username, name and Instagram ID, what they did (comments, replies, gift, DM thread, mentions), whether they follow you when that is known, and the posts they touched (×n = how many times). Click the row for each thing they did."],
      ppId: ["Instagram ID", "The ID Instagram gives your account for this person. It stays the same when they change their username, so you can always recognise them. ⧉ copies it."],
      ppRead: ["Read again", "Does the light refresh (posts, new comments, gift lists), then rebuilds the list. Opening the list asks Zernio nothing new."],
      ppCsv: ["Download CSV", "Saves exactly the rows you see as a spreadsheet: username, profile link, name, Instagram ID, follows, counts, first and last seen, post links. It stays on this computer."],
      pkDock: ["PIX", "Click (or press N) to write to PIX. Drag from PIX to anything on the page to point at it: a line follows your mouse, let go on the thing you mean and say what should change."],
      pkPoint: ["Point at something", "Click it, then click anything on the page (Esc cancels). A small box opens by it: write what should change and PIX gets your note together with exactly what you pointed at."],
      pkBox: ["Point and fix", "Your note goes to PIX with what you pointed at: its label, card, tab and where it is on the page, so you don't have to describe it."],
      cancelBtn: ["Cancel", "Scheduled: removed from Zernio so it never goes out (the draft stays). Published: removed where the network allows; Instagram posts are deleted in the Instagram app. You type cancel to confirm."],
    },
    ar: {
      brand: ["200bps.ai", "يفتح 200bps.ai في تبويب جديد."],
      listen: ["PIX يسمعك", "أخضر: أي شي تضغطه هني يوصل Claude Code فوراً. رمادي: Claude Code مسكّر، وطلباتك تنتظر لين ينفتح."],
      decision: ["في قرار ينتظرك", "PIX سألك شي. اضغط عشان تجاوب هني، أو جاوب بالمحادثة. أول جواب يعتمد."],
      streak: ["أيام النشر المتواصلة", "عدد الأيام ورا بعض اللي نشرت فيها. كمّل عشان تظل ظاهر."],
      note: ["رسالة لـPIX", "PIX تحت بالزاوية دايماً موجود: اضغط عليه أو اضغط N من أي مكان. اسحب ملفات لأي مكان بالصفحة (أو 📎 أرفق، أو الصق) عشان ترسلها مع رسالتك. ردوده تطلع جنبه."],
      postTo: ["انشر على", "شغّل أو طفّ كل منصة لهالبوست بضغطة. البوست اللي صار في Zernio يفتح نافذة منصاته."],
      zplay: ["تشغيل", "يشغّل الفيديو كامل بالصوت هني، مع نتايج البوست. بدون ما تروح Zernio."],
      ibxIgnore: ["تجاهل", "ما يحتاج رد: ينقل التعليق لـ«انتهت» على هالجهاز بس. ما ينشر ولا ينحذف شي. التراجع موجود بالرسالة اللي تطلع."],
      jobStop: ["وقّف", "يوقف هالشغل أو يسحب رسالة PIX ما خلصها. النشر والجدولة الجماعية ما تتوقف بالنص، فما لها هالزر."],
      chatAttach: ["أرفق", "صور، فيديو، PDF أو ملف مضغوط، تنرسل لـPIX مع رسالتك. وتقدر تلصقها أو تسحبها لأي مكان بالصفحة."],
      search: ["شريط الأوامر", "اضغط Ctrl+K (⌘K بالماك) واكتب: غلاف، تصحيح، جدولة… وبعدها Enter. أسرع طريقة لأي شي هني."],
      menu: ["الإعدادات", "مفاتيح API، اللغة، 12/24 ساعة، فاتح/داكن، الجاهزية، الحسابات، والدليل الكامل."],
      tabPost: ["البوست", "البوست اللي تشتغل عليه الحين: المعاينة، الفحوصات، التقييم، الغلاف، الوقت، الهدية وزر النشر."],
      tabPosts: ["المنشورات", "كل بوستاتك في Zernio (مجدولة، منشورة، فاشلة) والمسودات اللي ما انرفعت. حط الماوس على أي فيديو عشان تشوف معاينة؛ واضغط أي بوست عشان تشوفه كامل: كل الشرائح، الفيديو كامل، أو الـPDF."],
      tabPlan: ["الخطة", "التقويم وأفضل ساعاتك. اضغط يوم أو ساعة عشان تجدول، واستخدم «جدولة مجموعة» لبوستات كثيرة."],
      tabGrowth: ["النمو", "الوصول، المتابعين، هدفك، أفضل البوستات، الجمهور وبنك الأفكار."],
      tabInbox: ["الرسائل", "تعليقات تنتظر رد، الرسائل التلقائية وأسئلة البداية."],
      journey: ["مسار البوست", "فحص ← غلاف ← وقت ← هدية ← نشر. اضغط أي خطوة عشان تسويها؛ ↺ يتراجع عنها."],
      step_check: ["الفحص", "فحص الكابشن والهاشتاقات والميديا. الأحمر يمنع النشر؛ اضغطه وPIX يكتب تصحيح توافق عليه."],
      step_cover: ["الغلاف", "للريلز بس: اختار لقطة من الفيديو، أو صورتك، أو غلاف يصممه PIX."],
      step_time: ["الوقت", "متى ينزل. اختار أفضل وقت مقترح، أو اضغط أي يوم بالتقويم أو ساعة بالخريطة."],
      step_gift: ["هدية بالخاص (اختياري)", "اللي يعلّق بكلمة معينة يوصله رسالة بالخاص، مثلاً رابط. ما تشتغل إلا بموافقتك."],
      step_go: ["نشر", "اضغط انشر واكتب go. ما ينزل شي قبلها."],
      preview: ["المعاينة", "الصور أو الفيديو بترتيب النشر. حط الماوس على الفيديو عشان يشتغل."],
      platSwitch: ["الكابشن والفحوصات لـ", "يختار كابشن أي منصة وفحوصاتها تشوف تحت. ما يشغّل ولا يطفّي المنصة: هذا شغل «انشر على» فوق."],
      caption: ["الكابشن", "الهاشتاقات ملوّنة. PIX يقترح تعديلات، والنص الأصلي دايماً محفوظ."],
      checks: ["الفحوصات", "الأحمر يمنع النشر، والأصفر نصيحة. اضغط أي فحص قابل للتصحيح عشان PIX يوريك قبل/بعد."],
      fixable: ["صحّح هذا", "اضغط: PIX يكتب كابشن أحسن ويوريك قبل/بعد مع تغيّر التقييم. وافق، عدّل أو ارفض."],
      score: ["تقييم البوست (0-100)", "قد إيش البوست جاهز: الافتتاحية، الكلمة المفتاحية، السؤال، الهاشتاقات، الميديا والتوقيت. النصايح تحت ترفعه."],
      cover: ["الغلاف", "اللي يشوفونه الناس في شبكة بروفايلك. «عرض الشبكة» يوريك القص المربع."],
      planCard: ["الخطة", "كل شي بينرسل: المنصات، الوقت، النوع، الإعدادات والهدية."],
      bestTime: ["أفضل وقت", "من بوستاتك أنت بس: الزيادة مقارنة بمعدلك، عدد البوستات ودرجة الثقة. مو تخمين عام."],
      changes: ["التغييرات", "كل تعديل على المسودة. تقدر ترجع أي واحد قبل النشر."],
      connect: ["اربط Zernio", "الصق مفتاح Zernio واضغط حفظ. يظل على هالجهاز بس."],
      newPost: ["بوست جديد", "اكتب اسم مجلد البوست وأرسله لـPIX، أو استخدم «جدولة مجموعة» لبوستات كثيرة مرة وحدة."],
      refresh: ["تحديث من Zernio", "يقرا بوستاتك وأرقامك وحالاتها من Zernio مرة ثانية الحين. وبين التحديثات اللوحة تستخدم الإجابات اللي ما تتغيّر، عشان تظل سريعة."],
      batch: ["جدولة مجموعة", "جدول بوستات كثيرة مرة وحدة: اختار المجلدات ← حدد الأوقات ← اكتب go مرة وحدة. كل واحد ينسوى في Zernio كمجدول."],
      zfilter: ["الفلتر", "اعرض الكل، أو المجدول بس، أو المنشور، أو اللي يحتاج انتباه، أو اللي ما انرفع."],
      zview: ["شبكة أو قائمة", "صور مصغرة أو قائمة مختصرة. اختيارك ينحفظ."],
      zsort: ["رتّب حسب التاريخ", "📅 تاريخ النشر: متى ينزل كل بوست (أو متى نزل). 🆕 تاريخ الإنشاء: متى انسوى البوست. ↓/↑ يبدّل بين الأحدث أول والأقدم أول. وكل بوست يبين هالتاريخ. اختيارك ينحفظ."],
      ztile: ["بوست", "اضغط للتفاصيل والروابط والأخطاء. حط الماوس على الفيديو عشان تشوف معاينة."],
      connectAcc: ["اربط حساب", "أضف Instagram أو LinkedIn. توافق في موقع الشبكة نفسها؛ كلمة السر ما توصل هني."],
      account: ["حساب مربوط", "عدد المتابعين وحالة الربط من Zernio."],
      calPrev: ["الشهر السابق", ""], calNext: ["الشهر الجاي", ""], calToday: ["اليوم", "يرجعك لهالشهر."],
      calDay: ["يوم بالتقويم", "اضغط: تشوف بوستات اليوم وتخطط له. اضغط مرتين على يوم فاضي جاي: يجدول البوست الحالي بأفضل ساعة."],
      calEv: ["بوست بهاليوم", "اللون = الحالة: ليموني منشور، أزرق مجدول، أحمر يحتاج انتباه، إطار بس ما انرفع."],
      calKey: ["دليل الألوان", "نفس ألوان شارات تبويب المنشورات."],
      heat: ["متى يتفاعل جمهورك", "كل مربع ساعة من الأسبوع. كل ما كان أفتح، كان التفاعل على بوستاتك السابقة بهالساعة أكثر (5 درجات حسب الترتيب). المربعات الفاضية: ما نشرت فيها للحين. 1-2-3 أفضل أوقاتك. أشّر على مربع عشان تقرا أرقامه تحت الخريطة (البوستات، المعدل، مقارنة بمعدلك، الثقة)؛ واضغط عشان تخطط بوست فيه."],
      heatRead: ["هالساعة بالأرقام", "الساعة اللي تأشر عليها: معدل التفاعل للبوست، كم بوست مبني عليه، مقارنتها بمعدلك، الثقة، وأي بوست مجدول فيها."],
      passSum: ["الفحوصات اللي نجحت", "الفحوصات الناجحة تنطوي بسطر واحد عشان اللي يحتاجك يبين. اضغط عشان تعرضها أو تخفيها."],
      peaks: ["أفضل الأوقات لكل يوم", "أفضل ساعتين لكل يوم، مع الزيادة وعدد البوستات (n) ودرجة الثقة."],
      kpi: ["آخر 7 أيام", "مقارنة بالـ7 أيام اللي قبلها (النسبة تحت)."],
      followers: ["المتابعين", "عدد متابعينك مع الوقت، من Zernio."],
      hideGifted: ["اخفِ اللي وصلتهم الهدية", "يخفي التعليقات اللي أصحابها وصلتهم هديتك بالخاص (من أتمتة Zernio أو من هني)، عشان الوارد يبين بس اللي يحتاجك. يتغيّر هالداشبورد بس: ولا شي ينخفي أو ينحذف بانستقرام. اضغط مرة ثانية عشان يرجعون."],
      gotGift: ["وصلته الهدية بالخاص", "هالشخص وصلته هدية هالبوست بالخاص على تعليق ثاني له (وايد ناس يعلقون مرتين). إذا يتابعك، التعليق ينتقل لـ«انتهت» بروحه. هني المتابعة مو مؤكدة، فينتظرك: رد عليه أو اضغط «تجاهل»."],
      followQ: ["يتابعك؟", "Instagram يقول للتطبيقات إذا الشخص يتابعك بس بعد ما يراسلك. «المتابعة مو مؤكدة» = Instagram ما جاوب. «ما يتابعك» = Instagram قال لا. ينشيّك عليه مرة ثانية مع كل تحديث (مرة كل ٦ ساعات للشخص بالكثير)."],
      trialDue: ["بعد 3 أيام من الـTrial Reel", "التلقائي بانستقرام ينشر الـTrial Reel لمتابعينك بس إذا أدّى زين أول 72 ساعة، وولا تطبيق يقدر ينشره بعدين. عشان جذي بعد 3 أيام PIX يذكّرك: افتحه بانستقرام ← ··· ← Share to followers (يحتفظ بمشاهداته). وبعدها اضغط «نشرته» أو «خلّه تجريبي»."],
      trialRemind: ["تذكير الـ3 أيام", "شغّال: بعد 3 أيام من نزول الـTrial Reel، يطلع لك كرت فوق يذكّرك تنشره لمتابعينك إذا انستقرام ما نشره. طافي: بدون تذكير."],
      hideReplied: ["اخفِ اللي رديت عليها", "يخفي التعليقات اللي رديت عليها: من هني، أو من تطبيق انستقرام (رد تحتها، منشن، أو رسالة خاصة). يتغيّر هالداشبورد بس؛ ولا شي ينخفي بانستقرام. اضغط مرة ثانية عشان يرجعون."],
      folSeg: ["الإجمالي · يومي · أسبوعي · شهري", "الإجمالي: عدد متابعينك مع الوقت. يومي أو أسبوعي أو شهري: كم متابع زاد عندك بكل فترة كأعمدة (الأحمر = نقص)، مع متوسطك وأفضل فترة وآخر فترة. وقّف الماوس على عمود عشان تشوف تاريخه. اختيارك ينحفظ."],
      goal: ["هدف المتابعين", "تقدمك للهدف من عدد متابعينك في Zernio. يتحدث مع كل تحديث."],
      changeGoal: ["غيّر الهدف", "اختار من الخيارات السريعة أو اكتب أي رقم أكبر من متابعينك الحين."],
      streakGrid: ["آخر 14 يوم", "المربع المعبّى = نشرت بهاليوم."],
      topPosts: ["أفضل البوستات", "مرتبة حسب المتابعين اللي جابتهم، بعدها الحفظ والمشاركة. PIX يستخدمها للأفكار الجديدة."],
      audience: ["الجمهور", "أعمار متابعينك، الجنس، المدن والدول."],
      ideas: ["بنك الأفكار", "أفكار بوستات مبنية على أفضل بوستاتك. اضغط وحدة للافتتاحية والمخطط وأفضل وقت، أو عدّلها. علّم على الأفكار عشان تحذفها أو تحفظها؛ أضف فكرتك؛ أو حمّل نسخة."],
      comments: ["تعليقات تنتظر رد", "آخر التعليقات اللي ما رديت عليها، كل وحدة مع البوست اللي عليه وهدية البوست. رد، أرسل الهدية، صنّف، اخفِ أو احذف."],
      rwAsk: ["فصّله لكل منصة", "PIX يعيد كتابة الكابشن لكل منصة بالبوست: هوك انستقرام قبل «المزيد»، أسلوب لينكدإن المهني، اختصار تيك توك، وحدود الطول والهاشتاقات لكل منصة. نفس الرسالة وبأسلوبك. ما يتغير شي إلا لما تختار."],
      rwReview: ["نسخة لكل منصة", "نسخة كل منصة جنب الحالية، مع تغيّر السكور وعدد الحروف. عدّل أي وحدة، استخدم وحدة أو الكل، أو لا شكراً. وتتراجع من التغييرات."],
      abOpen: ["جرّب هوكين", "ينزل هالريل مرتين كـ Trial Reels بانستقرام (لغير المتابعين بس) بسطرين أول مختلفين أو كفرين. بعد يومين قارن نسبة التخطي ووقت المشاهدة وشارك الفايز مع متابعينك."],
      abAsk: ["هوك B من PIX", "PIX يكتب أول سطر مختلف (زاوية جديدة، مو إعادة صياغة) بأسلوبك. يطلع بكابشن B تعدله."],
      abGo: ["ابدأ التجربة", "اكتب go عشان ينسوون الريلين في Zernio بنفس الوقت. المنصات الثانية بهالبوست ما تنشر من التجربة."],
      abCheck: ["نتايج تجربة الهوك", "A ضد B من أرقامك في Zernio: مشاهدات، وصول، نسبة التخطي، وقت المشاهدة. ما في فايز إلا مع 100 مشاهدة لكل وحدة و48 ساعة وفرق واضح."],
      rcOpen: ["أعد تدوير الأفضل", "Zernio يعيد نشر أفضل بوستاتك المنشورة كل كم أسبوع أو شهر، بهوكات جديدة يكتبها PIX (وأنت تراجعها). ما يبدأ إلا لما تكتب go."],
      rcRow: ["أعد تدوير هالبوست", "يفتح نافذة إعادة التدوير لهالبوست: كل قد إيش، كم مرة، ونسخ جديدة من الكابشن."],
      rcAsk: ["هوكات جديدة من PIX", "PIX يكتب 3-5 نسخ جديدة من البوست: نفس الرسالة، أول سطر جديد، وبأسلوبك. تطلع هني تعدلها أو تشيلها."],
      rcGo: ["ابدأ إعادة التدوير", "اكتب go عشان يشتغل في Zernio. ونقرا اللي انحفظ فعلياً، فتشوف اللي عند Zernio بالضبط مع تاريخ الإعادة الجاية."],
      liPosted: ["تصويتك في LinkedIn", "التصويت مثل ما بينشر: السؤال والخيارات وكم يظل مفتوح (والوقت الباقي لما ينتشر)، ومشاهدات وتفاعل وتعليقات LinkedIn. الأصوات نفسها تشوفها في LinkedIn."],
      liPreviewMain: ["تصويت / إعادة نشر LinkedIn", "كذا بيطلع التصويت (السؤال والخيارات ومدته) أو رابط إعادة النشر تحت الكابشن. غيّره من إعدادات المنصات ← LinkedIn."],
      liKind: ["نوع بوست LinkedIn", "بوست عادي (كابشن مع صور أو فيديو أو PDF)، تصويت (سؤال و2 إلى 4 خيارات، مفتوح من يوم لين أسبوعين)، أو إعادة نشر (رابط بوست LinkedIn؛ الكابشن يصير تعليقك). التصويت وإعادة النشر بدون ملفات."],
      npTextPost: ["بوست نص", "ما تحتاج صور أو فيديو: اكتب الكابشن ويصير بوست نص لـ LinkedIn وFacebook. تقدر تخليه تصويت أو إعادة نشر في LinkedIn بالخطوة 2."],
      ns: ["إعدادات المنصات", "LinkedIn: بوست عادي أو تصويت أو إعادة نشر. Facebook: بوست عادي أو ريل أو ستوري، عنوان الريل، أول تعليق، حفظه كمسودة في فيسبوك، وأي صفحة. TikTok: منو يشوفه، التعليقات/الدويت/الستيتش، علامة الترويج، علامة الذكاء الاصطناعي، إرساله كمسودة، وموافقة TikTok المطلوبة (تنطلب مرة ثانية بعد أي تغيير). Snapchat: ستوري، ستوري محفوظة، أو سبوتلايت."],
      ibxPost: ["البوست", "البوست اللي عليه التعليق. اضغط عشان تفتحه في Instagram."],
      ibxGift: ["هدية هالبوست", "رسالة الكلمة اللي مسويها لهالبوست. «أرسل الهدية» يرسلها لهالشخص الحين، كرسالة خاصة."],
      cpBtn: ["انسخ هالبوست", "ينسخه عشان تلصقه على يوم ثاني في الخطة. نفس الملفات والمنصات والحسابات والإعدادات؛ وأنت تختار الوقت."],
      clipBar: ["بوست منسوخ", "اضغط يوم (أو أشّر عليه واضغط Ctrl+V) واختار «الصق هني». ✕ تنسى النسخة."],
      accTargets: ["انشر على هالحسابات", "يبين لما يكون للمنصة أكثر من حساب في Zernio. علّم كل حساب ينزل عليه البوست؛ ينحفظ على طول ويبين في التغييرات (تقدر ترجعه من هناك)."],
      nwBtn: ["شغّل أو طفّ المنصات", "شغّل أو طفّ كل منصة (أو حساب) لهالبوست. المجدول يتغيّر في Zernio بعد ما تكتب edit؛ والمنشور تقدر تشيله من منصة إذا تسمح."],
      viewBtn: ["شوف البوست كامل", "يفتحه هني: كل شرائح الكاروسيل، أو الفيديو كامل بالصوت، أو الـPDF، مع ملء الشاشة."],
      netStack: ["منصات هالبوست", "أيقونة أول منصة؛ و+N يعني بينزل على N منصات ثانية بعد. اضغط عشان تشوف كل منصة: الحساب والحالة والوقت والرابط وأي خطأ."],
      postBatch: ["جدولة جماعية", "اختار كذا بوست وجدولهم مرة وحدة (نفس النافذة اللي في الخطة والمنشورات)."],
      ibxTz: ["الوقت حسب…", "يعرض وقت كل تعليق على الساعة اللي تختارها: دولتك (الافتراضي)، أو دولة فيها جمهورك، أو ساعة هالجهاز، أو أي منطقة زمنية. ينحفظ على هالجهاز."],
      ibxWhen: ["متى علّق", "اليوم والساعة حسب الوقت المختار فوق، وبعدها من متى. مرّر الماوس عشان تشوف التاريخ كامل والمنطقة الزمنية."],
      ibxReplyTo: ["رد داخل تعليق", "هالشخص رد تحت تعليق ثاني، وغالباً تحت ردك أنت. السطر يقول على منو رد وشنو كان مكتوب بالتعليق؛ اضغط عليه عشان تقراه كامل. الرد والهدية والتصنيفات والإخفاء والحذف مثل أي تعليق."],
      ibxMore: ["أحدث 2,000 تعليق", "كل تعليقات البوست تنقرا، لحد 2,000. هالبوست عليه أكثر، فالأقدم ما يطلع هني. وهي موجودة على البوست مثل ما هي."],
      ibxShowMore: ["اعرض تعليقات أكثر", "القائمة تعرض 40 تعليق كل مرة عشان الصفحة تظل سريعة. اضغط الزر عشان تطلع الـ40 اللي بعدها، كل ما احتجت. الأرقام اللي فوق دايماً تحسب كل التعليقات. وإذا غيّرت الفلتر أو التصنيف ترجع تبدأ من 40."],
      accPick: ["حسابات هالمنصة", "حساباتك على هالمنصة في Zernio. «كل الحسابات» يجمعهم؛ واختار حساب عشان تشوف لوحته. ☆ تثبّت الحساب فوق. ولما تكثر الحسابات يطلع مربع بحث."],
      netAdd: ["اربط حساب", "ضيف منصة أو حساب ثاني. يفتح تسجيل الدخول من Zernio لهالمنصة؛ ويبين هني بعد ما ينربط."],
      accLimit: ["حد الحسابات في Zernio", "Zernio يربط عدد معيّن من الحسابات بس لين ما تضيف طريقة دفع بحسابك فيه. «ليش؟» يوريك شلون ترفعه. هذا شرط Zernio مو شرط اللوحة."],
      accLimOpen: ["افتح Zernio", "يفتح zernio.com بتبويب جديد. سجّل دخول، روح Billing وأضف طريقة دفع؛ بعدين ارجع واضغط جرّب مرة ثانية."],
      accLimRetry: ["جرّب مرة ثانية", "يطلب من Zernio صفحة الدخول مرة ثانية. يشتغل بعد ما تضيف طريقة الدفع في Zernio."],
      accTable: ["الحسابات جنب بعض", "متابعين كل حساب وتغيّره وبوستاته ونسبة تفاعله وتفاعلاته بآخر 30 يوم. اضغط عمود عشان ترتّب، وصف عشان تفتح الحساب."],
      netTabs: ["لوحة لكل منصة", "«كل المنصات» تعرض الملخص. اختار منصة عشان تشوف متابعينها وهدفها وآخر 30 يوم وأفضل أوقاتها وإيقاع نشرك وأفضل بوستاتها."],
      netKpis: ["آخر 30 يوم", "من بوستات هالمنصة وعدد متابعينها، مقارنة بالـ30 يوم اللي قبلها (النسبة تحت). التفاعلات = لايكات + تعليقات + مشاركات + حفظ."],
      netGoal: ["هدف هالمنصة", "كل منصة لها هدف متابعين خاص فيها. حطه أو غيّره من هني."],
      netBest: ["أفضل الأوقات على هالمنصة", "من بوستاتك السابقة على هالمنصة: الفرق عن متوسطك، وعدد البوستات، ومستوى الثقة."],
      netRhythm: ["إيقاع النشر", "كم بوست نشرت كل أسبوع (آخر 8 أسابيع). مرّر على العمود عشان تشوف تفاعلات هالأسبوع."],
      ibxDraftAll: ["خل PIX يكتب الردود", "PIX يكتب رد بأسلوبك لكل تعليق ينتظر. ما ينرسل شي: كل مسودة تنتظر على تعليقها لين تضغط «استخدمها» وبعدين «أرسل الرد»."],
      ibxSendAll: ["أرسل كل المسودات", "ينشر كل مسودة كرد عام تحت تعليقها. تشوف القائمة كاملة أول وتضغط «انشر» عشان تأكد."],
      ibxDraft: ["مسودة PIX", "رد عام مقترح. «استخدمها» يفتح خانة الرد بهالنص (عدّله إذا تبي)، وبعدين «أرسل الرد» ينشره. «لا، شكراً» يشيلها."],
      funnel: ["مسار الهدية", "أرقام Zernio لهالأتمتة: علّق بالكلمة ← وصلته «تابع أول» ← تابع وضغط ← وصلته الهدية ← فتح الرابط. النسبة = من كل اللي علّقوا بالكلمة."],
      folFresh: ["متى تحدّث عدد المتابعين", "Zernio يحدّث عدد المتابعين تقريباً مرة باليوم، فالمتابع الجديد ممكن ياخذ لين يوم عشان يبين هني."],
      ibxLab: ["التصنيفات", "تصنيفاتك (سؤال، عميل، سبام…)، محفوظة على هالجهاز بس. فلتر فيها من فوق."],
      ibxActs: ["رد عليه", "رد: جواب عام تحت التعليق. أرسل الهدية: رسالة خاصة (وحدة لكل تعليق، خلال 7 أيام). اخفِ: تشوفه أنت وهو بس. احذف: ينشال نهائياً (اكتب delete)."],
      automations: ["رسائل تلقائية", "هدايا الكلمات بالخاص وأسئلة البداية."],
      jobs: ["الشغل بالخلفية", "شنو قاعد يشتغل الحين (الصور، النشر، رفع الملفات، تحديث Zernio، PIX يكتب لك) ووين وصل كل واحد. اضغط تشوف القائمة."],
      image: ["سوّ صورة", "طريقتين: OpenAI يرسم صورة (صور ورسومات)، أو PIX يصممها بالكود (كتابة، سلايدات كاروسيل، اقتباسات، رسوم بيانية). وتقدر تعدّل أي صورة بتعليم الأماكن اللي تتغيّر. ما ينشر شي لين تضيفها لبوست."],
      imgEngine: ["OpenAI ولا PIX", "صورة OpenAI: gpt-image يرسم صور ورسومات (يستهلك رصيد OpenAI). PIX يصممها: Claude Code يكتب التصميم بـHTML وينرسم بنفس مقاس البوست وبهويتك. ببلاش، وممتاز للسلايدات اللي فيها كتابة. لازم Claude Code يكون مفتوح."],
      imgNewModel: ["موديل جديد من OpenAI", "OpenAI نزّل موديل صور جديد من آخر مرة. جرّبه مرة، أو خله الافتراضي، أو سكّر التنبيه. القائمة تنفحص بروحها مرة باليوم."],
      imgModelCheck: ["قائمة الموديلات", "قائمة موديلات الصور من OpenAI تتحدث بروحها مرة باليوم لما تفتح هالنافذة. «افحص الحين» يسأل OpenAI على طول."],
      clChange: ["خل PIX يعدّلها", "PIX يعدّل تصميمه نفسه (ملف الـHTML محفوظ)، فالكتابة والترتيب يظلون واضحين. قول شنو يتغيّر."],
      ticker: ["أرقامك", "شريط حي لنتايجك من Zernio: المتابعين، الأيام المتواصلة، الوصول والتفاعل والمتابعين الجدد بآخر 7 أيام، تقييم البوست وأفضل وقت. وقّف عليه بالماوس عشان يوقف، واضغط أي رقم عشان تروح مكانه. ولا رقم هني تقديري."],
      imgDrop: ["صور مرشدة", "اسحب أو الصق أو اختار صور. الصورة الجديدة تمشي عليها: الأسلوب، الأشخاص، المنتجات، التصميم."],
      imgModel: ["موديل الصور", "أي موديل من OpenAI يرسم الصورة. اللي عليه ★ هو الافتراضي (الإعدادات ← المفاتيح ← OpenAI)."],
      keys: ["مفاتيح API", "محفوظة بس في ملف ‎.env‎ بهالمجلد، وأنت بس تقدر تقراه. ما تنعرض كاملة وما تروح للمحادثة."],
      lang: ["اللغة", "بدّل بين العربي والإنجليزي."], clock: ["صيغة الوقت", "12 ساعة أو 24 ساعة."],
      theme: ["المظهر", "فاتح أو داكن."], version: ["الإصدار", "نسخة السكل المثبتة ووقت البِلد (يتحدّث بروحه مع كل تعديل)."],
      tipsPref: ["الشروحات", "شغّل أو طفّي هالشروحات."],
      miniChat: ["اسأل PIX", "شات صغير عن هالبوست، بمكانه. PIX يعرف أي بوست تقصد ويرد بنفس المربع. اسحبه من عنوانه، وكبّره من الزاوية، وShift+Enter لسطر جديد. أي شي عام يحتاج موافقتك."],
      reschedule: ["أعد الجدولة", "اختار أي يوم وأي دقيقة، أو اختيار سريع (+يوم، +أسبوع، أفضل ساعاتك لهاليوم). من ← إلى يبين التاريخ كامل. بوست Zernio ينتقل بعد ما تكتب move، وينقرا مرة ثانية."],
      planFilter: ["اعرض بس", "كل المنصات، منصة وحدة، أو حساب واحد. الرقم = كم بوست. اختار منصة عشان تطلع حساباتها."],
      dayCard: ["بوست بهاليوم", "نوعه ووقته وحالته ومنصاته. شوفه، غيّر منصاته، أعد جدولته، عدّل الكابشن، خله Trial Reel، انسخه أو ألغِه."],
      trials: ["Trial Reels", "كل ريل انستقرام لسا ما نزل، مع شنو تقول نتايجك وشنو يقول انستقرام. فعّل Trial (لغير المتابعين أول) واختار تلقائي أو يدوي. بوستات Zernio تتغير بعد ما تكتب edit، وتنقرا مرة ثانية."],
      trAskTip: ["اسأل PIX", "PIX يشوف ريلزك اللي تنتظر ونتايجك، ويقولك أي وحدة تجربها كـTrial Reel وليش. ما يتغير شي إلا إذا قلت."],
      netAudience: ["الجمهور", "وين متابعين هالحساب: الدول والمدن والأعمار والجنس بانستقرام؛ الدول والمدن لصفحات فيسبوك؛ الدولة والمنطقة والمجال والوظيفة والمستوى لصفحات شركات لينكدإن. لينكدإن الشخصي وتيك توك وسناب ما يشاركونها. تتحدث كل 6 ساعات."],
      trialCard: ["Trial Reel", "اعرض هالريل لغير المتابعين أول. بعد التجربة: تلقائي ينشره لمتابعينك إذا أدّى زين؛ يدوي تنشره أنت من تطبيق انستقرام. ينختار بس وقت النشر."],
      trialPref: ["الريلز الجديدة كـ Trial", "هل كل ريل جديد يبدأ كـ Trial Reel، وشنو يصير بعد التجربة. تقدر تغيّره لكل ريل من إعدادات المنصات."],
      cbPref: ["وضع عمى الألوان", "ألوان أوضح لعمى الأحمر والأخضر والأزرق والأصفر، مع أشكال وعلامات عشان ما تعتمد أي حالة على اللون بس."],
      viewer: ["عارض البوست", "البوست كامل: قلّب الكاروسيل (الأسهم ‹ › أو النقاط أو ← →)، شغّل الفيديو كامل بالصوت، أو اقرا الـPDF. زر ملء الشاشة يكبّره."],
      imgView: ["شوفها هني", "تفتح الصورة كبيرة داخل Publish (بدون تبويب جديد). قلّب بالكاروسيل أو النتايج الجديدة أو كل صورك بـ← →، أو عجلة الماوس، أو السحب، أو الصور المصغّرة؛ وEsc يسكّرها."],
      imgProj: ["احفظ كمشروع", "تنسخ الصور بالترتيب بمجلد واحد: مشروع جديد في my-projects، أو مشروع موجود، أو مجلد جديد بأي مكان بجهازك. وملف project.json يحفظ الأوصاف."],
      imgSelect: ["اختار صور", "اختار كذا صورة (ترتيب الضغط = ترتيب الحفظ)، وبعدين احفظها كمشروع، أو كل وحدة بمجلد، أو سوّ منها بوست كاروسيل."],
      imgLoose: ["احفظ كل وحدة بمجلد", "اختار أي مجلد بجهازك؛ كل صورة تنسخ باسمها، بدون مجلد مشروع."],
      imgKind: ["صورة وحدة أو كاروسيل", "صورة وحدة: كذا محاولة لنفس الصورة وتختار الأحلى. كاروسيل: شرائح تمشي مع بعض (نفس الأسلوب وبالترتيب)، جاهزة تصير بوست كاروسيل واحد."],
      imgCountCtl: ["كم وحدة", "١، ٢، ٤ أو أي عدد لين ٢٠. «مثل ما كتبت» ياخذ الرقم اللي بالوصف («٦ شرائح»، «خمس صور»، أو قائمة شريحة ١: … شريحة ٢: …). «المقترح»: PIX يقرر لتصاميمه؛ وفي OpenAI ياخذ رقم الوصف، وإذا ما في ياخذ عدد مناسب للجودة."],
      imgCarPost: ["سوّ بوست كاروسيل", "يفتح بوست جديد وفيه هالشرائح بالترتيب ككاروسيل واحد. تقدر تغيّر الترتيب هناك بالسحب."],
      imgEditBtn: ["عدّل هالصورة", "علّم الأماكن اللي تبيها تتغيّر (دبوس، مربع، تلوين أو تحويط)، اكتب ملاحظة لكل وحدة، وتطلع لك نسخة جديدة. الأصلية ما تتغيّر أبداً."],
      imgEditPc: ["عدّل صورة من جهازك", "اختار أي PNG أو JPG أو WEBP وعدّلها بنفس الطريقة: علّم، اكتب ملاحظات، وسوّ النسخة المعدّلة."],
      imgSaveAs: ["احفظ باسم…", "تنفتح نافذة الحفظ بجهازك: اختار أي مجلد وأي اسم."],
      imgFolder: ["احفظ بمجلد / أضفها للبوست", "إذا في مسودة مفتوحة، الصورة تنضاف لها. غير جذي تنفتح نافذة المجلدات وتختار وين تروح."],
      imgToNP: ["أضفها للبوست الجديد", "تحط الصورة بالبوست الجديد اللي كنت تسويه وترجعك له."],
      npCreateImg: ["سوّ صورة", "اوصف صورة، OpenAI يرسمها، واضغط «أضفها للبوست الجديد» عشان تستخدمها هني."],
      annTools: ["أدوات التعليم", "دبوس / مربع: اضغط لدبوس، اسحب لمربع. لوّن: لوّن على المكان بالضبط (S، M، L). حوّط: ارسم دايرة حول الشي."],
      annStage: ["صورتك", "علّم عليها بالأداة اللي فوق. كل علامة ياخذ رقم وملاحظة خاصة فيه. اضغط الرقم عشان تروح لملاحظته."],
      annList: ["ملاحظة لكل علامة", "قول شنو يتغيّر عند كل علامة. × تشيل العلامة. Ctrl+Enter يسوي التعديل."],
      annMask: ["غيّر بس الأماكن المحددة", "شغّال: OpenAI يغيّر بس علاماتك، واللوحة تلصق هالأماكن بس على الأصلية، فكل شي ثاني يبقى نفسه بالضبط. طافي: ممكن تنرسم الصورة كلها من جديد."],
      annFs: ["ملء الشاشة", "الصورة كبيرة على جنب وملاحظاتك على الجنب الثاني. Esc أو «اطلع من ملء الشاشة» يرجعك."],
      annResult: ["النسخة المعدّلة", "النتيجة، محفوظة في صوري. عدّلها مرة ثانية، احفظها وين ما تبي، أو أضفها لبوست."],
      ibAll: ["اختيار", "علّم على الأفكار عشان تحذف أو تحفظ أكثر من وحدة مرة وحدة. هالمربع يختار الكل أو يلغي."],
      ibPick: ["اختار هالفكرة", "علّم عليها عشان تدخل بالحذف أو الحفظ."],
      ibDel: ["احذف المختار", "يشيل الأفكار المعلّمة. «تراجع» يرجعها؛ وتظل محفوظة في ‎.bps/trash‎."],
      ibMd: ["احفظ كمستند", "ملف Markdown مقروء للأفكار المختارة (أو كلها)، ينحفظ وين ما تختار."],
      ibJson: ["احفظ نسخة احتياطية", "نسخة ‎.json‎ للأفكار المختارة (أو كلها). رجّعها أي وقت من «حمّل أفكار من ملف»."],
      ibAdd: ["أضف فكرة", "اكتب فكرتك: العنوان، الافتتاحية، المخطط، الدعوة، الهاشتاقات، الوقت."],
      ibLoad: ["حمّل أفكار من ملف", "حمّل نسخة ‎.json‎. الأفكار الموجودة أصلاً تنتجاهل."],
      ibClear: ["امسح الكل", "يحذف كل الأفكار. تقدر تتراجع على طول."],
      ibUndo: ["تراجع", "يرجّع الأفكار اللي حذفتها الحين، بنفس أماكنها."],
      ibEditOne: ["عدّل هالفكرة", "غيّر أي جزء: العنوان، الافتتاحية، ليش، المخطط، الدعوة، الهاشتاقات، الوقت."],
      npTrack: ["بوست جديد بـ4 خطوات", "1 الملفات والكابشن ← 2 افحص وحسّن ← 3 الوقت ← 4 راجع وجدول. سكّر أي وقت: المسودة محفوظة في تبويب البوست."],
      npChecks: ["شنو يحتاج تصليح", "الأحمر يمنع الجدولة، والبرتقالي نصيحة. اطلب من PIX يصلّح وحدة: اقتراحه يطلع هني قبل/بعد، وتختار استخدمه أو عدّل أو لا شكراً."],
      npCapEdit: ["الكابشن مالك", "عدّله بنفسك واضغط «احفظ وافحص من جديد»: التقييم والفحوصات تتحدث على طول."],
      npSlots: ["أفضل أوقاتك", "أقرب تاريخ لكل وقت من أفضل أوقاتك، من نتايجك. أو اختار أي يوم ودقيقة تحت، أو انشره أول ما تأكد."],
      npSug: ["اقتراح PIX", "قبل وبعد، مع تغيّر التقييم. استخدمه، عدّله أول، أو قول لا شكراً."],
      noteState: ["وين وصل PIX", "ينتظر ← وصلت PIX ← قاعد يشتغل (مع الخطوة الحالية) ← خلصت أو ما قدر. جواب PIX يطلع تحت ملاحظتك على طول."],
      gsSentence: ["الهدية بجملة وحدة", "شنو بيصير بالضبط، ويتحدث وأنت تكتب."],
      gsStory: ["شنو بيشوفون الناس", "المشاهد بالترتيب: تعليقهم، ردك العام، خطوة المتابعة، ورسالتك بالخاص مع الزر. تتغيّر وأنت تكتب."],
      gsWhen: ["متى تبدأ", "ما يشتغل شي لين البوست ينزل بموافقتك (go). على Instagram بس."],
      gsGate: ["رسايل المتابعة أول", "شنو يوصل اللي ما يتابعونك أول، والزر اللي يضغطونه بعد ما يتابعون، والرسالة إذا ضغطوا بدري."],
      calViews: ["شهر · أسبوع · يوم", "الأسبوع واليوم يعرضون الساعات: أفضل ساعاتك مظللة، والخط الأحمر هو الحين. اضغط اسم اليوم عشان تفتحه."],
      tgCol: ["خطط وقت", "اضغط أو اسحب على وقت فاضي (كل 15 دقيقة) عشان تحط مسودة فيه، أو تبدأ بوست جديد لهالوقت، أو تخلي PIX يكتب واحد من فكرة."],
      tgEv: ["بوست", "اضغط عشان تشوفه أو تنقله أو تعدّل الكابشن أو تلغيه. اسحبه لوقت ثاني عشان تنقله: بوستات Zernio تطلب تكتب move؛ والمسودات تنتقل على طول. المنشور ما يتغيّر."],
      bell: ["النشاط", "كل ملاحظة وطلب أرسلته لـPIX، وين وصل (ينتظر، يشتغل، خلصت، ما قدر) والنتيجة. الرقم يعد النتايج الجديدة."],
      updateBanner: ["طلعت نسخة جديدة", "200bps Publish يشيّك على GitHub مرة باليوم (وما ينرسل شي عنك). لما تطلع نسخة أحدث، هالبطاقة تعطيك الأمر بالضبط حسب طريقة تثبيتك: انسخه في Claude Code وبعدها /reload-plugins. «بعدين» تخفيها لين النسخة اللي بعدها. تقدر تطفي الفحص من الإعدادات ← التفضيلات."],
      upPref: ["دوّر على نسخة جديدة", "شغّال: مرة باليوم اللوحة تقرا ملف صغير على GitHub وتقولك إذا طلعت نسخة أحدث. مطفي: ما تسأل أبد. Ctrl+K ← «دوّر على تحديث الحين» يسأل على طول."],
      inBox: ["البوستات الواصلة", "بوستات وصلتك من برامج ثانية (Content OS)، بترتيب وصولها، وكل واحد عليه: جديد، مفتوح الحين، شفته، أو مجدول. افتح أي واحد وراجعه، «البوست اللي بعده» تمشي عليهم واحد واحد، و«جدول الكل» يرسلهم كلهم بأوقاتهم بكتابة go مرة وحدة. الرقم يعد اللي ما انجدلوا للحين."],
      inStrip: ["بوست واصل", "هالبوست جاك من برنامج ثاني. «السابق» و«التالي» تنقلك بين البوستات اللي وصلت، و«كل الواصلة» تفتح القائمة."],
      inAllBtn: ["جدول الكل", "يفتح خطوة النشر في «جدولة مجموعة» بكل بوست واصل عنده وقت، على وقته. تراجع القائمة وتكتب go مرة وحدة. اللي بدون وقت (أو فيه شي يبي تصليح) ينتظر: افتحه أول."],
      inClearBtn: ["شيله من القائمة", "يشيل البوست من هالقائمة بس. البوست نفسه يبقى في البوستات (أو في Zernio إذا كان مجدول)."],
      notice: ["PIX خلّص", "يطلع لما PIX يخلّص وحدة من ملاحظاتك، مع النتيجة. واللوحة تتحدث بروحها عشان تشوف التغيير. «شوف» يفتح المحادثة."],
      readiness: ["الجاهزية", "شنو جاهز: Python والتوقيت وffprobe وكروم ومفتاحك وZernio والإضافات. كل مشكلة معاها حلها، مع أمر التنصيب لنظامك (ويندوز أو ماك أو لينكس)."],
      accounts: ["الحسابات المربوطة", "حسابات Instagram وLinkedIn اللي تنزل عليها البوستات."],
      bsteps: ["ثلاث خطوات", "اختار البوستات ← حدد الأوقات ← نشر. ما ينرسل شي قبل ما تكتب go."],
      bbrowse: ["تصفح…", "يفتح نافذة المجلدات بجهازك. اختار مجلد بوست، أو كم واحد، أو مجلد فيه بوستات كثيرة."],
      bexp: ["متصفح المجلدات", "قائمة مجلدات بسيطة داخل اللوحة. علّم على المجلدات واضغط أضف."],
      bcard: ["مجلد بوست", "اضغط عشان تختاره أو تشيله. الباهت = انرسل قبل."],
      bstart: ["البداية", "أول يوم ممكن تنزل فيه البوستات."],
      brhythm: ["كم مرة", "كل يوم، كل يومين، أو بس بالأيام اللي تختارها."],
      bmode: ["الوقت", "«أفضل أوقاتي» ياخذ أفضل ساعة لكل يوم من بياناتك. «نفس الوقت» ساعة وحدة تختارها."],
      bskip: ["تجاهل الأيام المشغولة", "الأيام اللي فيها بوست مجدول أو منشور تظل فاضية."],
      brow: ["الترتيب", "اسحب ⋮⋮ (أو ↑↓) عشان تغيّر أي بوست ينزل أول. الأوقات تظل بالترتيب."],
      bwhen: ["وقت هالبوست", "عدّله مباشرة. السطر تحت يقول ليش انختار هالوقت."],
      bgo: ["التأكيد", "اكتب go عشان تجدول هالقائمة بالضبط."],
      bblocked: ["ما ينفع ينجدول للحين", "صلّحها أول (PIX يقدر يساعد)، أو شيلها من المجموعة."],
      tgBtn: ["خلّه ريل عادي", "يوريك الطريقتين الحقيقيتين: تنشره بنفسك من انستقرام، أو تنشره مرة ثانية من هني كريل عادي. ولا تطبيق يقدر يحوّل Trial Reel نازل."],
      tgWay: ["طريقتين", "1: افتح الريل بانستقرام وانشره هناك (يحتفظ بمشاهداته ولايكاته). 2: انشر نفس الفيديو مرة ثانية كريل عادي بوقت تختاره (بوست جديد؛ والتجريبي يظل مثل ما هو)."],
      trLive: ["الـTrial Reels النازلة", "كل Trial Reel نازل الحين: كم يوم صار له تجريبي وكم مشاهدة. بعد فترة التجربة انستقرام يقرر بروحه (تلقائي) أو ينتظرك (يدوي)."],
      stBtn: ["انشره كستوري", "يرسل صورة أو فيديو هالبوست كستوري بانستقرام أو فيسبوك: مع البوست، أو بوقت تختاره، أو الحين. تعلّم السلايدات وتكتب go."],
      stGrid: ["سلايدات الستوري", "كل سلايد معلّم يصير ستوري بروحه، بالترتيب، وبينهم دقيقة. الكفر معلّم جاهز."],
      stWhen: ["متى", "مع البوست: 5 دقايق بعد ما ينزل. اختار وقت: أي وقت بعدين. الحين: فوراً."],
      igFormat: ["بوست أو ستوري", "ستوري: صورة أو فيديو واحد لمدة 24 ساعة، بدون كابشن ولا أول تعليق ولا هدية بالخاص. الستيكرات والروابط تنضاف بس من تطبيق انستقرام."],
      jobLow: ["مهمة بالخلفية", "تشتغل ورا أي شي تضغطه: تنتظر لين يخلص طلبك مع Zernio، وتوقف بروحها إذا عدّت وقتها."],
      dmTab: ["الرسايل", "رسايلك الخاصة بانستقرام وفيسبوك. قرايتها هني ما تحط شي كمقروء."],
      dmSeen: ["علّمها مقروءة", "تشيل علامة «مو مقروءة». والشخص يشوف «Seen» بانستقرام، عشان جذي ما تصير إلا إذا ضغطتها."],
      dmSend: ["أرسل", "يرسل هالنص بالضبط كرسالة خاصة. ما ينرسل شي بدون هالضغطة. و Ctrl+Enter يشتغل بعد."],
      dmAsk: ["خل PIX يكتب رد", "PIX يقرا آخر رسايل هالمحادثة ويحط مسودة بالمربع. أنت تعدّلها وترسلها بنفسك."],
      dmWin: ["مدة الرد", "انستقرام يسمح بالرد 24 ساعة بعد آخر رسالة منهم، ولين 7 أيام إذا كتبته بيدك. بعدها لازم يراسلونك أول."],
      dmOnly: ["مو مقروءة", "يعرض بس المحادثات اللي الطرف الثاني كتب فيها آخر شي. والرقم هو رسايله من بعد آخر رسالة منك، فالمحادثة اللي رديت عليها بانستقرام ما تنحسب. وفتح المحادثة يشيل رقمها هني؛ والطرف الثاني ما يشوف «شوهدت» من هالشي."],
      dmDot: ["قاعد يشيّك", "اللوحة قاعدة تشوف منو كتب آخر شي بهالمحادثة. الرقم يطلع بعد شوي."],
      pfTab: ["البروفايل", "حسابك مثل ما يشوفونه الناس: كل بوست نازل، الأحدث أول، مع اللايكات والتعليقات. اضغط بوست عشان تقرا تعليقاته وترد."],
      pfRefresh: ["اقرا مرة ثانية", "يقرا هالصفحة من المنصة مرة ثانية الحين. غير جذي الصفحة تنحفظ 5 دقايق."],
      pfTile: ["بوست", "اضغط عشان تفتحه: الصورة أو الفيديو، الكابشن، الأرقام، وتعليقاته كمحادثة."],
      ppSend: ["علّق / ارسل الرد", "ينزّل هالنص بالضبط بشكل عام باسم حسابك. ما ينرسل شي بدون هالضغطة. و Ctrl+Enter يشتغل بعد."],
      ppLike: ["لايك", "يسوي لايك باسم حسابك. انستقرام يسمح بهالشي بس للحسابات المربوطة عن طريق Facebook Login؛ وإذا حسابك مو جذي، القلوب تختفي ورسالة تقول ليش."],
      ixTab: ["التفاعلات", "قائمة وحدة بكل اللي سووه الناس، الأحدث أول: تعليقات، ردود، رسايل تنتظرك، ومنشن. تنقرا بس لما تفتحها أو تضغط «شيّك الحين»."],
      ixCheck: ["شيّك الحين", "يقرا عدد تعليقات بوستاتك وأحدث الرسايل والمنشن الحين (كم طلب، كم ثانية). وما في شي هني يشيّك بالخلفية."],
      hfFold: ["الهيدر", "كبير بأول زيارة باليوم، وبعدها شريط رفيع: منحنى نموك، شنو يحتاجك، بوستك الجاي (اضغطه يوديك لـاليوم) وأرقامك الحية، فشغلك يبدأ من فوق. ⌃ تطويه، و⌄ تفتحه؛ وإذا فتحته يبقى مفتوح لين ما تطويه."],
      tabToday: ["اليوم", "ابدأ من هني: كل شي يحتاجك الحين (بوست فشل، مسودة مو بـZernio، تعليقات ورسايل تنتظر، ريلز تجريبية صار لها ٣ أيام، بوستات وصلت)، وبعدها السبعة أيام الجاية. اضغط 1."],
      tdyNeeds: ["يحتاجك", "الأهم أول. كل سطر فيه زر واحد يوديك له على طول. وإذا ما في شي يحتاجك، يقول كل شي تمام."],
      tdyUp: ["الجاي", "السبعة أيام الجاية على ساعة جهازك: كل بوست بوقته ونوعه ومنصاته. اضغط عليه عشان تفتحه. واليوم اللي ما فيه بوست يبين «خطط بوست»."],
      tdyNums: ["أرقامك (احترافي)", "متابعينك الحين، والوصول والتفاعل والمتابعين الجدد لآخر سبعة أيام مع التغيير عن السبعة اللي قبلها، والهدايا اللي انرسلت بالخاص وكم واحد فتح الرابط. اضغط وحدة تروح للنمو (أو المهتمين)."],
      tdyBest: ["أحسن ساعة (احترافي)", "أحسن ساعة لهاليوم من الأسبوع من نتايجك: قد إيش أحسن من معدلك، وعلى كم بوست (n). تطلع بس إذا أحسن من معدلك وعلى بوستات كافية."],
      tdyFree: ["أيام فاضية", "أيام السبعة الجاية اللي ما فيها بوست. اضغط واحد عشان تخطط له بوست."],
      tdyProHint: ["شنو يزيد الاحترافي", "الاحترافي يبين نفس اليوم ومعاه أرقامك، وأحسن ساعة لكل يوم فاضي، وتنبيه للأيام الفاضية، والريلز التجريبية وكل الأدوات. وترجع متى ما تبي."],
      tdyPlan: ["خطط بوست", "يفتح هاليوم: حط مسودتك المفتوحة فيه، أو ابدأ بوست جديد له، أو خل PIX يكتب واحد من فكرة."],
      tdyQuick: ["ابدأ شي", "البدايات اليومية بمكان واحد: بوست جديد، دفعة، صورة، رسالة لـPIX، أو أشّر على شي بالصفحة."],
      tdyMode: ["بسيط أو احترافي", "البسيط يبين الأدوات اليومية ويخفي المتقدمة (اختبار الهوك، إعادة النشر، الستوري من بوست، الريلز التجريبية، عرض البروفايل، التفاعلات، قائمة التغييرات، النمو لكل منصة، الجمهور، رقم البناء). الاحترافي يبين كل شي. ولا شي ينطفي؛ بدّل متى ما تبي."],
      ldTab: ["المهتمين", "كل اللي طلبوا وحدة من هداياك بالخاص: منو وصلته، منو يتابعك، ومنو فتح الرابط. نزّلهم كملف CSV. كل شي يبقى على جهازك."],
      ldSeg: ["فلتر الناس", "الكل، وصلتهم الهدية، فتحوا الرابط (زر الرابط اللي يتتبعه Zernio)، يتابعونك (بس إذا انستقرام أو Zernio قالوا)، أو للحين لا (طلبنا يتابعون أول، فشل، أو ما انرسل)."],
      ldGift: ["أي هدية", "اعرض ناس هدية وحدة بس (أتمتة رسائل وحدة)."],
      ldCsv: ["نزّل CSV", "يحفظ الناس اللي تشوفهم الحين (الفلتر والهدية والبحث) كجدول: اليوزر، رابط البروفايل، الحالة، يتابع، فتح الرابط، الهدايا، الكلمات، أول وآخر مرة. الأسماء العربية تطلع صح بالإكسل."],
      ldRead: ["اقرا من جديد", "يطلب من Zernio كل قوائم الهدايا الحين. القوائم اللي ما تغيّرت ما تنقرا مرة ثانية، فيخلص بسرعة."],
      ldRow: ["شخص واحد", "حالته، إذا يتابعك وفتح الرابط، الكلمات اللي علّق فيها وأي هدايا. «البروفايل ↗» يفتحه بانستقرام."],
      ppTab: ["المتفاعلين", "كل واحد ترك أثر بحسابك: تعليقات، ردود، طلبات هدايا، محادثات بالخاص ومنشن، ومعاه الـ ID مال انستقرام والبوستات اللي تفاعل وياها. انستقرام ما يعطي اسم أي أحد بس شاف."],
      ppWatch: ["شنو يشوفون الناس", "مشاهدات كل بوست (عدد من انستقرام) وجنبه كم واحد من اللي شافوه تعرفه بالاسم لأنه تفاعل. اضغط بوست وتطلع أسماءهم؛ اضغطه مرة ثانية للكل."],
      ppSeg: ["منو تعرض", "الكل · على بوستين أو أكثر (رجعوا لك) · جداد هالأسبوع (أول مرة بآخر 7 أيام) · يتابعونك (بس إذا انستقرام أو Zernio قالوا) · بالخاص (فيه محادثة) · طلبوا هدية."],
      ppRow: ["شخص واحد", "اليوزر، الاسم والـ ID مال انستقرام، شنو سوّى (تعليقات، ردود، هدية، محادثة بالخاص، منشن)، إذا يتابعك لما ينعرف، والبوستات اللي تفاعل وياها (×n = كم مرة). اضغط الصف وتشوف كل شي سوّاه."],
      ppId: ["ID انستقرام", "الرقم اللي يعطيه انستقرام لحسابك عن هالشخص. يبقى نفسه حتى لو غيّر اليوزر، فتعرفه دايم. ⧉ ينسخه."],
      ppRead: ["اقرا من جديد", "يسوي التحديث الخفيف (البوستات، التعليقات اليديدة، قوائم الهدايا) وبعدها يرتب القائمة. فتح القائمة ما يسأل Zernio شي يديد."],
      ppCsv: ["نزّل CSV", "يحفظ الصفوف اللي تشوفها بالضبط كجدول: اليوزر، رابط البروفايل، الاسم، ID انستقرام، المتابعة، الأعداد، أول وآخر ظهور، وروابط البوستات. يبقى على جهازك."],
      pkDock: ["PIX", "اضغط (أو N) عشان تكتب لـPIX. واسحب من PIX لأي شي بالصفحة عشان تأشّر عليه: خط يلحق الماوس، فكّه على الشي اللي تقصده وقول شنو لازم يتغيّر."],
      pkPoint: ["أشّر على شي", "اضغطه، وبعدين اضغط أي شي بالصفحة (Esc يلغي). يطلع مربع صغير جنبه: اكتب شنو لازم يتغيّر، ويوصل PIX رسالتك مع الشي اللي أشّرت عليه بالضبط."],
      pkBox: ["أشّر وصلّح", "رسالتك توصل PIX مع الشي اللي أشّرت عليه: اسمه، الكارت، التبويب، ومكانه بالصفحة، فما تحتاج توصفه."],
      cancelBtn: ["إلغاء", "المجدول: ينشال من Zernio وما ينزل (والمسودة تظل). المنشور: ينشال إذا المنصة تسمح؛ بوستات Instagram تنحذف من تطبيق Instagram. تكتب cancel للتأكيد."],
    },
  };
  // where each tip applies (first match wins, most specific first)
  const HELP_MAP = [
    ["#heroFold, .hero-mini, #heroNote", "hfFold"], [".tdy-nums", "tdyNums"], [".tdy-best", "tdyBest"], [".tdy-free", "tdyFree"], [".tdy-prohint", "tdyProHint"], [".tab[data-view=today]", "tabToday"], [".tdy-needs", "tdyNeeds"], [".tdy-plan", "tdyPlan"], [".tdy-up", "tdyUp"], [".tdy-point", "pkPoint"], [".tdy-quick", "tdyQuick"], [".tdy-mode, .mode-pref", "tdyMode"],
    [".pp-tab", "ppTab"], [".pp-watch", "ppWatch"], [".pp-seg", "ppSeg"], [".pp-idline", "ppId"], [".pp-csv", "ppCsv"], [".pp-read", "ppRead"], [".pp-row", "ppRow"], [".ld-tab", "ldTab"], [".ld-seg", "ldSeg"], [".ld-gift", "ldGift"], [".ld-csv", "ldCsv"], [".ld-read", "ldRead"], [".ld-row", "ldRow"], [".pk-box", "pkBox"], ["#noteFab", "pkDock"],
    [".tg-btn", "tgBtn"], [".tg-way", "tgWay"], [".tr-live", "trLive"], [".st-btn", "stBtn"], [".st-grid", "stGrid"], [".st-when", "stWhen"], [".ig-format", "igFormat"], [".job-low", "jobLow"],
    [".dm-seen", "dmSeen"], [".dm-send", "dmSend"], [".dm-ask", "dmAsk"], [".dm-win", "dmWin"], [".dm-only", "dmOnly"], [".dm-tab", "dmTab"], [".dm-dot", "dmDot"],
    [".zview-profile", "pfTab"], [".pf-refresh", "pfRefresh"], [".pf-tile", "pfTile"], [".pp-send", "ppSend"], [".pp-like, .pp-like-post", "ppLike"], [".ix-tab", "ixTab"], [".ix-check", "ixCheck"],
    [".pv-wrap", "viewer"], [".img-edit-btn", "imgEditBtn"], [".img-editpc-btn", "imgEditPc"], [".img-saveas-btn", "imgSaveAs"], [".img-folder-btn", "imgFolder"],
    [".img-open", "imgView"], [".img-proj-btn, .img-proj", "imgProj"], [".img-select-btn, .img-seltile", "imgSelect"], [".img-loose-btn", "imgLoose"], [".img-kind", "imgKind"], [".img-count", "imgCountCtl"], [".img-car-post", "imgCarPost"], [".img-tonp-btn", "imgToNP"], [".np-createimg", "npCreateImg"], [".ann-tools", "annTools"], [".ann-stage", "annStage"], [".ann-list", "annList"],
    [".ann-mask", "annMask"], [".ann-fs", "annFs"], [".ann-result", "annResult"],
    [".ib-all", "ibAll"], [".ib-pick", "ibPick"], [".ib-del", "ibDel"], [".ib-md", "ibMd"], [".ib-json", "ibJson"], [".ib-add", "ibAdd"],
    [".ib-load", "ibLoad"], [".ib-clear", "ibClear"], [".ib-undo", "ibUndo"], [".ib-editone", "ibEditOne"],
    [".rw-ask", "rwAsk"], [".rw-review, .rw-row, .rw-all", "rwReview"], [".ab-open", "abOpen"], [".ab-ask", "abAsk"], [".ab-go, .ab-word", "abGo"], [".ab-check, .ab-table", "abCheck"], [".rc-open", "rcOpen"], [".rc-row", "rcRow"], [".rc-ask", "rcAsk"], [".rc-go, .rc-word", "rcGo"], [".li-posted", "liPosted"], [".li-pv-main", "liPreviewMain"], [".li-kind", "liKind"], [".np-texthint, .np-typelbl", "npTextPost"], [".ns", "ns"], ["#clipBar", "clipBar"], [".cp-btn, .ev-copy", "cpBtn"], ["#accTargets", "accTargets"], [".nw-btn", "nwBtn"], [".view-btn", "viewBtn"], [".netstack", "netStack"], [".post-batch", "postBatch"], [".ibx-tzwrap", "ibxTz"], [".ibx-when", "ibxWhen"], [".inbox-replyto", "ibxReplyTo"], [".ibx-more", "ibxMore"], [".ibx-showmore", "ibxShowMore"], [".ibx-draftall", "ibxDraftAll"], [".net-menu", "accPick"], [".net-add", "netAdd"], [".acc-lim-open", "accLimOpen"], [".acc-lim-retry", "accLimRetry"], [".acc-limit", "accLimit"], [".acc-table", "accTable"], ["#netTabs", "netTabs"], [".net-kpis", "netKpis"], [".net-goal", "netGoal"], [".net-best", "netBest"], [".net-bars", "netRhythm"], [".ibx-sendall", "ibxSendAll"], [".ibx-draft", "ibxDraft"], [".fn", "funnel"], [".fol-fresh", "folFresh"], [".ibx-post", "ibxPost"], [".ibx-gift", "ibxGift"], [".ibx-lab", "ibxLab"], [".ibx-acts", "ibxActs"], ["#calViews", "calViews"], [".tg-ev", "tgEv"], [".tg-col", "tgCol"], [".gs-sentence", "gsSentence"], [".gs-story", "gsStory"], [".gs-when", "gsWhen"], [".gs-gate", "gsGate"], ["#updateBanner", "updateBanner"], ["#upPrefBtn", "upPref"], ["#inBtn", "inBox"], [".in-strip", "inStrip"], [".in-all", "inAllBtn"], [".in-x", "inClearBtn"], ["#bellBtn", "bell"], [".chat-state", "noteState"], [".notice", "notice"], [".np-track", "npTrack"], [".np-sug", "npSug"], [".np-checks", "npChecks"], [".np-slots", "npSlots"], [".np-cap2", "npCapEdit"],
    [".steps-track .step[data-step]", (n) => "step_" + n.dataset.step], [".checks li.fixable", "fixable"],
    [".cal .ev", "calEv"], [".cal .d.click", "calDay"], [".cal-key", "calKey"], ["#calPrev", "calPrev"], ["#calNext", "calNext"], ["#calToday", "calToday"],
    [".heat-insight, .heat .dl, .heat .h, .heat-legend", "heat"], [".toptimes", "peaks"],
    [".goal-info .btn", "changeGoal"], ["#goalRing, .goal-info", "goal"], ["#streakGrid", "streakGrid"],
    [".bsteps", "bsteps"], [".bbrowse", "bbrowse"], [".bexpbtn, .bexp", "bexp"], [".bcard", "bcard"], [".bctl input[type=date]", "bstart"],
    [".brhythm, .bdays", "brhythm"], [".bmode, .bctl input[type=time]", "bmode"], [".bskip", "bskip"], [".bwhen", "bwhen"], [".bgrip, .bmove", "brow"],
    [".bgo, .bconfirm", "bgo"], [".bblocked", "bblocked"],
    [".cancel-btn", "cancelBtn"], [".ztile, .zrow", "ztile"], [".zview", "zview"], [".zsort", "zsort"], ["#zFilter", "zfilter"], [".add-acc", "connectAcc"], ["#zAccounts .aud-z", "account"],
    ["#zRefresh", "refresh"], ["#zBatch, #batchBtn", "batch"], ["#imgTop, #imgPreview", "image"], [".img-engine", "imgEngine"], [".img-newmodel", "imgNewModel"], [".img-modelcheck", "imgModelCheck"], [".img-cledit-btn", "clChange"], ["#ticker", "ticker"], [".post-to", "postTo"], [".ztile-play, .ztile.has-vid", "zplay"], [".ibx-ignore, .ibx-ignoreall", "ibxIgnore"], [".job-stop, .chat-stop", "jobStop"], [".chat-attach", "chatAttach"], [".heat-read", "heatRead"], [".pass-sum", "passSum"], ["#jobsPill, .jobs-panel", "jobs"], [".img-drop", "imgDrop"], [".img-model", "imgModel"],
    ["#listenPill", "listen"], ["#decisionPill", "decision"], ["#streakPill", "streak"], ["#noteTop, #noteTab", "note"], ["#cmdBtn", "search"],
    ["#drawerBtn", "menu"], [".topbar .brand", "brand"],
    [".tab[data-view=post]", "tabPost"], [".tab[data-view=posts]", "tabPosts"], [".tab[data-view=plan]", "tabPlan"], [".tab[data-view=growth]", "tabGrowth"], [".tab[data-view=inbox]", "tabInbox"],
    [".journey-head", "journey"], ["#mediaStrip", "preview"], ["#platSwitch", "platSwitch"], ["#captionBox", "caption"], ["#checkList", "checks"],
    ["#scoreRing, #tipList", "score"], ["#coverCard", "cover"], ["#planList", "planCard"], ["#bestTime", "bestTime"], ["#changes", "changes"],
    ["#connectCard", "connect"], ["#newPostCard", "newPost"],
    ["#trialDue", "trialDue"], ["#trialRemBtn", "trialRemind"], [".ibx-gotgift", "gotGift"], [".ibx-followq", "followQ"], [".ibx-hidegift", "hideGifted"], [".ibx-hidereplied", "hideReplied"], [".kpi", "kpi"], [".fol-seg", "folSeg"], ["#folChart", "followers"], ["#topPosts", "topPosts"], ["#demo", "audience"], ["#ideas", "ideas"], ["#comments", "comments"], ["#automations", "automations"],
    [".mc-open", "miniChat"], [".rs-btn", "reschedule"], [".plan-filter", "planFilter"], [".daycard", "dayCard"], ["#zTrials, .tr-open", "trials"], [".tr-ask", "trAskTip"], [".plat-for", "platSwitch"], [".net-audience", "netAudience"], [".ig-trial", "trialCard"], [".trial-pref", "trialPref"],
    [".keys-card", "keys"], ["#langBtn", "lang"], ["#h12Btn, #h24Btn", "clock"], ["#themeBtn", "theme"], ["#versionPill", "version"], ["#tipsBtn", "tipsPref"], ["#cbBtn", "cbPref"],
    ["#doctorList", "readiness"], ["#accounts", "accounts"],
  ];
  state.tips = (() => { try { return localStorage.getItem("bps.tips") !== "0"; } catch (e) { return true; } })();
  const tipBox = el("div", { class: "tip", role: "tooltip", id: "tipBox", hidden: true });
  document.body.append(tipBox);
  let tipFor = null, tipTimer = 0;
  function helpOf(node) {
    for (const [sel, key] of HELP_MAP) {
      const n = node.closest && node.closest(sel);
      if (n) { const k = typeof key === "function" ? key(n) : key; const h = (HELP[state.lang] || HELP.en)[k] || HELP.en[k]; if (h) return { n, h }; }
    }
    return null;
  }
  function tipShow(n, h) {
    tipFor = n;
    tipBox.innerHTML = "";
    tipBox.append(el("b", {}, h[0]), h[1] ? el("span", {}, h[1]) : "", n.dataset.tipMore ? el("span", { class: "tip-more", dir: "auto" }, n.dataset.tipMore) : "");
    tipBox.hidden = false; tipBox.classList.remove("in");
    const r = n.getBoundingClientRect(), tw = tipBox.offsetWidth, th = tipBox.offsetHeight, pad = 10;
    let top = r.bottom + 10, below = true;
    if (top + th > innerHeight - pad) { top = r.top - th - 10; below = false; }
    if (top < pad) { top = Math.min(innerHeight - th - pad, Math.max(pad, r.top + 8)); }
    let left = state.lang === "ar" ? r.right - tw : r.left;
    left = Math.max(pad, Math.min(innerWidth - tw - pad, left));
    tipBox.style.top = top + "px"; tipBox.style.left = left + "px";
    tipBox.dataset.side = below ? "below" : "above";
    if (n.hasAttribute("title")) { n.dataset.tipTitle = n.getAttribute("title"); n.removeAttribute("title"); }   // no double tooltip
    requestAnimationFrame(() => tipBox.classList.add("in"));
  }
  function tipHide() {
    clearTimeout(tipTimer); tipTimer = 0;
    if (tipFor && tipFor.dataset.tipTitle) { tipFor.setAttribute("title", tipFor.dataset.tipTitle); delete tipFor.dataset.tipTitle; }
    tipFor = null; tipBox.hidden = true; tipBox.classList.remove("in");
  }
  function tipAt(target) {
    if (!state.tips) return;
    const f = helpOf(target);
    if (!f) { if (tipFor && !tipFor.contains(target)) tipHide(); return; }
    if (f.n === tipFor) return;
    tipHide();
    tipTimer = setTimeout(() => { if (f.n.isConnected) tipShow(f.n, f.h); }, 450);
  }
  document.addEventListener("pointerover", (e) => { if (e.pointerType !== "touch") tipAt(e.target); });
  document.addEventListener("pointerdown", tipHide, true);
  document.addEventListener("focusin", (e) => { if (e.target.matches && e.target.matches(":focus-visible")) tipAt(e.target); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") tipHide(); });
  addEventListener("scroll", tipHide, { passive: true, capture: true });
  document.addEventListener("pointerout", (e) => { if (tipFor && !e.relatedTarget) tipHide(); });

  /* ---------- background (brand v2): the 8pt grid as faint dots. Near the
     cursor the grid lights up in lime, like a reading under a probe; colour
     only, nothing moves. Paused in hidden tabs; static when motion is reduced. ---------- */
  (function bgfx() {
    const cv = $("#bgfx");
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext("2d");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const GAP = 24, R = 200;
    let W = 0, H = 0, dpr = 1, raf = 0;
    const m = { x: -9999, y: -9999, tx: -9999, ty: -9999, on: 0, ton: 0 };
    const light = () => document.documentElement.getAttribute("data-theme") === "light";
    function build() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + "px"; cv.style.height = H + "px";
      cv.style.transform = "";
    }
    function frame() {
      raf = 0;
      m.x += (m.tx - m.x) * .22; m.y += (m.ty - m.y) * .22; m.on += (m.ton - m.on) * .12;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const lt = light(), base = lt ? "8,9,10" : "244,245,242", lime = lt ? "90,117,8" : "204,255,51";
      const oy = -(window.scrollY % GAP);
      for (let y = GAP / 2 + oy; y < H + GAP; y += GAP)
        for (let x = GAP / 2; x < W; x += GAP) {
          const d = Math.hypot(x - m.x, y - m.y), k = Math.max(0, 1 - d / R) * m.on;
          if (k > .01) { ctx.fillStyle = `rgba(${lime},${(.1 + k * .55).toFixed(3)})`; ctx.fillRect(x - 1 - k, y - 1 - k, 2 + 2 * k, 2 + 2 * k); }
          else { ctx.fillStyle = `rgba(${base},.055)`; ctx.fillRect(x - .75, y - .75, 1.5, 1.5); }
        }
      if (!still && (Math.abs(m.tx - m.x) > .5 || Math.abs(m.ty - m.y) > .5 || Math.abs(m.ton - m.on) > .01)) raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };
    addEventListener("pointermove", (e) => { if (still || e.pointerType === "touch") return; m.tx = e.clientX; m.ty = e.clientY; if (!m.ton) { m.x = m.tx; m.y = m.ty; } m.ton = 1; kick(); }, { passive: true });
    document.addEventListener("pointerleave", () => { m.ton = 0; kick(); });
    addEventListener("scroll", kick, { passive: true });
    addEventListener("resize", () => { build(); kick(); });
    document.addEventListener("visibilitychange", kick);
    new MutationObserver(kick).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    build(); kick();
  })();

  /* =====================================================================
     v1.20 life layer: PIX (the 200bps robot) is Claude's face in the
     dashboard; the dock is always there; files can be dropped anywhere;
     everything that runs can be stopped.
     ===================================================================== */
  const DOCK = { att: [], pose: "listen", base: "listen", timer: 0, drawAtts: null };
  // PIX, the 200bps screen mascot, is Claude's face here. Each moment has its own emotion.
  const PIX_MOOD = { listen: "hands", work: "work", away: "sleepy", hover: "wave", talk: "present", point: "point", done: "thumbsup", party: "done",
    think: "think", fail: "shrug", happy: "happy", drop: "wave", upload: "work", uploaded: "clap", idea: "idea", focus: "focused", wow: "surprised" };
  function bips(pose, cls) {
    return el("img", { class: "bips pix " + (cls || ""), src: "assets/pix/" + (PIX_MOOD[pose] || pose) + ".png", alt: "", "aria-hidden": "true", draggable: "false",
      onerror: (e) => { if (!e.target.dataset.fb) { e.target.dataset.fb = "1"; e.target.src = "assets/pix/idle.png"; } } });
  }
  const dockImg = () => $("#noteFab .dock-av");
  // PIX anywhere: a 3D PIX in this element, the flat picture until 3D is ready (or if it can't run)
  function pixHere(cls, mood, opts) {
    const host = el("span", { class: "pixhost " + (cls || ""), "aria-hidden": "true" }, bips(mood, "pix-fb"));
    host.pix = null;
    const go = () => { if (host.pix || !window.PIX3D || !host.isConnected) return; const p3 = window.PIX3D.mount(host, { mood: PIX_MOOD3[mood] || mood, ...(opts || {}) }); if (p3) { host.pix = p3; host.classList.add("is-3d"); } };
    requestAnimationFrame(() => requestAnimationFrame(go));
    if (!window.PIX3D) addEventListener("pix3d-ready", go, { once: true });
    host.mood = (m) => { if (host.pix) host.pix.mood(PIX_MOOD3[m] || m); else { const im = host.querySelector(".pix-fb"); if (im) im.src = "assets/pix/" + (PIX_MOOD[m] || m) + ".png"; } };
    host.play = (steps) => host.pix && host.pix.play(steps.map(([m, ms]) => [PIX_MOOD3[m] || m, ms]));
    return host;
  }
  const PIX_MOOD3 = { focus: "focus", uploaded: "uploaded", upload: "upload" };
  const pixAll = (fn) => { if (DOCK.p3) fn(DOCK.p3); document.querySelectorAll(".pixhost.is-3d").forEach((h) => h.pix && fn(h.pix)); };
  function dockSet(pose) { if (DOCK.p3) DOCK.p3.mood(PIX_MOOD3[pose] || pose); const im = dockImg(); if (im && DOCK.pose !== pose) { DOCK.pose = pose; im.classList.remove("swap"); void im.offsetWidth; im.classList.add("swap"); im.src = "assets/pix/" + (PIX_MOOD[pose] || pose) + ".png"; } }
  function dockPose(pose, ms) { clearTimeout(DOCK.timer); dockSet(pose); if (ms) DOCK.timer = setTimeout(() => dockSet(DOCK.base), ms); }
  function dockPresence(pres) { const b = pres === "listening" ? "listen" : pres === "working" ? "work" : "away"; if (DOCK.base !== b) { DOCK.base = b; if (!DOCK.timer || DOCK.pose === DOCK.base) dockSet(b); } }
  (function buildDock() {
    const fab = $("#noteFab"); if (!fab) return;
    fab.innerHTML = "";
    fab.append(bips("listen", "dock-av"), el("span", { class: "dock-lbl", "data-i18n": "noteFab" }, t("noteFab")), el("kbd", { class: "dock-kbd" }, "N"));
    fab.title = t("dockHint");
    // PIX in 3D (pix3d.js); the flat pictures stay as the fallback
    const host = el("span", { class: "dock-3d", "aria-hidden": "true" }); fab.prepend(host);
    const go3d = () => { if (DOCK.p3 || !window.PIX3D) return; const p3 = window.PIX3D.mount(host); if (p3) { DOCK.p3 = p3; fab.classList.add("has-3d"); p3.mood(DOCK.pose); } };
    if (window.PIX3D) go3d(); else addEventListener("pix3d-ready", go3d, { once: true });
    fab.addEventListener("pointerdown", () => DOCK.p3 && DOCK.p3.react());
    fab.addEventListener("pointerenter", () => { if (!DOCK.p3 && !DOCK.timer) dockSet("hover"); });      // 3D PIX does its own hover tricks
    fab.addEventListener("pointerleave", () => { if (!DOCK.p3 && !DOCK.timer) dockSet(DOCK.base); });
  })();
  // Claude's replies: PIX says them in a small bubble by the dock (questions still open a window)
  function dockSay(m) {
    document.querySelectorAll(".dock-say").forEach((x) => x.remove());
    const txt = String(m.text || "");
    const close = () => { b.classList.add("out"); setTimeout(() => b.remove(), 220); post("/api/chat", { op: "seen", id: m.id }).catch(() => {}); };
    const b = el("div", { class: "dock-say", role: "status", "aria-live": "polite" },
      (() => { const h = pixHere("say-av", "reply", { shadow: false, zoom: 1.25 }); setTimeout(() => h.play([["reply", 2600], ["happy", 0]]), 60); return h; })(),
      el("div", { class: "say-body" }, el("b", {}, "PIX"),
        el("p", { style: "unicode-bidi:plaintext" }, txt.length > 180 ? txt.slice(0, 180) + "…" : txt),
        el("div", { class: "row2" }, el("button", { class: "btn sm on", type: "button", onclick: () => { b.remove(); openChat(); } }, t("chatOpen")),
          el("button", { class: "btn sm", type: "button", onclick: close }, t("gotIt")))),
      el("button", { class: "x", type: "button", "aria-label": t("close"), onclick: close }, "×"));
    document.body.append(b);
    dockPose("talk", 6000);
    let left = 14000;
    const tick = setInterval(() => { if (!b.matches(":hover")) left -= 500; if (left <= 0 || !b.isConnected) { clearInterval(tick); if (b.isConnected) close(); } }, 500);
  }
  async function stopJob(id) {
    try { const r = await post("/api/jobs", { op: "stop", id }); JOBS.data = r; drawJobs(); toast("■ " + t("jobsStopDone")); lastSig = ""; load(false); return r; }
    catch (e) { toast(e.message); }
  }
  async function ignoreComments(ids) {
    try {
      const r = await inboxApi({ op: "ignore", ids });
      state.data.inbox = r.inbox; renderComments();
      toastUndo(t("ibxIgnored") + (ids.length > 1 ? " · " + ids.length : ""), async () => {
        for (const id of ids) await inboxApi({ op: "unhandle", commentId: id }).catch(() => {});
        lastSig = ""; load(false);
      });
    } catch (e) { toast(e.message); }
  }
  function toastUndo(msg, undo) {
    document.querySelectorAll(".toast.undo").forEach((x) => x.remove());
    const tt = el("div", { class: "toast undo", role: "status" }, el("span", {}, msg),
      el("button", { class: "btn sm", type: "button", onclick: () => { tt.remove(); undo(); } }, "↶ " + t("ibxUndo")));
    document.body.append(tt); setTimeout(() => tt.remove(), 7000);
  }
  // files for Claude: from the chat's 📎, a paste, or a drop anywhere on the page
  async function addAttachments(files) {
    files = files.filter((f) => f && f.size);
    if (!files.length) return;
    dockPose("upload"); toast(t("attUploading").replace("{n}", files.length));
    for (const f of files) {
      try {
        const r = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": "application/octet-stream", "X-BPS-Token": TOKEN, "X-File-Name": encodeURIComponent(f.name) }, body: f }).then((x) => x.json());
        if (!r.ok) throw new Error(r.error);
        DOCK.att.push({ path: r.path, name: r.name, kind: r.kind });
      } catch (e) { toast(f.name + ": " + e.message); }
    }
    dockPose("uploaded", 1800);
    if (modal.open === "note" && DOCK.drawAtts) DOCK.drawAtts(); else openChat();
  }
  (function dropAnywhere() {
    const ov = el("div", { class: "drop-ov", hidden: true }, el("div", { class: "drop-card" }, pixHere("drop-av", "drop", { shadow: false, zoom: 1.2 }), el("b", {}, t("dropTitle")), el("p", {}, t("dropHint"))));
    document.body.append(ov);
    let depth = 0;
    const files = (e) => e.dataTransfer && [...(e.dataTransfer.types || [])].includes("Files");
    const theirs = () => modal.open && modal.open !== "note";            // the image / new post windows take their own drops
    document.addEventListener("dragenter", (e) => { if (!files(e) || theirs()) return; depth++; ov.querySelector("b").textContent = t("dropTitle"); ov.querySelector("p").textContent = t("dropHint"); ov.hidden = false; });
    document.addEventListener("dragleave", () => { if (ov.hidden) return; depth = Math.max(0, depth - 1); if (!depth) ov.hidden = true; });
    document.addEventListener("dragover", (e) => { if (!ov.hidden) e.preventDefault(); });
    document.addEventListener("drop", (e) => { if (ov.hidden) return; e.preventDefault(); depth = 0; ov.hidden = true; addAttachments([...e.dataTransfer.files]); });
  })();
  (function dozing() {
    let lastAct = Date.now(), asleep = false;
    const wake = () => { lastAct = Date.now(); if (asleep && DOCK.p3) { asleep = false; DOCK.p3.mood(PIX_MOOD3[DOCK.base] || DOCK.base); DOCK.p3.play([["wow", 500], ["hover", 1500]]); } };
    ["pointermove", "keydown", "scroll"].forEach((ev) => addEventListener(ev, wake, { passive: true }));
    setInterval(() => { if (!asleep && DOCK.p3 && Date.now() - lastAct > 180000 && !modal.open) { asleep = true; DOCK.p3.mood("away"); } }, 15000);
  })();
  document.addEventListener("keydown", (e) => {                   // N: note to Claude, from anywhere
    if (e.ctrlKey || e.metaKey || e.altKey || modal.open || !$("#palette").hidden) return;
    const tg = e.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
    if (e.key === "n" || e.key === "N") { e.preventDefault(); openChat(); }
  });

  // a post's results, inside the post window (no trip to Zernio)
  function postStats(r) {
    const rows = ((state.z || {}).posts || []).filter((x) => x.zid === r.id && x.metrics);
    if (!rows.length) return null;
    const keys = ["reach", "views", "likes", "comments", "shares", "saves", "follows"].map((k) => [k, "pdK_" + k]);
    const box = el("div", { class: "pd-stats" }, el("div", { class: "label" }, t("pdStats")));
    rows.forEach((x) => {
      const m = x.metrics;
      box.append(el("div", { class: "pd-row" }, el("span", { class: "net n-" + x.platform }, NET[x.platform] || x.platform),
        ...keys.filter(([k]) => m[k] != null && m[k] !== 0 || k === "reach").map(([k, lbl]) => el("div", { class: "pd-k" },
          el("b", {}, fmt(Math.round(m[k] || 0))), el("small", {}, t(lbl))))));
      if (m.comments) box.append(el("button", { class: "btn sm", type: "button", onclick: () => closeModal(() => { go("inbox"); }) }, t("pdComments").replace("{n}", fmt(m.comments)) + " · " + t("pdOpenInbox")));
    });
    return box;
  }

  // Post tab: which networks this post goes to, as big toggles
  function renderPostTo(p) {
    let host = $("#postTo");
    if (!host) { host = el("div", { class: "post-to", id: "postTo" }); $("#platSwitch").before(host); }
    host.innerHTML = "";
    const accs = ((state.z || {}).accounts || []).filter((a) => a.active !== false && !a.needsReconnection);
    if (!p || !accs.length) return;
    const nets = [...new Set(accs.map((a) => a.platform))];
    const on = new Set(p.platforms || []);
    const uploaded = !!p.postId || ["scheduled", "published"].includes(p.status);
    const kind = p.type === "reel" ? "reel" : p.type === "carousel" ? "carousel" : p.type === "document" ? "document" : p.type === "text" ? "text" : "single";
    const cfgAcc = ((state.data && state.data.config) || {}).accounts || {};
    host.append(el("span", { class: "label pt-l" }, t("ptTitle")));
    nets.forEach((pf) => {
      const fits = !NET_FITS[pf] || NET_FITS[pf].includes(kind);
      const acc = accs.find((a) => a.id === (cfgAcc[pf] || {}).id) || accs.find((a) => a.platform === pf);
      const b = el("button", { class: "pt-net" + (on.has(pf) ? " on" : "") + (fits ? "" : " no"), type: "button", "aria-pressed": String(on.has(pf)),
        disabled: fits ? null : "", title: fits ? (NET_NAME[pf] || pf) + (acc ? " · @" + acc.username : "") : (NET_NAME[pf] || pf) + " " + t("ptCant") },
        el("span", { class: "net n-" + pf }, NET[pf] || pf), el("span", { class: "pt-name" }, NET_NAME[pf] || pf),
        acc ? el("small", {}, "@" + acc.username) : null, el("i", { class: "pt-sw", "aria-hidden": "true" }));
      b.addEventListener("click", async () => {
        if (uploaded) { const row = postRows().find((r) => r.id === p.postId); if (row) openNetEdit(row); else toast(t("ptLocked")); return; }
        const next = new Set(on); next.has(pf) ? next.delete(pf) : next.add(pf);
        if (!next.size) { toast(t("ptKeep")); return; }
        b.classList.toggle("on");
        const wanted = [...next].map((x) => ({ platform: x, accountId: ((cfgAcc[x] || {}).id) || (accs.find((a) => a.platform === x) || {}).id }));
        try { await post("/api/plan", { op: "networks", planId: p.id, platforms: wanted }); toast(t("ptSaved")); lastSig = ""; load(false); }
        catch (e) { b.classList.toggle("on"); toast(e.message); }
      });
      host.append(b);
    });
    host.append(el("small", { class: "hint pt-hint" }, uploaded ? t("ptLocked") : t("ptHint")));
  }

  // heatmap: is this a good time, and for which format and network? From the user's own posts.
  function slotProfile(bt, slotOf) {
    const z = state.z || {}, kinds = {};
    (z.zposts || []).forEach((r) => { kinds[r.id] = r.kind; });
    const eng = (m) => (m.likes || 0) + (m.comments || 0) + (m.shares || 0) + (m.saves || 0);
    const posts = (z.posts || []).filter((x) => x.publishedAt && x.metrics);
    const med = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? (b.length % 2 ? b[(b.length - 1) / 2] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2) : 0; };
    const avg = {};
    [...new Set(posts.map((x) => x.platform))].forEach((pl) => { const m = med(posts.filter((x) => x.platform === pl).map((x) => eng(x.metrics))); avg[pl] = { s: m, n: 1 }; });
    const norm = (k) => k === "reel" || k === "video" ? "reel" : k === "carousel" ? "carousel" : k === "post" || k === "single" ? "post" : null;
    const rows = posts.map((x) => {
      const [d, h] = slotOf(x.publishedAt).split(":").map(Number), a = avg[x.platform];
      return { d, h, plat: x.platform, kind: norm(kinds[x.zid]), rel: a && a.s ? eng(x.metrics) / (a.s / a.n) : null };
    }).filter((r) => r.rel != null && !Number.isNaN(r.d));
    return (d, h) => {
      const near = rows.filter((r) => r.d === d && Math.abs(r.h - h) <= 1);
      const group = (key) => { const g = {}; near.forEach((r) => { if (!r[key]) return; const x = g[r[key]] || (g[r[key]] = { n: 0, s: 0 }); x.n++; x.s += r.rel; }); Object.values(g).forEach((x) => { x.rel = x.s / x.n; }); return g; };
      return { kinds: group("kind"), nets: group("plat"), n: near.length };
    };
  }
  const vcard = el("div", { class: "vcard", hidden: true, "aria-hidden": "true" });
  document.body.append(vcard);
  // a typical hour: the median of the hours you've posted at (one viral post can't move it)
  function typicalHour(bt) {
    const vals = [];
    (bt.grid || []).forEach((row, d) => row.forEach((v, h) => { if ((bt.counts && bt.counts[d] && bt.counts[d][h]) && v > 0) vals.push(v); }));
    vals.sort((a, b) => a - b);
    return vals.length ? (vals.length % 2 ? vals[(vals.length - 1) / 2] : (vals[vals.length / 2 - 1] + vals[vals.length / 2]) / 2) : 0;
  }
  const verdictOf = (rel) => rel == null ? "none" : rel >= 1.15 ? "good" : rel <= .85 ? "bad" : "ok";
  function verdictCard(c, bt, prof, ev) {
    if (!c || innerWidth < 700) { vcard.hidden = true; return; }
    const d = +c.dataset.d, h = +c.dataset.h, n = (bt.counts && bt.counts[d] && bt.counts[d][h]) || 0, v = bt.grid[d][h];
    const pf = prof(d, h);
    const typ = typicalHour(bt);
    const overall = n && typ ? verdictOf(v / typ) : pf.n ? verdictOf(Object.values(pf.nets).reduce((a, x) => a + x.rel * x.n, 0) / pf.n) : "none";
    const word = { good: t("hvGood"), ok: t("hvOk"), bad: t("hvBad"), none: t("hvNone") };
    const mark = (g) => { const vv = verdictOf(g && g.rel); return el("span", { class: "vc-m v-" + (g ? vv : "none") }, g ? (vv === "good" ? "▲" : vv === "bad" ? "▼" : "■") : "·"); };
    vcard.innerHTML = "";
    vcard.className = "vcard v-" + overall;
    vcard.append(el("div", { class: "vc-head" }, el("span", { class: "vc-badge" }, word[overall]), el("span", { class: "vc-when" }, `${t("days")[d]} ${hourLabel(h)}`)));
    if (n && typ) vcard.append(el("div", { class: "vc-sub" }, t("hvTyp").replace("{l}", liftTxt(Math.round((v / typ - 1) * 100))).replace("{n}", n)));
    if (pf.n) {
      vcard.append(el("div", { class: "vc-row" }, ...[["carousel", "kCarousel"], ["reel", "kReel"], ["post", "kPost"]].map(([k, lbl]) => el("span", { class: "vc-i" + (pf.kinds[k] ? "" : " dim") }, mark(pf.kinds[k]), t(lbl)))));
      const nets = Object.keys(pf.nets);
      if (nets.length) vcard.append(el("div", { class: "vc-row" }, ...nets.map((k) => el("span", { class: "vc-i" }, mark(pf.nets[k]), NET_NAME[k] || k))));
    }
    vcard.hidden = false;
    if (ev) verdictMove(ev);
  }
  function verdictMove(e) {
    if (vcard.hidden) return;
    const w = vcard.offsetWidth, h = vcard.offsetHeight;
    let x = e.clientX + 18, y = e.clientY + 18;
    if (x + w > innerWidth - 8) x = e.clientX - w - 18;
    if (y + h > innerHeight - 8) y = e.clientY - h - 18;
    vcard.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
  addEventListener("scroll", () => { vcard.hidden = true; }, { passive: true });

  // the splash (2.6 s): the curve draws, PIX waves hello, the name lands; click to skip
  (function splash() {
    const sp = $("#splash"); if (!sp) return;
    if (document.documentElement.classList.contains("no-splash")) { sp.remove(); return; }
    const ar = (localStorage.getItem("bps.lang") || "") === "ar";
    if (ar) { sp.querySelector(".sp-kick").lastChild.textContent = " 200 اختراق في الثانية"; sp.querySelector(".sp-line").innerHTML = "انشر بذكاء. <b>وانمُ أسرع.</b>"; sp.setAttribute("dir", "rtl"); }
    const spImg = sp.querySelector(".sp-pix");
    const sp3 = () => { if (!window.PIX3D || !spImg || !spImg.isConnected) return; const h = el("span", { class: "sp-pix3" }); spImg.replaceWith(h);
      const p3 = window.PIX3D.mount(h, { mood: "hover", shadow: false, zoom: 1.2 }); if (p3) { p3.hover(true); setTimeout(() => p3.play([["hover", 1300], ["happy", 0]]), 10); } };
    if (window.PIX3D) sp3(); else addEventListener("pix3d-ready", sp3, { once: true });
    const end = () => { if (sp.classList.contains("out")) return; sp.classList.add("out"); setTimeout(() => sp.remove(), 520); };
    sp.addEventListener("click", end);
    setTimeout(end, 2600);
  })();
  // a press lands: a ring from the point you pressed (primary actions and tabs)
  document.addEventListener("pointerdown", (e) => {
    if (window.PIX3D && !(e.target.closest && e.target.closest("#noteFab"))) window.PIX3D.lookAt(e.clientX, e.clientY, 900);   // PIX glances at what you pressed
    const b = e.target.closest && e.target.closest(".btn.on, .tab, .fab, .pt-net, .img-engine button");
    if (!b || reduced || b.disabled) return;
    const r = b.getBoundingClientRect(), s_ = Math.max(r.width, r.height) * 2.2;
    const rp = el("span", { class: "rpl", "aria-hidden": "true", style: `width:${s_}px;height:${s_}px;left:${e.clientX - r.left - s_ / 2}px;top:${e.clientY - r.top - s_ / 2}px` });
    const box = el("span", { class: "rpl-box", "aria-hidden": "true" }, rp);
    b.append(box); setTimeout(() => box.remove(), 650);
  }, { passive: true });

  setView(state.view);
  load(true).then(loadZernio);
  // Plan changes + questions as the agent works: every 2 s while you look at the page, every 15 s when the
  // tab is in the background (and at once when you come back). Unchanged answers cost a few bytes (304).
  let lastPoll = 0;
  setInterval(() => { const now = Date.now(); if (document.hidden && now - lastPoll < 15000) return; lastPoll = now; load(false); }, 2000);
  loadJobs();                                 // background jobs meter: 1s while something runs, else 4s; 15s in a background tab
  let lastZ = Date.now();
  setInterval(() => { if (document.hidden) return; lastZ = Date.now(); loadZernio(); }, 5 * 60 * 1000);     // Zernio numbers refresh every 5 min, only while the page is in view
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    lastPoll = Date.now(); load(false); loadJobs();
    if (Date.now() - lastZ > 5 * 60 * 1000) { lastZ = Date.now(); loadZernio(); }
  });
})();
