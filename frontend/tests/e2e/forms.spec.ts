import { test, expect } from "@playwright/test";

test("Guest: /channels/new 접근 시 /login 이동", async ({ page }) => {
  await page.goto("/channels/new");
  await expect(page).toHaveURL("/login");
});

test("Member: /channels/new 채널 생성 후 채널 상세로 이동", async ({ page }) => {
  await page.context().addCookies([
    { name: "mock-session", value: "member", domain: "localhost", path: "/" },
  ]);
  await page.goto("/channels/new");
  await page.getByPlaceholder("채널 이름").fill("테스트 채널");
  await page.getByPlaceholder("설명 (선택)").fill("테스트 설명");
  await page.getByRole("button", { name: "채널 만들기" }).click();
  await expect(page).toHaveURL(/\/channels\/\d+/);
});

test("Guest: /admin 접근 시 / 이동", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL("/");
});

test("Admin: /admin 채널 목록 표시", async ({ page }) => {
  await page.context().addCookies([
    { name: "mock-session", value: "admin", domain: "localhost", path: "/" },
  ]);
  await page.goto("/admin");
  await expect(page.getByText("카카오 공식")).toBeVisible();
});
