# Design context and the feature-level layout probe

Read this from `/anthara:spec-writer` Step 4 when the feature touches a UI. Closed questions are asked per `antigravity-conventions.md#ask-the-user`.

**Pull Design context.** Check in this priority order: (1) `Design direction` field in the `/anthara:start` context note — if populated, inherit it and skip any probe; (2) `Design context` theme under §5 Findings of the discovery brief — read it; the spec inherits direction. UI slices reference design tokens / patterns from this context in their mockups and ACs.

If neither source has design direction (older brief, no context note, or both set to "none — probe skipped"), and the project touches a UI, run an inline design probe before writing UI slices. Use the same dual-mode logic as discovery's design probe:

- *Greenfield* — short interview about references, density, tone, mode, motion, accessibility, worst-case environment. ~5-7 turns; per-turn budget; expert-designer voice.
- *Brownfield* — scan the codebase for framework, component library, theme files, color palette, dominant patterns. Summarize, confirm direction with the user, capture anti-patterns and don'ts.
- *Brownfield-with-system* — read `design.md` (or theme/tokens file) and inherit verbatim; ask only if drift appears in the codebase.

Capture the result inline in §1 Overview or as part of the Type ontology — do not invent a new spec section.

If a `design.md` file exists at repo root or `/docs`, cite it as a numbered source in Sources and reference it from UI-touching slices.

**Feature-level layout probe (always, when the feature touches UI).** Even when `design.md` exists or design context is inherited from the brief, the *layout of THIS feature* has not been decided — the design system is system-level; layout is feature-level. Probe explicitly: ask the user (one or two calls, multiple questions per call):

- Primary surface shape: *list / table / cards / split-pane / canvas / kanban / other*.
- Secondary navigation: *top tabs / sidebar / breadcrumb / none*.
- Detail-view treatment: *side-panel / full-page / modal / inline expand*.
- Filter / search placement: *sidebar / top bar / inline / none*.
- Empty / loading / error state shape: *minimal / spotlight / illustration*.
- Density: *match design.md default / dense / generous*.

For novel surfaces with no obvious template (e.g., an entirely new product area), add one open question: *"What's the simplest layout that could plausibly work? Name two products with adjacent shapes."*

The answers feed slice mockups (ASCII screen layouts) and AC specifics. Inheriting design tokens from `design.md` does not exempt the skill from probing layout.
