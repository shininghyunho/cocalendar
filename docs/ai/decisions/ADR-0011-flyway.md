# ADR-0011: DB 마이그레이션 — Flyway 채택

- **Date**: 2026-05-19
- **Decider**: shininghyunho
- **Related**: ADR-0004 (백엔드 스택), ADR-0006 (PostgreSQL), `docs/DB.md`

---

## Context

cocalendar는 구현 진행 중 스키마 변경이 잦을 것으로 예상된다. 컬럼 추가·제약 변경·인덱스 조정이 발생할 때마다 DB 상태를 코드와 일치시킬 도구가 필요하다.

관리하지 않으면 생기는 문제:
- 로컬·스테이징·prod DB 스키마가 서로 달라짐
- 팀(또는 AI 에이전트)이 현재 스키마 상태를 추측해야 함
- 배포 시 수동 DDL 실행이 필요해 휴먼 에러 위험

---

## Decision Drivers

1. **스키마 이력 추적** — 언제 어떤 변경이 있었는지 파악할 수 있어야 함. 스키마도 코드처럼 git으로 관리되어야 함
2. **Spring Boot 통합** — 애플리케이션 시작 시 자동 마이그레이션. 별도 실행 단계 없이 배포 가능해야 함
3. **로컬·테스트 seed 분리** — 데모용 seed 데이터가 prod에 올라가지 않아야 함. 환경별 제어가 필요
4. **1인 운영 단순성** — 외부 서비스 의존 없이 단일 JAR 안에서 동작해야 함

---

## Options Considered

| 기준 | 수동 DDL | Liquibase | Flyway |
|---|:---:|:---:|:---:|
| 스키마 이력 추적 | ❌ | ✅ | ✅ |
| Spring Boot 자동 통합 | ❌ | ✅ | ✅ |
| 로컬·테스트 seed 분리 | ❌ | ✅ | ✅ |
| 1인 운영 단순성 | ✅ | ⚠️ | ✅ |

**수동 DDL**
- 장점: 도구 학습 비용 없음
- 단점: 스키마 이력이 없고, 환경 간 동기화를 사람이 직접 관리해야 함. Driver 1·2·3 모두 미충족

**Liquibase**
- 장점: XML·YAML·SQL 다중 포맷 지원, 롤백 기능 내장
- 단점: XML/YAML 포맷이 SQL 직접 작성보다 복잡. 설정 레이어가 많아 1인 운영에서 불필요한 오버헤드

**Flyway**
- 장점: SQL 파일에 버전 번호(`V1__`, `V2__`)를 붙이는 것만으로 동작. `spring-boot-starter`에 자동 구성 포함. 마이그레이션 경로를 여러 개 지정할 수 있어 seed 분리 가능 (`classpath:db/migration` + `classpath:db/seed`)
- 단점: 한 번 실행된 파일을 수정하면 체크섬 불일치로 실행 중단됨 → 변경은 반드시 새 버전 파일로 추가해야 함

---

## Decision

**선택: Flyway**

- Driver 1(이력 추적): 버전 파일이 곧 스키마 이력. git 커밋과 1:1 대응 가능
- Driver 2(Spring Boot 통합): `spring-boot-starter-flyway` 의존성 추가만으로 애플리케이션 시작 시 자동 마이그레이션 실행
- Driver 3(seed 분리): `spring.flyway.locations`를 Spring profile로 제어해 prod에는 `db/migration`만, local·test에는 `db/migration,db/seed` 적용
- Driver 4(단순성): SQL 파일 이름 규칙만 알면 사용 가능. 외부 서비스·별도 CLI 불필요

탈락 이유:
- **수동 DDL 탈락**: 스키마 이력·환경 동기화 문제를 해결하지 못함
- **Liquibase 탈락**: Driver 4 미충족. SQL 외 포맷 지원이 이 프로젝트에서는 불필요한 복잡성

---

## Consequences

**얻은 것**
- 스키마 변경이 SQL 파일로 git에 기록되어 이력 추적 가능
- 배포 시 별도 DDL 실행 단계 불필요 — 앱 시작 시 자동 적용
- Spring profile 기반 seed 분리로 prod 데이터 오염 방지

**감수한 것 (Known Trade-offs)**
- 한 번 실행된 마이그레이션 파일은 수정 불가 — 변경은 새 버전 파일로만 추가 가능
- 잘못된 마이그레이션을 되돌리려면 수동 개입 필요 (Flyway Community 버전은 undo 미지원)

---

## References

- [Flyway — Spring Boot integration](https://docs.spring.io/spring-boot/docs/current/reference/html/howto.html#howto.data-initialization.migration-tool.flyway)
- [Flyway — Versioned Migrations](https://documentation.red-gate.com/flyway/flyway-concepts/migrations)
