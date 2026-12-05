# NOTICE

Thermo Review (`thermo-review`, repository `code-review-skill`) is MIT-licensed. Parts of it come from Cursor's MIT-licensed skills. This file records exactly which parts, from which commit, and what was changed. [LICENSE](LICENSE) carries both copyright notices.

## Reproduced: Cursor, MIT, Copyright (c) 2026 Cursor

**`references/maintainability.md`** comes from `cursor-team-kit/skills/thermo-nuclear-code-quality-review/SKILL.md` in [cursor/plugins](https://github.com/cursor/plugins), last changed upstream in commit `6e3d2ea56d7d446b955eaae6ac4c8eef8bf504cf`. The same skill ships in the `thermos` plugin.

It is verbatim except for:
1. the frontmatter, which is removed
2. the title, "Thermo-Nuclear Code Quality Review" → "Maintainability pass"
3. "Use this skill for" → "This pass is"
4. "this skill should" → "this pass should"
5. one added line under *Output Expectations* that points to `report.md`

## Adapted: Cursor, MIT, Copyright (c) 2026 Cursor

**`references/correctness-security.md`, Part 1** comes from `thermos/skills/thermo-nuclear-review/SKILL.md` in [cursor/plugins](https://github.com/cursor/plugins). It is lightly edited, not verbatim:
- the frontmatter is removed and the all-caps emphasis is lowered
- the BugBot-specific step that reads PR discussion is generalized and moved to `SKILL.md` §3
- examples are added under "Breaking functionality" and "Feature leaks"
- one scope exception is added ("unless the change makes them newly reachable")
- the headings are renamed

The idea of running two thermo passes and reporting them separately also comes from Cursor's `thermos` orchestrator skill. Its text was not copied.

## Original to this package

Copyright (c) 2026 Vinay Vijaykumar, MIT:
- `SKILL.md`
- `references/report.md`
- `references/correctness-security.md` Parts 2–4: the correctness checklist, the security checklist and the severity scale
- `agents/openai.yaml`
- `evals/`

## Not taken

From cursor/plugins: the plugin manifests (`.cursor-plugin/`), the sub-agent definitions (`agents/thermo-nuclear-*-subagent.md`), the text of the `thermos` orchestration prompt, the BugBot integration, and every other skill in `cursor-team-kit`.

## History

- **1.0.0 (2026-10-03):** released as `code-review`, a Cursor-only skill. Its Security and Bugs modes delegated to Cursor's built-in `security-review` and `bugbot` sub-agents, and it did not credit its source.
- **2.0.0 (2026-12-06):** renamed `thermo-review`. It no longer depends on any vendor's sub-agents, and this attribution was added.

## Trademarks

"Cursor" is a trademark of its owner. It is used here only to identify the source of the adapted text. This project is not affiliated with or endorsed by Cursor.
