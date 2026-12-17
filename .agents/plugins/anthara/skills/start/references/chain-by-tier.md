# The chain by tier

Read this from `/anthara:start` Step 6.5 when you need the full skill chain for a process tier, or what the downstream skills own.

START does **not** author the spec or the plan — it routes to the skills that do. This is deliberate: a hand-off ends START's turn, so any step placed *after* a handoff is unreachable. Spec authorship lives in `/anthara:spec-writer`; plan authorship lives in `/anthara:planner`. The plan is still authored **once, on the `best` tier** (planner runs at `best`) — just in its own skill, not here.

The chain by tier:

- **quick-fix** — no spec, no plan; the quick-fix execution path (`quick-fix-path.md`, in this folder) handles it directly.
- **standard** — `/anthara:start` → `/anthara:planner` → `/anthara:plan-implementer`. Planner authors the plan from the triaged prompt + code context (no spec).
- **full** — `/anthara:start` → `/anthara:spec-writer` → *user reviews the spec* → `/anthara:planner` → `/anthara:plan-implementer`. spec-writer writes the spec, pauses for the user's spec review (its mandatory Step 11 gate), and hands to planner only after the user confirms; planner authors the plan and hands to plan-implementer.

Thread the triage signals forward in the Step 7 context note so planner (and spec-writer) inherit them: `Process tier`, `Risk`, `Regulated material touched`. Planner re-derives them from the spec/code when invoked manually without a note. The plan artifact, its per-slice schema, the hard floors, and persistence to `docs/plans/` all live in `/anthara:planner` — see that skill.
