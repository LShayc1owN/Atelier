import { test, expect } from '@playwright/test'

test('all 18 demos fit a narrow container at large type and return to their entry', async ({ page }) => {
  test.setTimeout(60_000)
  await page.setViewportSize({width:320, height:850})
  await page.goto('/')
  await page.evaluate(() => document.documentElement.style.fontSize = '162.5%')
  const list = page.getByRole('group', {name:'组件索引'})
  await expect(list.locator('button')).toHaveCount(18)
  const entries = await list.locator('button').all()
  for (const item of entries) {
    const name = await item.locator('code').innerText()
    await item.click()
    const back = page.getByRole('button', {name:'返回组件索引'})
    await expect(back).toBeFocused()
    await expect(page.locator('.source')).toContainText(name + 'Example')
    const overflow = await page.locator('.demo').evaluate(root =>
      [root,...root.querySelectorAll('*')].filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 2 &&
        !(el instanceof HTMLInputElement)).map(el => el.tagName + '.' + el.className))
    expect.soft(overflow, name).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBe(320)
    await back.click()
    await expect(item).toBeFocused()
  }
})

test('local storage rejection does not disable disclosures', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
    get() { throw new DOMException('Storage unavailable') }
  }))
  await page.goto('/')
  await page.getByRole('button',{name:'折叠区'}).click()
  const row = page.getByRole('button',{name:/图纸参数/})
  await row.press('Space')
  await expect(row).toHaveAttribute('aria-expanded','true')
  await expect(page.getByText('纸张',{exact:true})).toBeVisible()
  await row.press('Enter')
  await expect(row).toHaveAttribute('aria-expanded','false')
})

test('catalog example supports multi-select by keyboard and text-only controls', async ({page}) => {
  await page.goto('/')
  await page.getByRole('button', {name:'筛选栏'}).click()
  const second = page.getByRole('checkbox',{name:/剖面图/})
  await second.press('Space')
  await expect(page.getByText('已选 5 张图纸')).toBeVisible()
  await second.press('Space')
  await expect(page.getByText('已选 2 张图纸')).toBeVisible()
  await page.getByRole('button', {name:'按钮 Button'}).click()
  const button = page.getByRole('button',{name:'保存图纸'})
  await page.getByRole('radio',{name:'加载中'}).check()
  await expect(button).toHaveAttribute('aria-busy','true')
  await page.getByRole('radio',{name:'禁用'}).check()
  await expect(button).toBeDisabled()
})
