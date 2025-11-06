import { Page, Locator, expect } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(path: string = '/') {
    await this.page.goto(path);
  }

  locator(selector: string): Locator {
    return this.page.locator(selector);
  }

  async click(selectorOrLocator: string | Locator) {
    const locator = typeof selectorOrLocator === 'string' ? this.page.locator(selectorOrLocator) : selectorOrLocator;
    await locator.click();
  }

  async type(selectorOrLocator: string | Locator, text: string) {
    const locator = typeof selectorOrLocator === 'string' ? this.page.locator(selectorOrLocator) : selectorOrLocator;
    await locator.fill('');
    await locator.type(text);
  }

  async fill(selectorOrLocator: string | Locator, text: string) {
    const locator = typeof selectorOrLocator === 'string' ? this.page.locator(selectorOrLocator) : selectorOrLocator;
    await locator.fill(text);
  }

  async waitForVisible(selectorOrLocator: string | Locator, timeoutMs: number = 10_000) {
    const locator = typeof selectorOrLocator === 'string' ? this.page.locator(selectorOrLocator) : selectorOrLocator;
    await expect(locator).toBeVisible({ timeout: timeoutMs });
  }

  async waitForHidden(selectorOrLocator: string | Locator, timeoutMs: number = 10_000) {
    const locator = typeof selectorOrLocator === 'string' ? this.page.locator(selectorOrLocator) : selectorOrLocator;
    await expect(locator).toBeHidden({ timeout: timeoutMs });
  }
}


