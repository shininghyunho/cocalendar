# AI 에이전트를 위한 PRD 작성 가이드

> **역할**: 리서치 노트 — PRD를 어떻게 써야 하는지 원칙·템플릿·출처를 정리한 참고 문서  
> **대상**: 개발자 (PRD 작성 시 참고), AI가 PRD 초안 작성 시 가이드라인으로 참고 가능  
> **갱신 시점**: PRD 작성 방법론이 바뀌거나 새로운 모범 사례가 발견될 때

## 개요

PRD(Product Requirements Document)는 "무엇을, 왜 만드는가"를 정의하는 문서다. AI 코딩 에이전트(Claude Code 등)가 PRD를 직접 읽고 코드를 생성하는 오늘날, PRD는 팀 정렬 도구를 넘어 **AI에게 주는 실행 명세서** 역할을 한다.

전통적인 PRD가 인간의 이해를 위해 전체 기능을 포괄적으로 서술한다면, AI용 PRD는 **의존성 순서대로 나열되고, 테스트 가능한 조건으로 명세된** 문서여야 한다.

---

## 왜 써야 하는가

PRD 없이 AI와 협업하면 현실적으로 다음이 발생한다:

- AI가 모호한 입력을 받아 엉뚱한 코드를 생성 ("직관적인 UI"는 AI에게 아무 의미 없음)
- 명시되지 않은 기능을 AI가 알아서 추가 (예: 로그인 기능을 명시하지 않으면 추가해버림)
- 범위가 개발 중에 계속 바뀜 (Scope Creep)
- "이건 왜 만든 거지?"라는 질문이 나중에 나옴

---

## 핵심 원칙

### 1. What, not How

PRD는 무엇을 만드는지를 정의하고, 어떻게 만드는지는 다루지 않는다. 기술 스택·데이터 모델·API 설계는 아키텍처 설계 단계의 산출물이지 PRD의 내용이 아니다.

### 2. 비목표(Non-goals)를 반드시 명시

"OAuth 로그인은 V1에서 제외한다"처럼 **하지 않을 것**을 명시하지 않으면 AI가 합리적 판단으로 추가해버린다. Non-goals는 In Scope만큼 중요하다.

### 3. Acceptance Criteria가 핵심

"빠른 응답", "직관적인 UI" 같은 표현은 AI에게 무의미하다. "로그인 성공 시 JWT 반환 (200 OK)", "잘못된 비밀번호 시 401 반환"처럼 **테스트 가능한 완료 조건**으로 써야 한다.

### 4. 명령의 저주(Curse of Instructions) 회피

LLM은 150~200개 지시사항을 초과하면 앞부분만 따르고 뒷부분을 무시하는 경향이 있다. PRD 하나에 모든 요구사항을 넣지 말고, **기능별·단계별로 분리**해 필요한 부분만 AI에 주입한다.

### 5. Living Document

PRD는 코드와 함께 Git으로 버전 관리한다. 설계·구현 중 발견된 변경을 반영해 지속적으로 갱신해야 AI가 일관된 컨텍스트를 유지한다.

---

## 필수 섹션

GitHub가 2,500개 이상의 agent 설정 파일을 분석한 결과, 효과적인 스펙이 공통으로 갖춘 6개 영역이 있다.

| 영역 | 내용 |
|---|---|
| **Commands** | 실행 커맨드 (`npm test`, `pytest -v` 등 플래그 포함) |
| **Testing** | 테스트 프레임워크, 파일 위치, 커버리지 기준 |
| **Project Structure** | 디렉토리별 역할 (`src/`, `tests/`, `docs/` 등) |
| **Code Style** | 네이밍 컨벤션, 포매팅 규칙, 실제 코드 예시 |
| **Git Workflow** | 브랜치 네이밍, 커밋 메시지 형식 |
| **Boundaries** | 절대 건드리면 안 되는 것, 확인이 필요한 것 |

> **cocalendar 참고:** Commands·Code Style·Git Workflow·Boundaries는 `CLAUDE.md`에 이미 있다. PRD에 중복 작성하지 않고 CLAUDE.md를 참조한다.

---

## PRD 최소 섹션 (pre-code 단계 기준)

아키텍처 설계 전 단계의 PRD에 포함할 것. Data Model·API Overview는 아키텍처 설계 단계에서 작성한다.

1. **Product Overview** — 한 문단, 무엇을 왜 만드는가
2. **Target Users & User Stories** — 사용자 역할과 `As a [role], I want [feature]` 형식
3. **Feature List** — In Scope (MVP P0/P1), **Out of Scope (Non-goals)** 명시
4. **Non-functional Requirements** — 성능 목표, 보안, 배포 제약 등
5. **Acceptance Criteria** — 각 핵심 기능의 테스트 가능한 완료 조건
6. **Open Questions** — 아직 결정 안 된 항목 명시 (AI가 임의로 채우지 않도록)

---

## 템플릿

```markdown
# [프로젝트명] PRD

## Overview
한 문단. 무엇을 왜 만드는가.

## Target Users

| Role | Description |
|------|-------------|
| Guest | 비로그인 사용자 |
| Member | 로그인한 일반 사용자 |

## User Stories
- As a Guest, I want to view subscribed channels' events so that I can check schedules without logging in.

## Feature List

### In Scope (MVP)
**P0 — 없으면 서비스 불가**
- [ ] 기능 A
- [ ] 기능 B

**P1 — 있어야 완성도 있음**
- [ ] 기능 C

### Out of Scope (Non-goals)
- 기능 D — V2에서 고려
- 기능 E — 이 프로젝트 범위 밖

## Non-functional Requirements
- **배포**: PaaS (Render 또는 Fly.io), Docker 컨테이너
- **성능**: API 응답 p95 200ms 이내
- **보안**: OAuth 2.0, HTTPS 필수, secrets 환경변수 관리

## Acceptance Criteria
- [ ] 로그인 성공 시 JWT 반환 (200 OK)
- [ ] 잘못된 비밀번호 시 401 반환
- [ ] 구독 채널 일정이 캘린더에 표시됨

## Open Questions
- [ ] DB: MySQL vs PostgreSQL (아키텍처 설계 단계에서 결정)
- [ ] 이메일 알림 서비스 선택 (SendGrid vs Resend)
```

---

## 참고 자료

- [How to write a good spec for AI agents — Addy Osmani](https://addyosmani.com/blog/good-spec/)
- [How to Write a Good Spec for AI Agents — O'Reilly](https://www.oreilly.com/radar/how-to-write-a-good-spec-for-ai-agents/)
- [Writing PRDs for AI Code Generation Tools in 2026 — ChatPRD](https://www.chatprd.ai/learn/prd-for-ai-codegen)
