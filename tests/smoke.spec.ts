import { test, expect } from '@playwright/test';

// Starter test. Your squad's tests go next to this file.
test('standard user can log in and see products', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Username').fill('standard_user');
  await page.getByLabel('Password').fill('fika123');
  await page.getByRole('button', { name: 'Log in' }).click();

  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
  await expect(page.getByTestId('product-kanelbulle')).toContainText('35 kr');
});
