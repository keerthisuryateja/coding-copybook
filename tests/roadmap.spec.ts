import { test, expect } from '@playwright/test'

test('roadmap leads to a dedicated filtered problem list', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Roadmap' })).toBeVisible()
  await expect(page.getByText(/Fresher software roles/i)).toHaveCount(0)
  const boxes = await page
    .locator('.roadmap-section')
    .evaluateAll((sections) =>
      sections.map((section) => {
        const rect = section.getBoundingClientRect()
        return { x: rect.x, y: rect.y }
      }),
    )
  expect(boxes.length).toBeGreaterThan(1)
  expect(boxes.every((box) => Math.abs(box.x - boxes[0].x) < 1)).toBe(true)
  expect(boxes[1].y).toBeGreaterThan(boxes[0].y)
  const complexityTopics = await page
    .locator('.roadmap-group')
    .first()
    .locator('li')
    .evaluateAll((items) =>
      items.map((item) => Math.round(item.getBoundingClientRect().x)),
    )
  expect(complexityTopics).toHaveLength(8)
  expect(new Set(complexityTopics).size).toBe(1)

  const firstGroups = await page
    .locator('.roadmap-section')
    .first()
    .locator('.roadmap-group')
    .evaluateAll((groups) =>
      groups.slice(0, 2).map((group) => Math.round(group.getBoundingClientRect().x)),
    )
  expect(firstGroups[1]).toBeGreaterThan(firstGroups[0])
  await expect(
    page.getByRole('heading', { name: 'DSA fundamentals' }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'HR & technical interviews' }),
  ).toBeVisible()
  await expect(page.getByText('Big O', { exact: true })).toBeVisible()
  await expect(page.getByText('Omega', { exact: true })).toBeVisible()
  await expect(page.getByText('Theta', { exact: true })).toBeVisible()

  await page.getByRole('link', { name: 'Binary search' }).click()
  await expect(page).toHaveURL(/#\/problems\/binary%20search$/)
  await expect(page.getByLabel('Search problems')).toHaveValue('binary search')
  await expect(page.locator('a.entry')).toHaveCount(6)
})

test('roadmap links to the complete problem catalog', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'All problems' }).click()
  await expect(page).toHaveURL(/#\/problems$/)
  await expect(page.locator('a.entry')).toHaveCount(421)
})

test('newly added coding topics open their exercises', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Counting sort/i }).click()
  await expect(page.getByLabel('Search problems')).toHaveValue('Counting Sort')
  await expect(page.locator('a.entry')).toContainText('Counting Sort')
})
