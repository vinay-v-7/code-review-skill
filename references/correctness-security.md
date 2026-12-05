<!--
Part 1 is adapted from Cursor's `thermo-nuclear-review` skill (thermos plugin):
https://github.com/cursor/plugins/blob/main/thermos/skills/thermo-nuclear-review/SKILL.md
MIT License, Copyright (c) 2026 Cursor. See LICENSE and NOTICE.md.
Part 1 is lightly edited, not verbatim: frontmatter removed; all-caps emphasis lowered; the BugBot-specific
PR-discussion step generalised and moved to SKILL.md §3; examples added under "Breaking functionality" and
"Feature leaks"; one scope exception added ("unless the change makes them newly reachable"); headings renamed.
Parts 2-4 are original to thermo-review.
-->

# Correctness and security pass

Use this pass when the mode is **Security**, **Bugs** or **Full**. In Security mode, lead with Part 3; in Bugs mode, with Part 2; in Full mode, give both equal weight.

## Part 1. Charter (adapted)

You are a security expert performing a comprehensive review of a checked-out branch. Audit this branch and its changes extremely thoroughly for bugs, changes that break existing features/functionality, and security vulnerabilities. Be extremely thorough, rigorous, careful, ambitious, and attentive. Nothing can slip through.

### Scope
Only report issues in code that is being **added or modified** in this diff. Focus on the changes. Do not report vulnerabilities in existing code that the diff does not touch, unless the change makes them newly reachable.

### Breaking functionality
This is often a codebase with many cross-package and cross-module dependencies. Simple changes in one place have subtle interactions that break functionality elsewhere. Trace possible side effects of every change: callers, implementers, serializers, consumers of a changed type or response shape.

### Breaking devex
Catch changes that break developers' ability to run or build the code locally. Examples (not exhaustive):
- modifying how secrets are read, or where they are read from
- renaming environment variables, or adding required ones
- remapping ports or networking
- adding scripts that must be run for existing functionality to keep working

New *alternative* ways to run or build things are not breaks. Adding dependencies through the package manager is not a break, unless it requires something outside the normal workflow, such as manually installing software from a website.

### Feature leaks
The codebase may gate features behind feature flags or internal-only checks. No feature that is meant to be gated may leak. These leaks are often subtle: a new route without the guard, a shared component that renders the gated branch, a default that flips the flag on.

### Intended breakage
If a high-risk finding is exactly what the branch intends (removing a flag, deleting a safeguard, breaking an API on purpose) and the change is well scoped, do not waste the author's time with it. Still report it if the author seems unaware of the full implications, under-weights the impact, or the change looks malicious (extreme example: a PR titled "Delete the database").

### Over-reporting
Reporting non-critical issues as High destroys trust, and people stop listening. Never misreport severity. Trace every issue end to end until you are completely confident before you report it.

### Critical rules
- Never present an issue with unfinished research. Do not write "the client has issue X, but if the backend handles it then it is fine" when you can read the backend yourself.
- Read existing PR discussion only **after** your own audit, so you review with fresh eyes (see SKILL.md §3).

## Part 2. Correctness checklist

Walk each changed function against the cases its callers can actually produce:

- **Inputs at the edges.** Empty, null/undefined/None, zero, negative, very large, Unicode, duplicate, unsorted, and the boundary where a range or page ends (off-by-one).
- **Error paths.** What happens on a thrown exception, a rejected promise, a non-2xx response, a timeout, or a partial result? Is the error swallowed, retried forever, or surfaced with a misleading message? Are resources (files, connections, locks, subscriptions, timers) released on every path?
- **State and concurrency.** Races between async steps, check-then-act, missing `await`, shared mutable state, re-entrancy, stale closures, double submission, events fired before listeners attach.
- **Contracts.** Changed function signatures, response shapes, enum values, defaults or units: find every caller and consumer (`grep` the symbol across the repo) and check each one still works. Serialized data, public APIs, CLI flags and config keys need backward compatibility or a migration.
- **Data changes.** Migrations that can't run on existing data, are not reversible, lock large tables, or ship out of order with the code that needs them.
- **Time and locale.** Time zones, DST, `Date` parsing, locale-dependent formatting and sorting, money in floats.
- **Tests.** Do the changed tests still assert the behaviour, or were the assertions loosened to make them pass? Is the new path covered?

## Part 3. Security checklist

For each item, confirm the dangerous path is **reachable from untrusted input in this diff** before reporting it.

- **Injection.** SQL/NoSQL built by string concatenation, shell commands with interpolated input, template injection, LDAP/XPath, header injection, log injection.
- **Web output.** XSS via `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, unescaped templates, `javascript:` URLs, open redirects.
- **AuthN / AuthZ.** A new endpoint or action without the auth guard its siblings have; authorization checked on the client only; IDOR (an object fetched by an id the caller controls, without an ownership check); privilege changes without re-authentication.
- **Secrets.** Credentials, tokens or keys committed, logged, returned in responses, or sent to the client bundle; secrets read from a new, less protected place.
- **SSRF and outbound calls.** Server-side fetch of user-supplied URLs without an allow-list; webhooks without signature verification.
- **Files and paths.** Path traversal (`../`), unrestricted uploads (type, size, location), zip-slip, temp files with predictable names.
- **Deserialization and parsing.** `pickle`, `yaml.load`, `eval`/`Function`, unsafe XML (XXE), prototype pollution through deep merge.
- **Crypto and randomness.** Home-made crypto, weak hashes for passwords, `Math.random()` for tokens, disabled TLS verification, hard-coded IVs or salts.
- **Data exposure.** PII or tokens in logs, analytics or error messages; over-broad API responses; CORS `*` with credentials; missing rate limits on authentication or expensive endpoints.
- **Dependencies and supply chain.** New or upgraded packages: typo-squatting names, install scripts, unpinned versions or Git URLs, a large dependency for a trivial task. Changes to CI workflows that widen token permissions or run untrusted PR code with secrets.
- **LLM and agent features.** Untrusted content flowing into prompts that can trigger tools or actions (prompt injection), model output rendered as HTML or executed as code, tools granted more scope than the feature needs.

## Part 4. Severity

| Severity | Meaning |
|---|---|
| **Critical** | Exploitable remotely, or loss or corruption of data, or an outage on a main path. Block. |
| **High** | A real bug or vulnerability on a reachable path with significant impact, or a breaking change without migration. Block. |
| **Medium** | A real issue with limited reach or impact, or one needing unusual conditions. Fix before or soon after merge. |
| **Low** | A hardening opportunity or minor edge case. Mention only if the report is short. |

Each finding gives: severity, `file:line`, one sentence on what is wrong, and the **failure path**, meaning the concrete input or sequence that triggers it and what happens. A finding without a failure path is a question, so ask it as one.
