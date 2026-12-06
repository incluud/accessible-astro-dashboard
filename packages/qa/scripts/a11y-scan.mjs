// Scan real SSR routes, including demo authentication, in light and dark mode.
// Uses Astro dev: the Netlify adapter does not support astro preview.
import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { dev } from 'astro'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa']
const COLOR_SCHEMES = ['light', 'dark']
// Keep platform-specific shortcut labels consistent between macOS and Linux.
const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'

async function listRoutes() {
  const files = await readdir('src/pages', { recursive: true })
  const pages = files.filter((file) => file.endsWith('.astro'))
  assert(pages.length > 0, 'No Astro pages found')
  assert(!pages.some((file) => file.includes('[')), 'Add concrete URLs to the QA scan when introducing dynamic routes')
  return pages
    .map(
      (file) =>
        '/' +
        file
          .replaceAll('\\', '/')
          .replace(/\.astro$/, '')
          .replace(/(^|\/)index$/, ''),
    )
    .sort()
}

async function scanPage(context, baseUrl, route, colorScheme) {
  const page = await context.newPage()
  try {
    const response = await page.goto(baseUrl + route, { waitUntil: 'load' })
    assert.equal(response.status(), route === '/404' ? 404 : 200, `Unexpected status for ${route}`)
    assert.equal(new URL(page.url()).pathname, new URL(route, baseUrl).pathname, `Unexpected redirect from ${route}`)
    await page.waitForFunction(
      (dark) => document.documentElement.classList.contains('darkmode') === dark,
      colorScheme === 'dark',
    )
    // Measure contrast after preference initialization and finite transitions settle.
    await page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity)
          .map((animation) => animation.finished.catch(() => {})),
      ),
    )
    const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
    return violations.map((violation) => ({ route, colorScheme, violation }))
  } finally {
    await page.close()
  }
}

async function checkRedirect(context, baseUrl, route, location) {
  const response = await context.request.get(baseUrl + route, { maxRedirects: 0 })
  assert.equal(response.status(), 302, `Expected redirect from ${route}`)
  assert.equal(response.headers().location, location, `Wrong redirect from ${route}`)
}

async function checkMobileLauncher(context, baseUrl) {
  const page = await context.newPage()
  try {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(baseUrl + '/', { waitUntil: 'load' })
    const menuButton = page.locator('.mobile-menu button')
    const trigger = page.locator('#main-navigation [data-launcher-target]')
    const dialog = page.locator('dialog.launcher')

    await menuButton.focus()
    await page.keyboard.press('Enter')
    for (const dismissal of ['Escape', 'close button', 'backdrop']) {
      await trigger.focus()
      await page.keyboard.press('Enter')
      await dialog.waitFor({ state: 'visible' })
      assert.equal(await menuButton.getAttribute('aria-expanded'), 'true', 'Launcher opening closed the menu')
      assert(await dialog.locator('input').evaluate((input) => input === document.activeElement))

      // Wait for native dialog cleanup before opening it again in the next case.
      await dialog.evaluate((element) => {
        element.dataset.qaClosed = 'false'
        element.addEventListener('close', () => (element.dataset.qaClosed = 'true'), { once: true })
      })
      if (dismissal === 'Escape') {
        await page.keyboard.press('Escape')
      } else if (dismissal === 'close button') {
        await dialog.locator('button.close').focus()
        await page.keyboard.press('Space')
      } else {
        await page.mouse.click(1, 1)
      }
      await page.locator('dialog.launcher[data-qa-closed="true"]').waitFor({ state: 'attached' })
      await dialog.waitFor({ state: 'hidden' })
      assert.equal(await menuButton.getAttribute('aria-expanded'), 'true', `${dismissal} closed the menu`)
      assert(await trigger.isVisible(), `${dismissal} hid the launcher trigger`)
      assert(await trigger.evaluate((button) => button === document.activeElement), `${dismissal} lost trigger focus`)
    }

    await page.keyboard.press('Escape')
    assert.equal(await menuButton.getAttribute('aria-expanded'), 'false')
    assert(await menuButton.evaluate((button) => button === document.activeElement), 'Menu close lost button focus')

    await page.keyboard.press('Enter')
    await page.keyboard.press('Tab')
    assert(await trigger.evaluate((button) => button === document.activeElement), 'Tab did not reach launcher')
    await page.locator('main').focus()
    assert.equal(await menuButton.getAttribute('aria-expanded'), 'false', 'Focus leaving navigation kept menu open')
  } finally {
    await page.close()
  }
}

async function scanScheme(browser, baseUrl, routes, colorScheme) {
  const context = await browser.newContext({ colorScheme, reducedMotion: 'reduce', userAgent: USER_AGENT })
  const failures = []
  const protectedRoutes = routes.filter((route) => !['/login', '/404'].includes(route))
  try {
    for (const route of protectedRoutes) await checkRedirect(context, baseUrl, route, '/login')
    for (const route of ['/login', '/404']) failures.push(...(await scanPage(context, baseUrl, route, colorScheme)))

    const invalid = await context.request.post(baseUrl + '/login', {
      form: { email: 'admin@astro.demo', password: 'invalid-password' },
      maxRedirects: 0,
    })
    assert.equal(invalid.status(), 302)
    assert.equal(invalid.headers().location, '/login?error=invalid')
    assert(!(await context.cookies()).some((cookie) => cookie.name === 'auth-token'), 'Invalid login created a session')
    failures.push(...(await scanPage(context, baseUrl, '/login?error=invalid', colorScheme)))

    // Submit the real login UI; do not bypass authentication by injecting a cookie.
    const login = await context.newPage()
    try {
      await login.goto(baseUrl + '/login')
      await login.getByLabel('Email', { exact: true }).fill('admin@astro.demo')
      await login.getByLabel('Password', { exact: true }).fill('Astronaut570')
      await Promise.all([login.waitForURL(baseUrl + '/'), login.getByRole('button', { name: 'Sign in' }).click()])
    } finally {
      await login.close()
    }
    const cookie = (await context.cookies()).find((entry) => entry.name === 'auth-token')
    assert(cookie?.httpOnly && cookie.sameSite === 'Strict', 'Login did not set the expected demo cookie')
    await checkRedirect(context, baseUrl, '/login', '/')
    await checkMobileLauncher(context, baseUrl)
    for (const route of protectedRoutes) failures.push(...(await scanPage(context, baseUrl, route, colorScheme)))

    await checkRedirect(context, baseUrl, '/logout', '/login')
    assert(!(await context.cookies()).some((entry) => entry.name === 'auth-token'), 'Logout did not clear the session')
    for (const route of protectedRoutes) await checkRedirect(context, baseUrl, route, '/login')
    return failures
  } finally {
    await context.close()
  }
}

async function main() {
  const routes = await listRoutes()
  const server = await dev({
    server: { host: '127.0.0.1', port: 0 },
    devToolbar: { enabled: false },
    logLevel: 'error',
  })
  const failures = []
  try {
    const browser = await chromium.launch()
    try {
      const baseUrl = `http://127.0.0.1:${server.address.port}`
      for (const colorScheme of COLOR_SCHEMES) {
        failures.push(...(await scanScheme(browser, baseUrl, routes, colorScheme)))
      }
    } finally {
      await browser.close()
    }
  } finally {
    await server.stop()
  }

  // Group shared failures by rule, as in the Starter scan.
  const byRule = new Map()
  for (const { route, colorScheme, violation } of failures) {
    const entry = byRule.get(violation.id) ?? { violation, pages: [] }
    entry.pages.push(`${route} (${colorScheme}): ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`)
    byRule.set(violation.id, entry)
  }
  for (const [id, { violation, pages }] of byRule) {
    console.error(`\n✖ ${id} [${violation.impact}] ${violation.help}\n  ${violation.helpUrl}`)
    for (const page of pages) console.error(`  ${page}`)
  }
  const scans = (routes.length + 1) * COLOR_SCHEMES.length
  if (failures.length) {
    console.error(`\n✖ axe: ${byRule.size} rule(s) violated across ${failures.length} page scans`)
    process.exitCode = 1
  } else {
    console.log(`✔ axe: ${scans} page scans (all routes + invalid login, light/dark); no detected WCAG A/AA violations`)
  }
  console.log(
    '✔ Demo auth: anonymous redirects, invalid login, UI login, authenticated routes, cookie flags, and logout',
  )
  console.log('✔ Mobile launcher: keyboard opening, dismissal, focus restoration, and menu closing (light/dark)')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
