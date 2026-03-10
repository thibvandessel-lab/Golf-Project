# Golf Group Website

A mobile-friendly golf group management site with profiles, history, game formats, a game creator, year-long competition, and training/friendly play tracking.

## Features

- **Profiles** — View all players and their handicaps
- **History** — Past events and saved games
- **Formats** — Descriptions of all available golf formats (Stroke Play, Stableford, Match Play, Skins, Foursomes, Four-Ball, Scramble, Shamble, etc.)
- **Game Creator** — Divide players into groups, set match format (singles/doubles), handicap %, points per game, NTP & Longest Drive
- **Year Competition** — Playing days with format/course/stroke %, enter results, view rankings & bar chart. Editable points per ranking.
- **Training** — Log rounds (date, score, official EDS), editable points per round + EDS bonus, evolution & distribution charts

## Admin Panel (gear icon)

- Add/remove players
- Add/remove courses (with hole handicap indexes)
- Export/import JSON (backup & restore)

## Running Locally

1. Open `index.html` in a browser, or
2. Run a simple local server:
   ```bash
   python3 -m http.server 8000
   # then visit http://localhost:8000
   ```
   or with Node: `npx serve .`

## Data Source

Existing information can be copied from your Google Site and added via the Admin panel (add players, courses) or by editing the exported JSON.

Google Site link: [Your Golf Group Info](https://sites.google.com/d/1vYcMZBd9r91sH8DOfIYdxDfJEPjsea-U/p/1zFDevYmFJR6FQehEiPAE64T3fwosYZry/edit)

## Deployment

Host the folder on any static host (Netlify, Vercel, GitHub Pages). Data is stored in the browser's localStorage — use Export JSON regularly to backup. For shared data across devices, consider syncing the JSON file (e.g. via cloud storage).
