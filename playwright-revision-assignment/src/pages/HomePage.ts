import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly sortDropdown: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly navHomeLink: Locator;
  readonly navCategories: Locator;
  readonly navContactLink: Locator;
  readonly navSignInLink: Locator;
  readonly navCart: Locator;
  readonly cartQuantityBadge: Locator;
  readonly navUserMenu: Locator;
  readonly navSignOut: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByPlaceholder('Search');
    this.searchButton = page.getByRole('button', { name: /search/i });
    this.sortDropdown = page.locator('select').first();
    this.productCards = page.locator('a[data-test^="product-"]');
    this.productNames = page.getByTestId('product-name');
    this.productPrices = page.getByTestId('product-price');
    this.navHomeLink = page.getByTestId('nav-home');
    this.navCategories = page.getByTestId('nav-categories');
    this.navContactLink = page.getByTestId('nav-contact');
    this.navSignInLink = page.getByTestId('nav-sign-in');
    this.navCart = page.getByTestId('nav-cart');
    this.cartQuantityBadge = page.getByTestId('cart-quantity');
    this.navUserMenu = page.getByTestId('nav-user-menu');
    this.navSignOut = page.getByTestId('nav-sign-out');
  }

  async open(): Promise<void> {
    await this.navigate('/');
    await this.waitForPageLoad();
  }

  async searchProduct(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
    await expect(this.page.getByRole('heading', { name: new RegExp(`searched for:\\s*${term}`, 'i') })).toBeVisible();
  }

  async selectSort(option: string): Promise<void> {
    await this.sortDropdown.selectOption({ label: option });
  }

  async getProductNames(): Promise<string[]> {
    const names = await this.productNames.allTextContents();
    return names.map((name) => name.trim()).filter(Boolean);
  }

  async getProductPrices(): Promise<number[]> {
    const prices = await this.productPrices.allTextContents();
    return prices.map((price) => this.parsePrice(price));
  }

  async clickProduct(name: string): Promise<void> {
    const targetCard = this.productCards
      .filter({ has: this.page.getByTestId('product-name').filter({ hasText: name }) })
      .first();

    await targetCard.click();
  }

  async clickFirstProduct(): Promise<void> {
    await this.productCards.first().click();
  }

  async filterByCategory(name: string): Promise<void> {
    const testId = `nav-${this.slugify(name)}`;
    await this.navCategories.click();

    const categoryByTestId = this.page.getByTestId(testId);
    if (await categoryByTestId.count()) {
      await categoryByTestId.click();
    } else {
      await this.page.getByRole('link', { name: new RegExp(`^${name}$`, 'i') }).click();
    }
  }

  async getProductCount(): Promise<number> {
    return this.productCards.count();
  }

  async openCart(): Promise<void> {
    await this.navCart.click();
  }

  async logoutIfVisible(): Promise<void> {
    if (await this.navUserMenu.isVisible().catch(() => false) && !(await this.navSignOut.isVisible().catch(() => false))) {
      await this.navUserMenu.click();
    }

    if (await this.navSignOut.isVisible().catch(() => false)) {
      await this.navSignOut.click();
      await expect(this.navSignInLink).toBeVisible();
    }
  }
}
