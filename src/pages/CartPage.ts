import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
    readonly cartTable: Locator;
    readonly cartRows: Locator;
    readonly itemNameCells: Locator;
    readonly quantityInput: Locator;

    constructor(page: Page) {
        super(page);
        this.cartTable = page.locator('table').filter({ has: page.getByRole('spinbutton') }).first();
        this.cartRows = this.cartTable.locator('tbody tr');
        this.itemNameCells = this.cartRows.locator('td').first();
        this.quantityInput = this.cartRows.getByRole('spinbutton');
    }

    async open(): Promise<void> {
        await this.navigate('/checkout');
        await this.waitForPageLoad();
    }

    async getCartItemCount(): Promise<number> {
        return this.cartRows.count();
    }

    async getItemNames(): Promise<string[]> {
        const names = await this.itemNameCells.allTextContents();
        return names.map(name => name.trim()).filter(Boolean);
    }

    async getItemQuantity(): Promise<number> {
        return Number(await this.quantityInput.inputValue());
    }

    async getTotal(): Promise<number> {
        const priceText = (await this.page.locator('text=/\\$\\d+\\.\\d{2}/').last().textContent()) ?? '';
        const match = priceText.match(/\$([\d.]+)/);
        return match ? Number(match[1]) : 0;
    }

}