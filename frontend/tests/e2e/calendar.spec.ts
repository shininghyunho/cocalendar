import { test, expect } from "@playwright/test";

test("Guest: 캘린더 메인 — 이번 달 헤더 표시", async ({ page }) => {
  await page.goto("/");
  const now = new Date();
  const monthLabel = `${now.getFullYear()}년 ${now.getMonth() + 1}월`;
  await expect(page.getByText(monthLabel)).toBeVisible();
});

test("Guest: 캘린더 메인 — 채널 필터 사이드바 표시", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("카카오 공식")).toBeVisible();
  await expect(page.getByText("구글 공식")).toBeVisible();
});

test("Member: 캘린더 메인 — 구독 채널이 기본 선택", async ({ page }) => {
  await page.context().addCookies([
    { name: "mock-session", value: "member", domain: "localhost", path: "/" },
  ]);
  await page.goto("/");
  const kakaoCheckbox = page.getByRole("checkbox", { name: "카카오 공식" });
  await expect(kakaoCheckbox).toBeChecked();
});
