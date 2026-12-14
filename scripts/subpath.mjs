// Smoke test the Pages layout on loopback with a fresh service worker scope.
import { chromium, expect } from '@playwright/test'
import { build, preview } from 'vite'
import { mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const outDir = await mkdtemp(join(tmpdir(), 'stardeu-pages-'))
const base = '/STARDEU/'
process.env.BASE_PATH = base
const opts = { base, build: { outDir, emptyOutDir: true } }
try {
  await build(opts)
  const server = await preview({
    ...opts,
    preview: { host: '127.0.0.1', port: 48218, strictPort: true },
  })
  const browser = await chromium.launch()
  try {
    const p = await browser.newPage()
    const url = 'http://127.0.0.1:48218' + base
    const extra = new Set()
    p.on('request', (r) => {
      if (!r.url().startsWith(url)) extra.add(r.url())
    })
    await p.goto(url)
    await p.getByText('体验示例').click()
    await expect(p.locator('.identity')).toContainText('小满')
    expect(await p.evaluate(async () => (await navigator.serviceWorker.ready).scope)).toBe(url)
    await p.context().setOffline(true)
    await p.reload({ waitUntil: 'domcontentloaded' })
    await expect(p.locator('.identity')).toContainText('小满')
    expect([...extra]).toEqual([])
    console.log('Pages subpath passed, including offline navigation.')
  } finally {
    await browser.close()
    await server.close()
  }
} finally {
  await rm(outDir, { recursive: true, force: true })
}
