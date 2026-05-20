import { test, expect } from "@playwright/test";

test("/ 페이지 렌더링", async ({ page }) => {
  await page.goto("/");
  // MonthlyCalendar의 월 헤딩이 보여야 함
  const now = new Date();
  const monthLabel = `${now.getFullYear()}년 ${now.getMonth() + 1}월`;
  await expect(page.getByText(monthLabel)).toBeVisible();
});

test("/explore 페이지 렌더링", async ({ page }) => {
  await page.goto("/explore");
  await expect(page.getByPlaceholder("채널 검색")).toBeVisible();
});

test("/channels/:id 페이지 렌더링", async ({ page }) => {
  await page.goto("/channels/1");
  await expect(page.getByRole("heading", { name: "카카오 공식" })).toBeVisible();
});

test("/channels/new 페이지 렌더링 (Guest → /login)", async ({ page }) => {
  await page.goto("/channels/new");
  await expect(page).toHaveURL("/login");
});

test("/login 페이지 렌더링", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "로그인" })).toBeVisible();
});

test("/admin 페이지 렌더링 (Guest → /)", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL("/");
});

test("GlobalHeader — 로고와 탐색 링크 표시", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "cocalendar" })).toBeVisible();
  await expect(page.getByRole("link", { name: "탐색" })).toBeVisible();
  await expect(page.getByRole("link", { name: "로그인" })).toBeVisible();
});
