# AI 에이전트 개발 방법론

> **상태**: 골격 (각 챕터 1줄 핵심 메시지만 작성됨. 본문은 차후 채움)
> **갱신 주기**: 월~분기 / retro 결과로 챕터 추가·수정
> **본 문서 위치**: L3 메타 방법론 (보편 선호 L1, 프로젝트 룰 L2, 의사결정 L4와 구분)

---

## 챕터 0. 이 문서의 목적과 갱신 규칙

이 프로젝트에서 AI를 어떻게 활용했는지 외부인이 5분 안에 파악할 수 있도록, 6대 키워드(일관성·원칙·모호함 제거·자동화·검증 가능·유지보수) 중심으로 방법론을 기록한다.

**갱신 규칙**:
- 새 패턴·도구는 먼저 `ai/decisions/`에 ADR로 기록 → retro에서 효과 검증 → 검증되면 본 문서에 챕터로 승격
- 본 문서는 사실(fact)이 아닌 *현재 시점의 약속(commitment)*. 시계열로만 비교

---

## 챕터 1. 명세 주도 개발 (SDD)

**한 줄**: 코드가 명세를 따른다. *Brainstorm → Plan → Implement → Commit* 4단계를 거치며, **Ambiguity Score**가 임계값(모호함 ≤ 0.2)을 통과해야 코드에 진입한다.

다룰 내용:
- Ambiguity Score 채점 방식과 진입 기준
- Plan mode 진입 조건과 우회 기준 (1파일 ≤ 10줄 단순 수정 등)
- AskUserQuestion으로 가정을 명시화

---

## 챕터 2. 영구 컨텍스트 설계 (CLAUDE.md · Skills)

**한 줄**: 짧고 명확하게. 도메인 지식은 Skills로 분리해 항상 로드되지 않게 한다. CLAUDE.md는 코드처럼 prune·review한다.

다룰 내용:
- CLAUDE.md 포함/배제 기준
- 4-Layer 위치 정의 (`~/.claude/` vs `cocalendar/` vs `ai_methodology.md` vs `ai/decisions/`)
- @path/to/file 임포트 활용
- Skills 작성 컨벤션

---

## 챕터 3. 자동화 레일 (Hooks)

**한 줄**: 권고는 CLAUDE.md, 강제는 Hooks. lint·typecheck·forbidden-path는 Hook으로 박는다.

다룰 내용:
- 결정적 vs 권고적 룰의 구분 원칙
- Hook 우선순위 (PreToolUse, PostToolUse)
- 우리 프로젝트의 Hook 인벤토리

---

## 챕터 4. 검증 가능한 작업 단위 (TDAD)

**한 줄**: 모든 작업은 검증 산출물(테스트·린트·타입체크·빌드)을 동반한다. Anthropic 공식 가이드의 "single highest-leverage thing".

다룰 내용:
- 검증 4계층 (테스트·린트·타입·빌드)
- TDAD: 소스-테스트 의존성 매핑
- 할루시네이션 방지 자가 검증 프롬프트
- UI/시각적 검증 (스크린샷 diff)

---

## 챕터 5. 서브에이전트와 컨텍스트 관리

**한 줄**: 메인 컨텍스트는 작게, 조사·검토는 격리된 서브에이전트로. `/clear`·`/compact`·`/rewind`를 적극 사용한다.

다룰 내용:
- 5종 Multi-Agent 패턴 중 우리가 채택한 것
- Writer/Reviewer 분리
- 세션 명명 규칙 (`/rename`)
- Compaction 트리거

---

## 챕터 6. 토큰 효율과 비용 관리

**한 줄**: Prompt caching, JIT 컨텍스트, model routing을 조합한다. Context는 finite resource임을 잊지 않는다.

다룰 내용:
- 캐시 히트율 모니터링
- 작업 유형별 모델 선택 기준
- CLAUDE.md 토큰 사이즈 budget

---

## 챕터 7. AI 사용 기록 (Decision Log · Session Journal · Metrics)

**한 줄**: ADR형 의사결정 로그, milestone별 세션 저널, 시계열 지표 표 — 세 가지 형식으로 흔적을 남긴다.

다룰 내용:
- 세 형식의 역할 구분과 템플릿
- 측정 가능 지표 목록 (수치화 OK / NG 구분)
- 자기 시계열 비교 원칙

---

## 챕터 8. AI 전략 검토 사이클 (Retro)

**한 줄**: 4-Layer 갱신 사이클 + 주 1회 Keep/Drop/Try 회고. retro 결과만 L3 본 문서에 반영된다.

다룰 내용:
- 4-Layer 표 (L1 `~/.claude/` ~ L4 `ai/decisions/`)
- Retro 트리거 (정기 + 트리거 기반)
- 회고록 템플릿

---

## 챕터 9. 실패 모드와 회피

**한 줄**: Kitchen sink session, 정정의 늪, over-specified CLAUDE.md, scope creep, specification drift — 6대 안티 패턴을 인식 즉시 차단한다.

다룰 내용:
- 각 실패 모드의 증상과 1차 대응
- Post-run audit 절차 (`git diff HEAD --stat`로 scope 점수화)

---

## 챕터 10. 도구 채택 결정

**한 줄**: Superpowers는 전체 채택, Ouroboros는 Ambiguity Score 개념만 차용. 채택 근거는 ADR-0001 참조.

다룰 내용:
- Superpowers 7단계와 우리 챕터 1~5의 매핑
- 도입 시점·스코프 통제 (cocalendar/.claude/skills/ 프로젝트-로컬)
- Ambiguity Score 변형 사용
- 향후 검토 후보 도구 목록

---

## 부록 — 빠른 참조

- 사전 조사 노트: `ai/research/research-notes.md`
- 채택 결정 로그: `ai/decisions/`
- 세션 저널: `ai/journals/`
- 지표 추이: `ai/metrics.md`
- 회고록: `ai/retros/`
- 템플릿: `ai/templates/`
