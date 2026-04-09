import { test, expect } from '@playwright/test';

test.describe('Embroidery-WMS Smoke Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Inject the test-mode bypass into localStorage
    await page.addInitScript(() => {
      window.localStorage.setItem('test-mode', 'true');
    });
  });

  test('should load the dashboard', async ({ page }) => {
    await page.goto('/?test=true');
    
    // Check if the dashboard title is visible
    await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible();
    
    // Check for some metric cards
    await expect(page.getByText("Today's Sales", { exact: true })).toBeVisible();
    await expect(page.getByText('Outstanding', { exact: true })).toBeVisible();
  });

  test('should navigate to inventory page', async ({ page }) => {
    await page.goto('/?test=true');
    
    // Click on Inventory sidebar link
    await page.getByRole('link', { name: 'Inventory' }).click();
    
    // Check if the Inventory page header is visible
    await expect(page.getByRole('heading', { name: 'Inventory', exact: true })).toBeVisible();
    
    // Check for "Add Item" button
    await expect(page.getByRole('button', { name: /Add Item/i })).toBeVisible();
  });

  test('should navigate to customers page', async ({ page }) => {
    await page.goto('/?test=true');
    await page.getByRole('link', { name: 'Customers' }).click();
    await expect(page.getByRole('heading', { name: 'Customers', exact: true })).toBeVisible();
  });

  test('should navigate to billing page', async ({ page }) => {
    await page.goto('/?test=true');
    await page.getByRole('link', { name: 'Billing' }).click();
    await expect(page.getByRole('heading', { name: 'Billing & Invoicing', exact: true })).toBeVisible();
  });
});
