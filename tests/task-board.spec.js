const { test, expect } = require('@playwright/test');
const { openApp } = require('./helpers');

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
