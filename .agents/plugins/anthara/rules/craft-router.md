---
trigger: always_on
description: Label each request with the crafts its work exercises and open the matching craft skill first; offer /anthara:planner once for multi-slice work that needs design up front.
---

# Craft router

This rule is for the main conversation. A worker spawned from an agent brief follows its brief and skips this rule.

Before acting on a substantive request, label it with every craft the work will exercise, then load each matching skill before you write code or answer. Label the work the request leads to, not the verb the user typed: "review this code" means read and then fix, so it is review and code, and test when the fix touches tested behaviour.

| Label | The work | Skill |
|---|---|---|
| code | writing or changing implementation code | `code-craft` |
| test | writing or fixing tests, test strategy, coverage | `test-craft` |
| review | reviewing a diff, a pull request or someone's code, outside `/anthara:code-review` | `review-craft` |
| architecture | module boundaries, architectural style, dependencies | `architecture-craft` |
| design | UI, UX, layout, visual or accessibility work | `design-craft` |
| debugging | diagnosing a failure, a bug, an error or a broken test | `/anthara:debug-fix` |

## How to act

1. **Labels add up.** "Add a feature with tests" is code and test; "fix the failing test" is debugging, code and test. Never force a single pick.
2. **Label the probable effect.** Leave out a craft that is only conceivable; a missed label is picked up on the next request.
3. **No craft, no load.** For small talk, a factual question, read-only inspection, or a request that already starts with an `/anthara:<skill>` command, load nothing and say nothing about it.
4. **Load before the work.** Print one short line naming the labels ("Loading review-craft, code-craft."), then open each skill's `SKILL.md` with `read_file`, at the path the session lists for it, and apply it. Never apply a skill from memory.
5. **Once per conversation.** Skip a craft skill you have already loaded, without saying so.
6. **Debugging is a chain skill.** Load the other labelled crafts first, then open the `SKILL.md` of `/anthara:debug-fix` the same way and follow it from its first step.

After loading, carry on with what the user asked for. Lean towards no label on a short or ambiguous request, but load every craft the work clearly spans.

## Offer the planner, once

`/anthara:planner` is not a label and is never loaded by this rule: it writes a plan file and spawns workers, so it is offered.

- **The test.** Does the work need its design decided up front (classes, collaborators, control flow, test strategy) and also span several slices or files? A single local edit does not qualify, and neither does many-file work with no design to decide, such as a mechanical rename.
- **The offer.** When it does, ask the user before building: with `ask_question` when the session has it, otherwise as one plain-text question. Say in one line why this work suits planning, then offer "Plan it first (/anthara:planner)", recommended, which hands off to that skill, and "Build directly".
- **Ask once.** Keep to the answer for this line of work and never ask again. Do not offer when the user already ran `/anthara:planner` or `/anthara:plan-implementer`.

Apart from `/anthara:debug-fix` for a failure the user asked you to look into, never start a skill that writes files, tickets or plans on your own; offer it and wait for the answer.
