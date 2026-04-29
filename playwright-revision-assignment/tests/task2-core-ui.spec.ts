import { expect, test } from '@playwright/test';
import users from '../test-data/users.json';

test.describe('Task 2: Core UI Automation', () => {
  test.describe('Authentication', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/auth/login');
    });

    test('2.1 - Login flow', async ({ page }) => {
      await page.getByTestId('email').fill(users.validCustomer.email);
      await page.getByTestId('password').fill(users.validCustomer.password);
      await page.getByTestId('login-submit').click();

      await expect(page.getByTestId('nav-user-menu')).toBeVisible();
      await expect(page.getByTestId('nav-user-menu')).toContainText(users.validCustomer.displayName);
    });

    test('2.2 - Invalid login', async ({ page }) => {
      await page.getByTestId('email').fill(users.invalidCustomer.email);
      await page.getByTestId('password').fill(users.invalidCustomer.password);
      await page.getByTestId('login-submit').click();

      const errorMessage = page.locator('[role="alert"], .alert-danger').first();
      await expect.soft(errorMessage).toBeVisible();
      await expect.soft(errorMessage).toContainText(/invalid|incorrect|password/i);
    });
  });

  test.describe('Catalog and forms', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/');
    });

    test('2.3 - Product search', async ({ page }) => {
      const term = 'pliers';
      await page.getByPlaceholder('Search').fill(term);
      await page.getByPlaceholder('Search').press('Enter');

      await expect(page.getByRole('heading', { name: /searched for:/i })).toContainText(term);
      const resultNames = await page.getByTestId('product-name').allTextContents();
      expect(resultNames.some((name) => name.toLowerCase().includes(term))).toBeTruthy();
    });

    test('2.4 - Product sorting', async ({ page }) => {
      const sortDropdown = page.locator('select').first();

      await sortDropdown.selectOption({ label: 'Name (A - Z)' });
      const names = (await page.getByTestId('product-name').allTextContents()).map((name) => name.trim());
      expect(names[0].localeCompare(names[names.length - 1])).toBeLessThanOrEqual(0);

      await sortDropdown.selectOption({ label: 'Price (Low - High)' });
      const prices = (await page.getByTestId('product-price').allTextContents()).map((price) =>
        Number(price.replace(/[^\d.]/g, ''))
      );
      expect(prices[0]).toBeLessThanOrEqual(prices[prices.length - 1]);
    });

    test('2.5 - Category filtering', async ({ page }) => {
      await page.getByTestId('nav-categories').click();
      await page.getByTestId('nav-hand-tools').click();

      await expect(page).toHaveURL(/\/category\/hand-tools$/);
      await expect(page.getByTestId('product-name').first()).toBeVisible();
      await expect(page.getByRole('heading', { name: /hand tools/i })).toBeVisible();
    });

    test('2.6 - Contact form', async ({ page }) => {
      await page.goto('/contact');

      await page.getByTestId('first-name').fill(users.contactMessage.firstName);
      await page.getByTestId('last-name').fill(users.contactMessage.lastName);
      await page.getByTestId('email').fill(users.contactMessage.email);
      await page.getByTestId('subject').selectOption({ label: users.contactMessage.subject });
      await page.getByTestId('message').fill(users.contactMessage.message);
      await page.getByRole('button', { name: /send/i }).click();

      await expect(page.locator('[role="alert"], .alert-success').filter({ hasText: /thank|success|message/i }).first()).toBeVisible();
    });
  });
});
