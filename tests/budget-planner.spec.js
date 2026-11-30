const { test, expect } = require('@playwright/test');
const { openApp, stored } = require('./helpers');

const KEY = 'budgetplanner_entries';

async function addEntry(page, { desc, amount, type }) {
  await page.fill('#desc', desc);
  await page.fill('#amount', String(amount));
  await page.selectOption('#type', type);
  await page.click('#addBtn');
}

for (const amount of [-50, 0]) {
  test(`an expense of ${amount} is refused`, async ({ page }) => {
    await openApp(page, 'BudgetPlanner.html');
    await addEntry(page, { desc: 'Refund', amount, type: 'expense' });

    await expect(page.locator('#table tbody tr')).toHaveCount(0);
    expect(await stored(page, KEY)).toBeNull();
    await expect(page.locator('#amount')).toHaveValue(String(amount));
    expect(await page.locator('#amount').evaluate((el) => el.validity.valid)).toBe(false);
  });
}

test('income and expenses add up to the balance', async ({ page }) => {
  await openApp(page, 'BudgetPlanner.html');
  await addEntry(page, { desc: 'Salary', amount: 2000, type: 'income' });
  await addEntry(page, { desc: 'Rent', amount: 750.5, type: 'expense' });

  await expect(page.locator('#table tbody tr')).toHaveCount(2);
  await expect(page.locator('#totalIncome')).toHaveText('2000.00');
  await expect(page.locator('#totalExpense')).toHaveText('750.50');
  await expect(page.locator('#balance')).toHaveText('1249.50');
});
