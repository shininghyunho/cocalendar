# ADR-0001: AI 에이전트 툴체인 채택 — Superpowers + Ambiguity Score

- **Date**: 2026-05-15
- **Status**: Accepted
- **Decider**: shininghyunho
- **Related**: `cocalendar/ai/ai_methodology.md` 챕터 10, `cocalendar/ai/research/research-notes.md`

---

## Context

cocalendar 프로젝트의 핵심 목표는 "AI 에이전트 개발 능력 검증"이다 (제안서 명시). 따라서 AI를 막연히 쓰는 것이 아니라, **검증 가능한 방법론으로 활용한 흔적**을 남겨야 한다.

6대 키워드(일관성·원칙·모호함 제거·자동화·검증 가능·유지보수)를 자체적으로 구현하려면 다음 두 문제를 해결해야 한다.

1. **워크플로우 표준화**: Brainstorm → Plan → TDD → Review 4단계를 매번 수동으로 강제하기 어렵다. 매 작업마다 일관성이 흔들린다.
2. **모호함의 정량화**: "이 기능은 충분히 명확한가?"가 주관적이다. 자가 채점 가능한 기준이 필요하다.

조사 과정에서 발견한 두 후보 도구:
- **Superpowers (obra/superpowers)**: 7단계 워크플로우를 SKILL.md로 자동 트리거하는 프레임워크. GitHub 150K+ stars, Anthropic 공식 마켓플레이스 등재.
- **Ouroboros (Q00/ouroboros)**: 명세 우선 Agent OS. 핵심 자산은 **Ambiguity Score** 공식 (`목표 0.4 + 제약 0.3 + 성공 0.3`, 임계값 0.2).

---

## Decision

| 도구 | 결정 | 스코프 |
|---|---|---|
| **Superpowers** | **전체 채택** | cocalendar 프로젝트-로컬 (`cocalendar/.claude/skills/`) |
| **Ouroboros** | **개념만 차용** (Ambiguity Score) | 자체 구현 (1-5점 자가 채점 변형) |

### Superpowers 채택 세부

- 설치 방식: `git clone` 후 `cocalendar/.claude/skills/`에 복사. 글로벌 설치(`~/.claude/`) 회피
- 충돌 방지: `cocalendar/CLAUDE.md` 상단에 명시적 우선순위 헤더 박음
  - 커밋/PR/주석은 한국어 (Superpowers 영어 기본값 오버라이드)
  - Worktree 강제 예외: 1파일 ≤ 10줄 단순 수정
- 적용 시점: cocalendar git 레포 생성 직후 Day 0 (SETUP.md 참조)

### Ambiguity Score 변형

원본 (Ouroboros): 0-1 모호함 점수, 임계값 0.2
우리 변형: 1-5 점 자가 채점 (가중 평균)

```
점수 = 목표×0.4 + 제약×0.3 + 성공×0.3
모호함 = (5 - 점수) / 4

모호함 ≤ 0.20  → 코드 진입 OK
0.20 < 모호함 ≤ 0.40 → Brainstorming 1회 더
모호함 > 0.40 → AskUserQuestion 강제
```

채점 항목:
- **목표 명확성 (40%)**: "한 문장 + 사용자 시나리오 1개로 설명 가능한가"
- **제약 명확성 (30%)**: "기술 스택·외부 API·성능 SLA가 결정되었는가"
- **성공 기준 (30%)**: "통과해야 할 테스트 케이스 3개 이상 적을 수 있는가"

기록 위치: `cocalendar/ai/journals/YYYY-MM-DD-<feature>.md` 상단

---

## Consequences

### Positive

- 7단계 워크플로우가 매 작업에 자동 적용됨 → 일관성 확보
- Ambiguity Score로 "충분히 명확한가"가 수치화됨 → 의사결정 근거 확보
- 두 도구 모두 업계에서 검증된 자료 → 포트폴리오 신뢰도 상승
- 방법론 문서 챕터 1~5가 실제 도구로 구현됨 → 글이 아닌 작동하는 시스템

### Negative

- Superpowers의 영어 기본값 → 커밋/PR이 영어로 생성될 위험. CLAUDE.md 오버라이드로 대응
- Git worktree 자동 생성 → 단순 수정에도 오버헤드. 예외 룰로 대응
- 서브에이전트 디폴트 → 토큰 비용 증가 가능. retro에서 모니터링

### Neutral

- Ouroboros 전체 도구는 미설치 → 향후 안정화되면 재검토
- 4주 운영 후 Superpowers를 `~/.claude/`로 글로벌 승격할지 retro에서 결정

---

## Metrics — Before / After

| 지표 | Before (도구 도입 전) | Target (도입 후 4주 시점) |
|---|---|---|
| 작업 시작 전 명세 모호성 측정 | 없음 (주관적) | Ambiguity Score 기록률 100% |
| 작업당 정정 횟수 | 측정 안 함 | 평균 ≤ 2회 |
| Plan → 코드 진입 시 우회율 | 100% (수동) | 80% 이하 (단순 수정만 우회) |
| TDD 적용률 | 0% (계획만) | ≥ 90% (Superpowers 강제) |
| AI 의사결정 흔적 (ADR) | 0건 | 누적 5건 이상 |

Before 값은 cocalendar 이전 portfolio 작업 기준 추정치다. After 측정은 retro 1회차에서 실시.

---

## Revisit Conditions

다음 중 하나 발생 시 본 ADR을 재검토한다.

- Superpowers 충돌이 4주 내 3회 이상 발생
- Ambiguity Score 기록률이 50% 미만으로 떨어짐
- Anthropic 공식 워크플로우가 Superpowers를 대체하는 기능 출시
- 다른 후보 도구가 측정 가능한 우위를 보임

---

## References

- [Superpowers (obra/superpowers)](https://github.com/obra/superpowers)
- [Ouroboros (Q00/ouroboros)](https://github.com/Q00/ouroboros)
- 사전 조사 노트: `cocalendar/ai/research/research-notes.md`
- 방법론 문서: `cocalendar/ai/ai_methodology.md` 챕터 10
