# 브랜치 전략

이 프로젝트는 `main` / `dev` 기반의 브랜치 전략을 사용합니다.

## 브랜치 구조

```
main          ← 안정 버전 (향후 배포)
 └── dev      ← 개발 통합. 모든 작업 브랜치가 여기로 머지됨
      ├── feat/#1-캘린더-메인-페이지
      ├── feat/#3-채널-탐색-페이지
      └── fix/#7-이벤트-날짜-오류
```

| 브랜치 | 용도 | 머지 대상 |
|--------|------|-----------|
| `main` | 안정 버전. 배포 기준 | — |
| `dev` | 개발 통합. 모든 작업 브랜치가 여기로 머지됨 | `main` |
| `feat/#이슈번호-설명` | 새로운 기능 개발 | `dev` |
| `fix/#이슈번호-설명` | 버그 수정 | `dev` |
| `docs/#이슈번호-설명` | 문서 작업 | `dev` |
| `chore/#이슈번호-설명` | 빌드, 설정 등 기타 작업 | `dev` |

## 브랜치 네이밍 규칙

```
타입/#이슈번호-간단한-설명
```

- 이슈 번호는 GitHub 이슈 번호를 사용합니다.
- 설명은 소문자 한글 또는 영문, 단어 구분은 `-`(하이픈)으로 합니다.

### 예시

```
feat/#1-캘린더-메인-페이지
feat/#3-채널-탐색-페이지
fix/#7-이벤트-날짜-오류
docs/#10-api-명세-수정
chore/#12-msw-핸들러-추가
```

## 워크플로우

### 단순 기능 (Issue 1개 → PR 1개)

1. **Issue 생성** — GitHub 이슈 템플릿으로 이슈 생성
2. **브랜치 생성** — `dev`에서 이슈 번호 기반 브랜치 생성
   ```bash
   git checkout dev && git pull origin dev
   git checkout -b feat/#3-채널-탐색-페이지
   ```
3. **작업 및 커밋** — [커밋 컨벤션](commit-convention.md)에 맞춰 커밋
4. **PR 생성** — `dev` 대상으로 PR 생성 (`Closes #이슈번호` 포함)
5. **머지** — 셀프 리뷰 후 `dev`에 머지. Issue 자동 close

### 복잡한 기능 (Parent Issue + Sub-task)

기능이 커서 한 PR이 과도하게 커질 경우 sub-task로 분리합니다.

1. **Parent Issue 생성** — 전체 기능 범위를 정의. Sub-tasks 섹션에 하위 작업 목록 작성
2. **Sub-task Issue 생성** — 각 하위 작업마다 별도 Issue 생성
3. **Sub-task 브랜치 → PR** — 각 sub-task는 `dev` 기반 브랜치에서 개발 후 PR
   - 중간 PR: `Part of #N, Closes #M` (parent는 열어두고 sub-task만 close)
   - 마지막 PR: `Part of #N, Closes #M, Closes #N` (parent까지 close)
4. **Parent Issue close** — 모든 sub-task 완료 시 parent 자동 close

### 운영 핫픽스

운영 중 긴급 수정이 필요한 경우 `main`에서 직접 분기합니다.

```bash
git checkout main && git pull origin main
git checkout -b fix/#이슈번호-긴급-설명
```

PR을 `main` 대상으로 생성 후 머지. 이후 `dev`에 백포팅:

```bash
git checkout dev && git merge main
```

## AI Agent 워크플로우

AI Agent(Claude Code)는 아래 순서를 반드시 따릅니다.

1. 작업 시작 전 `gh issue create`로 Issue 생성
2. 발급된 이슈 번호로 브랜치 생성 (`dev` 기반)
3. 작업 완료 후 `gh pr create`로 PR 생성 (`dev` 대상)
4. PR 본문에 `Closes #이슈번호` 또는 `Part of #N, Closes #M` 명시
