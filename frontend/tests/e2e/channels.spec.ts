import { test, expect } from "@playwright/test";

test("채널 상세 — 채널 이름과 일정 목록 표시", async ({ page }) => {
  await page.goto("/channels/1");
  await expect(page.getByText("카카오 공식")).toBeVisible();
  await expect(page.getByText("카카오 if 컨퍼런스 2026")).toBeVisible();
});

test("Guest: 일정 추가 버튼 미표시", async ({ page }) => {
  await page.goto("/channels/1");
  await expect(page.getByRole("button", { name: "일정 추가" })).not.toBeVisible();
});

test("Owner: 일정 추가 버튼 표시 및 모달 열림", async ({ page }) => {
  // mockAdminUser(id=2)가 채널 1의 ownerId=2
  await page.context().addCookies([
    { name: "mock-session", value: "admin", domain: "localhost", path: "/" },
  ]);
  await page.goto("/channels/1");
  await page.getByRole("button", { name: "일정 추가" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});
