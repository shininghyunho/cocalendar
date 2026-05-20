# ADR-0003: CLAUDE.md 구조 재설계 — 최소 운영 원칙 채택

- **Date**: 2026-05-17
- **Decider**: shininghyunho
- **Related**: `ai/research/claude-md-refactor.md`, `ai/ai_methodology.md` 챕터 2

---

## Context

프로젝트 초기 `cocalendar/CLAUDE.md`는 방법론 문서 정립 과정에서 빠르게 쌓인 룰을 담고 있었다. 그러나 운영해보니 세 가지 문제가 명확해졌다.

1. `/clear` 정책처럼 AI가 실행할 수 없는 사용자 행동 룰이 섞여 있었다
2. 프로젝트 목표·디렉토리 컨벤션처럼 AI에 꼭 필요한 컨텍스트는 없었다
3. `@ai/ai_methodology.md`·`@ADR-0001` 임포트가 매 세션 ~4.4k 토큰을 자동 소모했다

세 번째 문제를 악화시킨 원인: `@import`가 "organization용"이지 "context 절감용"이 아님을 뒤늦게 확인했다 — imported files load at launch (Anthropic 공식 문서). 따라서 토큰 절감의 유일한 방법은 `@import` 삭제였다.

---

## Decision Drivers

1. **토큰 효율** — 매 세션 자동 로드 토큰 최소화. 챕터 6에서 "Context는 finite resource"로 명시
2. **지시 준수율** — 파일이 짧을수록 AI가 규칙을 무시할 가능성이 낮다 (Anthropic: "Bloated CLAUDE.md files cause Claude to ignore your actual instructions")
3. **AI 행동 룰만 포함** — 사용자 행동 룰, 메타 정보는 CLAUDE.md 적합 대상이 아님
4. **필수 컨텍스트 제공** — 프로젝트 목표와 디렉토리 구조는 AI가 올바른 산출물을 내기 위해 필요

---

## Options Considered

| 기준 | 현상 유지 | @import 제거만 | 전면 재작성 |
|---|:---:|:---:|:---:|
| 토큰 효율 | ❌ | ✅ | ✅ |
| 지시 준수율 | ⚠️ | ⚠️ | ✅ |
| AI 행동 룰만 포함 | ❌ | ❌ | ✅ |
| 필수 컨텍스트 제공 | ❌ | ❌ | ✅ |

**현상 유지**
- 단점: 매 세션 ~4.7k 토큰 소모. 사용자 행동 룰 혼재. 빈 placeholder 2개. ADR-0002 잘못된 참조

**@import 제거만**
- 장점: 토큰 즉시 절감
- 단점: 나머지 문제(사용자 행동 룰, 누락 컨텍스트) 미해결

**전면 재작성**
- 장점: 모든 문제 동시 해결. 파일 길이 최소화
- 단점: 기존 룰을 재평가해야 함 → 진단(Step 0) + 조사(Step 1)로 근거 확보 후 진행하면 리스크 제거

---

## Decision

**선택: 전면 재작성**

- Driver 1(토큰 효율): `@import` 2개 삭제로 ~4.4k 토큰 제거, 본문도 356 → 120 tokens로 압축
- Driver 2(지시 준수율): 19줄 → 16줄. 모든 줄이 "이 줄 없으면 AI가 실수하는가?" 테스트 통과
- Driver 3(AI 행동 룰): `/clear` 정책·룰 우선순위 메타 정보 제거. 남은 3개 룰은 전부 AI 행동에 직접 영향
- Driver 4(필수 컨텍스트): 프로젝트 목표 1줄 + 디렉토리 컨벤션 5줄 추가

탈락 이유:
- **현상 유지 탈락**: Driver 1~4 모두 미충족. 지속 시 토큰 낭비 + 지시 무시 리스크 누적
- **@import 제거만 탈락**: Driver 3·4 미해결. 반쪽짜리 개선

---

## Consequences

**얻은 것**
- 매 세션 자동 로드 토큰: ~4,756 → ~120 (97% 절감)
- 방법론·의사결정 문서는 필요 시 명시적으로 참조 (세션 오염 없음)
- CLAUDE.md에 남은 모든 줄이 AI 행동에 직접 영향을 주는 룰만으로 구성

**감수한 것 (Known Trade-offs)**
- `@ai_methodology.md`가 자동 로드되지 않으므로, 방법론 논의 시 사용자가 명시적으로 파일을 참조해야 함
- 기술 스택·빌드 명령은 아직 미결. 결정 즉시 이 파일에 추가해야 한다는 부채가 남음

**모니터링 지점**
- 다음 세션에서 디렉토리 컨벤션 룰이 실제로 준수되는지 확인 (저널, ADR이 올바른 위치에 생성되는지)
- 기술 스택 결정(ADR-0002 후속) 이후 빌드·테스트 명령 즉시 추가

---

## References

- [Anthropic Best Practices for Claude Code](https://www.anthropic.com/engineering/claude-code-best-practices)
- [Anthropic Memory Docs](https://docs.anthropic.com/en/docs/claude-code/memory)
- 진단 노트: `ai/research/claude-md-refactor.md`
