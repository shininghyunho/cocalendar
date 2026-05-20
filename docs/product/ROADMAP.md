# Roadmap

> **역할**: 개발 단계 지도 — 현재 위치와 다음 단계를 AI와 사람 모두에게 알려주는 문서  
> **대상**: AI 에이전트 (현재 단계 파악용), 개발자  
> **갱신 시점**: 단계 완료 시 상태 업데이트, 단계 추가·변경 시

언제든 수정 가능한 living document. 단계별 완료 기준은 최소 산출물 기준.

## 단계

| # | 단계 | 핵심 질문 | 산출물 | 상태 |
|---|------|----------|--------|------|
| 1 | 아이디어 초안 | 어떤 문제를 푸는가? | `docs/proposal.md` | ✅ 완료 |
| 2 | AI 전략 | AI와 어떻게 협업하는가? | CLAUDE.md, skills, journals 체계 | ✅ 완료 |
| 3 | MVP 기능 추출 | 무엇을 만드는가? (P0/P1) | `docs/proposal.md` MVP 범위 | ✅ 완료 |
| 4 | PRD | 요구사항을 명확히 정의했는가? | `docs/PRD.md` | ✅ 완료 |
| 5 | UI 프로토타입 | 사용자 흐름이 자연스러운가? | `docs/PAGES.md`, `docs/DESIGN.md` | ✅ 완료 |
| 6 | 아키텍처 설계 | 어떻게 만드는가? | ADR, 기술 스택 확정, ERD, DB 스키마, API 명세 | ✅ 완료 |
| 7 | 구현 | 동작하는 코드가 있는가? | 코드베이스 | 🔄 진행 중 |
| 8 | 테스트 | 주요 플로우가 검증됐는가? | 통합 테스트 통과 | 🔲 미시작 |
| 9 | 배포 | 외부에서 접근 가능한가? | 운영 URL (플랫폼 미확정) | 🔲 미시작 |

## 7단계 진입 체크리스트

구현 진입 전 아래 항목이 모두 완료되어야 합니다.

- [x] ERD 확정 — users·channels·events·subscriptions 4개 엔티티 (`docs/ERD.md`)
- [x] DB 스키마 확정 — PostgreSQL DDL, Flyway 마이그레이션 구조 (`docs/DB.md`)
- [x] API 명세 확정 — 18개 엔드포인트 (Auth·Users·Channels·Events·Calendar·Subscriptions·Admin) (`docs/API.md`)
- [x] 핵심 ADR 완료 — ADR-0011 Flyway, ADR-0012 REST URL 컨벤션

> 모든 항목 완료 → 7단계 구현 진입 가능

## 현재 위치

**7단계 구현 진행 중. Frontend-first 전략으로 Next.js 구현 시작.**
