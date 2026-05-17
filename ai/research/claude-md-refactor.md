# CLAUDE.md 리팩터링 — 진단 노트

- **작성일**: 2026-05-17
- **목적**: `cocalendar/CLAUDE.md`를 수정하기 전, 현 파일의 문제를 줄 단위 근거와 토큰 비용으로 정량화 후 구성안 도출
- **상태**: Step 0(진단) ✅ → Step 1(web 조사) ✅ → Step 2(구성안) ✅ → Step 3(수정 + ADR-0003) 진행 중

---

## 1. 사용자 가설 (Step 0의 검증 대상)

1. 당연한 요구사항이 포함되어 있다
2. 존재해야 할 요구사항이 빠져 있다
3. `@` 임포트로 마크다운 문서가 매 세션 자동 포함된다 — 필요 여부 불명

---

## 2. 토큰 예산 측정

현재 매 세션 자동 로드되는 양:

| 항목 | 크기(bytes) | 추정 토큰 |
|---|---:|---:|
| `cocalendar/CLAUDE.md` 본문 | ~800 | ~250 |
| `@ai/ai_methodology.md` | 4,807 | ~1,200 |
| `@ai/decisions/ADR-0001-toolchain-adoption.md` | ~3,000 | ~750 |
| **합계** | **~8,600** | **~2,200** |

Anthropic 권고는 "짧고 명확. 길면 무시당함"(research-notes.md §2). 현재 자동 로드량은 권고 수준 대비 과다.

---

## 3. 줄 단위 진단

### 3.1 룰 우선순위 (lines 3-8) — **압축 후보**

```
1. 사용자 보편 선호 (~/.claude/CLAUDE.md)
2. 본 프로젝트 룰 (이 파일)
3. AI 방법론 (@ai/ai_methodology.md)
4. Superpowers Skills (.claude/skills/*)
```

- **가치**: 룰 충돌 시 어느 것이 우선인지 알리는 메타 정보
- **문제**: 실제 충돌은 드물게 발생. 매 세션 컨텍스트에 두는 비용 대비 효용 낮음
- **판정**: 1줄로 압축하거나 `ai_methodology.md` 챕터 2(영구 컨텍스트 설계)로 이동

### 3.2 명시적 오버라이드 (lines 10-15) — **개별 판정**

| 항목 | AI 행동 룰? | 빈도 | 판정 |
|---|:---:|:---:|---|
| 커밋·PR·주석 한국어 | ✅ | 매 커밋 | **유지** (Superpowers 기본값 영어를 매번 덮어써야 함) |
| Worktree 강제 예외 (1파일 ≤ 10줄) | ✅ | 빈번 | **유지** (자주 만나는 결정점) |
| `/clear` 정책: milestone 종료 시 강제 | ❌ | — | **제거 후보** (사용자 행동 룰. AI가 `/clear`를 실행하지 않음) |
| Ambiguity Score 채점 강제 | ✅ | 모든 기능 작업 진입 | **유지** (방법론 챕터 1의 핵심 강제) |

### 3.3 기술 스택 (lines 17-19) — **참조 깨짐**

```
## 기술 스택
(추후 ADR-0002에서 결정)
```

- **문제**: 현 `ADR-0002`는 *session-commands* 문서로 기술 스택과 무관함. 참조가 깨진 상태
- **판정**: 결정될 때까지 섹션 자체 제거. 결정 후 추가

### 3.4 빌드·테스트 명령 (lines 21-23) — **참조 깨짐 동일**

- 3.3과 같은 사유. 결정 전까지 제거

### 3.5 추가 참조 @ 임포트 (lines 25-28) — **가장 큰 비용**

| 파일 | 자동 로드 토큰 | 사용 빈도 | 판정 |
|---|---:|:---:|---|
| `@ai/ai_methodology.md` | ~1,200 | 방법론 결정 시점에만 | **JIT 후보** (사용자가 필요 시 명시 참조) |
| `@ai/decisions/ADR-0001-toolchain-adoption.md` | ~750 | 사실상 0 (이미 합의된 과거 결정) | **제거** |

방법론 문서 자체에 "**Context는 finite resource**" (research-notes.md §7)라고 적혀있음. 자기모순.

---

## 4. 누락 항목 (가설 2 검증)

다음은 AI가 작업 시 도움이 되지만 현 파일에 없는 것들:

| 누락 | 가치 | 필수? |
|---|---|:---:|
| 프로젝트 한 줄 목표 (e.g. "AI 에이전트 개발 능력 검증을 위한 캘린더 앱") | AI가 작업 맥락 즉시 파악 | ✅ |
| 디렉토리 컨벤션 (`ai/decisions/`, `ai/journals/` 등 용도) | 산출물을 올바른 위치에 작성 | ✅ |
| 현재 단계 (e.g. "코드 작성 전, 방법론·문서 정립 단계") | scope creep 방지 | ⚠️ (시점 변동) |
| 한국어 응답 강조 | 글로벌에 이미 있음 | ❌ (중복) |

---

## 5. 진단 종합

### 가설 검증 결과

| 사용자 가설 | 검증 | 근거 |
|---|:---:|---|
| 당연한 요구사항 포함 | ✅ | `/clear` 정책은 사용자 행동 룰. 룰 우선순위 4단계도 메타 정보로 매 세션 불필요 |
| 누락된 요구사항 | ✅ | 프로젝트 목표·디렉토리 컨벤션 부재 |
| @ 임포트 과다 | ✅ | 매 세션 ~2,000 토큰 자동 로드. 사용 빈도 대비 비용 과다 |

### 정리된 액션 (Step 2에서 확정)

- **제거**: `/clear` 정책 줄, 빈 placeholder 2개(기술 스택·빌드/테스트), `@ADR-0001` 임포트
- **압축**: 룰 우선순위 섹션 → 1줄
- **이동/JIT화**: `@ai_methodology.md` 자동 임포트 → 사용자/AI가 필요 시 명시 참조
- **추가**: 프로젝트 한 줄 목표, 디렉토리 컨벤션 1~2줄
- **유지**: 한국어 커밋/PR, Worktree 예외, Ambiguity Score 강제

### 토큰 예산 목표

- **현재**: ~2,200 tokens 자동 로드
- **목표**: ≤ 500 tokens (76% 감축)

---

## 7. Step 1 — Web 조사 결과

출처: [Anthropic Best Practices](https://www.anthropic.com/engineering/claude-code-best-practices), [Anthropic Memory Docs](https://docs.anthropic.com/en/docs/claude-code/memory)

### 핵심 원칙

> "For each line, ask: 'Would removing this cause Claude to make mistakes?' If not, cut it. Bloated CLAUDE.md files cause Claude to ignore your actual instructions."

- CLAUDE.md에 포함할 것: 빌드/테스트 명령, 코드 스타일, 워크플로우 룰, 환경 설정, 예상치 못한 동작
- 파일이 200줄 초과 시 컨텍스트 소모 증가 + 지시 준수율 저하

### @import에 대한 핵심 발견 (진단 수정)

> "Splitting into @path imports helps **organization** but does **NOT reduce context**, since imported files **load at launch**."

Step 0에서 "JIT 후보"로 분류했던 `@ai_methodology.md`는 JIT 적용 불가. **@import 자체를 제거해야만** 토큰이 절감됨.

### Step 0 가설 대조

| Step 0 가설 | 공식 입장 | 결론 |
|---|---|---|
| 룰 우선순위를 CLAUDE.md에 두어야 하나? | 매 세션 필요한 정보만 포함 → 메타 정보는 불필요 | **제거** |
| @import JIT화 가능? | @import는 항상 launch 시 로드 | **JIT 없음 → 삭제만 가능** |
| 프로젝트 목표 포함 가능? | 컨텍스트 제공 정보 권장 | **추가 필요** |
| 빈 placeholder 처리? | "Would removing cause mistakes?" → No → 제거 | **제거** |

---

## 8. Step 2 — 구성안

### 판단 기준 (한 줄)

각 줄 테스트: "이 줄이 없으면 AI가 실수를 저지를까?" → NO이면 제거

### 새 CLAUDE.md 전체 내용

```markdown
# cocalendar

AI 에이전트 개발 능력 검증용 캘린더 앱 포트폴리오 프로젝트.

## 디렉토리 컨벤션

- `ai/decisions/` — ADR (의사결정 기록)
- `ai/journals/` — 세션 저널 (`YYYY-MM-DD-*.md`)
- `ai/research/` — 조사·진단 노트
- `ai/retros/` — 회고록
- `ai/templates/` — 문서 템플릿

## 작업 규칙

- 커밋·PR 본문·코드 주석: **한국어** (Superpowers 영어 기본값 무시)
- Worktree 생성 예외: 1파일 ≤ 10줄 단순 수정은 skip
- 모든 기능 작업 진입 전: Ambiguity Score 채점 필수 (`ai/templates/ambiguity-score.md`)
```

### 토큰 예산 (구성안 vs 현재)

| 항목 | 현재 | 구성안 |
|---|---:|---:|
| CLAUDE.md 본문 | ~356 tokens | ~120 tokens |
| @ai_methodology.md | ~2,200 tokens | 0 (제거) |
| @ADR-0001 | ~2,200 tokens | 0 (제거) |
| **합계** | **~4,756 tokens** | **~120 tokens** |
| 절감율 | — | **97%** |

### 제거·변경 근거 요약

| 항목 | 처리 | 근거 |
|---|---|---|
| 룰 우선순위 4줄 | 제거 | 매 세션 불필요한 메타 정보 |
| `/clear` 정책 | 제거 | 사용자 행동 룰. AI가 `/clear` 실행하지 않음 |
| 기술 스택 placeholder | 제거 | 빈 줄 = 0 가치, 토큰 낭비 |
| 빌드/테스트 placeholder | 제거 | 동일 |
| `@ai_methodology.md` | **@import 삭제** | launch 시 항상 로드. 매 세션 불필요 |
| `@ADR-0001` | **@import 삭제** | 동일. 과거 결정이라 operational 가치 없음 |
| 프로젝트 목표 | **신규 추가** | AI 작업 맥락 파악에 필수 |
| 디렉토리 컨벤션 | **신규 추가** | 산출물을 올바른 위치에 생성하도록 강제 |
