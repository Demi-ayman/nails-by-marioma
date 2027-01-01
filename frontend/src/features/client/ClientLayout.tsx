import React, { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, CheckCircle2, Clock, Globe, LogOut, ShieldCheck, Sparkles } from 'lucide-react';
import { api, AvailableSlot } from '../../shared/api/client';
import { useI18n } from '../../shared/i18n/I18nContext';
import {
  formatDayMonth,
  formatFullDate,
  formatTime12h,
  formatWeekdayShort,
  getDateRange,
  toIsoDate
} from '../../shared/utils/dateUtils';
import { useAuth } from '../auth/AuthContext';

export const ClientLayout: React.FC = () => {
  const { t, lang, toggleLang } = useI18n();
  const { user, logout } = useAuth();
  const isAr = lang === 'ar';

  const [tab, setTab] = useState<'book' | 'mine'>('book');
  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const dates = useMemo(() => getDateRange(todayIso, 14), [todayIso]);

  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [openSlots, setOpenSlots] = useState<AvailableSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .getAvailableDates(dates[0], dates[dates.length - 1])
      .then(setAvailableDates)
      .catch(() => setAvailableDates([]));
  }, [dates]);

  useEffect(() => {
    setLoading(true);
    setSelectedSlot(null);
    api
      .getAvailableSlots(selectedDate)
      .then(setOpenSlots)
      .catch(() => setOpenSlots([]))
      .finally(() => setLoading(false));
  }, [selectedDate]);

  return (
    <div className="min-h-screen bg-[#fdf8f7] text-[#2a1f24]">
      <header className="bg-white border-b border-rose-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-400 to-pink-600 text-white flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm">{t('brand')}</div>
              <div className="text-[11px] text-rose-900/60">{user?.fullName}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleLang}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 text-xs font-bold hover:bg-rose-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {t('logout')}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-6 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setTab('book')}
            className={`p-4 rounded-2xl border text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
              tab === 'book'
                ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-transparent shadow-md shadow-rose-200'
                : 'bg-white border-rose-100 text-rose-900/70 hover:bg-rose-50'
            }`}
          >
            <CalendarPlus className="w-5 h-5" />
            {t('clientBookTab')}
          </button>
          <button
            onClick={() => setTab('mine')}
            className={`p-4 rounded-2xl border text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
              tab === 'mine'
                ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-transparent shadow-md shadow-rose-200'
                : 'bg-white border-rose-100 text-rose-900/70 hover:bg-rose-50'
            }`}
          >
            <Clock className="w-5 h-5" />
            {t('clientMyBookingsTab')}
          </button>
        </div>

        {tab === 'book' ? (
          <div className="space-y-5">
            {/* Date Picker Strip */}
            <div className="bg-white rounded-3xl border border-rose-100 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="font-extrabold text-base">
                  {isAr ? '1. اختاري اليوم المناسب لكِ' : '1. Choose a Day'}
                </h2>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isAr ? 'تظهر المواعيد المتاحة فقط' : 'Only open slots shown'}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {dates.map((iso) => {
                  const { day, month } = formatDayMonth(iso, lang);
                  const hasOpen = availableDates.includes(iso);
                  const active = iso === selectedDate;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedDate(iso)}
                      className={`p-2 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center ${
                        active
                          ? 'bg-gradient-to-b from-rose-500 to-pink-600 text-white border-transparent shadow-sm'
                          : hasOpen
                            ? 'bg-emerald-50/50 border-emerald-200 hover:bg-emerald-50 text-[#2a1f24]'
                            : 'bg-[#fdf8f7] border-rose-100 text-rose-900/45'
                      }`}
                    >
                      <span className="text-[10px] font-bold opacity-80">{formatWeekdayShort(iso, lang)}</span>
                      <span className="text-sm font-extrabold">{day}</span>
                      <span className="text-[9px] opacity-75">{month}</span>
                      <span
                        className={`w-1.5 h-1.5 rounded-full mt-1 ${
                          hasOpen ? (active ? 'bg-white' : 'bg-emerald-500') : 'bg-transparent'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Open Slots List */}
            <div className="bg-white rounded-3xl border border-rose-100 p-5 shadow-xs space-y-4">
              <div>
                <h3 className="font-extrabold text-base">
                  {isAr ? '2. المواعيد المتاحة ليوم' : '2. Available Slots for'}{' '}
                  <span className="text-rose-600">{formatFullDate(selectedDate, lang)}</span>
                </h3>
              </div>

              {loading ? (
                <div className="py-10 text-center text-sm text-rose-400 font-bold">
                  {isAr ? 'جاري البحث عن المواعيد المتاحة...' : 'Loading available slots...'}
                </div>
              ) : openSlots.length === 0 ? (
                <div className="py-10 text-center text-sm text-rose-900/55">
                  {isAr
                    ? 'لا توجد مواعيد متاحة في هذا اليوم. اختاري يوماً عليه نقطة خضراء بالأعلى.'
                    : 'No open slots on this day. Pick a day with a green dot above.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {openSlots.map((slot) => {
                    const isPicked = selectedSlot?.id === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-4 rounded-2xl border-2 text-start transition cursor-pointer flex items-center justify-between ${
                          isPicked
                            ? 'bg-rose-50 border-rose-500 shadow-sm'
                            : 'bg-white border-rose-100 hover:border-rose-300'
                        }`}
                      >
                        <div>
                          <div className="font-extrabold text-sm">
                            {formatTime12h(slot.startTime, lang)} — {formatTime12h(slot.endTime, lang)}
                          </div>
                          <div className="text-[11px] text-emerald-700 font-bold mt-0.5">
                            {isAr ? 'متاح للحجز' : 'Available'}
                          </div>
                        </div>
                        {isPicked && <CheckCircle2 className="w-5 h-5 text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedSlot && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-900 font-semibold">
                  {isAr
                    ? `تم اختيار موعد ${formatTime12h(selectedSlot.startTime, lang)} — ${formatTime12h(
                        selectedSlot.endTime,
                        lang
                      )}. في الخطوة 3 سنكمل اختيار طريقة الدفع (كاش / إنستاباي / محفظة) ورفع صور ديزاين الأظافر وتأكيد الحجز!`
                    : `Selected ${formatTime12h(selectedSlot.startTime, lang)} — ${formatTime12h(
                        selectedSlot.endTime,
                        lang
                      )}. In Step 3 we will complete payment choice, nail design upload, and instant booking confirmation!`}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-rose-100 p-8 text-center shadow-sm">
            <h2 className="text-lg font-extrabold mb-2">{t('clientMyBookingsTab')}</h2>
            <p className="text-sm text-rose-900/65 max-w-lg mx-auto leading-relaxed">{t('clientMyBookingsDesc')}</p>
          </div>
        )}
      </main>
    </div>
  );
};
