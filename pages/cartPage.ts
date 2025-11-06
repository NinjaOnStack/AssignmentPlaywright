import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './basePage';

export class CartPage extends BasePage {
  readonly proceedToCheckoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.proceedToCheckoutButton = this.page.locator('text=Proceed To Checkout');
  }

  async proceedToCheckout() {
    await this.waitForVisible(this.proceedToCheckoutButton);
    await this.click(this.proceedToCheckoutButton);
  }
}


