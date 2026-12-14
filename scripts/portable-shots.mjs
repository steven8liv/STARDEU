// The documentation never embeds the private reference artwork or replaces dist.
import { build } from 'vite'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const outDir = await mkdtemp(join(tmpdir(), 'stardeu-docs-'))
process.env.STARDEU_PORTABLE = '1'
process.env.STARDEU_SHOTS_BUILD = outDir
try {
  await build({ build: { outDir, emptyOutDir: true } })
  await import('./screenshots.mjs')
} finally {
  await rm(outDir, { recursive: true, force: true })
}
