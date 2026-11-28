# Review 0001: Z0's brief and interface draft

| | |
|---|---|
| Date | 2026-11-28 |
| Reviewer | Gemini 4 Neon (Medium), through agy. Argon, the model planned for this review, was cooling down, and Neon was the strongest Gemini available. About 52k tokens |
| Under review | `docs/brief.md`, `docs/interface.md` (draft), and excerpts of htmx 2.0.11's `src/htmx.js`, in a scratch folder holding only those |
| Outcome | 14 findings: 11 fixed in the draft, 3 kept as they were, with reasons. Questions where Gemini prefers the alternative say so in the question table |

| # | Finding | Severity | Outcome |
|---|---|---|---|
| 1 | `takeRecords()` after a swap would also drop nodes that other scripts or `connectedCallback` inserted during the swap | critical | Fixed: the observer processes htmx's own swaps again, a no-op by `initHash`; H9's alternative is to skip by node identity, never by flushing |
| 2 | A cache hit applied stored attributes unfiltered, keys were case-sensitive, an invalid name would throw from `setAttribute`, and a hit applied after `htmx:afterSwap` | critical | Fixed: stored values are filtered against the current list again, names are lowercased, invalid names are ignored, empty values are kept, and a hit applies before `htmx:afterSwap`. `makeFragment` keeping the attributes is stated |
| 3 | A boosted swap into a sub-target would change `<html>`; forward `hx-push-url` and Back visits can disagree | critical | Fixed: only boosted swaps that target `document.body` count. The asymmetry is stated and is H14's alternative |
| 4 | §2's `hx-sync` example was wrong: a second trigger on the same element already clears its delay (line 2620) | major | Fixed: the example is now a form with `hx-sync="this:replace"` whose button inherits it (rechecked against `issueAjaxRequest`: with `hx-sync` on the button alone, the form's delayed request would queue, not replace). H4's default stays "internal aborts clear nothing" (the additive rule); Gemini's "yes" is the alternative |
| 5 | Clearing `throttle:` lifts rate limiting; a cleared handle must be nulled | major | Nulling fixed. H2's default stays as the plan of 2026-11-28 has it; Gemini's "no" is the alternative, with its reason |
| 6 | `hx-expect`: a 286 stopped polling before the check; `htmx:beforeSwap` sees `shouldSwap` before the veto; a second parse; H21 hides error statuses | major | Fixed: the check runs first in the swap branch, before 286, `transformResponse` and the history save. `beforeSwap`'s view and the second parse are stated. H21's default is now that both events fire |
| 7 | An inherited `hx-expect` on a container gates every request inside it; `hx-expect=""` was unspecified | major | Fixed: not inherited by default (new H27), and a blank value means no check |
| 8 | `hx-ignore` doesn't exist in htmx 2; an observer on `document.body` dies if the body is replaced | major | Fixed: `hx-ignore` removed; the observer watches `document.documentElement` and processes nodes inside the body |
| 9 | A meta whose JSON is an array or a scalar would be merged | major | Fixed: such a meta is skipped and logged |
| 10 | H25: package `htmz` at path `…/embed` mismatches path and name | minor | Kept as the default (the path is the plan's), with Gemini's `htmzembed` as the alternative |
| 11 | `src/htmx.esm.d.ts`'s source of truth was unstated | minor | Fixed in brief §3.3: JSDoc in `src/htmx.js`, generated into `dist/`, copied by upstream into `src/` |
| 12 | An `htmx:abort` without `detail` throws in htmx 2 | minor | Fixed: §2 reads `detail` only when present |
| 13 | H22 (runtime marker) and H26 (a separate `HTMX` constant) | minor | Kept as defaults; Gemini's preferences are the alternatives |
| 14 | `go 1.27` is stricter than the module needs | minor | Kept: every neozp module is on Go 1.27 |
