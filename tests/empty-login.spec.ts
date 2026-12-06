// spec: specs/saucedemo-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('Login', () => {
  test('Empty login fields', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.submit();
    await loginPage.expectError('Epic sadface: Username is required');

    await loginPage.dismissError();
    await loginPage.enterUsername('standard_user');
    await loginPage.submit();
    await loginPage.expectError('Epic sadface: Password is required');

    await loginPage.dismissError();
    await loginPage.enterUsername('');
    await loginPage.enterPassword('secret_sauce');
    await loginPage.submit();
    await loginPage.expectError('Epic sadface: Username is required');
  });
});
