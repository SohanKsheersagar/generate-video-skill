# generate-video-skill

A self-contained, agent-agnostic skill (`/generate-video`) for creating, packaging, and uploading generative videos (YouTube Shorts, Instagram Reels/videos, generic Shorts, and full 16:9 videos) from any coding agent.

## 1. Install the skill across all coding agents

Run one command to install this skill globally for all coding agents on your machine (Antigravity, Codex, Claude Code, Cursor, Gemini CLI, etc.):

```sh
npx skills add SohanKsheersagar/generate-video-skill -g --all
```

*(Prefer project-only install? Run `npx skills add SohanKsheersagar/generate-video-skill --all` inside your project folder.)*

## 2. Connect your own YouTube MCP server

`npx skills add` installs the **skill** only—it does not configure MCP servers or share someone else's YouTube login. Each person connects **their own** YouTube channel to **their own** agent once (and the skill's **Step 0 Onboarding** also guides you through this automatically):

1. Open the hosted YouTube MCP setup page: **https://framebrief-youtube-mcp.vercel.app/connect**
   *(Source & docs: https://github.com/SohanKsheersagar/youtube-uploader-mcp#use-the-hosted-service)*
2. Click **Continue with Google**, sign in, choose your YouTube channel, and click **Copy configuration**.
   - *(Note: If Google says the app is in Testing, ask the app owner to add your Gmail under Google Cloud **Google Auth Platform → Audience → Test users**.)*
3. Paste the copied `youtube-uploader` entry into your agent's MCP config file:
   - **Antigravity:** `~/.gemini/config/mcp_config.json` (or **Customizations → Installed → MCP Servers → Copy Config File Path**)
   - **Cursor:** `~/.cursor/mcp.json`
   - **Other MCP clients (Claude Code / Codex / etc.):** add the Streamable HTTP server with URL `https://framebrief-youtube-mcp.vercel.app/mcp` and your copied `Authorization: Bearer ...` header:

   ```json
   {
     "mcpServers": {
       "youtube-uploader": {
         "url": "https://framebrief-youtube-mcp.vercel.app/mcp",
         "headers": {
           "Authorization": "Bearer YOUR_PERSONAL_MCP_TOKEN"
         }
       }
     }
   }
   ```

4. Refresh or restart MCP servers in your agent (or start a new chat) so `youtube_connection_status` and the upload tools appear.

## 3. First-time check & usage

Ask your agent:
> *"Initialize `/generate-video` onboarding"*

Or jump straight in:
> *"Create a beginner-friendly YouTube Short about how Load Balancers work and upload it to YouTube."*

### What the workflow does

1. **Step 0 — Onboarding:** Checks `node`, `ffmpeg`, Chrome/Chromium, `npx --yes explainroo doctor --fetch`, optional standalone skills (`research`, `yt-seo`, `explainroo`), and your `youtube-uploader` MCP connection.
2. **Step 1 — Primary-Source Research:** Researches the topic against primary sources (official docs, RFCs, specs) and saves cited findings to `videos/<slug>/research.md`.
3. **Step 2 — Video & Captions (Explainroo):** Writes beginner-friendly `script.md` and `scenes.js`, synthesizes local narration (Kokoro TTS + Whisper timing), inspects frames, renders the MP4 + `.srt`/`.vtt` captions, and verifies output.
4. **Step 3 — YouTube SEO:** Generates title, description, up to 15 focused tags, and passes the 3-query search test.
5. **Step 4 — Thumbnail:** Generates a custom thumbnail (or falls back to Explainroo's rendered `video.cover.jpg`).
6. **Step 5 — Package Subfolder:** Saves `<slug>.mp4`, `<slug>-thumbnail.*`, `<slug>.srt`, `<slug>.vtt`, `research.md`, `seo.md`, and `metadata.json` inside `videos/<slug>/`.
7. **Step 6 — Preview, Confirm & Upload:** Previews metadata, asks for explicit approval, and uploads via your `youtube-uploader` MCP.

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
