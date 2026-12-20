// Small helpers for talking to the TabVault server.
async function request(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'The server did not answer. Is it running?');
  return data;
}

export const api = {
  grabTabs: () => request('/api/browser-tabs', { method: 'POST', body: '{}' }),
  sort: (text) => request('/api/sort', { method: 'POST', body: JSON.stringify({ text }) }),
  listVault: () => request('/api/vault'),
  saveToVault: (groupId, tabs) => request('/api/vault', { method: 'POST', body: JSON.stringify({ groupId, tabs }) }),
  restore: (id) => request(`/api/vault/${id}`, { method: 'DELETE' }),
};
