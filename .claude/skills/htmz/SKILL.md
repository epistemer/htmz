---
name: htmz
description: How to use htmz (github.com/epistemer/htmz), neozp's strictly additive fork of htmx 2, and its Go module github.com/epistemer/htmz/embed (package htmz, with FS, File, Version and Integrity). Use it when serving htmz from Go or ui's theme, writing markup or scripts that rely on its additions (htmx:abort cancelling a pending delay: or throttle:, htmx.config.observe, htmx.config.boostDocumentAttributes for <html lang dir> on boosted pages and history, hx-expect with htmx:unexpectedResponse, several <meta name="htmx-config"> merged in order, the htmx.htmz marker), replacing a workaround for one of htmx 2's gaps, or working in the htmz repository (the additive rule, the tests, rebuilding dist and the embed copy, merging upstream htmx 2.x tags).
---

# Using htmz

Written for **embed/v0.1.0** (2026-11-28): htmx 2.0.11 plus the five
additions of the locked contract, `Version = "2.0.11+htmz.0.1.0"`,
`htmx.htmz = "0.1.0"`. The source is `https://github.com/epistemer/htmz`;
docs/interface.md is the full contract (locked by epistemer on
2026-11-28), docs/brief.md says why the fork exists.

Release tags this skill is written for: `embed/v0.1.0`.

## The model

- htmz **is htmx 2**: the global is `htmx`, the attributes `hx-*`, the
  events `htmx:*`, and `htmx.version` reads upstream's `"2.0.11"`.
  Extensions for htmx 2 work unchanged. Read htmx's own docs for everything
  that isn't below.
- **The additive rule.** With `observe` and `boostDocumentAttributes` at
  their defaults and no `hx-expect`, a page behaves as on htmx 2, except for
  two fixes: an abort also cancels a pending `delay:` or `throttle:`, and
  every config meta is read.
- Tell htmz from htmx with `typeof htmx.htmz === "string"`.

## Serving it from Go

```go
import htmz "github.com/epistemer/htmz/embed" // package htmz, directory embed

http.Handle("/assets/htmz/", http.StripPrefix("/assets/htmz/", http.FileServerFS(htmz.FS)))
// <script src="/assets/htmz/htmx.min.js" integrity={ htmz.Integrity } crossorigin="anonymous"></script>
```

- `FS` (an `embed.FS`) holds one file, `File` (`"htmx.min.js"`).
- `Version` is `<htmx>+htmz.<release>`. `Integrity` is the `sha384-…` SRI hash.
- Standard library only. Tags are `embed/vX.Y.Z`; the root is never
  tagged, because upstream owns `v*`.
- In a neozp app, once ui's amendment A11 lands, ui's `theme.Head` serves
  it and renders the config meta. Until then the app serves it as above.

## The additions

**1. `htmx:abort` cancels pending timers.**
- Dispatching it on an element (or with `detail.elt`) aborts that element's
  request in flight, as before. It now also cancels its pending
  `delay:` request and ends its `throttle:` window.
- It is per element: aborting a form leaves its inputs' delays.
- The aborts htmx raises itself for `hx-sync` clear nothing.
- A plain `new Event('htmx:abort', {bubbles: true})` without detail works.
- Use `hx-trigger="input changed delay:250ms"` plus an abort on Escape,
  instead of a timer of your own.

**2. `htmx.config.observe`** (default `false`).
- When true, a MutationObserver processes elements that other scripts insert
  into the body, a microtask later, so no `htmx.process` call is needed.
- It is idempotent: a moved node isn't re-initialised. It leaves the nodes
  htmx's own swaps insert to htmx, which processes them at settle
  (amendment A1).
- It doesn't watch attribute changes, `<head>`, shadow roots or removals.
- It is read once at start-up, so set it in a config meta.
- A script that inserts and dispatches in the same task still calls
  `htmx.process`.

**3. `htmx.config.boostDocumentAttributes`** (default `[]`; ui sets
`["lang", "dir"]`).
- **When it copies.** A full-document response (first tag `<html>`) swapped
  into `document.body` copies the listed attributes from its `<html>` onto
  the page's `<html>` if it is either:
  - boosted, or
  - one that pushes or replaces the URL (`hx-push-url`, `hx-replace-url`,
    `HX-Push-Url`, `HX-Replace-Url`, `HX-Location`).
- **How.** An attribute the response lacks is removed. It happens before
  `htmx:afterSwap`.
- **History.** History items store them (`item.documentAttributes`, `null`
  for absent), and a cache hit or a cache miss restores them.
- **Never copied:** fragments, `<body>`-only responses, swaps into a panel,
  `on*` names and invalid names.

**4. `hx-expect="<selector>"`.**
- A response that would be swapped is swapped only if it holds a match. The
  check is against the whole response, before `hx-select`; out-of-band
  elements count, `<head>` doesn't.
- **On no match:**
  - nothing is swapped (no OOB, no title, no history push, a 286 doesn't
    stop polling);
  - `htmx:unexpectedResponse` (and `htmx:unexpected-response`) fires on
    the requesting element, an error event whose detail is the response
    info plus `expect` and `error`;
  - the request then completes as a failed one: `detail.failed` is true and
    `detail.successful` false in `htmx:afterOnLoad` and `htmx:afterRequest`.
- **An error status that swaps** (ui's 422) is checked too. On no match,
  `htmx:responseError` fires after `htmx:unexpectedResponse`.
- **Not inherited:** put it on the element that makes the request. A blank
  value means no check.
- Use it where a search could be answered by a sign-in page, an error page
  or a proxy.

**5. Every `<meta name="htmx-config">`** is merged in document order, the
later winning, key by key (shallow: a later `responseHandling` replaces the
whole list).
- A meta that isn't JSON, or isn't an object, is skipped.
- Only the metas present at start-up count.
- In a neozp app (once ui's A11 lands), put the app's meta after
  `theme.Head` to add or override keys.

## Working in the repository

- **Edit only marked hunks.** Change `src/htmx.js` in small hunks marked
  `// htmz:`, and no other upstream file by hand (the build's output,
  `dist/` and the `src/htmx.esm.d.ts` copy below, are the exceptions): not package.json, scripts/,
  www/, ci.yml, web-test-runner.config.mjs, and none of upstream's tests.
- **Where tests go:**
  - `test/core/htmz/`, which upstream's runner picks up;
  - `test/htmz/page/`, for a test that needs its own page (several metas,
    `observe` on), run with `npx web-test-runner --config
    test/htmz/web-test-runner.config.mjs --browsers chromium --playwright`.
- **After a change:**
  1. Run `npm run dist`.
  2. `cp dist/htmx.min.js embed/` and `cp dist/htmx.esm.d.ts src/` (the
     generated types, kept in step with the source).
  3. Update `Integrity` (and the example's output) to
     `printf 'sha384-%s\n' "$(openssl dgst -sha384 -binary dist/htmx.min.js | openssl base64 -A)"`;
     `HTMZ_REQUIRE_DIST=1 go test ./...` in `embed/` prints the one it expects.
  4. Run `npm test`, and `HTMZ_REQUIRE_DIST=1 go test ./...` in `embed/`.
- **Commit the rebuilt `dist/htmx.min.js.gz`.** CI compares it
  decompressed, because its bytes differ between gzip builds.
- **A release** bumps `htmx.htmz` and `Version` together; the Go test checks
  that they agree. Add `embed/vX.Y.Z` to the line "Release tags this skill is
  written for:" and run `<neozp checkout>/tools/agents/check -release
  embed/vX.Y.Z .`, then tag `embed/vX.Y.Z`.
- **Upstream merges** (brief §4): fetch `upstream`
  (bigskysoftware/htmx) tags, merge `v2.0.N` on a branch (never rebase),
  rebuild `dist/`, both suites green, release.
- **`gh` needs `-R epistemer/htmz`**: the repository is a fork, so `gh`
  would otherwise target upstream.

## Working with Gemini (agy)

agy reads workspace skills from `.agents/skills/`, so this file has an
identical copy at `.agents/skills/htmz/SKILL.md`, and the repository's
`GEMINI.md` tells Gemini to read it. When you brief Gemini on htmz code, name
that path and ask it to read the file first; don't paste the file into the
brief.

## Keeping this skill current

This file lives in htmz's repository at `.claude/skills/htmz/SKILL.md`
(https://github.com/epistemer/htmz), with an identical copy for agy at
`.agents/skills/htmz/SKILL.md`. When the exported API changes, update this file
in the same pull request and copy it over the `.agents` copy. When you
prepare a release, bump the "Written for" line and add the new tag to the
line "Release tags this skill is written for:". CI (neozp's
`tools/agents/check`) fails when the copies differ, when the API changed but
this file didn't, and when a release or a pushed tag isn't on that line. Apps vendor
it with neozp's `tools/skills/sync`.
