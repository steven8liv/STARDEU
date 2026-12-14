import { readFile, writeFile } from 'node:fs/promises'
const names = [
  'react',
  'react-dom',
  'scheduler',
  'dexie',
  'zod',
  'zustand',
  'workbox-core',
  'workbox-precaching',
  'workbox-routing',
  'workbox-strategies',
]
const files = [
  'STARDEU',
  'See OFL.txt for the bundled Fusion Pixel font.',
  await readFile('LICENSE', 'utf8'),
]
for (const name of names) {
  const dir = 'node_modules/' + name + '/'
  const pkg = JSON.parse(await readFile(dir + 'package.json', 'utf8'))
  files.push(name + ' ' + pkg.version)
  if (name === 'dexie') files.push(await readFile(dir + 'NOTICE', 'utf8'))
  files.push(await readFile(dir + 'LICENSE', 'utf8'))
}
await writeFile(
  'public/NOTICES.txt',
  files.map((s) => s.trim().replace(/[ \t]+$/gm, '')).join('\n\n') + '\n',
)
