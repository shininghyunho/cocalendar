# AI 에이전트 개발 방법론 — 사전 조사 노트

작성일: 2026-05-15
용도: 다음 세션에서 재검색 없이 즉시 작업 재개를 위한 핵심 발췌

---

## 1. 6대 키워드와 매핑된 핵심 원칙

| 키워드 | 핵심 원칙 | 대표 출처 |
|---|---|---|
| 모호함 제거 | "Specifications do not serve code — code serves specifications" (SDD) | GitHub Spec Kit |
| 일관성 | LLM은 stateless function. 입력 품질이 출력 품질 결정 | Anthropic Context Engineering |
| 원칙 | CLAUDE.md = 권고, Hooks = 결정적 강제 | Anthropic Claude Code Best Practices |
| 자동화 | Hooks·non-interactive mode·multi-agent fan-out | Anthropic Claude Code Best Practices |
| 검증 가능 | "Give Claude a way to verify its work — single highest-leverage thing" | Anthropic Claude Code Best Practices |
| 유지보수 | Compaction + Structured Notes + Sub-agent Architecture | Anthropic Context Engineering |

---

## 2. Anthropic 공식 가이드 핵심 발췌

### 검증 (Verification)
- "This is the single highest-leverage thing you can do" — 검증 가능한 산출물 명시
- 검증 4계층: 테스트 + 린트 + 타입체크 + 빌드
- UI는 스크린샷 비교, API는 테스트 케이스, 빌드는 명령 실행

### 워크플로우
- 4단계: **Explore → Plan → Implement → Commit**
- Plan mode 진입 → 파일 변경 없이 탐색 → Ctrl+G로 plan 직접 편집 → 코드 진입
- 작은 작업(typo, 변수명)에는 plan mode 생략

### CLAUDE.md 작성 원칙
- 짧고 명확하게. 길면 무시당함
- 각 줄에 "이걸 빼면 Claude가 실수할까?" 자가 질문 → No면 삭제
- "IMPORTANT" / "YOU MUST" 강조 가능
- @path/to/file 임포트 문법 지원
- 위치: `~/.claude/CLAUDE.md` (전역) / `./CLAUDE.md` (팀 공유) / `./CLAUDE.local.md` (개인, gitignore)

### 실패 패턴
- Kitchen sink session: 한 세션 다중 작업 → `/clear`
- 정정의 늪: 같은 실수 2회 정정 → `/clear` + 재프롬프트
- Over-specified CLAUDE.md: 규칙이 묻혀 무시
- Trust-then-verify gap: 그럴듯하지만 엣지케이스 미처리
- Infinite exploration: 스코프 없는 "investigate" → 서브에이전트로 격리

### 컨텍스트 관리 3대 기법
1. Compaction — 요약 + 새 컨텍스트 윈도우
2. Structured Notes — 컨텍스트 외부 영구 메모리
3. Sub-agent Architecture — 격리된 컨텍스트로 분담

---

## 3. Spec-Driven Development (GitHub Spec Kit)

핵심 철학: **PRD가 구현 가이드가 아니라 구현을 생성하는 소스**

- Spec Kit은 Claude Code, Cursor 등 29개 에이전트 통합
- 명세를 먼저 쓰고 → AI에 grounding 문서로 투입
- "vibe coding"의 대안으로 자리잡음 (2026.05 기준)

---

## 4. Test-Driven Agentic Development (TDAD)

논문: arXiv 2603.17973

핵심 발견:
- 소스-테스트 의존성 맵을 미리 만들면 패치 전 어떤 테스트를 돌릴지 에이전트가 안다
- **SWE-bench에서 회귀 70% 감소**
- 작은 모델일수록 "TDD 절차 설명"보다 "어떤 테스트를 검증할지"가 효과적

---

## 5. 할루시네이션 감소 기법

| 기법 | 효과 |
|---|---|
| AST 기반 결정적 분석 | 89.5% precision |
| RAG (검색 증강) | 60-80% 감소 |
| 정적 분석 통합 | 89.5% precision (하이브리드) |
| 검증 파이프라인 | 28% 개선 |
| **다층 결합** | **최대 96% 감소** |

자가 검증 프롬프트:
- "Before answering, cite your sources"
- "If you are uncertain, say I do not know"
- 단독으로 20-40% 감소

---

## 6. Multi-Agent 패턴 (Anthropic 5종)

| 패턴 | 용도 |
|---|---|
| Orchestrator-Subagent | 명확한 작업 분할, 경계 있는 서브태스크 |
| Agent Teams | 병렬·독립·장기 서브태스크 |
| Message Bus | 이벤트 기반 파이프라인 |
| Pipeline | 직선적 처리 |
| Hierarchical | 다층 분해 |

---

## 7. 토큰 효율 (비용 관리)

- **Anthropic Prompt Caching**: 캐시 토큰 90% 할인 → 시스템 프롬프트가 큰 에이전트는 20-30% 절감
- **Just-in-Time 컨텍스트**: lightweight identifier만 유지 → 런타임 도구 로드
- **Model Routing**: 단순 작업은 cheap 모델
- **Semantic Caching**: 유사 쿼리 캐시 → 최대 73% 절감
- **Context Rot**: 컨텍스트는 "finite resource with diminishing marginal returns"

---

## 8. 채택 도구

### Superpowers (obra/superpowers) — 채택
- GitHub 150K+ stars, Anthropic 공식 마켓플레이스 등록 (2026.01)
- 7단계 워크플로우 자동 트리거:
  1. Brainstorming — 설계 문서 먼저
  2. Git Worktree — 격리된 작업공간
  3. Writing Plans — 2~5분 단위 분해
  4. Subagent-Driven Dev — 메인 컨텍스트 보호
  5. TDD — RED-GREEN-REFACTOR 강제
  6. Code Review — 계획 준수 검토
  7. Finishing — 테스트 통과 후 PR
- 설치 방식: cocalendar/.claude/skills/ 에 프로젝트-로컬로 복사 (글로벌 설치 회피)
- 소스: https://github.com/obra/superpowers

### Ouroboros (Q00/ouroboros) — 개념만 차용
- 핵심 차용: **Ambiguity Score**
- 공식: `목표 명확성(40%) + 제약 명확성(30%) + 성공 기준(30%)`
- 임계값: 모호함 ≤ 0.2 일 때만 코딩 진입
- 우리 변형: 1-5점 자가 채점 → 모호함 = (5 - 점수) / 4
- 소스: https://github.com/Q00/ouroboros

---

## 9. 4-Layer 갱신 사이클 (전략 검토)

| Layer | 위치 | 주기 | 트리거 |
|---|---|---|---|
| L1 보편 선호 | `~/.claude/CLAUDE.md` | 분기~연 | 영구 변화 |
| L2 프로젝트 룰 | `cocalendar/CLAUDE.md` | 주~격주 | 같은 실수 2회 |
| L3 메타 방법론 | `ai_methodology.md` | 월~분기 | retro 결과 |
| L4 의사결정 | `ai/decisions/NNNN-*.md` | 사건 단위 | 의식적 전략 변경 |

Retro 포맷: **Keep / Drop / Try** + 지표 근거

---

## 10. 수치화 가능 / 금지 항목

**측정 OK**
- 작업당 정정 횟수, Plan mode 반복 횟수
- 작업당 토큰 사용량, Hook 발동 횟수
- CLAUDE.md 토큰 사이즈 추이
- 명세→merged PR lead time, 회귀 테스트 통과율
- 캐시 히트율, 서브에이전트 호출 비율
- **Ambiguity Score (시작 시점 / Brainstorming 후)**

**측정 금지** (포트폴리오 신뢰도 하락)
- "AI로 N% 생산성 향상" — 베이스라인 없음
- "코드 품질 N점" — 정의 없음
- "버그 N개 예방" — 반사실 추정 불가
- "N시간 절약" — 1인 셀프 측정 신뢰성 없음

원칙: **측정값은 자기 자신의 시계열로만 비교**

---

## 출처 (재참조용)

- [Best practices for Claude Code (Anthropic)](https://code.claude.com/docs/en/best-practices)
- [Effective context engineering for AI agents (Anthropic)](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Multi-agent coordination patterns (Anthropic)](https://claude.com/blog/multi-agent-coordination-patterns)
- [Context Engineering for Coding Agents (Martin Fowler)](https://martinfowler.com/articles/exploring-gen-ai/context-engineering-coding-agents.html)
- [Spec-driven development (GitHub Blog)](https://github.blog/ai-and-ml/generative-ai/spec-driven-development-with-ai-get-started-with-a-new-open-source-toolkit/)
- [GitHub Spec Kit](https://github.com/github/spec-kit)
- [TDAD paper (arXiv 2603.17973)](https://arxiv.org/pdf/2603.17973)
- [AST hallucination detection (arXiv 2601.19106)](https://arxiv.org/html/2601.19106v1)
- [Superpowers (obra)](https://github.com/obra/superpowers)
- [Ouroboros (Q00)](https://github.com/Q00/ouroboros)
- [Cost Optimization for AI Agents (Harness)](https://harnessengineering.academy/blog/cost-optimization-production-ai-agents-token-budgets-model-selection-caching/)
- [AI Agent Failure Modes (Galileo)](https://galileo.ai/blog/agent-failure-modes-guide)
