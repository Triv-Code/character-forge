# 0007: Hand-written domain types; Zod only at the API boundary

**Date:** 2026-12-10 · **Status:** accepted

**Context:** The rules package needs types for content, choices and the sheet. Zod (decision 0002) can generate types with `z.infer`, so the types could come from schemas instead of being written by hand.

**Decision:** Domain types are plain TypeScript in `packages/rules`, which has no runtime dependencies. In step 3 the API's Zod schemas are checked against them with `satisfies z.ZodType<CharacterChoices>`, so a schema that drifts from the type fails to compile.

**Alternatives:** Zod-first: write schemas and derive the types with `z.infer`. Less duplication, but it means learning Zod's API instead of TypeScript's type system, and the pure rules engine would depend on a validation library.

**Consequences:** Two definitions of the request shapes (type + schema), kept in step by the compiler. Learning TypeScript's type system happens in the domain code, where it matters most.
