# 0004: Store level-ups as rows (multiclass-ready)

**Date:** 2026-12-10 · **Status:** accepted

**Context:** Scope is levels 1–3, and D&D allows multiclassing. Retrofitting multiclass into a single `class_id` column later would be painful.

**Decision:** `character_levels (character_id, level_number, class_id, hp_gained, picks jsonb)`, PK `(character_id, level_number)`. Character level = row count; class levels via `GROUP BY class_id`.

**Alternatives:** One `class_id` on `characters` (simpler now, rewrite later); a JSONB array of levels (no SQL practice, weaker constraints).

**Consequences:** Multiclass is supported in the data from day one; the multiclass _rules_ are deferred to the engine later. The "flag choices that no longer fit" logic covers level-ups too.
