// spec: specs/saucedemo-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

test.describe('Checkout', () => {
  test('Positive boundary and order calculation', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    // 1. Log in and verify totals for the lowest-priced product.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await inventoryPage.expectLoaded();

    await page.locator('[data-test="add-to-cart-sauce-labs-onesie"]').click();
    await page.getByRole('button', { name: 'Cart, 1 items' }).click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await page.getByRole('textbox', { name: 'First Name' }).fill('Ada');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('Lovelace');
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('SW1A 1AA');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.locator('.cart_item')).toHaveCount(1);
    await expect(page.locator('.cart_item')).toContainText('Sauce Labs Onesie');
    await expect(page.getByText('Item total: $7.99')).toBeVisible();
    await expect(page.getByText('Tax: $0.64')).toBeVisible();
    await expect(page.getByText('Total: $8.63')).toBeVisible();

    // 2. Finish, return home, and verify totals for the highest-priced product.
    await page.getByRole('button', { name: 'Finish' }).click();
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await page.getByRole('button', { name: 'Back Home' }).click();
    await expect(page).toHaveURL(/\/inventory\.html$/);

    await page.locator('[data-test="add-to-cart-sauce-labs-fleece-jacket"]').click();
    await page.getByRole('button', { name: 'Cart, 1 items' }).click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await page.getByRole('textbox', { name: 'First Name' }).fill('Ada');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('Lovelace');
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('SW1A 1AA');
    await page.getByRole('button', { name: 'Continue' }).click();

    await expect(page.locator('.cart_item')).toHaveCount(1);
    await expect(page.locator('.cart_item')).toContainText('Sauce Labs Fleece Jacket');
    await expect(page.getByText('Item total: $49.99')).toBeVisible();
    await expect(page.getByText('Tax: $4.00')).toBeVisible();
    await expect(page.getByText('Total: $53.99')).toBeVisible();

    // 3. Finish, return home, and verify all six products and their calculated total.
    await page.getByRole('button', { name: 'Finish' }).click();
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await page.getByRole('button', { name: 'Back Home' }).click();
    await expect(page).toHaveURL(/\/inventory\.html$/);

    const productIds = [
      'sauce-labs-backpack',
      'sauce-labs-bike-light',
      'sauce-labs-bolt-t-shirt',
      'sauce-labs-fleece-jacket',
      'sauce-labs-onesie',
      'test.allthethings()-t-shirt-(red)',
    ];
    for (const productId of productIds) {
      await page.locator(`[data-test="add-to-cart-${productId}"]`).click();
    }

    await expect(page.getByRole('button', { name: 'Cart, 6 items' })).toBeVisible();
    await page.getByRole('button', { name: 'Cart, 6 items' }).click();
    await expect(page.locator('.cart_item')).toHaveCount(6);
    await page.getByRole('button', { name: 'Checkout' }).click();
    await page.getByRole('textbox', { name: 'First Name' }).fill('Ada');
    await page.getByRole('textbox', { name: 'Last Name' }).fill('Lovelace');
    await page.getByRole('textbox', { name: 'Zip/Postal Code' }).fill('SW1A 1AA');
    await page.getByRole('button', { name: 'Continue' }).click();

    const overviewItems = page.locator('.cart_item');
    await expect(overviewItems).toHaveCount(6);
    await expect(overviewItems.filter({ hasText: 'Sauce Labs Backpack' })).toHaveCount(1);
    await expect(overviewItems.filter({ hasText: 'Sauce Labs Bike Light' })).toHaveCount(1);
    await expect(overviewItems.filter({ hasText: 'Sauce Labs Bolt T-Shirt' })).toHaveCount(1);
    await expect(overviewItems.filter({ hasText: 'Sauce Labs Fleece Jacket' })).toHaveCount(1);
    await expect(overviewItems.filter({ hasText: 'Sauce Labs Onesie' })).toHaveCount(1);
    await expect(overviewItems.filter({ hasText: 'Test.allTheThings() T-Shirt (Red)' })).toHaveCount(1);
    await expect(page.getByText('Item total: $129.94')).toBeVisible();
    await expect(page.getByText('Tax: $10.40')).toBeVisible();
    await expect(page.getByText('Total: $140.34')).toBeVisible();
  });
});
