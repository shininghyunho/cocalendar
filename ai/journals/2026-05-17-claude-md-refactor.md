# 2026-05-17 — claude-md-refactor

## 이번 세션에서 한 일

- `cocalendar/CLAUDE.md` 리팩터링
  - @import 2개 제거 → 매 세션 자동 로드 토큰 97% 절감 (~4,756 → ~120)
  - 사용자 행동 룰(`/clear` 정책, 룰 우선순위 메타 정보) 제거
  - 프로젝트 목표·디렉토리 컨벤션 추가
  - 한국어 → 영어 전환 (토큰 효율)
  - `docs/` 컨벤션 추가 (역할만 기재, 세부 구조 변경에 유연하게 대응)
- 단계별 브리핑 강제화 설계 논의
  - 메모리(권고) 대신 Hook(강제) 방식 채택 — ai_methodology.md 챕터 3 실천
  - 브리핑 템플릿 구조 설계: 한 일 / 핵심 발견 / 다음 단계 / 명시적 피드백 요청
- 단계별 브리핑 강제화 구현
  - `~/.claude/hooks/task-complete-briefing.sh` 생성 (글로벌 적용)
  - `~/.claude/settings.json`에 PostToolUse Hook 등록
  - `writing-plans/SKILL.md`에 Checkpoints 섹션 추가
- `ai/decisions/ADR-0003-claude-md-structure.md` 작성
- `ai/research/claude-md-refactor.md` 작성 (진단 → 조사 → 구성안 전 과정 기록)

## 이번 세션에서 배운 것

- `@import`는 context 절감 수단이 아님 — imported files load at launch (Anthropic 공식)
- CLAUDE.md 각 줄 테스트: "이 줄 없으면 AI가 실수하는가?" → NO이면 삭제
- 자주 바뀌는 정보(디렉토리 세부 구조 등)는 역할만 기재해 유지보수 부채 방지
- 다단계 작업은 각 Step 완료 후 브리핑·피드백 수령 필수 (한 번에 진행하면 토큰 낭비)

## 다음 세션에서 할 일

1. `~/.claude/CLAUDE.md` 적절성 검토 (이전 세션에서 미완료)
2. `README.md` 작성 (개발자용: 전략 개요, 명령어 목록, 규칙 참조)

## ADR 작성 필요

- 없음
