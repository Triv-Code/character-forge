# character-forge

A character builder for Dungeons & Dragons (2024 rules), built on the free SRD 5.2 content. Work in progress.

The rules engine is one pure function, `deriveCharacter(choices, content)`: the database stores only the player's choices, and every number on the sheet is derived from them. Rules content (species, classes, backgrounds, feats) is typed data, not code. Design decisions are recorded in [`docs/decisions/`](docs/decisions/).

## Stack

React + TypeScript (Vite) · Express + Zod · PostgreSQL · Docker Compose · Vitest · GitHub Actions

## Run it locally

Requires Node 26 and Docker.

```bash
npm install
npm run dev        # web app at http://localhost:5173
npm test           # rules engine and web tests
npm run lint
npm run typecheck
npm run db:up      # Postgres 18 in Docker (nothing uses it yet)
```

## Status

The rules engine works for level 1–3 Fighters, and the web app shows the character sheet for three sample characters. Next: deploying it, and a dark theme.

## License and attribution

This work includes material from the System Reference Document 5.2 ("SRD 5.2") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
