import type { Task, PlatformSnapshot, DashboardData, TrendPoint } from '../types';

const BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(error.error ?? `Request failed: ${res.status}`);
  }
  // 204 No Content
  if (res.status === 204) return undefined as unknown as T;
  return res.json();
}

// ── Tasks ─────────────────────────────────────────────────────────────────────

export function getTasks(params?: Record<string, string>) {
  const qs = params ? '?' + new URLSearchParams(params).toString() : '';
  return request<Task[]>(`${BASE}/tasks${qs}`);
}

export function getDevelopers() {
  return request<string[]>(`${BASE}/tasks/developers`);
}

export function createTask(data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) {
  return request<Task>(`${BASE}/tasks`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateTask(id: number, data: Partial<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>>) {
  return request<Task>(`${BASE}/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteTask(id: number) {
  return request<void>(`${BASE}/tasks/${id}`, { method: 'DELETE' });
}

// ── Snapshots ─────────────────────────────────────────────────────────────────

export function getSnapshots(params?: Record<string, string>) {
  const qs = params ? '?' + new URLSearchParams(params).toString() : '';
  return request<PlatformSnapshot[]>(`${BASE}/snapshots${qs}`);
}

export function createSnapshot(data: Omit<PlatformSnapshot, 'id' | 'createdAt'>) {
  return request<PlatformSnapshot>(`${BASE}/snapshots`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateSnapshot(
  id: number,
  data: Partial<Omit<PlatformSnapshot, 'id' | 'createdAt'>>
) {
  return request<PlatformSnapshot>(`${BASE}/snapshots/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function deleteSnapshot(id: number) {
  return request<void>(`${BASE}/snapshots/${id}`, { method: 'DELETE' });
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export function getDashboard() {
  return request<DashboardData>(`${BASE}/dashboard`);
}

export function getDashboardTrends() {
  return request<TrendPoint[]>(`${BASE}/dashboard/trends`);
}
