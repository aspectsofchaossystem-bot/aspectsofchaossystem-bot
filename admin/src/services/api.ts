/**
 * Shared API client for the admin panel.
 * All fetch calls go through here so auth headers and base URL
 * are managed in one place.
 */

const BASE = import.meta.env.VITE_API_URL as string;

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `API error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export function login(username: string, password: string): Promise<{ token: string }> {
  return request('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
}

// ─── Plants (admin — authenticated) ──────────────────────────────────────────

export function getPlants(
  token: string,
  params: Record<string, string> = {}
): Promise<unknown[]> {
  const qs = new URLSearchParams(params).toString();
  return request(`/api/admin/plants${qs ? `?${qs}` : ''}`, {
    headers: authHeaders(token),
  });
}

export function getPlant(token: string, id: string): Promise<unknown> {
  return request(`/api/admin/plants/${id}`, { headers: authHeaders(token) });
}

export function addPlant(token: string, formData: FormData): Promise<unknown> {
  return request('/api/admin/plants', {
    method: 'POST',
    headers: authHeaders(token),
    body: formData,
  });
}

export function updatePlant(
  token: string,
  id: string,
  body: Record<string, unknown>
): Promise<unknown> {
  return request(`/api/admin/plants/${id}`, {
    method: 'PUT',
    headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export function deletePlant(token: string, id: string): Promise<unknown> {
  return request(`/api/admin/plants/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

export function getGenera(token: string): Promise<unknown[]> {
  return request('/api/admin/plants/genera', { headers: authHeaders(token) });
}
