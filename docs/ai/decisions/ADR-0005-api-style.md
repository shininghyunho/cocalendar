# ADR-0005: API 스타일 — REST 채택

- **Date**: 2026-05-19
- **Decider**: shininghyunho
- **Related**: `docs/PRD.md` §5, `docs/PAGES.md`, `docs/proposal.md` (Todo: OpenAPI 스펙), ADR-0004

---

## Context

cocalendar 백엔드(Kotlin + Spring Boot, ADR-0004)가 Next.js 프론트엔드에 데이터를 제공하는 방식을 결정해야 한다. 주요 API 패턴 후보는 REST와 GraphQL이다.

프로젝트 데이터 요구 특성:
- 클라이언트: Next.js 웹 단일
- 페이지별 데이터 요구가 `docs/PAGES.md`에 명확히 정의되어 있음 (6개 페이지, 각 페이지가 소비하는 리소스가 고정적)
- 도메인 관계: 채널 → 일정, 사용자 → 구독 → 채널. 그래프 깊이 2단계 수준
- 읽기 중심: Guest 캘린더 조회·채널 탐색이 핵심 트래픽. 쓰기(구독·일정 등록)는 빈도 낮음
- `proposal.md` Todo에 "API 설계 (OpenAPI 스펙)"이 명시 — REST를 전제한 산출물 계획

API 스타일을 확정해야 Spring 컨트롤러·DTO 설계를 시작할 수 있다.

---

## Decision Drivers

1. **도메인 데이터 요구 단순성** — 페이지별 데이터 요구가 PAGES.md에 고정적으로 정의되어 있고, 도메인 관계 깊이가 얕다. over-fetching·under-fetching이 구조적 문제로 발생하는 조건(동적 쿼리, 깊은 그래프)이 없음
2. **읽기 캐싱 가능성** — PRD §5 p95 200ms 목표 달성을 위해 공개 데이터(Guest 상위 채널 일정)에 HTTP 캐싱이 필요. Cache-Control·ETag는 REST + GET 요청에서 네이티브하게 동작
3. **Spring 생태계 통합 비용** — Spring Web MVC는 REST의 1급 지원. springdoc-openapi로 OpenAPI 문서 자동화 가능. GraphQL은 spring-graphql 추가 및 스키마·resolver 별도 설계 필요
4. **1인 개발 복잡도** — GraphQL은 스키마 설계·resolver 구현·N+1 문제(DataLoader 패턴) 해결이 REST 대비 추가 작업. 솔로 개발에서 이 비용이 V1 완성 속도에 직접 영향

---

## Options Considered

| 기준 | REST | GraphQL |
|---|:---:|:---:|
| 도메인 데이터 요구 단순성 | ✅ | ⚠️ |
| 읽기 캐싱 가능성 | ✅ | ⚠️ |
| Spring 생태계 통합 비용 | ✅ | ⚠️ |
| 1인 개발 복잡도 | ✅ | ⚠️ |

**REST**
- 장점: 리소스 중심 모델링이 채널·일정·구독 도메인에 자연스럽게 맞음. HTTP 캐싱 네이티브 지원. Spring Web MVC + springdoc-openapi 조합으로 컨트롤러 작성 즉시 API 문서 자동화. 페이지별 고정 데이터 요구를 전용 엔드포인트로 명확히 표현
- 단점: 클라이언트 요구가 다양해지면 전용 엔드포인트가 늘어날 수 있음. 단, 단일 웹 클라이언트인 V1에서는 해당 없음

**GraphQL**
- 장점: 클라이언트가 필요한 필드만 요청 가능. 여러 리소스를 한 요청으로 묶어 조회 (캘린더 + 채널 필터 동시)
- 단점: 페이지별 데이터 요구가 이미 PAGES.md에 고정 정의되어 있어 유연한 쿼리의 이점이 발현되지 않음. POST 중심이라 HTTP 캐싱 적용 어려움(p95 목표 달성에 불리). spring-graphql 설정 + 스키마 설계 + DataLoader 구현이 1인 개발 초기 부담. 단일 클라이언트 프로젝트에서 GraphQL이 가장 빛나는 조건(다수 클라이언트, 동적 쿼리)이 충족되지 않음

---

## Decision

**선택: REST**

- Driver 1(단순성): 채널·일정·구독 도메인은 자원 중심 모델링에 자연스럽게 대응. `GET /channels`, `GET /channels/{id}/events`, `POST /subscriptions` 같은 URI 설계가 도메인을 명확히 표현
- Driver 2(캐싱): `GET /events?channelIds=...&from=...&to=...` 형태의 일정 조회에 `Cache-Control: public, max-age=60` 적용으로 Guest 트래픽의 DB 부하 감소 및 p95 목표 달성 기여
- Driver 3(통합 비용): Spring Web MVC + springdoc-openapi 조합으로 proposal.md가 요구한 OpenAPI 스펙 산출물을 자동 생성. 별도 스키마 파일 관리 불필요
- Driver 4(개발 속도): REST는 컨트롤러-서비스-레포지토리 계층 설계가 명확해 1인 개발에서 추가 학습 비용 없이 V1 완성에 집중 가능

탈락 이유:
- **GraphQL 탈락**: Driver 1~4 모두 REST 대비 약함. 특히 단일 웹 클라이언트 + 고정 데이터 요구 조건에서 GraphQL의 핵심 장점(유연한 쿼리)이 발현되지 않으며, DataLoader 설계 비용이 1인 V1 완성에 불필요한 부담

---

## Consequences

**얻은 것**
- HTTP 캐싱으로 공개 데이터(Guest 캘린더 조회) 응답 속도 개선 경로 확보
- springdoc-openapi로 OpenAPI 문서 자동화 → proposal.md Todo 항목 자동 충족
- 컨트롤러-서비스-레포지토리 계층이 명확해 AI 협업 시 책임 경계가 분명

**감수한 것 (Known Trade-offs)**
- V2 이후 모바일 클라이언트나 써드파티 연동이 추가될 경우 GraphQL 도입 또는 BFF 패턴 재검토 필요
- 클라이언트 요구가 다양해지면 전용 엔드포인트 증가 가능 — 그 시점에 aggregate 엔드포인트 또는 GraphQL 마이그레이션 검토

**모니터링 지점**
- V1 완성 후 클라이언트 요청 패턴을 분석해 over-fetching이 실제 문제가 되는지 확인
- Guest 일정 조회 캐싱 적용 후 실제 p95 응답 시간 측정

---

## References

- [Spring Web MVC](https://docs.spring.io/spring-framework/reference/web/webmvc.html)
- [springdoc-openapi](https://springdoc.org/)
