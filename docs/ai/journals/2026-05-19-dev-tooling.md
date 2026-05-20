# 2026-05-19 — dev-tooling

## 이번 세션에서 한 일

- ROADMAP 7단계 진입 체크리스트 추가 (6단계 완료 처리)
- `master → main` 이름 변경, `dev` 브랜치 생성 및 GitHub 기본 브랜치 설정
- `.github/ISSUE_TEMPLATE/` 4종 (feat/fix/docs/chore) + PR 템플릿 작성
- `docs/branch-strategy.md` 작성 (main/dev 구조, 단순/복잡 워크플로우, AI Agent 규칙)
- `CLAUDE.md` Issue/PR 워크플로우 섹션 추가
- Next.js 라우팅 골격 생성 PR #3 머지 (6개 페이지 + GlobalHeader)
- Prettier + husky + lint-staged 설정 (PR #6, `dev` 대상)
- GitHub Actions CI 설정 (PR #8, `dev` 대상)
- Playwright E2E 기본 설정 작업 시작 (Issue #9, 브랜치 생성까지 완료)

## 다음 세션에서 할 일

1. **Playwright 작업 마무리** — 테스트 실행 검증, PR 생성 및 머지
2. **PR #6, #8 머지** — Prettier/husky, CI PR을 dev에 머지
3. **Step 2-3**: Tailwind CSS + Clay 디자인 토큰 설정 (Issue #3 sub-task)
4. **Step 2-4**: MSW 설치 및 API 핸들러 작성 (18개 엔드포인트)

## ADR 작성 필요

- [ ] GitHub Issue/PR 전략 (기능 단위 + sub-task 구조) — 팀 컨벤션으로 확립됐으나 ADR 미작성
