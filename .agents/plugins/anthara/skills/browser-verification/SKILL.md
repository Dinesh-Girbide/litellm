---
name: browser-verification
description: Tech-agnostic guidance for verifying a running app in a real browser during a plan-implementer run. Drives each UI slice's Verification block (user-facing flow + accessibility) — from the plan's Part 2 entry, or the spec's slice block for older plans — against the running app via a browser provider — a configured chrome-devtools MCP server. Assumes the dev server is already running; never boots it. Console errors are failures. Degrades to a manual checklist when no browser provider is available — never a silent pass. Loaded by the browser-verifier agent and available to debug-fix. Loaded as context by other agents — not user-invokable.
---

# Browser Verification

Browser providers give end-of-spec verification that unit tests cannot: whether the app's
user-observable behavior actually happens in a running browser, whether the UI is accessible, and
whether the console is clean. This is the operational half of each UI slice's **Verification
block** (steps 3 user-facing flow, 4 accessibility) — the half unit tests never cover. The block
lives in the slice's plan Part 2 entry; plans authored before it moved there keep it in the spec.

This skill applies to any agent driving browser verification: the `browser-verifier` agent (both
first-pass and re-verify), and `debug-fix` when a UI fix needs eyes-on confirmation.

## Provider detection (do this ONCE, at session start)

Decide the provider once; do not re-check per operation. Use the chosen provider's tools
consistently. This is the same ladder the `browser-verifier` agent follows.

### Step 1 — chrome-devtools-mcp
The Antigravity CLI has no browser tools of its own. Use a chrome-devtools MCP server only when the
session has one configured. Call its `list_pages` tool.
- Succeeds → `provider = chrome-devtools-mcp`.
- Fails or no such server → no provider. Degrade (see below).

### Step 2 — no provider
Degrade: skip automated verification, note it explicitly (`SKIPPED — no browser provider`), and
emit the in-scope Verification blocks (steps 3–4) as a manual checklist for the user. **Never
return a silent PASS.**

## Driving the browser

Use only the chosen provider's tools.

- **chrome-devtools-mcp:** `list_pages` for availability; `new_page`, `navigate_page`, `wait_for`
  to open and load; `take_snapshot`, `evaluate_script`, `take_screenshot` to observe; `click`,
  `fill`, `fill_form`, `press_key`, `hover` to interact; `list_console_messages` for the console;
  `list_network_requests` for the network.

## Dev server — assume it is already running

Do **not** boot the dev server. A developer runs it in their own terminal; a headless run wires it
upstream. Detect the base URL, then drive it:
1. `AGENTS.md` (then `CLAUDE.md`, when present) in the target project (dev command / URL).
2. Prior chat context (a mentioned URL / port).
3. `package.json` scripts / framework defaults (Vite `5173`, Next `3000`, etc.) — as a *guess of
   the URL to try*, not a command to run.

Confirm the app is reachable at the URL (load it, screenshot). If nothing responds, report
*"app not running at &lt;url&gt; — start the dev server and re-run verification"* and stop; do not
attempt to start it.

## What to verify

For each UI slice's Verification block:
- **User-facing flow (step 3).** Drive the slice's primary user-observable behavior end-to-end —
  navigate, interact, assert the AC's promised outcome actually appears. Translate the AC into
  browser actions by judgment; no explicit test scripts.
- **Accessibility (step 4).** Tab-order traversal, focus-visibility on every interactive control,
  aria-labels per the context file's **§8a Design system** and the project's WCAG level.
- **Console = failure.** Read the console after each flow. An error or unhandled rejection is a
  **failure**, not just evidence — even when the visual state looks correct.
- **Design drift (when §8a present).** Flag hand-tuned colors/spacing or a re-created component
  where the system provides one — medium severity.
- **Screenshot** each flow (pass and fail) as evidence.

## Severity (align with the reviewer's shape)
- **HIGH** — a broken user flow, an accessibility barrier (no keyboard path, missing focus trap on
  a modal), or a console error/exception.
- **MEDIUM** — design drift vs §8a, minor a11y gaps.
- **LOW** — cosmetic notes.

## Re-verify mode (for the fix loop)
When invoked to re-check a specific prior finding after a `slice-builder` fix, drive **only that
finding's flow** again and report `closed` or `still-failing` — not a full re-run. A UI fix may
need the frontend to rebuild / HMR to settle before re-checking; wait for the page to reflect the
change. A finding is **closed only when the browser confirms it passes**.

If re-verification cannot execute (app down, provider disconnected, rebuild didn't happen), report
the finding as **`unverified` (fix applied, not confirmed)** with the manual step — never mark it
closed. Unconfirmed is not passed.

## Discipline
- Decide provider once; consistent tools thereafter.
- Read-only w.r.t. app code — verify and report; the orchestrator routes fixes to `slice-builder`.
- One fresh page/tab per run; do not reuse a stale session.
- Specific failures only: AC text, expected vs observed, the console error if any. Vague failures
  are useless to the fix loop.
- Never a silent pass — skipped or unverified is stated explicitly.
