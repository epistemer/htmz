# Status log

Newest entry first. Each working session adds one: what landed, decisions
taken for epistemer, what's next, and what's waiting on epistemer.

## 2026-12-16: project skills for Claude and Gemini (docs and CI only)

- **Asked by you:** "Add skills to the repos" (2026-12-16): the neozp skills
  lived only in `~/.claude/skills` on one computer, so cloud sessions and agy
  never loaded them.
- **Landed:** `.claude/skills/htmz/SKILL.md` (written for `embed/v0.1.0`,
  still current), plus neozp's design rules (`.claude/skills/neozp/`,
  vendored from epistemer/neozp); identical copies in `.agents/skills/` for
  agy; `AGENTS.md` with a Skills section, which `CLAUDE.md` and
  `GEMINI.md` import; a `skills` job in `htmz.yml` running neozp's
  `tools/agents/check`. No upstream file changed.
- **Next:** update the skill in the same pull request as any change to the
  contract.

## 2026-11-28 — Z2: the additions, and `embed/v0.1.0`

PR #2 builds §2–§6 of the locked contract, each in a `// htmz:` hunk:
- the aborts;
- the config metas;
- `observe`;
- `boostDocumentAttributes`;
- `hx-expect`;
- the `htmx.htmz = "0.1.0"` marker (H22).

The embed module's `Version` is `2.0.11+htmz.0.1.0`. `embed/v0.1.0` is
tagged on its merge.

**Tests:**
- upstream's 868 are unchanged;
- 56 htmz tests in `test/core/htmz/`, run by upstream's runner;
- 14 on htmz's own page, `test/htmz/`, which has several metas and
  `observe` on and gets a CI job of its own;
- the Go tests check that `Version` agrees with `htmx.htmz`.

**Reviewed:** Gemini 4 Neon (High), review 0002 (Argon was cooling down).
Of its 14 findings:
- 11 are fixed;
- 1 was wrong: `HX-Location` does push in 2.0.11, and a test shows it;
- 1 is clarified in the contract (view transitions defer history swaps);
- 1 is partly taken (the tests it asked for).

**Decided for you:**
- **Amendment A1** (§3 step 4, and §9). The observer leaves nodes htmx's
  own swap inserted to htmx until they settle, and processes the rest.
  Without it, htmx's default 20 ms settle delay made a swapped
  `hx-trigger="load"` initialise and fire twice. It flips H9 to its
  alternative, which keeps the contract's "a no-op" promise. Overturn it
  if you disagree.
- **`processNode` takes an optional filter** that the observer uses.
  `htmx.process` ignores a second argument that isn't a function, so
  `nodes.forEach(htmx.process)` still works.

**Next.** ui's A11 and W0.2 can build on `embed/v0.1.0`. Upstream merges
follow htmx's 2.x tags.

## 2026-11-28 — Z1: the interface is locked

PR #1 (Z0) merged with all three checks green. epistemer then locked
interface.md, with the answers relayed by ui's planning session:
- **H14**, alternative: every full-document response swapped into the body
  carries `boostDocumentAttributes` if it pushes or replaces the URL
  (`hx-push-url`, `HX-Location` too), as well as boosted requests and
  history restores. A forward visit and Back now agree.
- **H22**, alternative: the script carries `htmx.htmz = "0.1.0"`, and
  `htmx.version` stays upstream's.
- **H1, H4, H25**: answered with their defaults.
- **Every other question**: its default.

neozp D9 (a GET never changes state) was checked against the contract,
and nothing conflicts (interface.md §9).

**Next.** Z2 builds §2–§6 on the branch `z2-additions` (so ui's W0.2 spike
can use a branch build), then `embed/v0.1.0` and the skill.

## 2026-11-28 — Z0: bootstrap

epistemer made htmz neozp's twelfth package on 2026-11-28, owned by Claude
until v1.0.0 on the other packages' terms. The fork is strictly additive, and
ui will embed a pinned build. Z0 lands on the PR `z0-bootstrap`:

- **Docs**: ownership.md, brief.md, this log, the roadmap, CLAUDE.md.
- **Interface draft**: interface.md, with questions H1–H27.
- **Embed module**: `embed/`, the Go module
  `github.com/epistemer/htmz/embed` (package `htmz`). It holds `FS`,
  `File`, `Version` (`2.0.11+htmz.dev`) and `Integrity`, with tests that
  the copy equals `dist/htmx.min.js` and matches its hash. The hash is the
  one upstream's README publishes for 2.0.11, so the copy is unmodified.
- **CI**: upstream's `ci.yml` is untouched and runs the suite on PRs to
  `master`. A new `htmz.yml` holds the dist check and the Go tests.

**Reviewed:** Gemini 4 Neon (Medium), review 0001 (Argon was cooling
down). Of its 14 findings, 11 are fixed in the draft and 3 are kept with
their reasons. Where Gemini prefers an alternative (H2, H4, H22, H25), the
question says so.

**Decided for you:**
- The base is upstream's `master` at `51c3e67b`, which is the `v2.0.11` tag
  plus one website commit.
- The root is never tagged, because upstream owns `v0.0.1`…`v2.0.x`. The
  only tags are `embed/v…`.
- The dist check compares `htmx.min.js.gz` decompressed, because gzip's
  bytes differ between gzip builds (a local rebuild changed the file by 47
  bytes with identical content).
- htmz's tests go in new files under `test/core/htmz/`, which upstream's
  runner already globs, so `web-test-runner.config.mjs` stays upstream's.

**Waiting on epistemer** (API design, Z1): interface.md §8, questions
H1–H27. Each has a default. The two behaviour changes are always on by
default:
- H1: an abort cancels a pending delay;
- H20: every config meta is read.

H25 (the Go package is named `htmz`, not `embed`) and H26 (the `Version`
format) decide what ui imports.

**Next.** Z1 is epistemer's lock. Then Z2 builds the additions in the order
of the roadmap and releases `embed/v0.1.0`.
