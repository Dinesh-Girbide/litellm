# Slice reachability, ordering and ADRs

Read this from `/anthara:spec-writer` Step 6 before ordering the slices. The order confirmation is asked per `antigravity-conventions.md#ask-the-user`.

**No Verification block, no module list.** How a slice is confirmed working (full suite, migrations, browser flow, accessibility) is authored by `/anthara:planner` in the plan's per-slice entry, and which modules a slice touches is derived by `code-orienteer` from the actual codebase at plan time. Both are instructions to the build agent, not commitments the user signs — they do not belong in the spec, and naming modules at spec time only guesses at what the orienteer will read properly later.

**Reachability — the wiring contract.** Each slice declares an Entry and one or more Hosts in the §3 slice index's `Entry` and `Reached from` columns. The Entry is the outermost user-reachable thing the slice exposes (a screen, button, CLI subcommand, HTTP endpoint, webhook subscriber, scheduled job). A Host is the surface that contains the Entry — an earlier slice's Entry verbatim with its slice number, or `root` for the legitimate first surfaces (the app shell, the CLI entry point, the public API root). When the same Entry is reachable from multiple Hosts, list every Host in the cell. These two columns turn slice ordering into a mechanical dependency graph rather than a narrative — the next instruction in this step uses them.

**Order slices by the surface-DAG.** Draft the slice list internally first, then derive the order mechanically from the `Reached from` column: build a directed graph where each slice points to the slice that owns each Host it names (a slice reached from `root` depends on nothing); topologically sort. Slices with `root` come first; every other slice is ordered after every slice it depends on. A cycle or a dangling Host (one that doesn't match any earlier slice's Entry verbatim, and isn't `root`) is a spec defect — resolve it before surfacing the order to the user. The topo-sort is the proposed build order; the user verifies each slice as `/anthara:plan-implementer` builds it, so the order IS the verification sequence.

Ask the user to confirm:

- *Confirm proposed order:* the topo-sort of the surface-DAG (root surfaces first → slices that attach to them → slices that attach to those).
- *Adjust the order:* user supplies a new order in a follow-up open question. Any change must still respect the DAG — a slice cannot be moved ahead of a Host it depends on.
- *Split or merge slices:* when granularity is off — *"slice 3.2 is doing too much; want to split into 3.2 and 3.3?"*

The order is the build sequence. `/anthara:plan-implementer` executes slices strictly in this order, one at a time. Decide order deliberately here; reordering after plan-implementer runs is expensive.

**No forward references in slice prose.** Before surfacing the spec, scan slice descriptions and AC text for patterns like `(slice 3.X)` or `see slice 3.X` where 3.X appears *after* the current slice in the order. Each match is a defect: either reword to remove the reference, or move the referenced slice earlier (which it should already be, if its Entry is genuinely a Host of the current slice). This lint catches the exact failure mode that produced the Lane spec's unreachable-feature cascade — slice 3.14's AC saying *"Detail view (slice 3.15) shows..."* when 3.15 hadn't been built yet.

**Effort/Risk evaluation pass (MODERATE/HIGH risk only).** When the risk hint is MODERATE or HIGH, group slices by effort (small / medium / large) and risk (low / med / high) before locking the order. Surface a one-line summary — *"Slices 3.1, 3.2 are small/low; slice 3.3 is large/high (Recall.ai integration with no idempotency); slices 3.4-3.7 are medium/medium."* If the DAG order concentrates risk in early slices, propose one wildcard reorder and ask the user: *"Slice 3.3 is the highest-risk piece. Tackle it first to surface failures early, or keep the DAG order?"* Any reorder must still respect the surface-DAG — a slice cannot be moved ahead of a Host it depends on. LOW risk skips this pass.

**Three-criterion ADR threshold (in-spec decisions).** When a slice locks a choice that meets ALL THREE criteria, propose a slice-level ADR alongside the slice:

1. **Hard to reverse** — the cost of changing your mind later is meaningful (data migration, contract change, breaking change to downstream consumers).
2. **Surprising without context** — a future reader will wonder *"why did they do it this way?"*.
3. **Result of a real trade-off** — there were genuine alternatives and you picked one for specific reasons.

If any of the three is missing, skip the ADR. Threshold is intentionally high — don't ADR-spam. Propose at most one ADR per slice. ADRs live at `docs/adr/<NNNN>-<slug>.md` (one per file, decision-numbered) when the project has an ADR convention, or reference from spec §6 Open questions when it doesn't.
