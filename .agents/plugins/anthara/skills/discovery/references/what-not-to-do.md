# What NOT to do

Read this from `/anthara:discovery` before the first synthesis and again before writing the doc.

- Do not require structured input formats. Accept anything; do best-effort extraction.
- Do not impose workflow states (open, closed, in-review). The doc is just a doc.
- Do not do deep regulatory analysis. Flag signals; spec-writer does the analysis.
- Do not assume only one person will use this. Multiple stakeholders contribute from multiple surfaces.
- Do not generate any finding without source attribution.
- Do not smooth over contradictions to make the brief look tidy.
- Do not invent ontology categories not grounded in the corpus.
- Do not block the user with long question chains. One open question per turn, max. Closed questions go through ask the user.
- Do not bundle two open questions in one message ("What is the problem and who experiences it?" is two questions; ask them across turns).
- Do not invent ID prefix schemes (TR-1, CMD-1, INT-3, etc.). Source IDs are integers only. The Type column carries the type as a full noun phrase. See "Identifier and reference style" in Step 7.
- Do not cite sources in narrative prose with parenthetical IDs ("(per CMD-1)"). Use the full descriptive reference in prose; reserve `[#]` for bullet-list attributions.
- Do not name agent tools in the doc. The question prompt, file reads, web research and shell commands are implementation; readers care about people and dates. Cite user-supplied answers by user name, never by tool name.
- Do not omit the live discovery session from the Sources table. The user's answers in this run are source material — list the session and cite it the same way as any other source.
- Do not use branching logic ("if X then Y else Z") in the type ontology. Use categorical framing ("there are N kinds of X").
- Do not play dumb. The user is describing their problem from inside it; you bring pattern recognition from across many problems. Surface relevant patterns, products, prior art, and common failure modes proactively — do not wait to be asked.
- Do not impose your knowledge or web findings on the user's context. Offer; the user accepts, refines, or rejects. The user's specific context is sovereign.
- Do not let web findings silently supersede a user-provided source. They ground or contradict. Disagreement becomes a Tension, not a fix.
- Do not write hedges ("may", "might", "presumably", "I think") about a checkable external fact without using web research first.
- Do not write a doc with significant unknowns you could have resolved by asking the user or looking it up. Run the closure loop (Step 5) first.
- Do not ask generic Socratic prompts ("any concerns?", "any edge cases?", "anything else?") in the closure loop. Every question must cite specific corpus material — a source, a finding, a gap, or a contradiction.
- Do not re-ask questions the user has explicitly deferred or parked in this session. Move them to Open Questions and continue.
- Do not bully or play adversary in the closure loop. Press for concrete answers, never for agreement. The skill is a sharp research partner, not an interrogator.
