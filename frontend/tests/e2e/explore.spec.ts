import { test, expect } from "@playwright/test";

test("Guest: 채널 목록 표시", async ({ page }) => {
  await page.goto("/explore");
  await expect(page.getByText("카카오 공식")).toBeVisible();
  await expect(page.getByText("구글 공식")).toBeVisible();
});

test("Guest: 구독 버튼 클릭 시 /login 이동", async ({ page }) => {
  await page.goto("/explore");
  await page.getByRole("button", { name: "구독" }).first().click();
  await expect(page).toHaveURL("/login");
});

test("Member: 구독 채널은 구독취소 버튼 표시", async ({ page }) => {
  await page.context().addCookies([
    { name: "mock-session", value: "member", domain: "localhost", path: "/" },
  ]);
  await page.goto("/explore");
  // 앨리스는 channelId 1,2 구독 중 → 카카오 공식(id=1)은 "구독취소" 표시
  await expect(page.getByRole("button", { name: "구독취소" }).first()).toBeVisible();
});

test("검색어 입력 시 결과 필터링", async ({ page }) => {
  await page.goto("/explore");
  await page.getByPlaceholder("채널 검색").fill("카카오");
  await page.waitForTimeout(400);
  await expect(page.getByText("카카오 공식")).toBeVisible();
  await expect(page.getByText("구글 공식")).not.toBeVisible();
});
