# What NOT to do when authoring a plan

Read this before persisting the plan (Step 6 of `SKILL.md`) and check the plan against every line. Each item restates a rule from `SKILL.md`; a plan that breaks one is not ready to persist.

- Do not put method bodies, algorithms, or written-out test code in the plan — that is plan-implementer's job, and it defeats the cost model.
- Do not name a concrete model anywhere — tiers only; resolution lives in `<plugin root>/docs/model-tiers.md`.
- Do not invent names that conflict with the context file's lexicon — inherit existing names.
- Do not re-plan at plan-implementer time; the plan is authored once, here.
- Do not drop or down-tier a hard floor mark — the single reviewer enforces floors unconditionally and the floor tier can never be lowered.
- Do not punt a verifiable technical fact to the implementer (*"implementer picks"*, *"confirm the exact library error"*). Research it now (web research per `antigravity-conventions.md#web-research`, or read the installed dependency's source) and write the resolved decision into the slice. Leave open only genuine coder latitude or environment-specific facts that require probing the machine.
- Do not put review prose or written-out findings into the Quality checks field — checks are verifiable assertions of properties the slice must have, never review commentary or method bodies.
- Do not write a bare `§N` reference — link every spec/context section citation to its heading anchor (see the §-links operating principle).
- Do not put a load-bearing detail only in Part 1 — the executor builds from Part 2; Part 1 is the reviewer's view of the same content.
- Do not state an external fact in Part 2 without its confidence marker. An `[inferred]` claim written in confident voice is how plans go wrong — the escalation log exists to record exactly that failure.
