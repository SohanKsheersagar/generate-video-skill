---
name: generate-video
description: >-
  Self-contained end-to-end generative video workflow for any coding agent. Use
  whenever the user asks to initialize/onboard video generation or create a
  Short, YouTube Short, Instagram Reel/video, or full-fledged 16:9 video:
  researches via primary sources, builds and verifies the video + captions with
  Explainroo, generates YT SEO metadata and a thumbnail, packages videos/<slug>/,
  and uploads/schedules to YouTube via the youtube-uploader MCP.
---

# Generate Video Workflow

Build a verified video bundle under `videos/<slug>/` (`<slug>.mp4`,
`<slug>-thumbnail.*`, `<slug>.srt`, `<slug>.vtt`, `research.md`, `seo.md`,
`metadata.json`) and upload/schedule it to YouTube through the user's
`youtube-uploader` MCP server.

> [!NOTE]
> If the user specifically asks to use the Framebrief browser UI (`http://127.0.0.1:4173`),
> follow the Framebrief review-gate rules in `AGENTS.md` instead. For direct
> agent-driven video generation (or when installed in another repo/agent), follow
> this self-contained workflow.

---

## Step 0: Onboarding & Environment Check (First-Time Setup)

Run this step whenever the user asks to set up/initialize the workflow, or when
required tools / the YouTube MCP are missing:

1. Follow [youtube-mcp-onboarding.md](./references/youtube-mcp-onboarding.md) to:
   - Verify Node.js (`>= 20.11`), `ffmpeg`, Chrome/Chromium, and run
     `npx --yes explainroo doctor --fetch` if Explainroo models are not yet cached.
   - Check whether standalone skills (`research`, `yt-seo`, `explainroo`) exist;
     if missing and the user wants them standalone, run `npx skills add <pkg> -g --all`
     for them (otherwise the bundled `references/*.md` files cover everything).
   - Check `~/.agents/youtube/voice.md` (use it if present; offer to create it
     if missing).
   - Call `youtube_connection_status` if the `youtube-uploader` MCP is present.
   - If the `youtube-uploader` MCP is **not configured** or **not connected**:
     - Direct the user to sign in with their own YouTube channel at
       https://framebrief-youtube-mcp.vercel.app/connect and paste the copied
       configuration or bearer token (or authorize local `youtube-mcp/server.mjs`
       with `npm run youtube:authorize`).
     - **Write/merge the `youtube-uploader` entry directly into the user's active
       agent MCP config file** (preserving all existing servers; never commit or
       echo tokens), then ask the user to refresh/restart MCP servers and verify
       with `youtube_connection_status`.
     You can still generate and package `videos/<slug>/` locally in the meantime.

---

## Step 1: Primary-Source Research (`research`)

If `~/.agents/skills/research/SKILL.md` is installed, follow it; otherwise follow
[research-workflow.md](./references/research-workflow.md).

1. Investigate the user's topic against **primary sources** (official docs, RFCs,
   specs, first-party repos—not secondary blogs).
2. Capture cited findings in `videos/<slug>/research.md` so every factual claim in
   the video links back to an authoritative source.

---

## Step 2: Generate & Verify the Video (`explainroo`)

Follow `~/.gemini/config/plugins/explainroo/skills/explainroo/SKILL.md` (if
installed) and [explainroo-workflow.md](./references/explainroo-workflow.md):

1. Choose format from what the user asked for:
   - **YouTube Short** (`shorts`, `<= 180`s; aim for 60–120s when explaining concepts
     clearly; if `> 180`s is needed, switch to a `youtube` 16:9 full video)
   - **Instagram Reel / video** (`reels` `<= 90`s, or `4:5` / `square` feed post)
   - **Generic Short** (`vertical`, `<= 180`s)
   - **Full-fledged video** (`youtube`, 1920×1080 16:9, multi-scene with chapters)
2. Write `videos/<slug>/script.md`, `videos/<slug>/scenes.js`, and
   `videos/<slug>/video.json` (`watermark: false`, `defaults: "0.6"`, `captions`
   enabled so `.srt` and `.vtt` are generated). Explain jargon plainly for
   beginners/students unless asked otherwise.
3. Run `npx --yes explainroo voice videos/<slug>`, fix any unconfirmed words, run
   `check`, inspect `still` and `sheet` images visually, then run `render` and
   `verify --json` until `passed: true`.

---

## Step 3: Generate YT SEO Metadata (`yt-seo`)

If `~/.agents/skills/yt-seo/SKILL.md` is installed, follow it; otherwise follow
[yt-seo-workflow.md](./references/yt-seo-workflow.md):

1. Match `~/.agents/youtube/voice.md` if present.
2. Write **3 target search queries**, then craft the **title** (`<= 100` chars),
   **description** (`<= 5000` UTF-8 bytes, strong first 2 lines, **no `<` or `>`**),
   and up to **15** disambiguation **tags** (`<= 500` chars total).
3. Pass the **3-query test** (query words appear in title + first 2 description lines).
4. Save a temporary `videos/<slug>/.seo-input.json` (including optional
   `playlistId`, `playlistTitle`, and `publishAt` UTC ISO-8601 schedule when requested).

---

## Step 4: Generate the Thumbnail

1. If your agent has an image generation tool or `image-generator` subagent,
   generate a clean, high-contrast thumbnail (`16:9` for full videos, `9:16` for
   Shorts/Reels, minimal 2–4 word text, no clutter). Save/copy it to
   `videos/<slug>/custom-thumbnail.jpg` (or `.png`).
2. If image generation is unavailable or quota-limited, omit `--thumbnail` in
   Step 5 so `finalize-bundle.mjs` falls back to Explainroo's rendered
   `out/video.cover.jpg`.

---

## Step 5: Package Deliverable Folder (`videos/<slug>/`)

Run the bundled packaging script relative to this skill folder:

```sh
node <skill-dir>/scripts/finalize-bundle.mjs \
  --dir videos/<slug> \
  --platform <shorts|reels|vertical|youtube> \
  [--thumbnail videos/<slug>/custom-thumbnail.jpg] \
  --meta videos/<slug>/.seo-input.json
```

Remove temporary `.seo-input.json` and `custom-thumbnail.*` after finalizing so
`videos/<slug>/` cleanly holds:
- `<slug>.mp4`
- `<slug>-thumbnail.jpg` (or `.png`, validated `<= 2 MB`)
- `<slug>.srt` and `<slug>.vtt`
- `research.md`
- `seo.md`
- `metadata.json` (with `youtubeUploadInput`)

---

## Step 6: Preview, Confirm & Upload via YouTube MCP

- For Instagram-only requests, present the files in `videos/<slug>/` and ask
  before cross-posting to YouTube.
- Whenever uploading to YouTube:
  1. Verify `youtube_connection_status`. If not connected, run **Step 0** onboarding.
  2. **Check whether the user is on Local stdio MCP or Hosted HTTP MCP:**
     - **Local stdio MCP (`videoPath` supported):** Call `youtube_preview_upload`
       with `videoPath`, `thumbnailPath`, `captionPath`, `title`, `description`,
       `tags`, `categoryId`, `privacy: "private"` (default), optional `publishAt`,
       optional `playlistId`/`playlistTitle`, `madeForKids`, `containsSyntheticMedia`.
     - **Hosted HTTP MCP (`framebrief-youtube-mcp.vercel.app`):** Ask the user to
       stage `videos/<slug>/<slug>.mp4` (up to 100 MB) on
       https://framebrief-youtube-mcp.vercel.app/connect (**Stage video**), then
       call `youtube_list_inbox` to get the exact `fileName` and pass `fileName`
       (instead of `videoPath`) to `youtube_preview_upload`. Note that thumbnails
       and `.srt` captions can be added in YouTube Studio after upload when using
       the hosted inbox.
  3. Present the full preview (channel, playlist, title, first 2 description lines,
     tags, privacy, scheduled `publishAt` time if set, thumbnail/captions, and
     `madeForKids`) and wait for **explicit user approval**.
  4. Call `youtube_upload_video` with `confirmed: true` and report the returned
     YouTube URL, `videoId`, and upload/schedule/playlist status.
