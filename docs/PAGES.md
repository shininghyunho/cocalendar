# 페이지 구조 명세

> **역할**: UI 프로토타입 명세 — 페이지 목록·접근 권한·주요 컴포넌트를 정의하는 문서
> **대상**: AI 에이전트 (UI 구현 시 기준), 개발자
> **갱신 시점**: 페이지 추가·삭제·접근 권한 변경 시

---

## 공통

- **디자인 시스템**: `DESIGN.md` (Clay 스타일)
- **캘린더 라이브러리**: TBD (아키텍처 설계 단계에서 결정)
- **GlobalHeader**: 모든 페이지 공통. 로고, `/explore` 링크, 로그인 버튼(Guest) / 사용자 메뉴(Member)

---

## 페이지 목록

### 1. `/` — 캘린더 메인

| 항목 | 내용 |
|------|------|
| 접근 권한 | 모두 |
| Guest 기본값 | 구독자 수 상위 3개 채널 일정만 표시 |
| Member 기본값 | 구독 채널 전체 표시 |
| 레이아웃 | 캘린더(좌) + 채널 필터 사이드바(우) |

**주요 컴포넌트**
- `GlobalHeader`
- `MonthlyCalendar` — 월간 그리드 (캘린더 라이브러리 TBD)
- `EventChip` — 그리드 셀 내 일정 표시 (채널 색상, 일정 제목)
- `ChannelFilterSidebar` — 우측 고정. 채널별 체크박스 목록. 체크 여부에 따라 캘린더 표시 필터링
  - Guest: 상위 3개 채널 기본 선택
  - Member: 구독 채널 전체 기본 선택

---

### 2. `/explore` — 채널 탐색

| 항목 | 내용 |
|------|------|
| 접근 권한 | 모두 |
| 비고 | 구독 버튼은 Member만 동작. Guest는 클릭 시 `/login` redirect |

**주요 컴포넌트**
- `GlobalHeader`
- `SearchBar` — 채널명 검색
- `ChannelGrid` — ChannelCard 목록
- `ChannelCard` — 채널 이름, 설명, 구독/구독취소 버튼
- `CreateChannelButton` — Member만 표시. 클릭 시 `/channels/new` 이동

---

### 3. `/channels/:id` — 채널 상세

| 항목 | 내용 |
|------|------|
| 접근 권한 | 모두 |
| 비고 | 구독 버튼은 Member만 동작 |

**주요 컴포넌트**
- `GlobalHeader`
- `ChannelHeader` — 채널 이름, 설명, 구독/구독취소 버튼
- `EventList` — 해당 채널 일정 목록 (날짜 오름차순)
- `EventItem` — 일정 제목, 날짜
- `AddEventButton` — Channel Owner·Admin만 표시
- `EventFormModal` — 일정 등록/수정 폼 (Channel Owner·Admin만 접근 가능)
  - 필드: 제목, 날짜, 시작 시간, 종료 시간, 설명

---

### 4. `/channels/new` — 채널 생성

| 항목 | 내용 |
|------|------|
| 접근 권한 | Member |
| 비고 | 비로그인 접근 시 `/login` redirect |

**주요 컴포넌트**
- `GlobalHeader`
- `ChannelForm` — 채널 이름, 설명 입력
- `SubmitButton`

---

### 5. `/login` — 로그인

| 항목 | 내용 |
|------|------|
| 접근 권한 | Guest |
| 비고 | 로그인 완료 시 이전 페이지 또는 `/` 로 redirect |

**주요 컴포넌트**
- `LoginCard` — 카드 컨테이너
- `GoogleOAuthButton`
- `KakaoOAuthButton`

---

### 6. `/admin` — Admin 대시보드

| 항목 | 내용 |
|------|------|
| 접근 권한 | Admin |
| 비고 | Admin이 아닌 사용자 접근 시 `/` redirect |

**주요 컴포넌트**
- `GlobalHeader`
- `ChannelManageTable` — 전체 채널 목록, 각 행에 일정 삽입·삭제 버튼
- `EventFormModal` — 일정 삽입 폼 (채널 선택 포함)

---

## 결정 보류 항목

| 항목 | 결정 시점 |
|------|----------|
| 캘린더 라이브러리 선택 | 아키텍처 설계 단계 |
