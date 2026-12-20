import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createVaultStore } from '../server/vaultStore.js';

test('vault items survive a restart and can be restored', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'tabvault-'));
  const file = path.join(dir, 'vault.json');
  const first = createVaultStore(file);
  const item = await first.add({ groupId: 'homework', name: 'Homework', tabs: [{ id: '1', title: 'Math', url: '' }] });

  const second = createVaultStore(file); // like refreshing / restarting the server
  assert.deepEqual((await second.list()).map((i) => i.id), [item.id]);
  assert.equal((await second.remove(item.id)).name, 'Homework');
  assert.deepEqual(await createVaultStore(file).list(), []);
  await fs.rm(dir, { recursive: true });
});
