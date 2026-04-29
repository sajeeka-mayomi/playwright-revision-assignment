import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
    readonly searchInput: Locator;
    readonly sortDropdown: Locator;
    readonly productCards: Locator;
    readonly productNames: Locator;
    readonly navUserMenu: Locator;
    readonly navSignOut: Locator;
    readonly navSignInLink: Locator;

    constructor(page: Page) {
        super(page);
        this.searchInput = page.getByPlaceholder('Search');
        this.sortDropdown = page.getByRole('combobox', { name: /sort/i });
        this.productCards = page.locator('a[href^="/product/"]');
        this.productNames = this.productCards.getByRole('heading', { level: 5 });

        this.navUserMenu = page.getByRole('navigation').getByRole('button').last();
        this.navSignOut = page.getByRole('link', { name: /sign out/i });
        this.navSignInLink = page.getByRole('link', { name: /sign in/i });
    }

    async open(): Promise<void> {
        await this.navigate('/');
        await this.waitForPageLoad();
    }

    async getProductCount(): Promise<number> {
        await expect(this.productCards.first()).toBeVisible();
        return this.productCards.count();
    }

    async searchProduct(term: string): Promise<void> {
        await this.searchInput.fill(term);
        await this.searchInput.press('Enter');

        await expect(
            this.page.getByRole('heading', { name: /searched for:/i })
        ).toContainText(term);

        await expect(this.productNames.first()).toBeVisible();
    }

    async selectSort(option: string): Promise<void> {
        await this.sortDropdown.selectOption({ label: option });
    }

    async getProductNames(): Promise<string[]> {
        const names = await this.productNames.allTextContents();
        return names.map(name => name.trim()).filter(Boolean);
    }

    async getProductPrices(): Promise<number[]> {
        return this.productCards.evaluateAll(cards =>
            cards
                .map(card => {
                    const text = card.textContent ?? '';
                    const match = text.match(/\$([\d.]+)/);
                    return match ? Number(match[1]) : NaN;
                })
                .filter(price => !Number.isNaN(price))
        );
    }

    async clickProduct(name: string): Promise<void> {
        const targetCard = this.productCards
            .filter({
                has: this.page.getByRole('heading', { level: 5, name: new RegExp(`^${name}$`, 'i') }),
            })
            .first();

        await targetCard.click();
    }

    async clickFirstProduct(): Promise<void> {
        await this.productCards.first().click();
    }

    async logoutIfVisible(): Promise<void> {
        if (await this.navUserMenu.isVisible().catch(() => false)) {
            await this.navUserMenu.click();
        }

        if (await this.navSignOut.isVisible().catch(() => false)) {
            await this.navSignOut.click();
            await expect(this.navSignInLink).toBeVisible();
        }
    }
}