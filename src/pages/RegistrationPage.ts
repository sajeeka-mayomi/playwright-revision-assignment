import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface RegistrationFormData {
    firstName: string;
    lastName: string;
    dob: string;
    address: string;
    city: string;
    state: string;
    country: string;
    postcode: string;
    phone: string;
    email: string;
    password: string;
}

export class RegistrationPage extends BasePage {
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly dobInput: Locator;
    readonly addressInput: Locator;
    readonly cityInput: Locator;
    readonly stateInput: Locator;
    readonly countryDropdown: Locator;
    readonly postcodeInput: Locator;
    readonly phoneInput: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly registerButton: Locator;

    constructor(page: Page) {
        super(page);
        this.firstNameInput = page.getByTestId('first-name');
        this.lastNameInput = page.getByTestId('last-name');
        this.dobInput = page.getByTestId('dob');
        this.addressInput = page.getByTestId('address');
        this.cityInput = page.getByTestId('city');
        this.stateInput = page.getByTestId('state');
        this.countryDropdown = page.getByTestId('country');
        this.postcodeInput = page.getByTestId('postcode');
        this.phoneInput = page.getByTestId('phone');
        this.emailInput = page.getByTestId('email');
        this.passwordInput = page.getByTestId('password');
        this.registerButton = page.getByTestId('register-submit');
    }

    async open(): Promise<void> {
        await this.navigate('/auth/register');
        await this.waitForPageLoad();
    }

    async fillRegistrationForm(data: RegistrationFormData): Promise<void> {
        await this.firstNameInput.fill(data.firstName);
        await this.lastNameInput.fill(data.lastName);
        await this.dobInput.fill(data.dob);
        await this.addressInput.fill(data.address);
        await this.cityInput.fill(data.city);
        await this.stateInput.fill(data.state);
        await this.countryDropdown.selectOption(data.country);
        await this.postcodeInput.fill(data.postcode);
        await this.phoneInput.fill(data.phone);
        await this.emailInput.fill(data.email);
        await this.passwordInput.fill(data.password);
    }

    async submitRegistration(): Promise<void> {
        await this.registerButton.click();
    }
}