# Contributor workflow

## Develop and verify a slice

1. Identify the authorized milestone, intended behavior, and one public interface where you can observe the result. Use the TDD skill when available.
2. Write one test and confirm it fails for the expected reason. Make the smallest complete change and rerun that test. Review for simplifications after it passes. Ponytail can help review the diff for unnecessary code and dependencies.
3. Use the repository’s architecture-conformance skill for dependency and ownership changes. Run `pnpm check:architecture` and review the relevant ADRs.
4. Run `pnpm check` before submitting. Keep each regression test with its fix and record the failing behavior and the checks you actually ran in the PR description.

Browser tests of the production corpus use `tests/e2e/authored-bank.ts` to read
validated authoring input. Derive release versions, question counts, wording,
and filter pools from that source rather than copying the current corpus into
assertions. Keep behavior expectations such as session lengths, explicit
advance, focus, and shuffle consistency independent of content. Interaction
edge cases use the synthetic preview bank; editorial content requirements
belong in the content validation tests. Full-corpus traversal timeouts scale
with the bank size.

## Keep browser tests independent of explanatory copy

Use accessible roles and control names to interact with the learner UI.
Explanations and status sentences can be edited without changing behavior.
Keep exact prose assertions in tests that specifically review that prose.

Use the helpers in `tests/e2e/learner-ui.ts` when waiting for saves or offline
readiness. They read named status elements and their rendered state:
`data-save-state` is `saving`, `saved`, or `failed`; `data-offline-state` is
`preparing`, `ready`, or `unavailable`. These attributes reflect the same state
as the visible message. Save failures must also remain visible. A closed help
dialog or collapsed settings must not prevent a test from waiting for a completed save.
Reload and offline tests still verify that the saved session or cached page
actually works; a status attribute alone does not prove persistence.

Use `questionStatement` when comparing question identity or order. The card
also contains instructions and swipe previews, which can change independently
of its requirement. Compare feedback before and after reload when testing
restoration; that comparison can include the whole feedback card.

Full-page screenshots can scroll a focused element in mobile Chromium. Restore
the intended scroll position after capture before checking another viewport.

## Enable local hooks

After installing dependencies, start Codex with the [pinned Node and pnpm versions](../README.md#local-development) on its PATH. On macOS or Linux, open the repository, use Codex’s `/hooks` menu to inspect and trust the two project hooks, then start a new thread. The prompt hook records a local fingerprint of files relevant to architecture. The stop hook checks for changes since that fingerprint and runs `pnpm check:architecture` only when needed. A failed check can request one continuation. For read-only turns, the check stays idle even if the working tree was already dirty. The hook runs locally and leaves GitHub CI as the merge check.

The optional Git pre-commit hook checks staged whitespace. Check `git config --get core.hooksPath` first. If you already use a hook directory, incorporate that check into the existing setup. Otherwise, enable the repository hook with:

```sh
git config --local core.hooksPath .githooks
```

## Stack dependent pull requests

Use one ordinary PR for independent work. Use a linear GitHub stack when the next change depends on a lower, independently reviewable change. Run the checks on each layer before committing it.

```sh
gh extension install github/gh-stack
git config --local rerere.enabled true
gh stack init --base main feature/first-layer
# Implement, test, and commit the first layer.
gh stack add feature/second-layer
# Implement, test, and commit the second layer.
gh stack view --json
gh stack submit --auto
```

`gh stack submit --auto` opens new PRs as drafts. Review from the bottom of the stack. When an edit lands in a lower layer, rebase its dependents with `gh stack rebase --upstack` from that layer and resubmit. Include the purpose, tests, and relevant decisions in each PR. Mark PRs ready and merge them after owner review.
