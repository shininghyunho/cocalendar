# Directory Restructure Design

**Date:** 2026-05-20
**Scope:** Move `ai/` → `docs/ai/`; reorganize `docs/` into category subdirectories

---

## Goal

Consolidate all project documentation under `docs/` with a clear category hierarchy. The root-level `ai/` directory will move into `docs/ai/`, and existing flat files in `docs/` will be sorted into `product/`, `spec/`, and `dev/` subdirectories.

---

## Target Directory Structure

```
docs/
├── ai/
│   ├── decisions/       (ADRs)
│   ├── journals/        (session journals)
│   ├── research/        (diagnosis and research notes)
│   ├── retros/          (retrospectives)
│   ├── templates/       (document templates)
│   └── ai_methodology.md
├── product/
│   ├── PRD.md
│   ├── PAGES.md
│   ├── ROADMAP.md
│   ├── proposal.md
│   └── DESIGN.md        (moved from repo root)
├── spec/
│   ├── API.md
│   ├── ERD.md
│   └── DB.md
├── dev/
│   ├── branch-strategy.md
│   └── commit-convention.md
├── archive/             (unchanged)
└── superpowers/         (unchanged)
```

---

## Approach: Two-Commit Strategy

**Commit 1 — File moves only**
Use `git mv` for all moves. No content changes. Preserves `git log --follow` history.

Moves:
- `ai/` → `docs/ai/`
- `docs/PRD.md`, `docs/PAGES.md`, `docs/ROADMAP.md`, `docs/proposal.md` → `docs/product/`
- `docs/API.md`, `docs/ERD.md`, `docs/DB.md` → `docs/spec/`
- `docs/branch-strategy.md`, `docs/commit-convention.md` → `docs/dev/`
- `DESIGN.md` (root) → `docs/product/DESIGN.md`

**Commit 2 — Path reference updates**
Update all hardcoded paths in the following files:

| File | References to update |
|---|---|
| `CLAUDE.md` | `ai/` → `docs/ai/` (6 occurrences) |
| `README.md` | `ai/decisions/`, `ai/journals/` |
| `.claude/commands/go.md` | `ai/journals/`, `ai/templates/` |
| `.claude/commands/stop.md` | `ai/journals/`, `ai/templates/`, `ai/decisions/`, `ai/retros/` |
| `.claude/commands/retro.md` | `ai/retros/`, `ai/decisions/`, `ai/ai_methodology.md` |

Also check and update any cross-references inside `docs/dev/branch-strategy.md` if present.

---

## Out of Scope

- Content changes to any moved file
- Changes to `docs/archive/` or `docs/superpowers/` internal structure
- Changes to `.github/` templates or CI configuration
- Memory files under `.claude/projects/`
