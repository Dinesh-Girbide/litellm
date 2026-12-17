# Design probe gate

Read this from `/anthara:start` Step 3, for a Small feature or Larger feature whose work has a visual UI (UI-touching `yes`). Every closed question below is asked per `antigravity-conventions.md#ask-the-user`; open questions are plain text, one per turn.

The gate decision depends on the design state and UI-touching flag derived in Step 2:

| Design state | UI-touching | First spec? | Action |
|---|---|---|---|
| Greenfield | yes | any | Run **full design probe** |
| Greenfield | no | — | Skip — no visual UI |
| Brownfield-no-system | yes | any | Run **extract-and-confirm probe** |
| Brownfield-no-system | no | — | Skip |
| Brownfield-with-system | yes | yes | Run **alignment check** (one question to ask the user) |
| Brownfield-with-system | yes | no | Skip — design system answers it |
| Brownfield-with-system | no | — | Skip |

"First spec" = `docs/specs/` is empty or does not exist (already checked in Step 2).

**Full design probe (greenfield).** Respect per-turn budget — one open question per turn, ask the user for all closed questions:

1. Open: *"Name two or three products whose look and feel you admire. What should this product learn from each?"*
2. ask the user — Density: *dense and information-rich / balanced / spacious and minimal*.
3. ask the user — Tone: *precise and clinical / professional and warm / playful and consumer / utilitarian*.
4. ask the user — Color mode: *light / dark / both / follow system*.
5. ask the user — Motion: *none / subtle / expressive*.
6. Open: *"In one word, what should a user feel the first time they use this?"*
7. ask the user — Accessibility floor: *WCAG AA / WCAG AAA / legally mandated minimum*.

**Extract-and-confirm probe (brownfield-no-system).** Read existing UI source files first, then:

1. Summarize the visual conventions you observed: dominant layout patterns, styling approach, color palette, type scale. Keep to 3-5 bullets. Describe in neutral terms — do not name specific libraries unless the user already has.
2. ask the user — Direction: *keep these conventions and formalize them / evolve in some areas (ask which) / stop drift, do not evolve*.
3. Open: *"What visual anti-patterns do you want explicitly banned going forward?"*

**Alignment check (brownfield-with-system, first spec).** Ask the user once: *"I found a design system doc at [path]. Should new features follow it as-is, or has the direction evolved since it was written?"* Options: *follow as-is / it has evolved — let me explain / I'll update design.md first*.
