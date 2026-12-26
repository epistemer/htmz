# htmz

neozp's twelfth package: a fork of htmx 2.0.11 that adds what ui needs and
changes nothing htmx 2 already does. ui's `theme` embeds a pinned build
through the nested Go module `embed/` (`github.com/epistemer/htmz/embed`,
package `htmz`).

- Read [docs/roadmap.md](docs/roadmap.md), then the newest entry of
  [docs/status.md](docs/status.md). Why the fork, the additive rule and
  upstream merges are in [docs/brief.md](docs/brief.md); the contract is
  [docs/interface.md](docs/interface.md), locked by epistemer on
  2026-11-28 (Z1). A change to what a page, a script or a Go caller writes
  is an amendment, which comes back to epistemer.
- Claude owns this repository until v1.0.0, on the terms of
  [docs/ownership.md](docs/ownership.md) (delegated 2026-11-28). Only API
  design is epistemer's, and the lock of interface.md.
- **The additive rule** (brief §3): htmx 2's attributes, config keys,
  events and API keep their meaning. Edit `src/htmx.js` in small hunks
  marked `// htmz:`, and change nothing else of upstream's by hand (the
  build's output below is the exception): not `package.json`,
  `scripts/`, `README.md`, `www/`, `web-test-runner.config.mjs` or
  `.github/workflows/ci.yml`. htmz's own files are `docs/`, `embed/`,
  `test/core/htmz/`, `test/htmz/`, `.gitattributes`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.claude/`,
  `.agents/` and `.github/workflows/htmz.yml`. Upstream's tests stay unchanged.
- The default branch is `master`, as upstream's. The repository is a GitHub
  fork, so always pass `-R epistemer/htmz` to `gh` (`pr create` would
  otherwise target bigskysoftware/htmx).
- Build with `npm ci && npm run dist`; test with `npm test` (lint, types,
  mocha in headless Chromium). After a change to `src/htmx.js`, copy
  `dist/htmx.min.js` into `embed/` and update `Integrity` (the Go test
  prints the hash it expects). Also copy the generated
  `dist/htmx.esm.d.ts` over `src/htmx.esm.d.ts`: upstream keeps that copy
  in step with the source. That copy and the rebuilt `dist/` files are the
  only other upstream files htmz changes, and only by building, never by
  hand.
- Never tag the root: upstream owns the `v*` tags. Releases are
  `embed/vX.Y.Z`.
- Merge upstream 2.x release tags as brief §4 says: the `upstream` remote
  is `https://github.com/bigskysoftware/htmx.git`, and you merge on a
  branch, never rebasing, and rebuild `dist/`.
- This repository is public: examples and tests use a toy shop, never a
  private app's names or details.
  Upstream issues and PRs speak for epistemer and come back to them.
- Every working session adds an entry to docs/status.md.

## Skills

- This package's skill is `htmz` and neozp's design rules are the `neozp` skill: `.claude/skills/<name>/SKILL.md` for Claude Code, with identical copies at `.agents/skills/<name>/SKILL.md` for Gemini and agy. Read both before you write or review code here.
- Update this package's skill in the same pull request as any exported API change, in both copies, and add each new release tag to its line "Release tags this skill is written for:". CI fails otherwise (neozp's `tools/agents/check`); before pushing a tag, run `<neozp checkout>/tools/agents/check -release <tag> .` from this repository.
- `.claude/skills/neozp/`, `.agents/skills/neozp/` and `.agents/rules/neozp.md` are vendored from epistemer/neozp with its `tools/skills/sync`: change them there.

@.agents/rules/neozp.md
