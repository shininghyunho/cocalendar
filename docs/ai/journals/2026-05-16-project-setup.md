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

---

## 세션 2 추가 (2026-05-16)

## 이번 세션에서 한 일

- `ai/ai_methodology.md` 전략과 `/go` · `/stop` 호환성 최종 검토 완료
  - 충돌 3개 식별 및 해결: 파일명 형식, "주요 결정" 경계, metrics 누락
- `ai/templates/journal.md` 작성
- `.claude/commands/go.md` 작성
- `.claude/commands/stop.md` 작성 (회고 단계 포함)
- `.claude/commands/retro.md` 작성
- 전체 변경사항 커밋 완료

## 다음 세션에서 할 일

1. ADR 작성: `/go` · `/stop` · `/retro` 명령어 채택 결정 (`ai/decisions/`)
2. `~/.claude/CLAUDE.md` · `CLAUDE.md` 적절성 검토
3. `README.md` 작성
   - 대상 독자: 프로젝트 소개용이 아닌 **개발자용 문서**
   - 포함 내용:
     - 프로젝트 전략 개요 (AI 협업 방법론, 디렉토리 구성 설명)
     - Developer Guide: `/go` · `/stop` · `/retro` 등 명령어 목록 및 사용법
     - 개발에 필요한 설정·규칙 참조 (커밋 컨벤션, ADR 위치 등)

## ADR 작성 필요

- [ ] `/go` · `/stop` · `/retro` 명령어 채택 → `ai/decisions/ADR-0002-session-commands.md`
