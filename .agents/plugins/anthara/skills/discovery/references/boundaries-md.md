# `BOUNDARIES.md` (greenfield only)

Read this from `/anthara:discovery` Step 8 before generating `BOUNDARIES.md`.

If the project is greenfield (per Step 2 design / architecture state), generate a `BOUNDARIES.md` file alongside the discovery brief. Source the modules from one or both of:

- *Kinds-of-modules or bounded-contexts findings in §5 Findings* — when synthesis surfaced module-level structure as part of the corpus theme(s).
- *§3 Type ontology's kinds-of-users + kinds-of-data + kinds-of-events* — even without an explicit "modules" theme, these together imply natural bounded contexts (e.g., a "scheduler" user + "appointment" data + "appointment-created" event → a Scheduling context).

If neither source has enough signal to draw 2+ distinct modules, skip — the architecture probe in `/anthara:spec-writer` will handle module decomposition when the spec materializes.

`BOUNDARIES.md` captures the proposed module boundaries before any code exists:

```markdown
# BOUNDARIES — <project-slug>

> Derived from discovery brief <link>. Bounded contexts and their relationships.

## Modules

### <Module name>
- **Owns:** <data + behavior owned, drawn from §3 type ontology>
- **Knows about:** <other modules this depends on, if any>
- **Anti-corruption layer required at:** <seams with external systems or other contexts>

### <Module name>
...

## Dependency direction

<Mermaid graph: which modules can import which>

## Forbidden patterns

- <e.g., cross-context imports without an anti-corruption layer>
- <e.g., shared mutable state via singletons>
```

Brownfield with established module layout: skip — boundaries are observable from code; `code-orienteer` will capture them at plan-implementer time. Brownfield with no clear layout: skip — `/anthara:spec-writer`'s architecture probe handles it.
