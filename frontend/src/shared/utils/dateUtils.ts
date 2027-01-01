import { Language } from '../i18n/I18nContext';

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(isoDate: string, delta: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return toIsoDate(dt);
}

export function getDateRange(startIso: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDays(startIso, i));
}

export function formatWeekdayShort(isoDate: string, lang: Language): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'short' }).format(dt);
}

export function formatFullDate(isoDate: string, lang: Language): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(dt);
}

export function formatDayMonth(isoDate: string, lang: Language): { day: string; month: string } {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    day: String(d),
    month: new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { month: 'short' }).format(dt)
  };
}

export function formatTime12h(hhmm: string, lang: Language): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  const isPm = h >= 12;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const suffix = lang === 'ar' ? (isPm ? 'م' : 'ص') : isPm ? 'PM' : 'AM';
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function previewPartitions(
  startTime: string,
  endTime: string,
  durationMinutes: number,
  breakMinutes: number
): { slots: { start: string; end: string }[]; leftoverMinutes: number } {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(eh) || durationMinutes < 15) {
    return { slots: [], leftoverMinutes: 0 };
  }

  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;
  if (endMin <= startMin) return { slots: [], leftoverMinutes: 0 };

  const slots: { start: string; end: string }[] = [];
  let cursor = startMin;
  let lastEnd = startMin;

  while (cursor + durationMinutes <= endMin) {
    const slotEnd = cursor + durationMinutes;
    const fmt = (mins: number) =>
      `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
    slots.push({ start: fmt(cursor), end: fmt(slotEnd) });
    lastEnd = slotEnd;
    cursor = slotEnd + Math.max(0, breakMinutes);
  }

  return { slots, leftoverMinutes: slots.length > 0 ? endMin - lastEnd : endMin - startMin };
}
