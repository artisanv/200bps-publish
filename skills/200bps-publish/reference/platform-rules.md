# Platform rules used by the checks

Last verified: 2026-09-27 (Threads, X and YouTube: 2026-12-11, in their own section below). The first table covers Instagram, Facebook, Threads and LinkedIn. The numbers the code uses live in `lib/checks.py → RULES`, so update them there.

## Limits

| | Instagram | Facebook | Threads | LinkedIn |
|---|---|---|---|---|
| Caption max | 2,200 | 63,206 | 500 | 3,000 |
| Shown before "more" | ~125 | ~480 | full | ~210 |
| Hashtags (hard check) | **5** | 5 (house rule) | 1 topic tag | 5 (house rule) |
| Carousel items (via API) | 10 | 10 | 10 | 20 images or 1 PDF |
| Image aspect | 9:16 to 1.91:1 (4:5 recommended) | – | – | – |
| Reel | 9:16, 3 s–15 min, 300 MB | 9:16, 3–60 s | 5 min, 1 GB | 3 s–10 min (personal) |
| Links clickable in caption | no | yes | yes | yes |

## Other rules
- Instagram needs a Business or Creator account and at least one image or video.
- LinkedIn cannot mix media types in one post, and rejects duplicate content (422).
- Every post also passes Zernio's `POST /v1/tools/validate/post` before publishing. That is the double check against each platform's current rules.

## Sources
- Zernio platform docs: https://docs.zernio.com/platforms/instagram, `/facebook`, `/threads`, `/linkedin`
- Zernio OpenAPI spec: https://zernio.com/openapi.yaml
- Instagram's 5-hashtag cap: Instagram's announcement of December 2025. The Zernio docs do not state a number, so the validator is the backstop.

## Threads, X and YouTube (added 2026-12-12; Zernio docs read 2026-12-11)

| | Threads | X (`twitter`) | YouTube |
|---|---|---|---|
| Caption | 500 characters | 280 on a free account; up to 25,000 with X Premium (over 280 is a warning). A link counts as 23, an emoji as 2 | description up to 5,000 |
| Media | text only, photos, a carousel of up to 20 images (10 items when one is a video), a video up to 5 minutes | text only, up to 20 photos, or 1 GIF, or 1 video (no mixing) | exactly one video |
| Hashtags | one topic per post (`topic_tag`, 1-50 characters, no `.` or `&`) | X's advice: no more than 2 (a warning, not a limit) | more than 60 and YouTube ignores all of them |
| Format note | connects through the Instagram sign-in | paid per call through Zernio | vertical or square and up to 3 minutes = a Short (no flag) |
| First comment | up to 500 | not used | up to 10,000 |
| Unpublish through the API | yes | yes | yes |
| Recycling | yes | yes | no |

- **X costs money per post.** X bills API use and Zernio passes it on: about $0.015 a post, $0.20 a post with a link, $0.005 an
  analytics read, taken from the Zernio balance. Without a payment method `GET /connect/twitter` answers 402 with
  `reason: "twitter_passthrough"`; without balance `POST /posts` answers 402 `insufficient_balance`. The dashboard says the
  price before connecting and on every post (`twitter.cost`). Prices are Zernio's as read on 2026-12-11: check their pricing
  page before quoting them as current.
- **YouTube "made for kids"** permanently turns comments off on that video (`youtube.kids` warns). One channel per Zernio profile.
- Sources: Zernio platform docs (`/platforms/threads`, `/platforms/twitter`, `/platforms/youtube`); YouTube Help "Use hashtags
  for video search" (over 60 hashtags: all ignored); X Help "How to use hashtags" (no more than 2 per post is recommended).
