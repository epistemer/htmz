# htmz: interface

| | |
|---|---|
| Status | **Locked by epistemer on 2026-11-28** (Z1). H14 and H22 take their alternatives; H1, H4 and H25 were answered with their defaults, and every other question takes its default (§8). A change that alters what a page, a script or a Go caller writes or gets back is an amendment (§9) |
| Date | 2026-11-28 |
| Roadmap item | Z0 (drafted), Z1 (locked), Z2 (built) |
| Inputs | [brief.md](brief.md) §1 (the five gaps), htmx 2.0.11's `src/htmx.js`, ui's script (`theme/js/`: combobox, repeat, layout), ui's T11 |

The contract of what htmz adds to htmx 2.0.11 and of the Go module that
ships it. Each addition says what it is, its default, its exact behaviour,
the events it fires and its edge cases. A choice that changes what a page,
a script or a Go caller writes or gets back is a question (§8) with a
default; the text gives the default's behaviour and names the question.

Line numbers refer to `src/htmx.js` at 2.0.11. They are there to make the
draft checkable, and stop being exact as soon as Z2 edits the file.

## 1. Conventions

- **The additive rule** (brief §3). With every config key at its default and
  no `hx-expect` on the page, htmz behaves as htmx 2.0.11, except for the two
  fixes marked *fix* below (§2 and §6). Upstream's suite passes unchanged.
- **Names.** Config keys are camelCase on `htmx.config` and in a config meta.
  The one new attribute also works as `data-hx-expect`, as every htmx
  attribute does. The one new event fires twice, as htmx 2's events do:
  camelCase (`htmx:unexpectedResponse`) and kebab-case
  (`htmx:unexpected-response`), so `hx-on::unexpected-response` works.
- **Error events** go through htmx's `triggerErrorEvent`: the detail gains
  `error` and the event is logged through `htmx.logger` if one is set, as
  `htmx:responseError` is.
- **Version.** `htmx.version` stays `"2.0.11"` (brief §3.6). htmz adds a
  marker of its own, `htmx.htmz`: the htmz release as a string, `"0.1.0"`
  for `embed/v0.1.0` (H22). A script can tell htmz from htmx with
  `typeof htmx.htmz === "string"`.

| § | Addition | Kind | Default |
|---|---|---|---|
| 2 | `htmx:abort` cancels a pending `delay:` or `throttle:` | *fix* | always on (H1) |
| 3 | `htmx.config.observe` | opt-in config key | `false` |
| 4 | `htmx.config.boostDocumentAttributes` | opt-in config key | `[]` |
| 5 | `hx-expect` and `htmx:unexpectedResponse` | opt-in attribute, new event | absent |
| 6 | every `<meta name="htmx-config">` is read | *fix* | always on (H20) |
| 7 | Go module `github.com/epistemer/htmz/embed` | new module | — |

## 2. `htmx:abort` cancels a pending trigger timer *(fix)*

**Today.** The `htmx:abort` listener on the body (line 5175) aborts the
in-flight XHR of `detail.elt` or, without it, the event's target. A request
that `hx-trigger="… delay:Nms"` has scheduled but not yet issued isn't in
flight, so it fires after the abort. A `throttle:` window keeps dropping
triggers after it.

**htmz.** The same listener, for the same element (call it *E*), also:

1. clears E's pending `delay:` timer, so the scheduled request never
   issues; and
2. clears E's `throttle:` window, so E's next trigger fires at once instead
   of being dropped. Throttle is leading-edge in htmx 2: its timer holds no
   request, so clearing it cancels nothing, it only reopens the window
   (H2). An abort dispatched while the throttled request is being issued
   (from `htmx:configRequest`, say) comes before htmx sets the window, so
   it doesn't reopen it.

Each cleared handle is also set back to `null`: htmx tests the handles for
truthiness (lines 2620 and 2623), so a cleared but non-null `throttle`
would drop every later trigger.

Both are per element, not per trigger: htmx 2 keeps one `delayed` and one
`throttle` handle per element (lines 2620–2638), shared by all of E's
triggers, and htmz clears those two handles.

**Which element.** E is exactly the element whose XHR the listener aborts:
`detail.elt`, else the target. A pending timer lives on the element that
carries the `hx-trigger`; with `hx-sync="closest form:…"` the XHR lives on
the form. Aborting the form clears the form's timer, not those of the inputs
inside it (H3: default, E only).

**Which aborts.** Only an `htmx:abort` that htmx didn't raise itself clears
timers. htmx 2 dispatches `htmx:abort` internally, on the sync element, for
`hx-sync` `replace` and for an `abort`-able request being superseded (lines
4406 and 4415). Those keep their 2.0.11 behaviour (H4: default, internal
aborts clear nothing). The case it decides: a form with
`hx-trigger="input delay:500ms"` and `hx-sync="this:replace"` holds a
button with its own `hx-post`, which inherits the form's `hx-sync`. The
button is clicked while the form's delay is pending. Its request raises
`htmx:abort` on the form, which clears nothing on htmx 2. The delayed
request still fires afterwards and, by `replace`, aborts the button's. Clearing timers on internal aborts would
cancel the delayed request instead, which is arguably what `replace` means,
but it changes a page that works on htmx 2. (A second trigger on the *same*
element already cancels its pending delay in htmx 2, line 2620, before
`hx-sync` runs.)

**Edge cases.**

- An abort with nothing in flight and nothing pending does nothing, as
  today.
- An `htmx:abort` dispatched as a plain `Event`, without `detail`, throws a
  `TypeError` in htmx 2 (it reads `evt.detail.elt`). htmz reads `detail`
  only when there is one, so such an event aborts its target.
- An abort with both a request in flight and a delay pending aborts the
  request (firing `htmx:xhr:abort` as today) and clears the delay.
- A cancelled delay fires no event: no `htmx:trigger`, no
  `htmx:beforeRequest`. htmz adds no "cancelled" event (H5).
- `htmx:abort` is cancelable in htmx 2 but its listener ignores
  `preventDefault`. htmz keeps that: a prevented abort still aborts and
  clears (H6).
- Polling (`every Ns`) and `load delay:` use other timers; they are not
  cleared (H7).

## 3. `htmx.config.observe`

| | |
|---|---|
| Type | boolean |
| Default | `false` |
| Read | once, at start-up, after the config metas are merged (§6) |

**When true**, htmz starts a `MutationObserver` on
`document.documentElement` (`childList`, `subtree`) when htmx initialises,
so it survives a replaced `<body>`, and calls
`htmx.process(node)` for every element node another script adds, so its
`hx-*` attributes work without an explicit `process`.

**Exact behaviour.**

1. **What is processed.** Each added node that is an `Element`, is still
   connected when the observer's callback runs, and is inside
   `document.body`. Text and comment nodes are
   skipped. A node added inside another added node is covered by processing
   the outer one, which processes its subtree (htmx's own
   `findElementsToProcess`).
2. **When.** In the observer's callback, a microtask after the insertion.
   A script that inserts a node and dispatches an event on it in the same
   task still has to call `htmx.process` itself.
3. **Idempotent.** Processing a node htmx already processed is a no-op
   (htmx 2's `initHash` check, line 3041). A node moved by remove-and-append
   keeps its state: it is not re-initialised unless its attributes changed.
4. **htmx's own swaps are left to htmx** *(amendment A1)*. htmx processes
   what it swaps at settle. Until then the swapped nodes carry the
   `htmx-added` class and, for settle-time attribute swaps, their old
   attributes; processing them earlier would hash those, and settle would
   initialise them a second time (a `load` trigger firing twice). So the
   observer skips the nodes an htmx swap inserted, tracked by identity,
   while they haven't settled, and processes everything else in the same
   added subtree. htmz doesn't flush the observer's queue after a swap
   (`takeRecords()` would also drop nodes that other scripts, or custom
   elements' `connectedCallback`, inserted during the swap).
5. **Disabled nodes.** `hx-disable` keeps its meaning: `process` honours
   it.
6. **Removals.** A node another script removes is not cleaned up. htmx 2
   doesn't either, and a node removed to be re-inserted elsewhere (a sorted
   list) must keep its listeners (H10).
7. **Attribute changes** to a connected element are not observed: adding
   `hx-get` to an existing element still needs `htmx.process` (H11).
8. **Scope.** Nodes inside `document.body` only: not `<head>`, not shadow
   roots (htmx 2 processes neither on its own), not `<template>` content
   (H12).
9. **Turning it off.** Setting `htmx.config.observe` after start-up has no
   effect; the key is read once (H13).

No new event: `htmx:beforeProcessNode` and `htmx:afterProcessNode` fire for
observed nodes as for any processed node.

## 4. `htmx.config.boostDocumentAttributes`

| | |
|---|---|
| Type | array of attribute names (strings) |
| Default | `[]`, which is htmx 2's behaviour |
| Read | when each response is swapped and each history entry is saved or restored |

**What.** For a full-document response that replaces the page's body and
moves the address, htmz copies the listed attributes from the response's
`<html>` element onto `document.documentElement`. History saves them with the page and restores
them with it. ui sets `["lang", "dir"]`.

**Which responses** (H14, locked on its alternative):

- a response whose swap target is `document.body` and that either comes
  from a boosted element or pushes or replaces the URL: by `hx-push-url`,
  `hx-replace-url`, the `HX-Push-Url` or `HX-Replace-Url` headers, or
  `HX-Location` (which pushes). A boosted element pushes unless it says
  `hx-push-url="false"`, and it still counts then. A request that swaps
  into `#panel` changes a part of the page and leaves `<html>` alone,
  boosted or not;
- a history restore loaded from the server (a cache miss,
  `loadHistoryFromServer`, line 3363);
- a history restore from the cache (a hit, line 3395), from the values
  saved with the item.

So a forward visit and the Back visit to the same address carry the same
attributes.

**Exact behaviour, for a response.**

1. Only a response whose first tag is `<html>` (htmx's own test in
   `makeFragment`, line 608) counts. `makeFragment` keeps the parsed
   `<html>` element's listed attributes beside the title it already
   extracts, and the swap applies them. A fragment or a `<body>`-only response
   leaves `<html>` as it is (H15).
2. For each listed name: if the response's `<html>` has the attribute, its
   value is set on `document.documentElement`; if it lacks it, the attribute
   is removed. So a page without `dir` doesn't keep the last page's
   `dir="rtl"` (H16). An empty value (`lang=""`) is a value, set as
   such.
3. It happens during the swap, once the new content is in place and
   before `htmx:afterSwap` fires, so `afterSwap` listeners see the new
   values. (htmx sets the title a step later, after `htmx:afterSwap`.)
   `ignoreTitle` doesn't affect it. If the swap doesn't happen (`shouldSwap` false, a
   cancelled `htmx:beforeSwap`, §5's `hx-expect`), nothing changes.
4. Names are lowercased (ASCII), as HTML attributes are. A name that
   starts with `on` (an event handler) is ignored, so a response can't set
   `onclick` on the document (H17).
5. An entry that isn't a string, or isn't a valid attribute name (`""`,
   `"a b"`), is ignored rather than letting `setAttribute` throw in the
   middle of a swap. The key's value is read at each
   swap, so changing it at run time takes effect on the next swap.

**History.**

- The history item (`HtmxHistoryItem`, and the detail of
  `htmx:historyItemCreated`) gains `documentAttributes`: an object from each
  listed name to its value at save time, or `null` when the attribute was
  absent (H18).
- A cache hit applies them during its swap, before `htmx:afterSwap`, as
  for a response (step 3). History swaps run at once (`swapDelay: 0`), so
  that is also before `htmx:historyRestore`, except under view transitions
  (`globalViewTransitions`), which defer the swap past
  `htmx:historyRestore` for the content too, as in htmx 2. It
  sets or removes each name as in step 2.
- Stored values are filtered again when they are applied: only names in
  the current `boostDocumentAttributes`, after the same checks as steps 4
  and 5. A stale entry, or one another script wrote into sessionStorage,
  can't set a name the config doesn't list. An item saved without the
  field (a cache from before the config was set) changes nothing.
- With `historyCacheSize: 0`, which ui sets, every restore is a cache miss,
  and the server's full-page response supplies the attributes. If the
  server answers a history restore with a fragment (it sees
  `HX-History-Restore-Request`), `<html>` keeps its attributes.
- `refreshOnHistoryMiss: true` reloads the page, which gives the right
  attributes anyway.

No new event (H19).

## 5. `hx-expect`

```html
<input name="q" hx-get="/customers/search" hx-trigger="input changed delay:250ms"
       hx-target="#suggestions" hx-expect="[data-ui-suggestions]">
```

| | |
|---|---|
| Value | a CSS selector |
| Default | absent: no check, htmx 2's behaviour |
| Inherited | no: read from the requesting element only, as `hx-get` is, because it describes one endpoint's answer (H27). An empty or blank value means no check |

**What.** A response is swapped only if it holds an element matching the
selector. Otherwise htmz fires `htmx:unexpectedResponse` and doesn't swap.

**Exact behaviour.**

1. **When the check runs.** In `handleAjaxResponse`, after
   `htmx:beforeSwap` (whose listeners therefore see `shouldSwap: true` and
   can't yet know the check's result), and only when the response would be
   swapped (`shouldSwap` still true). It is the first step of the swap
   branch: before a 286 stops polling (line 4948), before extensions'
   `transformResponse`, and before the history save. A 286 that doesn't
   match leaves polling on. A response
   that htmx wouldn't swap anyway (a 204, a 4xx or 5xx under the default
   `responseHandling`, a prevented `htmx:beforeSwap`) isn't checked and
   fires nothing new. A redirect (`HX-Redirect`, `HX-Location`,
   `HX-Refresh`) returns before the check, as it returns before the swap.
2. **What it matches.** The whole response as `htmx:beforeSwap` left it
   (`detail.serverResponse`), parsed as htmx parses it for the swap
   (`makeFragment`), before `hx-select`, `HX-Reselect` and out-of-band
   selection. Parsing it costs a second parse of the response, on requests
   with `hx-expect` only. For a full document that is the body's content, not `<head>`
   (H23). A match anywhere counts, out-of-band elements included.
3. **No match.** Nothing is swapped: no main swap, no out-of-band swaps, no
   title, no URL pushed or replaced, no history save (the check runs before
   `saveCurrentPageToHistory`, line 4957). htmz fires
   `htmx:unexpectedResponse` on the requesting element as an error event,
   with the response info as detail plus `expect` (the selector).
   `handleAjaxResponse` then skips the swap branch without returning, so
   the request completes as a failed one: `detail.failed` is `true` and
   `detail.successful` is `false` in `htmx:afterOnLoad` and
   `htmx:afterRequest`, and the indicator and `hx-disabled-elt` are
   released as after any response.
4. **An error status that swaps.** A response that `responseHandling`
   swaps as an error (ui swaps 422) is checked too. If it matches, it is
   swapped and `htmx:responseError` fires as today. If it doesn't,
   `htmx:unexpectedResponse` fires and then `htmx:responseError` fires as
   today, so a global error handler still sees the status (H21).
5. **An empty body** that would swap has no match, so it is unexpected.
6. **A selector that isn't valid** is a page author's mistake. It counts as
   no match, and the event's `error` carries the `SyntaxError`'s message.
7. **`HX-Trigger` headers** were handled before the check and fire as
   today. `HX-Trigger-After-Swap` and `HX-Trigger-After-Settle` don't fire,
   because nothing swapped.
8. **`hx-swap="none"`** still checks: its out-of-band swaps are swaps.
9. **`htmx.ajax`** reads `hx-expect` from its source element. A history
   restore isn't checked.

**Event** `htmx:unexpectedResponse` (and `htmx:unexpected-response`).

| | |
|---|---|
| Fired on | the requesting element (`detail.elt`) |
| Bubbles, cancelable | yes, as every htmx event; cancelling it changes nothing |
| Detail | the response info of `htmx:afterRequest` (`xhr`, `target`, `requestConfig`, `pathInfo`, …), plus `expect` (the selector) and `error` (`"htmx:unexpectedResponse"`, or the selector's syntax error) |

## 6. Every config meta is read *(fix)*

**Today.** At start-up htmx 2 reads the first `<meta name="htmx-config">`
(line 5151) and merges its JSON over `htmx.config`. A second meta is
ignored.

**htmz.** Every `<meta name="htmx-config">` in the document at start-up is
read, in document order, and each is merged over the config in turn, so a
later meta wins for the keys it names. ui's `theme.Head` renders one, and an
app adds or overrides keys with its own meta after it.

**Exact behaviour.**

1. **Shallow, per key**, as htmx 2's `mergeObjects` is. A later meta that
   names `responseHandling` replaces the whole array; it doesn't append to
   the earlier meta's list (H24).
2. **A meta that isn't valid JSON** is skipped. htmx 2's `parseJSON` logs
   it through `htmx.logger`, and the other metas still apply. A meta whose
   JSON isn't an object (`[1,2]`, `true`) is skipped and logged too, and
   one that is `null` is skipped; htmx 2 would merge an array's indexes into the config.
3. **Where.** Anywhere in the document, as htmx 2's `querySelector` finds
   the first anywhere. In practice `<head>`.
4. **When.** Once, at start-up, as today. A meta added later, or one in a
   boosted response's `<head>`, isn't read.
5. **Order with `observe`.** All metas are merged before `observe` (§3) is
   read, so a later meta can turn it on or off.

A page with one meta behaves as on htmx 2. A page with several, whose later
metas htmx 2 ignored, now applies them: that is the fix, and the reason it
is a question (H20).

## 7. The Go module `embed/`

```go
import htmz "github.com/epistemer/htmz/embed"

http.Handle("/assets/htmz/", http.StripPrefix("/assets/htmz/", http.FileServerFS(htmz.FS)))
// <script src="/assets/htmz/htmx.min.js" integrity={ htmz.Integrity } crossorigin="anonymous">
```

| Name | Declaration | Meaning |
|---|---|---|
| package | `package htmz`, at `github.com/epistemer/htmz/embed` | H25 |
| `FS` | `var FS embed.FS` | holds exactly one file, `htmx.min.js`, a copy of `dist/htmx.min.js` |
| `File` | `const File = "htmx.min.js"` | that file's name in `FS` |
| `Version` | `const Version = "2.0.11+htmz.0.1.0"` | htmx's base version, then the htmz release as semver build metadata (H26); the release equals the script's `htmx.htmz` |
| `Integrity` | `const Integrity = "sha384-…"` | the file's SRI hash, for `<script integrity>` |

- **Module.** Go 1.27, standard library only, license 0BSD as upstream's
  (a copy of `LICENSE` sits in `embed/`).
- **Version.** `Version` is `<htmx version>+htmz.<embed release>`. Before Z2
  it was `2.0.11+htmz.dev`, an unmodified htmx 2.0.11. The release
  `embed/v0.1.0` sets `2.0.11+htmz.0.1.0`. An upstream merge changes the
  first part (`2.0.12+htmz.0.2.0`).
- **Tags.** `embed/vX.Y.Z` only (brief §4).
- **Checks.** `go test ./...` in `embed/` verifies that `Integrity` is the
  hash of the embedded file, that `Version` starts with the htmx version
  the file declares and ends with its `htmx.htmz`, and, in the repository, that the copy equals
  `../dist/htmx.min.js`. In a module zip, where `../dist` is absent, that
  last test skips; CI sets `HTMZ_REQUIRE_DIST=1`, which makes it fail
  instead.
- ui's `theme` decides the URL, the hashed directory and the `<script>` tag;
  the embed module only ships the bytes.

## 8. Questions, as locked

epistemer locked these on 2026-11-28; the answers reached this repository
through ui's planning session, quoted: "H1 -> Default", "H4 -> Default",
"H14 -> your take" (the alternative, the take this draft offered), "H22 ->
Yes" (the alternative), "H25 -> Default". Every other question takes its
default. The **Locked** column says which side each took; the text of
§1–§7 is the locked behaviour.

| # | Question | Default | Alternative | Locked |
|---|---|---|---|---|
| H1 | Is §2 always on, or behind a config key? | always on: no page can want a request to fire after it asked to abort it | `htmx.config.abortCancelsDelay` (default `false` keeps the additive rule strict; ui turns it on) | default (answered) |
| H2 | Does an abort also clear the `throttle:` window? | yes, as the plan of 2026-11-28 has it: after an abort the next trigger fires at once, as on a fresh page | no, only `delay:` (Gemini's pick): throttle is rate limiting, and a page that aborts doesn't necessarily want its limit lifted; ui's combobox uses `delay:` only | default |
| H3 | Which elements' timers does an abort clear? | E only, the element whose request it aborts (`detail.elt`, else the target) | E and every element inside E, so aborting a form also cancels its inputs' pending searches | default |
| H4 | Do the aborts htmx raises itself (`hx-sync` `replace`, a superseded `abort`) clear timers too? | no: they keep 2.0.11's behaviour exactly (§2's form-and-button case) | yes (Gemini's pick): any `htmx:abort` clears, so a sync element's pending delay can't fire after a replacing request; simpler to build, but it changes that case | default (answered) |
| H5 | Does cancelling a pending delay fire an event? | no | `htmx:triggerCancelled`, with the trigger spec | default |
| H6 | Does `preventDefault()` on `htmx:abort` stop the clearing? | no, as it doesn't stop the XHR abort today | yes, for both the timer and (newly) the XHR | default |
| H7 | Does an abort stop polling (`every`) and `load delay:`? | no: only `delay:` and `throttle:` on event triggers | yes, all of the element's timers | default |
| H8 | Is `observe` the name? | `observe` | `processInsertedNodes`, `autoProcess` | default |
| H9 | Are nodes htmx's own swap inserted skipped by the observer? | no: processed again, a no-op that costs a traversal | yes, the swap's own nodes tracked by identity (never by flushing the queue) | default, then **alternative** by amendment A1 (§9) |
| H10 | Does `observe` clean up nodes other scripts remove? | no, as htmx 2 | yes, after a microtask if the node isn't connected again | default |
| H11 | Does `observe` watch attribute changes (`hx-*` added to an existing element)? | no | yes, `attributes` with an `hx-`/`data-hx-` filter, re-processing the element | default |
| H12 | What does `observe` process? | nodes inside `document.body` (observed from `document.documentElement`) | also `<head>`, or open shadow roots too | default |
| H13 | Can `observe` be switched at run time? | no: read once at start-up | yes: a setter or `htmx.observe(bool)` | default |
| H14 | Which responses carry `boostDocumentAttributes`? | boosted requests that swap the body, and history restores | every full-document response swapped into the body that pushes or replaces the URL (also `hx-push-url`, `HX-Location`), so forward and Back visits agree | **alternative** |
| H15 | What does a fragment or `<body>`-only response do to `<html>`? | nothing | remove the listed attributes | default |
| H16 | A full document that lacks a listed attribute: | the attribute is removed | kept as it was | default |
| H17 | Are `on*` names refused? | yes, silently ignored | no filter: the app's list is trusted | default |
| H18 | Is the history item's field `documentAttributes`, with `null` for absent? | yes | a list of `[name, value]` pairs | default |
| H19 | Does copying the attributes fire an event? | no | a cancelable `htmx:beforeDocumentAttributes` with the names and values | default |
| H20 | Is §6 always on, or behind a key? | always on: htmx 2 ignoring later metas is the gap | the first meta must set `htmx.config.mergeMetas: true` | default |
| H21 | An error status that swaps and doesn't match `hx-expect`: | both fire, `htmx:unexpectedResponse` first, then `htmx:responseError` | only `htmx:unexpectedResponse` | default |
| H22 | Does the script carry an htmz marker (`htmx.htmz = "0.1.0"`)? | no: the embed module's `Version` is the record, ui serves the build it pins, and `htmx.version` stays upstream's | yes (Gemini's pick): a script or DevTools can tell which htmz runs; it breaks nothing of htmx 2 | **alternative** |
| H23 | Does `hx-expect` match against the whole response or the selected part? | the whole response, before `hx-select` and out-of-band selection | after `hx-select`, so it checks what is actually swapped into the target | default |
| H24 | Is the meta merge shallow? | yes, as htmx 2: a later `responseHandling` replaces the whole list | deep for objects, appending arrays | default |
| H25 | The Go package's name: | `htmz` in directory `embed` (a package named `embed` would shadow the standard library's, which ui's `theme` also imports); callers write the alias, as in §7 | `embed`, callers alias it; or the module `github.com/epistemer/htmz/htmzembed`, package `htmzembed`, so path and name agree (Gemini's pick) | default (answered) |
| H26 | The `Version` format: | `2.0.11+htmz.0.1.0`, one string | also `HTMX = "2.0.11"`, so nobody parses the string | default |
| H27 | Is `hx-expect` inherited? | no: on a container it would gate every request inside it | yes, as `hx-select` is, with `hx-disinherit` and `hx-expect=""` as the opt-outs | default |

The names were questions too, and keep their defaults: `hx-expect`,
`htmx:unexpectedResponse` and `boostDocumentAttributes`.

## 9. Amendments

Each amendment is listed here with its date and the status entry that
records it.

- **A1** (2026-11-28, a clarification made by Claude under ownership.md, so
  epistemer can overturn it). §3 step 4: the observer leaves nodes htmx's
  own swap inserted to htmx until they settle. H9's default ("processed
  again, a no-op") rested on step 3's idempotence, which doesn't hold
  before settle: the default settle delay of 20 ms made a swapped
  `hx-trigger="load"` fire twice. The skip H9's alternative described
  keeps step 3's promise. Found by Claude checking Z2 before the release (not in review 0002), covered by tests on the
  observe page.

**neozp D9** (2026-11-28, binding every package: a GET never changes
state). Nothing here conflicts. htmz issues no request on its own: `observe`
only activates markup an app wrote (an observed `hx-trigger="load"` sends
the request the app declared), `boostDocumentAttributes` and the config
metas change no server state, and `hx-expect` and an abort only refuse or
cancel requests.
