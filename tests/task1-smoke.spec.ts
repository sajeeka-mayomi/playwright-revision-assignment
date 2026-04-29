import { expect, test } from '@playwright/test';

//------------------------------------------------- Task 1: Smoke Tests ------------------------------

test.describe('Task 1: Smoke Tests', () => {

    //============================ 1.1 - Home page loads correctly ==============================

    test('1.1 - Home page loads correctly', async ({ page }) => {

        await page.goto('/');

        await expect(page).toHaveTitle(/Practice Software Testing/i);
        await expect(page).toHaveURL(/practicesoftwaretesting\.com\/?$/);
        await expect(page.getByRole('img').first()).toBeVisible();
    });

    //============================ 1.2 - Navigation links work =================================

    test('1.2 - Navigation links work', async ({ page }) => {

        await page.goto('/');

        const nav = page.getByRole('navigation');

        await expect(nav.getByRole('link', { name: 'Home' })).toBeVisible();
        await expect(nav.getByRole('button', { name: 'Categories' })).toBeVisible();
        await expect(nav.getByRole('link', { name: 'Contact' })).toBeVisible();
        await expect(nav.getByRole('link', { name: 'Sign in' })).toBeVisible();

        await nav.getByRole('link', { name: 'Contact' }).click();
        await expect(page).toHaveURL(/\/contact$/);
    });

    //============================ 1.3 - Products are displayed ==================================

    test('1.3 - Products are displayed', async ({ page }) => {

        await page.goto('/');

        const productCards = page.locator('a[href^="/product/"]');

        await expect(productCards.first()).toBeVisible();

        const count = await productCards.count();
        expect(count).toBeGreaterThan(0);

        for (let i = 0; i < count; i++) {
            const card = productCards.nth(i);
            await expect(card.getByRole('heading')).toBeVisible();
            await expect(card).toContainText('$');
        }
    });

    //======================================= 1.4 - Login page accessible ===========================

    test('1.4 - Login page accessible', async ({ page }) => {

        await page.goto('/auth/login');

        await expect(page.getByPlaceholder('Your email')).toBeVisible();
        await expect(page.getByPlaceholder('Your password')).toBeVisible();
        await expect(page.getByRole('button', { name: /^login$/i })).toBeVisible();
    });

});