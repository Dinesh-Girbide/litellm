# Fabric adoption

How Anthara skills use [Fabric](https://github.com/anthara-ai/fabric) — the org's context engineering platform — to become *stateful* across sessions and across projects. Phase 1 contract; this is what's live in the plugin today.

On Antigravity every Fabric tool below is named by its bare name and called through `call_mcp_tool` on the Fabric server, `anthara_fabric` or `anthara-fabric` (`antigravity-conventions.md#fabric-tools`). The two memory-write tools (`add_shared_memory` and `add_private_memory`) ask the developer before each call, so only a skill running in the main conversation writes a memory; a spawned worker never does.

## What changes after fabric adoption

**Anthara becomes stateful.** Skills accumulate structured knowledge in fabric's shared memory as decisions are made; later sessions read that knowledge back and surface it proactively. The third spec feels materially faster and sharper than the first because the architecture decisions, module boundaries, glossary terms, and patterns from prior projects are inherited.

**With fabric** (current behaviour after Phase 1):
- spec-writer's architecture probe surfaces prior org decisions: *"Your org has 4 prior architecture decisions; closest match is anthara-api (modular monolith, shipped clean). Recommend match?"*
- discovery's Glossary Challenge surfaces cross-project term conflicts: *"You're calling this Workspace — 3 other projects use Tenant for the concept."*
- Closure loops cite prior decisions: *"Last spec locked pagination as cursor-based. Same rationale here?"*
- Pack-canonical terms (HIPAA's "Protected Health Information", PCI's "Cardholder Data", WCAG contrast levels) seed automatically — no re-deriving what the regulator already defines.

**Without fabric** — skills behave like current Anthara (no prior-knowledge surfacing). The session works; it just isn't stateful.

## Why no committed view-files (CONTEXT.md, ARCHITECTURE.md, etc.)

A prior design explored generating `CONTEXT.md` / `ARCHITECTURE.md` / `BOUNDARIES.md` / `design.md` as exported views over fabric's graph. Phase 1 dropped that — fabric is the canonical store, no parallel committed files.

Trade-offs accepted:
- Git history for terms / decisions / module boundaries lives in fabric's temporal facts (`valid_at`, `invalid_at`, `expired_at`), not in `git log`.
- Code-review surface for those artifacts is deferred to a future fabric review UI.
- Offline reading is unavailable for those artifacts.
- New devs require fabric MCP from session one.

The win: a single source of truth, no drift between files and fabric, no merge-conflict surface on those files, and the design matches the long-term direction.

## Prefix conventions for `add_shared_memory`

Anthara skills write structured facts to fabric's shared org graph via `add_shared_memory(data="...")`. Each fact opens with a square-bracketed prefix identifying the type + the project. That prefix lives **inside the `data` string** — it is not an argument. The fact text is the only thing search matches against, which is exactly why the prefix convention exists. Fabric's administered ontology — the entity and relationship types seeded and managed on the fabric side — extracts the inner content as entities and relationships.

| Prefix | Shape | Emitted by |
|---|---|---|
| `[GLOSSARY <project> term=<X> status=<candidate\|confirmed\|canonical> def=<Y>]` | Canonical or candidate domain term with definition | discovery (on Canonical-Term Proposal); start (pack-canonical seeding) |
| `[DECISION <project> slice=<id> chose=<X> why=<Y>]` | A choice locked in a spec slice | spec-writer (on slice lock); closure-loop |
| `[PATTERN <project> name=<X> applied-at=<slice-ref> outcome=<X> failure=<Y>]` | A named pattern's application and observed outcome | plan-implementer (on slice completion) |
| `[ARCHITECTURE <project> style=<modular-monolith\|serverless\|...> rationale=<Y> outcome=<shipped\|N-incidents\|...>]` | Project architectural style decision | spec-writer (after architecture probe locks) |
| `[BOUNDARY <project> module=<X> owns=<Y> interacts-via=<event-bus\|direct-call\|...> with=<module-name>]` | Module ownership boundary + interaction pattern | spec-writer (during slicing) |
| `[DESIGN-TOKEN <project> token_type=<color\|spacing\|typography\|...> name=<X> value=<Y> pack=<wcag-aa\|...>]` | Canonical design token | spec-writer / discovery (design probe); start (pack-canonical seeding) |
| `[DESIGN-PATTERN <project> name=<X> used-for=<Y>]` | Reusable design pattern | spec-writer (design probe) |
| `[COMPLIANCE-CONTROL <project> pack=<X> control_id=<Y> description=<Z>]` | A specific compliance control bound to the project | start (pack-canonical seeding); read back by the reviewers when they consult controls |

Two prefixes describe one person rather than the project, so they are written with `add_private_memory` and read back with `scope="private"`. Keeping them private stops one developer's handles and manager reaching the whole org, and stops a `limit=1` profile read on a shared project returning a colleague's profile.

| Prefix (private) | Shape | Emitted by |
|---|---|---|
| `[INBOX-PROFILE <project> role=<X> tools=[<Y>,<Z>] tz=<TZ> usernames={...} manager=<name>]` | User's `/anthara:inbox` profile (role, channels, time zone, usernames, manager) — set once during the first-run wizard | inbox (first-run wizard) |
| `[INBOX-LEARNED <project> fact=<X> learned-from=<row-ref or invocation context>]` | A fact the user explicitly taught `/anthara:inbox` during a curiosity-ask answer or a "remember that..." utterance | inbox (Step 9 row-action follow-up) |

**Project slug** is the `owner-repo` from `git remote get-url origin` (e.g., `github.com/anthara-ai/plugin` → `anthara-ai-plugin`). Use this as `<project>` in every prefix so cross-project queries can filter or aggregate.

**Field order matters** — the prefix conventions above are positional after `<project>`. Skills should emit in the order shown so search-by-prefix-substring works.

**Spaces inside values** — wrap values containing spaces in single quotes inside the brackets: `term='Protected Health Information'`. The entry stays one shared-memory write.

**Optional write arguments** — both `add_shared_memory` and `add_private_memory` take two optional arguments alongside `data`:

- `reference_time` — when the fact *became true*, when the conversation says so (*"we moved to ArgoCD in March"*). Omitted, the fact is stamped now. Pass it whenever a fact is being recorded retroactively; without it a late write about an old decision looks newer than the decision that superseded it, and point-in-time reads (`as_of`, below) get the order wrong.
- `name` — a short label, max 1000 chars; defaults to the opening of `data`. Worth setting when the bracketed prefix would make that default label useless.

Writes are queued and extracted asynchronously: the call returns `{task_id, scope, org_id, fact_preview}` (`org_id` is null on a private write; no episode id is published), and the fact is not searchable the instant it returns.

## Query patterns for `search_memories`

Skills retrieve prior knowledge via `search_memories(query="...", scope="all", limit=10, as_of=None)` — every argument optional. The query is a free-text string matched against the text of the stored facts, across the org graph and the user's private graph.

The memory surface is exactly these three tools: the two writes above and this search. Precision comes from `scope` plus a well-formed query, described below.

**Prefix-substring queries** — the cheapest pattern:

```
search_memories("[ARCHITECTURE", scope="shared")           → all prior architecture decisions
search_memories("[GLOSSARY term=Workspace", scope="shared") → all uses of "Workspace" as a term
search_memories("[BOUNDARY module=scheduling", scope="shared") → prior boundaries on the "scheduling" module
search_memories("[DECISION slice=5.3.1", scope="shared")   → prior decisions tied to slice 5.3.1
```

The prefix is matched as text, so entries carrying it come back and unrelated entries sink.

**Scope is the precision lever** — `scope="private"` searches only the caller's own graph; `scope="shared"` searches every graph the caller can read *except* their own (today that is the org graph); `scope="all"` (the default) searches both. Which graphs a caller can read is decided from their session, never from an argument. Every prefix in the shared table above is written with `add_shared_memory`, so **pass `scope="shared"` on those prefix queries**: it keeps a developer's private note that happens to mention "architecture" out of an architecture probe. The two `[INBOX-…]` prefixes are written with `add_private_memory`, so their reads pass `scope="private"`. Use `scope="private"` likewise for any fact about the individual developer (their preferences, habits, corrections). Leave it at `"all"` only when the answer could genuinely be either.

**Write the query like a query** — it is matched against fact text, so use the words a stored fact would itself contain: the project slug, the module, the technology, the term. Strip conversational filler.

**There is no score to threshold on** — results come back as a list of facts in the graph engine's own order. The response carries no relevance score, so no skill may filter by one; read down the list and judge each fact on its text. Bound the volume with `limit` (1–100, default 10) rather than by discarding a tail.

**Status** — each fact carries a `status` of `active`, `invalid` or `expired`, plus `valid_at` for "most recent first" ordering. A search *with* a query returns active facts only, so in the common case there is nothing to filter. Two paths surface superseded facts deliberately:

- `as_of=<datetime>` (query searches only) — facts as they stood at that moment, including ones since invalidated. This is the drift-investigation path (*"why did this decision change?"*).
- a search with **no** `query` — the facts the newest memories produced, each carrying its own status. `as_of` is refused on this path.

**Cross-project queries** — when querying without a `<project>` constraint, results span all projects in the org. This is the cross-project intelligence path — *"how have similar features been built before?"* — and is the point of fabric adoption.

**Per-project queries** — include `<project>` in the query string to filter to the current project: `search_memories("[GLOSSARY anthara-plugin term=...", scope="shared")`.

## Pack-canonical seeding (start skill)

On first `/anthara:start` per repo, the start skill:

1. Calls `get_standards(<owner/repo>)` to discover active packs (HIPAA, PCI, WCAG, SOC 2, FDA SaMD, OWASP, Clean Code).
2. For each pack's canonical terms — HIPAA's "Protected Health Information", PCI's "Cardholder Data", WCAG's "WCAG AA contrast 4.5:1", etc. — calls `add_shared_memory` with the appropriate prefix:
   - Compliance terms → `[GLOSSARY <project> term='...' status=canonical derived_from_pack=<pack> def='...']`
   - Compliance design tokens (WCAG contrast levels, focus indicators) → `[DESIGN-TOKEN <project> ... pack=<pack>]`
   - Compliance controls → `[COMPLIANCE-CONTROL <project> pack=<pack> control_id=<id> description='...']`

**Idempotency.** Graphiti deduplicates by content, so re-running start on an already-seeded repo is safe. No "is it already seeded?" check is needed; the seeding step runs every time start runs, and Graphiti silently dedupes.

**Pinned status.** Pack-canonical entries write with `status=canonical` from the start. They can't be sharpened away — discovery and spec-writer surface them as authoritative when a related term comes up in conversation.

## Skill-by-skill: with vs without fabric

### discovery
- **Without fabric:** runs from scratch every time. Glossary Challenge has nothing to challenge against.
- **With fabric:** Glossary Challenge surfaces prior canonical terms (*"3 prior projects call this concept Tenant"*); pack-canonical terms are pre-seeded; new candidate terms get written on Canonical-Term Proposal hits.

### spec-writer
- **Without fabric:** generic playbook for every architecture probe, slicing, design probe.
- **With fabric:** architecture probe cites prior org architectures with outcomes; slicing inherits module boundary patterns; design probe inherits canonical tokens; closure loop cites prior Decision records.

### plan-implementer
- **Without fabric:** each slice implementation is independent; no cross-slice pattern recognition.
- **With fabric:** known patterns get recognized when applied; Decision records read at slice start so slice-builder has the rationale in scope.

### reviewer (review-craft, agents/reviewer.md)
- **Without fabric:** reviews against pack rules only.
- **With fabric:** consults prior Decisions and ComplianceControls; surfaces mismatches between the slice and the project's locked decisions.

### start
- **Without fabric:** triages and routes.
- **With fabric:** also seeds pack-canonical terms on first session per repo so downstream skills have regulator-canonical vocabulary available immediately.

## Long-term direction

Phase 1 (this doc) uses fabric's administered ontology + prefix conventions over `add_shared_memory`. Sufficient for the visible-diff target.

**Phase 2 (future, fabric-side ticket)** would add:
- `prepare_context(task, args)` MCP tool — task-shaped context delivery in one call instead of multi-call orchestration in skills.
- Optionally: custom ontology registration (`Term`, `Decision`, etc. as first-class entity types) for precision filtering and entity-type-aware queries.
- Optionally: per-project standalone graphs for stronger isolation.

Phase 2 lands only if Phase 1 surfaces friction that those additions would solve.

The plugin's *direction* doesn't change between Phase 1 and Phase 2 — fabric remains the source of truth, no committed view-files. Phase 2 sharpens the implementation; Phase 1 establishes the contract.

## What to do when fabric is unreachable

Every skill gracefully degrades: if `add_shared_memory` or `search_memories` fails, the skill continues with current-session reasoning only. No prior-knowledge surfacing. Surface the degradation explicitly in the skill's run summary so the user knows what they're missing.

The skill's degraded behavior matches the current pre-fabric Anthara experience. Nothing breaks; the stateful features simply don't fire.
