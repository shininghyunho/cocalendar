# ADR-0012: REST URL 컨벤션 — 혼합 전략 채택

- **Date**: 2026-05-19
- **Decider**: shininghyunho
- **Related**: ADR-0005 (REST 채택), `docs/API.md`

---

## Context

REST API를 설계할 때 URL에 행위(동사)를 포함할지 자원(명사)만 사용할지 기준이 필요하다.

엄격한 REST 원칙은 "URL은 자원을 표현하고 행위는 HTTP 메서드로 표현한다"를 요구한다. 그러나 OAuth 로그인·로그아웃처럼 프로토콜 자체가 행위 중심으로 설계된 흐름에 이 원칙을 적용하면 URL이 오히려 부자연스러워진다.

---

## Decision Drivers

1. **도메인 자원 명확성** — 채널·일정·구독처럼 CRUD 중심 자원은 URL이 자원을 명확히 표현해야 한다
2. **Auth 흐름 가독성** — OAuth 프로토콜은 Authorization·Callback 같은 행위 중심 단계로 구성된다. 이를 자원으로 억지 모델링하면 개발자 가독성이 떨어진다
3. **Spring Security 컨벤션 일치** — Spring Security OAuth2의 기본 엔드포인트(`/oauth2/authorization/{provider}`)가 유연한 컨벤션을 따르므로 커스텀 래핑도 동일 스타일이 일관성 있다

---

## Options Considered

**엄격한 REST**
- 로그인·로그아웃을 세션 자원의 생성·삭제로 모델링
  - `POST /sessions` → 로그인
  - `DELETE /sessions/me` → 로그아웃
  - `GET /oauth/google/authorization` → OAuth 시작
- 장점: URL 규칙이 일관됨
- 단점: OAuth 흐름이 프로토콜 의도와 어긋나 가독성 저하. Spring Security 기본 컨벤션과 불일치

**유연한 REST**
- 모든 엔드포인트에 행위 표현 허용
- 장점: 직관적
- 단점: 일관성 없이 남용되면 REST의 자원 중심 설계 이점이 사라짐

**혼합 전략**
- 도메인 자원(CRUD)은 엄격한 REST, Auth 흐름은 유연한 REST
- 장점: 각 영역에서 가장 자연스러운 방식을 선택. Spring Security 컨벤션과 일치
- 단점: "어느 쪽을 따를지" 기준을 명시해야 혼란을 막을 수 있음

---

## Decision

**선택: 혼합 전략**

### 규칙

**도메인 자원 — 엄격한 REST**

`HTTP 메서드 + 복수 명사 자원` 형태를 따른다.

```
GET    /channels              → 채널 목록
POST   /channels              → 채널 생성
GET    /channels/{id}         → 채널 상세
GET    /channels/{id}/events  → 채널 일정 목록
POST   /channels/{id}/events  → 일정 등록
POST   /subscriptions         → 구독
DELETE /subscriptions/{channelId} → 구독 취소
GET    /users/me              → 내 정보
```

**Auth 흐름 — 유연한 REST**

OAuth 프로토콜 단계와 로그아웃처럼 행위가 본질인 엔드포인트는 `/auth` 접두어 아래 동사 표현을 허용한다.

```
GET  /auth/google              → Google OAuth 시작 (인가 URL로 redirect)
GET  /auth/google/callback     → Google OAuth 콜백
GET  /auth/kakao               → Kakao OAuth 시작
GET  /auth/kakao/callback      → Kakao OAuth 콜백
POST /auth/logout              → 로그아웃
```

**Admin 전용 — 접두어 분리**

Admin 전용 엔드포인트는 `/admin` 접두어로 분리한다. 내부는 도메인 자원 규칙을 따른다.

```
POST   /admin/channels/{id}/events  → 타 채널 일정 삽입
DELETE /admin/events/{id}           → 일정 삭제
```

---

## Consequences

**얻은 것**
- 도메인 자원은 예측 가능한 URL 구조 유지
- Auth 흐름은 OAuth 프로토콜 및 Spring Security 컨벤션과 자연스럽게 일치
- `/auth`, `/admin` 접두어로 그룹 경계가 명확해 권한 제어 적용이 용이

**감수한 것 (Known Trade-offs)**
- "언제 행위 표현을 허용하는가"의 기준을 이 ADR로 명시해야 한다. 기준 없이 확장하면 일관성이 무너짐
- 새 엔드포인트 추가 시 도메인 자원인지 프로토콜 흐름인지 판단이 필요

---

## References

- [REST API Design — Roy Fielding's dissertation](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm)
- [Spring Security OAuth2 — Authorization endpoint](https://docs.spring.io/spring-security/reference/servlet/oauth2/login/core.html)
