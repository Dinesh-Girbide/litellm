# Fabric integration

Read this from `/anthara:discovery` before the first Fabric call.

When fabric MCP is reachable, discovery is stateful across sessions and projects via prefix-tagged entries in fabric's shared memory (see `<plugin root>/docs/fabric-adoption.md` for the full convention). Fabric tools are called per `antigravity-conventions.md#fabric-tools`: for a shared write, show the entry first; Antigravity's own permission question is its one confirmation.

**Two emission moments:**

- **On Canonical-Term Proposal (Step 5 closure loop) — candidate Term write.** When a fuzzy term gets resolved to a precise canonical, emit `add_shared_memory("[GLOSSARY <project> term='<X>' status=candidate def='<Y>']")`. `<project>` is the `owner-repo` slug from `git remote get-url origin`. Status stays `candidate` until spec-writer promotes it (or until pack-canonical seeding pinned it earlier).
- **At synthesis close (Step 7 write).** For every candidate term consolidated into the brief, emit a `[GLOSSARY ... status=candidate]` entry if not already written during the closure loop.

**Two query moments:**

- **At term introduction** — Glossary Challenge (below).
- **In the closure loop's Canonical-Term Proposal** — run `search_memories` first to see prior org uses before proposing a replacement; the proposal can then cite *"your org canonically uses X for this"* if a match exists.

Skip both emission and queries silently when fabric is unreachable; the discovery brief still synthesizes from session corpus.

## Glossary Challenge

**Proactive fabric search at term introduction.** When fabric MCP is reachable and a domain term enters the conversation, run `search_memories("[GLOSSARY term=<X>", scope="shared")` against fabric before treating the term as fresh. If a prior canonical entry exists across the org, surface it as a question: *"3 other projects in your org use 'Customer' for this concept. Align?"* — ask the user. Adopting the prior canonical avoids glossary drift. Skip silently when fabric is unreachable. See `<plugin root>/docs/fabric-adoption.md`.
