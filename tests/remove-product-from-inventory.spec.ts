// spec: specs/saucedemo-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

test.describe('Cart add and remove', () => {
  test('Remove a product from inventory', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    // 1. Log in, add Backpack and Bike Light, then remove Backpack from the inventory card.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await inventoryPage.expectLoaded();

    const backpack = page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Backpack' });
    const bikeLight = page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Bike Light' });
    await backpack.getByRole('button', { name: 'Add to cart' }).click();
    await bikeLight.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByRole('button', { name: 'Cart, 2 items' })).toBeVisible();
    await backpack.getByRole('button', { name: 'Remove' }).click();

    // 2. Verify Backpack is available to add again and the cart badge has decreased.
    await expect(backpack.getByRole('button', { name: 'Add to cart' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cart, 1 items' })).toBeVisible();

    // 3. Open the cart and verify only Bike Light remains.
    await page.getByRole('button', { name: 'Cart, 1 items' }).click();
    const backpackCartItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Backpack' });
    const bikeLightCartItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Bike Light' });
    await expect(page.locator('.cart_item')).toHaveCount(1);
    await expect(backpackCartItem).toHaveCount(0);
    await expect(bikeLightCartItem).toContainText('$9.99');
    await expect(bikeLightCartItem.locator('.cart_quantity')).toHaveText('1');
  });
});
