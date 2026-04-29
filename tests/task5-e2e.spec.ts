import { CartPage } from '../src/pages/CartPage';
import { LoginPage } from '../src/pages/LoginPage';
import { ProductPage } from '../src/pages/ProductPage';
import { test, expect, users } from '../fixtures/test-fixtures';

//---------------------------- Task 5: End-to-End Workflow ------------------------------

test.describe('Task 5: End-to-End Workflow', () => {

    //============================ 5.1 - New Customer First Purchase ==============================

    test('New Customer First Purchase', async ({ homePage, page }) => {

        // Step 1: Open home page and verify products are loaded
        console.log('Step 1: Open home page and verify products are loaded');
        const initialCount = await homePage.getProductCount();
        expect(initialCount).toBeGreaterThan(0);

        // Step 2: Search for a product and verify results
        console.log('Step 2: Search for a product');
        await homePage.searchProduct('Pliers');
        const searchResults = await homePage.getProductNames();
        expect(searchResults.length).toBeGreaterThan(0);
        expect.soft(searchResults[0]).toMatch(/pliers/i);

        // Step 3: Open a product detail page from search results
        console.log('Step 3: Open a product detail page from search results');
        await homePage.clickProduct('Combination Pliers');
        const productPage = new ProductPage(page);

        // Step 4: Verify product name and price
        console.log('Step 4: Verify product name and price');
        const productName = await productPage.getProductName();
        const productPrice = await productPage.getProductPrice();
        expect(productName).toContain('Pliers');
        expect(productPrice).toBeGreaterThan(0);
        await expect(productPage.productName).toBeVisible();
        await expect(productPage.productPrice).toBeVisible();

        // Step 5: Set quantity to 2 and verify input updates
        console.log('Step 5: Set quantity to 2');
        await productPage.setQuantity(2);
        await expect(productPage.quantityInput).toHaveValue('2');

        // Step 6: Add product to cart and verify cart badge updates
        console.log('Step 6: Add product to cart');
        await productPage.addToCart();
        await expect(productPage.navCart).toContainText('2');

        // Step 7: Navigate to cart and verify product, quantity, and total
        console.log('Step 7: Navigate to cart and verify product, quantity, and total');
        await productPage.openCart();
        await expect(page).toHaveURL(/\/checkout$/);

        const cartPage = new CartPage(page);
        await expect(cartPage.cartTable).toBeVisible();
        expect(await cartPage.getCartItemCount()).toBeGreaterThan(0);
        expect((await cartPage.getItemNames()).join(' ')).toContain(productName);
        expect(await cartPage.getItemQuantity()).toBe(2);
        expect(await cartPage.getTotal()).toBeGreaterThanOrEqual(productPrice);

        // Step 8: Navigate to login page and verify it's accessible
        console.log('Step 8: Navigate to login page');
        await page.goto('/auth/login');
        const loginPage = new LoginPage(page);
        await expect(loginPage.emailInput).toBeVisible();

        // Step 9: Login with valid customer credentials and verify login success
        console.log('Step 9: Login with valid customer credentials');
        await loginPage.login(users.validCustomerTask5.email, users.validCustomerTask5.password);

        // Step 10: Verify login success
        console.log('Step 10: Verify login success');
        await expect(page).toHaveURL(/\/account$/);
        await expect(page.getByRole('heading', { name: /my account/i })).toBeVisible();

        const userMenu = page.getByRole('navigation').getByRole('button', {
            name: /mayo 5/i,
        });
        await expect(userMenu).toBeVisible();

        // Step 11: Go back to cart and verify items persist
        console.log('Step 11: Go back to cart and verify items persist');
        await productPage.openCart();
        await expect(page).toHaveURL(/\/checkout$/);
        await expect(productPage.navCart).toContainText('2');

        // Step 12: Use browser back/forward to re-verify navigation
        console.log('Step 12: Use browser back/forward to re-verify navigation');
        await page.goBack();
        await expect(userMenu).toBeVisible();

        await page.goForward();
        await expect(page).toHaveURL(/\/checkout$/);
        await expect(productPage.navCart).toContainText('2');

    });
});