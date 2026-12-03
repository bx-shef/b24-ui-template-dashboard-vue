const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:4173'

async function verify(browser, width, colorScheme) {
  const context = await browser.newContext({
    viewport: { width, height: width === 390 ? 844 : 900 },
    colorScheme,
    permissions: ['clipboard-read', 'clipboard-write']
  })
  try {
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text())
    })
    async function visit(path) {
      const response = await page.goto(base + path)
      assert.equal(response.status(), 200, path)
      await page.locator('#app:has(*)').waitFor({ state: 'attached' })
    }
    await visit('/')
    await page.getByRole('button', { name: 'Принять', exact: true }).click()
    assert.equal(await page.locator('html').getAttribute('lang'), 'ru')
    assert.ok(await page.title())
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    await page.keyboard.press('Tab')
    assert.ok(await page.evaluate(() => document.activeElement !== document.body))
    await visit('/settings/members')
    await page.getByRole('button', { name: 'Пригласить', exact: true }).click()
    await page.getByRole('textbox', { name: 'Эл. почта' }).fill('test@example.org')
    await page.getByRole('button', { name: 'Добавить', exact: true }).click()
    await page.getByPlaceholder('Найти сотрудника').fill('test@example.org')
    await page.getByText('test@example.org', { exact: true }).waitFor()
    assert.deepEqual(errors, [])
    console.log('PASS', width, colorScheme)
  } finally {
    await context.close()
  }
}

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    for (const width of [390, 1440]) {
      for (const theme of ['light', 'dark']) await verify(browser, width, theme)
    }
  } finally {
    await browser.close()
  }
}

run().catch(error => { console.error(error); process.exitCode = 1 })
