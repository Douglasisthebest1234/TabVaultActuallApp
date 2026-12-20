// Saves vault groups to a JSON file so they survive refreshes and server restarts.
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

export function createVaultStore(file) {
  let items = null;
  let writing = Promise.resolve();

  async function load() {
    if (items) return items;
    try {
      const data = JSON.parse(await fs.readFile(file, 'utf8'));
      items = Array.isArray(data.items) ? data.items : [];
    } catch {
      items = [];
    }
    return items;
  }

  // Write to a temp file and rename it, so a crash never leaves a half-written vault.
  function save() {
    const snapshot = JSON.stringify({ items }, null, 2);
    writing = writing.then(async () => {
      await fs.mkdir(path.dirname(file), { recursive: true });
      const tmp = `${file}.${process.pid}.tmp`;
      await fs.writeFile(tmp, snapshot);
      await fs.rename(tmp, file);
    });
    return writing;
  }

  return {
    async list() {
      return [...(await load())];
    },
    async add({ groupId, name, tabs }) {
      await load();
      const item = { id: crypto.randomUUID(), groupId, name, tabs, savedAt: new Date().toISOString() };
      items.unshift(item);
      await save();
      return item;
    },
    async remove(id) {
      await load();
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) return null;
      const [item] = items.splice(index, 1);
      await save();
      return item;
    },
  };
}
