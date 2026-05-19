# ADR-0004: 백엔드 스택 — Kotlin + Spring Boot 채택

- **Date**: 2026-05-19
- **Decider**: shininghyunho
- **Related**: `docs/PRD.md` §3~5, `docs/proposal.md`

---

## Context

cocalendar V1 백엔드는 다음 기능을 구현해야 한다.

- **인증**: OAuth 2.0 (Google, Kakao) — 복수 프로바이더를 공통 인터페이스로
- **역할 기반 접근제어**: Guest·Member·Channel Owner·Admin 4개 역할, 엔드포인트별 권한 분기
- **구독 집계**: Member별 구독 채널 일정을 통합 조회 (시간 범위 필터링)
- **이메일 알림** (P1): 구독 채널 신규 일정 등록 시 알림 발송

프로젝트 자원·제약:
- 개발자 1인, AI 협업
- Docker 패키징 + PaaS(Render/Fly.io) 배포
- API 응답 p95 200ms 이내 (단순 CRUD 기준, PRD §5)
- V1 범위를 빠르게 완성해야 하는 솔로 개발 프로젝트

백엔드 스택을 확정하지 않으면 패키지 구조·빌드 도구·테스트 스택 등 후속 ADR을 시작할 수 없다.

---

## Decision Drivers

1. **P0 기능 out-of-the-box 지원** — OAuth 멀티 프로바이더, 역할 기반 접근제어, 트랜잭션, 이메일 알림을 프레임워크 수준에서 얼마나 지원하는가. 직접 구현 비중이 늘수록 1인 프로젝트 리스크 증가
2. **타입 안전성·도메인 표현력** — 4개 역할과 채널·구독·일정 도메인 모델을 명확히 표현하고, 런타임 오류(NPE 등)를 컴파일 타임에 차단할 수 있는가
3. **솔로 개발 속도** — 1인이 V1 P0를 완성하기까지 필요한 설정·보일러플레이트 비용. 생태계 성숙도(문서·StackOverflow·예제)가 막힘 없이 진행할 수 있는가를 결정
4. **배포·운영 비용** — Docker 이미지 크기, 메모리 사용량, PaaS 무료 플랜 제약 (Render free tier: 512MB RAM, cold start)

---

## Options Considered

| 기준 | Java + Spring Boot | Kotlin + Spring Boot | Node.js + NestJS |
|---|:---:|:---:|:---:|
| P0 기능 지원 | ✅ | ✅ | ⚠️ |
| 타입 안전성·도메인 표현력 | ⚠️ | ✅ | ⚠️ |
| 솔로 개발 속도 | ✅ | ✅ | ⚠️ |
| 배포·운영 비용 | ⚠️ | ⚠️ | ✅ |

**Java + Spring Boot**
- 장점: P0 기능(Spring Security OAuth2, Spring Data JPA, Spring Mail) 모두 지원. 레퍼런스 가장 풍부
- 단점: null 안전성 없음 — 4개 역할 분기·구독 집계 로직에서 NPE 위험이 상시 존재. 도메인 모델 표현에 불필요한 보일러플레이트(getter/setter/equals/hashCode) 누적

**Kotlin + Spring Boot**
- 장점: Spring Security·Data JPA·Mail 동일하게 지원(JVM 호환). null-safety로 역할 분기·집계 로직의 NPE를 컴파일 타임 차단. `data class`로 도메인 모델 간결화. 확장 함수로 도메인 로직을 응집력 있게 표현 가능. `kotlin-jpa`·`kotlin-spring` 플러그인으로 JPA·Spring 프록시 호환 해결
- 단점: `kotlin-jpa`/`kotlin-spring` Gradle 플러그인 초기 설정 필요. JVM 기동 시간·메모리는 Java와 동일 수준

**Node.js + NestJS**
- 장점: 런타임 메모리·기동 시간이 JVM 대비 유리 → cold start 문제 완화
- 단점: OAuth 멀티 프로바이더·역할 기반 접근제어를 Spring Security 수준으로 지원하는 라이브러리 부재 → 직접 구현 비중 증가. TypeScript의 타입 안전성은 런타임 보장 없음 (컴파일 후 JS). 1인 개발에서 설정 비용 높음

---

## Decision

**선택: Kotlin + Spring Boot**

- Driver 1(P0 기능): Spring Security OAuth2 Client·Spring Data JPA·Spring Mail이 V1 P0 요구사항 전부를 out-of-the-box로 커버. 직접 구현 범위가 최소화되어 1인 개발 리스크 낮춤
- Driver 2(타입 안전성): null-safety가 역할 분기(4개 역할)와 구독 집계 로직에서 컴파일 타임 오류 차단. `data class`가 채널·이벤트·구독 도메인 모델을 간결하고 명확하게 표현
- Driver 3(솔로 개발 속도): Java 기반 Spring 레퍼런스가 Kotlin에서도 그대로 적용 가능 → 1인 개발에서 막힘 없이 진행. 초기 플러그인 설정 비용은 1회성
- Driver 4(배포·운영): JVM cold start는 Render free tier에서 단점이나, Spring Boot 3.x GraalVM native image 또는 JVM 튜닝으로 완화 가능 (Node.js 대비 차이를 감수할 수준)

탈락 이유:
- **Java + Spring Boot 탈락**: Driver 2 미충족. null 안전성 없이 역할 분기·복합 쿼리 로직을 관리하는 부담이 Kotlin 전환 비용보다 크다
- **Node.js + NestJS 탈락**: Driver 1 미충족. OAuth 멀티 프로바이더·역할 접근제어 직접 구현 비중이 높아 1인 개발 속도·안정성 모두 저하

---

## Consequences

**얻은 것**
- Spring 생태계(Security, Data JPA, Mail, Validation) 그대로 활용
- null-safety·data class로 도메인 모델의 런타임 오류 사전 차단
- JVM 성숙 생태계 — 막히는 지점마다 풍부한 레퍼런스

**감수한 것 (Known Trade-offs)**
- `kotlin-jpa`, `kotlin-spring` Gradle 플러그인 초기 설정 필요 (`allopen`, `no-arg` 설정)
- JVM cold start: Render free tier에서 첫 요청 지연 발생. 완화 방안: keep-alive ping 또는 GraalVM native image (V1 이후 검토)
- JPA Entity에서 `data class` 사용 불가 (equals/hashCode 문제) — 일반 `class` + 필요한 메서드만 명시

**모니터링 지점**
- cold start 지연이 데모·포트폴리오 리뷰에 영향을 주면 keep-alive 전략 도입 검토
- Kotlin 관용구(scope function, extension function) 사용 패턴이 일관된지 첫 PR에서 확인

---

## References

- [Spring Boot Kotlin Support](https://docs.spring.io/spring-boot/reference/features/kotlin.html)
- [Kotlin for Server Side](https://kotlinlang.org/docs/server-overview.html)
- [kotlin-jpa plugin](https://kotlinlang.org/docs/no-arg-plugin.html#jpa-support)
