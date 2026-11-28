# Review 0002: Z2's additions, before embed/v0.1.0

| | |
|---|---|
| Date | 2026-11-28 |
| Reviewer | Gemini 4 Neon (High), through agy (Z2.6). Argon was cooling down; Neon (High) was the strongest Gemini available. About 95k tokens |
| Under review | the diff of `src/htmx.js` and of the tests against `master`, and interface.md §1–§6 (the locked contract), in a scratch folder holding only those |
| Outcome | 14 findings: 11 fixed, 1 found to be wrong (checked against the source and covered by a new test), 1 clarified in the contract, 1 partly taken |

| # | Finding | Outcome |
|---|---|---|
| 1 | `HX-Location` would never carry the attributes | Wrong for 2.0.11: its follow-up request passes `push: 'true'` through `etc`, so `historyUpdate.type` is set. A test now covers it |
| 2 | `htmx:unexpectedResponse`'s detail said `failed: false` | Fixed: the response info is marked failed before the event |
| 3 | The module-level flag that marked internal aborts wasn't re-entrant | Fixed: internal aborts are told apart by their detail object (a WeakSet) |
| 4 | Timers were cleared after `xhr.abort()`, whose listeners may trigger again | Fixed: they are cleared first |
| 5 | The observer threw when `document.body` was null | Fixed: it returns |
| 6 | Under deferred swaps `htmx:historyRestore` comes before the attributes | Clarified in §4: history swaps have `swapDelay: 0`; only view transitions defer them, for the content as well, as in htmx 2 |
| 7 | A cache item without the field fell back to the cached content's `<html>` | Fixed: such an item applies nothing |
| 8 | Weak tests (286 race, case of `on*`, cache-hit removal, head nodes) | Fixed |
| 9 | Untested requirements | Partly taken: HX-Location, `hx-replace-url`, boosted `hx-push-url="false"`, body-only, refused by `hx-expect`, `historyItemCreated`, a fragment on a cache miss, 286 matching, `afterOnLoad`, `htmx.ajax`, `<head>` (H23), out-of-band matches, H5, H6, H7, a throttle under an internal abort, observe off by default, removed nodes, H11. The `abort` sync strategy's call site and H24 remain untested |
| 10 | A probe element was allocated with the default `[]` | Fixed: an early return, and no field on the fragment |
| 11 | `instanceof Element` misses other realms | Fixed: `nodeType` |
| 12 | `__proto__` as a name | Fixed: a null-prototype object |
| 13 | The Go test dropped its semver check | Fixed, and the regexp is anchored |
| 14 | The boost tests assumed the page's `lang` | Fixed: a baseline is set |
