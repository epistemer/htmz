# htmz: brief

| | |
|---|---|
| Status | Accepted with Z0 (2026-11-28). The fork, its owner and the additive rule were decided by epistemer on 2026-11-28 |
| Base | htmx 2.0.11 (`v2.0.11`, upstream commit `fa978b24`), plus upstream's `master` at `51c3e67b` (a website commit) |
| Contract | [interface.md](interface.md), locked by epistemer on 2026-11-28 (Z1) |
| Plan | [roadmap.md](roadmap.md) |

htmz is neozp's twelfth package: a fork of htmx 2 that adds what ui needs and
changes nothing htmx 2 already does. ui embeds a pinned build, serves it from
its `theme` package, and its script assumes htmz is loaded.

## 1. Why a fork

ui renders server HTML and adds behaviour with native HTML, htmx and one small
script (ui's ADR 0005). Until now htmx was the app's dependency: ui neither
shipped it nor could change it, so ui's script works around five gaps in
htmx 2.0.11. Each workaround is code ui carries and tests, and each is
a place where ui and htmx can disagree.

1. **`htmx:abort` doesn't cancel a pending `delay:`.** Dispatching
   `htmx:abort` aborts the element's request in flight, but a request still
   waiting out `hx-trigger="… delay:250ms"` fires afterwards. ui's combobox
   keeps its own timer, its own abort and its own sequence counter so that
   Escape or a committed choice really stops the search.
2. **Nodes other scripts insert stay inert.** htmx processes what it swaps
   and the body at start-up. A node a custom element or another script adds
   (a new row of a list field, a combobox that upgrades before htmx loads)
   needs an explicit `htmx.process`, so ui's scripts guard on
   `globalThis.htmx`, call `process` themselves, and watch for htmx to
   appear.
3. **A boosted page doesn't carry `<html lang dir>`.** htmx 2 swaps the
   body of a boosted response and its title, nothing of `<html>`. A boosted
   link from an English page to an Arabic one keeps `lang="en"
   dir="ltr"`, and history restores only the body. ui's layout script
   copies `lang` and `dir` from the response and keeps them per path in
   sessionStorage beside htmx's history cache.
4. **No declarative check that a response is the expected fragment.** A
   search answered by a sign-in page, an error page or a proxy's HTML is
   swapped into the listbox as if it were suggestions. ui's combobox reads
   the raw response and looks for `data-ui-suggestions` before it lets the
   swap through.
5. **Only one `<meta name="htmx-config">` is read.** htmx 2 reads the first
   one. ui's `theme.Head` would render the config ui needs, and an app could
   then neither add a key nor override one with a meta of its own (ui's
   T11).

Each gap is small, generic and not ui-specific: any htmx app with a search
box, a custom element or a right-to-left locale meets them. Fixing them in
htmx itself takes the workarounds out of ui's script and gives every neozp
app the same behaviour.

**Why not upstream.** htmz doesn't wait on upstream: ui needs these now,
and whether htmx's 2.x line takes new features is upstream's call. htmz
may still offer a fix upstream later; that is speaking for epistemer, so
it comes back to them (ownership.md).

## 2. What htmz is

- **The patched script.** `src/htmx.js`, built into `dist/` by upstream's
  own `npm run dist`. The global stays `htmx`, the attributes stay `hx-*`,
  the events stay `htmx:*`. Extensions written for htmx 2 work unchanged.
- **The additions**, listed in [interface.md](interface.md): one attribute,
  two config keys, one event, the `htmx.htmz` marker, and two changes to existing behaviour that
  htmx 2 apps can't observe unless they rely on the gap (§3).
- **The Go module `embed/`**, `github.com/epistemer/htmz/embed`: a copy of
  `dist/htmx.min.js` as an `fs.FS`, its version and its SRI hash. ui's
  `theme` requires it. It is a nested module because the repository root
  holds upstream's website, `www/`, about 91 MB: a root module would put it
  in every `go get`. Node stays in htmz's CI and never reaches ui's.

htmz is not a new framework, a rewrite or a port to htmx 4. It follows
htmx 2.x.

## 3. The additive rule

htmx 2's attributes, config keys, events and API keep their meaning, so that
upstream 2.x fixes keep merging. Concretely:

1. **Opt-in or a fix.** Every addition is either off by default (a config
   key whose default is htmx 2's behaviour, an attribute nobody has
   written yet) or a fix whose old behaviour no reasonable page relies on.
   interface.md names which, and the fixes are questions for epistemer.
2. **The upstream suite passes unchanged.** Every test in `test/` passes
   with every addition at its default. htmz adds tests in files of its own
   and edits none of upstream's: `test/core/htmz/`, which upstream's runner
   already picks up, and, for a test that needs its own page (several
   config metas), `test/htmz/` with a runner config of its own.
3. **Upstream's files stay upstream's.** htmz edits `src/htmx.js`, the
   `dist/` built from it and `src/htmx.esm.d.ts`, and nothing else of
   upstream's: not `package.json`, `scripts/`, `README.md`, `www/`,
   `web-test-runner.config.mjs`, nor `.github/workflows/ci.yml`, which
   already runs the suite on PRs to `master`. Types come from the JSDoc in
   `src/htmx.js`: `npm run dist` generates `dist/htmx.esm.d.ts` from it,
   and `src/htmx.esm.d.ts` is upstream's copy of that output, refreshed
   with it. htmz's own CI is a separate workflow,
   `.github/workflows/htmz.yml`. Its own files are `docs/`, `embed/`,
   `test/core/htmz/`, `test/htmz/`, `CLAUDE.md` and that workflow.
4. **Small, marked hunks.** Each change to `src/htmx.js` is a short hunk
   with a `// htmz:` comment that names its addition, placed beside the
   code it extends, so an upstream conflict shows what htmz meant.
5. **Names that won't collide.** A new attribute, config key or event is
   one htmx 2 doesn't use and whose name says what it does. If upstream
   later takes the same name with another meaning, that is an interface
   amendment, not a silent merge.
6. **`htmx.version` stays upstream's.** It reads `2.0.11`, so extensions
   that check it behave as on htmx. The htmz release is `htmx.htmz`
   (`"0.1.0"`), and the embed module's `Version` carries both
   (interface.md §1, §7).

## 4. Merging upstream

- The `upstream` remote is `https://github.com/bigskysoftware/htmx.git`.
- htmz merges upstream's **2.x release tags** (`v2.0.12`, …) into
  `master`, not upstream's moving branches: a tag is what upstream
  released and tested.
- Each merge is a branch `upstream-v2.0.N` and a PR:
  1. `git fetch upstream --tags`, then `git merge v2.0.N`. Never rebase:
     the merge keeps upstream's history intact and htmz's on top.
  2. Resolve `src/htmx.js` hunk by hunk, keeping each `// htmz:` hunk.
  3. Rebuild `dist/` with `npm run dist` instead of resolving its
     conflicts: `dist/` is output.
  4. The upstream suite and htmz's own tests pass, and the dist check is
     clean.
  5. The embed module's copy and `Version` follow, and an `embed/v0.N.0`
     tag goes with the release.
- **Tags.** Upstream owns the root `v*` tags, `v0.0.1` to `v2.0.x`, so htmz
  never tags the root. Its only tags are `embed/vX.Y.Z`. `git fetch upstream
  --tags` brings upstream's tags in, and htmz's never clash with them.
- **The gzip file.** `dist/htmx.min.js.gz` isn't byte-reproducible across
  gzip builds, so the dist check compares it decompressed.
- **htmx 4.** htmz doesn't follow the next major version. If upstream ends
  2.x, htmz carries its own fixes, and whether to move ui to htmx 4 is
  epistemer's call.

## 5. How ui uses it

ui's amendment A11 (drafted in ui, not here) makes `theme` require the embed
module, serve the script from its hashed asset directory before `ui.js`, and
render one `<meta name="htmx-config">` that turns `observe` and
`boostDocumentAttributes` on. An app adds or overrides keys with a meta of
its own after `theme.Head`. ui's scripts then drop the workarounds of §1.
Until htmz releases `embed/v0.1.0` (Z2), ui keeps them.
