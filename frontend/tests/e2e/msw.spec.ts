import { test, expect } from '@playwright/test'

async function waitForMSW(page: import('@playwright/test').Page) {
  await page.waitForFunction(
    () =>
      navigator.serviceWorker.controller !== null &&
      navigator.serviceWorker.controller.state === 'activated',
    { timeout: 10000 }
  )
}

test.describe('MSW smoke test', () => {
  test('GET /channels — 인증 없이 채널 목록 반환', async ({ page }) => {
    await page.goto('/')
    await waitForMSW(page)

    const response = await page.evaluate(() =>
      fetch('/channels').then((r) => r.json())
    )

    expect(Array.isArray(response)).toBe(true)
    expect(response.length).toBeGreaterThan(0)
    expect(response[0]).toMatchObject({ name: '카카오 공식', color: '#FFCD00' })
  })

  test('GET /users/me — 인증 없이 접근 시 401', async ({ page }) => {
    await page.goto('/')
    await waitForMSW(page)

    const status = await page.evaluate(() =>
      fetch('/users/me').then((r) => r.status)
    )

    expect(status).toBe(401)
  })

  test('GET /users/me — mock-session=member 쿠키 주입 시 사용자 정보 반환', async ({
    page,
    context,
  }) => {
    await context.addCookies([
      { name: 'mock-session', value: 'member', domain: 'localhost', path: '/' },
    ])
    await page.goto('/')
    await waitForMSW(page)

    const response = await page.evaluate(() =>
      fetch('/users/me', { credentials: 'include' }).then((r) => r.json())
    )

    expect(response).toMatchObject({ nickname: '앨리스', role: 'MEMBER' })
  })
})
