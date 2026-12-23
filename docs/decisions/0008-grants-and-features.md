# 0008: Content is built from Grants, grouped into Features

**Date:** 2026-12-10 · **Status:** accepted

**Context:** The original plan called the typed pieces of content `Effect`s. In D&D, "effect" already means what a spell does, or a condition like Poisoned, so the name would mislead anyone who plays. The first fixtures also flattened species traits into a bare list, losing their names and descriptions, which the sheet will need to show.

**Decision:**

- A `Grant` is one thing content gives the character: a proficiency, a feat, a spell, a choice, and so on. A discriminated union on `type`.
- A `Feature` is a named, described group of grants: `{ name, description, grants }`. Species traits, class features and feats all use it. Description-only content (Resourceful, Second Wind for now) is a Feature with `grants: []`, replacing a separate `text` grant.
- A class lists its features flat, each with the `level` that gains it (changed 2026-12-23 from a list of levels that each held features). Reading them is one filter, and it matches one database row per feature. Per-level numbers such as spell slots will get their own field.
- Backgrounds keep a plain `grants` list, because SRD 5.2 backgrounds have no named features. A class's starting proficiencies sit in `coreTraits`, apart from its per-level features, since multiclassing grants them differently.

**Alternatives:**

- `Effect`, `Modifier`, `Trait` or `Benefit` instead of `Grant`: each collides with an existing D&D term.
- Separate `Trait` and `ClassFeature` types, matching D&D's wording exactly: same shape twice, for a naming difference the engine doesn't care about.

**Consequences:** The engine collects grants the same way from every source, and the sheet can list every trait and feature by name. Display wording ("Species Traits", "Class Features") lives in the UI, not the types.
