export async function request(path = '', options = {}) {
  const response = await fetch('/api/tasks' + path, {
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || 'Request failed (' + response.status + ').');
  return data;
}
