import { test, expect } from '@playwright/test'
import loops from '../src/problems/python/05-loops.json' with { type: 'json' }

test('show the problem list directly by default', async ({ page }) => {
  await page.goto('/#/problems')
  await expect(page.locator('a.entry')).toHaveCount(421)
  await expect(page.locator('.labels')).toContainText('Problem')
  await expect(page.locator('a.entry').first()).toBeVisible()
})

test('filter problems and resume a separate draft per approach', async ({
  page,
}) => {
  await page.goto('/#/problems')
  await expect(page.locator('a.entry')).toHaveCount(421)
  await page.getByRole('button', { name: 'Python' }).click()
  await page.getByLabel('Topic', { exact: true }).selectOption('Loops')
  await page.getByLabel('Approach filter').selectOption('Brute force')
  await page.getByLabel('Search problems').fill('fib')
  await expect(page.locator('a.entry')).toHaveCount(1)
  await page.locator('a.entry').click()
  const method = page.getByLabel('Approach', { exact: true })
  await expect(method).toHaveValue('brute-force')
  await page.locator('textarea').pressSequentially('def')
  await method.selectOption('default')
  await expect(page.locator('.correct')).toHaveCount(0)
  await page.locator('textarea').pressSequentially('n')
  await page.goBack()
  await expect(page.locator('.correct')).toHaveCount(3)
  await page.locator('nav a').click()
  await expect(page.getByLabel('Search problems')).toHaveValue('fib')
  await page.getByLabel('Progress', { exact: true }).selectOption('In progress')
  await expect(page.locator('a.entry')).toHaveCount(1)
  await page.locator('.continue').click()
  await page.reload()
  await expect(method).toHaveValue('brute-force')
  await expect(page.locator('.correct')).toHaveCount(3)
  await method.selectOption('default')
  await expect(page.locator('.correct')).toHaveCount(1)
})
test('alternative solution validates, displays output and advances independently', async ({
  page,
}) => {
  await page.goto('/#/practice/python-fibonacci-series/dynamic-programming')
  const alt = loops[0].alternatives.find((a) => a.id === 'dynamic-programming')!
  await page
    .locator('textarea')
    .pressSequentially(alt.solution.replace(/^ +/gm, ''))
  await page.locator('.run').click()
  await expect(page.locator('.run-result pre')).toHaveText(loops[0].output)
  await page.locator('footer .primary').click()
  await expect(page.locator('.bar strong')).toHaveText('2 / 5')
  await page.locator('.method select').selectOption('default')
  await expect(page.locator('.bar strong')).toHaveText('1 / 5')
  await expect(page.locator('.run-result')).toHaveCount(0)
  await page.locator('.method select').selectOption(alt.id)
  await expect(page.locator('.bar strong')).toHaveText('2 / 5')
})
