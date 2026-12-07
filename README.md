# Track — Job Application Board

A four-column board for a job hunt: what you applied to, what turned into an interview, what came back as an offer, and what closed. Applications get added once and then move across the board, so the date you applied never gets lost.

## What it does

- Add an application with the company, the role, the date and a link to the posting.
- Move it along with one button per step: Applied → Interview → Offer, or sideways to Rejected.
- Counters at the top: how many applications, how many are still waiting, interviews, offers, and the share of applications that got any answer at all.
- Each card shows how many days have passed since you applied, which is the thing that usually goes unnoticed.
- Everything is kept in `localStorage` and the whole board exports to CSV.

## Built with

Plain HTML, CSS and JavaScript. No frameworks, no build step, no dependencies.

```
index.html   the add form, the counters, the board
styles.css   columns, cards, status colours
app.js       storage, moving cards, counters, CSV export
```

## Running it

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```
