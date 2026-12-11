# character-forge

A character builder for Dungeons & Dragons (2024 rules), built on the free SRD 5.2 content. Work in progress.

The rules engine is one pure function, `deriveCharacter(choices, content)`: the database stores only the player's choices, and every number on the sheet is derived from them. Rules content (species, classes, backgrounds, feats) is typed data, not code. Design decisions are recorded in [`docs/decisions/`](docs/decisions/).

## Stack

React + TypeScript (Vite) · Express + Zod · PostgreSQL · Docker Compose · Vitest · GitHub Actions

## Run it locally

Requires Node 26 and Docker.

```bash
npm install
npm run db:up      # Postgres 18 in Docker
npm test           # rules engine tests
npm run lint
npm run typecheck
```

## Status

Step 1 of 6: rules engine types and tests. No UI yet.

## License and attribution

This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
