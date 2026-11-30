const { test, expect } = require('@playwright/test');
const { openApp, reloadApp, stored } = require('./helpers');

const KEY = 'expense_tracker_data';
const descriptions = (page) => page.locator('#expenseTable tbody tr td:nth-child(2)');
const storedDescriptions = async (page) => (await stored(page, KEY)).map((e) => e.desc);

async function addExpense(page, { desc, amount, date, category }) {
  await page.fill('#desc', desc);
  await page.fill('#amount', String(amount));
  await page.fill('#date', date);
  await page.selectOption('#category', category);
  await page.click('#expenseForm button[type=submit]');
}

async function addThree(page) {
  await addExpense(page, { desc: 'rent', amount: 1000, date: '2026-10-01', category: 'Utilities' });
  await addExpense(page, { desc: 'coffee', amount: 3, date: '2026-11-02', category: 'Food' });
  await addExpense(page, { desc: 'book', amount: 20, date: '2026-11-05', category: 'Entertainment' });
  await expect(descriptions(page)).toHaveText(['rent', 'coffee', 'book']);
}

test('Delete removes the row it belongs to while a month filter is active', async ({ page }) => {
  await openApp(page, 'ExpenseTrackerLite.html');
  await addThree(page);

  await page.selectOption('#filterMonth', '2026-11');
  await expect(descriptions(page)).toHaveText(['coffee', 'book']);
  await page.locator('#expenseTable tbody tr', { hasText: 'coffee' }).getByRole('button', { name: 'Delete' }).click();

  await expect(descriptions(page)).toHaveText(['book']);
  expect(await storedDescriptions(page)).toEqual(['rent', 'book']);
});

test('Delete removes the right row while a category filter is active', async ({ page }) => {
  await openApp(page, 'ExpenseTrackerLite.html');
  await addThree(page);

  await page.selectOption('#filterCategory', 'Entertainment');
  await page.getByRole('button', { name: 'Delete' }).click();
  expect(await storedDescriptions(page)).toEqual(['rent', 'coffee']);
});

test('the filters keep showing what is selected and the total follows them', async ({ page }) => {
  await openApp(page, 'ExpenseTrackerLite.html');
  await addThree(page);

  await page.selectOption('#filterMonth', '2026-11');
  await expect(page.locator('#filterMonth')).toHaveValue('2026-11');
  await expect(page.locator('#totalAmount')).toHaveText('23.00');

  await page.selectOption('#filterCategory', 'Food');
  await expect(page.locator('#filterMonth')).toHaveValue('2026-11');
  await expect(page.locator('#filterCategory')).toHaveValue('Food');
  await expect(descriptions(page)).toHaveText(['coffee']);
  await expect(page.locator('#totalAmount')).toHaveText('3.00');
});

test('a filter falls back to all when its last expense is deleted', async ({ page }) => {
  await openApp(page, 'ExpenseTrackerLite.html');
  await addThree(page);

  await page.selectOption('#filterMonth', '2026-10');
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.locator('#filterMonth')).toHaveValue('');
  await expect(descriptions(page)).toHaveText(['coffee', 'book']);
});

test('descriptions are shown as typed, never run as HTML', async ({ page }) => {
  await openApp(page, 'ExpenseTrackerLite.html');
  const desc = '<img src=x onerror="window.__ran=1"> tea & <b>cake</b>';
  await addExpense(page, { desc, amount: 5, date: '2026-11-30', category: 'Food' });

  await expect(descriptions(page)).toHaveText([desc]);
  await reloadApp(page);
  await expect(descriptions(page)).toHaveText([desc]);
  expect(await page.evaluate(() => window.__ran)).toBeUndefined();
});

test('the page does not scroll sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 700 });
  await openApp(page, 'ExpenseTrackerLite.html');
  await addExpense(page, { desc: 'a fairly long description of lunch', amount: 12.5, date: '2026-11-30', category: 'Entertainment' });

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.getByRole('button', { name: 'Delete' })).toBeVisible();
});
