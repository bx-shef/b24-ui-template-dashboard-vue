const assert = require('node:assert/strict')
const { icons } = require('@bxshefby/icons-json')
const brandIcons = require('../shared/icons/simple-icons.json').icons
const { chromium } = require('playwright')
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:4173'

async function assertIcon(container, icon) {
  const path = icon.body.match(/\bd="([^"]+)"/)[1]
  const rendered = container.locator('.iconify').first()
  await rendered.waitFor()
  const matches = await rendered.evaluate((el, expected) => {
    if (el.tagName.toLowerCase() === 'svg') {
      return el.querySelector('path')?.getAttribute('d') === expected
    }
    return decodeURIComponent(getComputedStyle(el).maskImage).includes(expected)
  }, path)
  assert.ok(matches, 'В элементе должен отображаться исходный SVG из локальной коллекции')
}

async function assertAirButton(control) {
  await control.waitFor()
  await control.page().mouse.move(0, 0)
  await control.page().waitForFunction((button) => {
    const style = getComputedStyle(button)
    const probe = document.createElement('span')
    probe.style.backgroundColor = 'var(--ui-color-accent-main-primary-alt)'
    button.append(probe)
    const expected = getComputedStyle(probe).backgroundColor
    probe.remove()
    return expected !== 'rgba(0, 0, 0, 0)' && style.backgroundColor === expected && style.color === 'rgb(255, 255, 255)'
  }, await control.elementHandle(), { timeout: 5000 })
}

async function assertAccent(control, { text = false } = {}) {
  await control.waitFor()
  const { fill, label, matchesAccent } = await control.evaluate((element) => {
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const linear = (channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    const luminance = () => ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)
      .reduce((sum, value, index) => sum + linear(value / 255) * [0.2126, 0.7152, 0.0722][index], 0)
    const paint = (color) => {
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 1, 1)
      return luminance()
    }
    const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
    const surfaces = []
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      surfaces.unshift(getComputedStyle(parent).backgroundColor)
    }
    let surrounding = paint('#fff')
    for (const surface of surfaces) surrounding = paint(surface)
    const style = getComputedStyle(element)
    const background = paint(style.backgroundColor)
    const label = ratio(paint(style.color), background)
    const accent = paint(style.getPropertyValue('--ui-color-accent-main-primary').trim())
    return { fill: ratio(surrounding, background), label, matchesAccent: Math.abs(accent - background) < 0.001 }
  })
  assert.ok(matchesAccent, 'Заливка использует основной цвет Air')
  assert.ok(fill >= 3, `Контраст заливки к фону: ${fill.toFixed(2)}:1`)
  if (text) assert.ok(label >= 4.5, `Контраст текста к заливке: ${label.toFixed(2)}:1`)
}

async function verify(browser, width, colorScheme) {
  const context = await browser.newContext({
    viewport: { width, height: width < 768 ? 844 : 900 },
    colorScheme,
    permissions: ['clipboard-read', 'clipboard-write']
  })
  try {
    await context.addInitScript(() => {
      const stored = JSON.stringify({ primary: 'red', neutral: 'stone' })
      localStorage.setItem('dashboard:palette', stored)
      localStorage.setItem('dashboard-vue:palette', stored)
    })
    const page = await context.newPage()
    const errors = []
    await page.route(/^https:\/\/[^/]*\.(?:iconify\.design|simplesvg\.com|unisvg\.com)\//, route => {
      errors.push('Внешняя загрузка иконки: ' + route.request().url())
      return route.abort()
    })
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
    const skip = page.getByRole('link', { name: 'Перейти к содержимому' })
    await page.keyboard.press('Tab')
    assert.equal(await skip.evaluate(el => el === document.activeElement), true)
    await page.locator('main').waitFor()
    await page.keyboard.press('Enter')
    assert.equal(await page.locator('main').evaluate(el => el === document.activeElement), true)
    const dateRange = page.getByRole('button', { name: /\d.* - .*\d/ })
    await dateRange.click({ trial: true })
    const cookieNotice = page.getByRole('region', { name: 'Настройки cookie' })
    const notice = await cookieNotice.boundingBox()
    const content = await page.locator('main').boundingBox()
    assert.ok(notice && content && content.y + content.height <= notice.y + 1)
    await cookieNotice.getByRole('button', { name: 'Принять', exact: true }).click()
    await cookieNotice.waitFor({ state: 'hidden' })
    assert.equal(await page.locator('html').getAttribute('lang'), 'ru')
    assert.ok(await page.title())
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    await page.getByRole('button', { name: 'Уведомления', exact: true }).locator('svg').waitFor()
    await page.getByText(/Демонстрационные данные/).first().waitFor()
    const amounts = page.locator('[data-revenue]')
    const total = await page.locator('[data-revenue=card]').innerText()
    assert.match(total, /[0-9].*BYN/)
    assert.deepEqual(await amounts.allInnerTexts(), [total, total])
    const sales = await page.locator('tbody').first().innerText()
    const revenue = page.getByRole('img', { name: 'Выручка' })
    await revenue.waitFor()
    const dateLabels = revenue.locator('[data-ts-key^="x-tick-label"]')
    await dateLabels.first().waitFor()
    const gradientStops = revenue.locator('linearGradient stop')
    await gradientStops.first().waitFor({ state: 'attached' })
    assert.deepEqual(await gradientStops.evaluateAll(stops => stops.slice(0, 2).map(stop => Number(stop.getAttribute('stop-opacity')))), [0.16, 0.02], 'Заливка должна сохранять читаемость линии')
    const chartHeight = width < 768 ? 240 : 360
    assert.ok(Math.abs((await revenue.boundingBox()).height - chartHeight) <= 2, 'График должен иметь высоту для текущего экрана')
    assert.ok(await dateLabels.evaluateAll(labels => {
      const visible = labels.map(label => label.getBoundingClientRect()).filter(rect => rect.width > 0)
      const plot = labels[0]?.ownerSVGElement?.getBoundingClientRect()
      return plot && visible.length > 1 && visible.every((rect, i) =>
        rect.left >= plot.left - 1 && rect.right <= plot.right + 1 && (i === 0 || visible[i - 1].right <= rect.left + 1))
    }), 'Метки дат должны помещаться в графике и не перекрываться')
    const bounds = await page.locator('main').boundingBox()
    assert.ok(bounds.width >= width / 2 && bounds.x + bounds.width <= width + 1)
    const period = page.getByRole('combobox', { name: 'Группировка отчёта' })
    for (const control of [dateRange, period]) {
      const { x, width: controlWidth } = await control.boundingBox()
      assert.ok(x >= 0 && x + controlWidth <= width, 'Панель периода должна помещаться целиком')
    }
    await dateRange.click()
    const calendar = page.getByRole('dialog').getByRole('application').first()
    await calendar.waitFor()
    const calendarBox = await calendar.boundingBox()
    assert.ok(calendarBox.x >= 0 && calendarBox.x + calendarBox.width <= width)
    await page.keyboard.press('Escape')
    await period.click()
    await page.getByRole('option', { name: 'По неделям' }).click()
    assert.match(await period.innerText(), /По неделям/i)
    assert.deepEqual(await amounts.allInnerTexts(), [total, total])
    assert.equal(await page.locator('tbody').first().innerText(), sales)
    const weekBounds = await period.boundingBox()
    assert.ok(weekBounds.x >= 0 && weekBounds.x + weekBounds.width <= width)
    await assertIcon(
      page.getByText('Конверсии', { exact: true }).locator('xpath=ancestor::*[@data-slot="wrapper"][1]'),
      icons.icons['outline-graphs-pie']
    )
    if (width === 1440) {
      const active = page.locator('a[aria-current="page"]').filter({ hasText: /^Обзор$/ }).first()
      await assertAccent(active, { text: true })
      const overrides = await page.locator('html').evaluate(el => [
        el.style.getPropertyValue('--ui-color-accent-main-primary'),
        el.style.getPropertyValue('--ui-color-base-3')
      ])
      assert.deepEqual(overrides, ['', ''], 'Старая палитра не переопределяет токены Air')
      assert.ok(await page.locator('html').evaluate((el, theme) => el.classList.contains(theme), colorScheme))
      await page.getByRole('button', { name: /Мария Соколова$/ }).click()
      const deployment = page.getByRole('menuitem', { name: 'Развернуть на Vercel' })
      await assertIcon(deployment, brandIcons.vercel)
      assert.equal(await page.getByRole('menuitem', { name: 'Тема', exact: true }).count(), 0)
      await assertIcon(page.getByRole('menuitem', { name: 'Контейнер Docker' }), brandIcons.docker)
      await page.getByRole('menuitem', { name: 'Оформление', exact: true }).hover()
      const opposite = colorScheme === 'light' ? 'dark' : 'light'
      for (const theme of [opposite, colorScheme]) {
        const name = theme === 'light' ? 'Светлое' : 'Тёмное'
        await page.getByRole('menuitemcheckbox', { name, exact: true }).click()
        await page.waitForFunction(value => document.documentElement.classList.contains(value), theme)
        await assertAccent(active, { text: true })
      }
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
    }
    await visit('/inbox?compose=1')
    await page.getByPlaceholder('Адрес получателя').fill('mail@example.org')
    await page.getByPlaceholder('Тема письма').fill('Замер гарнитура')
    await page.getByPlaceholder('Текст письма').fill('Запись на понедельник')
    await page.getByRole('button', { name: 'Сохранить письмо' }).click()
    await visit('/inbox')
    const inboxTitle = page.locator('[data-slot="title"]:visible').filter({ hasText: /^Входящие$/ }).first()
    await inboxTitle.waitFor()
    assert.ok(await inboxTitle.evaluate(el => el.clientWidth >= el.scrollWidth && el.clientWidth > 0), 'Заголовок входящих виден полностью')
    if (width === 1440) await assertAirButton(page.getByRole('button', { name: 'Написать', exact: true }))
    await page.getByRole('button', { name: 'Замер гарнитура', exact: true }).click()
    await page.getByPlaceholder('Напишите ответ…').waitFor()
    const send = page.getByRole('button', { name: 'Отправить', exact: true }).filter({ visible: true })
    await send.scrollIntoViewIfNeeded()
    assert.ok(await send.evaluate((element) => {
      const rect = element.getBoundingClientRect()
      const hit = document.elementFromPoint(rect.right - 3, rect.y + rect.height / 2)
      return rect.left >= 0 && rect.right <= innerWidth && element.contains(hit)
    }), 'Кнопка отправки целиком помещается в экран и доступна для нажатия')
    await visit('/')
    await page.locator('[data-revenue=chart]').waitFor()
    assert.deepEqual(await amounts.allInnerTexts(), [total, total])
    assert.equal(await page.locator('tbody').first().innerText(), sales)
    await visit('/settings/security')
    await page.getByRole('button', { name: /^Сбросить (данные демо|демоданные)$/ }).click()
    const reset = page.getByRole('button', { name: 'Сбросить', exact: true })
    await reset.waitFor()
    await reset.evaluate(button => Promise.allSettled(button.closest('[role="dialog"], [role="alertdialog"]').getAnimations().map(animation => animation.finished)))
    const bottomGap = await reset.evaluate(button =>
      button.closest('[role="dialog"], [role="alertdialog"]').getBoundingClientRect().bottom - button.getBoundingClientRect().bottom)
    assert.ok(Math.abs(bottomGap - (width < 640 ? 16 : 24)) < 1)

    await page.getByRole('button', { name: 'Отмена', exact: true }).click()
    await reset.waitFor({ state: 'hidden' })
    await visit('/customers')
    if (width === 1440) {
      await page.getByLabel('Статус подписки', { exact: true }).first().waitFor()
      await page.getByRole('button', { name: /^Действия с клиентом .+/ }).first().waitFor()
      assert.equal(await page.locator('img:not([alt])').count(), 0)
      await assertAirButton(page.locator('.customer-pagination [aria-current="page"]').first())
      const rows = page.getByRole('checkbox', { name: 'Выбрать строку', exact: true })
      const unchecked = await rows.evaluateAll(controls => controls.findIndex(el => el.getAttribute('aria-checked') === 'false'))
      assert.ok(unchecked >= 0, 'Есть строка для проверки выбора')
      const rowCheckbox = rows.nth(unchecked)
      await rowCheckbox.click()
      await page.mouse.move(0, 0)
      await rowCheckbox.evaluate(el => Promise.allSettled(el.getAnimations().map(animation => animation.finished)))
      await assertAccent(rowCheckbox.locator('[data-slot="indicator"]'))
      assert.equal(await rowCheckbox.getAttribute('aria-checked'), 'true')
      const selectAll = page.getByRole('checkbox', { name: 'Выбрать все', exact: true })
      assert.equal(await selectAll.getAttribute('aria-checked'), 'mixed')
      await assertAccent(selectAll.locator('[data-slot="indicator"]'))
      await rowCheckbox.click()
    }
    const sort = page.getByRole('button', { name: 'Эл. почта' })
    await assertIcon(sort, icons.icons['outline-change-order-2'])
    await sort.click()
    await assertIcon(sort, icons.icons['outline-letter-sort-up'])
    await sort.click()
    await assertIcon(sort, icons.icons['outline-letter-sort-down'])
    await page.getByRole('button', { name: 'Новый клиент' }).click()
    await page.getByPlaceholder('Иван Петров').fill('Иван Петров')
    await page.getByPlaceholder('john.doe@example.com').fill('client@example.org')
    await page.getByRole('button', { name: 'Создать', exact: true }).click()
    await page.getByPlaceholder('Найти по адресу…').fill('client@example.org')
    await page.getByRole('cell', { name: 'client@example.org' }).waitFor()
    await visit('/settings/members')
    await page.getByRole('button', { name: 'Пригласить', exact: true }).click()
    await page.getByRole('textbox', { name: 'Эл. почта' }).fill('test@example.org')
    await page.getByRole('button', { name: 'Добавить', exact: true }).click()
    await page.getByPlaceholder('Найти сотрудника').fill('test@example.org')
    await page.getByText('test@example.org', { exact: true }).waitFor()
    if (width === 1440) {
      await visit('/settings/notifications')
      await assertAccent(page.getByRole('switch', { checked: true }).first())
    }
    assert.deepEqual(errors, [])
    console.log('PASS', width, colorScheme)
  } finally {
    await context.close()
  }
}

async function verifyMetadata(browser) {
  const page = await browser.newPage()
  try {
    const origin = 'https://dashboard-vue.templates.bx-shef.by'
    const titles = new Set()
    const descriptions = new Set()
    for (const path of ['/', '/inbox', '/customers', '/settings', '/settings/members', '/settings/notifications', '/settings/security', '/inbox/']) {
      const response = await page.request.get(base + path)
      assert.equal(response.status(), 200)
      const meta = await page.evaluate(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html')
        const read = selector => doc.querySelector(selector)?.getAttribute('content')
        return {
          title: doc.title, description: read('meta[name="description"]'),
          ogTitle: read('meta[property="og:title"]'), ogDescription: read('meta[property="og:description"]'),
          canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),
          ogUrl: read('meta[property="og:url"]'),
          icon: doc.querySelector('link[rel="icon"]')?.getAttribute('href'),
          apple: doc.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href')
        }
      }, await response.text())
      assert.ok(meta.title && meta.description)
      assert.equal(meta.ogTitle, meta.title)
      assert.equal(meta.ogDescription, meta.description)
      assert.equal(meta.canonical, origin + (path.replace(/\/$/, '') || '/'))
      assert.equal(meta.ogUrl, meta.canonical)
      assert.equal(meta.icon, '/favicon.ico')
      assert.equal(meta.apple, '/apple-touch-icon.png')
      titles.add(meta.title)
      descriptions.add(meta.description)
    }
    assert.equal((await page.request.get(base + '/Inbox')).status(), 200)
    for (const path of ['/inbox.html', '/_pages/inbox.html', '/net-takoy-stranicy']) {
      assert.equal((await page.request.get(base + path)).status(), 404)
    }
    assert.equal(titles.size, 7)
    assert.equal(descriptions.size, 7)
    await page.goto(base + '/inbox/')
    await page.locator('a[href="/customers"]:visible').first().click()
    await page.waitForFunction(url => document.querySelector('link[rel="canonical"]')?.href === url, origin + '/customers')
    assert.match(await page.title(), /Клиенты/)
  } finally {
    await page.close()
  }
}

async function verifyInbox(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  try {
    const sidebar = page.locator('a[href="/inbox"]:visible').first()
    const rows = page.locator('button.border-l-2[aria-label]')
    async function checkUnread(count) {
      await page.getByRole('tab', { name: 'Непрочитанные' }).click()
      await rows.nth(count - 1).waitFor()
      assert.equal(await rows.count(), count)
      assert.match(await sidebar.innerText(), new RegExp('\\b' + count + '\\b'))
      assert.equal(await page.locator('a[href="/"][aria-current="page"]:visible').count(), 0)
    }

    await page.goto(base + '/inbox')
    await sidebar.waitFor()
    const reply = page.getByPlaceholder('Напишите ответ…')
    const button = name => page.getByRole('button', { name, exact: true })
    await rows.nth(1).click()
    await reply.fill('Черновик другого письма')
    await button('Сохранить черновик').click()
    await rows.first().click()
    await reply.fill('Отправленный ответ')
    await button('Отправить').click()
    await rows.nth(1).click()
    assert.equal(await reply.inputValue(), 'Черновик другого письма')
    await reply.fill('Дополненный черновик')
    await button('Сохранить черновик').click()
    // Cover the former one-second delayed reset after switching conversations.
    await page.waitForTimeout(1100)
    assert.equal(await reply.inputValue(), 'Дополненный черновик')
    await page.reload()
    await sidebar.waitFor()
    await rows.nth(1).click()
    assert.equal(await reply.inputValue(), 'Дополненный черновик')
    await rows.first().click()
    await page.getByText('Отправленный ответ', { exact: true }).first().waitFor()
    assert.equal(await reply.inputValue(), '')
    await checkUnread(4)
    await page.getByRole('tab', { name: 'Все', exact: true }).click()
    const read = rows.filter({ hasNot: page.locator('.font-semibold') }).first()
    const subject = await read.getAttribute('aria-label')
    await read.click()
    await page.getByRole('button', { name: 'Действия с письмом' }).click()
    await page.getByText('Отметить непрочитанным', { exact: true }).click()
    await checkUnread(5)
    await page.reload()
    await sidebar.filter({ hasText: '5' }).waitFor()
    await checkUnread(5)
    await page.getByRole('button', { name: subject, exact: true }).click()
    await page.getByRole('button', { name: 'Архивировать', exact: true }).click()
    await checkUnread(4)
    await page.goto(base + '/customers')
    await page.locator('a[href="/customers"][aria-current="page"]:visible').first().waitFor()
    assert.equal(await page.locator('a[href="/"][aria-current="page"]:visible').count(), 0)
    assert.match(await sidebar.innerText(), /\b4\b/)
  } finally {
    await page.close()
  }
}

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    await verifyMetadata(browser)
    await verifyInbox(browser)
    for (const width of [320, 390, 1440]) {
      for (const theme of ['light', 'dark']) await verify(browser, width, theme)
    }
  } finally {
    await browser.close()
  }
}

run().catch(error => { console.error(error); process.exitCode = 1 })
