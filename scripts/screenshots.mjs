import { chromium, webkit, devices } from '@playwright/test'
import { preview } from 'vite'
import { mkdir } from 'node:fs/promises'

const out = process.env.STARDEU_PORTABLE ? 'docs/screenshots' : 'release/screenshots'
await mkdir(out, { recursive: true })
const server = await preview({
  build: { outDir: process.env.STARDEU_SHOTS_BUILD || 'dist' },
  preview: { host: '127.0.0.1', port: 48216, strictPort: true },
})
try {
  for (const [engine, options] of [
    [chromium, { viewport: { width: 1440, height: 960 } }],
    [webkit, devices['iPhone 13']],
  ]) {
    const browser = await engine.launch()
    try {
      const page = await browser.newPage({
        ...options,
        deviceScaleFactor: 2,
        locale: 'zh-CN',
        timezoneId: 'Asia/Shanghai',
        reducedMotion: 'reduce',
      })
      await page.clock.setFixedTime(new Date('2026-12-14T10:30:00+08:00'))
      await page.goto('http://127.0.0.1:48216')
      await page.locator('.creator').waitFor()
      await page.evaluate(() => document.fonts.ready)
      const shot = async (name) => {
        await page.mouse.move(0, 0)
        await page.evaluate(async () => {
          await Promise.all(Array.from(document.images, (img) => img.decode()))
          await document.fonts.ready
        })
        await page.waitForTimeout(250)
        await page.screenshot({ path: out + '/' + name + '.png', fullPage: true })
      }
      const click = (name) => page.getByRole('button', { name, exact: true }).first().click()
      await shot(engine === chromium ? 'creator' : 'mobile-creator')
      if (engine === chromium) {
        await click('女')
        await shot('creator-alt')
        await click('选择发型')
        await shot('hairstyles')
        await click('关闭')
      }
      await click('体验示例')
      await page.locator('.summary').waitFor()
      if (engine === chromium) {
        await shot('inventory')
        await click('防风草种子')
        await shot('details')
        await click('关闭')
        await click('地图')
        await click('青岛上次到访')
        const arrival = page.getByLabel('编辑青岛上次到访')
        await arrival.fill('26/7/25')
        await arrival.press('Enter')
        await page.locator('.lastVisit .quick').waitFor()
        await page.locator('.toast').waitFor({ state: 'hidden' })
        await shot('map')
        await click('青岛')
        await shot('qingdao')
        await click('关闭')
        await click('衣柜')
        await click('上衣')
        await click('添加衣物')
        await click('夹克')
        await page.getByLabel('物品名称 *').fill('林间夹克')
        if (await page.getByRole('button', { name: '帽子图集' }).count()) {
          await shot('icons')
          await click('帽子图集')
          await shot('hat-icons')
          await click('鞋履图集')
          await shot('shoe-icons')
          await click('常用')
        }
        await click('保存物品')
        await page.getByRole('dialog', { name: '物品详情' }).waitFor()
        await click('关闭')
        await shot('wardrobe')
        for (const [tab, icon, name, file] of [
          ['动物', '猫', '小麦', 'animals'],
          ['特殊物品与能力', '护照', '旅行护照', 'powers'],
          ['载具', '自行车', '通勤车', 'vehicles'],
        ]) {
          await click(tab)
          await click('添加' + tab)
          await click(icon)
          await page.locator('dialog input').first().fill(name)
          await click('保存')
          await page.getByRole('button', { name, exact: true }).waitFor()
          await shot(file)
        }
        for (const [label, file] of [
          ['技能', 'skills'],
          ['社交', 'social'],
          ['成就', 'achievements'],
          ['设置', 'settings'],
        ]) {
          await click(label)
          await shot(file)
        }
        await click('数据统计')
        await shot('assets')
        await click('设置')
        await click('人生演变')
        await page.locator('.record').first().waitFor()
        await shot('timeline')
      } else {
        await shot('mobile')
        await click('地图')
        await shot('mobile-map')
        await click('设置')
        await click('角色资料')
        await shot('profile')
      }
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}
