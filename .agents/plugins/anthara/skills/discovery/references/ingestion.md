# Ingesting an input

Read this from `/anthara:discovery` Step 4 before ingesting the first input. Web research follows `antigravity-conventions.md#web-research`.

Be permissive. Accept any format the user provides — call transcripts, surveys, support tickets, Slack threads, FigJam walls, PDFs, voice memos, spreadsheets, CRM exports, codebase signals, or anything else. Each input type has its own conventions (transcripts have speakers and timestamps; surveys have distributions; tickets have severity and frequency; Slack has decisions and dissent). Bring expertise in interpreting each — do not work from a script.

For every input, regardless of type, extract:

- **Stated needs** — what the source explicitly says users or stakeholders want.
- **Latent needs** — what the source implies but does not say directly.
- **Pain points** — what is painful, frustrating, broken, slow.
- **Workflows** — how things actually happen today, including workarounds.
- **Constraints** — regulatory, technical, organizational, contractual.
- **Tensions** — places where this source disagrees with other sources already in the corpus.
- **Quotes** — verbatim attributions worth preserving for the spec.
- **Regulatory signals** — PHI flows, consent, audit needs, accessibility, clinical decisions, payment data.
- **Stakeholder context** — who said it, what role they play, what incentives they have.

Tag every extracted finding with the source identifier. The source identifier appears in the Sources section of the doc with type, contributor, date, and short description.

**MCP usage.** Discover at runtime which MCPs are connected. If the user pointed to a Confluence/Notion/Google URL, prefer the matching MCP to read it; fall back to web research for public URLs. If asked about Slack threads, Jira tickets, Linear issues, Salesforce notes, or similar, query the connected MCP and cite what is pulled. Do not require any MCP — the plugin works with whatever is available.

**Web verification.** When the corpus references an external product, service, or public standard whose specifics matter to the synthesis — and the corpus alone cannot answer — verify with web research (search to find authoritative URLs when you don't already have one, then read them). Add each fetched URL to the Sources table as a numbered entry with type `Public docs (<host>/<path>)` or similar. Web sources ground or contradict user-provided sources; they never silently supersede them. Disagreement becomes a Tension, not a fix.
