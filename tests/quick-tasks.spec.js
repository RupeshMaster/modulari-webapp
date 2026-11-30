const { test, expect } = require('@playwright/test');
const { openApp, reloadApp, stored } = require('./helpers');

const KEY = 'quicktasks_tasks';

for (const [label, saved] of [['broken JSON', '{oops'], ['something other than a list', '{"text":"x"}'], ['null', 'null']]) {
  test(`the app still opens and works when the saved tasks are ${label}`, async ({ page }) => {
    await openApp(page, 'QuickTasks.html');
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [KEY, saved]);

    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await reloadApp(page);
    await expect(page.locator('#year')).toHaveText(/^\d{4}$/);
    await expect(page.locator('#taskList li')).toHaveCount(0);

    await page.fill('#taskInput', 'start over');
    await page.click('#taskForm button[type=submit]');
    await expect(page.locator('#taskList li span')).toHaveText(['start over']);
    expect(await stored(page, KEY)).toEqual([{ text: 'start over', done: false }]);
    expect(errors).toEqual([]);
  });
}

test('tasks can be added, completed and deleted', async ({ page }) => {
  await openApp(page, 'QuickTasks.html');
  for (const text of ['one', 'two']) {
    await page.fill('#taskInput', text);
    await page.click('#taskForm button[type=submit]');
  }
  await page.locator('#taskList li', { hasText: 'two' }).getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('#taskList li.done span')).toHaveText(['two']);

  await page.locator('#taskList li', { hasText: 'one' }).getByRole('button', { name: 'Delete' }).click();
  expect(await stored(page, KEY)).toEqual([{ text: 'two', done: true }]);
});
