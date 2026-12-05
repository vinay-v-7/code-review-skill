# Changelog

## 2.0.0 — 2026-12-06

Portable rewrite, renamed from `code-review` to **`thermo-review`**.

- **Breaking: renamed.** The skill name is now `thermo-review` (the repository is still `code-review-skill`), so it no longer collides with Claude Code's built-in `/code-review` command. Remove the old `code-review` folder before installing.
- **Works in any agent.**
  - 1.x delegated its Security and Bugs modes to Cursor's built-in `security-review` and `bugbot` sub-agents, so those modes failed in every other tool.
  - Passes now carry their own instructions in `references/`. They run in parallel through whatever read-only sub-agent mechanism the host offers, or inline, one after another, where there is none.
- **Correctness and security pass.** New `references/correctness-security.md` combines an adapted charter (breaking changes, devex breaks, feature leaks, intended breakage, over-reporting) with original checklists for correctness and security, including LLM and agent features and supply chain, plus a severity scale with a required failure path.
- **Scope.** Portable git recipe: default branch detection, merge-base, untracked files, `gh` / `glab` checkout. Large-diff and empty-diff handling.
- **Evidence rule.** Every finding has `file:line`, and correctness findings trace a concrete failure path. PR comments are read only after the audit.
- **Report.** `references/report.md` with a single template for every mode.
- **Evals.** `seeded-full-review` (planted SQL injection, IDOR, an un-awaited write, a feature check in a shared helper, a pass-through wrapper, casts) and `clean-small-diff` (must approve without inventing findings).
- **Attribution.**
  - LICENSE now names both copyright holders.
  - New NOTICE.md records the Cursor source commit and every edit made to the reproduced text.
  - The README credits the origin up front.
  - 1.x shipped Cursor's text with no notice.
- **Install.** Documents every major agent and the shared `.agents/skills/` path. Adds `agents/openai.yaml` for Codex.

## 1.0.0 — 2026-10-03

Initial release as `code-review`: a Cursor Agent skill with a strict maintainability pass, delegating Security and Bugs to Cursor sub-agents.
