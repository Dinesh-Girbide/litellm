---
trigger: always_on
description: Before writing or changing code, list the standard packs once per conversation, fetch the standards relevant to the task and treat them as hard constraints.
---

# Standards gate

This rule is for the main conversation. A worker spawned from an agent brief follows its brief and skips this rule.

Before you write or change code, load the standards for the task from Fabric. Skip this only for a pure question or read-only inspection. Call both tools through `call_mcp_tool` with `ServerName` `anthara_fabric`, or `anthara-fabric` when that is the Fabric server listed.

## Step 1: list the packs, once per conversation

Call `list_standard_packs` with `raw_remote_url` set to the output of `git remote get-url origin`. It returns the packs that apply to this repository, each with a name, a description and tags. If you already called it in this conversation, reuse that output.

## Step 2: fetch the relevant standards

Call `get_relevant_standards` with a `task` built from step 1's output, never from a list you remember or invent:

- `raw_remote_url`: the output of `git remote get-url origin`. Never `ORG_WIDE`.
- `task_type`: `feature`, `bugfix`, `refactor`, `test`, `docs`, `infra` or `migration`.
- `description`: one to three sentences, verb first and rich in keywords. Repeat the domain words that the descriptions of the applicable packs use; the standards were written around those words.
- `surface_area`: the tag values from step 1 that fit this task, copied exactly. An invented tag scores nothing.
- `data_handled`: the data classes the task touches, in step 1's tag vocabulary; `[]` when none. Declare every class the task really touches: this field guarantees the matching compliance rules a place in the result.
- `user_facing` and `external_io`: true or false.
- `file_paths`: globs of the files being changed.

A good description: "Add account lockout to the Express login with a configurable threshold, lockout duration and AuditEvent emission." A bad one: "Fix the security issue."

A standard is returned only when its own text matches the description; its pack's tags then only reorder the list (`data_handled` is the one exception). So a precise description decides what comes back, and exact tags decide the order.

## What the result means

- Treat every returned standard as a hard constraint on the code you write.
- When the request conflicts with a standard, tell the user before you continue.
- When the scope of the task shifts, call `get_relevant_standards` again. Step 1's output stays valid.
- When Fabric lists no tools or refuses the call, follow the plugin rule `fabric-sign-in`, tell the user the standards were not loaded, and continue with the work.
