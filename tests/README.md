# Tests

The apps need no install and no build. These tests are only for people changing them: they open each `.html` file in a real browser and use it the way a person would.

```bash
npm install
npx playwright install chromium   # first time only
npm test
```

Run one file with `npx playwright test tests/smoke.spec.js`.

Each test starts with empty browser storage, so tests never see each other's data.

To check that something survives a later visit, reload with `reloadApp(page)` from `helpers.js`, not `page.reload()`. A browser can lose a save that is followed by a reload within a few milliseconds, which a person never does but a test does all the time; the helper explains and handles it.
