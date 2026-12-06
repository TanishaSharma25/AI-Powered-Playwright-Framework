// spec: specs/saucedemo-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

test.describe('Login', () => {
  test('Valid standard-user login', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    // 1. Start from a fresh, unauthenticated SauceDemo page.
    await loginPage.goto();
    await loginPage.expectLoaded();

    // 2. Enter valid credentials and submit the login form.
    await loginPage.login('standard_user', 'secret_sauce');

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await inventoryPage.expectLoaded();
  });

  test('Invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Enter invalid credentials and submit the login form.
    await loginPage.goto();
    await loginPage.login('not_a_user', 'wrong_password');

    await expect(page).toHaveURL(/\/$/);
    await loginPage.expectError('Epic sadface: Username and password do not match any user in this service');
  });

  test('Locked-out user', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Enter locked-out credentials and submit the login form.
    await loginPage.goto();
    await loginPage.login('locked_out_user', 'secret_sauce');

    await expect(page).toHaveURL(/\/$/);
    await loginPage.expectError('Epic sadface: Sorry, this user has been locked out.');
  });

  test('Empty login fields', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Submit with both fields empty.
    await loginPage.goto();
    await loginPage.submit();
    await loginPage.expectError('Epic sadface: Username is required');

    // Submit with a username but no password.
    await loginPage.dismissError();
    await loginPage.enterUsername('standard_user');
    await loginPage.submit();
    await loginPage.expectError('Epic sadface: Password is required');

    // Submit with a password but no username.
    await loginPage.dismissError();
    await loginPage.enterUsername('');
    await loginPage.enterPassword('secret_sauce');
    await loginPage.submit();
    await loginPage.expectError('Epic sadface: Username is required');
  });
});
