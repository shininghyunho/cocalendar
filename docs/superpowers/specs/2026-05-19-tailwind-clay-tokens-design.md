# Design Spec: Tailwind CSS + Clay Token Mapping

- **Date**: 2026-05-19
- **Related**: ADR-0010, DESIGN.md

---

## Goal

Map all Clay design tokens from `DESIGN.md` into Tailwind CSS v4's `@theme` block so they become usable utility classes (e.g. `bg-canvas`, `text-brand-pink`, `rounded-lg`). Set up Inter font via `next/font/google` as the Clay Plain Black substitute.

## Success Criteria

- `bg-canvas`, `text-ink`, `bg-brand-pink` etc. work as Tailwind utilities
- `text-display-xl`, `text-body-md` etc. set correct font size + line height
- Body background defaults to `#fffaf0` (cream canvas)
- Inter 400/500/600 loads via `next/font/google`
- No dark mode (removed)
- No regressions in existing pages or E2E smoke tests

---

## Files Changed

### 1. `frontend/src/app/globals.css`

Replace existing `@theme` block and body styles with full Clay token set.

**Colors (25 tokens):**

```css
@theme {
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
}
```

**Typography (font-size + line-height per scale):**

| Token | Size | Line Height | Letter Spacing | Weight |
|---|---|---|---|---|
| display-xl | 72px | 1 | -2.5px | 500 |
| display-lg | 56px | 1.05 | -2px | 500 |
| display-md | 40px | 1.1 | -1px | 500 |
| display-sm | 32px | 1.15 | -0.5px | 500 |
| title-lg | 24px | 1.3 | -0.3px | 600 |
| title-md | 18px | 1.4 | 0 | 600 |
| title-sm | 16px | 1.4 | 0 | 600 |
| body-md | 16px | 1.6 | 0 | 400 |
| body-sm | 14px | 1.6 | 0 | 400 |
| label | 13px | 1.4 | 0.2px | 500 |
| caption | 12px | 1.4 | 0.3px | 400 |

Mapped as `--font-size-*` + `--line-height-*` + `--letter-spacing-*` + `--font-weight-display`/`--font-weight-title` in `@theme`.

**Spacing (8 tokens):**

```
xxs: 4px · xs: 8px · sm: 12px · md: 16px
lg: 24px · xl: 32px · xxl: 48px · section: 96px
```

Mapped as `--spacing-clay-xxs` ... `--spacing-clay-section` (prefixed to avoid conflict with Tailwind defaults).

**Border radius (7 tokens):**

```
xs: 6px · sm: 8px · md: 12px · lg: 16px · xl: 24px · pill/full: 9999px
```

Mapped as `--radius-clay-xs` ... `--radius-clay-full`.

**Body reset:**

```css
body {
  background-color: var(--color-canvas);
  color: var(--color-ink);
}
```

Dark mode media query: removed.

---

### 2. `frontend/src/app/layout.tsx`

```ts
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

// Apply: <body className={inter.className}>
```

---

## Out of Scope

- Component implementation (buttons, cards, etc.) — future tasks
- MSW / API handlers — separate task
- Dark mode support — explicitly excluded (ADR decision)
