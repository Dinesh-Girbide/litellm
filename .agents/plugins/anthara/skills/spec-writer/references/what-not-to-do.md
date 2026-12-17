# What NOT to do

Read this from `/anthara:spec-writer` before writing the spec (Step 10).

- Do not write vague acceptance criteria. *"Handles errors gracefully"* is not testable; *"Returns 422 with a `{code, message}` body listing each invalid field"* is.
- Do not skip pack-derived NFR elicitation. The user will not think of these — surfacing them is the skill's job.
- Do not declare the spec ready. The user owns that call.
- Do not hand off to `/anthara:planner` in the turn that wrote the spec. The review pause is mandatory — planner runs only after the user has reviewed the spec and told you to proceed.
- Do not write *"Not spec-ready"* for unknowns the closure loop could have resolved.
- Do not write prose where a diagram would be clearer; do not write both for the same idea.
- Do not leave the architectural style implicit. §4 must name a recognized style (modular monolith, serverless, hexagonal, event-driven, etc.) and justify it. A spec without a named style has deferred the decision to whoever writes the first module.
- Do not conflate architecture with flow. Sequence diagrams, data flow, and RLS predicates describe runtime behavior; architecture is the structural style that determines coupling and dependency direction. Both belong in §4, but they are different things and the style must be stated first.
- Do not skip tech-stack elicitation on greenfield. Tech and architecture are coupled — Supabase + edge functions naturally ⇒ serverless; NestJS naturally ⇒ modular monolith. Recommending an architecture without knowing the stack is hand-waving.
- Do not skip the feature-level layout probe when the feature touches UI, even if `design.md` exists. Design system is system-level; layout is feature-level. Inheriting tokens does not exempt the skill from probing layout.
- Do not skip the implementation-approach probe. Architecture (style) and implementation (per-feature mechanics: pagination model, real-time mechanism, state management, form handling, background work) are different decisions. Both need explicit answers before slice writing.
- Do not write the spec without confirming slice order. `/anthara:plan-implementer` executes slices strictly in spec order; the order is the build sequence. The proposed order is the topo-sort of the surface-DAG (the `Reached from` column drives it); surface it and ask the user before the canonical skeleton is written.
- Do not leave a slice's `Entry` or `Reached from` blank in the §3 index. Every slice needs an Entry and at least one Host — the first slices are reached from `root`. A slice without them cannot be ordered, and `/anthara:plan-implementer`'s integration reviewer has nothing to check the Host → Entry path against.
- Do not let slice prose forward-reference a later slice. Patterns like *"see slice 3.X"* where 3.X comes after the current slice are the textual fingerprint of a missing Host dependency — either reorder so the referenced slice comes first, or reword to remove the reference.
- Do not embed logic-level code in the spec. Indicative shapes (API contract, JSON payload, type signature) only. Function bodies, database queries, control flow are out of scope here.
