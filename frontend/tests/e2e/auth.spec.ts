import { test, expect } from "@playwright/test";

test("Guest: GlobalHeader에 로그인 버튼 표시", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "로그인" })).toBeVisible();
  await expect(page.getByText("앨리스")).not.toBeVisible();
});

test("Member: GlobalHeader에 닉네임 표시, 로그인 버튼 없음", async ({ page }) => {
  await page.context().addCookies([
    { name: "mock-session", value: "member", domain: "localhost", path: "/" },
  ]);
  await page.goto("/");
  await expect(page.getByText("앨리스")).toBeVisible();
  await expect(page.getByRole("link", { name: "로그인" })).not.toBeVisible();
});

test("Member: 로그아웃 클릭 시 로그인 버튼으로 전환", async ({ page }) => {
  await page.context().addCookies([
    { name: "mock-session", value: "member", domain: "localhost", path: "/" },
  ]);
  await page.goto("/");
  await page.getByRole("button", { name: "로그아웃" }).click();
  await expect(page.getByRole("link", { name: "로그인" })).toBeVisible();
});
