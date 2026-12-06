// spec: specs/saucedemo-plan.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('Login', () => {
  test('Invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('not_a_user', 'wrong_password');

    await expect(page).toHaveURL(/\/$/);
    await loginPage.expectError(
      'Epic sadface: Username and password do not match any user in this service',
    );
  });
});
