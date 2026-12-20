# Daily-Habit-Tracker
Offline habit tracker with daily check-ins, time logging, weekly and monthly charts, JSON backups, and a Windows installer.
# Daymark

Daymark is a local-first habit tracker. Add your own habits, check them off in a Monday–Sunday grid, and see your progress over time. You can open it in a browser or install it as a Windows Start menu app.

## Features

- A weekly grid with one row per habit and one checkbox per day
- Seven weeks to start, with an **Add week** button to extend the tracker
- Time logging for each habit and date
- Weekly and monthly charts for completed check-ins, active days, and time spent
- Habit renaming and archiving, with past check-ins preserved
- JSON backup export and import
- Offline use with no account or server required

## Install on Windows

Daymark requires Microsoft Edge or Google Chrome. VS Code is optional.

1. On GitHub, choose **Code → Download ZIP**, then extract the ZIP. You can also clone the repository:

   ```powershell
   git clone https://github.com/YOUR-USERNAME/daymark-habit-tracker.git
   cd daymark-habit-tracker
   ```

2. Open the folder containing `Install-Daymark.ps1` in VS Code. Select **Terminal → New Terminal** and run this in PowerShell:

   ```powershell
   powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\Install-Daymark.ps1
   ```

3. Open the Windows Start menu, search for **Daymark**, and launch it. You can close VS Code after installation.

To update the installed app, close Daymark and run the same installer from the latest version of the repository. The installer uses the same app location and browser profile so your progress carries over.

## Run in a browser

Extract the source or clone the repository, then open `index.html` in a modern browser. There is no build step.

## Use Daymark

1. Select **Add habit**. The habit starts today and repeats daily.
2. Check the box for each day you complete it.
3. Select **Log time** to enter the total minutes spent on a habit that day. Saving time also marks it complete.
4. Open **Insights** to view a month and filter by habit. An active week is a week with at least one check-in during the selected month.
5. Use **My habits** to rename or archive a habit or manage your backups.

## How it works

Daymark uses HTML, CSS, and vanilla JavaScript. When you add a habit, tick a box, or log time, the app saves your tracker as JSON in the browser's `localStorage` under `daymark-habits-v1`. It reads the saved data when you open the app and calculates the charts on your device.

The Windows installer creates a Start menu shortcut that opens Daymark in a dedicated Edge or Chrome window. The browser profile used by the installed app is stored at `%LOCALAPPDATA%\Daymark\BrowserProfile`.

| File | Purpose |
| --- | --- |
| `index.html` | App interface |
| `style.css` | Layout, styles, and responsive design |
| `app.js` | Habits, check-ins, time logging, charts, and backups |
| `Install-Daymark.ps1` | Windows installation and Start menu shortcut |

## Back up or move your data

Open **My habits → Export backup** to save a JSON copy. Use **Import backup** on another installation to restore it. Importing replaces the current tracker after confirmation if it already contains data.

The installed app and the browser version keep separate data. Export a backup from the version you currently use before switching.

## Optional GitHub Pages deployment

In your GitHub repository, open **Settings → Pages**. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save. Visitors can use the web version directly, and each browser stores its own progress locally.

## License

[MIT](LICENSE)
