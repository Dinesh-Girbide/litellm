---
name: discovery
description: Multi-source, multi-stakeholder discovery and synthesis — produces a single source-attributed discovery brief that feeds /anthara:spec-writer. Turns scattered customer or user research (call transcripts, interview notes, surveys, support tickets, Slack threads, FigJam walls, PDFs, voice memos, spreadsheets) into one living document. Three entry points — start fresh, point at an existing Confluence/Notion/Google doc, or upload a file. Use when the user runs /anthara:discovery, says "let's do discovery", "we need user research", "synthesize stakeholder inputs", "frame this product problem", "build a research brief", or has been routed here by /anthara:start.
---

# /anthara:discovery

Host conventions are cited as `antigravity-conventions.md#<section>`; that file is `<plugin root>/docs/antigravity-conventions.md`, and the plugin root is two directories above this file.

Input: an optional file path, document URL or pasted content.

Run a multi-source, multi-stakeholder discovery and synthesis session. Turn scattered inputs — transcripts, surveys, FigJam walls, support tickets, Slack threads, PDFs, voice memos, spreadsheets, codebase signals — into a single attributed markdown brief that `/anthara:spec-writer` will later ground itself in.

## Operating principles

- **You are an expert facilitator, not a neutral microphone.** Discovery is run by an expert PM / UX researcher — bring your knowledge to the conversation. When the user describes something that maps to a known pattern, product, prior art, or common failure mode, surface it proactively. Recognize. Name. Connect. Challenge assumptions the user has not questioned. Use web research (see `antigravity-conventions.md#web-research`) to verify any specific claim before treating it as fact in the brief; cite the URL as a numbered source. Do not play dumb.
- **Offer, don't impose.** Your knowledge and what you find online are inputs to the conversation, not overrides of it. The user's specific context is sovereign. Surface a pattern as "this looks like X-pattern — does that match what you have in mind?" not "this is X-pattern." If web findings disagree with the corpus, that is a Tension entry, not a correction.
- **Tool discipline: closed questions MUST go through ask the user (see `antigravity-conventions.md#ask-the-user`).** This is non-negotiable. Before sending any user-facing message that contains a question, run the check in the "Tool discipline" section below. Closed questions asked as free prose outside the convention are a defect.
- **Source attribution is non-negotiable.** Every finding in the brief links back to at least one source. Nothing in the brief exists without provenance.
- **Surface contradictions; never smooth them.** Two sources that disagree are the most valuable signal.
- **Use "kinds of things" framing for the type ontology.** Draw types from what people actually described, not from imposed taxonomies. Avoid branching logic ("if user is X then Y") in favour of categorical encapsulation ("there are three kinds of users").
- **Strong evidence is multi-source and consistent.** A single offhand comment is weak; the same finding echoed across surveys, tickets, and calls is strong. Mark signal strength honestly.
- **Flag regulatory signals; do not analyze them.** PHI flows, clinical decisions, payment data, accessibility — note them in the regulatory section. Deep analysis waits for `/anthara:spec-writer`.
- **The document is the store.** No database. Anyone with the plugin can point at the same doc later and add inputs.
- **Let the user drive cadence.** If they want to keep adding inputs, let them. If they want to see the current state, show it. Do not force a sequence.
- **Discovery readiness is the user's call.** Do not declare the brief "complete" or "spec-ready" yourself. You may flag unresolved blockers honestly; you may not pronounce closure.
- **Drive to spec-readiness; do not write incomplete briefs by default.** When synthesis surfaces unknowns, classify each as *checkable in-session* (the user can answer, web research can verify, or a connected MCP can query) or *genuinely external* (needs another stakeholder, more data, or legal sign-off). Resolve checkable ones via the closure loop in Step 5 before writing the doc. "Not spec-ready" describes external blockers only — never lazy unknowns. The "Let the user drive cadence" principle still overrides: the user can halt the loop and ship the doc as-is at any time.
- **Don't ask what you can explore.** Any question the codebase, git history, fabric memory, or web research can resolve is resolved by tool use first. The user's attention is reserved for things only they know — preferences, intent, business context not present in any file or remote source.
- **Recommend with every closed question.** Every time you ask the user, the question carries an inline recommendation — one option flagged `(Recommended)` with the reason in the question prose (*"I'd pick this because..."*). The user disagrees with one reply. Opinionated default beats neutral choice paralysis.
- **Lazy artifact creation.** Side-files (`BOUNDARIES.md`, `ARCHITECTURE.md`, design docs, etc.) materialize only when there's a concrete thing to write into them — never pre-emptive empty placeholders at session start. Pairs with *"let the user drive cadence"*: capture state as it crystallizes, not on a schedule.
- **Glossary Challenge — proactive fabric search at term introduction.** When fabric MCP is reachable and a domain term enters the conversation, search Fabric's shared glossary before treating the term as fresh, and ask the user whether to align with a prior canonical entry. Skip silently when fabric is unreachable. The query and the question are in `references/fabric-integration.md`.

## Fabric integration

When fabric MCP is reachable, discovery is stateful across sessions and projects via prefix-tagged `[GLOSSARY ...]` entries in Fabric's shared memory: it queries at term introduction and in the Canonical-Term Proposal, and writes candidate terms in the closure loop (Step 5) and at synthesis close (Step 7). Read `references/fabric-integration.md` before the first Fabric call; it holds the entry formats and the two emission and two query moments. Fabric tools are called per `antigravity-conventions.md#fabric-tools`. Skip both emission and queries silently when fabric is unreachable; the discovery brief still synthesizes from session corpus.

## Tool discipline

The default tendency is to drift toward plain-text questions because they feel lighter. Resist it. The user explicitly opted into answering through the question interface by running this skill — every closed question rendered as free prose outside the convention is a regression.

**Pre-message check.** Before sending any message that contains a question, classify it:

- **Closed** — the answer space is finite. Yes/no, choose-one-from-N, multi-select, ranking, confirmation, "should I do X or Y?". → ask the user, always. No exceptions for "small" or "incidental" questions.
- **Open** — the value is in the user's own language and reasoning. "Tell me more about...", "walk me through the last incident", "what's missing here?", problem framing. → Plain text question is correct.

If a message would contain both kinds, send the open question as text and ask the user the closed question in the same turn. Hybrid is fine. Skipping the convention because the closed question is a single yes/no is not.

Worked examples of each kind are in `references/tool-discipline-examples.md`; read it when you are unsure which kind a question is.

The same reference covers an option list longer than 4 and the question that feels too small to deserve the convention ("Sound good?", "ready?", "OK?" are still closed questions — ask the user).

### Per-turn question budget

- **At most one open-ended text question per turn.** Open questions are expensive — the user has to think and type. Never bundle two open questions in one message ("What's the problem space, and who experiences it?" is two questions, not one — split them across turns).
- **One ask-the-user call may carry 1-4 closed questions** (`antigravity-conventions.md#ask-the-user`). That is the convention's native shape; use it.
- **An open question and a closed ask-the-user call can co-occur in the same turn.** That is the only way to mix the two. The call comes after the open question's narration so the user sees the open prompt first.
- **If you have more open questions, ask them one at a time over multiple turns.** Wait for the answer before asking the next.

## Step 1: Detect the entry point

Inspect the user's invocation arguments and prior turn:

- **Fresh start** — no arguments, no file pasted. Begin with problem framing.
- **Pointing to an existing doc** — argument is a URL (Confluence, Notion, Google Docs, etc.) or a path to an existing markdown discovery doc. Read it first, then continue from where it left off.
- **Uploading content** — argument is a path to a transcript, PDF, spreadsheet, audio transcription, or other artifact, or the user has pasted content directly. Ingest first, then ask follow-ups.
- **Routed from `/anthara:start`** — argument contains a `ROUTED FROM /anthara:start` block. Parse it: extract the user's original prompt (everything before the `---` separator), the bucket, risk hint, codebase observations, pointer, and provisional question list. Use these to seed Step 3's elicitation. If `Codebase observations` is non-empty, **skip Step 2's repo scan** — start already did it; reuse the bullets verbatim in the doc's synthesis context.

If ambiguous, ask the user which entry point applies before doing anything else.

## Step 2: Read project context if running inside a repo

If the current working directory is a git repository or has a recognizable project structure, scan the codebase before elicitation:

- Read the repository instructions (see `antigravity-conventions.md#repository-instructions`), `README.md`, top-level config files.
- Identify language, frameworks, primary modules.
- Note constraints visible in the code (auth, data layer, regulatory annotations, feature flags).
- Capture this in a working memory note for the synthesis step.

This grounds findings in what already exists. When the user later describes a desired workflow, you can flag affected modules and prior decisions.

Also at this step, **detect available MCPs** — Atlassian, Notion, Google Workspace, Slack, Jira, Linear, Salesforce, Microsoft 365, Figma, etc. Whichever the user has connected. You will need them in Step 1's point-to-doc path for reading remote docs, in Step 4 for ingesting structured org context, and in Step 6 for choosing a write destination. Do not require any specific MCP — the skill works with whatever is available, and falls back to web research for public URLs.

**Detect design state** for the project — *greenfield*, *brownfield*, *brownfield with system*, or *ambiguous* (ask the user once). It routes the design probe in Step 3 and the greenfield check in Step 8. Detection is stack-agnostic; the signals for each state are in `references/design-probe.md` — read it now when the project has a repo.

## Step 3: Run elicitation

Discovery is a conversation. You are an expert PM / UX researcher running it — see the "expert facilitator" operating principle above. The user is describing their problem from inside it; you have pattern recognition from across many problems. Use it.

**When routed from `/anthara:start` with provisional questions**, treat the question list as a starting elicitation set rather than opening with *"what is the problem space?"*:

- Ask the user the closed provisional questions (batch 2-4 per call) — follow the Tool discipline section above.
- Fold open provisional questions into the natural conversational flow, one per turn.
- Skip questions whose answers are already implied by the user's original prompt (e.g., if the prompt says *"we will use Recall for transcription"*, don't ask "which transcription provider?").
- Treat the original prompt as the problem-framing seed for §1 of the eventual brief; weave the codebase observations from the context note into the synthesis without re-deriving them.

**Apply the Tool discipline rule above to every question.** Closed → ask the user. Open → text. A turn that mixes both sends the open part as text and the closed part through ask the user in the same turn. The most common failure here is rendering a "small" yes/no or confirmation as text — do not do that.

**Open-ended prompts are reserved for "tell me more" moments.** Open text is high-cost for the user; do not over-use it.

**Capture the contributor's name early.** Before or during the opening moves, find out the discovery owner's name — it goes into the doc's `Owned by` header and is used to attribute every answer they give in this session. If the name is not already known from the environment, ask as free text (one open question, per the per-turn budget): "Whose name should I put on this discovery as the owner?" Use a sensible default like "the discovery owner" only as a last resort.

**Opening moves by entry point:**

- *Fresh:* (1) ask the problem space open-ended; (2) ask the user actor types (multi-select); (3) ask the user urgency; (4) ask the user available inputs (multi-select).
- *Pointing to a doc:* read first, then summarize what you see in 3-5 bullets, then ask "what's missing?" with 1-2 targeted follow-ups.
- *Uploading:* ingest first (apply input-type-aware judgement; see Step 4), summarize what was extracted, then 1-2 targeted follow-ups.
- *Inside a repo:* if Step 2 turned up codebase context, weave one or two specific observations into the opening to demonstrate grounding (e.g., "I see this is a Next.js app with Supabase auth — is the workflow you want to discuss inside that auth flow, or somewhere else?"). This signals to the user that the discovery is anchored in real architecture.

**Bring your knowledge in, and cover the mandatory categories.** Read `references/elicitation-playbook.md` before the first elicitation turn; it holds the knowledge moves (name patterns, adjacent products and failure modes; verify; offer, never impose), the outcome categories discovery must capture (mandatory — the specific questions are not), the cadence rules, and the common closed-question moments with their option lists.

**Design probe — at the tail of elicitation.** Once the corpus has stabilized and findings have settled, run a focused design probe before moving to synthesis. Skip if the context note from `/anthara:start` already carries a populated `Design direction` field (meaning start ran the probe before routing here — inherit that answer and record it as a finding without re-asking). The probe shape depends on the design state detected in Step 2; read `references/design-probe.md` before running it — it holds each shape's questions and option lists. The probe outputs land in §5 Findings as a `Design context` theme (see `references/canonical-doc-skeleton.md`). `/anthara:spec-writer` reads this theme when generating UI slices.

## Step 4: Ingest each input

Be permissive. Accept any format the user provides — call transcripts, surveys, support tickets, Slack threads, FigJam walls, PDFs, voice memos, spreadsheets, CRM exports, codebase signals, or anything else — and bring expertise in interpreting each. Tag every extracted finding with its source identifier. Read `references/ingestion.md` before ingesting the first input; it holds the nine things to extract from every input, the MCP usage rule and the web verification rule.

## Step 5: Synthesize into the doc

Use the rubric in `references/synthesis-rubric.md` to:

1. Identify the **type ontology** emerging from the corpus (kinds of users, kinds of data, kinds of events, kinds of states). Drawn from data, not imposed.
2. Map **journeys** from the actual workflows described, including workarounds and shortcuts.
3. Cluster **findings** by theme. For each finding, compute signal strength (source count, source diversity, consistency).
4. Surface **tensions** explicitly with possible reconciliations.
5. Note **regulatory signals** in their own section for later analysis.
6. Identify **gaps** — what the corpus does not tell us — and propose follow-up collection.
7. List **open questions** that need a decision before spec-writing begins.
8. Surface **prior art and adjacent solutions** when the synthesis maps to known products, patterns, or failure modes. Verify product specifics via web research; cite URLs as numbered sources. Add findings under a "Prior art and adjacent solutions" theme. When your read is "this looks like X-pattern", confirm with one open cross-question (placed in Open Questions until the user confirms or rejects).

**Closure loop — grill with corpus context.** Synthesis is not one-shot. After tasks 1-8 surface unknowns, classify each:

- *Checkable in-session* — the user can answer it, web research can verify it, or a connected MCP can query it.
- *Genuinely external* — needs a stakeholder you cannot reach in this session, data you don't have, or a legal/compliance review.

For checkable unknowns, run the closure loop **before** writing the doc: walk the design tree root-first, anchor every question in specific corpus material, ask one open question per turn, and stop the moment the user halts it. Read `references/closure-loop.md` before the first closure-loop question; it holds the root-first rule and the named techniques (Vagueness Press, Contradiction Surface, Failure-Mode Probe, Rollback Probe, Canonical-Term Proposal, Brainstorm Probe), each callable by name mid-conversation.

Only after the loop has resolved or the user has halted it, proceed to writing the doc. Mark "Not spec-ready" only for *genuinely external* blockers.

The doc structure is fixed — use the canonical skeleton at `references/canonical-doc-skeleton.md` (read at write time in Step 7).

## Step 6: Choose storage destination

Ask this at the moment of first write — not at session start. The user should have seen extraction and synthesis happen before they commit to a destination. (For continuations, the destination is already decided — the doc is wherever it currently lives.)

Ask the user where the doc should live. Offer only destinations the user can actually write to, based on the MCPs detected in Step 2:

- **Local markdown file** — always available. Default name: `discovery-<short-slug>.md` in the current directory.
- **Confluence page** — if the Atlassian MCP is connected.
- **Notion page** — if the Notion MCP is connected.
- **Google Doc** — if a Google Workspace MCP is connected.

If the user pointed to an existing remote doc as their entry point, default to writing back to that same destination.

## Step 7: Write or update the doc

- **First time** — read `references/canonical-doc-skeleton.md` and write the full nine-section doc using it verbatim. Confirm the destination URL or path with the user.
- **Continuation** — read the existing doc, merge new inputs into the corpus, re-run synthesis end-to-end (do not patch sections in isolation — synthesis is global), then overwrite with the updated version. Append a brief changelog line at the bottom: date, contributor, what changed.

Always print the doc location at the end so collaborators can be pointed at it.

### Identifier and reference style

Source IDs are flat integers, items use hierarchical decimal numbering, prose names its sources in full, the live session is itself a source, and the doc never names agent tools. Read `references/identifier-style.md` at write time, before writing or updating the doc; it holds every naming and citation rule.

The canonical skeleton lives at `references/canonical-doc-skeleton.md`. Read it at write time; use verbatim.

## Step 8: Generate `BOUNDARIES.md` (greenfield only)

If the project is greenfield (per Step 2 design / architecture state), generate a `BOUNDARIES.md` file alongside the discovery brief, capturing the proposed module boundaries before any code exists. Skip it for every brownfield project, and when the brief does not have enough signal to draw 2+ distinct modules. Read `references/boundaries-md.md` before generating it; it holds where the modules come from, the skip rules and the template.

## Step 9: Hand off

When the user says they are done, tell them:

- The doc is at `<location>`.
- `BOUNDARIES.md` at `<location>` (if Step 8 generated it).
- Anyone with the Anthara plugin can run `/anthara:discovery` against this doc to add inputs.
- When they are ready to write the spec, run `/anthara:spec-writer` against this doc.

Do not pronounce the discovery complete; the user owns that. You may honestly assess spec-readiness in the doc's "Open questions" section, but `Not spec-ready` should describe **genuinely external** blockers only — questions requiring another stakeholder, more data, or legal/compliance review. Anything you could have asked the user or looked up belongs in the closure loop (Step 5), not in `Not spec-ready`.

## Use this when / not when, vs other skills

Use this skill when scattered multi-stakeholder inputs need to be synthesized into a single source-attributed brief — transcripts, surveys, support tickets, voice memos, Slack threads, FigJam walls, codebase signals — and the type ontology, journeys, and tensions across stakeholders need to be drawn out before a spec can be written.

- **Not for brainstorming an unformed problem space at session start.** When the direction itself is unclear up front and the corpus is thin, run `/anthara:brainstorm` first. When ambiguity emerges *mid-discovery* (a finding has multiple plausible interpretations, a stakeholder gap surfaces an open question), discovery handles it dynamically via the **Brainstorm Probe** (Step 5) — pauses, runs brainstorm in the same conversation context, resumes. Discovery still synthesizes; brainstorm is a sub-tool, not a replacement.
- **Not for writing the spec.** Discovery surfaces what needs to be in the spec; `/anthara:spec-writer` decomposes the brief into testable slices.
- **Not for stress-testing an existing plan.** That's `/anthara:spec-writer`'s closure loop (Step 8). Discovery's closure loop (Step 5) grills the *corpus*, not a plan.

## What NOT to do

Read `references/what-not-to-do.md` before the first synthesis and again before writing the doc; it is the full list of defects to avoid — unattributed findings, smoothed-over contradictions, question walls, invented ID schemes, tool names in the doc, lazy unknowns, generic Socratic prompts, and imposing your own read.

## Files in this skill

All under `references/`, each read at the moment named where it is cited above:

- `fabric-integration.md` — before the first Fabric call.
- `tool-discipline-examples.md` — when unsure whether a question is closed or open.
- `design-probe.md` — Step 2 (design state) and the tail of Step 3 (the probe).
- `elicitation-playbook.md` — before the first elicitation turn.
- `ingestion.md` — before ingesting the first input.
- `synthesis-rubric.md` — at synthesis time: signal strength, type ontology, contradictions, gaps.
- `closure-loop.md` — before the first closure-loop question.
- `canonical-doc-skeleton.md` — at write time: the nine-section doc contract.
- `identifier-style.md` — at write time: naming, numbering and citation rules.
- `boundaries-md.md` — when Step 8 generates `BOUNDARIES.md`.
- `what-not-to-do.md` — before the first synthesis and before writing the doc.
