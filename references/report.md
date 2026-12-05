# Report format

One structure for every mode, so reviews are comparable and the author can act on them line by line. Omit sections for passes that did not run.

```markdown
# Thermo Review — <branch, PR #, or "uncommitted changes">

**Mode:** <Maintainability | Security | Bugs | Full> · **Scope:** <branch changes vs <base> | uncommitted>, <N> files, +<a>/−<d> · **Passes run:** <C, M> <· skipped: … (reason)>

## Correctness & Security

<If clean: "No correctness or security findings in the changed code.">

| Severity | Location | Finding | Failure path |
|---|---|---|---|
| High | `src/api/orders.ts:88` | Order lookup has no ownership check | `GET /orders/:id` with another user's id returns their order (IDOR) |

<Findings raised by others in the PR discussion that you confirmed: mark "(also raised by @reviewer)">

## Maintainability

### Blockers
1. **<short title>** · `path/to/file.ts:120-188`
   <what the diff does, concretely> → <the code-judo / decomposition move, concretely>.

### Should fix
- **<title>** · `file:line`: <one or two sentences>

### Nits (only if the report is otherwise short)
- …

## Verdict

**Request changes**: maintainability (2 blockers) · correctness (1 High).
or
**Approve**: no blockers. <one line on anything worth watching>
```

Rules:
- **Order.** Correctness & Security by severity. Maintainability by the priority list in [maintainability.md](maintainability.md) (Output Expectations).
- **Group** repeated instances into one finding with every location.
- **Concrete remedies.** "Extract the retry policy into `RetryPolicy` and inject it" beats "consider refactoring".
- **Tone.** Direct and serious, in the voice shown in maintainability.md's Review Tone. No praise padding, and no softening of blockers into suggestions.
- **Proportion.** A small clean diff gets a short report. Do not invent findings to look thorough.
- **Uncertainty.** If you could not verify something (a service you cannot read, a config you cannot see), say exactly what remains unverified, once.
