import { expect, Page } from '@playwright/test';

export abstract class BasePage {
    protected readonly page: Page;
    protected readonly baseURL: string;

    constructor(page: Page) {
        this.page = page;
        this.baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'https://practicesoftwaretesting.com';
    }

    async navigate(path: string): Promise<void> {
        const url = path.startsWith('http') ? path : new URL(path, `${this.baseURL}/`).toString();
        await this.page.goto(url);
    }

    async verifyUrl(pattern: RegExp): Promise<void> {
        await expect(this.page).toHaveURL(pattern);
    }

    async verifyTitle(pattern: RegExp): Promise<void> {
        await expect(this.page).toHaveTitle(pattern);
    }

    async waitForPageLoad(): Promise<void> {
        await this.page.waitForLoadState('domcontentloaded');
    }

    async takeScreenshot(name: string): Promise<void> {
        await this.page.screenshot({
            path: `test-results/${name}.png`,
            fullPage: true
        });
    }

    getCurrentUrl(): string {
        return this.page.url();
    }

    protected parsePrice(text: string | null | undefined): number {
        const value = Number((text ?? '').replace(/[^\d.]/g, ''));
        return Number.isNaN(value) ? 0 : value;
    }

    protected slugify(value: string): string {
        return value.trim().toLowerCase().replace(/\s+/g, '-');
    }
}