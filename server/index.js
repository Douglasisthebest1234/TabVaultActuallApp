// TabVault server: sorts tabs, keeps the vault on disk, and serves the built React app.
// Uses only Node's built-in modules, so nothing is loaded from the internet.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sortTabs, GROUPS } from '../shared/sorter.js';
import { createVaultStore } from './vaultStore.js';
import { readBrowserTabs, tabsToText } from './browserTabs.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const isDev = process.argv.includes('--dev');
const PORT = Number(process.env.PORT) || (isDev ? 5174 : 5173);
const HOST = process.env.HOST || '127.0.0.1';

const vault = createVaultStore(process.env.VAULT_FILE || path.join(root, 'data', 'vault.json'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};

// The TabVault website on GitHub Pages may ask this server for the browser's tabs,
// so its Grab My Tabs button works while TabVault is running on this computer.
const WEBSITE_ORIGIN = 'https://douglasisthebest1234.github.io';

function allowWebsite(req, res) {
  if (req.headers.origin !== WEBSITE_ORIGIN) return false;
  res.setHeader('Access-Control-Allow-Origin', WEBSITE_ORIGIN);
  res.setHeader('Vary', 'Origin');
  return true;
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1_000_000) throw Object.assign(new Error('That is way too much text.'), { status: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  } catch {
    throw Object.assign(new Error('Bad JSON'), { status: 400 });
  }
}

async function handleApi(req, res, url) {
  const { pathname } = url;

  if (pathname === '/api/sort' && req.method === 'POST') {
    const { text } = await readJson(req);
    if (typeof text !== 'string') return sendJson(res, 400, { error: 'Send your tabs as text.' });
    return sendJson(res, 200, { groups: sortTabs(text) });
  }

  if (pathname === '/api/browser-tabs' && req.method === 'OPTIONS') {
    // The browser checks with us first before the website may ask; only the TabVault website gets a yes.
    if (!allowWebsite(req, res)) return sendJson(res, 403, { error: 'Not allowed.' });
    res.writeHead(204, {
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Private-Network': 'true',
      'Access-Control-Max-Age': '600',
    });
    return res.end();
  }

  if (pathname === '/api/browser-tabs' && req.method === 'POST') {
    // Needing JSON means other websites can't quietly trigger this (it would need a CORS preflight,
    // which only the TabVault website passes).
    allowWebsite(req, res);
    if (!String(req.headers['content-type']).startsWith('application/json')) {
      return sendJson(res, 415, { error: 'Send JSON.' });
    }
    const text = tabsToText(await readBrowserTabs(req.headers['user-agent']));
    return sendJson(res, 200, { text, count: text ? text.split('\n').length : 0 });
  }

  if (pathname === '/api/vault' && req.method === 'GET') {
    return sendJson(res, 200, { items: await vault.list() });
  }

  if (pathname === '/api/vault' && req.method === 'POST') {
    const { groupId, tabs } = await readJson(req);
    const group = GROUPS.find((g) => g.id === groupId);
    if (!group || !Array.isArray(tabs) || tabs.length === 0) {
      return sendJson(res, 400, { error: 'Pick a group with at least one tab.' });
    }
    const clean = tabs
      .filter((t) => t && typeof t.title === 'string')
      .slice(0, 500)
      .map((t) => ({ id: String(t.id || ''), title: t.title.slice(0, 500), url: typeof t.url === 'string' ? t.url.slice(0, 2000) : '' }));
    const item = await vault.add({ groupId: group.id, name: group.name, tabs: clean });
    return sendJson(res, 201, { item });
  }

  const match = pathname.match(/^\/api\/vault\/([\w-]+)$/);
  if (match && req.method === 'DELETE') {
    const item = await vault.remove(match[1]);
    if (!item) return sendJson(res, 404, { error: 'That vault item is already gone.' });
    return sendJson(res, 200, { item });
  }

  return sendJson(res, 404, { error: 'Not found' });
}

async function serveStatic(res, pathname) {
  const safe = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = path.join(distDir, safe);
  if (!file.startsWith(distDir)) file = path.join(distDir, 'index.html');
  try {
    const stat = await fs.stat(file);
    if (stat.isDirectory()) file = path.join(file, 'index.html');
  } catch {
    file = path.join(distDir, 'index.html');
  }
  try {
    const data = await fs.readFile(file);
    const isAsset = file.includes(`${path.sep}assets${path.sep}`);
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(data);
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('TabVault has not been built yet. Run "npm run build" first.');
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    if (isDev) return sendJson(res, 404, { error: 'In dev mode, open the Vite address instead.' });
    return await serveStatic(res, url.pathname);
  } catch (err) {
    console.error(err);
    sendJson(res, err.status || 500, { error: err.status ? err.message : 'Something went wrong.' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`TabVault ${isDev ? 'API' : 'app'} running at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
});
