# ADR-0006: 데이터베이스 — PostgreSQL 채택

- **Date**: 2026-05-19
- **Decider**: shininghyunho
- **Related**: `docs/PRD.md` §4·5, `docs/PAGES.md` (`/explore` 채널 검색), ADR-0004, ADR-0005

---

## Context

cocalendar 백엔드(Kotlin + Spring Boot)가 영속성 레이어로 사용할 RDBMS를 결정해야 한다.

프로젝트 데이터 특성:
- **핵심 쿼리**: 구독 채널의 특정 기간 일정 통합 조회 (`start_time`, `end_time` 범위 필터링). 이것이 서비스의 가장 빈번한 쿼리
- **채널 검색** (P1): `/explore` 페이지에서 채널명 키워드 검색
- **관계 구조**: 사용자 ↔ 구독 ↔ 채널 ↔ 일정. 깊이 얕은 관계형 도메인

배포 제약 (PRD §5):
- Docker 컨테이너 패키징
- PaaS(Render 또는 Fly.io) 운영

DB를 확정해야 JPA Entity 설계·인덱스 전략·마이그레이션 도구(Flyway) 설정을 시작할 수 있다.

---

## Decision Drivers

1. **캘린더 도메인 시간 쿼리 지원** — 일정 범위 조회(`start_time ≥ ?` AND `end_time ≤ ?`)가 서비스의 핵심 쿼리. 날짜·시간 타입, 함수, 인덱스 전략의 풍부함이 p95 200ms 목표(PRD §5)에 직접 영향
2. **채널 검색 내장 지원** — P1 채널 검색은 외부 검색 엔진(Elasticsearch) 없이 DB 단에서 처리해야 1인 운영 복잡도를 낮출 수 있음. 한국어 채널명 검색 품질이 기준
3. **PaaS 무료 플랜 호환성** — Render·Fly.io의 무료 managed DB 지원 여부. 미지원 시 별도 셀프 호스팅이 필요해 1인 운영 부담 증가
4. **Spring Data JPA 통합** — Kotlin + Spring Boot 스택(ADR-0004)과의 통합 비용. 방언(Dialect), 마이그레이션 도구 지원 수준

---

## Options Considered

| 기준 | MySQL | PostgreSQL |
|---|:---:|:---:|
| 캘린더 시간 쿼리 지원 | ⚠️ | ✅ |
| 채널 검색 내장 지원 | ⚠️ | ✅ |
| PaaS 무료 플랜 호환성 | ❌ | ✅ |
| Spring Data JPA 통합 | ✅ | ✅ |

**MySQL**
- 장점: 범용 RDBMS. Spring Data JPA + Flyway 통합 문제 없음
- 단점: Render·Fly.io 무료 managed DB 미제공 → 셀프 호스팅 또는 유료 플랜 필요. `FULLTEXT` 인덱스가 한국어 형태소 분석을 기본 지원하지 않아 채널 검색 품질이 낮음. `DATETIME` 타입은 있으나 `tstzrange`·`AT TIME ZONE` 같은 시간대 인식 범위 연산이 없음

**PostgreSQL**
- 장점: `timestamptz`로 시간대 인식 일정 저장. `date_trunc`·`generate_series`로 월간 캘린더 집계 쿼리 간결화 가능. `tsvector`/`tsquery` 내장 풀텍스트 검색 + `pg_trgm` 확장으로 채널명 부분 문자열 검색 지원. Render·Fly.io 모두 PostgreSQL 무료 managed DB 제공. Supabase 등 PostgreSQL 전용 PaaS 선택지도 추가
- 단점: `timestamptz` ↔ `LocalDateTime`/`ZonedDateTime` 매핑 명시 필요. `pg_trgm` 사용 시 확장 활성화(`CREATE EXTENSION pg_trgm`) Flyway 마이그레이션 스크립트 필요

---

## Decision

**선택: PostgreSQL**

- Driver 1(시간 쿼리): `timestamptz` 컬럼 + GiST 인덱스로 범위 쿼리 성능 확보. `date_trunc('month', start_time)`으로 월간 집계를 DB 단에서 처리 → 애플리케이션 레이어 부담 감소. p95 200ms 목표 달성 경로 명확
- Driver 2(채널 검색): `pg_trgm` 확장으로 외부 검색 엔진 없이 채널명 부분 일치 검색 구현. P1 기능을 DB 설정만으로 해결해 1인 운영 스택 단순화
- Driver 3(PaaS): Render PostgreSQL 무료 플랜(1GB)이 V1 데모 데이터를 수용. PaaS 선택지가 MySQL 대비 넓어 배포 유연성 확보
- Driver 4(JPA): `spring.jpa.database-platform=PostgreSQLDialect` 설정 + Flyway 공식 지원으로 Java/MySQL 조합과 동등한 통합 품질

탈락 이유:
- **MySQL 탈락**: Driver 3 미충족(Render·Fly.io 무료 managed DB 없음)이 1인 운영 비용을 즉시 증가시킴. Driver 1·2도 PostgreSQL 대비 약해 도메인 적합성 낮음

---

## Consequences

**얻은 것**
- `timestamptz` + GiST 인덱스로 핵심 쿼리(기간별 일정 조회) 성능 기반 확보
- `pg_trgm`으로 P1 채널 검색을 외부 의존 없이 구현 가능
- Render·Fly.io 무료 managed DB로 V1 배포 비용 0원

**감수한 것 (Known Trade-offs)**
- JPA Entity에서 `timestamptz` ↔ `ZonedDateTime` 매핑을 명시해야 함 (`@Column(columnDefinition = "timestamptz")`)
- `pg_trgm` 사용 시 Flyway 초기 마이그레이션에 `CREATE EXTENSION IF NOT EXISTS pg_trgm` 추가 필요
- Render 무료 PostgreSQL은 90일 비활성 시 삭제 — 데모 운영 중 주기적 ping 필요

**모니터링 지점**
- 기간별 일정 조회 쿼리의 실행 계획(`EXPLAIN ANALYZE`)으로 인덱스가 실제 사용되는지 확인
- 채널 수 증가 시 `pg_trgm` 인덱스 성능이 충분한지 검토. 부족하면 Meilisearch 도입 검토

---

## References

- [PostgreSQL Date/Time Types](https://www.postgresql.org/docs/current/datatype-datetime.html)
- [pg_trgm](https://www.postgresql.org/docs/current/pgtrgm.html)
- [Render PostgreSQL](https://render.com/docs/databases)
- [Flyway PostgreSQL support](https://documentation.red-gate.com/fd/postgresql-184127604.html)
