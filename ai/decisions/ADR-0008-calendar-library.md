# ADR-0008: 캘린더 라이브러리 — 커스텀 구현 채택

- **Date**: 2026-05-19
- **Decider**: shininghyunho
- **Related**: `docs/PAGES.md`, `docs/DESIGN.md`, ADR-0007

---

## Context

cocalendar 메인 페이지(`/`)의 `MonthlyCalendar` 컴포넌트를 구현하기 위한 접근법을 결정해야 한다.

PAGES.md 요구사항:
- **월간 그리드 뷰** — 7열(요일) × 최대 6행(주) 격자
- **EventChip** — 그리드 셀 내 채널 색상 + 일정 제목 표시
- **다음/이전 달 네비게이션**

디자인 시스템(DESIGN.md): Clay 스타일 — cream canvas(`#fffaf0`), rounded-xl(24px) 카드, 채널별 brand-color EventChip.

프론트엔드 스택(ADR-0007): Next.js App Router. 캘린더 컴포넌트는 인터랙션(월 네비게이션, 필터 연동) 때문에 Client Component로 구현.

---

## Decision Drivers

1. **Clay 스타일 완전 제어** — 캘린더 라이브러리는 자체 기본 스타일을 내장하므로, Clay 디자인 토큰(색상·폰트·radius)을 적용하려면 대규모 CSS 오버라이드가 필요. 커스텀 구현은 처음부터 Clay 토큰으로 설계 가능
2. **요구사항 단순성** — 월간 그리드 + EventChip + 월 이동이 전부. 라이브러리가 제공하는 주간/일간 뷰, 드래그앤드롭, 반복 일정 같은 부가 기능은 Out of Scope
3. **포트폴리오 어필** — "서드파티 라이브러리로 래핑"보다 "날짜 그리드를 직접 구현"이 기술력 증명에 유리

---

## Options Considered

| 기준 | FullCalendar | react-big-calendar | 커스텀 구현 (date-fns) |
|---|:---:|:---:|:---:|
| Clay 스타일 제어 | ❌ CSS 오버라이드 많음 | ⚠️ 기본 스타일 무거움 | ✅ 완전 제어 |
| EventChip 커스텀 렌더링 | ✅ | ✅ | ✅ |
| Out of Scope 기능 미포함 | ❌ 많은 기능 번들됨 | ⚠️ | ✅ 최소 구현 |
| 포트폴리오 어필 | ❌ | ❌ | ✅ |

**FullCalendar**: 기능 풍부하나 상업적 UI 느낌이 강하고, 미사용 기능까지 번들됨. CSS 오버라이드로 Clay 스타일 맞추기 어려움.

**react-big-calendar**: 커스텀 이벤트 렌더링 지원하나, 기본 스타일이 무거워 Clay 스타일로 전환하는 데 CSS 작업량이 큼. `window` 의존으로 SSR 주의 필요.

**커스텀 구현 (date-fns)**: date-fns로 날짜 계산, CSS Grid로 7×6 월간 그리드 렌더링. 단순한 요구사항 범위에서 구현 난이도가 낮고, Clay 토큰 완전 반영 가능.

---

## Decision

**선택: 커스텀 구현 — date-fns + CSS Grid**

- **날짜 계산**: `date-fns` (`startOfMonth`, `endOfMonth`, `eachDayOfInterval`, `getDay` 등)
- **그리드 렌더링**: CSS Grid 7열, 각 셀에 날짜 숫자 + EventChip 목록
- **EventChip**: `채널 색상(brand-color) + 일정 제목` 단순 배지. Clay `rounded-sm`(8px) 적용
- **월 이동**: `useState`로 현재 연·월 관리, 이전/다음 버튼으로 ±1개월 이동

---

## Consequences

**얻은 것**
- Clay 디자인 토큰(canvas, brand-color, rounded)을 컴포넌트 레벨에서 완전 제어
- 사용하지 않는 라이브러리 기능 없음 — 번들 크기 최소
- 포트폴리오에서 캘린더 그리드 직접 구현 이력 확보

**감수한 것 (Known Trade-offs)**
- 날짜 경계 계산(첫 주 빈 셀, 마지막 주 빈 셀)을 직접 구현해야 함
- EventChip이 셀 높이를 초과할 때 `+N more` 처리를 직접 구현해야 함

**구현 범위 (Out of Scope)**
- 주간/일간 뷰
- 이벤트 드래그앤드롭
- 반복 일정 렌더링

---

## References

- [date-fns 공식 문서](https://date-fns.org/docs/)
- [MDN CSS Grid Layout](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout)
