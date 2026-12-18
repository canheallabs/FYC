# Forrest Yoga Chicago

A static site for Forrest Yoga Chicago with a weekly Google Sheets schedule, ProtonMeet join requests, updates signup, payment options, and the latest YouTube class.

## Start here

- Open the site locally with `python3 -m http.server 8000` from this folder, then visit `http://localhost:8000`. Do not open `index.html` directly, because the schedule is fetched by the browser.
- Read [setup/README.md](setup/README.md) for the weekly Google Sheet, Apps Script email backend, GitHub Pages, and Netfirms DNS steps.
- Edit `config.js` to connect the published Schedule CSV and the Apps Script Web App.
- Replace the sample schedule in `data/schedule-sample.csv` by connecting the real Google Sheet and setting `demo: false`.

## Main files

- `index.html` — home page
- `about.html` — About page
- `payment.html` — payment options
- `style.css` / `base.css` — styles
- `app.js` — schedule and form behavior
- `apps-script/Code.gs` — optional backend
- `spreadsheet/` — CSV templates for the Google Sheet tabs
