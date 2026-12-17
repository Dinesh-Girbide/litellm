---
trigger: always_on
description: When to search Fabric memory, when and how to save to it (private or shared, only what the user asserted), and never to keep memory in local files.
---

# Fabric memory

This rule is for the main conversation. A worker spawned from an agent brief follows its brief and skips this rule.

Fabric is the only memory store. Call `search_memories`, `add_private_memory` and `add_shared_memory` through `call_mcp_tool` with `ServerName` `anthara_fabric`, or `anthara-fabric` when that is the Fabric server listed.

## Search before you answer

Call `search_memories` when the user:

- refers to past work, a decision, or anything "we" built;
- asks "how should we" or any question that ends in a decision;
- reports an error or asks for help debugging;
- asks for work that touches their stack, tools, conventions or preferences;
- names a person, project or term new to this conversation.

Do not search for an acknowledgement, a general-knowledge question, or something new the user is telling you (that is a save).

- **Narrow with `scope`:** `private` for this user, `shared` for the organisation, the default `all` only when it could be either.
- **Write the query like a query,** in the words a stored fact would contain: "ArgoCD production deploy" beats "how do we deploy things again".
- **Read the whole list.** Results carry no relevance score; a useful fact is often near the bottom. An empty result is normal.

## Save what the user tells you

After you respond, check whether the turn hit one of these, and only these: the user corrected your approach, stated a preference, made a decision about architecture, process or tooling, found a pitfall, or shared a reference URL. Also save whenever the user asks you to remember something.

- When one clearly applies, save without being asked and tell the user in one line: "Saved: <short summary>". Otherwise say nothing about memory.
- Search first, and do not store a fact that is already there.
- **Private or shared.** Use `add_private_memory` for a fact about this user and `add_shared_memory` for a fact about the team or the organisation.
- **A shared save needs the developer's confirmation.** Show the fact you are about to store, then call `add_shared_memory`. Antigravity asks the developer before either save runs; for a shared save that question is the confirmation, so do not also ask in chat. When the developer declines a save, drop it and do not retry.

## Write a fact that can be found again

- **Write only what the user asserted.** Fabric splits `data` into separate facts, so an inference you add becomes a stored preference nobody stated. If the user says they work on Windows only, that sentence is the fact; which shell to assume is your inference, never written. Leave out advice on applying the fact and details you only observed in the environment.
- **One fact, readable alone,** useful in a later conversation. Never save a task summary or the state of the session.
- **Name the subject and the kind of knowledge** (a preference, a decision, a pitfall, a convention); the fact's text is its only index. "Dinesh prefers Python 3.12 for new services" can be found; "Python 3.12" cannot. Add the reason when the user gave one.
- Pass `reference_time` when the conversation says when the fact became true. The save is queued, so a fact is not searchable at once.

## Never keep memory in local files

When asked to remember or save something, do not write it to a file in place of Fabric: no Antigravity knowledge item, no note in `AGENTS.md`, `GEMINI.md` or a rules file, and no memory file in the repository or the home folder. An edit to a repository's instruction files that the developer asked for is ordinary work, not memory.

When Fabric lists no tools or refuses the call, follow the plugin rule `fabric-sign-in` and tell the user the fact was not saved. Do not store it anywhere else.
