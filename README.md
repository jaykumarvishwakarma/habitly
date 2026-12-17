# Habitly

Habitly is a responsive, browser-based habit tracker for building and maintaining daily routines.

## Features

- Add habits with an emoji
- Mark habits complete or undo completion for the day
- Delete habits
- Filter habits by all, completed today, or pending
- View daily streaks and a 7-day activity chart
- Track today's progress and weekly completion
- Persist habits in browser local storage
- Load a daily motivational quote, with fallback quotes when offline or unavailable

## Run locally

Open `index.html` in a web browser, or serve the project with a local static server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project structure

- `index.html` - application layout
- `style.css` - styling and responsive layout
- `script.js` - habit data, interactions, charts, and local storage

## Data storage

Habits are stored in the browser under the `habitly-habits` local storage key. Clearing browser data for the site removes saved habits.
