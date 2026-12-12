// One offline preview with the same components as the dev server.
import { readFile, writeFile } from 'node:fs/promises'

let html = await readFile('showcase/index.html', 'utf8')
for (const [tag, path] of html.matchAll(/<(?:script|link) [^>]*?(?:src|href)="(\.\/assets\/[^"]+)"[^>]*>(?:<\/script>)?/g)) {
  const source = await readFile('showcase/' + path, 'utf8')
  const content = path.endsWith('.css') ? `<style>${source}</style>`
    : `<script type="module">${source.replace(/<\/script/gi, '<\\/script')}</script>`
  html = html.replace(tag, () => content)
}
await writeFile('showcase/Atelier.html', html)

const notices = await Promise.all(['LICENSE','node_modules/react/LICENSE'].map(file => readFile(file,'utf8')))
const notice = '<!-- Atelier\n' + notices[0] + '\nReact, React DOM, Scheduler\n' + notices[1] + '\n-->'
for (const name of ['index.html', 'Atelier.html']) {
  const path = 'showcase/' + name
  await writeFile(path, (await readFile(path, 'utf8')) + '\n' + notice)
}
