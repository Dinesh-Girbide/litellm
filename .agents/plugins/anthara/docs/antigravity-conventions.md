# Antigravity host conventions

Every Anthara skill, agent brief and rule runs on Google Antigravity. Where one of them needs a host capability — asking the user, handing off to another skill, spawning a worker, calling Fabric, tracking work — it cites a section of this file as `antigravity-conventions.md#<section>` instead of re-explaining it. Follow the cited section exactly. When Antigravity changes, this file is the one place that changes.

## Plugin root

`<plugin root>` is the absolute path of the installed `anthara` plugin directory. Skills and briefs write `<plugin root>/…`; substitute the absolute path whenever you open a file or run a command.

- **In a skill:** the plugin root is the directory two levels above the `SKILL.md` you are following (`<plugin root>/skills/<skill>/SKILL.md`). Antigravity lists every available skill together with the path of its `SKILL.md`; take the path from that list.
- **In an agent brief:** the plugin root is the absolute path the spawner passed in the spawn prompt.
- **When you spawn a worker:** always pass the plugin root as an absolute path in the spawn prompt (see [Spawn a worker](#spawn-a-worker)).
- Never write the plugin root into a file inside the user's repository; it is a machine-local path.

## Ask the user

Use this whenever a skill says *ask the user*.

1. **When the session has `ask_question`** — call it with a `questions` array. Each entry carries the `question` text, its `options`, and `is_multi_select`.
   - Send 1 to 4 closed questions in one call; each has 2 to 4 mutually exclusive options unless it is multi-select.
   - Put the recommended option first and end its label with ` (Recommended)`.
   - Never add an "Other" option of your own; the user can always answer in their own words.
2. **Otherwise** (the tool is missing, or the run is headless) — ask **one concise plain-text question** in chat. Name the choices inside the sentence and say which you recommend. Then end the turn and act only on the user's reply.

Rules that hold on both rungs:

- **At most one open-ended question per turn.** An open question is plain text, never `ask_question`.
- **Keep the skill's options and its recommendation.** Never trim a skill's option list to make it fit; a list that does not fit uses rung 2.
- **No answer.** If the answer comes back empty, take the recommended option and say in one line that you did.
- **Never use `ask_question` to ask for permission** to run a command, edit a file or call a tool; Antigravity's own permission question does that.

## Hand off to a skill

A hand-off moves the work from the current skill to another Anthara skill in the same conversation. Antigravity has no skill-invocation tool, so a hand-off is a read.

1. Say it in one line: *"Handing off to /anthara:<skill>."*
2. Open `<plugin root>/skills/<skill>/SKILL.md` with `read_file` and follow it from its first step **in the same turn**. The read is what records the skill's use in Fabric, so never follow a skill from memory.
3. Carry the context note the calling skill prepared (for example a `ROUTED FROM /anthara:start` block, or the `Plan:` / `Spec:` lines) as that skill's input, exactly as written.
4. The calling skill ends at the hand-off: none of its later steps run.

A hand-off is not a spawn: the destination skill runs in the current conversation on the current model. Never spawn a worker to run a chain skill.

## Run a skill as a sub-step

A sub-step borrows another skill for one bounded question and then gives control back. Unlike [Hand off to a skill](#hand-off-to-a-skill), it does not end the calling skill.

1. Open `<plugin root>/skills/<skill>/SKILL.md` with `read_file` and follow it in the same conversation, with the input the calling skill names (for example a `caller=<skill>` hint and the sub-question as the topic).
2. When the borrowed skill finishes, resume the calling skill where it left off.

## Spawn a worker

A worker is a separate Antigravity sub-agent that does one bounded job and hands back a result. Agent briefs (`<plugin root>/agents/<name>.md`) define Anthara's named workers; some skills spawn unnamed workers with an inline prompt instead. Workers never spawn workers.

**Recipe**

1. **Pick the agent.** A named worker's `TypeName` is the brief's `name` (for example `reviewer`). An unnamed worker uses `TypeName` `self`: a copy of the spawning agent's instructions and tools, on the same model, that starts with no conversation history. The skill's inline prompt is its whole task.
2. **Resolve the tier.** A worker's model is fixed by its brief's `model` field, not by the spawn call. `<plugin root>/docs/model-tiers.md` says which brief serves which tier; where a plan assigns a tier, spawn the brief that table names for it.
3. **Call `invoke_subagent`** with a `Subagents` array. Each entry carries:
   - `TypeName` — from step 1.
   - `Role` — a short human label for the job (for example `Slice 3.2 builder`).
   - `Prompt` — the first line is exactly ``Plugin root: `<abs plugin root>`.``, followed by the task inputs the spawning skill lists. A worker starts cold, with only its brief and this prompt, so the prompt carries every path and fact it needs.
   - `Workspace` — `inherit`. Anthara workers read and write the developer's own working tree; never give one a separate worktree.
4. **Wait for the hand-back.** A worker sends its result to its parent as a message when it finishes. Do nothing else until every worker you spawned has handed back; a worker that is still running is not a failed worker.

**Parallel fan-out.** Put every worker of the batch in one `invoke_subagent` call's `Subagents` array, then wait for all of them.

**Workers' tools.** A worker has only the tools its brief's `tools` list names, plus `send_message`, `call_mcp_tool`, `list_resources`, `read_resource` and `manage_task`, which every worker has. A brief with no `tools` list gets no tool for creating or changing files or running commands. A worker that finds it lacks a tool its brief needs stops and says so in its hand-back; the spawner then stops and tells the user, and never does the worker's job in its place. A brief's **Allowed actions** paragraph is the restriction a worker follows to the letter, and a spawner never asks a worker to act outside it. A worker calls only Fabric tools that need no permission question (see [Fabric tools](#fabric-tools)): a headless run has nobody to answer one, and an answer given in the main conversation does not carry over to a worker's.

**The findings ledger** lives in Fabric. The Anthara hooks speak for the workflow: when a review worker is spawned, Fabric issues it a review ticket and briefs it with the findings already recorded; when it stops without recording its review, a hook sends it back to do so. Fabric tells a review worker from any other by its `TypeName`, so spawn `reviewer`, `pack-reviewer` and `browser-verifier` under exactly those names.

## Fabric tools

Anthara's org memory is an MCP server. It is listed as `anthara_fabric` when the plugin came with the repository (the plugin folder carries its own `mcp_config.json`), and as `anthara-fabric` when it was added by hand with `scripts/setup.mjs`. When both are listed, use `anthara_fabric`. Antigravity loads its tools lazily, so call each one through `call_mcp_tool` with `ServerName` the listed name, `ToolName` the tool's name, and `Arguments` its arguments. Skills and briefs name a Fabric tool by its bare name:

- `search_memories`, `add_private_memory`, `add_shared_memory`
- `get_standards`, `get_relevant_standards`, `list_standard_packs`
- `get_status`
- `report_review_findings`, `list_review_findings`, `resolve_review_finding`

Rules:

- **Do not pass `anthara_session_id`.** A hook adds it to every Fabric call that needs it.
- **The setup step allows the tools skills and workers call; the memory writes ask.** Allowed: the three review tools, `search_memories`, `get_standards`, `get_relevant_standards`, `list_standard_packs` and `get_status`. `add_shared_memory` and `add_private_memory` have no allow rule, so Antigravity asks the developer before each call. That question is the one confirmation for a shared write: show the user what you are about to store, then call the tool, and do not also ask in chat.
- **When Fabric lists no tools or refuses a call for sign-in,** follow the plugin rule `fabric-sign-in`: do not retry, say that nothing was recorded, and give the sign-in steps. Then skip the Fabric step and continue; never block a skill on Fabric unless the skill says so.

## Other MCP servers

Antigravity lists every connected MCP server, with its tools, in the session. A server that is not in that list is not connected: say so and continue without it, never guess a tool name.

- Call a listed tool through `call_mcp_tool` with `ServerName` the server's name as listed, `ToolName` and `Arguments`.
- A tool with no allow rule asks the developer before it runs. That question belongs to the developer; never work around it.
- A skill that reads several servers calls them one after another unless the session runs tool calls in parallel by itself.

## Invoke a skill

**Users** start an Anthara skill by typing `/anthara:<skill>` in the message box, or by picking it from the `/` menu. When a skill tells the user to run another skill, write it as `/anthara:<skill>`.

**The model** loads a skill by opening its `SKILL.md` with `read_file` and following it. Use the path Antigravity lists for the skill.

- A **craft skill** (code-craft, test-craft, review-craft, architecture-craft, design-craft, ai-ergonomics, test-execution, browser-verification) is context: read it, apply it to the work at hand, and continue the current task. Load each craft at most once per conversation.
- A **chain skill** takes over the conversation: move to it with [Hand off to a skill](#hand-off-to-a-skill).

## Repository instructions

Antigravity loads `AGENTS.md` and `GEMINI.md` from the workspace folder and its parents by itself. Before working in a repository, also read `CLAUDE.md` when it is present, for repositories shared with other AI coding tools.

When the files disagree, `AGENTS.md` wins, then `GEMINI.md`, then `CLAUDE.md`. Tell the user in exactly one line per disagreement, naming the two files: *"AGENTS.md and CLAUDE.md disagree on <X>; following AGENTS.md"*. A skill that audits or writes repository instructions treats `AGENTS.md` as the primary file.

## Files and shell

- **Read** with `read_file`. **Create** with `write_file`. **Change** with `edit_file`.
- **Search and list** with `run_command` (`rg`, `grep`, `find`, `ls`, `git ls-files`); Antigravity has no separate search tool.
- **Run** builds, tests and git with `run_command`.

## Web research

- **Search** with `search_web` when the session has it.
- **Reading a page:** use the session's page-reading tool when it has one. Otherwise run `curl -sL <url>` with `run_command` when the sandbox and the permission settings allow network access, and read the text out of the response.
- **When neither is available,** say so, work from what the user and the repository provide, and ask the user to paste any page you need. Never cite a page you did not read.

## Track work

Antigravity shows the developer a step list through `update_steps`. When the session has that tool, keep one step per unit of work, follow the schema the tool declares, and keep at most one step in progress. When the session has no such tool, track nothing and carry on.
