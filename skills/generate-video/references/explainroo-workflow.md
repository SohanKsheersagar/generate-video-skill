# Explainroo Video Authoring & Verification Workflow

This guide lets any agent create and verify Shorts, Reels, or full 16:9 videos using `npx --yes explainroo` (built-in CLI docs: `npx --yes explainroo docs <topic>`).

## 1. Platform & Format Matrix

| Request | Platform | Init Command | `captions` | Target Length |
| --- | --- | --- | --- | --- |
| YouTube Short | `shorts` | `npx --yes explainroo init videos/<slug> --format vertical-short --size shorts` | `"bold"` | `<= 180` s (60–120s for clear beginner depth; switch to `youtube` 16:9 if `> 180` s) |
| Instagram Reel / Video | `reels` | `npx --yes explainroo init videos/<slug> --format vertical-short --size reels` | `"bold"` | `<= 90` s (or requested) |
| Generic Short | `vertical` | `npx --yes explainroo init videos/<slug> --format vertical-short --size vertical` | `"bold"` | `<= 180` s |
| Instagram Feed (4:5 / 1:1) | `reels` / `x` | `npx --yes explainroo init videos/<slug> --size 4:5` (or `square`) | `"bold"` | as requested |
| Full-fledged Video | `youtube` | `npx --yes explainroo init videos/<slug> --size youtube --theme studio` | `true` | `> 180` s or full-length 16:9 |

Always update `videos/<slug>/video.json`:
- `"watermark": false`
- `"defaults": "0.6"`
- `"captions": "bold"` (for Shorts/Reels/vertical) or `true` (for 16:9 full videos so `.srt`/`.vtt` files are always emitted)
- `"pace": 1.05` (clear, unhurried teaching pace)

## 2. Beginner-Friendly Storytelling Rules

Unless the user asks for an advanced deep dive, write for **3rd/final-year CS students and new grads**:
- **Define every technical term on first mention** in plain words (e.g., explain what an *origin server*, *edge server*, *reverse proxy*, *TTL*, or *RAM vs disk* actually means before using it).
- **One clear concrete example** carried from start to finish.
- **No `*stars*` in `script.md`!** Explainroo's voice model reads `*stars*` literally as *"asterisk"*. Use `*stars*` only inside visual UI calls (`hookFrame`, `fact`) in `scenes.js`.
- **Pronunciation overrides:** Use `{shown|spoken}` in `script.md` for acronyms or domains (e.g., `{DNS|dee en ess}`, `{IP|eye pee}`, `{TCP|tee see pee}`, `{HTTP|aitch tee tee pee}`, `{TTL|tee tee ell}`, `{google.com|google dot com}`).
- **Pacing for Shorts (`vertical-short`):**
  - Start the first scene with `{lead=0}` and a clear hook in the first second.
  - Keep visual changes / camera punches (`s.camera([...punch(s, '#marker', { zoom: 1.12 })])`, `beats(...)`, `fact(...)`) at most ~2 seconds apart.
  - Keep screen labels short so they complement—rather than duplicate—burned-in captions.

## 3. Synthesize, Inspect, Render, Verify

1. **Voice & timing:**
   ```sh
   npx --yes explainroo voice videos/<slug>
   ```
   Fix any unconfirmed words with `{shown|spoken}` or clearer phrasing and re-run `voice`. If Whisper hears an obvious homophone (e.g. `"cache"` as `"cash"`), add `"heard": { "cache": ["cash"] }` to `video.json`.
2. **Layout & visual inspection:**
   ```sh
   npx --yes explainroo check videos/<slug> --platform <platform>
   npx --yes explainroo still videos/<slug> hook@0
   npx --yes explainroo sheet videos/<slug>
   ```
   Inspect `out/stills/hook@0.png` and `out/sheet.jpg` with your image-reading tool to verify there are no text overlaps, clipped labels, or blank frames.
3. **Render & verify:**
   ```sh
   npx --yes explainroo render videos/<slug>
   npx --yes explainroo verify videos/<slug> --json
   ```
   Confirm `passed: true` and `blackSegments: []`. Check `npx --yes explainroo docs <topic>` (`short-video`, `writing`, `pictures`, `scene-api`, `sizes`, `publishing`) whenever you need extra layout or scene primitives.
