// Group info and helpers for the sorted tabs shown on screen.
import { GROUPS } from '../../shared/sorter.js';

export { GROUPS };

export const emptyBoard = () => Object.fromEntries(GROUPS.map((g) => [g.id, []]));

const keyOf = (tab) => (tab.url || tab.title).toLowerCase();

// Adds tabs into a group, skipping any that are already on screen.
export function mergeInto(board, incoming) {
  const seen = new Set(Object.values(board).flat().map(keyOf));
  const next = { ...board };
  for (const group of GROUPS) {
    const fresh = (incoming[group.id] || []).filter((tab) => {
      const key = keyOf(tab);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (fresh.length) next[group.id] = [...(next[group.id] || []), ...fresh];
  }
  return next;
}

// The short link shown under a tab's title, like "khanacademy.org/math".
export function shortLink(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    const path = u.pathname === '/' ? '' : u.pathname.replace(/\/$/, '');
    return host + path;
  } catch {
    return url;
  }
}

export function tabMatches(tab, query) {
  if (!query) return true;
  const q = query.toLowerCase();
  return tab.title.toLowerCase().includes(q) || shortLink(tab.url).toLowerCase().includes(q);
}

const STORAGE_KEY = 'tabvault.board';

export function loadBoard() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === 'object') return { ...emptyBoard(), ...saved };
  } catch {
    // Storage can be blocked (private mode); just start fresh.
  }
  return emptyBoard();
}

export function storeBoard(board) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
  } catch {
    // Not a big deal if this fails; the vault is what has to survive.
  }
}

export const EXAMPLE_TABS = [
  'Google Classroom - Math Homework: Fractions Worksheet (due Friday) - https://classroom.google.com/c/MTIzNDU2/a/fractions-worksheet',
  'Minecraft Build Tutorial - YouTube',
  'Lincoln Middle School - Lunch Menu',
  'https://www.khanacademy.org/math/arithmetic/fraction-arithmetic',
  'Netflix - Home',
  'Book Report: Hatchet (due Monday) - Google Docs',
  'Roblox - Adopt Me!',
  'https://en.wikipedia.org/wiki/Solar_System',
  "Ms. Rivera's Class Page",
  'Cool Math Games - Run 3',
  'Science Fair Project Ideas for Kids',
  'Weather forecast for this weekend',
  'Google Maps - Directions to Soccer Practice',
].join('\n');
