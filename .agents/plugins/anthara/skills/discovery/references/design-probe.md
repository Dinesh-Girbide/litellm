# Design state and design probe

Read this from `/anthara:discovery` Step 2 (design state detection) and again at the tail of Step 3 (the probe). Closed questions are asked per `antigravity-conventions.md#ask-the-user`; open questions are plain text, one per turn.

## Design state (Step 2)

**Detect design state** for the project. This routes the design probe in Step 3. Detection is stack-agnostic — look for the *role* each file plays (UI source, design authority, token definition), not the specific framework or filename:

- *Greenfield* — no UI source files, no component library config, no visual design docs in the repo. Or no repo at all.
- *Brownfield* — UI source files present (components, views, screens, templates, or similar); component library or styling system detectable from config or import patterns; but no formal design doc and no authoritative token/theme file.
- *Brownfield with system* — `design.md` exists at repo root or `/docs`; OR an authoritative token/theme/variable file is present and named as the source of truth (any stack: CSS custom-properties file, token JSON, theme module, variables file, etc.).
- *Ambiguous* — mixed signals. Ask the user once.

## Design probe (tail of Step 3)

**Design probe — at the tail of elicitation.** Once the corpus has stabilized and findings have settled, run a focused design probe before moving to synthesis. Skip if the context note from `/anthara:start` already carries a populated `Design direction` field (meaning start ran the probe before routing here — inherit that answer and record it as a finding without re-asking). The probe shape depends on the design state detected in Step 2.

*Greenfield (or no design system yet)* — the user is building from a blank canvas; act like a senior product designer interviewing the founder. Bring expertise, name references. Per-turn budget applies — open questions one at a time, ask the user for closed questions:

- *"Name three products you admire — and one thing each does that this product should learn from."* (open)
- ask the user — Density preference: *dense (Linear, Notion) / balanced / generous (Stripe, Vercel) / minimal (Apple, Granola)*.
- ask the user — Tone: *clinical-precise / professional-warm / consumer-playful / industrial-utility*.
- ask the user — Mode: *light / dark / both / respect-system*.
- ask the user — Motion tolerance: *none / subtle / expressive*.
- *"In one word, what should the user feel using this?"* (open)
- ask the user — Accessibility commitment: *WCAG AA / WCAG AAA / regulated context (legal floor)*.
- *"What is the worst-case user environment — phone in poor light, screen reader, low-bandwidth, regulated workstation?"* (open)

*Brownfield (UI exists, no formal system)* — extract conventions from what's already there; do not invent. Summarize the extracted state first, then confirm direction:

1. Scan: UI source files for dominant layout patterns, styling approach (utility classes / CSS-in-JS / stylesheets / native styles / etc.), color palette, type scale, dominant component patterns, screenshots or mockups in `docs/`.
2. Summarize what was found in 4-6 bullets in neutral, stack-agnostic terms. For example, one possible summary might read: *"I see Tailwind + shadcn/ui + a 9-step neutral palette + Geist Sans for headings, JetBrains Mono for code. Dominant patterns: card-with-actions, two-column dashboard, modal-confirm-destructive."* Your summary should use whatever terms fit the actual codebase — this example is one of many possible shapes.
3. ask the user — Direction: *keep verbatim and formalize / evolve some areas (which) / stop drift, do not evolve*.
4. *"Anti-patterns you want banned (e.g., inline styles, custom shadows, ad-hoc colors)?"* (open)
5. *"Anything in the existing UI that does NOT represent the direction — places where new screens should NOT match what is there?"* (open) — catches the *"we ship like X, not like Y, even though both exist"* case.

*Brownfield with system (`design.md` or theme files exist)* — read it, summarize, ask if anything has drifted or wants to evolve. No fresh probe needed unless the user signals one.

The probe outputs land in §5 Findings as a `Design context` theme (see `references/canonical-doc-skeleton.md`). `/anthara:spec-writer` reads this theme when generating UI slices.
