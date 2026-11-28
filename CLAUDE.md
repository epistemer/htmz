# htmz

neozp's twelfth package: a fork of htmx 2.0.11 that adds what ui needs and
changes nothing htmx 2 already does. ui's `theme` embeds a pinned build
through the nested Go module `embed/` (`github.com/epistemer/htmz/embed`,
package `htmz`).

- Read [docs/roadmap.md](docs/roadmap.md), then the newest entry of
  [docs/status.md](docs/status.md). Why the fork, the additive rule and
  upstream merges are in [docs/brief.md](docs/brief.md); the contract is
  [docs/interface.md](docs/interface.md), a draft until epistemer locks it
  (Z1). Its additions aren't built before the lock; the embed module
  ships on its draft defaults (H25, H26) until then.
- Claude owns this repository until v1.0.0, on the terms of
  [docs/ownership.md](docs/ownership.md) (delegated 2026-11-28). Only API
  design is epistemer's, and the lock of interface.md.
- **The additive rule** (brief §3): htmx 2's attributes, config keys,
  events and API keep their meaning. Edit `src/htmx.js` in small hunks
  marked `// htmz:`, and nothing else of upstream's: not `package.json`,
  `scripts/`, `README.md`, `www/`, `web-test-runner.config.mjs` or
  `.github/workflows/ci.yml`. htmz's own files are `docs/`, `embed/`,
  `test/core/htmz/`, `test/htmz/`, this file and
  `.github/workflows/htmz.yml`. Upstream's tests stay unchanged.
- The default branch is `master`, as upstream's. The repository is a GitHub
  fork, so always pass `-R epistemer/htmz` to `gh` (`pr create` would
  otherwise target bigskysoftware/htmx).
- Build with `npm ci && npm run dist`; test with `npm test` (lint, types,
  mocha in headless Chromium). After a change to `src/htmx.js`, copy
  `dist/htmx.min.js` into `embed/` and update `Integrity` (the Go test
  prints the hash it expects).
- Never tag the root: upstream owns the `v*` tags. Releases are
  `embed/vX.Y.Z`.
- Merge upstream 2.x release tags as brief §4 says: the `upstream` remote
  is `https://github.com/bigskysoftware/htmx.git`, and you merge on a
  branch, never rebasing, and rebuild `dist/`.
- The repository is public. Keep zp's names out; examples use a toy shop.
  Upstream issues and PRs speak for epistemer and come back to them.
- Every working session adds an entry to docs/status.md.
