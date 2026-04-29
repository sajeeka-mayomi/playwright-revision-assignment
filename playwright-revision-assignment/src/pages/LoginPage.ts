import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly navUserMenu: Locator;
  readonly navSignIn: Locator;
  readonly navSignOut: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByTestId('email');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-submit');
    this.errorMessage = page.locator('[role="alert"], .alert-danger').first();
    this.navUserMenu = page.getByTestId('nav-user-menu');
    this.navSignIn = page.getByTestId('nav-sign-in');
    this.navSignOut = page.getByTestId('nav-sign-out');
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
    return this.errorMessage.isVisible();
  }

  async logout(): Promise<void> {
    if (await this.navSignOut.isVisible().catch(() => false)) {
      await this.navSignOut.click();
    }
  }
}
