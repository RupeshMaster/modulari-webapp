const { test, expect } = require('@playwright/test');
const { openApp, reloadApp } = require('./helpers');

const sidewaysOverflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const width of [320, 360, 414]) {
  test(`at ${width}px the page does not scroll sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openApp(page, 'WeatherNow.html');
    expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);

    await page.fill('#city', 'San Francisco');
    await page.fill('#temp', '18');
    await page.click('#addBtn');
    await expect(page.locator('#cards .card h3')).toHaveText(['San Francisco']);
    expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);

    await page.locator('#cards .card').getByRole('button', { name: 'Edit' }).click();
    expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0);

    const add = await page.locator('#addBtn').boundingBox();
    expect(add.x + add.width).toBeLessThanOrEqual(width);
  });
}

test('the temperature field names the unit it will be read in', async ({ page }) => {
  await openApp(page, 'WeatherNow.html');
  const temp = page.locator('#temp');
  await expect(temp).toHaveAttribute('placeholder', 'Temperature (°C)');

  await page.selectOption('#unitPref', 'F');
  await expect(temp).toHaveAttribute('placeholder', 'Temperature (°F)');
  await page.fill('#city', 'Rome');
  await temp.fill('68');
  await page.click('#addBtn');
  await expect(page.locator('#cards .card')).toContainText('68°F');

  await page.click('#toggleUnit');
  await expect(temp).toHaveAttribute('placeholder', 'Temperature (°C)');
  await expect(page.locator('#cards .card')).toContainText('20°C');

  await page.selectOption('#unitPref', 'F');
  await reloadApp(page);
  await expect(page.locator('#temp')).toHaveAttribute('placeholder', 'Temperature (°F)');
});
