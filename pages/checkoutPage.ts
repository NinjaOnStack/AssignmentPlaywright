import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './basePage';

export class CheckoutPage extends BasePage {
  readonly registerLoginPrompt: Locator;

  constructor(page: Page) {
    super(page);
    this.registerLoginPrompt = this.page
      .getByText('Register / Login account to proceed on checkout.')
      .or(this.page.getByRole('link', { name: 'Register / Login' }))
      .first();
  }

  async expectLoginOrRegisterPrompt() {
    await this.waitForVisible(this.registerLoginPrompt);
    await expect(this.registerLoginPrompt).toBeVisible();
  }
}


