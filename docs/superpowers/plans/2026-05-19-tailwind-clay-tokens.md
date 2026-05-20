# Tailwind CSS + Clay Token Mapping — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Map all Clay design tokens from `DESIGN.md` into Tailwind CSS v4's `@theme` block and set up Inter font, so utilities like `bg-canvas`, `text-brand-pink`, `rounded-clay-lg` are available project-wide.

**Architecture:** Tailwind v4 uses CSS-first configuration — tokens go directly into `globals.css` via `@theme {}` (no `tailwind.config.ts` needed). Inter is loaded via `next/font/google` and applied to `<body>` in `layout.tsx`.

**Tech Stack:** Next.js 16, Tailwind CSS v4, `next/font/google`

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `frontend/src/app/globals.css` | Modify | Full Clay `@theme` token block |
| `frontend/src/app/layout.tsx` | Modify | Inter font setup, remove Geist |

---

### Task 1: Issue + Branch 생성

**Files:** 없음 (Git 작업만)

- [ ] **Step 1: Issue 생성**

```bash
gh issue create \
  --title "[chore] Tailwind CSS + Clay 디자인 토큰 설정" \
  --label "chore" \
  --body "## 목적
DESIGN.md의 Clay 토큰 전체를 Tailwind v4 \`@theme\`에 매핑.
Inter 폰트(next/font/google) 적용.

## 산출물
- \`bg-canvas\`, \`text-ink\`, \`bg-brand-pink\` 등 Tailwind 유틸리티 사용 가능
- \`text-display-xl\`, \`text-body-md\` 등 타이포그래피 스케일 사용 가능
- 다크모드 제거 (Clay는 라이트 전용)"
```

이슈 번호를 메모해둔다 (이하 `<N>`으로 표기).

- [ ] **Step 2: dev에서 브랜치 생성**

```bash
git checkout dev && git pull origin dev
git checkout -b chore/#<N>-tailwind-clay-tokens
```

- [ ] **Step 3: Checkpoint — 사용자 브리핑 후 대기**

```
## Task 1 완료

**한 일**: Issue #<N> 생성, 브랜치 `chore/#<N>-tailwind-clay-tokens` 생성
**다음 단계**: Task 2 — layout.tsx에서 Geist → Inter 교체
```

계속 진행할까요?

---

### Task 2: Inter 폰트 설정

**Files:**
- Modify: `frontend/src/app/layout.tsx`

- [ ] **Step 1: layout.tsx 전체 교체**

```ts
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import GlobalHeader from "@/components/GlobalHeader";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "cocalendar",
  description: "관심 채널을 구독하면 일정이 내 캘린더에 자동 통합되는 앱",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${inter.className} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <GlobalHeader />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: 빌드 확인**

```bash
cd frontend && npm run build 2>&1 | tail -20
```

Expected: `✓ Compiled successfully` (또는 `Route (app)` 테이블 출력 후 성공)

- [ ] **Step 3: Checkpoint — 사용자 브리핑 후 대기**

```
## Task 2 완료

**한 일**: Geist → Inter(400/500/600) 교체, 빌드 통과 확인
**다음 단계**: Task 3 — globals.css에 Clay 토큰 전체 매핑
```

계속 진행할까요?

---

### Task 3: Clay 토큰 전체 매핑

**Files:**
- Modify: `frontend/src/app/globals.css`

- [ ] **Step 1: globals.css 전체 교체**

```css
@import "tailwindcss";

@theme {
  /* ===== Colors ===== */

  /* Base */
  --color-primary: #0a0a0a;
  --color-primary-active: #1f1f1f;
  --color-primary-disabled: #e5e5e5;
  --color-ink: #0a0a0a;
  --color-body: #3a3a3a;
  --color-body-strong: #1a1a1a;
  --color-muted: #6a6a6a;
  --color-muted-soft: #9a9a9a;
  --color-hairline: #e5e5e5;
  --color-hairline-soft: #f0f0f0;

  /* Canvas / Surface */
  --color-canvas: #fffaf0;
  --color-surface-soft: #faf5e8;
  --color-surface-card: #f5f0e0;
  --color-surface-strong: #ebe6d6;
  --color-surface-dark: #0a1a1a;
  --color-surface-dark-elevated: #1a2a2a;

  /* On colors */
  --color-on-primary: #ffffff;
  --color-on-dark: #ffffff;
  --color-on-dark-soft: #a0a0a0;

  /* Brand palette */
  --color-brand-pink: #ff4d8b;
  --color-brand-teal: #1a3a3a;
  --color-brand-lavender: #b8a4ed;
  --color-brand-peach: #ffb084;
  --color-brand-ochre: #e8b94a;
  --color-brand-mint: #a4d4c5;
  --color-brand-coral: #ff6b5a;

  /* Semantic */
  --color-success: #22c55e;
  --color-warning: #f59e0b;
  --color-error: #ef4444;

  /* ===== Typography ===== */

  /* Font sizes + line heights */
  --font-size-display-xl: 72px;
  --line-height-display-xl: 1;
  --letter-spacing-display-xl: -2.5px;

  --font-size-display-lg: 56px;
  --line-height-display-lg: 1.05;
  --letter-spacing-display-lg: -2px;

  --font-size-display-md: 40px;
  --line-height-display-md: 1.1;
  --letter-spacing-display-md: -1px;

  --font-size-display-sm: 32px;
  --line-height-display-sm: 1.15;
  --letter-spacing-display-sm: -0.5px;

  --font-size-title-lg: 24px;
  --line-height-title-lg: 1.3;
  --letter-spacing-title-lg: -0.3px;

  --font-size-title-md: 18px;
  --line-height-title-md: 1.4;
  --letter-spacing-title-md: 0px;

  --font-size-title-sm: 16px;
  --line-height-title-sm: 1.4;
  --letter-spacing-title-sm: 0px;

  --font-size-body-md: 16px;
  --line-height-body-md: 1.6;
  --letter-spacing-body-md: 0px;

  --font-size-body-sm: 14px;
  --line-height-body-sm: 1.6;
  --letter-spacing-body-sm: 0px;

  --font-size-label: 13px;
  --line-height-label: 1.4;
  --letter-spacing-label: 0.2px;

  --font-size-caption: 12px;
  --line-height-caption: 1.4;
  --letter-spacing-caption: 0.3px;

  /* Font weights */
  --font-weight-display: 500;
  --font-weight-title: 600;
  --font-weight-body: 400;
  --font-weight-label: 500;

  /* ===== Spacing ===== */
  --spacing-clay-xxs: 4px;
  --spacing-clay-xs: 8px;
  --spacing-clay-sm: 12px;
  --spacing-clay-md: 16px;
  --spacing-clay-lg: 24px;
  --spacing-clay-xl: 32px;
  --spacing-clay-xxl: 48px;
  --spacing-clay-section: 96px;

  /* ===== Border Radius ===== */
  --radius-clay-xs: 6px;
  --radius-clay-sm: 8px;
  --radius-clay-md: 12px;
  --radius-clay-lg: 16px;
  --radius-clay-xl: 24px;
  --radius-clay-pill: 9999px;
  --radius-clay-full: 9999px;
}

body {
  background-color: var(--color-canvas);
  color: var(--color-ink);
}
```

- [ ] **Step 2: 빌드 확인**

```bash
cd frontend && npm run build 2>&1 | tail -20
```

Expected: `✓ Compiled successfully`

- [ ] **Step 3: Checkpoint — 사용자 브리핑 후 대기**

```
## Task 3 완료

**한 일**: globals.css에 Clay 토큰 전체 매핑 (colors 28종, typography 11 스케일, spacing 8종, radius 7종)
**다음 단계**: Task 4 — E2E 검증, 커밋, PR 생성
```

계속 진행할까요?

---

### Task 4: 검증 + 커밋 + PR

**Files:** 없음 (Git 작업만)

- [ ] **Step 1: E2E 스모크 테스트 실행**

```bash
cd frontend && npm run test:e2e 2>&1
```

Expected:
```
Running 7 tests using 1 worker
7 passed
```

- [ ] **Step 2: 커밋**

```bash
git add frontend/src/app/globals.css frontend/src/app/layout.tsx
git commit -m "chore: Tailwind CSS + Clay 디자인 토큰 설정 (#<N>)

- globals.css: Clay 토큰 전체 @theme 매핑
  (colors 28종, typography 11 스케일, spacing 8종, radius 7종)
- layout.tsx: Geist → Inter(400/500/600) 교체
- 다크모드 제거 (Clay 라이트 전용)

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"
```

- [ ] **Step 3: PR 생성**

```bash
git push -u origin chore/#<N>-tailwind-clay-tokens

gh pr create --base dev \
  --title "chore: Tailwind CSS + Clay 디자인 토큰 설정 (#<N>)" \
  --body "## 변경 내용

- \`globals.css\`: Clay 토큰 전체 \`@theme\` 매핑
  - colors 28종 (\`bg-canvas\`, \`text-ink\`, \`bg-brand-pink\` 등)
  - typography 11 스케일 (\`text-display-xl\` ~ \`text-caption\`)
  - spacing 8종 (\`p-clay-xxs\` ~ \`p-clay-section\`)
  - radius 7종 (\`rounded-clay-xs\` ~ \`rounded-clay-full\`)
- \`layout.tsx\`: Geist → Inter(400/500/600) 교체
- 다크모드 제거

## 검증

\`\`\`
Running 7 tests using 1 worker
7 passed
\`\`\`

Closes #<N>"
```

- [ ] **Step 4: Checkpoint — 사용자 브리핑 후 대기**

```
## Task 4 완료

**한 일**: E2E 7 passed 확인, 커밋, PR 생성
**다음 단계**: PR 머지 후 MSW 설치 및 API 핸들러 작업(Step 2-4)으로 이동
```

작업이 완료됐습니다.
