const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5050';

export interface UserSummary {
  id: string;
  fullName: string;
  phoneNumber: string;
  role: 'Client' | 'Admin' | 'SuperAdmin';
  isActive: boolean;
  createdAtUtc: string;
}

export interface AuthResponse {
  accessToken: string;
  user: UserSummary;
}

export interface HealthResponse {
  status: string;
  app: string;
  databaseProvider: string;
  timestampUtc: string;
}

export function buildWhatsAppLink(phone: string, text?: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.length === 11 && digits.startsWith('01') ? `2${digits}` : digits;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${normalized}${query}`;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('marioma_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined)
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  health: () => request<HealthResponse>('/api/health'),
  login: (phoneNumber: string, password: string) =>
    request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, password })
    }),
  registerClient: (fullName: string, phoneNumber: string, password: string) =>
    request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, phoneNumber, password })
    }),
  me: () => request<UserSummary>('/api/auth/me'),
  getClients: () => request<UserSummary[]>('/api/users/clients'),
  createClient: (fullName: string, phoneNumber: string, password?: string) =>
    request<UserSummary>('/api/users/clients', {
      method: 'POST',
      body: JSON.stringify({ fullName, phoneNumber, password: password || null })
    }),
  getStaff: () => request<UserSummary[]>('/api/users/staff'),
  createStaff: (fullName: string, phoneNumber: string, password: string, role: 2 | 3) =>
    request<UserSummary>('/api/users/staff', {
      method: 'POST',
      body: JSON.stringify({ fullName, phoneNumber, password, role })
    })
};
