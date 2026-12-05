---
name: thermo-review
description: Strict code review of a branch, PR or uncommitted diff. Default is an uncompromising maintainability pass ("code judo" simplifications, abstraction quality, spaghetti-branch growth, files pushed past 1,000 lines); on request it adds a correctness and security audit (bugs, breaking changes, devex breaks, feature-flag leaks, vulnerabilities) or runs both as a full review. Use for "review my PR/branch/changes", "thermo review", "thermonuclear review", "deep code quality audit", "security review of this diff", "find bugs in this branch", or "full review".
license: MIT
metadata:
  version: "2.0.0"
---

# Thermo Review

A strict, review-only pass over a diff. **Default: maintainability only**, with a bar that does not bend. A correctness and security pass runs only when the user asks for bugs, security, or a full review.

Paths below are relative to the folder containing this SKILL.md.

Never soften the maintainability pass to make room for other findings. When several passes run, report each separately and apply the maintainability approval bar in full.

**Review only.** Do not edit files, commit, push, or post comments unless the user asks. Reading PR discussion with `gh` / `glab` is fine; writing to it is not.

## 1. Choose the mode

| The user says | Mode | Passes |
|---|---|---|
| "review", "code review", "review my PR / branch / changes" (no qualifier) | **Maintainability** (default) | M |
| "maintainability", "thermo", "thermonuclear", "code quality audit" | **Maintainability** | M |
| "security", "security review", "vulnerabilities" | **Security** | C (security focus) |
| "bugs", "bug hunt", "what could break" | **Bugs** | C (correctness focus) |
| "full", "complete", "comprehensive", "everything", "all" | **Full** | C, then M |

M = maintainability pass, [references/maintainability.md](references/maintainability.md).
C = correctness and security pass, [references/correctness-security.md](references/correctness-security.md).

If the request is ambiguous, use **Maintainability**. Do not ask, unless the user explicitly wants to choose passes.

## 2. Resolve the scope

1. **Repository root:** `git rev-parse --show-toplevel`.
2. **Named PR or branch.** Check it out first: `gh pr checkout <n>`, `glab mr checkout <n>`, or `git switch <branch>`. If uncommitted work blocks the checkout, say so and ask before stashing. Stash only after the user confirms.
3. **Base.** Use the base branch the user names. Otherwise use the default branch: `git symbolic-ref --short refs/remotes/origin/HEAD`, falling back to `main` then `master`. Then `BASE=$(git merge-base HEAD origin/<default>)`, or the local branch if there is no remote.
4. **Diff target.** The default is **branch changes**: committed, staged and unstaged work against the merge-base, `git diff $BASE`. Add untracked files from `git ls-files --others --exclude-standard`. Use **uncommitted only** (`git diff HEAD` + untracked) when the user asks for dirty, local or uncommitted changes.
5. **Empty diff:** say so in one sentence and stop.
6. **Large diff** (over about 3,000 changed lines, or generated / vendored / lockfile churn): review the hand-written code. Name what you skipped and why.

Read the full current content of every changed file, not just the hunks. Most maintainability and correctness findings live in how the change sits in its surroundings.

## 3. Run the passes

Write one **scope block**, the same for every pass:

```text
Repository: <absolute path>
Diff: <branch changes vs <base> | uncommitted changes>
Changed files: <list, with added / modified / deleted / renamed>
Change intent: <one or two sentences from the PR title/body, commits, or user>
```

**If your environment can run sub-agents** (for example Claude Code's Agent/Task tool, Codex sub-agents, Cursor sub-agents or Copilot custom agents), run each requested pass in its own **read-only** sub-agent, in parallel. Give each one the scope block, its reference file's path, and this instruction: *"Read the reference file first and follow it exactly. Return findings with file:line, evidence and severity; do not edit anything."* Use whatever sub-agent type your tool provides; this skill does not depend on any named one.

**Otherwise** run the passes yourself, one after another: C before M in Full mode. Finish one before starting the next, and read each pass's reference file at the start of that pass.

Either way:
- A pass that fails or returns nothing usable is retried once. Then report it as not run, with the reason. Never fill its section by guessing.
- **Evidence rule.** Every finding names `file:line`, quotes or paraphrases the code, and for C traces the concrete failure path. If you could check something in the code (the server, the caller, the migration) and did not, check it before reporting. Unfinished research is not a finding.
- **After** the audit, never before, if a PR exists and `gh` / `glab` is available, read its existing review comments. Fold in valid findings you missed and mark them as raised by others. Note where you agree.
- Weight findings that two passes or reviewers raised independently more heavily. Resolve disagreements with your own reading of the code, and say so.

## 4. Report

Use [references/report.md](references/report.md). In short:

```markdown
# Thermo Review — <branch, PR or scope>
**Mode:** <Maintainability | Security | Bugs | Full> · **Scope:** <diff target, base, N files> · **Passes run:** <list; any skipped, with reason>

## Correctness & Security        (Security, Bugs and Full only)
<one line if clean, else a table: Severity · Location · Finding · Failure path>

## Maintainability               (Maintainability and Full)
<findings in the maintainability priority order; do not dilute>

## Verdict
<Approve | Request changes>, naming the pillar(s) that failed
```

Prefer fewer, high-conviction findings over cosmetic nits. Never inflate severity. Reviewers who over-report get ignored.

## 5. Approval bar

**Maintainability** (whenever M runs): do not approve because behaviour looks correct. These block unless clearly justified:
- a structural regression, or a missed code-judo simplification when the path is visible
- a file pushed from under 1,000 lines to over 1,000
- ad-hoc branching tangled into an existing flow
- feature checks scattered across shared code
- an unnecessary abstraction, wrapper, or cast-heavy contract
- a duplicated helper, or logic in the wrong layer

**Correctness & Security** (whenever C runs): Critical and High findings block, unless the user asked for findings only.

**Full mode:** request changes if any pillar has a blocker, and name which. A clean correctness result never overrides a failed maintainability bar.

Do not fix findings or re-run unless the user asks. When they ask for fixes, fix blockers first, keep behaviour identical for maintainability changes, and re-run the affected pass on the new diff.
