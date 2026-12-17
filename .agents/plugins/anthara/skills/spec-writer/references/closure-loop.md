# Closure loop — grill with corpus context

Read this from `/anthara:spec-writer` Step 8 before the first closure-loop question. The Brainstorm Probe follows `antigravity-conventions.md#run-a-skill-as-a-sub-step`; web research follows `antigravity-conventions.md#web-research`.

**Walk the design tree, root-first.** Unknowns have dependencies — persistence choice determines pagination model; tenancy choice determines authorization scheme; architectural style determines module boundaries; tech stack determines deploy mechanics. Sketch the dependency graph; resolve roots before leaves. Pagination model is wasted air if the persistence layer is still open.

Resolve checkable unknowns **before** writing the spec. Apply these **named techniques** — each callable mid-conversation by name (both you and the user can say *"apply Failure-Mode Probe to slice 3.3"* and the loop runs that specific move):

- **Anchor every question in specific corpus material**; never *"any concerns?"*.
- **Vagueness Press.** *"We'd handle errors gracefully"* → *"Which errors? Returned how? Logged where?"* Hedges get pressed for specifics; spec-ready-ish is not spec-ready.
- **Contradiction Surface.** *"Earlier you said X. Now Y. Which goes in the spec?"* Name the conflict; don't smooth it.
- **Failure-Mode Probe.** Invent specific failure scenarios. *"What happens when the bot dispatch fails partway through? When two users hit submit at once? When the third-party API returns 503?"* Failure modes decide architecture; happy-path elicitation hides them.
- **Rollback Probe.** For hard-to-reverse decisions, ask the rollback cost. *"If this is wrong, what's the cost of undoing it?"* Shapes how hard to grill.
- **Canonical-Term Proposal.** *"You said 'account' — do you mean Customer or User? They're different things."* Fuzzy terms don't survive into the spec.
- **Brainstorm Probe.** When an unknown has multiple genuinely plausible answers and corpus + research can't narrow them down, run `/anthara:brainstorm` in the same conversation (see `antigravity-conventions.md#run-a-skill-as-a-sub-step`) with the focused sub-question as topic and `caller=spec-writer` as a hint. Brainstorm explores options interactively in the *same* conversation; control returns to spec-writer with the chosen direction already in context — no file written. Use sparingly: only when the question is genuinely open-ended, not when the corpus has the answer.
- **Research to reduce assumption.** When the spec touches an external API, platform, or standard, verify the specifics with web research before writing. The goal is a solid spec, not a plausible one. Anything that cannot be verified in this session moves to §6 Open questions — do not check unverified claims into the spec.
- One open question per turn. Tone: research partner, not adversary.
- Exit cleanly on stop / defer / park. Route the item by who owes the next move: still awaiting someone or something external → §6 Open questions; decided against, or a real defect nobody will fix now → §7 Deferred follow-ups and accepted limits. Either way, do not re-ask.
