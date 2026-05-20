# DB 스키마

> **역할**: PostgreSQL DDL 및 Flyway 마이그레이션 명세 — 실제 마이그레이션 파일의 기준 문서
> **대상**: AI 에이전트, 개발자
> **갱신 시점**: 테이블·컬럼·인덱스 변경 시

---

## Flyway 마이그레이션 구조

```
resources/db/
  migration/          ← 항상 실행 (prod 포함)
    V1__init_schema.sql
  seed/               ← local·test 프로파일에서만 실행
    V2__seed_data.sql
```

```yaml
# application.yml
spring:
  flyway:
    locations: classpath:db/migration

# application-local.yml
spring:
  flyway:
    locations: classpath:db/migration,classpath:db/seed
```

테스트에서 seed가 필요한 경우 `@ActiveProfiles("local")`을 사용한다.

---

## V1__init_schema.sql

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE users (
    id                BIGSERIAL    PRIMARY KEY,
    email             VARCHAR(255),
    nickname          VARCHAR(100) NOT NULL,
    profile_image_url VARCHAR(500),
    role              VARCHAR(20)  NOT NULL DEFAULT 'MEMBER',
    oauth_provider    VARCHAR(20)  NOT NULL,
    oauth_provider_id VARCHAR(255) NOT NULL,
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_oauth UNIQUE (oauth_provider, oauth_provider_id)
);

CREATE TABLE channels (
    id          BIGSERIAL    PRIMARY KEY,
    owner_id    BIGINT       NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    color       VARCHAR(7)   NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE events (
    id          BIGSERIAL    PRIMARY KEY,
    channel_id  BIGINT       NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    start_time  TIMESTAMPTZ  NOT NULL,
    end_time    TIMESTAMPTZ  NOT NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_events_time CHECK (end_time > start_time)
);

CREATE TABLE subscriptions (
    id         BIGSERIAL   PRIMARY KEY,
    user_id    BIGINT      NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    channel_id BIGINT      NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_subscriptions UNIQUE (user_id, channel_id)
);

-- 추가 인덱스 (UNIQUE/PK 자동 생성분 제외)
-- Before: 월간 일정 로드 시 events 전체 Seq Scan
-- After:  channel_id 필터 후 시간 범위 narrowing → Index Scan
-- Side effect: 일정 INSERT/UPDATE/DELETE 시 갱신 1회 추가 (Channel Owner 전용 쓰기, 빈도 낮음)
CREATE INDEX idx_events_channel_time ON events (channel_id, start_time, end_time);

-- Before: 구독자 수 집계 시 subscriptions 전체 Seq Scan
-- After:  channel_id 단독 Index Scan (UNIQUE(user_id, channel_id)는 이 prefix 미커버)
-- Side effect: 구독/취소 시 갱신 1회 추가 (허용)
CREATE INDEX idx_subscriptions_channel ON subscriptions (channel_id);

-- Before: LIKE '%keyword%' B-Tree 미지원 → Seq Scan
-- After:  trigram 기반 부분 문자열 검색 → GIN Index Scan
-- Side effect: 채널 INSERT/UPDATE 시 GIN 갱신 비용이 B-Tree보다 높음 (채널 수정 빈도 낮아 허용)
CREATE INDEX idx_channels_name_trgm ON channels USING GIN (name gin_trgm_ops);
```

---

## V2__seed_data.sql

데모용 시드 데이터. local·test 프로파일에서만 실행된다.

```sql
-- Admin
INSERT INTO users (email, nickname, role, oauth_provider, oauth_provider_id)
VALUES ('admin@cocalendar.dev', '관리자', 'ADMIN', 'GOOGLE', 'seed-admin-001');

-- Members
INSERT INTO users (email, nickname, role, oauth_provider, oauth_provider_id)
VALUES
    ('alice@example.com', '앨리스', 'MEMBER', 'GOOGLE', 'seed-member-001'),
    ('bob@example.com',   '밥',    'MEMBER', 'KAKAO',  'seed-member-002');

-- Channels (owner: Admin)
INSERT INTO channels (owner_id, name, description, color)
VALUES
    (1, '카카오 공식', '카카오 서비스 일정 채널', '#FFCD00'),
    (1, '네이버 개발자', '네이버 개발자 행사·컨퍼런스 일정', '#03C75A'),
    (1, '삼성 SDC', '삼성 개발자 컨퍼런스 일정', '#1428A0');

-- Events
INSERT INTO events (channel_id, title, start_time, end_time)
VALUES
    (1, '카카오 if 컨퍼런스 2026', '2026-06-10 09:00:00+09', '2026-06-10 18:00:00+09'),
    (1, '카카오 테크밋업 6월',     '2026-06-24 19:00:00+09', '2026-06-24 21:00:00+09'),
    (2, 'DEVIEW 2026',            '2026-07-15 09:00:00+09', '2026-07-16 18:00:00+09'),
    (2, '네이버 오픈소스 세미나',   '2026-06-05 14:00:00+09', '2026-06-05 17:00:00+09'),
    (3, 'SDC 2026',               '2026-08-20 09:00:00+09', '2026-08-21 18:00:00+09'),
    (3, '삼성 AI 포럼',            '2026-07-03 10:00:00+09', '2026-07-03 17:00:00+09');

-- Subscriptions
INSERT INTO subscriptions (user_id, channel_id)
VALUES
    (2, 1), (2, 2),  -- 앨리스: 카카오·네이버 구독
    (3, 2), (3, 3);  -- 밥: 네이버·삼성 구독
```

---

## 마이그레이션 규칙

- 기존 마이그레이션 파일은 **절대 수정하지 않는다** — Flyway가 체크섬 불일치로 실행을 중단함
- 컬럼 추가·변경·삭제는 새 버전 파일(`V3__...sql`)로 추가한다
- seed 파일(`V2__seed_data.sql`)도 동일 규칙 적용 — 변경 시 `V{n}__update_seed.sql`로 추가
