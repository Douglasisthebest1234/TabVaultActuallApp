// Small helpers for talking to the TabVault server.
import { GROUPS, sortTabs } from '../../shared/sorter.js';

// The website version (GitHub Pages, built with `npm run build:pages`) has no TabVault server,
// so it sorts tabs and keeps the vault right here in the browser instead. Only Grab My Tabs
// needs TabVault running on your computer, because a website can't see your other tabs.
export const ON_WEBSITE = import.meta.env.MODE === 'pages';
const LOCAL_SERVER = 'http://127.0.0.1:5173';

async function request(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'The server did not answer. Is it running?');
  return data;
}

const serverApi = {
  grabTabs: () => request('/api/browser-tabs', { method: 'POST', body: '{}' }),
  sort: (text) => request('/api/sort', { method: 'POST', body: JSON.stringify({ text }) }),
  listVault: () => request('/api/vault'),
  saveToVault: (groupId, tabs) => request('/api/vault', { method: 'POST', body: JSON.stringify({ groupId, tabs }) }),
  restore: (id) => request(`/api/vault/${id}`, { method: 'DELETE' }),
};

const VAULT_KEY = 'tabvault.vault';

function readVault() {
  try {
    const items = JSON.parse(localStorage.getItem(VAULT_KEY));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

function writeVault(items) {
  try {
    localStorage.setItem(VAULT_KEY, JSON.stringify(items));
  } catch {
    throw new Error('Your browser would not let me save. Is private browsing on?');
  }
}

const websiteApi = {
  grabTabs: async () => {
    let res;
    try {
      res = await fetch(`${LOCAL_SERVER}/api/browser-tabs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
    } catch {
      throw new Error("I can't reach TabVault on your computer. Ask a grown-up to run npm start, then try again!");
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "TabVault on your computer didn't answer. Try again!");
    // Leave out this page itself.
    const here = window.location.origin + window.location.pathname;
    const lines = data.text.split('\n').filter((line) => line && !line.includes(here));
    return { text: lines.join('\n'), count: lines.length };
  },
  sort: async (text) => ({ groups: sortTabs(text) }),
  listVault: async () => ({ items: readVault() }),
  saveToVault: async (groupId, tabs) => {
    const group = GROUPS.find((g) => g.id === groupId);
    if (!group || !tabs.length) throw new Error('Pick a group with at least one tab.');
    const id = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    const item = { id, groupId: group.id, name: group.name, tabs, savedAt: new Date().toISOString() };
    writeVault([item, ...readVault()]);
    return { item };
  },
  restore: async (id) => {
    const items = readVault();
    const item = items.find((i) => i.id === id);
    if (!item) throw new Error('That vault item is already gone.');
    writeVault(items.filter((i) => i.id !== id));
    return { item };
  },
};

export const api = ON_WEBSITE ? websiteApi : serverApi;
