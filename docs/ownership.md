# Ownership until v1.0.0

| | |
|---|---|
| Owner | Claude, acting for epistemer (delegated on 2026-11-28) |
| Until | `embed/v1.0.0` is tagged |
| Coding assistant | agy → Gemini. Claude picks the model for each task and never waits for a quota: when a model is cooling down, the strongest available one runs instead |
| Source of truth | [brief.md](brief.md) (why the fork, the additive rule, upstream merges), [interface.md](interface.md) (the contract), [roadmap.md](roadmap.md) (order and done-when) |
| Record | [status.md](status.md), plus a PR for every change |

The terms are those of cfgx, i18n, genx, models, errors, auth, handlers
and ui. They cover the whole repository: the patched htmx in `src/` and
`dist/`, the tests, the CI and the Go module `embed/`.

## What Claude does without asking

- Plans and sequences the roadmap, and splits items between Claude and agy.
  Moves from one milestone to the next without asking.
- Writes code, tests and docs. Delegates leaf items to agy, each in its own git
  worktree outside the repository.
- Has every change reviewed by the other model family: Gemini reviews Claude's
  work, and Claude reviews Gemini's. Reviews run in a scratch folder that holds
  only what's under review.
- Opens PRs, and merges them into `master` once CI is green and the review
  findings are handled. Docs-only bookkeeping (status log, roadmap ticks) may go
  straight to `master`.
- Merges upstream htmx 2.x releases, as [brief.md §4](brief.md#4-merging-upstream)
  describes. A merge that keeps every addition's contract needs nobody's
  approval.
- Decides implementation questions, each recorded in the status log or, when
  it binds later work, as an ADR.
- Makes amendments that clarify the interface without changing its intent.
  Each is listed in interface.md's amendments and in the status log, so you
  can overturn it.
- Adds dependencies an ADR justifies. The patched script itself gains none:
  htmx 2 has no runtime dependencies, and htmz keeps it so.
- Tags `embed/v0.N.0` releases up to, but not including, `embed/v1.0.0`, once
  a release's done-when is met. Release candidates too.
- Manages agy: which tasks Gemini takes, which model and effort each gets, and
  when to review or redo its work.
- Once the interface is locked, writes and keeps current a global Claude Code
  skill (`~/.claude/skills/htmz/`), as for the other packages.

## What comes back to you

1. **API design decisions.** Anything that changes what a page author, a
   script author or a Go caller writes or gets back, beyond a clarification:
   the names and meaning of attributes, config keys and events, their
   defaults, and the embed module's exported names and version format.
   Claude brings a recommendation. epistemer locks interface.md at Z1; after
   the lock, amendments that change what an app writes come back to
   epistemer. Nothing else does: Claude moves from milestone to milestone
   without reporting in between (told 2026-11-18).
2. **Anything Claude lacks permission for.** Work outside this repository
   that isn't on the roadmap. A change another package needs (ui above all)
   goes through that package's own terms, which are also Claude's. Your
   accounts, GitHub settings (Actions on the fork among them), tokens and
   paid services, speaking for you to other people (upstream issues and PRs
   on bigskysoftware/htmx included), and operations the safety checks block,
   such as deleting branches or rewriting history.

## How you follow along

- [status.md](status.md) gets a dated entry for every working session: what
  landed, decisions taken for you, what's next, and what's waiting on you.
- Every code change lands as a PR on GitHub, with its review notes and CI.
- Roadmap boxes are ticked as items meet their done-when.
- neozp-wide state is on the `neozp` project board, as for the other
  packages.

## How work continues

Claude doesn't run in the background. Work happens while a session runs: when
you say "continue", or on a schedule if you set one up. Each session starts
from the roadmap, the status log and the memory notes, so any session can pick
up where the last one stopped.

## Limits

- **v1.0.0 is your call.** Tagging `embed/v1.0.0` promises that the
  additions' names and meaning won't break, so Claude doesn't tag it on its
  own.
- **Upstream stays upstream.** htmz never changes what an htmx 2 attribute,
  config key or event means (the additive rule, brief §3). A change that
  would needs your decision first, and then it is no longer a merge-friendly
  fork.
- **zp stays out.** This repository is public: nothing of zp's names, paths
  or code enters it. Examples use a toy shop, as ui's do.
- **Quotas.** agy uses your Gemini quota, and Claude's sessions have context
  limits. Batches of delegations check `agy_status` first.
- **Safety checks still apply.** Claude leaves blocked git operations to you
  rather than working around them.
