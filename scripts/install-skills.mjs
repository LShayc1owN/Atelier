import { cp, lstat, mkdir, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve, join } from 'node:path'
import { homedir } from 'node:os'

const source = fileURLToPath(new URL('../.agents/skills/', import.meta.url))
const [target, ...only] = process.argv.slice(2)
if (!target || target === '--help') {
  console.log('node scripts/install-skills.mjs <project-directory | --user> [atelier-design ...]')
  process.exit(target ? 0 : 1)
}
const parent = target === '--user'
  ? resolve(process.env.CODEX_HOME || join(homedir(), '.codex'), 'skills')
  : resolve(target, '.agents', 'skills')
const available = (await readdir(source)).filter(name => name.startsWith('atelier-'))
const names = only.length ? [...new Set(only)] : available
for (const name of names) {
  if (!available.includes(name)) throw Error('Unknown skill ' + name)
  const exists = await lstat(join(parent, name)).catch(error => {
    if (error.code !== 'ENOENT') throw error
    return false
  })
  if (exists) throw Error('Existing skill kept intact at ' + join(parent, name))
}
await mkdir(parent, { recursive:true })
for (const name of names) {
  await cp(join(source,name), join(parent,name), { recursive:true, force:false, errorOnExist:true })
  console.log('Installed ' + join(parent,name))
}
