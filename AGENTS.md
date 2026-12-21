<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:loop-prevention -->
## Loop prevention rules (local)

These rules apply to every agent working in this repository, especially during multi-task plans.

- Maintain a single progress ledger at `/tmp/opencode/parity/notes/PROGRESS.md`: one line per task/step with `pending`, `in_progress`, or `done (evidence command + result)`. Read it before acting; never redline work marked `done`.
- Execute each plan step once. Do not re-audit files, re-read unchanged CSS/JSON, or re-run a command that already succeeded unless source files changed or a new failure points to it.
- Never run the same failing command more than twice without changing something based on new evidence. If the second attempt fails identically, record the blocker, apply the smallest reasonable fix or ruling, and move on.
- Before any edit, state the concrete file and change. If the last tool call already produced the needed information, use it instead of making another exploratory call.
- Batch independent reads/searches/edits in one turn. Prefer one targeted command over chains of grep/cat/sed.
- After implementing a task, run its named verification **once**. Compare output against expectations; fix only real diffs. Treat a passing result as final for that task.
- Do not loop over "verify again" checks. Re-run a verification only after a subsequent code change that affects it.
- Do not repeat completed plan tasks. If context is compacted, trust the ledger and current file contents over memory.
- Keep progress updates and narration short. Do not pause between plan tasks to ask whether to continue.
- If blocked by an external error (dev server, browser, missing file), stop retrying the same call; report the exact error and the one next action needed.
<!-- END:loop-prevention -->
