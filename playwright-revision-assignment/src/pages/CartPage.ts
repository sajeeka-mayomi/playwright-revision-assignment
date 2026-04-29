import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly itemQuantityInputs: Locator;
  readonly itemPrices: Locator;
  readonly total: Locator;
  readonly proceedButton: Locator;
  readonly signInLink: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = page.locator('tbody tr');
    this.itemQuantityInputs = page.locator('tbody').getByRole('spinbutton');
    this.itemPrices = page.locator('tbody [data-test="product-price"], tbody td').filter({ hasText: /\$/ });
    this.total = page.locator('[data-test="cart-total"], .summary, .totals, body').filter({ hasText: /total/i }).last();
    this.proceedButton = page.getByTestId('proceed-1');
    this.signInLink = page.getByTestId('nav-sign-in');
  }

  async open(): Promise<void> {
    await this.navigate('/checkout');
    await this.waitForPageLoad();
  }

  async getCartItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async getItemNames(): Promise<string[]> {
    const rowTexts = await this.cartItems.evaluateAll((rows) =>
      rows.map((row) => row.textContent?.trim() ?? '').filter(Boolean)
    );

    return rowTexts;
  }

  async getItemQuantity(index = 0): Promise<number> {
    const value = await this.itemQuantityInputs.nth(index).inputValue();
    return Number(value);
  }

  async getTotal(): Promise<number> {
    const pageText = (await this.total.textContent()) ?? (await this.page.textContent('body')) ?? '';
    const prices = [...pageText.matchAll(/\$(\d+(?:\.\d{2})?)/g)].map((match) => Number(match[1]));
    return prices.length ? prices[prices.length - 1] : 0;
  }

  async removeItem(name: string): Promise<void> {
    const row = this.cartItems.filter({ hasText: name }).first();
    await row.getByRole('button').click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceedButton.click();
  }
}
