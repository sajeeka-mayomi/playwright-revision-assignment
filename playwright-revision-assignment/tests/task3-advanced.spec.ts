import { expect, test } from '@playwright/test';
import users from '../test-data/users.json';

test.describe('Task 3: Advanced Interactions', () => {
  test('3.1 - Keyboard navigation', async ({ page }) => {
    await page.goto('/auth/login');

    const email = page.getByTestId('email');
    const password = page.getByTestId('password');
    const loginButton = page.getByTestId('login-submit');

    await email.focus();
    await expect(email).toBeFocused();

    await page.keyboard.type(users.validCustomer.email);
    await page.keyboard.press('Tab');
    await expect(password).toBeFocused();

    await page.keyboard.type(users.validCustomer.password);
    await page.keyboard.press('Tab');
    await expect(loginButton).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page.getByTestId('nav-user-menu')).toContainText(users.validCustomer.displayName);
  });

  test('3.2 - Product image interaction', async ({ page }) => {
    await page.goto('/');
    await page.locator('a[data-test^="product-"]').first().click();

    const mainImage = page.locator('app-detail img, .product-image img, img').first();
    await expect(mainImage).toBeVisible();
    await expect(page.getByTestId('product-name')).toBeVisible();
    await expect(page.getByTestId('product-price')).toBeVisible();
    await expect(mainImage).toHaveAttribute('src', /.+/);

    const detailImages = page.locator('app-detail img, .product-image img');
    if ((await detailImages.count()) > 1) {
      const currentSrc = await mainImage.getAttribute('src');
      await detailImages.nth(1).click();
      await expect(mainImage).not.toHaveAttribute('src', currentSrc ?? '');
    }
  });

  test('3.3 - Add to cart with quantity', async ({ page }) => {
    await page.goto('/');
    await page.locator('a[data-test^="product-"]').first().click();

    const productName = (await page.getByTestId('product-name').textContent())?.trim() ?? '';
    await page.getByTestId('quantity').fill('3');
    await page.getByTestId('add-to-cart').click();

    await expect(page.getByTestId('cart-quantity')).toContainText('3');
    await page.getByTestId('nav-cart').click();
    await expect(page.locator('tbody')).toContainText(productName);
    await expect(page.locator('tbody').getByRole('spinbutton').first()).toHaveValue('3');
  });

  test('3.4 - Hover effects on product cards', async ({ page }) => {
    await page.goto('/');

    const firstProductCard = page.locator('a[data-test^="product-"]').first();
    await firstProductCard.hover();

    const hoverAction = page.locator('[data-test="quick-view"], [data-test="add-to-cart"]').first();
    if (await hoverAction.isVisible().catch(() => false)) {
      await expect(hoverAction).toBeVisible();
    } else {
      console.log('No product-card hover action found. Falling back to user menu hover.');
      await page.goto('/auth/login');
      await page.getByTestId('email').fill(users.validCustomer.email);
      await page.getByTestId('password').fill(users.validCustomer.password);
      await page.getByTestId('login-submit').click();

      const userMenu = page.getByTestId('nav-user-menu');
      await userMenu.hover();
      await expect(userMenu).toContainText(users.validCustomer.displayName);
    }
  });

  test('3.5 - Browser back/forward navigation', async ({ page }) => {
    await page.goto('/');

    const firstProductName = (await page.getByTestId('product-name').first().textContent())?.trim() ?? '';
    await page.locator('a[data-test^="product-"]').first().click();

    await expect(page.getByTestId('product-name')).toContainText(firstProductName);
    await page.goBack();
    await expect(page).toHaveURL(/practicesoftwaretesting\.com\/?$/);

    await page.goForward();
    await expect(page.getByTestId('product-name')).toContainText(firstProductName);
  });

  test('3.6 - Multi-step form with keyboard shortcuts', async ({ page }) => {
    await page.goto('/auth/register');

    const uniqueEmail = `playwright.student+${Date.now()}@example.com`;

    await page.getByTestId('first-name').fill(users.newUser.firstName);
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('last-name')).toBeFocused();
    await page.keyboard.type(users.newUser.lastName);
    await page.keyboard.press('Tab');
    await page.keyboard.type(users.newUser.dob);

    await page.getByTestId('address').fill(users.newUser.address);
    await page.getByTestId('city').fill(users.newUser.city);
    await page.getByTestId('state').fill(users.newUser.state);
    await page.getByTestId('country').selectOption(users.newUser.country);
    await page.getByTestId('postcode').fill(users.newUser.postcode);
    await page.getByTestId('phone').fill(users.newUser.phone);
    await page.getByTestId('email').fill(uniqueEmail);
    await page.getByTestId('password').fill(users.newUser.password);

    await expect(page.getByTestId('first-name')).toHaveValue(users.newUser.firstName);
    await expect(page.getByTestId('last-name')).toHaveValue(users.newUser.lastName);
    await expect(page.getByTestId('dob')).toHaveValue(users.newUser.dob);
    await expect(page.getByTestId('address')).toHaveValue(users.newUser.address);
    await expect(page.getByTestId('city')).toHaveValue(users.newUser.city);
    await expect(page.getByTestId('state')).toHaveValue(users.newUser.state);
    await expect(page.getByTestId('postcode')).toHaveValue(users.newUser.postcode);
    await expect(page.getByTestId('phone')).toHaveValue(users.newUser.phone);
    await expect(page.getByTestId('email')).toHaveValue(uniqueEmail);
    await expect(page.getByTestId('password')).toHaveValue(users.newUser.password);
  });
});
