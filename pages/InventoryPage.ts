import { expect, type Locator, type Page } from '@playwright/test';

export class InventoryPage {
  private readonly productsTitle: Locator;
  private readonly productItems: Locator;
  private readonly emptyCartButton: Locator;

  constructor(page: Page) {
    this.productsTitle = page.getByText('Products', { exact: true });
    this.productItems = page.locator('[data-test="inventory-item"]');
    this.emptyCartButton = page.getByRole('button', { name: 'Cart, empty' });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.productsTitle).toBeVisible();
    await expect(this.productItems).toHaveCount(6);
    await expect(this.emptyCartButton).toBeVisible();
  }
}