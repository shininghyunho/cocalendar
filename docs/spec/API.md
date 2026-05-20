# API 명세

> **역할**: REST 엔드포인트 설계 기준 — 컨트롤러·DTO 구현의 기준 문서
> **대상**: AI 에이전트, 개발자
> **갱신 시점**: 엔드포인트 추가·변경·삭제 시

---

## 공통

### 인증

| 값 | 설명 |
|---|---|
| `없음` | 비로그인 접근 가능 |
| `Member` | 로그인 필요. 미인증 시 `401` |
| `Owner` | 해당 채널의 소유자. 비소유자 접근 시 `403` |
| `Admin` | Admin 역할 필요. 비Admin 접근 시 `403` |

### HTTP 상태코드 원칙

| 상태코드 | 사용 시점 |
|---|---|
| `400` | 요청 형식·값 오류, 검증 실패, 비즈니스 룰 위반 |
| `401` | 미인증 |
| `403` | 권한 없음 |
| `404` | URL 자체가 존재하지 않는 경우 (프레임워크 자동 처리) |
| `409` | 중복 (이미 구독 중 등) |

### 리소스 조회·변경·삭제 원칙

- 단건 **조회(GET)** 에서 리소스가 없으면 → `200 + null`
- 리스트 **조회(GET)** 에서 결과가 없으면 → `200 + []`
- **수정(PATCH)** 대상 리소스가 없으면 → `200 + null`
- **삭제(DELETE)** 대상 리소스가 없어도 → `204` (idempotent)
- **생성(POST)** 시 부모 리소스가 없으면 → `400`

### 에러 응답 바디 (ProblemDetail, RFC 9457)

Spring Boot `spring.mvc.problemdetails.enabled=true`로 활성화.

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "name은 1자 이상 50자 이하여야 합니다",
  "instance": "/channels"
}
```

`detail` 필드: 한국어, 프론트엔드가 사용자에게 그대로 표시.

### Datetime 형식

모든 datetime 필드는 **UTC 기준 ISO 8601** 사용. KST(`+09:00`) 사용 금지.

```
올바른 예: "2026-06-10T00:00:00Z"
잘못된 예: "2026-06-10T09:00:00+09:00"
```

---

## Auth

> URL 컨벤션: 유연한 REST (ADR-0012)

### GET /auth/google
Google OAuth 인가 페이지로 redirect한다.

| 항목 | 내용 |
|---|---|
| 인증 | 없음 |
| Response | `302` — Google 인가 URL로 redirect |

---

### GET /auth/google/callback
Google OAuth 콜백. 인가 코드로 사용자 정보를 조회해 세션을 발급한다.

| 항목 | 내용 |
|---|---|
| 인증 | 없음 |
| Query | `code` (Google 인가 코드) |
| Response | `302` — 이전 페이지 또는 `/` 로 redirect |

---

### GET /auth/kakao
Kakao OAuth 인가 페이지로 redirect한다.

| 항목 | 내용 |
|---|---|
| 인증 | 없음 |
| Response | `302` — Kakao 인가 URL로 redirect |

---

### GET /auth/kakao/callback
Kakao OAuth 콜백. 인가 코드로 사용자 정보를 조회해 세션을 발급한다.

| 항목 | 내용 |
|---|---|
| 인증 | 없음 |
| Query | `code` (Kakao 인가 코드) |
| Response | `302` — 이전 페이지 또는 `/` 로 redirect |

---

### POST /auth/logout
세션을 무효화하고 로그아웃한다.

| 항목 | 내용 |
|---|---|
| 인증 | Member |
| Response | `204` |

---

## Users

### GET /users/me
현재 로그인 사용자 정보를 반환한다.

| 항목 | 내용 |
|---|---|
| 인증 | Member |
| Response | `200` |

```json
{
  "id": 1,
  "nickname": "앨리스",
  "profileImageUrl": "https://...",
  "role": "MEMBER"
}
```

---

## Channels

### GET /channels
채널 목록을 반환한다. 채널명 검색을 지원한다.

| 항목 | 내용 |
|---|---|
| 인증 | 없음 |
| Query | `q` (채널명 검색어, optional) |
| Response | `200` |

```json
[
  {
    "id": 1,
    "name": "카카오 공식",
    "description": "카카오 서비스 일정 채널",
    "color": "#FFCD00",
    "subscriberCount": 42
  }
]
```

결과 없으면 `[]`.

---

### POST /channels
새 채널을 생성한다. 생성한 Member가 Channel Owner가 된다.

| 항목 | 내용 |
|---|---|
| 인증 | Member |
| Request Body | `application/json` |
| Response | `201` |

**필드 검증**

| 필드 | 필수 | 규칙 |
|---|---|---|
| `name` | ✅ | 1자 이상 50자 이하 |
| `description` | ❌ | 최대 200자 |
| `color` | ✅ | `#RRGGBB` 형식 (`^#[0-9A-Fa-f]{6}$`) |

```json
// Request
{
  "name": "카카오 공식",
  "description": "카카오 서비스 일정 채널",
  "color": "#FFCD00"
}

// Response
{
  "id": 1,
  "name": "카카오 공식",
  "description": "카카오 서비스 일정 채널",
  "color": "#FFCD00",
  "ownerId": 2
}
```

---

### GET /channels/{id}
채널 상세 정보를 반환한다.

| 항목 | 내용 |
|---|---|
| 인증 | 없음 |
| Response | `200` (없으면 `null`) |

```json
{
  "id": 1,
  "name": "카카오 공식",
  "description": "카카오 서비스 일정 채널",
  "color": "#FFCD00",
  "ownerId": 2,
  "subscriberCount": 42
}
```

---

### PATCH /channels/{id}
채널 정보를 수정한다. 전달한 필드만 변경한다.

| 항목 | 내용 |
|---|---|
| 인증 | Owner |
| Request Body | `application/json` (부분 변경 가능) |
| Response | `200` (없으면 `null`) / `403` |

**필드 검증** — 모든 필드 optional. 규칙은 `POST /channels`와 동일.

```json
// Request (변경할 필드만 포함)
{
  "name": "카카오 공식 v2",
  "color": "#FF6600"
}

// Response
{
  "id": 1,
  "name": "카카오 공식 v2",
  "description": "카카오 서비스 일정 채널",
  "color": "#FF6600",
  "ownerId": 2,
  "subscriberCount": 42
}
```

---

### DELETE /channels/{id}
채널을 삭제한다. 연결된 이벤트·구독도 함께 삭제된다 (cascade).

| 항목 | 내용 |
|---|---|
| 인증 | Owner 또는 Admin |
| Response | `204` / `403` |

---

## Events

### GET /channels/{id}/events
채널의 일정 목록을 반환한다. 날짜 오름차순 정렬.

| 항목 | 내용 |
|---|---|
| 인증 | 없음 |
| Response | `200` |

```json
[
  {
    "id": 10,
    "title": "카카오 if 컨퍼런스 2026",
    "description": null,
    "startTime": "2026-06-10T00:00:00Z",
    "endTime": "2026-06-10T09:00:00Z"
  }
]
```

결과 없으면 `[]`.

---

### POST /channels/{id}/events
채널에 일정을 등록한다.

| 항목 | 내용 |
|---|---|
| 인증 | Owner 또는 Admin |
| Request Body | `application/json` |
| Response | `201` / `400` / `403` |

**필드 검증**

| 필드 | 필수 | 규칙 |
|---|---|---|
| `title` | ✅ | 1자 이상 100자 이하 |
| `description` | ❌ | 최대 500자 |
| `startTime` | ✅ | ISO 8601 UTC (`Z` suffix 필수) |
| `endTime` | ✅ | ISO 8601 UTC (`Z` suffix 필수), `startTime` 초과 필수 |

채널이 존재하지 않으면 `400`.

```json
// Request
{
  "title": "카카오 if 컨퍼런스 2026",
  "description": "연례 개발자 컨퍼런스",
  "startTime": "2026-06-10T00:00:00Z",
  "endTime": "2026-06-10T09:00:00Z"
}

// Response
{
  "id": 10,
  "channelId": 1,
  "title": "카카오 if 컨퍼런스 2026",
  "description": "연례 개발자 컨퍼런스",
  "startTime": "2026-06-10T00:00:00Z",
  "endTime": "2026-06-10T09:00:00Z"
}
```

---

### PATCH /channels/{id}/events/{eventId}
일정을 수정한다. 전달한 필드만 변경한다.

| 항목 | 내용 |
|---|---|
| 인증 | Owner 또는 Admin |
| Request Body | `application/json` (부분 변경 가능) |
| Response | `200` (없으면 `null`) / `403` |

**필드 검증** — 모든 필드 optional. 규칙은 `POST`와 동일. 시간 필드 부분 변경 시에도 검증:
- `endTime`만 변경 → 현재 저장된 `startTime` 기준으로 초과 검증
- `startTime`만 변경 → 현재 저장된 `endTime` 기준으로 미만 검증

```json
// Request (변경할 필드만 포함)
{
  "title": "카카오 if 컨퍼런스 2026 (수정)"
}

// Response
{
  "id": 10,
  "channelId": 1,
  "title": "카카오 if 컨퍼런스 2026 (수정)",
  "description": "연례 개발자 컨퍼런스",
  "startTime": "2026-06-10T00:00:00Z",
  "endTime": "2026-06-10T09:00:00Z"
}
```

---

### DELETE /channels/{id}/events/{eventId}
일정을 삭제한다.

| 항목 | 내용 |
|---|---|
| 인증 | Owner 또는 Admin |
| Response | `204` / `403` |

---

## Calendar

### GET /events
캘린더 메인용 통합 일정 조회. 지정한 채널들의 기간 내 일정을 반환한다.

| 항목 | 내용 |
|---|---|
| 인증 | 없음 |
| Query | `channelIds` (쉼표 구분, 필수), `from` (ISO 8601 날짜, 필수), `to` (ISO 8601 날짜, 필수) |
| Response | `200` / `400` |

**파라미터 검증**

| 파라미터 | 규칙 |
|---|---|
| `channelIds` | 1개 이상, 모든 ID가 존재해야 함 (하나라도 없으면 `400`) |
| `from` | ISO 8601 날짜 (`YYYY-MM-DD`) |
| `to` | ISO 8601 날짜, `from` 이상 |

```
GET /events?channelIds=1,2,3&from=2026-06-01&to=2026-06-30
```

```json
[
  {
    "id": 10,
    "channelId": 1,
    "channelName": "카카오 공식",
    "channelColor": "#FFCD00",
    "title": "카카오 if 컨퍼런스 2026",
    "startTime": "2026-06-10T00:00:00Z",
    "endTime": "2026-06-10T09:00:00Z"
  }
]
```

결과 없으면 `[]`.

---

## Subscriptions

### GET /subscriptions
내 구독 채널 목록을 반환한다. 캘린더 초기 로드 시 구독 채널 필터 구성에 사용.

| 항목 | 내용 |
|---|---|
| 인증 | Member |
| Response | `200` |

```json
[
  {
    "id": 5,
    "channelId": 1,
    "channelName": "카카오 공식",
    "channelColor": "#FFCD00",
    "createdAt": "2026-05-19T10:00:00Z"
  }
]
```

결과 없으면 `[]`.

---

### POST /subscriptions
채널을 구독한다.

| 항목 | 내용 |
|---|---|
| 인증 | Member |
| Request Body | `application/json` |
| Response | `201` / `400` / `409` (이미 구독 중) |

채널이 존재하지 않으면 `400`.

```json
// Request
{
  "channelId": 1
}

// Response
{
  "id": 5,
  "channelId": 1,
  "createdAt": "2026-05-19T10:00:00Z"
}
```

---

### DELETE /subscriptions/{channelId}
채널 구독을 취소한다.

| 항목 | 내용 |
|---|---|
| 인증 | Member |
| Response | `204` |

---

## Admin

> `/admin` 접두어로 분리. Admin 역할 필요 (비Admin 접근 시 `403`).

### POST /admin/channels/{id}/events
Admin이 임의 채널에 일정을 삽입한다.

| 항목 | 내용 |
|---|---|
| 인증 | Admin |
| Request Body | `POST /channels/{id}/events`와 동일 |
| Response | `201` / `400` / `403` |

---

### DELETE /admin/events/{eventId}
Admin이 임의 채널의 일정을 삭제한다.

| 항목 | 내용 |
|---|---|
| 인증 | Admin |
| Response | `204` / `403` |
