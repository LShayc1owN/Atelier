import { test, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

test('refresh then cancel in one event leaves read cancelled', async ({page}) => {
  await page.goto('/tests/lab.html')
  await page.getByText('refresh-cancel').click()
  await page.getByText('new', {exact:true}).click()
  await expect(page.locator('output')).toHaveText('A-empty-idle')
  await page.getByText('refresh', {exact:true}).click()
  await page.getByText('new', {exact:true}).click()
  await expect(page.locator('output')).toHaveText('A-new-idle')
})

test('late clipboard response cannot report success for another value', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {value: {
      writeText: () => new Promise<void>(resolve => {
        window.addEventListener('resolve-copy', () => resolve(), {once:true})
      })
    }})
  })
  await page.goto('/tests/lab.html')
  await page.getByRole('button',{name:'copy'}).click()
  await page.getByText('B', {exact:true}).click()
  await page.evaluate(() => window.dispatchEvent(new Event('resolve-copy')))
  await expect(page.locator('output')).toContainText('B-')
  await expect(page.getByRole('button', {name:'copy'})).toBeVisible()
  await page.getByRole('button',{name:'copy'}).click()
  await page.evaluate(() => window.dispatchEvent(new Event('resolve-copy')))
  await expect(page.getByRole('button', {name:'已复制'})).toBeVisible()
})

test('data updates cannot reopen a removed image', async ({page}) => {
  await page.route('**/fixture.svg', route => route.fulfill({
    contentType:'image/svg+xml', body:'<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"/>'
  }))
  await page.goto('/tests/lab.html')
  await page.getByRole('button',{name:'图纸'}).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  // Simulate a background data change even while the page is inert.
  await page.getByText('filter', {exact:true}).evaluate((el: HTMLButtonElement) => el.click())
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.getByText('filter', {exact:true}).click()
  await expect(page.getByRole('button',{name:'图纸'})).toBeVisible()
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('workbench maintains selection, pending filter, disclosure and focus during refresh', async ({page}) => {
  await page.goto('/#examples')
  await page.getByRole('radio', {name:'待确认'}).check()
  await page.getByRole('button', {name:/楼梯节点/}).click()
  await page.getByRole('button', {name:/制作时间线/}).click()
  const refresh = page.getByRole('button', {name:'刷新'})
  await refresh.press('Enter')
  await expect(refresh).toHaveAttribute('aria-busy','true')
  await expect(refresh).toBeEnabled()
  await expect(refresh).toBeFocused()
  await expect(page.getByRole('heading', {name:'楼梯节点'})).toBeVisible()
  await expect(page.getByRole('button', {name:/制作时间线/})).toHaveAttribute('aria-expanded','false')
  await page.getByRole('button', {name:'确认图纸', exact:true}).click()
  await expect(page.getByText('当前图纸已移出筛选范围')).toBeVisible()
  await page.getByRole('button', {name:'在列表中显示'}).click()
  await expect(page.locator('.at-index-item[aria-current]')).toContainText('楼梯节点')
  await page.reload()
  await page.getByRole('button', {name:/楼梯节点/}).click()
  await expect(page.getByRole('button', {name:/制作时间线/})).toHaveAttribute('aria-expanded','false')
})

test('gallery follows batch selection, undo and keyboard preview', async ({page}) => {
  await page.goto('/#materials')
  await page.getByRole('radio', {name:'石材'}).check()
  await page.getByRole('button', {name:'选择当前结果'}).click()
  await expect(page.locator('.fan img')).toHaveCount(4)
  await page.getByRole('button', {name:'清空选材'}).click()
  await expect(page.locator('.fan img')).toHaveCount(0)
  await page.getByRole('button', {name:'撤销'}).click()
  await expect(page.getByText('已选 4 份样本')).toBeVisible()
  const trigger = page.getByRole('button', {name:'水磨石纹理大图'})
  await trigger.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})

test('reader preferences validate, preview and persist on reload', async ({page}) => {
  await page.goto('/#settings')
  const name = page.getByLabel('笔记署名')
  const save = page.getByRole('button',{name:'保存偏好'})
  await name.fill(' ')
  await expect(save).toBeDisabled()
  await name.fill('小林')
  await page.getByRole('radio',{name:'大字'}).check()
  await expect(page.locator('.preferences article')).toHaveAttribute('data-size','large')
  await page.getByRole('radio',{name:'紧凑'}).check()
  await save.press('Enter')
  await expect(page.getByRole('status')).toContainText('已保存')
  await page.reload()
  await expect(name).toHaveValue('小林')
  await expect(page.getByRole('radio',{name:'紧凑'})).toBeChecked()
  await expect(page.getByRole('radio',{name:'大字'})).toBeChecked()
  await page.getByRole('radio',{name:'标准'}).check()
  await page.getByRole('radio',{name:'大字'}).check()
  await expect(page.getByRole('status')).toBeEmpty()
  await name.fill('改动')
  await page.getByRole('button',{name:'还原'}).click()
  await expect(name).toHaveValue('小林')
})

for (const colorScheme of ['light','dark'] as const) {
  test('materials, settings and documentation accessibility in ' + colorScheme, async ({page}) => {
    await page.emulateMedia({colorScheme})
    for (const hash of ['materials','settings','guide','skills']) {
      await page.goto('/#' + hash)
      await expect(page.locator('.top nav a[aria-current]')).toBeVisible()
      await expect(page.locator('main h1')).toBeVisible()
      const { violations } = await new AxeBuilder({page}).analyze()
      expect(violations.map(v => [v.id, v.nodes.map(n => n.target)]), hash).toEqual([])
    }
  })
}

for (const width of [320,390,768,1024,1440]) {
  test('all major screens reflow at ' + width, async ({page}) => {
    await page.setViewportSize({width,height:850})
    await page.goto('/')
    await page.evaluate(() => document.documentElement.style.fontSize = '162.5%')
    for (const hash of ['components','examples','materials','settings','guide','skills']) {
      await page.goto('/#' + hash)
      await expect(page.locator('main h1')).toBeVisible()
      await expect(page.locator('main h1')).toContainText(({components:'工具',examples:'图纸工作台',materials:'材料样本室',settings:'阅读偏好',guide:'设计规范',skills:'Codex Skills'})[hash]!)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), hash).toBeLessThanOrEqual(width)
    }
  })
}

test('blocked storage keeps edits, and returning to saved values clears dirty state', async ({page}) => {
  await page.addInitScript(() => {
    const save = Storage.prototype.setItem
    Storage.prototype.setItem = function(key, value) {
      if (key === 'atelier:reading') throw new DOMException('Storage blocked')
      save.call(this, key, value)
    }
  })
  await page.goto('/#settings')
  const field = page.getByLabel('笔记署名')
  await field.fill('编辑中')
  await page.getByRole('button', {name:'保存偏好'}).click()
  await expect(page.getByRole('status')).toContainText('无法保存')
  await expect(field).toHaveValue('编辑中')
  await field.fill('林间')
  await expect(page.getByRole('status')).toBeEmpty()
  await page.getByRole('radio',{name:'大字'}).check()
  await page.getByRole('radio',{name:'标准'}).check()
  await expect(page.getByRole('status')).toBeEmpty()
})
