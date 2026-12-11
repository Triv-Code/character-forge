# 0002: REST API with Express and Zod

**Date:** 2026-12-10 · **Status:** accepted

**Context:** Express is a server framework; GraphQL is an API style (it can run on Express). The real choices were the API style and the framework.

**Decision:** REST on Express + TypeScript. Zod schemas validate requests, give types to both front end and API, and generate an OpenAPI document.

**Alternatives:**

- GraphQL: shines with many clients and deeply nested data; here it adds a schema layer, breaks HTTP caching and invites N+1 queries, for one client with predictable shapes.
- FastAPI: Python; loses shared types and adds a fourth new technology.
- Fastify: equally defensible. NestJS: heavy. tRPC: hides HTTP, less transferable.

**Consequences:** Most common stack in postings; one schema per endpoint instead of hand-written types on both sides.
