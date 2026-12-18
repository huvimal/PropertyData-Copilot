import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'

test.beforeEach(({ page }) => { page.on('request', (r) => { if (!/^(http:\/\/localhost|blob:|data:)/.test(r.url())) throw new Error(`Unexpected request to ${r.url()}`) }) })
const file = (name: string, text: string) => ({ name, mimeType: 'text/plain', buffer: Buffer.from(text) })

test('pastes listings, marks the source and keeps a correction in the CSV', async ({ page }) => {
  await page.goto('/?lang=vi'); await page.getByRole('button', { name: 'Xóa hết' }).click(); await expect(page.getByText('Chưa có tin nào.')).toBeVisible()
  await page.getByRole('button', { name: 'Dán tin rao' }).click(); await page.locator('textarea').fill('Bán nhà đường Lê Văn Thọ, Gò Vấp, 4m2x15, 3PN, giá 5tỷ750\n---\nCho thuê căn hộ 68m2 Quận 7 giá 15tr5/tháng'); await page.getByRole('button', { name: 'Thêm vào bảng' }).click()
  await expect(page.locator('tbody tr')).toHaveCount(2); await expect(page.locator('tbody tr').first()).toContainText('5,75 tỷ'); await expect(page.locator('tbody tr').nth(1)).toContainText('triệu/tháng')
  await expect(page.locator('mark', { hasText: '5tỷ750' })).toBeVisible()
  await page.getByLabel('Đường', { exact: true }).fill('=1+1')
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Tải CSV' }).click()]); expect(readFileSync((await download.path())!, 'utf8')).toContain(`"'=1+1"`)
})
test('opens a CSV, picks a house from the street and shows markup as text', async ({ page }) => {
  await page.goto('/?lang=en'); await page.getByTestId('file').setInputFiles(file('a.csv', 'id,post\n1,"Bán đất Dĩ An 100m2 giá 2 tỷ <img src=x onerror=document.title=1>"\n2,"Bán nhà Quận 3, 60m2, 18 tỷ"\n'))
  await expect(page.locator('tbody tr')).toHaveCount(2); await expect(page.locator('.raw')).toContainText('<img src=x')
  await page.locator('.house').nth(1).click(); await expect(page.locator('.raw')).toContainText('Quận 3'); await page.locator('select').selectOption('per'); await expect(page.locator('tbody tr').first()).toContainText('Dĩ An')
})
test('explains a file it cannot read', async ({ page }) => { await page.goto('/?lang=en'); await page.getByTestId('file').setInputFiles(file('a.txt', '\0\0')); await expect(page.getByRole('alert')).toBeVisible() })
test('fits a phone', async ({ page }) => { await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/?lang=vi'); await page.locator('tbody tr').first().waitFor(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390) })
