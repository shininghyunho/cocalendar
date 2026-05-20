# ADR-0001: AI 에이전트 툴체인 채택 — Superpowers + Ambiguity Score

- **Date**: 2026-05-15
- **Decider**: shininghyunho
- **Related**: `ai/ai_methodology.md` 챕터 10, `ai/research/research-notes.md`

---

## Context

cocalendar의 핵심 목표는 "AI 에이전트 개발 능력 검증"이다 (제안서 명시). AI를 막연히 쓰는 것이 아니라 검증 가능한 방법론으로 활용한 흔적을 남겨야 한다.

이를 위해 두 가지 문제를 해결해야 했다.

1. **워크플로우 표준화**: Brainstorm → Plan → TDD → Review 4단계를 매 작업마다 수동으로 강제하면 일관성이 흔들린다. 자동화 도구가 필요하다.
2. **모호함의 정량화**: "이 기능은 충분히 명확한가?"가 주관적이면 코드 진입 시점이 매번 달라진다. 자가 채점 가능한 기준이 필요하다.

---

## Decision Drivers

1. **워크플로우 자동화** — 4단계(Brainstorm→Plan→TDD→Review)를 매 작업에 일관되게 강제할 수 있어야 함
2. **모호함 정량화** — "충분히 명확한가"를 수치로 판단할 수 있어야 코드 진입 시점이 객관화됨
3. **포트폴리오 신뢰도** — 업계에서 검증된 도구 사용이 방법론 자체의 신뢰도를 높임
4. **충돌 격리 가능성** — 기존 CLAUDE.md 룰과 충돌 없이 프로젝트-로컬로 격리할 수 있어야 함

---

## Options Considered

| 기준 | Superpowers | Ouroboros | 자체 구현 |
|---|:---:|:---:|:---:|
| 워크플로우 자동화 | ✅ | ❌ | ⚠️ |
| 모호함 정량화 | ❌ | ✅ | ⚠️ |
| 포트폴리오 신뢰도 | ✅ | ⚠️ | ❌ |
| 충돌 격리 가능성 | ✅ | ⚠️ | ✅ |

**Superpowers (obra/superpowers)**
- 장점: 7단계 워크플로우를 SKILL.md로 자동 트리거. GitHub 150K+ stars, Anthropic 공식 마켓플레이스 등재. 프로젝트-로컬 설치 지원
- 단점: 영어 기본값 (커밋·PR이 영어로 생성). Ambiguity Score 개념 없음

**Ouroboros (Q00/ouroboros)**
- 장점: Ambiguity Score 공식(`목표×0.4 + 제약×0.3 + 성공×0.3`, 임계값 0.2)이 핵심 자산. 명세 우선 설계 철학이 명확
- 단점: GitHub stars 낮음, 문서 미비. 전체 도구 도입 시 안정성 불확실

**자체 구현**
- 장점: 프로젝트 규칙에 완전히 맞춤 가능
- 단점: 검증된 레퍼런스 없음. 구현·유지보수 비용이 본 프로젝트 목적(기능 개발)에서 벗어남

---

## Decision

**선택: Superpowers 전체 채택 + Ouroboros Ambiguity Score 개념만 차용**

- Driver 1(워크플로우 자동화): Superpowers의 SKILL.md 자동 트리거가 4단계를 강제함
- Driver 2(모호함 정량화): Superpowers에 없는 기능을 Ouroboros의 Ambiguity Score를 자체 변형해 보완 (1-5점, 가중 평균)
- Driver 3(포트폴리오 신뢰도): Superpowers는 Anthropic 공식 마켓플레이스 등재로 신뢰도 확보
- Driver 4(충돌 격리): `cocalendar/.claude/skills/`에 프로젝트-로컬 설치, CLAUDE.md 우선순위 헤더로 충돌 방지

탈락 이유:
- **Ouroboros 전체 도입 탈락**: 워크플로우 자동화 기능이 없고, 도구 안정성이 불확실함. Ambiguity Score 공식만 가치 있으므로 개념만 차용
- **자체 구현 탈락**: 검증된 레퍼런스가 없어 포트폴리오 신뢰도에 기여하지 못하고, 구현 비용이 프로젝트 목적과 어긋남

Ambiguity Score 변형:
```
점수 = 목표×0.4 + 제약×0.3 + 성공×0.3  (각 항목 1~5점)
모호함 = (5 - 점수) / 4

모호함 ≤ 0.20        → 코드 진입 OK
0.20 < 모호함 ≤ 0.40 → Brainstorming 1회 추가
모호함 > 0.40        → AskUserQuestion 강제
```

---

## Consequences

**얻은 것**
- 매 작업마다 4단계 워크플로우가 자동 적용됨 → 일관성 확보
- 모호함이 수치화되어 코드 진입 시점의 근거가 생김
- 방법론 문서 챕터 1~5가 실제 도구로 구현됨 → 글이 아닌 작동하는 시스템

**감수한 것 (Known Trade-offs)**
- Superpowers 영어 기본값 → CLAUDE.md 오버라이드로 대응하나, 명령어 추가 시마다 확인 필요
- Git worktree 자동 생성 → 단순 수정에도 오버헤드 발생. 예외 룰(1파일 ≤ 10줄)로 완화
- 서브에이전트 디폴트 → 세션당 토큰 비용 증가 가능

**모니터링 지점**
- Ambiguity Score 기록률 → 목표 100% (retro 1회차 측정)
- 작업당 AI 정정 횟수 → 목표 평균 ≤ 2회
- Superpowers 충돌 발생 횟수 → 4주 내 3회 이상이면 재검토

---

## References

- [Superpowers (obra/superpowers)](https://github.com/obra/superpowers)
- [Ouroboros (Q00/ouroboros)](https://github.com/Q00/ouroboros)
- 사전 조사 노트: `ai/research/research-notes.md`
- 방법론 문서: `ai/ai_methodology.md` 챕터 10
