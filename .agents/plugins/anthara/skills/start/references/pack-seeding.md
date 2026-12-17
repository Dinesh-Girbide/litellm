# Pack-canonical seeding

Read this from `/anthara:start` Step 2, right after `get_standards()` returns the active pack list. Fabric tools are called per `antigravity-conventions.md#fabric-tools`.

**Pack-canonical seeding (fabric-reachable only, idempotent).** After `get_standards()` returns the active pack list, check whether seeding has already happened for this repo by running `search_memories("[GLOSSARY <project> derived_from_pack=<any-active-pack>", scope="shared", limit=1)`. If a result comes back, seeding has already run; skip. Otherwise, for each pack, seed its canonical terms / tokens / controls into fabric's shared memory:

- Compliance terms (e.g., HIPAA's "Protected Health Information", PCI's "Cardholder Data") → `add_shared_memory("[GLOSSARY <project> term='<X>' status=canonical derived_from_pack=<pack> def='<Y>']")`
- Compliance design tokens (WCAG contrast 4.5:1, focus indicators) → `add_shared_memory("[DESIGN-TOKEN <project> token_type=<X> name='<Y>' value='<Z>' pack=<pack>]")`
- Compliance controls → `add_shared_memory("[COMPLIANCE-CONTROL <project> pack=<pack> control_id=<id> description='<X>']")`

`<project>` is the `owner-repo` slug from `raw_remote_url`. Pinned `status=canonical` so downstream skills surface them as authoritative; can't be sharpened away. Skip silently when fabric is unreachable. See `<plugin root>/docs/fabric-adoption.md` for the full convention.
