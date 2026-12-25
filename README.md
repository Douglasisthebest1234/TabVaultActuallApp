# TabVault

## ▶️ [Open TabVault](https://douglasisthebest1234.github.io/TabVaultActuallApp/)

[![TabVault sorting tabs into Homework, School and Entertainment. Click to open the app.](docs/tabvault-preview.jpg)](https://douglasisthebest1234.github.io/TabVaultActuallApp/)

This page is the code. Click the picture or the link above to use the app.

TabVault sorts a messy list of tabs into **Homework**, **School**, **Entertainment** and **Other**, so homework is always on top and easy to find. Groups you don't need right now can be locked in **My Vault** and restored later.

Sorting earns ⭐ stars (a bonus star for every homework tab found) that level you up from Tab Rookie to Vault Master, with confetti along the way. Poke Vaulty the robot for a joke.

Everything runs on your own computer. Nothing is loaded from the internet.

## Run it

```bash
npm install
npm run build
npm start
```

Then open http://127.0.0.1:5173.

For development with live reload, run `npm run dev` and open http://localhost:5173.

## Try it online

The website version is at https://douglasisthebest1234.github.io/TabVaultActuallApp/. It sorts tabs and keeps My Vault right in your browser, so there's nothing to install. **Grab My Tabs** works on the website too while TabVault is running on your computer (`npm start`): the website asks your own TabVault for the tabs, and your browser may ask once whether the site can talk to devices on your computer or local network. Without it, just paste your tabs.

To publish your latest changes to the website, run `npm run deploy:pages`. It builds the website version (`npm run build:pages`, into `dist-pages/`), copies it to the top of the repo (`index.html`, `favicon.svg`, `assets/`), and commits and pushes it, since GitHub Pages serves the top folder of `main`.

## Grab My Tabs

Tap **Grab My Tabs** and TabVault reads every tab in the browser window it's open in, then sorts them. Nothing to paste. It works in Chrome, Safari and Edge on a Mac: the TabVault server asks the browser for its tabs through macOS (`osascript`). The first time, the Mac asks whether Terminal (or whatever ran `npm start`) may control the browser; click **OK**. If you clicked **Don't Allow** by mistake, turn it back on in System Settings → Privacy & Security → Automation.

TabVault itself, empty new tabs and browser pages like `chrome://settings` are left out. Pasting tabs into the box still works everywhere.

## How it's built

- `client/`: the React app (built with Vite). Vaulty the robot mascot is drawn in SVG in `client/src/components/Mascot.jsx`.
- `server/`: a small Node server using only built-in modules. It sorts tabs (`POST /api/sort`), reads the browser's tabs (`POST /api/browser-tabs`, in `server/browserTabs.js`) and stores the vault (`GET/POST /api/vault`, `DELETE /api/vault/:id`).
- `shared/sorter.js`: the rules that decide which group each tab goes in. Add words or websites there to teach it new things.
- `data/vault.json`: where saved vault groups live, so they survive refreshes and restarts.

Run the tests with `npm test`.
