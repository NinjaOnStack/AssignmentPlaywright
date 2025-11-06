import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './basePage';

export class HomePage extends BasePage {
  readonly productsLink: Locator;

  constructor(page: Page) {
    super(page);
    this.productsLink = this.page.getByRole('link', { name: /Products/i });
  }

  async openHome() {
    await this.goto('/');
    await this.waitForVisible('body');
    await this.page.waitForLoadState('networkidle');
  }

  async goToProducts() {
    await this.productsLink.first().click();
    await expect(this.page).toHaveURL(/.*\/products/);
  }
}


