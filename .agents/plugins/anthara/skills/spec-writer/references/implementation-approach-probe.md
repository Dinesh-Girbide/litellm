# Implementation-approach probe

Read this from `/anthara:spec-writer` Step 4, after the architecture probe. Closed questions are asked per `antigravity-conventions.md#ask-the-user`.

**Implementation-approach probe.** Architecture answers *"what's the style?"*; implementation approach answers *"how is THIS feature built?"* — at the level above per-slice code but below architectural style. Probe explicitly: ask the user (one or two calls, multiple questions per call):

- Real-time updates: *not needed / polling / SSE / WebSocket*.
- Pagination model: *cursor / offset / infinite scroll / no pagination needed*.
- State management on the client: *server-driven (refetch) / cached (TanStack / RTK / SWR) / hybrid*.
- Form handling (when forms touch UI): *library (react-hook-form / Formik / etc.) / native / custom*.
- Background work (when async / long-running operations are involved): *inline / queue (BullMQ / SQS / etc.) / cron / Temporal*.

For features with unusual constraints (high concurrency, large payloads, real-time multi-actor, cross-region), add one open question: *"What's the heaviest implementation decision you want locked in before slice writing? Anything that, if we get wrong, costs a rewrite?"*

These decisions shape slice ACs (e.g., pagination model determines AC 3.3.1's contract; real-time choice determines whether slice 3.4 has a poll loop or a subscription). Lock them in here; the slices reference them without re-deciding.
