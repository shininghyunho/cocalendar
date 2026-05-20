# cocalendar

Portfolio project: calendar app for validating AI agent development skills.

## Directory Conventions

- `docs/` — project documents (conventions, proposals, etc.); `docs/archive/` for inactive docs
- `docs/ai/decisions/` — ADRs (decision records)
- `docs/ai/journals/` — session journals (`YYYY-MM-DD-*.md`)
- `docs/ai/research/` — research and diagnosis notes
- `docs/ai/retros/` — retrospectives
- `docs/ai/templates/` — document templates

## Work Rules

- Commits, PR bodies, code comments: **Korean** (overrides Superpowers English default)
- Worktree creation exception: skip for single-file changes ≤ 10 lines
- Before any code change (features, tooling, config, infra included): invoke `brainstorming` skill first. Ambiguity Score alone is not enough — skill invocation must precede any implementation.
- Every code change: Issue → branch → PR. Use `docs/dev/branch-strategy.md`.

## Issue & PR Workflow

Every code change follows: Issue → branch → PR.
Full rules: `docs/dev/branch-strategy.md`.

### Starting work
1. Create Issue with `gh issue create` (use the matching template)
2. Create branch from `dev`: `타입/#이슈번호-설명`

### Finishing work
3. Create PR to `dev` with `gh pr create`
4. PR body must include `Closes #N` (or `Part of #N, Closes #M` for sub-tasks)
5. After PR is merged, close the issue manually with `gh issue close #N` — GitHub only auto-closes issues when merging into the default branch (main), not dev

### Granularity
- Default: one Issue per feature
- Complex feature: Parent Issue + Sub-task Issues (see branch-strategy.md)
- Skip Issue/PR only for single-file doc changes ≤ 10 lines

## Introducing Additional Features

Only introduce non-essential additions (indexes, caching, libraries, patterns, etc.) when real benefit is proven. Adding something because it "seems good" is not enough.

Before introducing anything, explicitly state all three:
- **Before**: what problem exists without it
- **After**: what concretely improves
- **Side effect**: cost or downside (write overhead, build size, complexity, etc.)

If any of the three is unclear, do not introduce it.

## Bug Escalation

If a bug fix attempt fails **2+ times**:
1. Stop all fix attempts immediately
2. Write a diagnosis report to `docs/ai/research/YYYY-MM-DD-<topic>.md`
3. Propose switching to Opus for root cause diagnosis
4. Return to Sonnet only after root cause is confirmed

Simple bugs (lint, type error, obvious logic): fix directly without escalation.
Complex bugs (build tooling, native packages, environment differences, cross-component issues): escalate after 1 failed attempt.

## Multi-step Tasks

For tasks with 2 or more steps, stop after each step and wait for feedback — do not proceed to the next step automatically.

After each step, briefly report:
1. What was done in this step
2. Anything notable found
3. What the next step will be

Do not start the next step unless the user explicitly says to continue.

## Model Switching

Default model: **Sonnet** (research, execution, writing).

### When to switch to Opus

Switch only when a foundational decision that changes project direction is needed:
- Roadmap restructuring
- PRD scope or structure decisions
- Architecture direction (tech stack, major patterns)

When proposing a switch, always include the return condition — **never omit it**:
> "이 작업은 Opus에서 진행하는 게 좋습니다. `/model`로 전환 후 진행해 주세요.
> **[specific deliverable]이 확정되면 Sonnet으로 복귀하세요.**"

Example: "로드맵 구조 확정 후 Sonnet으로 복귀하세요."

### When to return to Sonnet

Return immediately after the decision is finalized — before any execution begins.

- Opus: decisions only
- Sonnet: all execution (coding, writing docs, ERD, DB schema, etc.)
