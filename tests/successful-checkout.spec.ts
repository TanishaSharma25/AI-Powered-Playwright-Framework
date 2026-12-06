// spec: specs/saucedemo-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

test.describe('Checkout', () => {
  test('Successful checkout and exact totals', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    // 1. Log in, add Backpack and Bike Light, and open the cart.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await inventoryPage.expectLoaded();

    await page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Backpack' }).getByRole('button', { name: 'Add to cart' }).click();
    await page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Bike Light' }).getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByRole('button', { name: 'Cart, 2 items' })).toBeVisible();
    await page.getByRole('button', { name: 'Cart, 2 items' }).click();

    const cartItems = page.locator('.cart_item');
    await expect(cartItems).toHaveCount(2);
    await expect(cartItems.filter({ hasText: 'Sauce Labs Backpack' }).locator('.cart_quantity')).toHaveText('1');
    await expect(cartItems.filter({ hasText: 'Sauce Labs Bike Light' }).locator('.cart_quantity')).toHaveText('1');

    // 2. Start checkout, enter customer information, and continue to overview.
    await page.getByRole('button', { name: 'Checkout' }).click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await page.getByRole('textbox', { name: 'First Name' }).fill('Ada');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('Lovelace');
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('SW1A 1AA');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(page.getByText('Checkout: Overview', { exact: true })).toBeVisible();

    // 3. Verify order lines, payment and shipping information, and exact totals.
    const overviewItems = page.locator('.cart_item');
    await expect(overviewItems).toHaveCount(2);
    await expect(overviewItems.filter({ hasText: 'Sauce Labs Backpack' }).locator('.cart_quantity')).toHaveText('1');
    await expect(overviewItems.filter({ hasText: 'Sauce Labs Bike Light' }).locator('.cart_quantity')).toHaveText('1');
    await expect(page.getByText('SauceCard #31337')).toBeVisible();
    await expect(page.getByText('Free Pony Express Delivery!')).toBeVisible();
    await expect(page.getByText('Item total: $39.98')).toBeVisible();
    await expect(page.getByText('Tax: $3.20')).toBeVisible();
    await expect(page.getByText('Total: $43.18')).toBeVisible();

    // 4. Finish the order and verify confirmation, empty cart, and Back Home navigation.
    await page.getByRole('button', { name: 'Finish' }).click();
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
    await expect(page.getByText('Your order has been dispatched, and will arrive just as fast as the pony can get there!')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cart, empty' })).toBeVisible();
    await page.getByRole('button', { name: 'Back Home' }).click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
  });
});
