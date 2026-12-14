import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { realpath, mkdtemp, mkdir, writeFile, readFile, rm, readdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'
import { build, preview } from 'vite'

const repo = process.cwd()
const manifest = JSON.parse(await readFile('package.json', 'utf8'))
const archive = resolve(`atelier-ui-web-${manifest.version}.tgz`)
const work = await mkdtemp(join(await realpath(tmpdir()), 'atelier-package-'))
const browser = await chromium.launch({ channel: process.env.ATELIER_BROWSER || 'chrome' })
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const expected = [
  'AmbientStatus', 'Button', 'CopyButton', 'Dialog', 'Disclosure', 'EmptyState',
  'FilterBar', 'Gallery', 'IndexList', 'Inspector', 'MetricGroup', 'Notice',
  'PropertyList', 'SearchField', 'SplitView', 'Status', 'TextField', 'Timeline', 'useResource'
]

async function offlineExamples() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, offline: true })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(pathToFileURL(resolve('showcase/Atelier.html')).href)
  await page.waitForSelector('.at-index-item')
  const entries = await page.locator('.at-index-item').all()
  assert.equal(entries.length, 18)
  const examples = []
  for (const entry of entries) {
    await entry.click()
    const name = await entry.locator('code').innerText()
    const code = await page.locator('.source').innerText()
    assert(code.includes('function ' + name + 'Example()'), name)
    examples.push([name, code])
  }
  await page.getByRole('link', {name:'应用示例'}).click()
  await page.getByRole('button', {name:'模拟离线'}).click()
  await page.getByRole('button', {name:'重新连接'}).click()
  await page.getByText('工作室在线').waitFor()
  await page.getByRole('link', {name:'素材库'}).click()
  await page.getByRole('button', {name:'白蜡木纹理大图'}).click()
  await page.keyboard.press('Escape')
  await page.getByRole('link', {name:'个人设置'}).click()
  await page.getByRole('radio', {name:'大字'}).check()
  await page.getByRole('button', {name:'保存偏好'}).click()
  await page.getByText(/偏好已保存|无法保存/).waitFor()
  await page.getByRole('link', {name:'设计规范'}).click()
  await page.locator('.palette').waitFor()
  await page.getByRole('link', {name:'Skills'}).click()
  await page.getByRole('heading', {name:'Codex Skills'}).waitFor()
  assert.deepEqual(errors, [])
  await page.close()
  console.log('Offline HTML verified. Collected all 18 displayed TSX examples.')
  return examples
}

async function verify(version, examples) {
  const root = join(work, version)
  const major = version.split('.')[0]
  await mkdir(root)
  await writeFile(join(root, 'package.json'), '{"private":true,"type":"module"}')
  execFileSync(npm, [
    'install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline',
    '--fetch-retries=1', archive, 'react@' + version, 'react-dom@' + version,
    '@types/react@' + major, '@types/react-dom@' + major
  ], { cwd: root, stdio: 'inherit' })
  const pkg = join(root, 'node_modules/@atelier-ui/web')
  const skills = ['atelier-components','atelier-design','atelier-interaction','atelier-review']
  assert.deepEqual((await readdir(join(pkg, '.agents/skills'))).sort(), skills)
  const target = join(root, 'consumer')
  const installer = join(pkg, 'scripts/install-skills.mjs')
  execFileSync(process.execPath, [installer, target])
  assert.deepEqual((await readdir(join(target, '.agents/skills'))).sort(), skills)
  for (const skill of skills) {
    for (const file of ['SKILL.md', 'SKILL.zh-CN.md', 'agents/openai.yaml', 'agents/openai.zh-CN.yaml']) {
      const path = join('.agents/skills', skill, file)
      assert.equal(await readFile(join(target, path), 'utf8'), await readFile(join(repo, path), 'utf8'), path)
    }
  }
  assert.throws(() => execFileSync(process.execPath, [installer, target], {stdio:'ignore'}))
  const installed = await import(pathToFileURL(join(pkg, 'dist/index.js')).href)
  assert.deepEqual(Object.keys(installed).sort(), expected.sort())
  for (const [name, code] of examples) await writeFile(join(root, name + '.tsx'), code)
  await writeFile(join(root, 'tsconfig.json'), JSON.stringify({ compilerOptions: {
    strict:true, module:'ESNext', moduleResolution:'Bundler', target:'ES2022', jsx:'react-jsx', noEmit:true
  }}))
  await writeFile(join(root, 'index.html'), '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><div id="root"></div><script type="module" src="./main.tsx"></script></html>')
  await writeFile(join(root, 'main.tsx'), `import {createRoot} from 'react-dom/client'
import {ButtonExample} from './Button'
import '@atelier-ui/web/tokens.css'
import '@atelier-ui/web/style.css'
createRoot(document.getElementById('root')!).render(<div className="at-theme" data-theme="dark"><ButtonExample /></div>)
`)
  execFileSync(process.execPath, [join(repo,'node_modules/typescript/bin/tsc')], { cwd: root, stdio:'inherit' })
  const settings = { root, configFile:false, logLevel:'error' }
  await build(settings)
  const server = await preview({ ...settings, preview: {host:'127.0.0.1',port:0} })
  try {
    const page = await browser.newPage()
    await page.goto('http://127.0.0.1:' + server.httpServer.address().port)
    const save = page.getByRole('button', {name:'保存图纸'})
    await save.click()
    await page.getByText('图纸已保存').waitFor()
    assert.equal(await save.evaluate(el => getComputedStyle(el).minHeight), '40px')
    assert.equal(await page.locator('.at-theme').evaluate(el => getComputedStyle(el).colorScheme), 'dark')
    await page.close()
  } finally {
    await server.close()
  }
  const actual = JSON.parse(await readFile(join(root, 'node_modules/react/package.json'), 'utf8')).version
  console.log(`React ${actual} passed. Verified 19 exports, 4 skills, 18 TSX examples, CSS and mounted interaction.`)
}

try {
  const examples = await offlineExamples()
  for (const version of ['18.2.0', '19']) await verify(version, examples)
} finally {
  await browser.close()
  await rm(work, {recursive:true,force:true})
}
