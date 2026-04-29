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
    this.firstNameInput = page.getByLabel('First name');
    this.lastNameInput = page.getByLabel('Last name');
    this.emailInput = page.getByLabel('Email address');
    this.subjectDropdown = page.getByLabel('Subject');
    this.messageTextarea = page.getByLabel(/message/i);
    this.submitButton = page.getByRole('button', { name: /^send$/i });
    this.successMessage = page
      .locator('[role="alert"], .alert-success, .help-block')
      .filter({ hasText: /thank|success|message/i })
      .first();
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
}