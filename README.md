# Modulari WebApp

A collection of **22 stand‑alone, single‑file web applications** built with HTML, CSS, and vanilla JavaScript — no external dependencies, no build steps, 100 % offline‑ready.

Each app is self‑contained, lightweight, and easy to run locally by simply opening the `.html` file in any modern browser. The project demonstrates modular design principles applied to small‑scale utilities, mini‑tools, and interactive demos.

---

## Table of Contents

- [About](#about)
- [Features](#features)
- [Included WebApps](#included-webapps)
- [Planned WebApps](#planned-webapps)
- [Getting Started](#getting-started)
- [Your Data](#your-data)
- [Project Structure](#project-structure)
- [Tests](#tests)
- [Contributing](#contributing)
- [License](#license)

---

## About

**Modulari WebApp** is designed for learners, tinkerers, and productivity enthusiasts who want quick‑loading, offline‑capable web tools without frameworks.  
All applications follow a consistent standard:

- English user interface and code. Three apps are still in Italian: `ToDoMinimal.html`, `QuizOffline.html` and `CalendarioAndPlanner.html`.
- Responsive layouts for desktop and mobile.
- Semantic HTML, with a name on every form field for screen readers.
- Inline CSS and JavaScript for portability.
- LocalStorage for client‑side persistence when relevant.

---

## Features

- 📦 **Self‑contained** — no build process, no CDN dependencies.
- ⚡ **Instant load** — just open the file in a browser.
- 📱 **Responsive** — adapts to various screen sizes.
- 🔒 **Offline‑ready** — fully functional without internet access.
- 🧩 **Modular patterns** — each app is independent and reusable.
- ♻️ **Reusable UI** — common style and component patterns across apps.

---

## Included WebApps

[`index.html`](index.html) lists every app with a link and a search box.

### Tasks and planning

| App | File | What it does |
|-----|------|--------------|
| **To‑Do Minimal** | [`ToDoMinimal.html`](ToDoMinimal.html) | The simplest to‑do list: add a task, tick it off, delete it. In Italian. |
| **QuickTasks** | [`QuickTasks.html`](QuickTasks.html) | A task list with Done, Undo and Delete for each task. |
| **TaskBoard** | [`TaskBoard.html`](TaskBoard.html) | A three‑column board: To Do, Doing and Done, with tasks moved forward or back. |
| **KanbanLite** | [`KandamLite.html`](KandamLite.html) | A drag‑and‑drop Kanban board with tags, priorities, due dates, search and JSON import and export. |
| **Calendario & Planner** | [`CalendarioAndPlanner.html`](CalendarioAndPlanner.html) | A month calendar that holds timed events for each day. In Italian. |
| **NotePad** | [`NotePad.html`](NotePad.html) | Notes with tags, search, pinning and sorting. |

### Money

| App | File | What it does |
|-----|------|--------------|
| **BudgetPlanner** | [`BudgetPlanner.html`](BudgetPlanner.html) | Income and expense entries with running totals and a balance. |
| **ExpenseTracker Lite** | [`ExpenseTrackerLite.html`](ExpenseTrackerLite.html) | Expenses by date and category, with month and category filters and a total. |

### Habits and fitness

| App | File | What it does |
|-----|------|--------------|
| **HabitTracker** | [`HabitTracker.html`](HabitTracker.html) | Daily habits you mark done each day, with a streak that counts consecutive days. |
| **HabitTracker Lite** | [`HabitTrackerLite.html`](HabitTrackerLite.html) | A minimal daily check‑in for habits with streak counts. |
| **FitTrack** | [`FitTrack.html`](FitTrack.html) | A workout log: date, type, duration and notes. |

### Collections and journals

| App | File | What it does |
|-----|------|--------------|
| **BookLog** | [`BookLog.html`](BookLog.html) | A reading list with a status and a rating for each book. |
| **MovieVault** | [`MovieVault.html`](MovieVault.html) | A film list with a status and a rating for each movie. |
| **MusicBox** | [`MusicBox.html`](MusicBox.html) | A track list with artist, album and playlist. |
| **FoodBook** | [`FoodBook.html`](FoodBook.html) | A recipe book with ingredients and instructions. |
| **ArtGallery** | [`ArtGallery.html`](ArtGallery.html) | An artwork catalog with images, search, a category filter and sorting. |
| **DesignBoard** | [`DesignBoard.html`](DesignBoard.html) | A board of image cards with notes for collecting visual ideas. |
| **TravelJournal** | [`TravelJournal.html`](TravelJournal.html) | A trip diary with place, date and notes. |
| **WeatherNow** | [`WeatherNow.html`](WeatherNow.html) | Weather snapshots you enter by hand for each city, shown in °C or °F. It does not fetch a forecast. |

### Demos

| App | File | What it does |
|-----|------|--------------|
| **ShopLite** | [`ShopLite.html`](ShopLite.html) | A demo store: a catalog with search, filter and sort, and a cart. Nothing is really sold. |
| **Quiz Offline** | [`QuizOffline.html`](QuizOffline.html) | A three‑question multiple‑choice quiz with a score. In Italian. |
| **EventSpot** | [`EventSpot.html`](EventSpot.html) | A landing page for an event, with a countdown and a schedule. |

---

## Planned WebApps

These are next in the pipeline, each following the same single‑file, 100 % English standard:

1. **NoteVault** — Taggable notes with markdown preview.
2. **RecipeBox** — Recipe storage with scaling and planner.
3. **StudyCards** — Flashcards with spaced repetition.
4. **TimeTracker Lite** — Track task/project time with reports.
5. **Budget Planner** — Envelope‑style budgeting tool.
6. **Local Vault** — Encrypted local data store for snippets.
7. **Inventory Home** — Home/office item inventory.
8. **Health Tracker** — Track metrics with charts.
9. **Project Wiki** — Local wiki for project documentation.
10. **SketchBoard** — Simple drawing canvas with sticky notes.

---

## Getting Started

1. **Clone or download** this repository:
   ```bash
   git clone https://github.com/<your-username>/modulari-webapp.git
   ```
2. Open `index.html` in your preferred web browser and pick an app, or open any app's `.html` file directly.
3. All apps run entirely on the client side — no server or build tools required.

---

## Your Data

Apps that save anything keep it in the browser's `localStorage`, on the device you are using. Nothing is sent anywhere, and there is no account or sync.

That also means the data lives in one browser on one device: clearing the browser's site data removes it, and another browser or computer starts empty. Only KanbanLite can export its data, as JSON text you copy and keep, and import it again.

---

## Project Structure

```
modulari-webapp/
│
├── index.html                  # Links to every app
├── ArtGallery.html             # One file per app: HTML, CSS and JavaScript together
├── BookLog.html
├── …                           # 22 apps in all, listed above
├── WeatherNow.html
│
├── tests/                      # Browser tests, only needed when changing an app
├── package.json                # Test dependency (Playwright); the apps do not use it
├── playwright.config.js
├── LICENSE
└── README.md                   # This file
```

> Each app file is a complete web application, including HTML, CSS, and JavaScript.

---

## Tests

The apps need no install. The tests do: they open each `.html` file in a real browser with [Playwright](https://playwright.dev) and use it the way a person would.

```bash
npm install
npx playwright install chromium   # first time only
npm test
```

See [`tests/README.md`](tests/README.md) for more.

---

## Contributing

Contributions are welcome! You can:

- Suggest new micro‑apps to add.
- Submit improvements to existing ones (UI, accessibility, performance).
- Report issues or bugs via the [GitHub Issues](../../issues) page.

**Guidelines:**
- Keep all code and UI in **English only**.
- Maintain the single‑file structure (HTML with inline CSS/JS).
- Follow the existing coding style for consistency.
- Run `npm test` before sending a change, and add a test for what you fixed or built.
- When you add an app, add it to `index.html` and to the list above; a test checks both.

---

## License

All apps in this repository are released under the [GNU General Public License v3.0](https://www.gnu.org/licenses/gpl-3.0.html).

You are free to use, modify, and distribute them, provided you comply with the license terms.

---

**Enjoy quick, portable web tools — anywhere, anytime.**
