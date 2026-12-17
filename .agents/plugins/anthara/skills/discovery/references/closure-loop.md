# Closure loop — grill with corpus context

Read this from `/anthara:discovery` Step 5 before the first closure-loop question. The Brainstorm Probe follows `antigravity-conventions.md#run-a-skill-as-a-sub-step`; web research follows `antigravity-conventions.md#web-research`.

**Walk the design tree, root-first.** Unknowns have dependencies — persistence-layer choice determines pagination model; tenancy choice determines authorization scheme; ontology choice determines journey shape. Sketch which decisions depend on which, resolve roots before leaves. Asking about a leaf decision before its parent is wasted air.

For checkable unknowns, run the closure loop **before** writing the doc. Apply these **named techniques** — each callable mid-conversation by name (both you and the user can say *"apply Failure-Mode Probe to source [3]"* and the loop runs that specific move):

- **Anchor every question in specific corpus material.** Cite the source, finding, gap, or contradiction that prompted it. *"You said in source [1] that 'we own dedup' — but Recall.ai's API docs (source [N]) describe URL-level dedup natively. Which goes in the spec?"* — not *"any concerns?"*.
- **Vagueness Press.** When the user answers in hedges ("probably", "I think", "we'd handle it"), the next turn presses for specifics: *"Which layer? On which trigger? What does 'handle it' mean concretely?"* Spec-ready-ish is not spec-ready.
- **Contradiction Surface.** When earlier session input disagrees with the latest answer, name it: *"Earlier in source [1] you said X. Now you're saying Y. Which one goes in the spec?"*
- **Failure-Mode Probe.** Invent specific failure scenarios that probe edge cases. *"What happens when the third-party API returns 503? When two stakeholders disagree on the workflow? When the data isn't available at decision time?"* Generic happy-path elicitation hides the failure modes that decide the architecture.
- **Rollback Probe.** For hard-to-reverse decisions, ask the rollback cost explicitly. *"If this turns out wrong, what's the cost of undoing it?"* The cost shapes how much grilling the decision deserves.
- **Canonical-Term Proposal.** When the user uses a fuzzy or overloaded term, propose a precise canonical replacement. *"You said 'account' — do you mean Customer or User? They're different things in this corpus."* Fuzzy terms don't survive into the brief.
- **Brainstorm Probe.** When an unknown has multiple genuinely plausible answers and the corpus can't narrow them down, run `/anthara:brainstorm` in the same conversation (see `antigravity-conventions.md#run-a-skill-as-a-sub-step`) with the focused sub-question as topic and `caller=discovery` as a hint. Brainstorm explores options interactively in the *same* conversation; control returns to discovery with the chosen direction already in context — no file written. Use sparingly: only when the question is genuinely open-ended, not when the corpus has the answer.
- **Verify externals on the fly.** Web research resolves checkable external claims mid-loop; the verified answer becomes a numbered source.
- **One open question per turn** (per the per-turn budget in Tool discipline). Grilling sharpens; it does not wall.
- **Tone: research partner, never adversary.** Press for concrete answers, never for agreement. Sharp, not bullying.
- **Exit cleanly.** "Stop, write what we have", "defer 9.6 to follow-up", or "park this discovery" all halt the loop immediately. Deferred questions go to Open Questions; do not re-ask in this session.
