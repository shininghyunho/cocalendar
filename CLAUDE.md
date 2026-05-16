# cocalendar 프로젝트 룰

## 룰 우선순위 (위가 우선)

1. 사용자 보편 선호 (~/.claude/CLAUDE.md)
2. 본 프로젝트 룰 (이 파일)
3. AI 방법론 (@ai/ai_methodology.md)
4. Superpowers Skills (.claude/skills/*)

## 명시적 오버라이드

- 커밋 메시지·PR 본문·코드 주석: 한국어 (Superpowers 영어 기본값 무시)
- Worktree 강제 예외: 1파일 ≤ 10줄 단순 수정은 skip
- /clear 정책: milestone 종료 시마다 강제
- 모든 기능 작업 시작 전 Ambiguity Score 채점 (@ai/ai_methodology.md 챕터 1)

## 기술 스택

(추후 ADR-0002에서 결정)

## 빌드·테스트 명령

(추후 ADR-0002 결정 후 기입)

## 추가 참조

@ai/ai_methodology.md
@ai/decisions/ADR-0001-toolchain-adoption.md