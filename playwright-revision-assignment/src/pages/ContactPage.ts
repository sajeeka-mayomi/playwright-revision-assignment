import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface ContactFormData {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
}

export class ContactPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectDropdown: Locator;
  readonly messageTextarea: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByTestId('first-name');
    this.lastNameInput = page.getByTestId('last-name');
    this.emailInput = page.getByTestId('email');
    this.subjectDropdown = page.getByTestId('subject');
    this.messageTextarea = page.getByTestId('message');
    this.submitButton = page.getByRole('button', { name: /send/i });
    this.successMessage = page.locator('[role="alert"], .alert-success, .help-block').filter({ hasText: /thank|success|message/i }).first();
  }

  async open(): Promise<void> {
    await this.navigate('/contact');
    await this.waitForPageLoad();
  }

  async fillContactForm(data: ContactFormData): Promise<void> {
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    await this.emailInput.fill(data.email);
    await this.subjectDropdown.selectOption({ label: data.subject });
    await this.messageTextarea.fill(data.message);
  }

  async submitForm(): Promise<void> {
    await this.submitButton.click();
  }

  async getSuccessMessage(): Promise<string> {
    return (await this.successMessage.textContent())?.trim() ?? '';
  }

  async isSuccessVisible(): Promise<boolean> {
    return this.successMessage.isVisible();
  }
}
