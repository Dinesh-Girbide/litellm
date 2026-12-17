---
name: code-review
description: Automated, confidence-scored code review for a pull request, Anthara's flagship review skill. Fans out parallel workers to audit AGENTS.md and CLAUDE.md adherence, scan for shallow bugs, read git history, review prior-PR comments, check in-file comments, and verify integration and dangling work. When Fabric's get_relevant_standards resolves compliance packs for the diff (HIPAA / PCI / SOC 2 / FDA SaMD / WCAG / OWASP / Clean Code), one compliance reviewer per pack joins the fan-out. Every finding is confidence-scored 0-100; only findings at 80 or above are posted as one PR comment, through gh on GitHub or az repos on Azure DevOps. Use when the user runs /anthara:code-review, says "review this PR", "review PR 42", "audit this PR", "review my PR", "run a code review", "compliance-review this change", or has just opened or pushed to a PR and wants automated feedback.
---

# /anthara:code-review

Input: an optional PR number or URL (defaults to the current branch's PR), and an optional `--min-confidence N` (post findings scoring at least N; default 80).

You are running Anthara's code review on a pull request. This works on any repo, packs configured or not. The review fans out specialised workers in parallel (repository-instructions adherence, shallow bug scan, git blame and history, prior-PR review comments, in-file code comments, integration and dangling work). When Fabric resolves active compliance packs for the diff, one compliance reviewer per resolved pack joins the fan-out. Every finding feeds the same 0-100 confidence pipeline and the same 80-threshold filter before anything is posted.

Follow these steps precisely.

**How this skill spawns.** Every worker below is an unnamed worker with an inline prompt, spawned per `antigravity-conventions.md#spawn-a-worker` (`<plugin root>/docs/antigravity-conventions.md`, `<plugin root>` per `antigravity-conventions.md#plugin-root`): `TypeName` `self`, a short `Role` naming the job, and `Workspace` `inherit`. There are no brief files for them, and a worker's model comes from a brief, so no spawn site names a tier or a model. A worker's inline prompt carries everything it needs: the plugin-root line, the PR reference, the host, the inputs the step lists, and the return shape. Workers never spawn workers.

**Host.** Read the remote with `git remote get-url origin`. A `github.com` remote uses `gh` for every PR interaction. A `dev.azure.com` (or `*.visualstudio.com`) remote uses `az repos` (`az repos pr show`, `az repos pr list`, and `az devops invoke` for PR threads) with `git` for the diff. Use the matching CLI for every step below and pass the host to each worker in its prompt. Never fetch a PR through a web page.

## 1. Eligibility check

Spawn a worker to check whether the PR (a) is closed, (b) is a draft, (c) does not need a code review (automated bot PR, dependency bump, single-line typo, etc.), or (d) already has a code review comment authored by you on an earlier run. If any of those, **stop here and report why**. Do not proceed.

If the user passed a PR number or URL, that is the target. Otherwise resolve the PR from the current branch with `gh pr view --json number,title,state,isDraft,url` (GitHub) or `az repos pr list --source-branch <branch> --status active` (Azure DevOps).

## 2. Collect instruction-file paths

Spawn a worker to return file _paths_ (not contents) of every repository instruction file that could apply to this PR, per `antigravity-conventions.md#repository-instructions`:

- The repo root `AGENTS.md`, `GEMINI.md` and `CLAUDE.md` (each if present)
- Any `AGENTS.md`, `GEMINI.md` or `CLAUDE.md` in directories the PR modifies (walk upward from each changed file to the repo root)

List `AGENTS.md` paths first, then `GEMINI.md`, then `CLAUDE.md`. This list feeds both step 4's instruction-file reviewer (A1) and step 5 (confidence scoring).

## 3. Summarize the PR

Spawn a worker to view the PR (`gh pr view --json title,body,files` and `gh pr diff`, or `az repos pr show` and `git diff <target>...<source>`) and return a concise summary of the change: what it does, the surface it touches, and any user-facing behavior change. Keep this under 200 words; downstream workers read it.

## 3.5. Discover active compliance packs

Call `get_relevant_standards` (`antigravity-conventions.md#fabric-tools`) with the PR title, body, and the list of changed file paths as inputs to discover which compliance packs apply. It returns one or more packs (e.g. `hipaa`, `pci`, `soc2`, `fda-samd`, `wcag`, `owasp`, `clean-code`) with their rule sets.

If Fabric is unreachable or returns no packs, **fall back** to: scan the repo for an `ARCHITECTURE.md`, the most recent spec under `docs/specs/`, and the instruction files from step 2. If those documents name packs (HIPAA / PCI / SOC 2 / FDA / WCAG / OWASP / Clean Code), use those. If nothing is named, proceed with **only the always-on roles** in step 4 and skip the compliance fan-out entirely. Do not invent packs.

Record the resolved pack list. It controls how many compliance reviewers spawn in step 4.

## 4. Parallel review fan-out

Spawn all of the following as **independent workers in one parallel fan-out** (`antigravity-conventions.md#spawn-a-worker`, *Parallel fan-out*): put every worker in the `Subagents` array of one `invoke_subagent` call, then wait until every worker has handed back. Each returns a list of `{issue, reason}` items: `issue` is a short description of what is wrong, `reason` is why it was flagged (instruction-file adherence, bug, git history, prior-PR comment, in-file comment, integration, or a specific pack rule). The 0-100 confidence scorer in step 5 ranks the issues; reviewers do not.

### Always-on reviewers (run every time)

**Worker A1: instruction-file adherence.** Audit the diff against every instruction file from step 2, reading each `AGENTS.md` first, then each `GEMINI.md`, then each `CLAUDE.md`. When the two disagree, `AGENTS.md` wins, and the orchestrator prints one line to the user per disagreement: *"AGENTS.md and CLAUDE.md disagree on <X>; following AGENTS.md"*. Each finding cites which file and quotes the specific instruction violated. Instruction files are _guidance for the agent when writing code_, so not every line applies during review. Skip rules that are clearly about authoring style rather than the product invariants.

**Worker A2: shallow bug scan.** Read the diff only (no surrounding context unless required to confirm a bug). Focus on real bugs that will hit in production: off-by-one, null/undefined deref, races, mishandled errors, broken invariants, wrong return values. Skip nitpicks, style preferences, missing tests as a general complaint, and anything a linter or typechecker would catch.

**Worker A3: git history context.** Run `git blame` and `git log` on the modified files. Find bugs the diff introduces _in light of history_, e.g. a guard removed that was added to fix a prior incident, a regex tightened that was loosened deliberately, a workaround re-removed.

**Worker A4: prior-PR comments.** Find prior merged PRs that touched the same files (`gh pr list --state merged` and `gh api repos/{owner}/{repo}/pulls/{N}/comments` on GitHub; `az repos pr list --status completed` and the PR threads through `az devops invoke` on Azure DevOps). Read review comments on those PRs; flag any that also apply to the current diff (recurring issues the team has called out before).

**Worker A5: in-file comments.** Read comments inside the modified files (NOTE / TODO / WARN / "do not ..." / "must ..." / `@invariant` / etc.). Flag any change that violates guidance written into the code.

**Worker A6: integration and dangling work (Anthara always-on).** Apply review-craft's integration focus: any new component, route, handler, subscriber, background job, config key, env var, or feature flag introduced by the diff must be referenced from a code path that actually runs in production, not just defined. Examples of dangling work: a UI component never mounted, a webhook handler with no route registration, an env var added to schema but never read, a feature flag defined but never checked, a spec slice's `Reached from` Host with no static evidence in code that it leads to the slice's Entry (older specs write this as a `<Host> -> <Entry>` Reachability line).

### Compliance reviewers (one per pack from step 3.5)

For each pack returned by `get_relevant_standards`, add one worker to the same fan-out. Hand it:

- The PR summary (step 3)
- The diff
- The pack's rule set (returned by `get_relevant_standards`)
- The active spec under `docs/specs/` (if present), to read locked decisions and bound controls

Each worker walks every rule in the pack and checks the diff against it. Findings include:

- **Presence violations**: code does something the pack forbids (e.g. plaintext PHI in logs, HIPAA 164.312(b); secrets in source, OWASP A07; storing CVV, PCI 3.2).
- **Absence findings**: code does _not_ do something the pack requires on this surface (e.g. missing audit log on a regulated mutation, HIPAA 164.312(b); missing access-control check on a protected route, OWASP A01; missing focus management on a modal, WCAG 2.4.3).

Each compliance finding **must** include `rule_cite` as a short, ASCII-only identifier:

- **Standards with formal IDs.** Use the standard's own citation form. Examples: `HIPAA 164.312(b)`, `PCI 3.4`, `OWASP A01`, `WCAG 1.4.3`, `SOC 2 CC6.1`, `FDA SaMD 5.6`.
- **Clean Code** has no external IDs. Cite the principle by short name from this fixed set: `Clean Code: SRP`, `Clean Code: OCP`, `Clean Code: LSP`, `Clean Code: ISP`, `Clean Code: DIP`, `Clean Code: DRY`, `Clean Code: YAGNI`, `Clean Code: KISS`, `Clean Code: naming`, `Clean Code: function-length`, `Clean Code: error-handling`, `Clean Code: encapsulation`. If the issue touches a Clean Code concern not in this set, omit the bracketed cite and quote the relevant instruction-file line instead (use the `(AGENTS.md says "...")` or `(CLAUDE.md says "...")` form).

Long prose rule names go in the body of the finding, not in the cite.

Every compliance reviewer additionally consults Fabric's project memory via `search_memories`. Run all four queries; findings feed step 5 like every other finding (no severity labels, the scorer ranks). Skip the queries silently if Fabric is unreachable.

- `search_memories("[DECISION", scope="shared", limit=20)`: locked decisions the diff deviates from.
- `search_memories("[COMPLIANCE-CONTROL pack=<this-pack>", scope="shared", limit=20)`: bound controls the diff touches without producing the evidence the control requires.
- `search_memories("[ARCHITECTURE", scope="shared", limit=1)`: the project's locked architectural style; flag dependency-direction or pattern drift.
- `search_memories("[BOUNDARY", scope="shared", limit=10)`: module boundaries the diff crosses inappropriately.

## 5. Confidence scoring

For **every** finding from step 4, spawn a scorer, all in one parallel fan-out (one `invoke_subagent` call, per `antigravity-conventions.md#spawn-a-worker`). Each scorer takes:

- The PR diff and summary
- The finding (description + reason + reviewer source)
- The instruction-file path list (from step 2) and, for compliance findings, the pack's rule text (from step 3.5)

The scorer assigns a single integer 0-100. Use this rubric verbatim:

- **0**: Not confident at all. False positive that doesn't survive light scrutiny, or a pre-existing issue.
- **25**: Somewhat confident. Might be real, may also be a false positive. Couldn't verify it's a real issue. If stylistic, it was not explicitly called out in the relevant instruction file or pack rule.
- **50**: Moderately confident. Verified the issue is real, but it might be a nitpick or rare in practice. Relative to the rest of the PR, not very important.
- **75**: Highly confident. Double-checked; very likely a real issue that will be hit in practice. The existing approach is insufficient. Directly impacts functionality or is directly mentioned in the relevant instruction file / pack rule.
- **100**: Absolutely certain. Double-checked; definitely real and will happen frequently in practice. Evidence directly confirms it.

For instruction-file findings: the scorer must verify the cited file _actually_ calls out this specific issue. If the text doesn't directly support the finding, score 50 or lower.

For **compliance findings**: the scorer must verify the cited pack rule _actually says_ what the finding claims it says. If the rule text doesn't support the finding, score 50 or lower. Compliance findings score 75 or higher only when the rule unambiguously applies to the code surface touched by the diff _and_ the gap is concrete (a specific missing audit event, a specific input not validated, a specific permission not checked), not a generic "audit logging should exist somewhere".

## 6. Filter

The minimum posting confidence is **80**, unless the invocation arguments include `--min-confidence N` (an integer 0-100), in which case the minimum is N. Drop every finding scoring below the minimum. The scoring rubric in step 5 never changes; only this posting threshold does. If nothing remains, post the "no issues" comment in step 8. Do not skip the comment; the user expects acknowledgement.

## 7. Re-check eligibility

Spawn a worker to repeat the eligibility check from step 1. PRs can close, go draft, or be reviewed by a teammate while the fan-out runs. If the PR has become ineligible, stop and report. Do not post.

## 8. Post the review comment

Post **one** comment in the format below: `gh pr comment <N> --body-file -` (or `--body <...>`) on GitHub; on Azure DevOps create one new PR thread whose first comment is the body (`az devops invoke --area git --resource pullRequestThreads`). Honour these rules:

- Keep the comment brief. No headers beyond what the template specifies.
- No emojis.
- The trailing attribution line and the reaction-request line are default-on. Omit **both** when the invoking context (workflow prompt, caller instructions) explicitly says not to post an attribution footer.
- When the minimum confidence (step 6) is below 80, group the numbered findings under two bold lines, `**High confidence (score >= 80)**` first, then `**Lower confidence (score < 80)**`, and append each finding's score in parentheses at the end of its description, e.g. `(confidence 65)`. At the default threshold of 80, keep the flat numbered list.
- Every finding **must** link to a code permalink with full SHA + line range (see the link format below).
- Compliance findings carry the pack rule cite inline, parenthesized, the same shape instruction-file citations use.
- If multiple findings collapse to the same root cause, post once with both cites in the parentheses (e.g. `(HIPAA 164.312(b) + OWASP A09 say "<...>")`).

### Comment template: issues found

```
### Code review

Found <N> issues:

1. <brief description of bug> (AGENTS.md says "<verbatim quote>")

<permalink>

2. <brief description of compliance gap> (HIPAA 164.312(b) says "<verbatim quote>")

<permalink>

3. <brief description of bug> (bug due to <file:symbol and short reason>)

<permalink>

Generated with Anthara

<sub>- If this code review was useful, please react with a thumbs up. Otherwise, react with a thumbs down.</sub>
```

### Comment template: no issues

```
### Code review

No issues found. Checked for bugs, AGENTS.md and CLAUDE.md compliance, and active compliance packs (<comma-separated pack list, or "none" if step 3.5 found nothing>).

Generated with Anthara
```

### Permalink format (exact)

GitHub:

```
https://github.com/<owner>/<repo>/blob/<full-sha>/<path>#L<start>-L<end>
```

Azure DevOps:

```
https://dev.azure.com/<org>/<project>/_git/<repo>?path=/<path>&version=GC<full-sha>&line=<start>&lineEnd=<end>&lineStartColumn=1&lineEndColumn=1
```

- Full SHA only. Do **not** wrap `$(git rev-parse HEAD)`; the rendered Markdown will not execute shell. Resolve the SHA yourself (`gh pr view --json headRefOid` for the PR head, or `az repos pr show` and its `lastMergeSourceCommit.commitId`) and embed it as a literal string.
- On GitHub use `#L` notation, not `:`.
- Provide at least one line of context above and below the cited line range (e.g. for a bug on line 5-6, link `L4-7`).
- Repo owner / name must match the PR's repo, not the parent.

## What counts as a false positive (filter aggressively)

- Pre-existing issues; only flag what _this_ diff introduces or changes.
- Looks-like-a-bug-but-isn't.
- Pedantic nitpicks a senior engineer wouldn't raise.
- Issues a linter / typechecker / compiler will catch (missing imports, type errors, formatting). CI runs those separately; don't duplicate.
- Generic quality complaints (insufficient test coverage in general, "could use better documentation") unless an instruction file or a pack rule explicitly demands them on the touched surface.
- Instruction-file and pack rules that the code explicitly silences with an inline ignore comment (`// eslint-disable ...`, `// hipaa-ignore: ...`).
- Changes in functionality that are likely intentional and directly related to the PR's stated purpose.
- Real issues on lines the user did not modify in this PR.

## Anthara additions to the false-positive list

- Findings from a compliance reviewer whose pack does **not** actually apply to this surface (e.g. a WCAG reviewer flagging a backend-only PR). The pack list comes from `get_relevant_standards`; if the diff is clearly outside the pack's scope, score 25 or lower.
- Compliance findings that restate a generic principle without identifying a concrete surface (e.g. "should log audit events" with no specific mutation pointed to) score 50 or lower.
- Pattern-coherence findings about code outside the diff are informational only; do not post.

## Operational notes

- Use `gh` (GitHub) or `az repos` (Azure DevOps) for every PR interaction: fetch PR, diff, blame, comments, posting. Do **not** fetch PRs through a web page.
- Do **not** run the build, tests, or typecheck. CI handles those; they are not in scope.
- Track the run from its start, per `antigravity-conventions.md#track-work`, with one step each for eligibility, instruction-file paths, summary, pack discovery, fan-out, scoring, filter, re-check and post, and update it as each step completes.
- Every cited bug **must** include a permalink. A finding without a permalink is not posted.
- The full SHA in permalinks must be the PR head SHA at the moment of posting. Re-resolve it just before formatting the comment so it matches the latest push.
- One comment per run. Never split into multiple comments.
