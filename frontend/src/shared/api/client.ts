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

export interface WorkSlotAdmin {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  isOpen: boolean;
  isBooked: boolean;
  activeAppointmentId: string | null;
}

export interface AvailableSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
}

export interface DaySummary {
  date: string;
  totalSlots: number;
  openSlots: number;
  bookedSlots: number;
}

export interface GenerateDaySlotsResponse {
  slots: WorkSlotAdmin[];
  createdCount: number;
  skippedDueToExisting: number;
  leftoverMinutes: number;
}

export interface CopyDayScheduleResponse {
  targetDatesProcessed: number;
  totalSlotsCreated: number;
  skippedOverlaps: number;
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
  if (res.status === 204) {
    return undefined as T;
  }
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
    }),

  // Schedule & WorkSlots (Step 2)
  getAdminDaySlots: (date: string) =>
    request<WorkSlotAdmin[]>(`/api/schedule/day?date=${encodeURIComponent(date)}`),
  getScheduleSummary: (from: string, to: string) =>
    request<DaySummary[]>(`/api/schedule/summary?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
  generateDaySlots: (payload: {
    date: string;
    startTime: string;
    endTime: string;
    sessionDurationMinutes: number;
    breakMinutes: number;
    replaceUnbooked: boolean;
  }) =>
    request<GenerateDaySlotsResponse>('/api/schedule/generate', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  addSingleSlot: (date: string, startTime: string, endTime: string) =>
    request<WorkSlotAdmin>('/api/schedule/slots', {
      method: 'POST',
      body: JSON.stringify({ date, startTime, endTime })
    }),
  toggleSlotOpen: (slotId: string, isOpen: boolean) =>
    request<WorkSlotAdmin>(`/api/schedule/slots/${slotId}`, {
      method: 'PATCH',
      body: JSON.stringify({ isOpen })
    }),
  deleteSlot: (slotId: string) =>
    request<void>(`/api/schedule/slots/${slotId}`, {
      method: 'DELETE'
    }),
  copyDaySchedule: (sourceDate: string, targetDates: string[], replaceUnbooked = true) =>
    request<CopyDayScheduleResponse>('/api/schedule/copy', {
      method: 'POST',
      body: JSON.stringify({ sourceDate, targetDates, replaceUnbooked })
    }),
  getAvailableSlots: (date: string) =>
    request<AvailableSlot[]>(`/api/schedule/available?date=${encodeURIComponent(date)}`),
  getAvailableDates: (from: string, to: string) =>
    request<string[]>(`/api/schedule/available-dates?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)
};
