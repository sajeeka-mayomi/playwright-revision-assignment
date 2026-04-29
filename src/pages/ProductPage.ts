import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
    readonly productName: Locator;
    readonly productPrice: Locator;
    readonly quantityInput: Locator;
    readonly addToCartButton: Locator;
    readonly productImage: Locator;
    readonly increaseQuantityButton: Locator;
    readonly navCart: Locator;

    constructor(page: Page) {
        super(page);
        this.productName = page.getByRole('heading', { level: 1 });
        this.productPrice = page.locator('text=/^\\$\\d+\\.\\d{2}$/').first();
        this.quantityInput = page.getByRole('spinbutton', { name: /quantity/i });
        this.addToCartButton = page.getByRole('button', { name: /add to cart/i });
        this.productImage = page.locator('figure img').first();
        this.increaseQuantityButton = page.getByRole('button', { name: /increase quantity/i });
        this.navCart = page.getByRole('navigation').getByRole('link', { name: /cart/i });
        this.navCart = page.getByRole('link', { name: /cart/i });
    }

    async getProductName(): Promise<string> {
        return (await this.productName.textContent())?.trim() ?? '';
    }

    async getProductPrice(): Promise<number> {
        return this.parsePrice(await this.productPrice.textContent());
    }


    async setQuantity(qty: number): Promise<void> {
        await this.quantityInput.fill(String(qty));
    }

    async addToCart(): Promise<void> {
        await this.addToCartButton.click();
    }

    async getImageSrc(): Promise<string> {
        return (await this.productImage.getAttribute('src')) ?? '';
    }

    async incrementQuantity(times = 1): Promise<void> {
        for (let i = 0; i < times; i++) {
            await this.increaseQuantityButton.click();
        }
    }
    async openCart(): Promise<void> {
        await this.navCart.click();
        await expect(this.page).toHaveURL(/\/checkout$/);
    }
}