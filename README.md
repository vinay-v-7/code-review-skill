# Thermo Review

An [Agent Skill](https://agentskills.io/specification) for strict code review. By default it runs an uncompromising **maintainability** pass. A **correctness and security** pass runs when you ask for bugs, security, or a full review.

The default bar is structural: fewer concepts, no spaghetti branching, no quiet drift past 1,000 lines per file, and a bias toward deleting complexity rather than rearranging it.

The skill is installed as **`thermo-review`** (the `SKILL.md` `name`). The repository is named `code-review-skill`. Before 2.0 the skill was called `code-review`; it was renamed so it no longer collides with Claude Code's built-in `/code-review` command.

> **Credit up front.** The maintainability rubric is Cursor's MIT-licensed [`thermo-nuclear-code-quality-review`](https://github.com/cursor/plugins/blob/main/cursor-team-kit/skills/thermo-nuclear-code-quality-review/SKILL.md) skill, reproduced with the small edits listed in the file. The correctness charter adapts Cursor's [`thermo-nuclear-review`](https://github.com/cursor/plugins/blob/main/thermos/skills/thermo-nuclear-review/SKILL.md). This repo adds a tool-neutral orchestrator, bug and security checklists, a report format and evals, so the method runs in any agent, not only Cursor. Not affiliated with or endorsed by Cursor. See [Attribution](#attribution).

## Why it exists

"Looks fine" reviews miss the failures that compound:
- special-case `if`s bolted onto shared paths
- thin wrappers that add indirection without clarity
- feature logic leaking into the wrong layer
- refactors that move code around without reducing what a reader must hold in their head

This skill names those failure modes up front and refuses to soften the maintainability pass to make room for anything else. When several passes run, each is reported separately, and a clean security result never buys approval for messy structure.

## Modes

| You say | Mode | What runs |
|---|---|---|
| "review", "code review", "review my PR" (no qualifier) | Maintainability | Maintainability pass |
| "thermo", "thermonuclear", "code quality audit" | Maintainability | Same |
| "security review", "vulnerabilities" | Security | Correctness & security pass, security first |
| "bugs", "what could break" | Bugs | Correctness & security pass, correctness first |
| "full", "comprehensive", "everything" | Full | Both, reported separately |

The default scope is **branch changes**: committed, staged, unstaged and untracked work against the merge-base with the default branch. Ask for "uncommitted changes" to review only local work. Name a PR or branch and it is checked out first; it never stashes your work without asking.

## How it runs

- **Portable passes.** Where your agent can run sub-agents (Claude Code, Codex, Cursor, Copilot custom agents), each pass runs in its own read-only sub-agent, in parallel. Where it can't, the agent runs the passes itself, one after another. No vendor-specific sub-agent type is required.
- **Evidence rule.** Every finding has `file:line`. Correctness findings trace a concrete failure path. Nothing is reported from unfinished research.
- **Fresh eyes first.** Existing PR comments (read with `gh` / `glab`) are consulted only after the audit, then reconciled.
- **Review-only.** No edits, commits, pushes or PR comments unless you ask.

## What blocks approval

Maintainability blockers, unless clearly justified:
- a visible "code judo" simplification that was skipped
- a file pushed from under 1,000 lines to over 1,000
- ad-hoc branches tangled into a busy flow
- feature checks scattered across shared code
- unnecessary wrappers, casts or muddy type contracts
- duplicated helpers, or logic in the wrong layer

Correctness and security: any Critical or High finding.

## What you get

| Path | Role |
|---|---|
| `SKILL.md` | Orchestrator: modes, scope resolution, how passes run, approval bar |
| `references/maintainability.md` | The maintainability rubric (Cursor, MIT, verbatim with listed edits) |
| `references/correctness-security.md` | Correctness and security charter (adapted from Cursor), plus original bug and security checklists and a severity scale |
| `references/report.md` | The report template and rules |
| `agents/openai.yaml` | Optional Codex metadata (display name, default prompt) |
| `evals/` | `seeded-full-review` (a branch with planted vulnerabilities, a bug and structural problems) and `clean-small-diff` (must approve without inventing findings) |

No scripts and no runtime dependencies. It needs `git`; `gh` or `glab` is optional, for checking out PRs and reading their comments.

## Install

One copy of the folder, named `thermo-review`. Do **not** copy it into two skills roots that the same agent reads, or it registers twice.

### Fast path (many agents)

```bash
npx skills add vinay-v-7/code-review-skill
```

Pass `--agent` for the tools you use (`claude-code`, `cursor`, `github-copilot`, `codex`, `gemini-cli`, `windsurf`, `cline`, …).

### Clone, then link

```bash
git clone https://github.com/vinay-v-7/code-review-skill.git thermo-review
```

Link that clone into the folder your tool reads (table below).

### Where each tool looks

Every tool below reads the same `SKILL.md` folder ([Agent Skills](https://agentskills.io/specification) format). The on-disk folder must be named `thermo-review`.

| Tool | User-level folder | Project-level folder |
|---|---|---|
| Claude Code | `~/.claude/skills/thermo-review/` | `.claude/skills/thermo-review/` |
| OpenAI Codex (CLI, IDE, app) | `~/.agents/skills/thermo-review/` | `.agents/skills/thermo-review/` (any folder from cwd up to the repo root) |
| GitHub Copilot (CLI, cloud agent, VS Code / Visual Studio / JetBrains agent mode) | `~/.copilot/skills/thermo-review/` or `~/.agents/skills/thermo-review/` | `.github/skills/thermo-review/`, `.agents/skills/thermo-review/` or `.claude/skills/thermo-review/` |
| Cursor | `~/.cursor/skills/thermo-review/` or `~/.agents/skills/thermo-review/` (also reads `~/.claude/skills/`) | `.cursor/skills/thermo-review/` or `.agents/skills/thermo-review/` |
| Gemini CLI | `~/.gemini/skills/thermo-review/` or `~/.agents/skills/thermo-review/` | `.gemini/skills/thermo-review/` or `.agents/skills/thermo-review/` |
| Windsurf | `~/.codeium/windsurf/skills/thermo-review/` | `.windsurf/skills/thermo-review/` |
| Cline, Amp, other Agent Skills clients | `~/.agents/skills/thermo-review/` | `.agents/skills/thermo-review/` |

`.agents/skills/` is the shared location: one link there covers Codex, Copilot, Cursor, Gemini CLI and most newer clients. Claude Code needs its own `.claude/skills/` link.

Cursor reads both `~/.claude/skills/` and `~/.agents/skills/`. If you link both and Cursor lists the skill twice, remove one of the links. Never keep two *copies*: link one clone.

**Windows (PowerShell)**: a junction from the shared path to the same clone:

```powershell
$src = "$HOME\.claude\skills\thermo-review"     # or wherever the clone lives
New-Item -ItemType Directory -Force "$HOME\.agents\skills" | Out-Null
New-Item -ItemType Junction -Path "$HOME\.agents\skills\thermo-review" -Target $src
```

**macOS / Linux**

```bash
mkdir -p ~/.agents/skills && ln -s ~/.claude/skills/thermo-review ~/.agents/skills/thermo-review
```

Never `rm -rf` or `Remove-Item -Recurse` a junction or symlink: both follow the link and delete the clone. Delete the link itself (see Safe uninstall).

**Aider** has no skills folder: `aider --read /path/to/thermo-review/SKILL.md`, or `read: [/path/to/thermo-review/SKILL.md]` in `.aider.conf.yml`.

**ChatGPT, Claude.ai and other chat apps:** upload the folder as a skill where the app supports skills (zip it with `SKILL.md` at the top level); otherwise paste `SKILL.md` as a custom instruction and attach the files it links to.

### Safe uninstall

```powershell
(Get-Item "$HOME\.claude\skills\thermo-review").Delete()
```

```bash
rm ~/.claude/skills/thermo-review
```

**Upgrading from `code-review` (1.x):** remove the old `code-review` folder or link from your skills directory, then install `thermo-review`.

## Quick start

- "Review the current branch."
- "Thermo review of PR #482."
- "Full review: security, bugs and maintainability."
- "Find bugs in my uncommitted changes."

## Evals

Each case has a `place-files.sh` that builds a small git repo with a `main` branch and a feature branch, a `prompt.md`, and graders. To try one by hand:

```bash
mkdir /tmp/tr && cd /tmp/tr && bash /path/to/thermo-review/evals/seeded-full-review/place-files.sh
# then ask your agent: "Full review of my branch feature/export against main"
```

## Attribution

LICENSE is the legal record and [NOTICE.md](NOTICE.md) the full one.

- **Reproduced (MIT, Copyright (c) 2026 Cursor):** `references/maintainability.md` is Cursor's [`thermo-nuclear-code-quality-review`](https://github.com/cursor/plugins/blob/main/cursor-team-kit/skills/thermo-nuclear-code-quality-review/SKILL.md) skill. The text is verbatim except for the frontmatter, title and three wording changes listed in its header.
- **Adapted (MIT, Copyright (c) 2026 Cursor):** Part 1 of `references/correctness-security.md` comes from Cursor's [`thermo-nuclear-review`](https://github.com/cursor/plugins/blob/main/thermos/skills/thermo-nuclear-review/SKILL.md). The two-pass, separately reported structure echoes Cursor's [`thermos`](https://github.com/cursor/plugins/tree/main/thermos) orchestrator.
- **Original (MIT, Copyright (c) 2026 Vinay Vijaykumar):**
  - `SKILL.md`: the tool-neutral mode table, scope resolution, how passes run, the evidence rule and the combined approval bar
  - `references/report.md`
  - Parts 2–4 of `references/correctness-security.md`: the correctness and security checklists and the severity scale
  - `agents/openai.yaml` and `evals/`
- **Not taken:** Cursor's plugin manifests, sub-agent definitions (`thermo-nuclear-*-subagent`), the `thermos` orchestration prompt text, and its BugBot-specific steps.

The name "thermo" is used descriptively, to point at the method's origin. This project is not affiliated with Cursor.

## License

MIT. See [LICENSE](LICENSE) and [CHANGELOG.md](CHANGELOG.md).
