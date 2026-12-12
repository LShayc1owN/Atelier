import { copyFile, readFile, writeFile } from 'node:fs/promises'

await copyFile('src/tokens.css', 'dist/tokens.css')
const sheets = await Promise.all(['tokens', 'components', 'layout'].map(name => readFile(`src/${name}.css`, 'utf8')))
await writeFile('dist/style.css', sheets.join('\n'))
