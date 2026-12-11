# 0003: Content is data; save choices, derive everything

**Date:** 2026-12-10 · **Status:** accepted

**Context:** The app has to grow from 3 classes to more without rewrites, and must make invalid characters impossible.

**Decision:**

- Species, classes, backgrounds and feats are records with typed `Effect`s. Logic never branches on a specific id.
- The DB stores only the player's choices. One pure function, `deriveCharacter(choices, content)`, computes every sheet value.

**Alternatives:** Hard-coding class logic (fast at first, every new class is a code change); storing derived values (fast reads, but they go stale and can disagree with the rules).

**Consequences:** New content is cheap when it fits existing effect types; when it doesn't, add an effect type (expected, and measured by the "add a class with zero engine changes?" test). The rules engine is testable without React or a DB.
