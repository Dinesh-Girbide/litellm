# Model tiers — the single source of truth

Anthara references models only by **capability tier**, never by concrete model name. This file is the one place that maps a tier to an Antigravity model setting. Changing the lineup means editing only this file and the `model` field of the briefs it lists; nothing else in the plugin names a model.

## The tiers

| Tier | Brief `model` value | Use it for |
|---|---|---|
| `best` | `pro` | Hardest reasoning: plan authoring, new abstractions, intricate coordination |
| `excellent` | `pro` | The default coding tier |
| `fast` | `flash` | High-volume, low-complexity work |

Antigravity documents four `model` values for a brief: `inherit`, `flash_lite`, `flash` and `pro`. Anthara uses `pro` and `flash`. `best` and `excellent` both resolve to `pro`, because Antigravity has no setting above it.

## How resolution works

On Antigravity a worker's model is fixed by the `model` field in its brief's frontmatter. `invoke_subagent` takes no model, so a tier is honoured by **choosing which brief to spawn**, never by passing a value at spawn time.

1. A tier (`best` / `excellent` / `fast`) appears in a plan or a skill instruction.
2. The spawning skill looks up the brief for that worker and tier in the table below.
3. It spawns that brief by name, following `antigravity-conventions.md#spawn-a-worker`.

## Which brief serves which tier

| Worker | `best` / `excellent` | `fast` |
|---|---|---|
| Slice build | `slice-builder` | `slice-builder-fast` |
| Review (`reviewer`, `pack-reviewer`, `browser-verifier`) | its one brief, on `pro` | its one brief, on `pro` |
| Every other named worker | its one brief, at the tier its brief declares | its one brief |

`slice-builder-fast` exists only so a plan's `fast` slices run on the fast model; it follows the same instructions as `slice-builder`.

A skill that runs in the main conversation (for example `/anthara:planner`, which is meant for the `best` tier) runs on whatever model the developer has selected. It cannot change it; when the tier matters, the skill tells the developer which model setting to pick before continuing.

## Tier definitions

### `best`

The strongest model. The orchestrator (`/anthara:start`) and the planner are meant for `best`: they triage the work and author the plan once per ticket, so the most consequential reasoning step gets the strongest model. Assign `best` to a slice when the logic is genuinely hard — non-trivial algorithms, state machines, intricate coordination, or new abstractions the slice must design.

### `excellent`

The default coding tier. Assign `excellent` to slices doing standard implementation work — the bulk of features and well-understood changes.

### `fast`

Assign `fast` to high-volume, low-complexity work where latency and cost dominate and the task shape is obvious — CRUD passthrough, rendering an existing field, wiring an existing utility, localized edits.

## Changing the lineup

When Antigravity's model settings move, edit **only the tables above and the `model` field of the briefs they list**. The repository validator rejects a `model` value outside the four Antigravity documents.
