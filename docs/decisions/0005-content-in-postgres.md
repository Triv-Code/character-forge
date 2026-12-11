# 0005: Rules content in relational Postgres tables

**Date:** 2026-12-10 · **Status:** accepted

**Context:** Content could live in JSON files with characters as one JSONB blob, or in real tables. Learning Postgres is a goal.

**Decision:** Content goes in relational tables loaded from our own seed files (SRD 5.2 as the source of truth). Characters get normal columns for core fields and JSONB only for picks.

**Alternatives:** JSON files + JSONB characters (less work, almost no SQL learned); live third-party API (a runtime dependency we don't control; 2024 coverage unclear).

**Consequences:** Practice with foreign keys, joins and migrations. Seed files must be kept in step with the schema.
