# ERD

> **역할**: 도메인 Entity 관계 설계 — DB 스키마(DDL)와 JPA Entity 구현의 기준 문서
> **대상**: AI 에이전트, 개발자
> **갱신 시점**: 엔티티·관계·컬럼 변경 시

---

## Entity 관계 다이어그램

```mermaid
erDiagram
  users ||--o{ channels : owns
  users ||--o{ subscriptions : has
  channels ||--o{ subscriptions : receives
  channels ||--o{ events : contains
```

---

## 테이블 명세

### users

| 컬럼 | 타입 | 제약 | 설명 |
|---|---|---|---|
| id | BIGSERIAL | PK | |
| email | VARCHAR(255) | NULL | provider에 따라 nullable (Kakao 이메일 미제공 가능) |
| nickname | VARCHAR(100) | NOT NULL | |
| profile_image_url | VARCHAR(500) | NULL | |
| role | VARCHAR(20) | NOT NULL, DEFAULT 'MEMBER' | `MEMBER` / `ADMIN` |
| oauth_provider | VARCHAR(20) | NOT NULL | `GOOGLE` / `KAKAO` |
| oauth_provider_id | VARCHAR(255) | NOT NULL | provider 발급 고유 ID |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |

**제약**
- UNIQUE (`oauth_provider`, `oauth_provider_id`) — 동일 provider 계정 중복 가입 방지

---

### channels

| 컬럼 | 타입 | 제약 | 설명 |
|---|---|---|---|
| id | BIGSERIAL | PK | |
| owner_id | BIGINT | NOT NULL, FK → users.id | Channel Owner. 삭제 정책: RESTRICT |
| name | VARCHAR(100) | NOT NULL | |
| description | TEXT | NULL | |
| color | VARCHAR(7) | NOT NULL | hex 색상 코드 (`#rrggbb`) |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |

---

### events

| 컬럼 | 타입 | 제약 | 설명 |
|---|---|---|---|
| id | BIGSERIAL | PK | |
| channel_id | BIGINT | NOT NULL, FK → channels.id | 삭제 정책: CASCADE |
| title | VARCHAR(255) | NOT NULL | |
| description | TEXT | NULL | |
| start_time | TIMESTAMPTZ | NOT NULL | |
| end_time | TIMESTAMPTZ | NOT NULL | |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | |

**제약**
- CHECK (`end_time > start_time`)

---

### subscriptions

| 컬럼 | 타입 | 제약 | 설명 |
|---|---|---|---|
| id | BIGSERIAL | PK | |
| user_id | BIGINT | NOT NULL, FK → users.id | 삭제 정책: CASCADE |
| channel_id | BIGINT | NOT NULL, FK → channels.id | 삭제 정책: CASCADE |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | 구독 시점 |

**제약**
- UNIQUE (`user_id`, `channel_id`) — 중복 구독 방지

---

## 인덱스 전략

UNIQUE/PK 제약이 자동 생성하는 인덱스는 별도 추가하지 않는다.

### 추가 인덱스

#### 1. events(channel_id, start_time, end_time) — B-Tree

**대상 쿼리** — 캘린더 메인의 월간 일정 로드 (서비스 최빈 쿼리)
```sql
SELECT * FROM events
WHERE channel_id IN (?, ?, ...)
  AND start_time < :rangeEnd
  AND end_time > :rangeStart
```

- **Before**: events 전체 Seq Scan
- **After**: channel_id 필터 후 시간 범위 narrowing → Index Scan
- **Side effect**: 일정 INSERT/UPDATE/DELETE 시 인덱스 갱신 1회 추가. Channel Owner만 쓰기 가능하여 빈도 낮음 — 허용.

---

#### 2. subscriptions(channel_id) — B-Tree

**대상 쿼리** — `/explore` 채널 카드의 구독자 수 표시
```sql
SELECT COUNT(*) FROM subscriptions WHERE channel_id = ?
```

- **Before**: Seq Scan
- **After**: Index Scan
- **Side effect**: 구독/취소 시 인덱스 갱신 1회 추가. UNIQUE(`user_id`, `channel_id`) 인덱스는 `channel_id` prefix를 커버하지 못하므로 별도 추가 필요.

---

#### 3. channels(name) — GIN(`pg_trgm`)

**대상 쿼리** — `/explore` 채널명 부분 문자열 검색
```sql
SELECT * FROM channels WHERE name ILIKE '%keyword%'
```

- **Before**: `LIKE '%...%'`는 B-Tree 미지원 → Seq Scan
- **After**: trigram 기반 부분 문자열 검색 → GIN Index Scan
- **Side effect**: 채널 INSERT/UPDATE 시 GIN 갱신 비용이 B-Tree보다 높음. 채널 생성·수정 빈도 낮아 허용 가능. `CREATE EXTENSION IF NOT EXISTS pg_trgm` Flyway 마이그레이션 필요 (ADR-0006).

---

### UNIQUE 제약으로 이미 커버되는 조회

별도 인덱스 추가 없음. UNIQUE 제약이 내부적으로 B-Tree 인덱스를 생성한다.

| 쿼리 | 커버하는 제약 |
|---|---|
| `WHERE user_id = ?` on subscriptions | UNIQUE(`user_id`, `channel_id`) — `user_id` prefix scan 가능 |
| `WHERE oauth_provider = ? AND oauth_provider_id = ?` on users | UNIQUE(`oauth_provider`, `oauth_provider_id`) |

---

## 설계 결정 요약

| 항목 | 결정 | 이유 |
|---|---|---|
| 역할 모델링 | `users.role` ENUM 컬럼 | V1 역할이 MEMBER/ADMIN 2가지로 단순. 별도 테이블은 과설계 |
| Channel Owner 판별 | `channels.owner_id` FK | 채널당 소유자 1명. 조인 없이 소유 여부 판별 가능 |
| 시간 타입 | TIMESTAMPTZ | 시간대 인식 저장 (ADR-0006). JPA 매핑: `ZonedDateTime` |
| 알림 테이블 | 제외 | P1 기능. 구현 단계에서 설계 |
| PK 전략 | BIGSERIAL | PostgreSQL 순차 자동 증가. 단순하고 인덱스 효율 좋음 |
