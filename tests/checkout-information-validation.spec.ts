// spec: specs/saucedemo-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

test.describe('Checkout', () => {
  test('Checkout information required-field validation', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    // 1. Log in, add Backpack, open the cart, and select Checkout.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await inventoryPage.expectLoaded();
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
    await page.getByRole('button', { name: 'Cart, 1 items' }).click();
    await page.getByRole('button', { name: 'Checkout' }).click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(page.getByText('Checkout: Your Information', { exact: true })).toBeVisible();

    const firstName = page.getByRole('textbox', { name: 'First Name' });
    const lastName = page.getByRole('textbox', { name: 'Last Name' });
    const postalCode = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    const continueButton = page.getByRole('button', { name: 'Continue' });
    const alert = page.getByRole('alert');

    // 2. Submit with all fields empty.
    await continueButton.click();
    await expect(alert).toContainText('Error: First Name is required');
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);

    // 3. Fill First Name only and submit.
    await firstName.fill('Ada');
    await continueButton.click();
    await expect(alert).toContainText('Error: Last Name is required');

    // 4. Fill Last Name and submit with Postal Code empty.
    await lastName.fill('Lovelace');
    await continueButton.click();
    await expect(alert).toContainText('Error: Postal Code is required');
    await expect(postalCode).toBeEmpty();

    // 5. Cancel and verify the cart item remains.
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.locator('.cart_item')).toHaveCount(1);
    await expect(page.locator('.cart_item')).toContainText('Sauce Labs Backpack');
  });
});
