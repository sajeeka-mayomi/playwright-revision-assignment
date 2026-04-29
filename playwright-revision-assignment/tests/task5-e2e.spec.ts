import { CartPage } from '../src/pages/CartPage';
import { LoginPage } from '../src/pages/LoginPage';
import { ProductPage } from '../src/pages/ProductPage';
import { test, expect, users } from '../fixtures/test-fixtures';

test.describe('Task 5: End-to-End Workflow', () => {
  test('New Customer First Purchase', async ({ homePage, page }) => {
    console.log('Step 1: Open home page and verify products are loaded');
    const initialCount = await homePage.getProductCount();
    expect(initialCount).toBeGreaterThan(0);

    console.log('Step 2: Search for a product');
    await homePage.searchProduct('Pliers');
    const searchResults = await homePage.getProductNames();
    expect(searchResults.length).toBeGreaterThan(0);
    expect.soft(searchResults[0]).toMatch(/pliers/i);

    console.log('Step 3: Open a product detail page from search results');
    await homePage.clickProduct('Combination Pliers');
    const productPage = new ProductPage(page);

    console.log('Step 4: Verify product name and price');
    const productName = await productPage.getProductName();
    const productPrice = await productPage.getProductPrice();
    expect(productName).toContain('Pliers');
    expect(productPrice).toBeGreaterThan(0);
    await expect(productPage.productName).toBeVisible();
    await expect(productPage.productPrice).toBeVisible();

    console.log('Step 5: Set quantity to 2');
    await productPage.setQuantity(2);
    await expect(productPage.quantityInput).toHaveValue('2');

    console.log('Step 6: Add product to cart');
    await productPage.addToCart();
    await expect(productPage.cartQuantityBadge).toContainText('2');

    console.log('Step 7: Navigate to cart and verify product, quantity, and total');
    await productPage.openCart();
    const cartPage = new CartPage(page);
    expect(await cartPage.getCartItemCount()).toBeGreaterThan(0);
    expect((await cartPage.getItemNames()).join(' ')).toContain(productName);
    expect(await cartPage.getItemQuantity()).toBe(2);
    expect(await cartPage.getTotal()).toBeGreaterThanOrEqual(productPrice);

    console.log('Step 8: Navigate to login page');
    await page.goto('/auth/login');
    const loginPage = new LoginPage(page);
    await expect(loginPage.emailInput).toBeVisible();

    console.log('Step 9: Login with valid customer credentials');
    await loginPage.login(users.validCustomer.email, users.validCustomer.password);

    console.log('Step 10: Verify login success');
    await expect(page.getByTestId('nav-user-menu')).toContainText(users.validCustomer.displayName);

    console.log('Step 11: Go back to cart and verify items persist');
    await page.goto('/checkout');
    expect(await cartPage.getCartItemCount()).toBeGreaterThan(0);
    expect(await cartPage.getItemQuantity()).toBe(2);

    console.log('Step 12: Use browser back/forward to re-verify navigation');
    await page.goBack();
    await expect(page.getByTestId('nav-user-menu')).toContainText(users.validCustomer.displayName);
    await page.goForward();
    await expect(page).toHaveURL(/\/checkout$/);
    expect(await cartPage.getCartItemCount()).toBeGreaterThan(0);
  });
});
