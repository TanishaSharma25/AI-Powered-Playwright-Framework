// spec: specs/saucedemo-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

test.describe('Cart add and remove', () => {
  test('Add products and update cart badge', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    // 1. Log in using the standard user, then add Backpack and Bike Light from inventory.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await inventoryPage.expectLoaded();

    const backpack = page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Backpack' });
    const bikeLight = page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Bike Light' });
    await backpack.getByRole('button', { name: 'Add to cart' }).click();
    await expect(backpack.getByRole('button', { name: 'Remove' })).toBeVisible();
    await bikeLight.getByRole('button', { name: 'Add to cart' }).click();
    await expect(bikeLight.getByRole('button', { name: 'Remove' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cart, 2 items' })).toBeVisible();

    // 2. Open the cart and verify both products, quantities, and prices.
    await page.getByRole('button', { name: 'Cart, 2 items' }).click();
    await expect(page.getByText('Your Cart', { exact: true })).toBeVisible();

    const backpackCartItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Backpack' });
    const bikeLightCartItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Bike Light' });
    await expect(page.locator('.cart_item')).toHaveCount(2);
    await expect(backpackCartItem).toContainText('$29.99');
    await expect(backpackCartItem.locator('.cart_quantity')).toHaveText('1');
    await expect(bikeLightCartItem).toContainText('$9.99');
    await expect(bikeLightCartItem.locator('.cart_quantity')).toHaveText('1');
  });
});
