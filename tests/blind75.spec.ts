import { test, expect } from '@playwright/test'
import arrays from '../src/problems/python/blind-75/01-arrays-hashing.json' with { type: 'json' }

test('Python DSA collection, approach selection and Ctrl+Enter', async ({
  page,
}) => {
  await page.goto('/#/problems')
  await page.getByRole('button', { name: 'DSA · Blind 75' }).click()
  await expect(page.locator('a.entry')).toHaveCount(75)
  await page
    .getByLabel('Topic', { exact: true })
    .selectOption('Arrays & Hashing')
  await expect(page.locator('a.entry')).toHaveCount(8)
  await page.getByText('Contains Duplicate', { exact: true }).click()
  await expect(page.locator('aside .active')).toHaveText('Contains Duplicate')
  await expect(page.locator('aside h4')).toHaveCount(18)
  await page.locator('.method select').selectOption('brute-force')
  await expect(page.locator('.complexity')).toContainText('n^2')
  await page.locator('.method select').selectOption('default')
  const editor = page.locator('textarea')
  await editor.press('Control+Enter')
  await expect(page.locator('.run-result')).toContainText('Finish typing')
  await expect(page.locator('.wrong, .correct')).toHaveCount(0)
  await editor.press('x')
  await editor.press('Control+Enter')
  await expect(page.locator('.run-result')).toContainText(
    'Correct the mistakes',
  )
  await editor.press('Backspace')
  await editor.pressSequentially(arrays[0].solution.replace(/^ +/gm, ''))
  await editor.press('Control+Enter')
  await expect(page.locator('.run-result pre')).toHaveText('True')
  await expect(page.locator('.bar strong')).toHaveText('1 / 5')
  await page.screenshot({ path: 'test-results/blind.png' })
})

test('Enter follows Python function, nested block and dedent positions', async ({
  page,
}) => {
  await page.goto('/#/practice/python-blind75-contains-duplicate/brute-force')
  const editor = page.locator('textarea')
  const lines = arrays[0].alternatives[0].solution.split('\n')
  for (const [i, line] of lines.entries()) {
    if (i) await editor.press('Enter')
    const indent = line.length - line.trimStart().length
    const row = page.locator('.line').nth(i)
    await expect(row.locator('.caret')).toHaveCount(1)
    await expect(row.locator('.correct')).toHaveCount(indent)
    if (line) await editor.pressSequentially(line.trimStart())
  }
  await expect(page.getByRole('status')).toHaveText('Complete')
})
