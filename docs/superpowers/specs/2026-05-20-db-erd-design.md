# DB/ERD 구현 스펙 (DB Layer)

**날짜**: 2026-05-20
**범위**: JPA Entity 매핑, Repository 인터페이스, Flyway 마이그레이션 보완, TestContainers 테스트 전략
**참조**: `docs/spec/ERD.md`, `docs/spec/DB.md`, ADR-0006, ADR-0011

---

## 1. 기존 문서 보완

### 1-1. DB.md — channels.owner_id ON DELETE RESTRICT 명시

ERD.md는 `owner_id` 삭제 정책을 RESTRICT로 명시하나 DB.md DDL에서 생략됨. PostgreSQL 기본값이 RESTRICT이지만 의도를 명시한다.

```sql
-- 수정 전
owner_id BIGINT NOT NULL REFERENCES users(id),

-- 수정 후
owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
```

### 1-2. ERD.md — 이벤트 시간 범위 쿼리 조건 수정

기존 조건(`start_time >= ? AND end_time <= ?`)은 월 경계에 걸친 이벤트를 누락한다.
올바른 overlap 조건으로 수정한다.

```sql
-- 수정 전 (월 경계 이벤트 누락)
WHERE channel_id IN (?, ?, ...)
  AND start_time >= ? AND end_time <= ?

-- 수정 후 (overlap: 범위 내 시작 또는 범위 내 종료 모두 포함)
WHERE channel_id IN (?, ?, ...)
  AND start_time < :rangeEnd
  AND end_time > :rangeStart
```

기존 인덱스 `(channel_id, start_time, end_time)`은 수정된 조건에서도 유효하다.

---

## 2. JPA Entity 매핑

### 2-1. 빌드 플러그인

```kotlin
// build.gradle.kts
plugins {
    kotlin("plugin.jpa")    // no-arg 생성자 자동 생성
    kotlin("plugin.spring") // all-open (프록시 생성)
}
```

`plugin.spring`의 `all-open`이 `@Entity`, `@MappedSuperclass`, `@Embeddable`에 자동 적용되므로 코드에서 `open` 직접 명시는 불필요하다.

### 2-2. BaseEntity

`createdAt`, `updatedAt`을 공유하는 3개 테이블(`users`, `channels`, `events`)을 위한 추상 베이스. `Subscription`은 `updatedAt`이 없어 상속하지 않고 `createdAt`만 직접 선언한다.

```kotlin
@MappedSuperclass
abstract class BaseEntity {
    @Column(name = "created_at", nullable = false, columnDefinition = "timestamptz")
    var createdAt: ZonedDateTime = ZonedDateTime.now(ZoneOffset.UTC)

    @Column(name = "updated_at", nullable = false, columnDefinition = "timestamptz")
    var updatedAt: ZonedDateTime = ZonedDateTime.now(ZoneOffset.UTC)
}
```

### 2-3. User

```kotlin
@Entity
@Table(name = "users")
class User(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @Column(nullable = true, length = 255)
    var email: String? = null,

    @Column(nullable = false, length = 100)
    var nickname: String,

    @Column(name = "profile_image_url", nullable = true, length = 500)
    var profileImageUrl: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    var role: UserRole = UserRole.MEMBER,

    @Column(name = "oauth_provider", nullable = false, length = 20)
    var oauthProvider: String,

    @Column(name = "oauth_provider_id", nullable = false, length = 255)
    var oauthProviderId: String,
) : BaseEntity()

enum class UserRole { MEMBER, ADMIN }
```

### 2-4. Channel

```kotlin
@Entity
@Table(name = "channels")
class Channel(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @Column(name = "owner_id", nullable = false)
    var ownerId: Long,

    @Column(nullable = false, length = 100)
    var name: String,

    @Column(nullable = true, columnDefinition = "text")
    var description: String? = null,

    @Column(nullable = false, length = 7)
    var color: String,
) : BaseEntity()
```

연관관계는 FK 컬럼(`ownerId: Long`)만 보유한다. `@ManyToOne` 미사용 — 불필요한 프록시 로딩 방지.

### 2-5. Event

```kotlin
@Entity
@Table(name = "events")
class Event(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @Column(name = "channel_id", nullable = false)
    var channelId: Long,

    @Column(nullable = false, length = 255)
    var title: String,

    @Column(nullable = true, columnDefinition = "text")
    var description: String? = null,

    @Column(name = "start_time", nullable = false, columnDefinition = "timestamptz")
    var startTime: ZonedDateTime,

    @Column(name = "end_time", nullable = false, columnDefinition = "timestamptz")
    var endTime: ZonedDateTime,
) : BaseEntity()
```

### 2-6. Subscription

```kotlin
@Entity
@Table(name = "subscriptions")
class Subscription(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long = 0,

    @Column(name = "user_id", nullable = false)
    var userId: Long,

    @Column(name = "channel_id", nullable = false)
    var channelId: Long,

    @Column(name = "created_at", nullable = false, columnDefinition = "timestamptz")
    var createdAt: ZonedDateTime = ZonedDateTime.now(ZoneOffset.UTC),
)
```

`updatedAt` 없음 — `BaseEntity` 미상속, `createdAt`만 직접 선언.

---

## 3. Repository 인터페이스

### 3-1. EventRepository

```kotlin
interface EventRepository : JpaRepository<Event, Long> {
    // 캘린더 월간 조회 — overlap 조건 (idx_events_channel_time 활용)
    @Query("""
        SELECT e FROM Event e
        WHERE e.channelId IN :channelIds
          AND e.startTime < :rangeEnd
          AND e.endTime > :rangeStart
    """)
    fun findOverlapping(
        @Param("channelIds") channelIds: List<Long>,
        @Param("rangeStart") rangeStart: ZonedDateTime,
        @Param("rangeEnd") rangeEnd: ZonedDateTime,
    ): List<Event>

    fun findByChannelId(channelId: Long): List<Event>
    fun deleteByChannelId(channelId: Long)
}
```

### 3-2. ChannelRepository

```kotlin
interface ChannelRepository : JpaRepository<Channel, Long> {
    // pg_trgm 부분 문자열 검색 — JPQL 미지원으로 native query 사용 (idx_channels_name_trgm 활용)
    @Query(
        value = "SELECT * FROM channels WHERE name ILIKE '%' || :keyword || '%'",
        nativeQuery = true,
    )
    fun searchByName(@Param("keyword") keyword: String): List<Channel>

    fun findByOwnerId(ownerId: Long): List<Channel>
}
```

### 3-3. SubscriptionRepository

```kotlin
interface SubscriptionRepository : JpaRepository<Subscription, Long> {
    fun findByUserId(userId: Long): List<Subscription>
    fun existsByUserIdAndChannelId(userId: Long, channelId: Long): Boolean
    fun deleteByUserIdAndChannelId(userId: Long, channelId: Long)
    fun countByChannelId(channelId: Long): Long
}
```

### 3-4. UserRepository

```kotlin
interface UserRepository : JpaRepository<User, Long> {
    fun findByOauthProviderAndOauthProviderId(
        oauthProvider: String,
        oauthProviderId: String,
    ): User?
}
```

---

## 4. Flyway 마이그레이션

`docs/spec/DB.md`의 V1 DDL을 그대로 사용한다. 이번 보완 사항(ON DELETE RESTRICT 명시)을 V1에 반영한다.

파일 위치:
```
src/main/resources/db/
  migration/
    V1__init_schema.sql   ← 테이블 + 인덱스 전체
  seed/
    V2__seed_data.sql     ← local·test 프로파일 전용
```

Spring profile 설정은 `docs/spec/DB.md` §Flyway 마이그레이션 구조 참조.

---

## 5. TestContainers 테스트 전략

### 5-1. 공통 베이스

```kotlin
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Testcontainers
abstract class RepositoryTestBase {
    companion object {
        @Container
        @JvmStatic
        val postgres = PostgreSQLContainer<Nothing>("postgres:16").apply {
            withReuse(true)
        }

        @DynamicPropertySource
        @JvmStatic
        fun properties(registry: DynamicPropertyRegistry) {
            registry.add("spring.datasource.url", postgres::getJdbcUrl)
            registry.add("spring.datasource.username", postgres::getUsername)
            registry.add("spring.datasource.password", postgres::getPassword)
        }
    }
}
```

`@DataJpaTest` 슬라이스에서 Flyway가 자동 실행되어 V1 DDL(테이블 + 인덱스)이 적용된다.
V2 시드 데이터는 적재하지 않는다 — 각 테스트가 `@BeforeEach`로 픽스처를 직접 주입한다.

### 5-2. 검증 항목

| Repository | 검증 케이스 |
|---|---|
| `EventRepository.findOverlapping` | 월 경계 걸친 이벤트 포함, 범위 밖 이벤트 제외, 빈 channelIds → 빈 리스트 |
| `ChannelRepository.searchByName` | 부분 문자열 일치, 대소문자 무시, 결과 없음 → 빈 리스트 |
| `SubscriptionRepository` | `existsByUserIdAndChannelId` (있음/없음), `countByChannelId` |
| `UserRepository` | OAuth 계정 조회 (있음 → User, 없음 → null) |
