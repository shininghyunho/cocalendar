# 2026-05-16 — 프로젝트 초기 설정

## 이번 세션에서 한 일

- 루트 디렉토리 파일 정리
  - `proposal.md` → `docs/proposal.md`
  - `SETUP.md` → `docs/archive/SETUP.md`
  - `cocalendar_me.md` → `docs/archive/cocalendar_me.md`
  - `ai_methodology.md` → `ai/ai_methodology.md`
- `CLAUDE.md` 및 `ADR-0001`의 `@ai_methodology.md` 참조 경로 수정 (`@ai/ai_methodology.md`)
- `docs/commit-convention.md` 추가 (사용자 작성)
- `start` / `handoff` global 명령어와 cocalendar 전략 간 충돌 분석
- `/go` · `/stop` 프로젝트-로컬 명령어 설계 착수

## 다음 세션에서 할 일

1. `ai/ai_methodology.md` 전략과 `/go` · `/stop` 호환성 최종 확인
2. `ai/templates/journal.md` 작성 (저널 템플릿)
3. `.claude/commands/go.md` 작성
4. `.claude/commands/stop.md` 작성

## ADR 작성 필요

- [ ] `/go` · `/stop` 명령어 채택 결정 → ADR-0002 또는 별도 ADR로 기록 검토
