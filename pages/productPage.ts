import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './basePage';

export class ProductPage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly featuresItems: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = this.page.locator('#search_product');
    this.searchButton = this.page.locator('#submit_search');
    this.featuresItems = this.page.locator('.features_items');
  }

  async searchForProduct(query: string) {
    await this.waitForVisible(this.searchInput);
    await this.fill(this.searchInput, query);
    await this.click(this.searchButton);
    await this.waitForVisible(this.featuresItems);
    await expect(this.page.getByText('Searched Products').or(this.page.getByText('SEARCHED PRODUCTS'))).toBeVisible({ timeout: 10_000 });
  }

  async addFirstResultToCart() {
    const firstCard = this.page.locator('.features_items .col-sm-4').first();
    await firstCard.hover();
    const addToCartButton = firstCard.locator('text=Add to cart').first();
    await expect(addToCartButton).toBeVisible({ timeout: 10_000 });
    await addToCartButton.click();
    const modalContent = this.page.locator('#cartModal .modal-content');
    await this.waitForVisible(modalContent);
  }

  async viewCartFromModal() {
    const viewCart = this.page.locator('text=View Cart');
    await this.click(viewCart);
    await expect(this.page).toHaveURL(/.*\/view_cart/);
  }
}


