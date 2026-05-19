# 2026-05-19 — erd-design

## 이번 세션에서 한 일
- ERD 설계 (`docs/ERD.md`): users·channels·events·subscriptions 4개 엔티티, 관계·컬럼·제약·인덱스 명세
- DB 스키마 작성 (`docs/DB.md`): PostgreSQL DDL + Flyway 마이그레이션 구조 (migration/·seed/ 경로 분리)
- API 명세 작성 (`docs/API.md`): Auth·Users·Channels·Events·Calendar·Subscriptions·Admin 총 18개 엔드포인트
- ADR-0011: DB 마이그레이션 도구 Flyway 채택
- ADR-0012: REST URL 컨벤션 혼합 전략 (도메인 자원=엄격한 REST, Auth=유연한 REST)
- CLAUDE.md 작업 규칙 3개 보강: 추가 기능 도입 기준, 다단계 작업 중단·브리핑, Model Switching 강화

## 다음 세션에서 할 일
1. **ROADMAP 7단계 진입 체크리스트 추가** — ERD·DB·API 명세 완성 기준으로 구현 진입 조건 명시
2. **Next.js 프로젝트 세팅** — Frontend-first 전략으로 전환. MSW로 API 모킹하며 UI 먼저 구현
3. **페이지별 UI 구현** — PAGES.md 기준으로 각 페이지 구현하며 API 명세 보정
4. **API 명세 확정 후 백엔드 구현** — UI 구현 중 발견한 누락·수정 사항을 반영해 백엔드 착수

> **전략 변경 이유**: Frontend-first + MSW 모킹으로 실제 UI 사용 기반에서 API를 검증한 뒤 백엔드를 구현하면,
> 설계 단계에서 놓친 필드·엔드포인트를 낮은 비용으로 발견할 수 있다.

## ADR 작성 필요
- 이번 세션 결정은 ADR-0011·0012로 모두 작성 완료
