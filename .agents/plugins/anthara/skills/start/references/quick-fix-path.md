# quick-fix execution path

Read this from `/anthara:start` Step 6 when the process tier is `quick-fix`. The hand-off to `/anthara:debug-fix` follows `antigravity-conventions.md#hand-off-to-a-skill`; the exit confirmation is asked per `antigravity-conventions.md#ask-the-user`.

A `quick-fix` change is applied directly — no spec file, no plan file. Routing splits on whether the change is a bug:

- **Bug** (Debug/diagnose or bug-fix bucket, or the user describes a defect): route through `/anthara:debug-fix`. Its own three gates already enforce the test-first shape — a tight red/green loop before any theorising (gate 1) and a failing regression test before the fix is written (Step 9) — so pass the symptom straight through rather than restating the instruction. Prefer the top rung of its repro ladder, a committed failing test, over a manual trigger. The bug is never patched without a reproducing test landing first.
- **Non-bug trivial change** (a small tweak the user already knows the shape of): apply the change directly in the current conversation. Add a test **only when the logic is non-trivial** — i.e. the change introduces or alters behavior a reader could get wrong. A pure rename, copy tweak, or config bump needs no test; a changed conditional or computed value does. State the test decision in one line when handing off.

Both branches reuse the existing `debug-fix` skill or direct editing — no new agent or path is introduced. For a non-regulated trivial fix the user may still prefer the "skip Anthara, fix manually" exit (confirm by asking the user, as Step 6's standard / full section describes).
