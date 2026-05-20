# Page UI Design Spec

**Date:** 2026-05-20
**Scope:** Frontend page implementation — component structure, data flow, state management, and interactions for all 6 pages.

---

## Decisions

| Decision | Choice | Reason |
|---|---|---|
| Data fetching | Client Components + `fetch` | MSW browser mode intercepts client-side fetch; all pages are interaction-heavy |
| Loading/error | `useFetch<T>` custom hook | Eliminates boilerplate; consistent `{ data, isLoading, error }` pattern across pages |
| Auth state | `AuthContext` + `useAuth()` | Single source of truth for user session; consumed by GlobalHeader and all pages |
| Calendar | Behavior spec only | Custom implementation (date-fns + CSS Grid) per ADR-0008 — implementation detail left to implementer |
| Component structure | Page-based subdirectories | Mirrors Next.js App Router route structure; clear separation of common vs page-specific |

---

## Directory Structure

```
src/
  contexts/
    AuthContext.tsx
  hooks/
    useFetch.ts
  components/
    common/
      GlobalHeader.tsx
      Spinner.tsx
      ErrorMessage.tsx
    calendar/
      MonthlyCalendar.tsx
      EventChip.tsx
      ChannelFilterSidebar.tsx
    explore/
      SearchBar.tsx
      ChannelGrid.tsx
      ChannelCard.tsx
    channels/
      EventList.tsx
      EventItem.tsx
      EventFormModal.tsx
```

---

## Common Architecture

### AuthContext (`src/contexts/AuthContext.tsx`)

- `AuthProvider` wraps `RootLayout` and calls `GET /users/me` on mount.
- Success → `{ user: User, isGuest: false }`
- 401 → `{ user: null, isGuest: true }`
- `User` type: `{ id: number, nickname: string, profileImageUrl: string | null, role: "MEMBER" | "ADMIN", subscribedChannelIds: number[] }`
- Consumed via `useAuth()` hook anywhere in the tree.

> **API gap:** `GET /users/me` must include `subscribedChannelIds: number[]`. This is not in the current API spec and must be added during the API spec phase.

### useFetch\<T\> (`src/hooks/useFetch.ts`)

```
useFetch<T>(url: string | null): { data: T | null, isLoading: boolean, error: string | null }
```

- If `url` is `null`, skip fetch (used for conditional fetching).
- Internally uses `useEffect` + `fetch` + `AbortController` (cancel on unmount).
- On non-2xx response, set `error` to HTTP status message.

### Common Components

**`Spinner`** — displayed in place of content while `isLoading` is true.

**`ErrorMessage`** — displays `error` string when fetch fails.

**`GlobalHeader`**
- Reads `useAuth()`.
- Guest: shows login button linking to `/login`.
- Member: shows nickname + logout button (`POST /auth/logout` → clears auth state → redirect to `/`).

---

## Pages

### 1. `/` — 캘린더 메인

**State:**

| State | Type | Initial value |
|---|---|---|
| `currentMonth` | `Date` | Current month |
| `selectedChannelIds` | `number[]` | See below |

**Initial `selectedChannelIds`:**
- Guest: top 3 channels by `subscriberCount` from `GET /channels`
- Member: `user.subscribedChannelIds` from `useAuth()`

**Data fetching:**
- `GET /channels` — populates `ChannelFilterSidebar`
- `GET /events?channelIds={ids}&from={monthStart}&to={monthEnd}` — called whenever `selectedChannelIds` or `currentMonth` changes

**Interactions:**
- `ChannelFilterSidebar` checkbox toggle → update `selectedChannelIds` → events refetch
- Month navigation arrows → update `currentMonth` → events refetch

**Layout:** Calendar grid (left, flex-1) + `ChannelFilterSidebar` (right, fixed width)

**MonthlyCalendar behavior:** Renders a monthly grid; places `EventChip` components in the correct date cells using event `startTime`. Each chip displays channel color and event title.

---

### 2. `/explore` — 채널 탐색

**State:**

| State | Type | Initial value |
|---|---|---|
| `query` | `string` | `""` |

**Data fetching:**
- `GET /channels?q={query}` — debounced 300ms after `query` changes

**Interactions:**
- `SearchBar` input → update `query` (debounced refetch)
- `ChannelCard` subscribe button:
  - Guest: redirect to `/login`
  - Member (not subscribed): `POST /subscriptions { channelId }` → add to local `subscribedChannelIds` state
  - Member (subscribed): `DELETE /subscriptions/{channelId}` → remove from local `subscribedChannelIds` state
- `isSubscribed` per card: determined by whether `channelId` is in `user.subscribedChannelIds`
- `CreateChannelButton`: visible to Member only → links to `/channels/new`

---

### 3. `/channels/:id` — 채널 상세

**State:**

| State | Type | Initial value |
|---|---|---|
| `isModalOpen` | `boolean` | `false` |
| `editingEvent` | `Event \| null` | `null` (null = create mode) |

**Data fetching:**
- `GET /channels/{id}` → channel info
- `GET /channels/{id}/events` → event list (re-fetched after create/update/delete)

**Interactions:**
- `AddEventButton`: visible to Channel Owner or Admin (`channel.ownerId === user.id` or `user.role === "ADMIN"`) → opens modal in create mode
- `EventItem` edit button (Owner/Admin only) → opens modal in edit mode with `editingEvent` set
- `EventItem` delete button (Owner/Admin only) → `DELETE /channels/{id}/events/{eventId}` → remove from local event list
- `EventFormModal` submit:
  - Create mode: `POST /channels/{id}/events`
  - Edit mode: `PATCH /channels/{id}/events/{eventId}`
  - On success: refetch events + close modal

**Fields in `EventFormModal`:** title (required), startTime (required), endTime (required), description (optional)

---

### 4. `/channels/new` — 채널 생성

- On mount: if `isGuest`, redirect to `/login`.
- Form fields: name (required), description (optional), color (required, hex picker)
- Submit: `POST /channels` → on success, redirect to `/channels/{id}` of the created channel.

---

### 5. `/login` — 로그인

- On mount: if Member, redirect to `/`.
- `GoogleOAuthButton` → navigate to `/auth/google`
- `KakaoOAuthButton` → navigate to `/auth/kakao`

---

### 6. `/admin` — Admin 대시보드

- On mount: if `user.role !== "ADMIN"`, redirect to `/`.
- `GET /channels` → `ChannelManageTable` (all channels)
- Insert event button per row → opens `EventFormModal` with channel pre-selected
  - Submit: `POST /admin/channels/{id}/events`
- Delete event button per row → `DELETE /admin/events/{eventId}`

---

## Error Handling

All pages follow the same pattern:

```
if (isLoading) return <Spinner />
if (error) return <ErrorMessage message={error} />
return <PageContent data={data} />
```

API mutation errors (POST/PATCH/DELETE failures) show an inline error message near the submit button or action button.

---

## Out of Scope

- Pagination (no paginated endpoints in API spec)
- Optimistic updates (refetch on success is sufficient)
- Animation / transitions
- Mobile responsive layout
- i18n
