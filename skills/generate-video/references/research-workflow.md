# Primary-Source Research Workflow

Follow this protocol before writing any video script on a technical, factual, or system design topic (adapted from Matt Pocock's `research` skill):

1. **Delegate or Run Cleanly:**
   - If your coding agent supports background subagents with web/doc access, spin up one background agent with a fresh context window to investigate the question (if you are already a subagent, do the research directly—never spawn nested subagents).
   - If running in a single-agent runtime, run the research directly using official/primary sources.

2. **Primary Sources Only:**
   - Verify claims strictly against **primary sources**: official documentation, RFCs/standards, first-party API specs, or source repositories—never rely solely on second-hand blog summaries when the primary source is reachable.
   - Never invent benchmarks, latency numbers, quotes, or version behavior.

3. **Capture Cited Findings:**
   - Write the findings to `videos/<slug>/research.md`, citing the exact primary source URL for every claim.
   - Keep explanations accurate and note any real-world tradeoffs or conditions (e.g., cache staleness, L4 vs L7, TTL semantics) so they carry cleanly into a beginner-friendly script.
