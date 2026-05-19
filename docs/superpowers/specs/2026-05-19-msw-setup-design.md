# MSW Setup Design

**Date**: 2026-05-19
**Scope**: MSW 설치 및 18개 엔드포인트 mock 핸들러 구성

---

## 목표

백엔드 없이 Next.js 프론트엔드를 개발할 수 있도록 MSW로 18개 REST 엔드포인트를 mock한다.
개발 환경(`next dev`)과 Playwright E2E 테스트 양쪽에서 동일한 핸들러를 재사용한다.

---

## 디렉토리 구조

```
frontend/src/mocks/
  fixtures/
    users.ts         ← User 타입 + mockUser, mockAdminUser
    channels.ts      ← Channel 타입 + mockChannels
    events.ts        ← Event 타입 + mockEvents
  handlers/
    index.ts         ← 전체 핸들러 배열 re-export
    auth.ts          ← GET /auth/google, /auth/google/callback, /auth/kakao, /auth/kakao/callback, POST /auth/logout
    users.ts         ← GET /users/me
    channels.ts      ← GET /channels, POST /channels, GET /channels/:id
    events.ts        ← GET /channels/:id/events, POST /channels/:id/events, PATCH /channels/:id/events/:eventId, DELETE /channels/:id/events/:eventId
    calendar.ts      ← GET /events
    subscriptions.ts ← POST /subscriptions, DELETE /subscriptions/:channelId
    admin.ts         ← POST /admin/channels/:id/events, DELETE /admin/events/:eventId
  browser.ts         ← Next.js dev용 ServiceWorker 설정
  server.ts          ← Playwright용 node server 설정
  session.ts         ← mock-session 쿠키 인증 분기 유틸
```

---

## Fixtures

각 파일은 타입 정의와 mock 데이터를 함께 export한다.

### fixtures/users.ts

```ts
export type User = {
  id: number
  nickname: string
  profileImageUrl: string
  role: 'MEMBER' | 'ADMIN'
}

export const mockUser: User = {
  id: 1,
  nickname: '앨리스',
  profileImageUrl: 'https://example.com/alice.png',
  role: 'MEMBER',
}

export const mockAdminUser: User = {
  id: 2,
  nickname: '관리자',
  profileImageUrl: 'https://example.com/admin.png',
  role: 'ADMIN',
}
```

### fixtures/channels.ts

```ts
export type Channel = {
  id: number
  name: string
  description: string
  color: string
  ownerId: number
  subscriberCount: number
}

export const mockChannels: Channel[] = [
  { id: 1, name: '카카오 공식', description: '카카오 서비스 일정', color: '#FFCD00', ownerId: 2, subscriberCount: 42 },
  { id: 2, name: '구글 공식', description: '구글 서비스 일정', color: '#4285F4', ownerId: 2, subscriberCount: 18 },
]
```

### fixtures/events.ts

```ts
export type Event = {
  id: number
  channelId: number
  title: string
  description: string | null
  startTime: string
  endTime: string
}

export const mockEvents: Event[] = [
  {
    id: 10,
    channelId: 1,
    title: '카카오 if 컨퍼런스 2026',
    description: '연례 개발자 컨퍼런스',
    startTime: '2026-06-10T09:00:00+09:00',
    endTime: '2026-06-10T18:00:00+09:00',
  },
]
```

---

## 인증 분기

### session.ts

`mock-session` 쿠키 값으로 사용자 상태를 결정한다.

| 쿠키 값 | 반환 |
|---|---|
| `member` | `mockUser` |
| `admin` | `mockAdminUser` |
| 없음 / 기타 | `null` |

```ts
import { mockUser, mockAdminUser } from './fixtures/users'

const MOCK_SESSION_COOKIE = 'mock-session'

export function getSessionUser(cookieHeader: string | null) {
  if (!cookieHeader) return null
  const cookies = Object.fromEntries(
    cookieHeader.split(';').map(c => c.trim().split('='))
  )
  if (cookies[MOCK_SESSION_COOKIE] === 'member') return mockUser
  if (cookies[MOCK_SESSION_COOKIE] === 'admin') return mockAdminUser
  return null
}
```

인증이 필요한 핸들러는 `getSessionUser()`를 호출해 `null`이면 `401`을 반환한다.

Owner 체크가 필요한 핸들러(Events POST/PATCH/DELETE)는 `user.role === 'ADMIN'` 이거나 `channel.ownerId === user.id` 인 경우에만 성공 응답을 반환하고, 그 외에는 `403`을 반환한다. mock에서 Owner는 `mockAdminUser`(id: 2)이며 `mockChannels`의 `ownerId: 2`와 일치하도록 고정한다.

---

## 핸들러

### 공통 패턴

```ts
import { http, HttpResponse } from 'msw'
import { getSessionUser } from '../session'

export const usersHandlers = [
  http.get('/users/me', ({ request }) => {
    const user = getSessionUser(request.headers.get('cookie'))
    if (!user) return HttpResponse.json(null, { status: 401 })
    return HttpResponse.json(user)
  }),
]
```

### auth.ts 로그인 — 쿠키 set

OAuth callback 핸들러는 `mock-session=member` 쿠키를 set하고 `/`로 redirect한다.

```ts
http.get('/auth/google/callback', () =>
  HttpResponse.redirect('/', {
    headers: { 'Set-Cookie': 'mock-session=member; Path=/' },
  })
)
```

### handlers/index.ts

모든 도메인 핸들러 배열을 합쳐 export한다.

```ts
import { authHandlers } from './auth'
import { usersHandlers } from './users'
import { channelsHandlers } from './channels'
import { eventsHandlers } from './events'
import { calendarHandlers } from './calendar'
import { subscriptionsHandlers } from './subscriptions'
import { adminHandlers } from './admin'

export const handlers = [
  ...authHandlers,
  ...usersHandlers,
  ...channelsHandlers,
  ...eventsHandlers,
  ...calendarHandlers,
  ...subscriptionsHandlers,
  ...adminHandlers,
]
```

---

## 진입점

### browser.ts (Next.js dev)

```ts
import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'
export const worker = setupWorker(...handlers)
```

### server.ts (Playwright)

```ts
import { setupServer } from 'msw/node'
import { handlers } from './handlers'
export const server = setupServer(...handlers)
```

---

## Next.js 연동

`MSWProvider` 컴포넌트를 `src/components/MSWProvider.tsx`에 작성하고 `layout.tsx`에서 앱을 감싼다.

```ts
'use client'
import { useEffect } from 'react'

export function MSWProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      import('../mocks/browser').then(({ worker }) =>
        worker.start({ onUnhandledRequest: 'bypass' })
      )
    }
  }, [])
  return <>{children}</>
}
```

`onUnhandledRequest: 'bypass'` — MSW가 모르는 요청(정적 파일 등)은 그대로 통과시킨다.

---

## Playwright 연동

글로벌 setup 파일에서 `server.listen()`을 호출한다.

```ts
// e2e/setup/msw.ts
import { server } from '../../src/mocks/server'

export default async function setup() {
  server.listen({ onUnhandledRequest: 'bypass' })
}
```

테스트에서 로그인 상태 주입:

```ts
// 로그인 상태
await context.addCookies([
  { name: 'mock-session', value: 'member', domain: 'localhost', path: '/' },
])

// 비로그인 상태 — 쿠키 없이 그대로
```

---

## 커버리지 (18개 엔드포인트)

| 도메인 | 엔드포인트 | 인증 |
|---|---|---|
| Auth | GET /auth/google | 없음 |
| Auth | GET /auth/google/callback | 없음 |
| Auth | GET /auth/kakao | 없음 |
| Auth | GET /auth/kakao/callback | 없음 |
| Auth | POST /auth/logout | Member |
| Users | GET /users/me | Member |
| Channels | GET /channels | 없음 |
| Channels | POST /channels | Member |
| Channels | GET /channels/:id | 없음 |
| Events | GET /channels/:id/events | 없음 |
| Events | POST /channels/:id/events | Owner/Admin |
| Events | PATCH /channels/:id/events/:eventId | Owner/Admin |
| Events | DELETE /channels/:id/events/:eventId | Owner/Admin |
| Calendar | GET /events | 없음 |
| Subscriptions | POST /subscriptions | Member |
| Subscriptions | DELETE /subscriptions/:channelId | Member |
| Admin | POST /admin/channels/:id/events | Admin |
| Admin | DELETE /admin/events/:eventId | Admin |
