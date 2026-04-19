# Reflection Dashboard

A personal mortality and mindfulness dashboard. Live timers, family age cards, daily reflections, and life-progress charts.

## Features

- **Universe Timer** — time since the Big Bang, ticking live
- **Family Cards** — live age counters, next birthday countdown, life-progress bar
- **Daily Reflection** — one question and one action, rotated daily
- **Perspective Charts** — your life progress, family ages, years remaining

## Setup

1. Edit `config.js` — set your country and family birthdates
2. Open `index.html` in a browser (or deploy to GitHub Pages)

## GitHub Pages Deployment

```bash
git init
git add -A
git commit -m "feat: reflection dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/reflection-dashboard.git
git push -u origin main
```

Then in GitHub → Settings → Pages → Source: **Deploy from branch** → `main` → `/ (root)` → Save.

Your dashboard will be live at `https://YOUR_USERNAME.github.io/reflection-dashboard/`.

## Customisation

All personalisation lives in `config.js`:

```js
const CONFIG = {
  country: 'India',        // used to fetch real life expectancy
  family: [
    { role: 'self',   name: 'Your Name', birthdate: 'YYYY-MM-DD' },
    { role: 'father', name: 'Dad',       birthdate: 'YYYY-MM-DD' },
    // ...
  ],
};
```

Supported country names: common English names (e.g. `United States`, `Japan`, `Brazil`). Falls back to a built-in table if the World Bank API is unreachable, and to 75 years if the country is unknown.
