import { expect, test } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

test('search shortcut, IME, Esc and independent filters', async ({page}) => {
  await page.goto('/')
  await page.getByRole('radio', { name: '反馈' }).check()
  await page.keyboard.press('/')
  const input = page.getByRole('searchbox')
  await expect(input).toBeFocused()
  await input.fill('Dialog')
  await expect(page.locator('.at-index-item')).toHaveCount(1)
  await input.dispatchEvent('keydown', { key: 'Escape', isComposing: true })
  await expect(input).toHaveValue('Dialog')
  await page.keyboard.press('Escape')
  await expect(input).toHaveValue('')
  await expect(page.locator('.at-index-item')).toHaveCount(5)
  await page.getByRole('radio', { name: '全部' }).check()
  await page.getByRole('button', { name: '文本输入' }).click()
  const field = page.getByLabel('项目名称')
  await field.fill('')
  await expect(field).toHaveAttribute('aria-invalid','true')
  await field.press('/')
  await expect(field).toHaveValue('/')
})

test('dialog traps shortcuts and restores keyboard focus', async ({page}) => {
  await page.goto('/')
  await page.getByRole('button', { name:'对话框' }).click()
  const trigger = page.getByRole('button', { name:'归档图纸' })
  await trigger.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('/')
  await expect(page.getByRole('searchbox')).not.toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})

test('narrow view restores original entry and scroll position', async ({page}) => {
  await page.setViewportSize({width:390,height:760})
  await page.goto('/')
  const entry = page.getByRole('button', { name:'时间线' })
  await entry.scrollIntoViewIfNeeded()
  const top = await page.evaluate(() => scrollY)
  await entry.click()
  const back = page.getByRole('button', { name:'返回组件索引' })
  await expect(back).toBeFocused()
  await back.press('Enter')
  await expect(entry).toBeFocused()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(top,0)
})

test('resource, cancellation, races and pending button prevention', async ({ page }) => {
  await page.goto('/tests/lab.html')
  const value = page.locator('output')
  const click = async (name: string) => page.getByRole('button', {name,exact:true}).click()
  await expect(value).toHaveText('A-empty-loading')
  const button = page.getByText('submit 0')
  const size = await button.boundingBox()
  await button.press('Enter')
  await click('B')
  await expect(value).toHaveText('B-empty-loading')
  await click('new')
  await click('old')
  await expect(value).toHaveText('B-new-idle')
  await expect(button).toBeVisible()
  expect((await button.boundingBox())?.width).toBe(size?.width)
  await click('refresh')
  await click('fail')
  await expect(value).toHaveText('B-new-error')
  await click('refresh')
  await expect(value).toHaveText('B-new-loading')
  await click('cancel')
  await click('fail')
  await expect(value).toHaveText('B-new-idle')
})

test('broken image retries only the failed preview', async ({ page }) => {
  let calls = 0
  await page.route('**/fixture.svg', route => ++calls === 1 ? route.abort() : route.fulfill({
    contentType:'image/svg+xml', body:'<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"/>'
  }))
  await page.goto('/tests/lab.html')
  await page.getByRole('button', {name:'重试'}).click()
  const trigger = page.getByRole('button', {name:'图纸'})
  await trigger.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})

for (const colorScheme of ['light','dark'] as const) {
  test('accessible catalog and desk in ' + colorScheme, async ({page}) => {
    await page.emulateMedia({colorScheme, reducedMotion:'reduce'})
    for (const path of ['/', '/#examples']) {
      await page.goto(path)
      await expect(page.locator('.at-index-item').first()).toBeVisible()
      const {violations} = await new AxeBuilder({page}).analyze()
      expect(violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([])
      expect(await page.locator('.drawing img').last().evaluate(e => getComputedStyle(e).transitionDuration)).toBe('0s')
    }
  })
}

test('reconnecting does not light the studio or allow writes before a successful read', async ({page}) => {
  await page.goto('/#examples')
  const save = page.getByRole('button', {name:'确认图纸', exact:true})
  await expect(save).toBeEnabled()
  await page.getByRole('button', {name:'模拟离线'}).click()
  await expect(save).toBeDisabled()
  const reconnect = page.getByRole('button', {name:'重新连接'})
  await expect(reconnect).toBeEnabled()
  await reconnect.click()
  await expect(reconnect).toHaveAttribute('aria-busy','true')
  await expect(save).toBeDisabled()
  await expect(page.locator('.at-ambient')).toHaveAttribute('data-state','offline')
  await expect(save).toBeEnabled()
  await expect(page.locator('.at-ambient')).toHaveAttribute('data-state','online')
})
