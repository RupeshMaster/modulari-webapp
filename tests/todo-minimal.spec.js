const { test, expect } = require('@playwright/test');
const { openApp, reloadApp, stored } = require('./helpers');

const KEY = 'todo_minimal_items';

async function addTask(page, text) {
  await page.fill('#todoInput', text);
  await page.click('#todoForm button[type=submit]');
}

test('clicking a task marks it done and clicking again undoes it', async ({ page }) => {
  const errors = await openApp(page, 'ToDoMinimal.html');
  await addTask(page, 'buy milk');

  await page.click('#todoList li span');
  await expect(page.locator('#todoList li')).toHaveClass('done');
  expect(await stored(page, KEY)).toEqual([{ text: 'buy milk', done: true }]);

  await page.click('#todoList li span');
  await expect(page.locator('#todoList li')).not.toHaveClass('done');
  expect(errors).toEqual([]);
});

test('the delete button removes only that task', async ({ page }) => {
  const errors = await openApp(page, 'ToDoMinimal.html');
  await addTask(page, 'first');
  await addTask(page, 'second');

  await page.click('#todoList li:first-child button');
  await expect(page.locator('#todoList li span')).toHaveText(['second']);
  expect(await stored(page, KEY)).toEqual([{ text: 'second', done: false }]);
  expect(errors).toEqual([]);
});

test('task text is shown as typed, never run as HTML', async ({ page }) => {
  await openApp(page, 'ToDoMinimal.html');
  const text = '<img src=x onerror="window.__ran=1"> a < b & c';
  await addTask(page, text);

  await expect(page.locator('#todoList li span')).toHaveText(text);
  await reloadApp(page);
  await expect(page.locator('#todoList li span')).toHaveText(text);
  expect(await page.evaluate(() => window.__ran)).toBeUndefined();
});

test('a task made only of spaces is not added', async ({ page }) => {
  await openApp(page, 'ToDoMinimal.html');
  await addTask(page, '   ');
  await expect(page.locator('#todoList li')).toHaveCount(0);
  expect(await stored(page, KEY)).toBeNull();
});
