import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  readonly productName: Locator;
  readonly productPrice: Locator;
  readonly quantityInput: Locator;
  readonly addToCartButton: Locator;
  readonly productImage: Locator;
  readonly detailImages: Locator;
  readonly increaseQuantityButton: Locator;
  readonly cartQuantityBadge: Locator;
  readonly navCart: Locator;

  constructor(page: Page) {
    super(page);
    this.productName = page.getByTestId('product-name');
    this.productPrice = page.getByTestId('product-price');
    this.quantityInput = page.getByTestId('quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.productImage = page.locator('app-detail img, .product-image img, img').first();
    this.detailImages = page.locator('app-detail img, .product-image img');
    this.increaseQuantityButton = page.getByTestId('increase-quantity');
    this.cartQuantityBadge = page.getByTestId('cart-quantity');
    this.navCart = page.getByTestId('nav-cart');
  }

  async getProductName(): Promise<string> {
    return (await this.productName.textContent())?.trim() ?? '';
  }

  async getProductPrice(): Promise<number> {
    return this.parsePrice(await this.productPrice.textContent());
  }

  async setQuantity(qty: number): Promise<void> {
    await this.quantityInput.fill('');
    await this.quantityInput.fill(String(qty));
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async getImageSrc(): Promise<string> {
    return (await this.productImage.getAttribute('src')) ?? '';
  }

  async incrementQuantity(times = 1): Promise<void> {
    for (let i = 0; i < times; i += 1) {
      await this.increaseQuantityButton.click();
    }
  }

  async openCart(): Promise<void> {
    await this.navCart.click();
  }
}
