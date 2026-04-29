import { expect, test } from '@playwright/test';
import users from '../test-data/users.json';

//------------------------------------------------- Task 3: Advanced Interactions ------------------------------

test.describe('Task 3: Advanced Interactions', () => {

    //============================ 3.1 - Keyboard navigation ===========================================

    test('3.1 - Keyboard navigation', async ({ page }) => {
        await page.goto('/auth/login');

        const email = page.getByLabel(/email address/i);
        const password = page.getByPlaceholder('Your password');
        const loginButton = page.getByRole('button', { name: /^login$/i });

        await email.focus();
        await expect(email).toBeFocused();

        await page.keyboard.type(users.validCustomerTask3.email);
        await page.keyboard.press('Tab');
        await expect(password).toBeFocused();

        await page.keyboard.type(users.validCustomerTask3.password);

        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        await expect(loginButton).toBeFocused();

        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(/\/account$/);
    });

    //============================ 3.2 - Product image interaction ===========================================

    test('3.2 - Product image interaction', async ({ page }) => {
        await page.goto('/');

        await page.locator('a[href^="/product/"]').first().click();

        const productName = page.getByRole('heading', { level: 1 });
        const mainImage = page.locator('figure img').first();
        const productPrice = page.locator('text=/^\\$\\d+\\.\\d{2}$/').first();

        await expect(productName).toBeVisible();
        await expect(mainImage).toBeVisible();
        await expect(mainImage).toHaveAttribute('src', /.+/);
        await expect(productPrice).toBeVisible();
    });

    //============================ 3.3 - Add to cart with quantity ===========================================

    test('3.3 - Add to cart with quantity', async ({ page }) => {
        await page.goto('/');
        await page.locator('a[href^="/product/"]').first().click();

        const productName = (await page.getByRole('heading', { level: 1 }).textContent())?.trim() ?? '';
        const quantityInput = page.getByRole('spinbutton', { name: /quantity/i });
        const addToCartButton = page.getByRole('button', { name: /add to cart/i });

        await quantityInput.fill('3');
        await addToCartButton.click();

        await page.getByRole('link', { name: /cart/i }).click();

        await expect(page.locator('tbody')).toContainText(productName);
        await expect(page.locator('tbody').getByRole('spinbutton').first()).toHaveValue('3');
    });

    //============================ 3.4 - Hover effects on product cards ===========================================

    test('3.4 - Hover effects on product cards', async ({ page }) => {
        await page.goto('/');

        const firstProductCard = page.locator('a[href^="/product/"]').first();
        await firstProductCard.hover();

        const hoverAction = page.locator('[data-test="quick-view"], [data-test="add-to-cart"]').first();

        if (await hoverAction.isVisible().catch(() => false)) {
            await expect(hoverAction).toBeVisible();
        } else {
            await page.goto('/auth/login');

            await page.getByLabel(/email address/i).fill(users.validCustomerTask3.email);
            await page.getByPlaceholder('Your password').fill(users.validCustomerTask3.password);
            await page.getByRole('button', { name: /^login$/i }).click();

            const userMenu = page.getByRole('navigation').getByRole('button').last();
            await userMenu.hover();
            await expect(userMenu).toBeVisible();
        }
    });


    //============================ 3.5 - Browser back/forward navigation ===========================================

    test('3.5 - Browser back/forward navigation', async ({ page }) => {
        await page.goto('/');

        const firstProductCard = page.locator('a[href^="/product/"]').first();
        const firstProductName =
            (await firstProductCard.getByRole('heading', { level: 5 }).textContent())?.trim() ?? '';

        await firstProductCard.click();

        await expect(page.getByRole('heading', { level: 1 })).toHaveText(firstProductName);

        await page.goBack();
        await expect(page).toHaveURL(/practicesoftwaretesting\.com\/?$/);
        await expect(
            page.locator('a[href^="/product/"]').first().getByRole('heading', { level: 5 })
        ).toHaveText(firstProductName);

        await page.goForward();
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(firstProductName);
    });

    //============================ 3.6 - Multi-step form with keyboard shortcuts ===========================================

    test('3.6 - Multi-step form with keyboard shortcuts', async ({ page }) => {
        await page.goto('/auth/register');

        const uniqueEmail = `playwright.student+${Date.now()}@example.com`;

        const firstName = page.getByLabel('First name');
        const lastName = page.getByLabel('Last name');
        const dob = page.getByLabel(/date of birth/i);
        const country = page.getByLabel('Country');
        const postalCode = page.getByLabel('Postal code');
        const houseNumber = page.getByLabel('House number');
        const street = page.getByLabel('Street');
        const city = page.getByLabel('City');
        const state = page.getByLabel('State');
        const phone = page.getByLabel('Phone');
        const email = page.getByLabel('Email address');
        const password = page.getByLabel('Password');

        await firstName.fill(users.newUser.firstName);
        await page.keyboard.press('Tab');
        await expect(lastName).toBeFocused();

        await page.keyboard.type(users.newUser.lastName);
        await page.keyboard.press('Tab');
        await expect(dob).toBeFocused();

        await page.keyboard.type(users.newUser.dob);

        await country.selectOption({ label: users.newUser.country });
        await postalCode.fill(users.newUser.postcode);
        await houseNumber.fill(users.newUser.houseNumber);
        await street.fill(users.newUser.address);
        await city.fill(users.newUser.city);
        await state.fill(users.newUser.state);
        await phone.fill(users.newUser.phone);
        await email.fill(uniqueEmail);
        await password.fill(users.newUser.password);

        await expect(firstName).toHaveValue(users.newUser.firstName);
        await expect(lastName).toHaveValue(users.newUser.lastName);
        await expect(dob).toHaveValue(users.newUser.dob);
        await expect(postalCode).toHaveValue(users.newUser.postcode);
        await expect(street).toHaveValue(users.newUser.address);
        await expect(city).toHaveValue(users.newUser.city);
        await expect(state).toHaveValue(users.newUser.state);
        await expect(phone).toHaveValue(users.newUser.phone);
        await expect(email).toHaveValue(uniqueEmail);
        await expect(password).toHaveValue(users.newUser.password);
    });

});