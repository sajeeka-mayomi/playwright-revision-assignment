import { expect, test } from '@playwright/test';
import users from '../test-data/users.json';

//------------------------------------------------- Task 2: Core UI Automation ------------------------------

test.describe('Task 2: Core UI Automation', () => {
    test.describe('Authentication', () => {
        test.beforeEach(async ({ page }) => {
            await page.goto('/auth/login');
        });

        //============================ 2.1 - Login flow ===========================================

        test('2.1 - Login flow', async ({ page }) => {
            await page.getByLabel(/email address/i).fill(users.validCustomer.email);
            await page.getByPlaceholder('Your password').fill(users.validCustomer.password);
            await page.getByRole('button', { name: /^login$/i }).click();

            await expect(page).toHaveURL(/\/account$/);
            await expect(page.getByRole('heading', { name: /account/i })).toBeVisible();
        });

        //============================ 2.2 - Invalid login =========================================

        test('2.2 - Invalid login', async ({ page }) => {
            await page.getByLabel(/email address/i).fill(users.invalidCustomer.email);
            await page.getByPlaceholder('Your password').fill(users.invalidCustomer.password);
            await page.getByRole('button', { name: /^login$/i }).click();

            const errorMessage = page
                .locator('[role="alert"], .alert-danger')
                .filter({ hasText: /invalid|incorrect|password/i })
                .first();

            await expect.soft(errorMessage).toBeVisible();
            await expect.soft(errorMessage).toContainText(/invalid|incorrect|password/i);
        });

        //============================ Common - Catalog and forms (For Product search & Contact form)========================================

        test.describe('Catalog and forms', () => {

            test.beforeEach(async ({ page }) => {
                await page.goto('/');
            });

            //============================ 2.3 - Product search =============================================

            test('2.3 - Product search', async ({ page }) => {

                const term = 'pliers';

                await page.getByPlaceholder('Search').fill(term);
                await page.getByPlaceholder('Search').press('Enter');

                await expect(page.getByRole('heading', { name: /searched for:/i })).toContainText(term);

                const resultNamesLocator = page.locator('a[href^="/product/"]').getByRole('heading');
                await expect(resultNamesLocator.first()).toBeVisible();

                const resultNames = (await resultNamesLocator.allTextContents())
                    .map(name => name.trim().toLowerCase())
                    .filter(Boolean);

                expect(resultNames.some(name => name.includes(term))).toBeTruthy();
            });

            //============================ 2.4 - Product sorting ==========================================

            test('2.4 - Product sorting', async ({ page }) => {

                const sortDropdown = page.getByRole('combobox', { name: /sort/i });
                const productCards = page.locator('a[href^="/product/"]');

                const getPrices = async () =>
                    await productCards.evaluateAll(cards =>
                        cards
                            .map(card => {
                                const text = card.textContent ?? '';
                                const match = text.match(/\$([\d.]+)/);
                                return match ? Number(match[1]) : NaN;
                            })
                            .filter(price => !Number.isNaN(price))
                    );

                await sortDropdown.selectOption({ label: 'Price (Low - High)' });

                await expect.poll(async () => {
                    const prices = await getPrices();
                    return prices.length > 0 &&
                        JSON.stringify(prices) === JSON.stringify([...prices].sort((a, b) => a - b));
                }).toBe(true);

                const prices = await getPrices();
                expect(prices).toEqual([...prices].sort((a, b) => a - b));
            });

            //============================ 2.5 - Category filtering =========================================

            test('2.5 - Category filtering', async ({ page }) => {
                const productCards = page.locator('a[href^="/product/"]');
                const productNames = productCards.getByRole('heading');
                const handTools = [
                    'Combination Pliers',
                    'Pliers',
                    'Bolt Cutters',
                    'Long Nose Pliers',
                    'Slip Joint Pliers',
                    'Claw Hammer with Shock Reduction Grip',
                    'Hammer',
                    'Claw Hammer',
                    'Thor Hammer'
                ];

                await expect(productCards.first()).toBeVisible();

                const handToolsCheckbox = page.getByRole('checkbox', { name: 'Hand Tools' });
                await handToolsCheckbox.check();

                await expect(handToolsCheckbox).toBeChecked();
                await expect(productCards.first()).toBeVisible();

                const afterNames = (await productNames.allTextContents())
                    .map(name => name.trim())
                    .filter(Boolean);

                expect(afterNames.length).toBeGreaterThan(0);
                expect(afterNames.every(name => handTools.includes(name))).toBeTruthy();
            });


            //============================ 2.6 - Contact form ==============================================

            test('2.6 - Contact form', async ({ page }) => {

                await page.goto('/contact');

                await page.getByLabel('First name').fill(users.contactMessage.firstName);
                await page.getByLabel('Last name').fill(users.contactMessage.lastName);
                await page.getByLabel('Email address').fill(users.contactMessage.email);
                await page.getByLabel('Subject').selectOption({ label: users.contactMessage.subject });
                await page.getByLabel(/message/i).fill(users.contactMessage.message);

                await page.getByRole('button', { name: /^send$/i }).click();

                await expect(
                    page.locator('[role="alert"], .alert-success, .help-block')
                        .filter({ hasText: /thank|success|message/i })
                        .first()
                ).toBeVisible();
            });
        });
    });
});