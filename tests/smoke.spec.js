const { test, expect } = require('@playwright/test');
const { appFiles, openApp } = require('./helpers');

for (const file of appFiles()) {
  test(`${file} loads without script errors`, async ({ page }) => {
    const errors = await openApp(page, file);
    await expect(page).toHaveTitle(/\S/);
    expect(errors).toEqual([]);
  });
}
