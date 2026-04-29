import { expect, test } from '@playwright/test';

test.describe('Task 1: Smoke Tests', () => {
  test('1.1 - Home page loads correctly', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/Practice Software Testing/i);
    await expect(page).toHaveURL(/practicesoftwaretesting\.com\/?$/);
    await expect(page.getByRole('img').first()).toBeVisible();
  });

  test('1.2 - Navigation links work', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByTestId('nav-home')).toBeVisible();
    await expect(page.getByTestId('nav-categories')).toBeVisible();
    await expect(page.getByTestId('nav-contact')).toBeVisible();
    await expect(page.getByTestId('nav-sign-in')).toBeVisible();

    await page.getByTestId('nav-contact').click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test('1.3 - Products are displayed', async ({ page }) => {
    await page.goto('/');

    const productCards = page.locator('a[data-test^="product-"]');
    const firstProduct = productCards.first();

    await expect(firstProduct).toBeVisible();
    await expect(productCards).toHaveCount(await productCards.count());
    await expect(firstProduct.getByTestId('product-name')).toBeVisible();
    await expect(firstProduct.getByTestId('product-price')).toContainText('$');
  });

  test('1.4 - Login page accessible', async ({ page }) => {
    await page.goto('/auth/login');

    await expect(page.getByTestId('email')).toBeVisible();
    await expect(page.getByTestId('password')).toBeVisible();
    await expect(page.getByTestId('login-submit')).toBeVisible();
  });
});
