# Architecture state and the architecture probe

Read this from `/anthara:spec-writer` Step 3 (architecture state) and Step 4 (the probe). Closed questions are asked per `antigravity-conventions.md#ask-the-user`; the brainstorm sub-step follows `antigravity-conventions.md#run-a-skill-as-a-sub-step`.

## The principle in full

- **Architecture is a deliberate choice, not emergent.** Pick an architectural style by name from the recognized set — layered / hexagonal / onion / clean / DDD / event-driven / CQRS / microservices / modular monolith / SOA / pipe-and-filter / actor / space-based / serverless / micro-frontends. Justify the choice from the requirements and tech stack. A spec without a named architectural style has not actually chosen one — it has deferred the decision to whoever writes the first module. Tech-stack choices and architecture choices are coupled (Supabase + edge functions naturally ⇒ serverless; NestJS naturally ⇒ modular monolith; AWS Lambda + EventBridge ⇒ event-driven) — ask for tech, then recommend architecture.

## Architecture state (Step 3)

**Detect architecture state.** Scan the project's build/dependency manifests (whatever format the stack uses), framework conventions observable from directory layout and import patterns, and existing module structure. Look for `ARCHITECTURE.md`, `./docs/architecture.md`, or similar.

- *Greenfield* — no tech stack chosen yet; no architectural pattern observable. Step 4 will probe.
- *Brownfield* — tech stack visible from the project layout; architectural pattern detectable from directory structure and module conventions (e.g., feature-per-directory, layers-per-directory, domain grouping). No formal `ARCHITECTURE.md`.
- *Brownfield with architecture* — `ARCHITECTURE.md` exists and names the style; cite it as a numbered source and inherit verbatim.
- *Ambiguous* — tech stack visible but pattern unclear. Ask the user once.

## The probe (Step 4)

**Probe tech stack and architectural style.** Architecture is a deliberate decision (see operating principles). Run a focused probe based on the architecture state detected in Step 3.

*Greenfield* — ask about tech choices first, then propose the architecture aligned with those choices and the spec's requirements:

1. Ask the user for the major tech dimensions, one call carrying multiple questions. **Derive the candidate options from what you observed in Step 3 and the domain the spec describes** — do not hard-code a fixed universal list. Offer the 3-4 most likely choices for this project's context, leaving the user free to answer in their own words (never list "other" as an option). For example: if the project is a Python data pipeline, surface Python runtime options first; if it's a mobile app, surface mobile runtimes; if it's a web API with no stack signals, surface a broad set. Dimensions to cover:
   - Backend runtime / framework (derive from context).
   - Database / persistence (derive from context).
   - Hosting / deploy target (derive from context).
   - Auth mechanism (derive from context).
2. From the answers + the spec's requirements (scale, slice independence, regulated content, real-time / async needs), recommend an architectural style by name. Justify in 2-3 sentences. Examples:
   - Supabase + edge functions + Postgres ⇒ *serverless / FaaS with RLS-as-authorization*.
   - NestJS + Postgres + monolith hosting ⇒ *modular monolith with layered intra-module structure*.
   - AWS Lambda + EventBridge + DynamoDB ⇒ *event-driven*.
   - Heavy domain logic + multiple actors ⇒ *DDD with hexagonal ports*.
3. Surface trade-offs as you propose. *"Modular monolith keeps deploy simple but couples scaling; serverless inverts that. Given the substrate-not-product positioning and per-tenant Recall workspace, I'd lean modular monolith. Match?"* — ask the user. If the user signals real uncertainty (multiple styles seem viable, the trade-off isn't decisive), run `/anthara:brainstorm` in the same conversation (see `antigravity-conventions.md#run-a-skill-as-a-sub-step`) with `caller=spec-writer` and the candidate styles as the topic. Brainstorm explores the candidates in depth in the same conversation; spec-writer resumes against the chosen style.
4. Once confirmed, draft the **architecture diagram** (mermaid `graph` or `C4` style) showing the chosen style's module boundaries and dependency direction. This goes in §4 Architecture.

*Brownfield (without architecture doc)* — extract the de-facto style from the codebase:

1. Summarize the observable structure in stack-neutral terms: how features are grouped (by domain, by layer, by type), what the module boundary looks like, what the dependency direction is. Then propose the closest named architectural style and confirm. *"Match?"* — ask the user.
2. Confirm or correct. Capture banned anti-patterns the user calls out (e.g., *"no shared mutable singletons", "no controllers calling other controllers"*).
3. Inherit the de-facto style for new slices; deviation requires explicit justification in the slice.

*Brownfield with `ARCHITECTURE.md`* — read it, summarize, ask only if the codebase shows drift.

The result lands in §4 of the spec (renamed from "Architecture seeds" to "Architecture") with a named style, justification, and a diagram.
