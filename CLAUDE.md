# cocalendar

Portfolio project: calendar app for validating AI agent development skills.

## Directory Conventions

- `docs/` — project documents (conventions, proposals, etc.); `docs/archive/` for inactive docs
- `ai/decisions/` — ADRs (decision records)
- `ai/journals/` — session journals (`YYYY-MM-DD-*.md`)
- `ai/research/` — research and diagnosis notes
- `ai/retros/` — retrospectives
- `ai/templates/` — document templates

## Work Rules

- Commits, PR bodies, code comments: **Korean** (overrides Superpowers English default)
- Worktree creation exception: skip for single-file changes ≤ 10 lines
- Before any feature work: Ambiguity Score check required (`ai/templates/ambiguity-score.md`)

## Model Switching

Default model: **Sonnet** (research, execution, writing).

Switch to **Opus** when the task involves a foundational decision that changes project direction:
- Roadmap restructuring
- PRD scope or structure decisions
- Architecture direction (tech stack, major patterns)

When one of the above is detected, say: "이 작업은 Opus에서 진행하는 게 좋습니다. `/model` 로 전환 후 진행해 주세요."

After the Opus session: stop at the plan/decision. Return to Sonnet for execution.
