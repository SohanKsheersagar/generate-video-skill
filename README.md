# generate-video-skill

A self-contained, agent-agnostic skill (`/generate-video`) for creating, packaging, and uploading generative videos (YouTube Shorts, Instagram Reels/videos, generic Shorts, and full 16:9 videos) from any coding agent.

## What this skill does

1. **Step 0 — Onboarding:** Checks local Explainroo/FFmpeg prerequisites and guides new users through connecting **their own** YouTube channel using the hosted [YouTube Uploader MCP](https://github.com/SohanKsheersagar/youtube-uploader-mcp#use-the-hosted-service) ([connect page](https://framebrief-youtube-mcp.vercel.app/connect)) or a local stdio MCP server.
2. **Step 1 — Primary-Source Research:** Researches technical/factual topics strictly against primary sources (official docs, RFCs, specs) and saves cited findings to `videos/<slug>/research.md`.
3. **Step 2 — Video & Captions (Explainroo):** Authors beginner-friendly `script.md` and `scenes.js`, synthesizes local narration (Kokoro TTS + Whisper word timing), inspects frames (`still` / `sheet`), renders the MP4 + `.srt`/`.vtt` captions, and verifies output.
4. **Step 3 — YouTube SEO:** Generates an optimized title, description (with strong first two lines), up to 15 focused tags, and validates a 3-query search test.
5. **Step 4 — Thumbnail:** Generates a custom thumbnail (or falls back to Explainroo's rendered `video.cover.jpg`).
6. **Step 5 — Package Deliverable Folder:** Saves `<slug>.mp4`, `<slug>-thumbnail.*`, `<slug>.srt`, `<slug>.vtt`, `research.md`, `seo.md`, and `metadata.json` in `videos/<slug>/`.
7. **Step 6 — Preview, Confirm & Upload/Schedule:** Previews metadata with the user and uploads via the `youtube-uploader` MCP after explicit confirmation.

## Install into your coding agent

Because this repository is **private**, authenticate Git/GitHub on your machine (`gh auth login` or SSH/HTTPS credentials) first, then install via the Skills CLI:

```sh
npx skills add https://github.com/SohanKsheersagar/generate-video-skill.git -g -y
```

Or clone manually and copy `skills/generate-video/` into your agent's global or project skills folder:
- **Global (Antigravity / Codex / Claude Code / multi-agent):** `~/.agents/skills/generate-video/`
- **Project-specific:** `<your-project>/.agents/skills/generate-video/`

## First-time user setup

After installing, ask your agent:
> *"Initialize `/generate-video` onboarding"*

Or connect your YouTube channel directly at https://framebrief-youtube-mcp.vercel.app/connect and copy the MCP configuration into your agent's `mcp_config.json` / `mcp.json`.

## Repository contents

```text
skills/generate-video/
├── SKILL.md
├── references/
│   ├── explainroo-workflow.md
│   ├── research-workflow.md
│   ├── youtube-mcp-onboarding.md
│   └── yt-seo-workflow.md
└── scripts/
    └── finalize-bundle.mjs
```
