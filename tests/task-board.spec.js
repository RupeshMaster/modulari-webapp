const { test, expect } = require('@playwright/test');
const { openApp, stored } = require('./helpers');

const columnBoxes = (page) =>
  page.locator('.board .column').evaluateAll((cols) => cols.map((c) => {
    const r = c.getBoundingClientRect();
    return { left: Math.round(r.left), right: Math.round(r.right), top: Math.round(r.top) };
  }));

async function addTask(page, title, status) {
  await page.fill('#title', title);
  await page.selectOption('#status', status);
  await page.click('#addBtn');
}

for (const width of [320, 360, 414, 600]) {
  test(`at ${width}px the page fits the screen and the columns stack`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openApp(page, 'TaskBoard.html');
    await addTask(page, 'Write the weekly report', 'todo');
    await addTask(page, 'Review pull requests', 'doing');

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    const boxes = await columnBoxes(page);
    expect(boxes).toHaveLength(3);
    for (const box of boxes) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
    }
    expect(boxes[1].top).toBeGreaterThan(boxes[0].top);
    expect(boxes[2].top).toBeGreaterThan(boxes[1].top);

    const form = await page.locator('.controls').boundingBox();
    expect(form.x + form.width).toBeLessThanOrEqual(width);
  });
}

for (const width of [720, 768, 1280]) {
  test(`at ${width}px the three columns sit side by side without sideways scrolling`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openApp(page, 'TaskBoard.html');
    await addTask(page, 'Write the weekly report', 'todo');

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    const boxes = await columnBoxes(page);
    expect(boxes[0].top).toBe(boxes[1].top);
    expect(boxes[1].top).toBe(boxes[2].top);
    expect(boxes[0].right).toBeLessThanOrEqual(boxes[1].left);
    expect(boxes[2].right).toBeLessThanOrEqual(width);
  });
}

test('a task can be moved forward and back between the columns', async ({ page }) => {
  await openApp(page, 'TaskBoard.html');
  await addTask(page, 'Write the weekly report', 'todo');
  const card = (column) => page.locator(`#${column} .task`);
  const buttons = (column) => card(column).locator('button');

  await expect(buttons('todo')).toHaveText(['Next', 'Delete']);
  await card('todo').getByRole('button', { name: 'Next' }).click();
  await expect(buttons('doing')).toHaveText(['Back', 'Next', 'Delete']);
  await card('doing').getByRole('button', { name: 'Next' }).click();
  await expect(buttons('done')).toHaveText(['Back', 'Delete']);

  await card('done').getByRole('button', { name: 'Back' }).click();
  await expect(card('doing')).toHaveCount(1);
  await card('doing').getByRole('button', { name: 'Back' }).click();
  await expect(card('todo')).toHaveCount(1);
  await expect(card('doing')).toHaveCount(0);
  expect(await stored(page, 'taskboard_tasks')).toEqual([{ title: 'Write the weekly report', status: 'todo', desc: '' }]);
});
