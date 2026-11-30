const { test, expect } = require('@playwright/test');
const { openApp, reloadApp, stored } = require('./helpers');

const KEY = 'calendar_events_v1';
const DAY = '2026-11-20';

const dayCell = (page, day) => page.locator('#calendar .day').filter({ has: page.locator('header', { hasText: new RegExp(`^${day}$`) }) });
const eventsOn = (page, day) => dayCell(page, day).locator('.event');

async function open(page) {
  await page.clock.install({ time: new Date(2026, 10, 15, 12) });
  const errors = await openApp(page, 'CalendarioAndPlanner.html');
  await expect(page.locator('#monthYear')).toHaveText('novembre 2026');
  return errors;
}

async function addEvent(page, day, { title, time = '', desc = '' }) {
  await dayCell(page, day).locator('header').click();
  await expect(page.locator('#modalTitle')).toHaveText('Nuovo evento');
  await page.fill('#eventTitle', title);
  await page.fill('#eventDesc', desc);
  await page.fill('#eventTime', time);
  await page.getByRole('button', { name: 'Salva' }).click();
  await expect(page.locator('#eventModal')).toBeHidden();
}

test('a day can hold several events, shown in time order', async ({ page }) => {
  const errors = await open(page);
  await addEvent(page, 20, { title: 'Dentista', time: '10:30' });
  await addEvent(page, 20, { title: 'Cena', time: '19:00' });
  await addEvent(page, 20, { title: 'Palestra', time: '08:00' });
  await addEvent(page, 20, { title: 'Compleanno di Anna' });

  await expect(eventsOn(page, 20)).toHaveText(['Compleanno di Anna', '08:00 Palestra', '10:30 Dentista', '19:00 Cena']);
  expect((await stored(page, KEY))[DAY].map((e) => e.title)).toEqual(['Compleanno di Anna', 'Palestra', 'Dentista', 'Cena']);

  await reloadApp(page);
  await expect(eventsOn(page, 20)).toHaveCount(4);
  expect(errors).toEqual([]);
});

test('clicking an event edits that event and leaves the others alone', async ({ page }) => {
  await open(page);
  await addEvent(page, 20, { title: 'Dentista', time: '10:30', desc: 'Via Roma 12' });
  await addEvent(page, 20, { title: 'Cena', time: '19:00' });

  await eventsOn(page, 20).filter({ hasText: 'Dentista' }).click();
  await expect(page.locator('#modalTitle')).toHaveText('Modifica evento');
  await expect(page.locator('#eventTitle')).toHaveValue('Dentista');
  await expect(page.locator('#eventDesc')).toHaveValue('Via Roma 12');
  await expect(page.locator('#eventTime')).toHaveValue('10:30');

  await page.fill('#eventTitle', 'Dentista (spostato)');
  await page.fill('#eventTime', '20:15');
  await page.getByRole('button', { name: 'Salva' }).click();
  await expect(eventsOn(page, 20)).toHaveText(['19:00 Cena', '20:15 Dentista (spostato)']);
});

test('deleting an event removes only that event', async ({ page }) => {
  await open(page);
  await addEvent(page, 20, { title: 'Dentista', time: '10:30' });
  await addEvent(page, 20, { title: 'Cena', time: '19:00' });

  await eventsOn(page, 20).filter({ hasText: 'Dentista' }).click();
  await page.getByRole('button', { name: 'Elimina' }).click();
  await expect(eventsOn(page, 20)).toHaveText(['19:00 Cena']);

  await eventsOn(page, 20).click();
  await page.getByRole('button', { name: 'Elimina' }).click();
  await expect(eventsOn(page, 20)).toHaveCount(0);
  expect(await stored(page, KEY)).toEqual({});
});

test('the new-event form has no delete button and cancelling adds nothing', async ({ page }) => {
  await open(page);
  await addEvent(page, 20, { title: 'Dentista', time: '10:30' });

  await dayCell(page, 20).locator('header').click();
  await expect(page.locator('#eventTitle')).toHaveValue('');
  await expect(page.getByRole('button', { name: 'Elimina' })).toBeHidden();
  await page.getByRole('button', { name: 'Annulla' }).click();
  await expect(eventsOn(page, 20)).toHaveText(['10:30 Dentista']);
});

test('an event shows its description as a tooltip', async ({ page }) => {
  await open(page);
  await addEvent(page, 20, { title: 'Dentista', desc: 'Via Roma 12, portare le lastre' });
  await expect(eventsOn(page, 20)).toHaveAttribute('title', 'Via Roma 12, portare le lastre');
});

test('an event whose title is only spaces is not saved', async ({ page }) => {
  await open(page);
  await dayCell(page, 20).locator('header').click();
  await page.fill('#eventTitle', '   ');
  await page.getByRole('button', { name: 'Salva' }).click();

  await expect(page.locator('#eventModal')).toBeVisible();
  expect(await stored(page, KEY)).toBeNull();
});
