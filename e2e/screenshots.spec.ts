import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { LANGS, THEMES, VIEWPORTS, openKit } from './helpers'

/* Every screen (the kit test page, for now) in both languages, light and dark, on every viewport.
   Files are written to screenshots/ and committed; CI uploads them as an artifact. */
test('screenshots: phone, tablet and computer, light and dark, rw and en', async ({ browser }) => {
  test.setTimeout(180_000)
  const outDir = join(process.cwd(), 'screenshots')
  mkdirSync(outDir, { recursive: true })

  for (const vp of VIEWPORTS) {
    for (const theme of THEMES) {
      for (const lang of LANGS) {
        const { context, page, errors } = await openKit(browser, {
          width: vp.width,
          height: vp.height,
          theme,
          lang,
        })
        const label = `${vp.name} ${theme} ${lang}`

        // Deterministic captures: load every card image (they are lazy) and all fonts before shooting.
        await page.evaluate(async () => {
          const images = [...document.images]
          for (const img of images) img.loading = 'eager'
          await Promise.all(
            images.map((img) =>
              img.complete
                ? Promise.resolve()
                : new Promise<void>((resolve) => {
                    img.addEventListener('load', () => resolve(), { once: true })
                    img.addEventListener('error', () => resolve(), { once: true })
                  }),
            ),
          )
          await document.fonts.ready
        })

        // No horizontal overflow, including at 360 px.
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        )
        expect(overflow, `${label}: horizontal overflow`).toBeLessThanOrEqual(0)

        await expect(page.locator('html')).toHaveAttribute('lang', lang)
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        expect(errors, label).toEqual([])

        // Full-page capture: unstick pinned bars so they appear once, at the bottom of the page.
        await page.evaluate(() => {
          document.querySelectorAll<HTMLElement>('.sticky').forEach((el) => {
            el.style.position = 'static'
          })
        })
        await page.screenshot({
          path: join(outDir, `kit-${vp.name}-${theme}-${lang}.png`),
          fullPage: true,
        })
        await context.close()
      }
    }
  }
})
