import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/homePage';
import { ProductPage } from '../pages/productPage';
import { CartPage } from '../pages/cartPage';
import { CheckoutPage } from '../pages/checkoutPage';
import testData from '../data/testData.json';

test.describe('E2E product search to checkout (simulation)', () => {
  test('Search, add to cart, proceed to checkout', async ({ page }) => {
    const home = new HomePage(page);
    const products = new ProductPage(page);
    const cart = new CartPage(page);
    const checkout = new CheckoutPage(page);

    await home.openHome();
    await home.goToProducts();

    await products.searchForProduct(testData.searchTerm);
    await products.addFirstResultToCart();
    await products.viewCartFromModal();

    await cart.proceedToCheckout();
    await checkout.expectLoginOrRegisterPrompt();
  });
});


