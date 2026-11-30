const { test, expect } = require('@playwright/test');
const { openApp, reloadApp, stored } = require('./helpers');

// What an app might find in storage after a hand edit, a half-written save,
// or another page on the same origin using the same key.
const BAD_LISTS = {
  'broken JSON': '{oops',
  'null': 'null',
  'an object instead of a list': '{"a":1}',
  'a string': '"hello"',
  'a number': '5',
  'a list of things that are not entries': '[null, 5, "x", [1]]',
  'an entry with no fields': '[{}]',
};

const submit = (page) => page.click('form button[type=submit]');

// Each app: where it saves, how to add one entry through the page, and where entries show up.
const listApps = [
  { file: 'ArtGallery.html', key: 'artgallery_items', items: '#gallery .card',
    add: async (p) => { await p.fill('#title', 'Fresh'); await p.click('#addBtn'); } },
  { file: 'BookLog.html', key: 'booklog_books', items: '#bookList .entry',
    add: async (p) => { await p.fill('#title', 'Fresh'); await p.fill('#author', 'Someone'); await p.selectOption('#status', 'Reading'); await submit(p); } },
  { file: 'BudgetPlanner.html', key: 'budgetplanner_entries', items: '#table tbody tr',
    add: async (p) => { await p.fill('#desc', 'Fresh'); await p.fill('#amount', '5'); await p.selectOption('#type', 'income'); await p.click('#addBtn'); } },
  { file: 'DesignBoard.html', key: 'designboard_items', items: '#board .card',
    add: async (p) => { await p.fill('#title', 'Fresh'); await p.click('#addBtn'); } },
  { file: 'ExpenseTrackerLite.html', key: 'expense_tracker_data', items: '#expenseTable tbody tr',
    add: async (p) => { await p.fill('#desc', 'Fresh'); await p.fill('#amount', '5'); await p.fill('#date', '2026-11-30'); await p.selectOption('#category', 'Food'); await submit(p); } },
  { file: 'FitTrack.html', key: 'fittrack_workouts', items: '#workoutList .entry',
    add: async (p) => { await p.fill('#date', '2026-11-30'); await p.selectOption('#type', 'Cardio'); await p.fill('#duration', '30'); await submit(p); } },
  { file: 'FoodBook.html', key: 'foodbook_recipes', items: '#recipeList .recipe',
    add: async (p) => { await p.fill('#title', 'Fresh'); await p.fill('#ingredients', 'eggs'); await p.fill('#instructions', 'boil'); await submit(p); } },
  { file: 'HabitTracker.html', key: 'habittracker_items', items: '#habitList .habit',
    add: async (p) => { await p.fill('#habitName', 'Fresh'); await p.click('#addBtn'); } },
  { file: 'HabitTrackerLite.html', key: 'habit_tracker_data', items: '#habitList .habit',
    add: async (p) => { await p.fill('#habitName', 'Fresh'); await p.click('#habitForm button'); } },
  { file: 'MovieVault.html', key: 'movievault_movies', items: '#movieList .entry',
    add: async (p) => { await p.fill('#title', 'Fresh'); await p.selectOption('#status', 'Watched'); await submit(p); } },
  { file: 'MusicBox.html', key: 'musicbox_tracks', items: '#trackList .entry',
    add: async (p) => { await p.fill('#title', 'Fresh'); await submit(p); } },
  { file: 'NotePad.html', key: 'notepad_notes', items: '#list .card',
    add: async (p) => { await p.fill('#title', 'Fresh'); await p.click('#addBtn'); } },
  { file: 'QuickTasks.html', key: 'quicktasks_tasks', items: '#taskList li',
    add: async (p) => { await p.fill('#taskInput', 'Fresh'); await submit(p); } },
  { file: 'TaskBoard.html', key: 'taskboard_tasks', items: '.board .task',
    add: async (p) => { await p.fill('#title', 'Fresh'); await p.selectOption('#status', 'todo'); await p.click('#addBtn'); } },
  { file: 'ToDoMinimal.html', key: 'todo_minimal_items', items: '#todoList li',
    add: async (p) => { await p.fill('#todoInput', 'Fresh'); await submit(p); } },
  { file: 'TravelJournal.html', key: 'traveljournal_entries', items: '#entryList .entry',
    add: async (p) => { await p.fill('#location', 'Fresh'); await p.fill('#date', '2026-11-30'); await p.fill('#notes', 'sunny'); await submit(p); } },
  { file: 'WeatherNow.html', key: 'weathernow_cities', items: '#cards .card',
    add: async (p) => { await p.fill('#city', 'Fresh'); await p.fill('#temp', '20'); await p.click('#addBtn'); } },
];

/** Puts `value` under `key`, reopens the app and returns the script errors seen from then on. */
async function reopenWith(page, file, key, value) {
  await openApp(page, file);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, value]);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await reloadApp(page);
  return errors;
}

for (const app of listApps) {
  test.describe(app.file, () => {
    for (const [label, value] of Object.entries(BAD_LISTS)) {
      test(`opens and works when its saved data is ${label}`, async ({ page }) => {
        const errors = await reopenWith(page, app.file, app.key, value);
        await expect(page.locator(app.items)).toHaveCount(0);

        await app.add(page);
        await expect(page.locator(app.items)).toHaveCount(1);
        await expect(page.locator(app.items)).toContainText(/Fresh|2026-11-30/);
        expect(await stored(page, app.key)).toHaveLength(1);

        await reloadApp(page);
        await expect(page.locator(app.items)).toHaveCount(1);
        expect(errors).toEqual([]);
      });
    }
  });
}

for (const app of listApps) {
  test(`${app.file} keeps real entries when junk sits next to them`, async ({ page }) => {
    await openApp(page, app.file);
    await app.add(page);
    await expect(page.locator(app.items)).toHaveCount(1);
    await page.evaluate((key) => {
      const list = JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify([null, ...list, {}, 'x']));
    }, app.key);

    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await reloadApp(page);
    await expect(page.locator(app.items)).toHaveCount(1);
    await expect(page.locator(app.items)).toContainText(/Fresh|2026-11-30/);
    expect(errors).toEqual([]);
  });
}

test.describe('CalendarioAndPlanner.html', () => {
  const KEY = 'calendar_events_v1';
  const open = async (page, value) => {
    await page.clock.install({ time: new Date(2026, 10, 15, 12) });
    return reopenWith(page, 'CalendarioAndPlanner.html', KEY, value);
  };
  const bad = {
    'broken JSON': '{oops',
    'null': 'null',
    'a list instead of a map of days': '[1, 2]',
    'a string': '"hello"',
    'a day that is not a list of events': '{"2026-11-20":"x"}',
    'events without a title': '{"2026-11-20":[null, {"desc":"no title"}, {"title":5}]}',
  };

  for (const [label, value] of Object.entries(bad)) {
    test(`opens and works when its saved data is ${label}`, async ({ page }) => {
      const errors = await open(page, value);
      await expect(page.locator('#calendar .day')).toHaveCount(30);
      await expect(page.locator('#calendar .event')).toHaveCount(0);

      await page.locator('#calendar .day header', { hasText: /^20$/ }).click();
      await page.fill('#eventTitle', 'Fresh');
      await page.getByRole('button', { name: 'Salva' }).click();
      await expect(page.locator('#calendar .event')).toHaveText(['Fresh']);
      expect(await stored(page, KEY)).toEqual({ '2026-11-20': [{ title: 'Fresh', desc: '', time: '' }] });
      expect(errors).toEqual([]);
    });
  }

  test('keeps real events when junk sits next to them', async ({ page }) => {
    const errors = await open(page, '{"2026-11-20":[{"title":"Keep","time":930},{"title":5},null],"2026-11-21":7}');
    await expect(page.locator('#calendar .event')).toHaveText(['Keep']);

    await page.locator('#calendar .day header', { hasText: /^20$/ }).click();
    await page.fill('#eventTitle', 'Second');
    await page.fill('#eventTime', '09:00');
    await page.getByRole('button', { name: 'Salva' }).click();
    await expect(page.locator('#calendar .event')).toHaveText(['Keep', '09:00 Second']);
    expect(errors).toEqual([]);
  });
});

test.describe('ShopLite.html', () => {
  const KEY = 'shoplite_cart';
  const bad = {
    'broken JSON': '{oops',
    'null': 'null',
    'a list instead of a cart': '[1, 2]',
    'a string': '"hello"',
    'quantities that are not numbers': '{"A100":"two","A101":null}',
    'negative and fractional quantities': '{"A100":-1,"A101":1.5}',
  };

  for (const [label, value] of Object.entries(bad)) {
    test(`opens and works when its saved cart is ${label}`, async ({ page }) => {
      const errors = await reopenWith(page, 'ShopLite.html', KEY, value);
      await expect(page.locator('#cartCount')).toHaveText('0');
      await expect(page.locator('#cartSubtotal')).toHaveText('€0.00');

      await page.locator('.card[data-id="A100"] button[data-action=add]').click();
      await expect(page.locator('#cartCount')).toHaveText('1');
      await expect(page.locator('#cartSubtotal')).toHaveText('€19.90');
      expect(await stored(page, KEY)).toEqual({ A100: 1 });
      expect(errors).toEqual([]);
    });
  }

  test('keeps real cart lines when junk sits next to them', async ({ page }) => {
    const errors = await reopenWith(page, 'ShopLite.html', KEY, '{"A100":2,"A101":"x","nope":3}');
    await expect(page.locator('#cartCount')).toHaveText('2');
    await expect(page.locator('#cartSubtotal')).toHaveText('€39.80');
    expect(errors).toEqual([]);
  });
});

test.describe('WeatherNow.html', () => {
  for (const [label, value] of Object.entries({ 'broken JSON': '{oops', 'null': 'null', 'a string': '"F"', 'a number': '5' })) {
    test(`opens with Celsius when its saved preferences are ${label}`, async ({ page }) => {
      const errors = await reopenWith(page, 'WeatherNow.html', 'weathernow_prefs', value);
      await expect(page.locator('#unitPref')).toHaveValue('C');

      await page.fill('#city', 'Rome');
      await page.fill('#temp', '20');
      await page.click('#addBtn');
      await expect(page.locator('#cards .card')).toContainText('20°C');
      expect(errors).toEqual([]);
    });
  }
});

test.describe('KandamLite.html', () => {
  const KEY = 'kanbanlite_v1';
  const columns = [{ id: 'backlog', name: 'Backlog' }, { id: 'todo', name: 'To Do' }];
  const bad = {
    'broken JSON': '{oops',
    'null': 'null',
    'a number': '5',
    'a board whose columns are not a list': '{"columns":5,"tasks":{}}',
    'a board with no usable column': '{"columns":[null, {"id":7}],"tasks":{}}',
    'a board whose tasks are not a map': JSON.stringify({ columns, tasks: 'x' }),
  };

  for (const [label, value] of Object.entries(bad)) {
    test(`starts from the sample board when its saved data is ${label}`, async ({ page }) => {
      const errors = await reopenWith(page, 'KandamLite.html', KEY, value);
      await expect(page.locator('#board .column')).toHaveCount(4);
      await expect(page.locator('#board .card .title')).toHaveText(['Welcome to KanbanLite', 'Add your first task']);
      expect(errors).toEqual([]);
    });
  }

  const partial = {
    columns,
    tasks: {
      a: { id: 'a', title: 'No tags or description', column: 'todo' },
      b: { id: 'b', title: 'Column was deleted', column: 'gone', tags: 'urgent', priority: 'huge' },
      c: null,
      d: { title: 'no id' },
    },
  };

  test('shows a saved board whose tasks miss fields', async ({ page }) => {
    const errors = await reopenWith(page, 'KandamLite.html', KEY, JSON.stringify(partial));
    await expect(page.locator('#board .column')).toHaveCount(2);
    await expect(page.locator('.column[data-col=todo] .card .title')).toHaveText(['No tags or description']);
    await expect(page.locator('.column[data-col=backlog] .card .title')).toHaveText(['Column was deleted']);

    await page.fill('#q', 'deleted');
    await expect(page.locator('#board .card')).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test('imports a board whose tasks miss fields', async ({ page }) => {
    const errors = await openApp(page, 'KandamLite.html');
    await page.click('#importData');
    await page.fill('#ioArea', JSON.stringify(partial));
    await page.click('#doImport');

    await expect(page.locator('#toast')).toHaveText('Import successful');
    await expect(page.locator('#board .card .title')).toHaveText(['Column was deleted', 'No tags or description']);
    await reloadApp(page);
    await expect(page.locator('#board .card')).toHaveCount(2);
    expect(errors).toEqual([]);
  });

  test('refuses to import something that is not a board and keeps the current one', async ({ page }) => {
    const errors = await openApp(page, 'KandamLite.html');
    await page.click('#importData');
    await page.fill('#ioArea', '{"columns":"x","tasks":{}}');
    await page.click('#doImport');

    await expect(page.locator('#toast')).toHaveText('Import failed: invalid JSON');
    await expect(page.locator('#board .card')).toHaveCount(2);
    expect(errors).toEqual([]);
  });
});
