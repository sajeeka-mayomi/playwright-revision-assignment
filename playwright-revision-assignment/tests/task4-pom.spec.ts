import { CartPage } from '../src/pages/CartPage';
import { ProductPage } from '../src/pages/ProductPage';
import { test, expect, users } from '../fixtures/test-fixtures';

test.describe('Task 4: Page Object Model', () => {
  test('Test 1: Login with valid credentials', async ({ loginPage, page }) => {
    await loginPage.login(users.validCustomer.email, users.validCustomer.password);

    await expect(page.getByTestId('nav-user-menu')).toContainText(users.validCustomer.displayName);
  });

  test('Test 2: Login with invalid credentials', async ({ loginPage }) => {
    await loginPage.login(users.invalidCustomer.email, users.invalidCustomer.password);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(/invalid|incorrect|password/i);
  });

  test('Test 3: Search for a product', async ({ homePage }) => {
    await homePage.searchProduct('pliers');

    const productNames = await homePage.getProductNames();
    expect(productNames.some((name) => name.toLowerCase().includes('pliers'))).toBeTruthy();
  });

  test('Test 4: Sort products by name', async ({ homePage }) => {
    await homePage.selectSort('Name (A - Z)');

    const productNames = await homePage.getProductNames();
    expect(productNames[0].localeCompare(productNames[productNames.length - 1])).toBeLessThanOrEqual(0);
  });

  test('Test 5: Add product to cart (Home → Product → Cart)', async ({ homePage, page }) => {
    await homePage.clickProduct('Combination Pliers');

    const productPage = new ProductPage(page);
    await expect(productPage.productName).toContainText('Combination Pliers');

    await productPage.setQuantity(2);
    await productPage.addToCart();
    await expect(productPage.cartQuantityBadge).toContainText('2');

    await productPage.openCart();
    const cartPage = new CartPage(page);
    await expect(await cartPage.getCartItemCount()).toBeGreaterThan(0);
    expect((await cartPage.getItemNames()).join(' ')).toContain('Combination Pliers');
  });

  test('Test 6: Submit contact form', async ({ contactPage }) => {
    await contactPage.fillContactForm(users.contactMessage);
    await contactPage.submitForm();

    await expect(contactPage.successMessage).toBeVisible();
  });

  test('Test 7: Verify authenticated user can access account page', async ({ authenticatedPage, page }) => {
    await authenticatedPage.navigate('/account');
    await authenticatedPage.verifyUrl(/\/account$/);

    await expect(page.getByTestId('nav-user-menu')).toContainText(users.validCustomer.displayName);
  });
});
