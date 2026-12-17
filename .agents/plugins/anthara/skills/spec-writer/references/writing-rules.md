# Writing rules and the readability pass

Read this from `/anthara:spec-writer` Step 10: the principles before writing the spec, the readability pass right after.

## Principles in full

- **`§` references are links.** When spec prose cites another section of the spec (`§4.2`, *"preserves invariant 2.2"* where §2 has a heading, a type from the Type ontology), write it as a markdown link to that heading's anchor — `[§4.2](#42-architectural-style)`, `[Meeting candidate](#kinds-of-data)`. Derive the anchor GitHub-style from the exact heading text: lowercase, strip every character except letters, digits, spaces, and hyphens, spaces → hyphens. A reader (or a downstream agent) clicks straight to the cited section instead of scrolling for it.
- **Written to be read.** A spec is read far more often than it is written — by the user reviewing it, by `/anthara:planner` deriving structure from it, by a reviewer six months out. Density is a defect, not rigour. Paragraphs cap at four sentences and carry one idea each; any stretch of unbroken prose past ~15 lines has earned a table, a list, or a diagram. Bold marks the one load-bearing term in a sentence, not three. Every section opens with the sentence that would survive if the rest were cut, and the spec answers *what is this and what does it commit to* above the fold — that is what the skeleton's **At a glance** block and §3 slice index are for.

- **Spec carries intent; context file carries execution intelligence.** The spec captures *what the user wants*: types, invariants, ACs, NFRs, architecture, slice ordering. It does NOT carry slice imitation targets, slice-specific lexicons, or slice traps — those are derived from the *current* codebase by `code-orienteer` at `/anthara:plan-implementer` time, and live in the task-context file (`docs/specs/<NNN>-<slug>-context.md` §4a/4b/4c). Resist the urge to bake imitation references or trap lists into the spec: they go stale faster than the spec does, they bloat the document, and they belong with the agent that regenerates them on HEAD shift. The spec stays lean; the context file carries the slice-specific intelligence the executor needs, and the plan carries the build contract — module paths, signatures, verification — so the spec never has to.
- **Structure from the skeleton; naming and location from the repo.** The section set, numbering, per-slice fields and At a glance block come from `references/canonical-spec-skeleton.md` verbatim — never from a neighbouring spec. Specs already in the repo may predate the current skeleton: read them as content sources when relevant (and cite them in Sources), never as shape templates. Filename and directory, by contrast, follow whatever the repo's existing specs already do — numbered `<NNN>-<slug>-spec.md` or plain `<slug>-spec.md`, in whichever directory they live — so the new spec sits beside its siblings. Wherever `<NNN>-<slug>` appears in these instructions it means the spec's filename **stem** (the name minus `-spec.md`), whatever convention produced it; the plan and the context file reuse that stem verbatim.

## The readability pass

**Then run the readability pass — before Step 11, every time.** A spec is not done when it is complete; it is done when it is complete *and* a reader who has never seen it can navigate it. Re-read what you just wrote and fix each of these. They are mechanical, so nothing ships past them:

1. **At a glance is true.** Slice count, architectural style, pack list, and open-question count match the body.
2. **The §3 slice index matches the slices.** One row per slice, in build order, no gaps; every row has an `Entry`, and every `Reached from` names `root` or an earlier row's Entry with its slice number.
3. **No paragraph over four sentences.** Split it, or turn it into a list.
4. **No unbroken prose run past ~15 lines.** Write the table, list, or diagram the material is asking for.
5. **Every invariant leads with one quotable sentence.** Elaboration beneath it, never before it.
6. **Bold is rationed** — at most one bolded term per sentence, outside headings and defined-term lists.
7. **Every `§` reference and every type named in a slice trailer is a working link.** Check each anchor resolves against the actual heading text.
8. **No skeleton placeholders survived.** Every `<...>` from the template is replaced with real content, and no section carries an empty table or a bare `N/A`. A section that genuinely does not apply says so in one line and why.
9. **The optional sections earned their place.** §4.4, §4.5, §7 and §8 appear only when they carry real content — omitted entirely otherwise, never left as an empty heading. Conversely, nothing that belongs in §7 or §8 has been squeezed into §1's out-of-scope paragraph or into §6.
