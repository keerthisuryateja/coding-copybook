import { test, expect } from '@playwright/test'

test('Basic Python topics, difficulty and Top 15 practice', async ({
  page,
}) => {
  await page.goto('/#/problems')
  await page.getByRole('button', { name: 'Basic', exact: true }).click()
  const entries = page.locator('a.entry')
  await expect(entries).toHaveCount(96)
  const topic = page.getByLabel('Topic', { exact: true })
  await topic.selectOption('Basic number programs')
  await page.getByLabel('Difficulty').selectOption('Medium')
  await expect(entries).toHaveCount(1)
  await expect(entries).toContainText('Strong number')
  await topic.selectOption('')
  await page.getByLabel('Difficulty').selectOption('')
  await page.getByRole('button', { name: 'Top 15', exact: true }).click()
  await expect(entries).toHaveCount(15)
  await expect(entries.first()).toContainText('Fibonacci')
  await entries.first().click()
  await expect(page.locator('aside h4')).toHaveCount(10)
  await page.locator('textarea').press('n')
  await page.locator('nav a').click()
  await page.getByLabel('Progress', { exact: true }).selectOption('In progress')
  await expect(entries).toHaveCount(1)
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Reset Top 15 progress' }).click()
  await expect(entries).toHaveCount(0)
})
