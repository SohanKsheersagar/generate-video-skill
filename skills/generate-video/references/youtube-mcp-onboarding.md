# Onboarding: YouTube Uploader MCP & Prerequisites

Run this onboarding check when a user runs `/generate-video` for the first time (or asks to initialize/set up the workflow).

## 1. Check Local Video Rendering Prerequisites

Verify these tools are available before generating a video:

```sh
node -v          # Needs Node.js >= 20.11 (or >= 22.9 for Framebrief)
ffmpeg -version  # Required for audio/video rendering and thumbnail sizing
```

Ensure Chrome or Chromium is installed, then fetch Explainroo's local voice (Kokoro) and word-timing (Whisper) models once:

```sh
npx --yes explainroo doctor --fetch
```

- If `explainroo doctor` reports everything `ready` (or `not needed`), local video rendering works offline with no LLM/TTS API keys.

## 2. Check Creator Voice Profile (`~/.agents/youtube/voice.md`)

Check if `~/.agents/youtube/voice.md` exists:
- If present, read it before writing scripts or YouTube SEO copy.
- If missing, either ask the user for 1–3 sample videos / target audience notes to create it (using the template in [yt-seo-workflow.md](./yt-seo-workflow.md)), or proceed with clear, beginner-friendly technical explanations if they prefer to skip it for now.

## 3. Connect the User's Own YouTube Channel via MCP

Call `youtube_connection_status` (if the `youtube-uploader` MCP tools exist in your toolset).

If the `youtube-uploader` MCP is **not configured** or `connected` is `false`, guide the user through connecting **their own** YouTube channel using the hosted YouTube Uploader MCP (recommended for new users and teammates) or local stdio mode:

### Option A: Hosted YouTube Uploader MCP (Recommended)

- **Repository:** https://github.com/SohanKsheersagar/youtube-uploader-mcp#use-the-hosted-service
- **Setup page:** https://framebrief-youtube-mcp.vercel.app/connect
- **Streamable HTTP MCP endpoint:** `https://framebrief-youtube-mcp.vercel.app/mcp`

Walk the user through these steps:
1. Open https://framebrief-youtube-mcp.vercel.app/connect and click **Continue with Google**.
2. Sign in to Google, choose the YouTube channel they want to upload to, and grant access.
   *(If Google shows an "unverified app / Testing" block, the operator of that deployment must add the user's Google account under Google Auth Platform → Audience → Test users.)*
3. On the setup page, confirm the connected channel name and click **Copy configuration** (which includes their personal `Authorization: Bearer <token>` header).
4. Ask the user to paste the copied configuration JSON (or just the personal bearer token), then **you (the agent/CLI) merge `youtube-uploader` directly into their MCP config file**—preserving any existing `mcpServers` entries instead of overwriting:
   - **Antigravity:** `~/.gemini/config/mcp_config.json` (or the path from **Customizations → Installed → MCP Servers → Copy Config File Path**)
   - **Cursor:** `~/.cursor/mcp.json`
   - **Claude Code:** `~/.claude.json` (or project `.mcp.json` / `claude mcp add`)
   - **Gemini CLI:** `~/.gemini/settings.json`
   - **Codex:** `~/.codex/config.toml` (under `[mcp_servers.youtube-uploader]` with `url = "https://framebrief-youtube-mcp.vercel.app/mcp"` and `http_headers = { Authorization = "Bearer YOUR_PERSONAL_MCP_TOKEN" }`)

   JSON format for JSON-based clients (`mcp_config.json` / `mcp.json` / `settings.json`):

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

   **Safety rules for the agent:**
   - Always read the target config file first and merge `youtube-uploader` into `mcpServers` without deleting other servers.
   - Ask the user for permission before writing outside the current workspace (e.g. `~/.gemini/config/mcp_config.json` or `~/.cursor/mcp.json`).
   - Never log, echo back, or commit the bearer token into Git.
5. Ask the user to refresh or restart MCP servers (or start a new chat), then run `youtube_connection_status` to confirm their channel appears.

> **Hosted vs. Local upload differences:**
> - **Hosted MCP** uses a private cloud inbox: after rendering `videos/<slug>/<slug>.mp4`, the user stages that MP4 (up to 100 MB) on https://framebrief-youtube-mcp.vercel.app/connect (**Stage video**), and the agent selects it by `fileName` via `youtube_list_inbox` → `youtube_preview_upload` → `youtube_upload_video`. (Thumbnails and `.srt` captions can then be uploaded in YouTube Studio, or scheduled via `publishAt` if supported by that server.)
> - **Local stdio MCP** (`youtube-mcp/server.mjs` in this repo) reads files directly from disk via `videoPath` and also uploads `thumbnailPath`, `captionPath`, `playlistId`/`playlistTitle`, and `publishAt` in one call.

### Option B: Local Stdio YouTube MCP (Full Local Disk Access)

If the user is running this repository locally with their own Google Cloud OAuth client:
1. Enable **YouTube Data API v3** in Google Cloud and add `YOUTUBE_CLIENT_ID` and `YOUTUBE_CLIENT_SECRET` to `.env`.
2. Authorize their channel:
   - Desktop app client: `npm run youtube:authorize`
   - Web app client (add `http://127.0.0.1:42813/` to Authorized redirect URIs): `npm run youtube:authorize -- --web`
3. Register `youtube-mcp/server.mjs` (using absolute paths for `node` and `youtube-mcp/server.mjs`) in their MCP config and restart the MCP connection.

## 4. Check & Offer Optional Standalone Skills

`generate-video` already bundles the complete workflows in `references/` (`research-workflow.md`, `explainroo-workflow.md`, and `yt-seo-workflow.md`), so it **works out of the box** with no extra skills required.

During onboarding, check whether the standalone skills exist locally (`~/.agents/skills/research/SKILL.md`, `~/.agents/skills/yt-seo/SKILL.md`, or the `explainroo` plugin/skill). If any are missing and the user also wants those standalone slash commands (`/research`, `/yt-seo`, `/explainroo`) available across all coding agents, offer to install them directly with `-g --all`:

```sh
npx skills add mattpocock/skills@research -g --all
npx skills add jakeschincariol/youtube-agent-skill@yt-seo -g --all
npx skills add vincentsch/explainroo -g --all
```

*(For Explainroo, `npx --yes explainroo` and `npx --yes explainroo docs` also work directly from npm without installing a separate skill.)*
