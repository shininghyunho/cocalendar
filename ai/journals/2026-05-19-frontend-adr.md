# 2026-05-19 — frontend-adr

## 이번 세션에서 한 일
- ADR-0008: 캘린더 라이브러리 — 커스텀 구현(date-fns + CSS Grid) 채택
- PAGES.md 캘린더 라이브러리 TBD 해소, 결정 보류 항목 제거
- ADR-0009: UI 프로토타이핑 방법론 — 텍스트 명세(PAGES.md) 채택
- ADR-0010: 디자인 시스템 — Clay 스타일(getdesign.md) + Tailwind CSS 채택
- 채널 필터 UX ADR 미작성 결정 (제품 정책 → PAGES.md에 이미 명세)
- ROADMAP 7단계(마일스톤) 제거 및 단계 재정렬
- 6단계 산출물 보완 — ERD·DB 스키마·API 명세 추가, 완료 → 진행 중으로 되돌림

## 다음 세션에서 할 일
1. **ERD 설계** — Entity 도출(User, Channel, Event, Subscription 등), 관계 정의 → `docs/ERD.md`
2. **DB 스키마** — PostgreSQL DDL 수준 → `docs/DB.md`
3. **API 명세** — 엔드포인트별 req/res schema → `docs/API.md`
4. **ROADMAP 구현 진입 조건 추가** — 7단계 진입 체크리스트(ERD·API 명세·DB 스키마 완성) 명시

## ADR 작성 필요
- 이번 세션 결정은 ADR-0008~0010으로 모두 작성 완료
