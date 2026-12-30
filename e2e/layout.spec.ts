import { expect, test } from '@playwright/test'
import { openKit } from './helpers'

test('a phone loads the phone design and never the desktop chunk', async ({ browser }) => {
  const { context, page, requests, errors } = await openKit(browser, {
    width: 390,
    height: 844,
    theme: 'light',
    lang: 'en',
  })
  await expect(page.locator('[data-layout="phone"]')).toBeVisible()
  await expect(page.locator('aside')).toHaveCount(0)
  expect(requests.some((u) => /DesktopApp/.test(u)), 'desktop chunk fetched on phone').toBe(false)
  expect(requests.some((u) => /PhoneApp/.test(u)), 'phone chunk not fetched').toBe(true)
  expect(errors).toEqual([])
  await context.close()
})

test('a computer loads the computer design and never the phone chunk', async ({ browser }) => {
  const { context, page, requests, errors } = await openKit(browser, {
    width: 1280,
    height: 720,
    theme: 'light',
    lang: 'en',
  })
  await expect(page.locator('[data-layout="computer"]')).toBeVisible()
  const aside = page.locator('aside')
  await expect(aside).toHaveCount(1)
  const box = await aside.boundingBox()
  expect(Math.round(box?.width ?? 0), 'side bar width').toBe(248)
  expect(requests.some((u) => /PhoneApp/.test(u)), 'phone chunk fetched on computer').toBe(false)
  expect(requests.some((u) => /DesktopApp/.test(u)), 'desktop chunk not fetched').toBe(true)
  expect(errors).toEqual([])
  await context.close()
})

test('a tablet shows the phone design centred, at most 560 px wide', async ({ browser }) => {
  const { context, page } = await openKit(browser, { width: 800, height: 900, theme: 'light', lang: 'en' })
  const shell = page.locator('[data-layout="phone"]')
  const box = await shell.boundingBox()
  expect(box).not.toBeNull()
  if (!box) return
  expect(box.width).toBeLessThanOrEqual(560)
  expect(Math.abs(box.x - (800 - box.x - box.width))).toBeLessThanOrEqual(2)
  await context.close()
})

test('resizing across 1100 px swaps the design while keeping the page', async ({ browser }) => {
  const { context, page, errors } = await openKit(browser, {
    width: 1280,
    height: 720,
    theme: 'light',
    lang: 'en',
  })
  await expect(page.locator('[data-layout="computer"]')).toBeVisible()
  await page.setViewportSize({ width: 800, height: 900 })
  await expect(page.locator('[data-layout="phone"]')).toBeVisible()
  await page.setViewportSize({ width: 1200, height: 800 })
  await expect(page.locator('[data-layout="computer"]')).toBeVisible()
  // language survives the swap
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  expect(errors).toEqual([])
  await context.close()
})
