# Daymark

Daymark is an offline-capable habit tracker with a Monday–Sunday grid, daily check-ins, time logging, and weekly and monthly charts. Your tracker starts empty. Add the habits you want to build.

## Install on Windows

Clone the repository or extract the source ZIP. Open that folder in VS Code, then run this in the integrated PowerShell terminal.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\Install-Daymark.ps1
```

Microsoft Edge or Google Chrome is required. The installer copies Daymark to your Windows user account and adds a **Daymark** Start menu shortcut. After installation, launch it from Start. You can also pin it to Start. VS Code and the source checkout can be closed.

Daymark opens in a dedicated app window and works offline. The installer uses the same app path and browser profile when run again, so updates retain your progress. Close Daymark before updating, then run the same command from the latest checkout.

## Run in a browser

Download and extract the repository ZIP or clone the repository. Open `index.html` in a modern browser. No build, accounts, or dependencies are required.

For a local HTTP server, run this from the project root with Python installed, then open [localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## Use Daymark

1. Select **Add habit**. It starts today and repeats daily.
2. Check off completed days in the weekly grid. The tracker starts with seven weeks. **Add week** extends the schedule by seven days.
3. Select **Log time** to record the day's total minutes for a habit and mark it complete.
4. Open **Insights** to filter by habit and month. An active week is a Monday–Sunday period with at least one check-in during the selected month.
5. Use **My habits** to rename or archive habits. Archiving preserves past check-ins.

## Data and backups

Daymark stores your tracker in the current browser profile and site address. Moving from a local file to GitHub Pages uses a different storage location. Use **My habits → Export backup** and **Import backup** to move your tracker between installations or keep a copy. Import replaces the current tracker after confirmation when existing data is present.

The Windows app files are in `%LOCALAPPDATA%\Daymark\App`. The installed app stores its data in the dedicated browser profile at `%LOCALAPPDATA%\Daymark\BrowserProfile`. Keep that profile to retain your progress. If you already used Daymark by opening `index.html`, export your backup there and import it once in the installed app.

## Publish with GitHub Pages

If you downloaded the source ZIP, create an empty public GitHub repository and run these commands inside the extracted folder. Replace `YOUR-USERNAME` and the repository name with your own.

```sh
git init -b main
git add .
git commit -m "Release Daymark habit tracker"
git remote add origin https://github.com/YOUR-USERNAME/daymark-habit-tracker.git
git push -u origin main
```

Open **Settings → Pages**, choose **Deploy from a branch**, then select `main` and **/ (root)**. Daymark uses relative paths, so it works from a GitHub Pages project subdirectory.

## License

MIT. See [LICENSE](LICENSE).
