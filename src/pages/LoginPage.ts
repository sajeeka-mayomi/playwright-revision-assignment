import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly errorMessage: Locator;
    readonly userMenu: Locator;

    constructor(page: Page) {
        super(page);
        this.emailInput = page.getByLabel(/email address/i);
        this.passwordInput = page.getByPlaceholder('Your password');
        this.loginButton = page.getByRole('button', { name: /^login$/i });
        this.errorMessage = page
            .locator('[role="alert"], .alert-danger')
            .filter({ hasText: /invalid|incorrect|password/i })
            .first();

        this.userMenu = page.getByRole('navigation').getByRole('button').last();
    }

    async open(): Promise<void> {
        await this.navigate('/auth/login');
        await this.waitForPageLoad();
    }

    async login(email: string, password: string): Promise<void> {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    async getErrorMessage(): Promise<string> {
        return (await this.errorMessage.textContent())?.trim() ?? '';
    }

    async isErrorVisible(): Promise<boolean> {
        return await this.errorMessage.isVisible();
    }

    //async logout(): Promise<void> {
     //   if (await this.navSignOut.isVisible().catch(() => false)) {
       //     await this.navSignOut.click();
       // }
   // }
}