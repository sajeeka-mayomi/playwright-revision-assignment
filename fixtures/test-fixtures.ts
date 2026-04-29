import { test as base, expect } from '@playwright/test';
import users from '../test-data/users.json';
import { CartPage } from '../src/pages/CartPage';
import { ContactPage } from '../src/pages/ContactPage';
import { HomePage } from '../src/pages/HomePage';
import { LoginPage } from '../src/pages/LoginPage';
import { ProductPage } from '../src/pages/ProductPage';
import { RegistrationPage } from '../src/pages/RegistrationPage';

type Pages = {
    homePage: HomePage;
    loginPage: LoginPage;
    authenticatedPage: HomePage;
    contactPage: ContactPage;
    cartPage: CartPage;
    productPage: ProductPage;
    registrationPage: RegistrationPage;
};

export const test = base.extend<Pages>({
    homePage: async ({ page }, use) => {
        const homePage = new HomePage(page);
        await homePage.open();
        await use(homePage);
    },

    loginPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await loginPage.open();
        await use(loginPage);
    },

    authenticatedPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await loginPage.open();
        await loginPage.login(users.validCustomerTask1.email, users.validCustomerTask1.password);

        const userMenu = page.getByRole('navigation').getByRole('button', {
            name: new RegExp(users.validCustomerTask1.displayName, 'i'),
        });

        await expect(userMenu).toBeVisible();
        await expect(userMenu).toHaveText(new RegExp(users.validCustomerTask1.displayName, 'i'));

        const homePage = new HomePage(page);
        await use(homePage);

        await homePage.logoutIfVisible();
    },

    contactPage: async ({ page }, use) => {
        const contactPage = new ContactPage(page);
        await contactPage.open();
        await use(contactPage);
    },

    cartPage: async ({ page }, use) => {
        const cartPage = new CartPage(page);
        await cartPage.open();
        await use(cartPage);
    },

    productPage: async ({ page }, use) => {
        const productPage = new ProductPage(page);
        await use(productPage);
    },

    registrationPage: async ({ page }, use) => {
        const registrationPage = new RegistrationPage(page);
        await registrationPage.open();
        await use(registrationPage);
    }
});

export { expect, users };