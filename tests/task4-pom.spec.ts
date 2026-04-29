import { CartPage } from '../src/pages/CartPage';
import { ProductPage } from '../src/pages/ProductPage';
import { test, expect, users } from '../fixtures/test-fixtures';

test.describe('Task 4: Page Object Model', () => {

    //============================ 4.1 - Login with valid credentials ===========================================

    test('Test 1: Login with valid credentials', async ({ loginPage, page }) => {
        await loginPage.login(users.validCustomerTask4.email, users.validCustomerTask4.password);

        const userMenu = page.getByRole('navigation').getByRole('button', {
            name: new RegExp(users.validCustomerTask4.displayName, 'i'),
        });

        await expect(userMenu).toBeVisible();
        await expect(userMenu).toHaveText(new RegExp(users.validCustomerTask4.displayName, 'i'));
    });

    //============================ 4.2 - Login with invalid credentials =========================================

    test('Test 2: Login with invalid credentials', async ({ loginPage }) => {
        await loginPage.login(users.invalidCustomer.email, users.invalidCustomer.password);

        await expect(loginPage.errorMessage).toBeVisible();
        await expect(loginPage.errorMessage).toContainText(/invalid|incorrect|password/i);
    });

    //============================ 4.3 - Search for a product (using HomePage) =========================================

    test('Test 3: Search for a product', async ({ homePage }) => {
        await homePage.searchProduct('pliers');

        const productNames = await homePage.getProductNames();
        expect(productNames.some((name) => name.toLowerCase().includes('pliers'))).toBeTruthy();
    });

    //============================ 4.4 - Sort products by name =========================================

    test('Test 4: Sort products by name', async ({ homePage }) => {
        await homePage.selectSort('Name (A - Z)');

        const productNames = await homePage.getProductNames();
        expect(productNames).toEqual([...productNames].sort((a, b) => a.localeCompare(b)));
    });

    //============================ 4.5 - Add product to cart =========================================

    test('Test 5: Add product to cart (Home → Product → Cart)', async ({ homePage, page }) => {
        await homePage.clickProduct('Combination Pliers');

        const productPage = new ProductPage(page);
        await expect(productPage.productName).toContainText('Combination Pliers');

        await productPage.setQuantity(2);
        await productPage.addToCart();

        await expect(productPage.navCart).toContainText('2');
        await productPage.openCart();

        await expect(page).toHaveURL(/\/checkout$/);

        const cartPage = new CartPage(page);
        await expect(cartPage.cartTable).toBeVisible();
        await expect(cartPage.cartTable).toContainText('Combination Pliers');
        await expect(cartPage.quantityInput.first()).toHaveValue('2');
    });

    //============================ 4.6 - Submit contact form =========================================

    test('Test 6: Submit contact form', async ({ contactPage }) => {
        await contactPage.fillContactForm(users.contactMessage);
        await contactPage.submitForm();

        await expect(contactPage.successMessage).toBeVisible();
    });

    //============================ 4.7 - Verify authenticated user can access account page =========================================

    test('Test 7: Verify authenticated user can access account page', async ({ authenticatedPage, page }) => {
        await authenticatedPage.navigate('/account');
        await authenticatedPage.verifyUrl(/\/account$/);

        const userMenu = page.getByRole('navigation').getByRole('button', {
            name: new RegExp(users.validCustomerTask4.displayName, 'i'),
        });

        await expect(userMenu).toBeVisible();
        await expect(userMenu).toHaveText(new RegExp(users.validCustomerTask4.displayName, 'i'));
    });

});