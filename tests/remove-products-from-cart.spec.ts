// spec: specs/saucedemo-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

test.describe('Cart add and remove', () => {
  test('Remove a product from cart', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    // 1. Log in, add Backpack and Bike Light, open the cart, and verify both Remove controls exist.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await inventoryPage.expectLoaded();

    await page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Backpack' }).getByRole('button', { name: 'Add to cart' }).click();
    await page.locator('[data-test="inventory-item"]').filter({ hasText: 'Sauce Labs Bike Light' }).getByRole('button', { name: 'Add to cart' }).click();
    await page.getByRole('button', { name: 'Cart, 2 items' }).click();

    const backpackCartItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Backpack' });
    const bikeLightCartItem = page.locator('.cart_item').filter({ hasText: 'Sauce Labs Bike Light' });
    await expect(backpackCartItem.getByRole('button', { name: 'Remove' })).toBeVisible();
    await expect(bikeLightCartItem.getByRole('button', { name: 'Remove' })).toBeVisible();

    // 2. Remove Backpack and verify Bike Light remains and the badge changes to one.
    await backpackCartItem.getByRole('button', { name: 'Remove' }).click();
    await expect(backpackCartItem).toHaveCount(0);
    await expect(bikeLightCartItem.locator('.cart_quantity')).toHaveText('1');
    await expect(page.getByRole('button', { name: 'Cart, 1 items' })).toBeVisible();

    // 3. Remove Bike Light and verify the cart is empty.
    await bikeLightCartItem.getByRole('button', { name: 'Remove' }).click();
    await expect(page.locator('.cart_item')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Cart, empty' })).toBeVisible();
  });
});
