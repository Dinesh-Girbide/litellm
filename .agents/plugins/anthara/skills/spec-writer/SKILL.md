---
name: spec-writer
description: Regulated-industry spec writer. Produces a slice-decomposed, categorically-framed spec from a discovery brief, focused conversation, or existing spec. Outside-in slices (vertical, externally testable, never layered), named invariants, type ontology drawn from the corpus, NFRs and regulatory controls grouped by activated compliance pack (HIPAA, PCI, OWASP, SOC 2, Accessibility, Clean Code) loaded via get_standards. Use when the user runs /anthara:spec-writer, says "write a spec", "draft the requirements", "turn discovery into a spec", "spec out this feature", or has been routed here by /anthara:start. Feeds /anthara:create-ticket and /anthara:planner (which authors the execution plan, then hands to /anthara:plan-implementer).
---

# /anthara:spec-writer

Host conventions are cited as `antigravity-conventions.md#<section>`; that file is `<plugin root>/docs/antigravity-conventions.md`, and the plugin root is two directories above this file.

Input: an optional discovery doc URL, spec URL or file path.

Produce the regulated-industry spec — the anchor artifact every downstream Anthara command references. Slice-decomposed, categorically-framed, grounded in the platform's active compliance packs.

## Operating principles

- **Outside-in slicing.** Functional requirements are vertical, externally-observable slices — never layered. `/anthara:plan-implementer` executes them in spec order.
- **Risk shapes grilling depth.** If `/anthara:start` threaded a risk hint (LOW / MODERATE / HIGH), the closure loop (Step 8) adjusts intensity:
  - *LOW* — light grill; one pass on the obvious unknowns; ship.
  - *MODERATE* — standard grill; press on vagueness, surface contradictions, verify external claims; the default.
  - *HIGH* — heavy grill; press hard on failure modes, error paths, rollback handling, edge cases, regulatory boundaries; spec ships only when uncertainty is honestly mapped to §6 Open questions. NFR coverage in §5 is exhaustive across activated packs.
- **Categorical framing.** Requirements are types and invariants, not branching logic. The spec must let the user recognize their intent in every sentence, and let `/anthara:planner` derive module decomposition from it — the spec draws boundaries, the plan names modules.
- **Compliance packs activate by context.** Fabric tools follow `antigravity-conventions.md#fabric-tools`. Load via `get_standards(<owner/repo>)`; surface pack-derived NFRs. Do not ask the user which packs apply.
- **Source attribution.** Every claim cites a numbered source. Any third-party API, platform, or standard referenced in 3 or more ACs gets its own numbered source in Sources with a docs URL read through web research (see `antigravity-conventions.md#web-research`) — not just the first one you happen to reach for.
- **Tool discipline.** Closed questions go through ask the user (see `antigravity-conventions.md#ask-the-user`). One open question per turn; never bundle two.
- **Identifier style.** Hierarchical decimal numbering (`3.1`, `3.1.1`); flat integer source IDs; no prefix schemes (TR-, CMD-, F-); no agent tool names in the artifact.
- **`§` references are links.** When spec prose cites another section of the spec or a type from the Type ontology, write it as a markdown link to that heading's anchor, so a reader (or a downstream agent) clicks straight to the cited section. The anchor rule is in `references/writing-rules.md`.
- **Drive to spec-readiness.** Classify each unknown as *checkable in-session* or *genuinely external*. Resolve checkable ones via the closure loop (Step 8) before writing. *"Not spec-ready"* describes external blockers only.
- **Expert facilitator.** Bring patterns, prior art, common failure modes proactively. Verify externals via web research. Offer; do not impose.
- **Diagrams over prose where structure is non-obvious.** Mermaid for sequence, state, flow; ASCII for screens. Inline at the relevant slice or section.
- **Written to be read.** A spec is read far more often than it is written — by the user reviewing it, by `/anthara:planner` deriving structure from it, by a reviewer six months out. Density is a defect, not rigour. Every section opens with the sentence that would survive if the rest were cut, and the spec answers *what is this and what does it commit to* above the fold. The limits on paragraphs, prose runs and bold are in `references/writing-rules.md`.
- **Code in specs shows contracts, not logic.** Small indicative code is fine — API shapes, data structures, type signatures, JSON payloads. Logic-level code is forbidden; that's `/anthara:plan-implementer`'s job. *"`POST /api/orders` → `{ orderId, total, status }`"* belongs in a spec; *"`const order = await db.insert(...)`"* does not.
- **Architecture is a deliberate choice, not emergent.** Pick an architectural style by name from the recognized set (listed in `references/architecture-probe.md`) and justify the choice from the requirements and tech stack. A spec without a named architectural style has not actually chosen one — it has deferred the decision to whoever writes the first module. Tech-stack choices and architecture choices are coupled — ask for tech, then recommend architecture.
- **Don't ask what you can explore.** Any question the codebase, git history, fabric memory, or web research can resolve is resolved by tool use first. The user's attention is reserved for things only they know — preferences, intent, business context not present in any file or remote source.
- **Recommend with every closed question.** Every time you ask the user, the question carries an inline recommendation — one option flagged `(Recommended)` with the reason in the question prose (*"I'd pick this because..."*). The user disagrees with one reply. Opinionated default beats neutral choice paralysis.
- **Lazy artifact creation.** Side-files (`ARCHITECTURE.md`, `BOUNDARIES.md`, `design.md`, ADRs) materialize only when there's a concrete thing to write into them — never pre-emptive empty placeholders at session start. Capture state as it crystallizes, not on a schedule.
- **Spec carries intent; context file carries execution intelligence.** The spec captures *what the user wants*: types, invariants, ACs, NFRs, architecture, slice ordering. It does NOT carry slice imitation targets, slice-specific lexicons, or slice traps — `code-orienteer` derives those from the *current* codebase at `/anthara:plan-implementer` time, into the task-context file (`docs/specs/<NNN>-<slug>-context.md`), and the plan carries the build contract. The reasoning is in `references/writing-rules.md`.
- **Structure from the skeleton; naming and location from the repo.** The section set, numbering, per-slice fields and At a glance block come from `references/canonical-spec-skeleton.md` verbatim — never from a neighbouring spec. Filename and directory follow whatever the repo's existing specs already do. Wherever `<NNN>-<slug>` appears in these instructions it means the spec's filename **stem** (the name minus `-spec.md`); the plan and the context file reuse that stem verbatim. Detail in `references/writing-rules.md`.

## Fabric integration

When fabric MCP is reachable, spec-writer is stateful across sessions and projects via prefix-tagged entries in Fabric's shared memory. It **queries** prior org context before proposing (architecture style and design tokens in Step 4, module boundaries in Step 6, recurring decisions in Step 8) and **emits** a structured entry when a decision locks (`[ARCHITECTURE ...]`, `[BOUNDARY ...]`, `[DESIGN-TOKEN ...]` / `[DESIGN-PATTERN ...]`, `[DECISION ...]`). Read `references/fabric-integration.md` before the first Fabric call of Step 4; it holds every entry format and query. Skip both emission and queries silently when fabric is unreachable; the spec still synthesizes from session decisions.

## Step 1: Detect entry point

- *From a discovery brief* — read it first; inherit ontology, sources, findings, regulatory signals.
- *From scratch* — run focused elicitation (Step 4).
- *From an existing spec* — decide with the user: revise (overwrite) or extend (append slices).

If ambiguous, ask the user which entry point applies before doing anything else.

**Capture risk hint.** If the invocation context note from `/anthara:start` contains `RISK=LOW`, `RISK=MODERATE`, or `RISK=HIGH`, record it; it scales Step 8's grilling depth per the Operating principle. Default MODERATE when absent.

## Step 2: Load platform context

The plugin bundles the fabric MCP. Always:

- `search_memories("<feature area>")` — surface prior decisions, plus user profile / org knowledge; cite as numbered sources.
- In a repo: `get_standards(<owner/repo>)` (parsed from `git remote get-url origin` as `owner/repo`; never `ORG_WIDE`). Inject pack rules verbatim before generating any requirement.

If fabric is unreachable, note it in Open Questions and proceed in corpus-only mode — never silently skip.

## Step 3: Read codebase context if in a repo

Scan top-level docs (the repository instructions per `antigravity-conventions.md#repository-instructions`, and `README.md`), stack and module layout, constraints visible in code (auth, data model, regulated annotations, feature flags). Cite specific modules when proposing slices; check existing code when proposing invariants.

**Detect design state** (same classification as discovery's Step 2, same stack-agnostic signals — look for the *role* each file plays, not the specific framework): greenfield (no UI source files, no design docs), brownfield (UI source files present, no formal design doc or authoritative token/theme file), brownfield-with-system (`design.md` exists or an authoritative token/variable file is present). This routes Step 4's design context handling. If a `Design state` field is present in the context note from `/anthara:start`, inherit it directly — do not re-detect.

**Detect architecture state** — *greenfield*, *brownfield*, *brownfield with architecture* (`ARCHITECTURE.md` exists and names the style; cite it as a numbered source and inherit verbatim), or *ambiguous* (ask the user once). It routes Step 4's architecture probe. The signals for each state are in `references/architecture-probe.md`; read it now.

## Step 4: Run focused elicitation

Spec-writer extracts structure; it does not redo discovery.

- **From a discovery brief:** open with a 3-5 bullet summary of what you're pulling forward. Then one open question: *"What's missing or wrong before I build the spec?"*
- **From scratch:** open in plain text — *"What are you building? Who is it for? What problem does it solve?"* Then ask the user once for pack-activation hints (multi-select): *touches patient data / involves clinical decisions / touches payment data / has user-facing UI / none / not sure*.

**Cross-domain simplification probe (run once at the discovery → spec handoff).** Before moving to deeper elicitation or slicing, ask one open question: *"Is there a small product or UX change that would eliminate a class of technical complexity here?"* The brainstorming lens applied once at the right boundary — a small product variation can collapse an architectural layer; a UX shift can remove a whole class of edge cases. Most of the time the answer is "no, the framing is right" — that's fine. When the answer is yes (the user surfaces a real simplification candidate), run `/anthara:brainstorm` in the same conversation (see `antigravity-conventions.md#run-a-skill-as-a-sub-step`) with the simplification as the topic and `caller=spec-writer` as a hint. Brainstorm explores the alternative; spec-writer restarts Step 4 elicitation against the chosen direction.

**Deepening (one open question per turn, only when needed):**

- *"What kinds of users / data / events / states exist here?"*
- *"What must always be true regardless of state?"*
- *"What happens when this fails?"*
- *"How would you know it works from outside the system?"*
- *"What would you not want to build but might have to?"*

Bring expert knowledge in. Verify externals with web research — each fetched URL becomes a numbered source.

**Pull Design context, then probe this feature's layout (UI features only).** Inherit design direction from the `/anthara:start` context note's `Design direction` field, else from the discovery brief's `Design context` theme; when neither has it and the project touches a UI, run an inline design probe before writing UI slices. **Always** run the feature-level layout probe when the feature touches UI — inheriting design tokens does not exempt the skill from probing layout. Read `references/ui-probes.md` first; it holds the priority order, the probe shape per design state and the layout questions with their option lists.

**Probe tech stack and architectural style.** Architecture is a deliberate decision (see operating principles). Run the probe that matches the architecture state detected in Step 3: *greenfield* asks for the tech dimensions, then recommends a named style and drafts the architecture diagram; *brownfield* extracts and confirms the de-facto style; *brownfield with `ARCHITECTURE.md`* inherits it. Read `references/architecture-probe.md` before running it. The result lands in §4 of the spec with a named style, justification, and a diagram.

**Implementation-approach probe.** Architecture answers *"what's the style?"*; implementation approach answers *"how is THIS feature built?"* — real-time updates, pagination model, client state management, form handling, background work. Ask the user explicitly and lock the answers here; the slices reference them without re-deciding. Read `references/implementation-approach-probe.md` before running it; it holds the questions and their option lists.

## Step 5: Build the type ontology and invariants

Two structures must be in place before slicing:

- **Type ontology** — kinds of users, data, events, states. Categorical, non-overlapping, drawn from corpus.
- **Invariants** — non-trivial system-wide truths. *"Every appointment has exactly one clinician and one patient"* is an invariant; *"data is consistent"* is not.

Slices touch types and preserve invariants.

## Step 6: Decompose into outside-in slices

Each slice is a vertical, externally-observable unit, sequenced for build (skeleton or happy path first, then alternates, errors, edges). Compliance ACs ride alongside functional ones.

Each slice carries: a verb-led name, a one-paragraph outside-in description, a one-line trailer naming the Type ontology types it touches (each linked to its glossary entry) and the §2 invariants it preserves, ACs as a markdown checklist (`- [ ] **3.1.1** <text>`) so they can be ticked off as `/anthara:plan-implementer` lands them, and an inline diagram where helpful (ASCII for UI, mermaid for sequences and state changes). Its **Entry** and **Reached from** Host live in the §3 slice index — one row per slice, never repeated in the slice body. Which compliance packs bite on a slice is read off the §5 control coverage matrix, not restated per slice. See `references/canonical-spec-skeleton.md` for the exact shape.

**No Verification block, no module list.** How a slice is confirmed working is authored by `/anthara:planner` in the plan's per-slice entry, and which modules a slice touches is derived by `code-orienteer` from the actual codebase at plan time. Both are instructions to the build agent, not commitments the user signs — they do not belong in the spec.

**Reachability, order and ADRs.** Each slice declares an `Entry` and one or more Hosts (`Reached from`) in the §3 slice index. The proposed build order is the topological sort of that surface-DAG, and the user confirms it before the spec is written — *confirm proposed order / adjust the order / split or merge slices*. Slice prose never forward-references a later slice; a MODERATE or HIGH risk hint adds an effort/risk evaluation pass; a slice-level ADR is proposed only when the three-criterion threshold is met. Read `references/slice-ordering.md` before ordering the slices; it holds each rule in full.

The order is the build sequence. `/anthara:plan-implementer` executes slices strictly in this order, one at a time. Decide order deliberately here; reordering after plan-implementer runs is expensive.

## Step 7: NFRs & regulatory compliance

NFRs and regulatory controls are two views of the same pack-derived material — combine into one spec section. For each activated pack:

- List the pack rules from `get_standards()` that apply to this spec.
- State the resulting NFRs (encryption, audit logging, retention, accessibility levels, threat-model concerns).
- Cite control IDs where applicable (HIPAA §164.x, PCI Req. y, SOC 2 CCx.y, WCAG SC w.x.y).
- Build a control coverage matrix mapping each control to slices and committed evidence.

Confirm pack-derived NFRs feel right: ask the user once. Do not ask which packs apply — the platform tells us.

**Architecture seeds (§4 of the spec) is optional.** Include only when system-level data flow or threat model is non-trivial and not adequately captured by per-slice diagrams.

## Step 8: Closure loop — grill with corpus context

Synthesis is not one-shot. Classify each unknown:

- *Checkable in-session* — user can answer, web verification resolves, or `search_memories` finds it.
- *Genuinely external* — needs another stakeholder, more data, or compliance review.

Resolve checkable unknowns **before** writing the spec: walk the design tree root-first, anchor every question in specific corpus material, ask one open question per turn in a research-partner tone, and exit cleanly on stop / defer / park. Read `references/closure-loop.md` before the first closure-loop question; it holds the root-first rule, the named techniques (Vagueness Press, Contradiction Surface, Failure-Mode Probe, Rollback Probe, Canonical-Term Proposal, Brainstorm Probe, Research to reduce assumption), each callable by name mid-conversation, and where a stopped item is routed (§6 or §7).

## Step 9: Choose storage destination

Ask the user. Offer destinations whose MCPs are connected:

- Local markdown file — in the directory the repo's existing specs use (`docs/specs/` when present), named per their convention: numbered `<NNN>-<slug>-spec.md` (take the next free number) or plain `<slug>-spec.md`, whichever the siblings already follow. With no existing specs anywhere in the repo, create `docs/specs/` and start numbered at `001-<slug>-spec.md`, so the next spec has a convention to inherit
- Confluence page (Atlassian MCP)
- Notion page (Notion MCP)
- Google Doc (Google Workspace MCP)

If a remote discovery brief was the entry point, default to the same system.

## Step 10: Write the spec

Read `references/canonical-spec-skeleton.md` and `references/writing-rules.md` first; use the skeleton verbatim.

**Then run the readability pass — before Step 11, every time.** A spec is not done when it is complete; it is done when it is complete *and* a reader who has never seen it can navigate it. Re-read what you just wrote and fix each of the nine mechanical checks in `references/writing-rules.md`. Nothing ships past them.

After writing, show the user the brief summary of the spec's location you are about to store, then call `add_shared_memory()` with it so future Anthara commands find it via `search_memories`.

## Step 11: Hand off

**Pause for spec review — never chain onward in the turn that wrote the spec.** The spec is the intent contract; a human signs off on it before any plan is authored from it. After writing the spec: tell the user its location, summarize in 3–5 bullets what it commits to (slices and their order, architectural style, the heaviest NFRs, open questions), name what's next in the chain (`/anthara:create-ticket` for a tracker entry, then `/anthara:planner` → `/anthara:plan-implementer`), explicitly ask them to review the spec — then **end the turn**. Do not hand off to `/anthara:planner` in the same turn the spec was written, not even when `/anthara:start` routed here on the `full` tier; the review pause is the point of writing a spec at all. Do not pronounce the spec ready — the user owns that call. Anyone can run `/anthara:spec-writer` against this spec later to revise or extend.

**Hand off to `/anthara:planner` only after the user has reviewed.** When the user comes back with corrections, apply them (revise the spec; re-run the affected closure-loop moves). When the user confirms the spec — *"looks good"*, *"proceed"*, *"go ahead"*, or approval through the collaboration-loop's review gate — hand off to `/anthara:planner` (see `antigravity-conventions.md#hand-off-to-a-skill`) with a context note carrying the spec path plus any inherited triage signals (`Process tier`, `Risk`, `Regulated material touched`). Planner authors the execution plan on the `best` tier — the prescriptive *how* (per-slice structure, control flow, test strategy, standards, per-agent model tier) — then hands to `/anthara:plan-implementer`. This is the link that was previously missing: the plan is a distinct skill in the chain, not a step buried in another command.

**Offer to extract `ARCHITECTURE.md`** in two cases: *greenfield first spec* — the architecture state detected in Step 3 was *greenfield* and §4 Architecture was just decided from scratch; and *brownfield without architecture doc* — §4 captured a de-facto style that wasn't previously documented (materializing it is the cleanest way to formalize tribal knowledge). Ask the user: *"Extract §4 into a standalone `ARCHITECTURE.md` at the repo root? Future Anthara commands (spec-writer, plan-implementer, review) will read it as the project-wide architectural reference."* Options: *Yes — extract now / Yes, but at `./docs/ARCHITECTURE.md` instead / Not yet*. If yes, read `references/architecture-md-schema.md` and write `ARCHITECTURE.md` using §4 as the seed expanded into that schema.

## Use this when / not when, vs other skills

Use this skill when there's a framed problem — a discovery brief, a focused conversation, or an existing spec to revise — that needs decomposition into vertical, externally-testable slices with named invariants, pack-derived NFRs, and a named architectural style.

- **Not for exploring a problem space at session start.** When the direction is unclear up front, run `/anthara:brainstorm` first. When ambiguity emerges *mid-spec*, spec-writer handles it dynamically via the **Brainstorm Probe** (Step 8) — pauses, invokes brainstorm in the same conversation context, resumes once a direction lands. Not punted to §6 Open questions.
- **Not for synthesizing scattered research.** When inputs are scattered across stakeholders, run `/anthara:discovery` first to build the source-attributed brief that grounds the spec.
- **Not for executing the spec.** Spec-writer produces the spec; `/anthara:plan-implementer` turns it into code slice-by-slice.

## What NOT to do

Read `references/what-not-to-do.md` before writing the spec (Step 10); it is the full list of defects to avoid, from vague acceptance criteria and a skipped probe to forward references and logic-level code.

## Files in this skill

All under `references/`:

- `fabric-integration.md` — before the first Fabric call of Step 4.
- `architecture-probe.md` — Step 3 (architecture state) and Step 4 (the probe).
- `ui-probes.md` — Step 4, when the feature touches a UI.
- `implementation-approach-probe.md` — Step 4, after the architecture probe.
- `slice-ordering.md` — Step 6, before ordering the slices.
- `closure-loop.md` — Step 8, before the first closure-loop question.
- `canonical-spec-skeleton.md` — at write time (Step 10); use verbatim. Section order is fixed there.
- `writing-rules.md` — Step 10: writing principles before, readability pass after.
- `architecture-md-schema.md` — Step 11, when extracting `ARCHITECTURE.md`.
- `what-not-to-do.md` — before writing the spec.
