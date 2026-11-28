# Roadmap

htmz is a fork of htmx 2.0.11 that adds what ui needs without changing what
htmx 2 does ([brief.md](brief.md)). `embed/v0.1.0` shipped on 2026-11-28
(Z0–Z2). Z0 sets the repository up, Z1 locks the
additions' contract, and Z2 builds them and releases the embed module that
ui's `theme` requires.

## How to read this

- **Ownership.** Claude owns htmz until v1.0.0 on the terms of
  [ownership.md](ownership.md) (delegated 2026-11-28).
- **IDs.** Every item has an ID (Z2.3) and fits one PR or one focused
  session. Branch names, PR titles and commit subjects start with the ID.
- **Interface first.** Z1 is epistemer's lock of
  [interface.md](interface.md). After it, a change to what a page, a script
  or a Go caller writes is an amendment.
- **Versions.** The only tags are `embed/vX.Y.Z` (upstream owns the root
  `v*` tags). The first release is `embed/v0.1.0`. v1.0.0 is epistemer's
  call; it is gated on neozp alone (ui running on htmz with no workaround
  of brief §1 left and no breaking amendment), never on moving zp.
- **Agents.** Claude owns the patches to `src/htmx.js`. Gemini, through agy,
  may take test tables and the embed module's chores. Each delegated item
  runs in its own git worktree outside the repository.

**Definition of done, for every item.**

1. CI passes: upstream's suite (`npm test`: lint, types, mocha in headless
   Chromium), the dist check (`dist/` rebuilt from `src/` leaves no
   diff), and `go test ./...` in `embed/`.
2. It lands as a PR on `epistemer/htmz` with green CI and a review by the
   other model family.
3. If the behaviour differs from interface.md, that document is amended in
   the same PR.
4. The additive rule holds (brief §3): upstream's tests are unchanged and
   pass, and upstream's files outside `src/htmx.js` and `dist/` are
   untouched.

## Z0 — Bootstrap

| ✓ | ID | Item | Done when |
|---|---|---|---|
| ☑ | Z0.1 | ownership.md, brief.md, this roadmap, status.md, CLAUDE.md | merged |
| ☑ | Z0.2 | interface.md drafted: the five additions with exact semantics, events and edge cases; the embed module; questions H1–H27 with defaults | drafted, reviewed by Gemini |
| ☑ | Z0.3 | The nested module `embed/` (Go 1.27): `FS`, `File`, `Version`, `Integrity`, and a test that the copy matches `../dist/htmx.min.js` and its hash | `go test ./...` passes in `embed/` |
| ☑ | Z0.4 | CI: upstream's suite (its own `ci.yml`, untouched), and `htmz.yml` with the dist check and the Go tests | CI runs green on a PR |

## Z1 — The interface lock

| ✓ | ID | Item | Done when |
|---|---|---|---|
| ☑ | Z1 | epistemer answers H1–H27 or takes their defaults; interface.md's status says locked | epistemer locks it (2026-11-28: H14 and H22 on their alternatives, the rest on defaults) |

## Z2 — The additions, and `embed/v0.1.0`

Each addition is one PR: a `// htmz:` hunk in `src/htmx.js`, the rebuilt
`dist/`, the embed copy, and tests in `test/core/htmz/` (or `test/htmz/`
with its own runner page). Each test file covers the default (htmx 2's
behaviour) as well as the addition.

| ✓ | ID | Item | Done when |
|---|---|---|---|
| ☑ | Z2.1 | §2: `htmx:abort` cancels a pending `delay:` and clears `throttle:` | Tests: an abort during a delay issues no request; an abort with a request in flight and a delay pending stops both; `hx-sync` `replace` with a delay keeps 2.0.11's behaviour (H4); throttle fires at once after an abort |
| ☑ | Z2.2 | §6: every config meta is read | Tests on a page of their own: two metas merge in order with the later winning; a bad meta is skipped; one meta behaves as before |
| ☑ | Z2.3 | §3: `htmx.config.observe` | Tests: a node a script appends gets its `hx-get` working after a microtask; a moved node isn't re-initialised; htmx's own swap isn't processed twice; off by default |
| ☑ | Z2.4 | §4: `htmx.config.boostDocumentAttributes` | Tests: a boosted full document, and an `hx-push-url` one, set and remove `lang` and `dir`; a swap into a panel leaves them; a fragment leaves them; a cache hit and a cache miss restore them; `on*` names are ignored; `[]` changes nothing |
| ☑ | Z2.5 | §5: `hx-expect` and `htmx:unexpectedResponse` | Tests: a match swaps; no match swaps nothing (no OOB, no history push, no title) and fires the event with `expect`; an error status that swaps; an empty body; an invalid selector; a container's `hx-expect` gates nothing inside it |
| ☑ | Z2.6 | Pre-release review (Gemini, High) of Z2.1–Z2.5 against interface.md | findings handled |
| ☑ | Z2.7 | `Version = "2.0.11+htmz.0.1.0"` and `htmx.htmz = "0.1.0"` (H22); tag `embed/v0.1.0`; the global skill `~/.claude/skills/htmz/` | `go list -m github.com/epistemer/htmz/embed@v0.1.0` resolves through the proxy |

## Standing work

- **Upstream merges** (brief §4): each upstream 2.x release tag is merged on
  a branch `upstream-v2.0.N`, with `dist/` rebuilt, both suites green, and
  an `embed/v0.N.0` release after it.
