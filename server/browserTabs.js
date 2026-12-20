// Reads the open tabs from the browser's front window, so kids don't have to paste them.
// Websites can't see other tabs, but this server runs on the kid's own Mac, so it can ask the
// browser through macOS (osascript). The first time, macOS asks whether that's allowed.
import { execFile } from 'node:child_process';

const fail = (status, message) => Object.assign(new Error(message), { status });

// Which Mac app to ask, based on the browser TabVault is open in. Chrome is the default.
export function browserFromUserAgent(ua = '') {
  if (/Edg\//.test(ua)) return { app: 'Microsoft Edge', name: 'Edge', titleProp: 'title' };
  if (/Safari\//.test(ua) && !/Chrom(e|ium)\//.test(ua)) return { app: 'Safari', name: 'Safari', titleProp: 'name' };
  return { app: 'Google Chrome', name: 'Chrome', titleProp: 'title' };
}

// One "Title - link" line per tab, the same format kids can paste by hand.
// Leaves out TabVault itself, empty new tabs and the browser's own pages.
export function tabsToText(tabs) {
  return tabs
    .map(({ title = '', url = '' }) => {
      const name = title.replace(/\s+/g, ' ').trim();
      if (/^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?\//i.test(url)) return null;
      if (/^(chrome|chrome-extension|edge|about|favorites|devtools):/i.test(url)) return null;
      if (!/^https?:\/\//i.test(url)) return name || null; // file:// pages like PDFs: the title is enough
      if (!name || name === url) return url;
      return `${name} - ${url}`;
    })
    .filter(Boolean)
    .join('\n');
}

function script({ app, titleProp }) {
  // JavaScript for Automation. Prints the front window's tabs as JSON.
  return `
    const browser = Application(${JSON.stringify(app)});
    if (!browser.running() || browser.windows.length === 0) {
      'NO_WINDOW';
    } else {
      const tabs = browser.windows[0].tabs;
      const titles = tabs.${titleProp}();
      const urls = tabs.url();
      JSON.stringify(titles.map((title, i) => ({ title: title || '', url: urls[i] || '' })));
    }`;
}

export function readBrowserTabs(userAgent) {
  if (process.platform !== 'darwin') {
    return Promise.reject(fail(501, 'Grabbing tabs only works on a Mac. You can still paste them!'));
  }
  const browser = browserFromUserAgent(userAgent);
  return new Promise((resolve, reject) => {
    // Long timeout: the first time, the Mac waits for someone to answer its "allow?" popup.
    execFile('osascript', ['-l', 'JavaScript', '-e', script(browser)], { timeout: 60_000 }, (err, stdout, stderr) => {
      if (err) {
        if (/-1743|not allowed|not authori[sz]ed/i.test(stderr)) {
          return reject(fail(403, `Your Mac said no. Ask a grown-up to allow it in System Settings → Privacy & Security → Automation, then try again.`));
        }
        console.error(stderr || err);
        return reject(fail(500, `I couldn't reach ${browser.name}. You can paste your tabs instead!`));
      }
      const out = stdout.trim();
      if (out === 'NO_WINDOW') return reject(fail(404, `I couldn't find any ${browser.name} windows.`));
      try {
        resolve(JSON.parse(out));
      } catch {
        reject(fail(500, `${browser.name} gave me something strange. You can paste your tabs instead!`));
      }
    });
  });
}
