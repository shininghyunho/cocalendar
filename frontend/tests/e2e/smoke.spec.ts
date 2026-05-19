import { test, expect } from "@playwright/test";

const pages = [
  { path: "/", title: "캘린더 메인" },
  { path: "/explore", title: "채널 탐색" },
  { path: "/channels/test-id", title: "채널 상세" },
  { path: "/channels/new", title: "채널 생성" },
  { path: "/login", title: "로그인" },
  { path: "/admin", title: "Admin 대시보드" },
];

for (const { path, title } of pages) {
  test(`${path} 페이지 렌더링`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  });
}

test("GlobalHeader — 로고와 탐색 링크 표시", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "cocalendar" })).toBeVisible();
  await expect(page.getByRole("link", { name: "탐색" })).toBeVisible();
  await expect(page.getByRole("link", { name: "로그인" })).toBeVisible();
});
