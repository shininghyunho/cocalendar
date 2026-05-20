# Directory Restructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move `ai/` → `docs/ai/` and reorganize `docs/` flat files into `product/`, `spec/`, `dev/` subdirectories.

**Architecture:** Two-commit strategy — Commit 1 moves files only (`git mv`, no content changes); Commit 2 updates hardcoded path references in active config files. Separating moves from edits preserves `git log --follow` history.

**Tech Stack:** git mv, shell grep for verification

---

### Task 1: 파일 이동 (Commit 1)

**Files:**
- Create dirs: `docs/ai/`, `docs/product/`, `docs/spec/`, `docs/dev/`
- Move: `ai/` → `docs/ai/`
- Move: `docs/{PRD,PAGES,ROADMAP,proposal}.md` → `docs/product/`
- Move: `docs/{API,ERD,DB}.md` → `docs/spec/`
- Move: `docs/{branch-strategy,commit-convention}.md` → `docs/dev/`
- Move: `DESIGN.md` → `docs/product/DESIGN.md`

- [ ] **Step 1: docs/ai/ 로 ai/ 이동**

```bash
git mv ai docs/ai
```

- [ ] **Step 2: docs/product/ 생성 후 파일 이동**

```bash
mkdir docs/product
git mv docs/PRD.md docs/product/PRD.md
git mv docs/PAGES.md docs/product/PAGES.md
git mv docs/ROADMAP.md docs/product/ROADMAP.md
git mv docs/proposal.md docs/product/proposal.md
git mv DESIGN.md docs/product/DESIGN.md
```

- [ ] **Step 3: docs/spec/ 생성 후 파일 이동**

```bash
mkdir docs/spec
git mv docs/API.md docs/spec/API.md
git mv docs/ERD.md docs/spec/ERD.md
git mv docs/DB.md docs/spec/DB.md
```

- [ ] **Step 4: docs/dev/ 생성 후 파일 이동**

```bash
mkdir docs/dev
git mv docs/branch-strategy.md docs/dev/branch-strategy.md
git mv docs/commit-convention.md docs/dev/commit-convention.md
```

- [ ] **Step 5: 이동 결과 검증**

```bash
git status --short | head -60
```

예상 출력: `R  ai/... -> docs/ai/...`, `R  docs/... -> docs/product/...` 등 이동 표시만 보임. `M` (수정) 항목은 없어야 함.

```bash
ls docs/ai/ docs/product/ docs/spec/ docs/dev/
```

예상 출력:
```
docs/ai/:
ai_methodology.md  decisions  journals  research  retros  templates

docs/product/:
DESIGN.md  PAGES.md  PRD.md  ROADMAP.md  proposal.md

docs/spec/:
API.md  DB.md  ERD.md

docs/dev/:
branch-strategy.md  commit-convention.md
```

- [ ] **Step 6: Commit 1**

```bash
git add -A
git commit -m "$(cat <<'EOF'
chore: ai/ → docs/ai/ 이동 및 docs/ 카테고리 디렉토리 분류

- ai/ → docs/ai/ (decisions, journals, research, retros, templates)
- docs/{PRD,PAGES,ROADMAP,proposal}.md → docs/product/
- docs/{API,ERD,DB}.md → docs/spec/
- docs/{branch-strategy,commit-convention}.md → docs/dev/
- DESIGN.md → docs/product/DESIGN.md

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
EOF
)"
```

- [ ] **Step 7: Checkpoint — 사용자 브리핑 후 대기**

Post this before starting Task 2:

## Task 1 완료

**한 일**: 파일 이동 커밋 완료. `ai/` → `docs/ai/`, `docs/` 평면 파일 → `product/`, `spec/`, `dev/` 분류
**핵심 발견**: 이동 전용 커밋 — 내용 변경 없음, `git log --follow` 히스토리 유지
**다음 단계**: Task 2 — 경로 참조 수정 (CLAUDE.md, README.md, .claude/commands/*.md)

계속 진행할까요? 수정할 사항이 있으면 말씀해주세요.

---

### Task 2: 경로 참조 수정 (Commit 2)

**Files:**
- Modify: `CLAUDE.md`
- Modify: `README.md`
- Modify: `.claude/commands/go.md`
- Modify: `.claude/commands/stop.md`
- Modify: `.claude/commands/retro.md`

- [ ] **Step 1: CLAUDE.md 수정**

아래 치환을 순서대로 실행합니다.

```bash
sed -i \
  's|`ai/decisions/`|`docs/ai/decisions/`|g' \
  CLAUDE.md

sed -i \
  's|`ai/journals/`|`docs/ai/journals/`|g' \
  CLAUDE.md

sed -i \
  's|`ai/research/`|`docs/ai/research/`|g' \
  CLAUDE.md

sed -i \
  's|`ai/retros/`|`docs/ai/retros/`|g' \
  CLAUDE.md

sed -i \
  's|`ai/templates/`|`docs/ai/templates/`|g' \
  CLAUDE.md

sed -i \
  's|ai/research/YYYY-MM-DD|docs/ai/research/YYYY-MM-DD|g' \
  CLAUDE.md

sed -i \
  's|`docs/branch-strategy.md`|`docs/dev/branch-strategy.md`|g' \
  CLAUDE.md
```

검증:
```bash
grep -n "ai/" CLAUDE.md
```
예상 출력: 없음 (`docs/ai/` 형태만 남아야 함)

- [ ] **Step 2: README.md 수정**

```bash
sed -i \
  's|docs/proposal.md|docs/product/proposal.md|g' \
  README.md

sed -i \
  's|ai/journals/|docs/ai/journals/|g' \
  README.md

sed -i \
  's|ai/decisions/|docs/ai/decisions/|g' \
  README.md
```

검증:
```bash
grep -n "ai/" README.md
```
예상 출력: 없음

- [ ] **Step 3: .claude/commands/go.md 수정**

```bash
sed -i \
  's|ai/journals/|docs/ai/journals/|g' \
  .claude/commands/go.md

sed -i \
  's|ai/templates/ambiguity-score.md|docs/ai/templates/ambiguity-score.md|g' \
  .claude/commands/go.md
```

검증:
```bash
grep -n "ai/" .claude/commands/go.md
```
예상 출력: 없음

- [ ] **Step 4: .claude/commands/stop.md 수정**

```bash
sed -i \
  's|ai/journals/|docs/ai/journals/|g' \
  .claude/commands/stop.md

sed -i \
  's|ai/templates/journal.md|docs/ai/templates/journal.md|g' \
  .claude/commands/stop.md

sed -i \
  's|ai/decisions/|docs/ai/decisions/|g' \
  .claude/commands/stop.md

sed -i \
  's|ai/retros/|docs/ai/retros/|g' \
  .claude/commands/stop.md
```

검증:
```bash
grep -n "ai/" .claude/commands/stop.md
```
예상 출력: 없음

- [ ] **Step 5: .claude/commands/retro.md 수정**

```bash
sed -i \
  's|ai/retros/|docs/ai/retros/|g' \
  .claude/commands/retro.md

sed -i \
  's|ai/ai_methodology.md|docs/ai/ai_methodology.md|g' \
  .claude/commands/retro.md

sed -i \
  's|ai/decisions/|docs/ai/decisions/|g' \
  .claude/commands/retro.md

sed -i \
  's|ai/metrics.md|docs/ai/metrics.md|g' \
  .claude/commands/retro.md
```

검증:
```bash
grep -n "ai/" .claude/commands/retro.md
```
예상 출력: 없음

- [ ] **Step 6: 최종 잔여 참조 전체 검증**

```bash
grep -rn "\bai/" \
  CLAUDE.md README.md \
  .claude/commands/go.md \
  .claude/commands/stop.md \
  .claude/commands/retro.md
```

예상 출력: 없음. 출력이 있으면 해당 줄을 수동으로 수정한 뒤 계속합니다.

- [ ] **Step 7: Commit 2**

```bash
git add CLAUDE.md README.md \
  .claude/commands/go.md \
  .claude/commands/stop.md \
  .claude/commands/retro.md
git commit -m "$(cat <<'EOF'
chore: ai/ 경로 참조를 docs/ai/ 로 일괄 수정

CLAUDE.md, README.md, .claude/commands/*.md 내
ai/ → docs/ai/, docs/branch-strategy.md → docs/dev/branch-strategy.md,
docs/proposal.md → docs/product/proposal.md 경로 업데이트

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
EOF
)"
```

- [ ] **Step 8: Checkpoint — 사용자 브리핑 후 대기**

Post this before finishing:

## Task 2 완료

**한 일**: 활성 설정 파일 5개의 경로 참조 일괄 수정 완료
**핵심 발견**: 잔여 `ai/` 참조 없음 확인
**다음 단계**: Issue/PR 생성 후 dev 머지

계속 진행할까요? 수정할 사항이 있으면 말씀해주세요.
