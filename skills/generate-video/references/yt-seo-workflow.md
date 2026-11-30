# YouTube SEO Metadata Workflow

If `~/.agents/skills/yt-seo/SKILL.md` is installed, follow it together with `~/.agents/youtube/voice.md` (if present). Otherwise follow this complete workflow:

## 1. Creator Voice (`~/.agents/youtube/voice.md`)

Read `~/.agents/youtube/voice.md` if it exists. If missing and the user wants to create one, use this template:

```markdown
# voice.md
## Who I am talking to
(Specific viewer persona—e.g. 3rd/final-year CS students and new grads prepping for interviews.)
## How I actually talk
(Short notes or transcript excerpts.)
## Words I never use
(e.g. "unlock", "game-changer", "dive in", "let's get into it".)
## Words I do use
## What I will not claim
## My format
```

## 2. Write the 3-Query Search Test First

Write **3 exact search queries** a real person types to find this video (e.g. `"how cdn works for beginners"`, `"cdn explained system design interview"`, `"what is edge server and origin server"`).

Never invent a number, benchmark, or unverified claim.

## 3. Craft Title, Description, and Tags

- **Title:** `<= 100` characters, no `<` or `>`, contains the primary query words naturally. Match the actual verified duration if mentioned.
- **Description:** `<= 5000` UTF-8 bytes, **no `<` or `>` characters** (YouTube Data API rejects angle brackets—never write `->`!).
  - **First two lines:** Show above `...more` and act as the search snippet. Clearly state what the viewer learns using the exact words from your 3 target queries.
  - **Next lines:** Link/series context, chapters (for full-length videos), concise bullet summary, and relevant hashtags (e.g. `#SystemDesign #Shorts`).
- **Tags:** Up to **15** focused disambiguation tags (spellings, terms, abbreviations people actually type). Combined comma-joined length must stay `<= 500` characters.

## 4. Validate the Query Test

Verify that key words from all 3 search queries appear naturally in the **title** and **first two lines of the description**.
