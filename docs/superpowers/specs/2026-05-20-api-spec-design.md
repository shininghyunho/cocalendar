# API 명세 구체화 설계

> **날짜**: 2026-05-20
> **대상**: `docs/spec/API.md` 업데이트 기준

---

## 결정 사항 요약

| 항목 | 결정 |
|---|---|
| 에러 응답 형식 | ProblemDetail (RFC 9457) |
| 리소스 미존재 시 | 200 + null (단건), 200 + [] (리스트) |
| 404 사용 기준 | URL 자체가 존재하지 않는 경우만 (프레임워크 처리) |
| datetime 형식 | ISO 8601 UTC (`Z` suffix 필수, KST 금지) |
| 필드 검증 | 명세에 포함 |
| endTime 규칙 | startTime 초과 필수 (위반 시 400) |
| 존재하지 않는 channelId | 하나라도 포함 시 400 |
| 신규 엔드포인트 | GET /subscriptions, PATCH /channels/{id}, DELETE /channels/{id} |

---

## 1. 에러 응답 스키마

### 4xx 사용 기준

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
- **생성(POST)** 시 부모 리소스가 없으면 → `400` (예: 존재하지 않는 채널에 이벤트 등록)

### ProblemDetail 응답 바디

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

---

## 2. 공통 규칙

### Datetime 형식

모든 datetime 필드는 **UTC 기준 ISO 8601** 사용. KST(`+09:00`) 사용 금지.

```
올바른 예: "2026-06-10T00:00:00Z"
잘못된 예: "2026-06-10T09:00:00+09:00"
```

Request Body, Response Body 모두 적용. 프론트엔드에서 UTC → 로컬 시간 변환은 표시 레이어에서 처리.

---

## 3. 필드 검증 규칙

### POST /channels

| 필드 | 타입 | 필수 | 규칙 |
|---|---|---|---|
| `name` | string | ✅ | 1자 이상 50자 이하 |
| `description` | string | ❌ | 최대 200자 |
| `color` | string | ✅ | `#RRGGBB` 형식 (`^#[0-9A-Fa-f]{6}$`) |

### PATCH /channels/{id}

모든 필드 optional. 규칙은 POST와 동일.

### POST /channels/{id}/events

| 필드 | 타입 | 필수 | 규칙 |
|---|---|---|---|
| `title` | string | ✅ | 1자 이상 100자 이하 |
| `description` | string | ❌ | 최대 500자 |
| `startTime` | string | ✅ | ISO 8601 UTC (`Z` suffix 필수) |
| `endTime` | string | ✅ | ISO 8601 UTC (`Z` suffix 필수), `startTime` 초과 필수 |

### PATCH /channels/{id}/events/{eventId}

모든 필드 optional. 규칙은 POST와 동일. 시간 필드 부분 변경 시에도 검증:
- `endTime`만 변경 → 현재 저장된 `startTime` 기준으로 초과 검증
- `startTime`만 변경 → 현재 저장된 `endTime` 기준으로 미만 검증

### GET /events

| 파라미터 | 필수 | 규칙 |
|---|---|---|
| `channelIds` | ✅ | 쉼표 구분, 1개 이상, 모든 ID가 존재해야 함 (하나라도 없으면 400) |
| `from` | ✅ | ISO 8601 날짜 (`YYYY-MM-DD`) |
| `to` | ✅ | ISO 8601 날짜, `from` 이상 |

---

## 4. 신규 엔드포인트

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

### PATCH /channels/{id}

채널 정보를 수정한다. 전달한 필드만 변경한다.

| 항목 | 내용 |
|---|---|
| 인증 | Owner |
| Request Body | `application/json` (부분 변경 가능) |
| Response | `200` / `403` |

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

채널이 존재하지 않으면 `200 + null`.

---

### DELETE /channels/{id}

채널을 삭제한다. 연결된 이벤트·구독도 함께 삭제된다 (cascade).

| 항목 | 내용 |
|---|---|
| 인증 | Owner 또는 Admin |
| Response | `204` / `403` |

채널이 존재하지 않아도 `204` (idempotent).
