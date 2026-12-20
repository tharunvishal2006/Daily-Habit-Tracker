# Daymark

Daymark is an offline habit ledger for a laptop or desktop. Tick a weekly or monthly sheet, log minutes and session notes, then review how your habits share your time and attention. It runs without a sign-in, server, build step, or external assets.

## Install or update on Windows

1. If you already use Daymark, open the old app and export a JSON backup under **My habits → Export backup**. Close the app.
2. Extract the full ZIP to a folder. Double-click **Install-Daymark.cmd**.
3. Open **Daymark** from the Windows Start menu.

The installer uses the original Daymark app path, browser choice and dedicated profile. An update keeps existing check-ins when the same profile and app URL are in use. If your old tracker ran from a different HTML file, browser or website, use **Habit library → Import backup** in the new app. Importing replaces the current workspace after confirmation. Version 1 and version 2 backups are supported.

Edge or Chrome is required for the Windows app window. To use the web version, open **index.html** in its extracted folder. For GitHub Pages, publish these files at the site root. Browser storage belongs to the browser and location that opened the app. The desktop app, an extracted copy and a hosted copy can have separate workspaces.

## Use the ledger

- Choose **New habit** to set a name, area, icon, colour, start date and a target of one to seven days per week. A past start date lets you enter earlier activity.
- Switch **Week / Month** to change the sheet. Use the arrows or select the period title to jump directly to a date. Future dates are available for viewing. Check-ins open when the date arrives.
- Click a square to check or clear a day. Use arrow keys to move between eligible cells, then Space or Enter to toggle. The habit-name column stays visible when the month sheet scrolls.
- Choose **Log a session** to record a day's total minutes and one note for a habit. Saving marks that habit as done. Editing replaces the daily total. A tick by itself logs zero minutes.
- Filter by area, sort the rows and choose **Save view**. Select it again from the View menu.
- Select a habit name to edit it. In **Habit library**, archive a habit to stop it after today and keep its earlier records. The weekly target column compares that week’s check-ins with the habit’s current target.
- Select **Export CSV** to open the current selection in Excel. Each row is an eligible habit-date with its checked flag, minutes and note. Use a JSON backup for a full restore.

## Read the monthly review

| Measure | Calculation |
| --- | --- |
| Check-ins | One tick per habit per date |
| Unique active days | Distinct dates with at least one tick in the selection |
| Active weeks | Distinct Monday–Sunday weeks with at least one tick in the selected month |
| Habit mix | The habit’s ticks divided by all selected ticks |
| % of active days | The habit’s ticks divided by unique active dates in the selection |
| % of eligible days | The habit’s ticks divided by days it existed in that month, through today |
| Logged time | Sum of recorded minutes |

The activity calendar opens individual dates so you can inspect or edit the records. A dash indicates that the denominator is zero.

The last-28-days strip always ends today and covers all habits. Ledger charts follow the selected period and area. The monthly review has its own habit filter. Data stays in local browser storage until you export it, clear storage or remove the profile.

## Source

The app uses HTML, CSS and plain JavaScript. The core date and icon utilities, data model, view rendering, and interaction handlers are in separate scripts. The original MIT license is included.



## Publish your own GitHub repository

Create an empty public repository named daymark on GitHub. Extract this ZIP and open a terminal in the folder containing index.html. Replace YOUR-USERNAME below with your GitHub username.

```sh
git init -b main
git add .
git commit -m "Publish Daymark habit tracker"
git remote add origin https://github.com/YOUR-USERNAME/daymark.git
git push -u origin main
```

Visitors can choose Code → Download ZIP, extract it and open index.html, or run Install-Daymark.cmd on Windows. Each new workspace starts empty. Personal records live in local browser storage. Keep exported CSV and backup files out of the repository.
