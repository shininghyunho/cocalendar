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

### 공통 에러 응답

| 상태 코드 | 의미 |
|---|---|
| `400` | 요청 형식·값 오류 |
| `401` | 미인증 |
| `403` | 권한 없음 |
| `404` | 자원 없음 |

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

---

### POST /channels
새 채널을 생성한다. 생성한 Member가 Channel Owner가 된다.

| 항목 | 내용 |
|---|---|
| 인증 | Member |
| Request Body | `application/json` |
| Response | `201` |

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
| Response | `200` / `404` |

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

## Events

### GET /channels/{id}/events
채널의 일정 목록을 반환한다. 날짜 오름차순 정렬.

| 항목 | 내용 |
|---|---|
| 인증 | 없음 |
| Response | `200` / `404` |

```json
[
  {
    "id": 10,
    "title": "카카오 if 컨퍼런스 2026",
    "description": null,
    "startTime": "2026-06-10T09:00:00+09:00",
    "endTime": "2026-06-10T18:00:00+09:00"
  }
]
```

---

### POST /channels/{id}/events
채널에 일정을 등록한다.

| 항목 | 내용 |
|---|---|
| 인증 | Owner 또는 Admin |
| Request Body | `application/json` |
| Response | `201` / `403` / `404` |

```json
// Request
{
  "title": "카카오 if 컨퍼런스 2026",
  "description": "연례 개발자 컨퍼런스",
  "startTime": "2026-06-10T09:00:00+09:00",
  "endTime": "2026-06-10T18:00:00+09:00"
}

// Response
{
  "id": 10,
  "channelId": 1,
  "title": "카카오 if 컨퍼런스 2026",
  "description": "연례 개발자 컨퍼런스",
  "startTime": "2026-06-10T09:00:00+09:00",
  "endTime": "2026-06-10T18:00:00+09:00"
}
```

---

### PATCH /channels/{id}/events/{eventId}
일정을 수정한다. 전달한 필드만 변경한다.

| 항목 | 내용 |
|---|---|
| 인증 | Owner 또는 Admin |
| Request Body | `application/json` (부분 변경 가능) |
| Response | `200` / `403` / `404` |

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
  "startTime": "2026-06-10T09:00:00+09:00",
  "endTime": "2026-06-10T18:00:00+09:00"
}
```

---

### DELETE /channels/{id}/events/{eventId}
일정을 삭제한다.

| 항목 | 내용 |
|---|---|
| 인증 | Owner 또는 Admin |
| Response | `204` / `403` / `404` |

---

## Calendar

### GET /events
캘린더 메인용 통합 일정 조회. 지정한 채널들의 기간 내 일정을 반환한다.

| 항목 | 내용 |
|---|---|
| 인증 | 없음 |
| Query | `channelIds` (쉼표 구분, 필수), `from` (ISO 8601 날짜, 필수), `to` (ISO 8601 날짜, 필수) |
| Response | `200` / `400` |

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
    "startTime": "2026-06-10T09:00:00+09:00",
    "endTime": "2026-06-10T18:00:00+09:00"
  }
]
```

---

## Subscriptions

### POST /subscriptions
채널을 구독한다.

| 항목 | 내용 |
|---|---|
| 인증 | Member |
| Request Body | `application/json` |
| Response | `201` / `404` / `409` (이미 구독 중) |

```json
// Request
{
  "channelId": 1
}

// Response
{
  "id": 5,
  "channelId": 1,
  "createdAt": "2026-05-19T10:00:00+09:00"
}
```

---

### DELETE /subscriptions/{channelId}
채널 구독을 취소한다.

| 항목 | 내용 |
|---|---|
| 인증 | Member |
| Response | `204` / `404` |

---

## Admin

> `/admin` 접두어로 분리. Admin 역할 필요 (비Admin 접근 시 `403`).

### POST /admin/channels/{id}/events
Admin이 임의 채널에 일정을 삽입한다.

| 항목 | 내용 |
|---|---|
| 인증 | Admin |
| Request Body | `POST /channels/{id}/events`와 동일 |
| Response | `201` / `403` / `404` |

---

### DELETE /admin/events/{eventId}
Admin이 임의 채널의 일정을 삭제한다.

| 항목 | 내용 |
|---|---|
| 인증 | Admin |
| Response | `204` / `403` / `404` |
