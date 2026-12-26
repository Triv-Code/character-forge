# 0009: Deploy the front end with Cloudflare Workers Builds

**Date:** 2026-12-26 · **Status:** accepted

**Context:** The front end is static files, hosted on Cloudflare Workers. Something has to build and deploy it when `main` changes, and only when the checks pass.

**Decision:** Cloudflare builds and deploys the site itself (Workers Builds) when `main` changes, and gives pull requests a preview URL. GitHub Actions keeps running the checks, and the branch rules only let a pull request merge once they pass. The domain and build folder are set in `wrangler.jsonc`.

**Alternatives:**

- A deploy job in GitHub Actions: enforces "only after CI passes" in the workflow itself, but needs a Cloudflare API token stored in GitHub and extra setup for previews.
- Cloudflare Pages: still works, but Cloudflare recommends Workers for new projects.

**Consequences:** Same setup as the hub, with no deploy secrets in GitHub. Checks and deploys are separate, so the branch rules are what keep failing code from going live. Revisit in milestone 4, when the API and database migrations have to deploy in order.
