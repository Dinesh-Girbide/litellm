# Fabric integration

Read this from `/anthara:spec-writer` before the first Fabric call of Step 4.

When fabric MCP is reachable, spec-writer is stateful across sessions and projects via prefix-tagged entries in fabric's shared memory (see `<plugin root>/docs/fabric-adoption.md` for the full convention). Fabric tools are called per `antigravity-conventions.md#fabric-tools`: for a shared write, show the entry first; Antigravity's own permission question is its one confirmation.

**Emission moments — write structured entries when a decision locks:**

- **Step 4 architecture probe — on style lock:** `add_shared_memory("[ARCHITECTURE <project> style=<X> rationale=<Y> outcome=in-progress]")`. One per project. `<project>` is the `owner-repo` slug from `git remote get-url origin`.
- **Step 6 slicing — on module-boundary lock:** for each module whose ownership and interaction pattern is decided, `add_shared_memory("[BOUNDARY <project> module=<X> owns=<Y> interacts-via=<Z> with=<W>]")`.
- **Step 4 design probe — on canonical token / pattern:** `add_shared_memory("[DESIGN-TOKEN <project> token_type=<X> name=<Y> value=<Z>]")` or `[DESIGN-PATTERN <project> name=<X> used-for=<Y>]`.
- **Step 8 closure loop — on slice decision-lock meeting the three-criterion ADR threshold (D3):** `add_shared_memory("[DECISION <project> slice=<id> chose=<X> why=<Y>]")`. High threshold; don't emit Decision entries for every slice — only when the three-criterion test passes (hard-to-reverse + surprising-without-context + real-trade-off).

**Query moments — read prior org context before proposing:**

- **Step 4 architecture probe — before proposing a style:** `search_memories("[ARCHITECTURE", scope="shared", limit=20)` to surface prior org architectures + outcomes. Cite count and closest match in the recommendation.
- **Step 6 slicing — before locking module boundaries:** `search_memories("[BOUNDARY module=<X>", scope="shared", limit=10)` per module to surface prior ownership patterns.
- **Step 4 design probe — before proposing tokens:** `search_memories("[DESIGN-TOKEN", scope="shared")` and `search_memories("[DESIGN-PATTERN", scope="shared")` to surface canonical tokens / patterns and any prior deviations.
- **Step 8 closure loop — when a similar question recurs:** `search_memories("[DECISION slice=<topic>", scope="shared")` to cite prior decisions.

Skip both emission and queries silently when fabric is unreachable; the spec still synthesizes from session decisions.
