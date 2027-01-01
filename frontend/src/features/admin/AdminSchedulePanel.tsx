import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ClipboardPaste,
  Lock,
  LockOpen,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
  Check,
  AlertTriangle
} from 'lucide-react';
import { api, DaySummary, WorkSlotAdmin } from '../../shared/api/client';
import { useI18n } from '../../shared/i18n/I18nContext';
import {
  addDays,
  formatDayMonth,
  formatFullDate,
  formatTime12h,
  formatWeekdayShort,
  getDateRange,
  previewPartitions,
  toIsoDate
} from '../../shared/utils/dateUtils';

export const AdminSchedulePanel: React.FC = () => {
  const { lang } = useI18n();
  const isAr = lang === 'ar';

  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const [stripStart, setStripStart] = useState(todayIso);
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const [slots, setSlots] = useState<WorkSlotAdmin[]>([]);
  const [summaries, setSummaries] = useState<Record<string, DaySummary>>({});
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Generator form state
  const [showGenerator, setShowGenerator] = useState(false);
  const [genStart, setGenStart] = useState('08:00');
  const [genEnd, setGenEnd] = useState('17:00');
  const [genDuration, setGenDuration] = useState(180); // 3 hours default
  const [genBreak, setGenBreak] = useState(0);
  const [replaceUnbooked, setReplaceUnbooked] = useState(true);

  // Single slot form state
  const [showAddSingle, setShowAddSingle] = useState(false);
  const [singleStart, setSingleStart] = useState('18:00');
  const [singleEnd, setSingleEnd] = useState('21:00');

  // Copy & Paste state
  const [copiedSourceDate, setCopiedSourceDate] = useState<string | null>(null);
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteTargets, setPasteTargets] = useState<string[]>([]);

  const stripDates = useMemo(() => getDateRange(stripStart, 14), [stripStart]);

  const loadDayAndSummary = useCallback(async () => {
    setLoading(true);
    try {
      const [daySlots, rangeSummary] = await Promise.all([
        api.getAdminDaySlots(selectedDate),
        api.getScheduleSummary(stripDates[0], stripDates[stripDates.length - 1])
      ]);
      setSlots(daySlots);
      const map: Record<string, DaySummary> = {};
      rangeSummary.forEach((s) => {
        map[s.date] = s;
      });
      setSummaries(map);
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Error loading schedule' });
    } finally {
      setLoading(false);
    }
  }, [selectedDate, stripDates]);

  useEffect(() => {
    loadDayAndSummary();
  }, [loadDayAndSummary]);

  const preview = useMemo(
    () => previewPartitions(genStart, genEnd, genDuration, genBreak),
    [genStart, genEnd, genDuration, genBreak]
  );

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      const res = await api.generateDaySlots({
        date: selectedDate,
        startTime: genStart,
        endTime: genEnd,
        sessionDurationMinutes: genDuration,
        breakMinutes: genBreak,
        replaceUnbooked
      });
      setShowGenerator(false);
      await loadDayAndSummary();

      const msg = isAr
        ? `تم إنشاء ${res.createdCount} مواعيد ليوم ${selectedDate}${
            res.skippedDueToExisting > 0 ? ` (مع الحفاظ على ${res.skippedDueToExisting} مواعيد محجوزة)` : ''
          }${res.leftoverMinutes > 0 ? ` — متبقي ${res.leftoverMinutes} دقيقة` : ''}`
        : `Created ${res.createdCount} slots for ${selectedDate}${
            res.skippedDueToExisting > 0 ? ` (kept ${res.skippedDueToExisting} existing/booked)` : ''
          }${res.leftoverMinutes > 0 ? ` — ${res.leftoverMinutes} min leftover` : ''}`;
      setNotice({ type: 'ok', text: msg });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to generate slots' });
    }
  };

  const handleAddSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    try {
      await api.addSingleSlot(selectedDate, singleStart, singleEnd);
      setShowAddSingle(false);
      await loadDayAndSummary();
      setNotice({
        type: 'ok',
        text: isAr ? 'تمت إضافة الموعد بنجاح' : 'Slot added successfully'
      });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to add slot' });
    }
  };

  const handleToggleOpen = async (slot: WorkSlotAdmin) => {
    setNotice(null);
    try {
      await api.toggleSlotOpen(slot.id, !slot.isOpen);
      await loadDayAndSummary();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to update slot' });
    }
  };

  const handleDeleteSlot = async (slot: WorkSlotAdmin) => {
    setNotice(null);
    try {
      await api.deleteSlot(slot.id);
      await loadDayAndSummary();
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to delete slot' });
    }
  };

  const handleCopyDay = () => {
    if (slots.length === 0) {
      setNotice({
        type: 'err',
        text: isAr ? 'أضيفي مواعيد لهذا اليوم أولاً قبل النسخ' : 'Add slots to this day before copying'
      });
      return;
    }
    setCopiedSourceDate(selectedDate);
    setPasteTargets([addDays(selectedDate, 1)]);
    setShowPasteModal(true);
    setNotice(null);
  };

  const togglePasteTarget = (iso: string) => {
    if (iso === copiedSourceDate) return;
    setPasteTargets((prev) => (prev.includes(iso) ? prev.filter((d) => d !== iso) : [...prev, iso]));
  };

  const handlePasteConfirm = async (targets: string[]) => {
    if (!copiedSourceDate || targets.length === 0) return;
    setNotice(null);
    try {
      const res = await api.copyDaySchedule(copiedSourceDate, targets, true);
      setShowPasteModal(false);
      await loadDayAndSummary();
      const msg = isAr
        ? `تم لصق الجدول على ${res.targetDatesProcessed} يوم (تم إنشاء ${res.totalSlotsCreated} موعد${
            res.skippedOverlaps > 0 ? ` وحماية ${res.skippedOverlaps} موعد محجوز` : ''
          })`
        : `Pasted schedule onto ${res.targetDatesProcessed} day(s) (${res.totalSlotsCreated} slots created${
            res.skippedOverlaps > 0 ? `, protected ${res.skippedOverlaps} booked overlap(s)` : ''
          })`;
      setNotice({ type: 'ok', text: msg });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Copy failed' });
    }
  };

  const pasteCandidateDates = useMemo(
    () => (copiedSourceDate ? getDateRange(addDays(copiedSourceDate, 1), 14) : []),
    [copiedSourceDate]
  );

  const openCount = slots.filter((s) => s.isOpen && !s.isBooked).length;
  const bookedCount = slots.filter((s) => s.isBooked).length;

  return (
    <div className="space-y-5">
      {/* 1. 14-Day Interactive Strip */}
      <div className="bg-white rounded-3xl border border-rose-100 p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-rose-500" />
            <h3 className="font-extrabold text-sm md:text-base">{formatFullDate(selectedDate, lang)}</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStripStart((s) => addDays(s, -7))}
              className="p-2 rounded-xl border border-rose-100 hover:bg-rose-50 text-rose-700 cursor-pointer"
              title={isAr ? 'الأسبوع السابق' : 'Previous week'}
            >
              {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setStripStart(todayIso);
                setSelectedDate(todayIso);
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 cursor-pointer"
            >
              {isAr ? 'اليوم' : 'Today'}
            </button>
            <button
              type="button"
              onClick={() => setStripStart((s) => addDays(s, 7))}
              className="p-2 rounded-xl border border-rose-100 hover:bg-rose-50 text-rose-700 cursor-pointer"
              title={isAr ? 'الأسبوع القادم' : 'Next week'}
            >
              {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (!e.target.value) return;
                setSelectedDate(e.target.value);
                setStripStart(e.target.value);
              }}
              className="px-2.5 py-1.5 rounded-xl border border-rose-200 text-xs font-semibold bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-7 md:grid-cols-14 gap-1.5">
          {stripDates.map((iso) => {
            const { day, month } = formatDayMonth(iso, lang);
            const sum = summaries[iso];
            const isSelected = iso === selectedDate;
            const isToday = iso === todayIso;
            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedDate(iso)}
                className={`p-2 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center ${
                  isSelected
                    ? 'bg-gradient-to-b from-rose-500 to-pink-600 text-white border-transparent shadow-md shadow-rose-200'
                    : isToday
                      ? 'bg-rose-50 border-rose-300 text-rose-900'
                      : 'bg-[#fdf8f7] border-rose-100 hover:bg-rose-50 text-[#2a1f24]'
                }`}
              >
                <span className={`text-[10px] font-bold ${isSelected ? 'text-rose-100' : 'text-rose-900/55'}`}>
                  {formatWeekdayShort(iso, lang)}
                </span>
                <span className="text-sm font-extrabold leading-tight mt-0.5">{day}</span>
                <span className={`text-[9px] ${isSelected ? 'text-rose-100' : 'text-rose-900/45'}`}>{month}</span>
                <div className="flex items-center gap-1 mt-1.5 h-2">
                  {sum && sum.openSlots > 0 && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-emerald-200' : 'bg-emerald-500'}`}
                      title={`${sum.openSlots} open`}
                    />
                  )}
                  {sum && sum.bookedSlots > 0 && (
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-amber-200' : 'bg-rose-500'}`}
                      title={`${sum.bookedSlots} booked`}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Action Toolbar (Generate / Add Slot / Copy & Paste) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowGenerator((v) => !v);
              setShowAddSingle(false);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white text-sm font-bold shadow-sm cursor-pointer"
          >
            <Wand2 className="w-4 h-4" />
            {isAr ? 'تقسيم مواعيد اليوم تلقائياً' : 'Generate Day Partitions'}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowAddSingle((v) => !v);
              setShowGenerator(false);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 text-sm font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {isAr ? 'إضافة معاد يدوي' : 'Add Custom Slot'}
          </button>

          <button
            type="button"
            onClick={handleCopyDay}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-rose-200 hover:bg-rose-50 text-[#2a1f24] text-sm font-bold cursor-pointer"
          >
            <Copy className="w-4 h-4 text-rose-500" />
            {isAr ? 'نسخ جدول هذا اليوم' : 'Copy Day Schedule'}
          </button>

          {copiedSourceDate && copiedSourceDate !== selectedDate && (
            <button
              type="button"
              onClick={() => handlePasteConfirm([selectedDate])}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm cursor-pointer"
            >
              <ClipboardPaste className="w-4 h-4" />
              {isAr ? `لصق جدول ${copiedSourceDate} هنا` : `Paste ${copiedSourceDate} Here`}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            {isAr ? `متاح: ${openCount}` : `Open: ${openCount}`}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
            {isAr ? `محجوز: ${bookedCount}` : `Booked: ${bookedCount}`}
          </span>
        </div>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-2xl border text-sm font-bold flex items-center gap-2 ${
            notice.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {notice.type === 'ok' ? <Check className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      {/* 3. Auto-Partition Generator Card */}
      {showGenerator && (
        <form
          onSubmit={handleGenerate}
          className="bg-white rounded-3xl border-2 border-rose-200 p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="font-extrabold text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-rose-500" />
              {isAr ? `توليد مواعيد يوم ${selectedDate}` : `Generate Partitions for ${selectedDate}`}
            </h4>
            <button
              type="button"
              onClick={() => setShowGenerator(false)}
              className="text-xs font-bold text-rose-500 hover:underline cursor-pointer"
            >
              {isAr ? 'إغلاق' : 'Close'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">{isAr ? 'بداية العمل' : 'Start Time'}</label>
              <input
                type="time"
                required
                value={genStart}
                onChange={(e) => setGenStart(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">{isAr ? 'نهاية العمل' : 'End Time'}</label>
              <input
                type="time"
                required
                value={genEnd}
                onChange={(e) => setGenEnd(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">
                {isAr ? 'مدة كل جلسة (بالدقائق)' : 'Session Duration (min)'}
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {[
                  { mins: 90, label: isAr ? '1.5 س' : '1.5h' },
                  { mins: 120, label: isAr ? '2 س' : '2h' },
                  { mins: 180, label: isAr ? '3 س' : '3h' },
                  { mins: 240, label: isAr ? '4 س' : '4h' }
                ].map((opt) => (
                  <button
                    key={opt.mins}
                    type="button"
                    onClick={() => setGenDuration(opt.mins)}
                    className={`px-2.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      genDuration === opt.mins
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-rose-50/70 text-rose-800 border-rose-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
                <input
                  type="number"
                  min={15}
                  max={720}
                  step={15}
                  value={genDuration}
                  onChange={(e) => setGenDuration(Number(e.target.value))}
                  className="w-20 px-2.5 py-1.5 rounded-xl border border-rose-200 text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">{isAr ? 'استراحة بين الجلسات' : 'Break Between'}</label>
              <select
                value={genBreak}
                onChange={(e) => setGenBreak(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm font-semibold bg-white"
              >
                <option value={0}>{isAr ? 'بدون استراحة (0 د)' : 'No break (0 min)'}</option>
                <option value={15}>{isAr ? '15 دقيقة' : '15 min'}</option>
                <option value={30}>{isAr ? '30 دقيقة' : '30 min'}</option>
                <option value={60}>{isAr ? 'ساعة (60 د)' : '60 min'}</option>
              </select>
            </div>
          </div>

          {/* Live Preview */}
          <div className="p-3.5 rounded-2xl bg-[#fdf8f7] border border-rose-100 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-rose-900/70">
                {isAr
                  ? `معاينة المواعيد التي سيتم إنشاؤها (${preview.slots.length}):`
                  : `Live Preview (${preview.slots.length} slots):`}
              </span>
              {preview.leftoverMinutes > 0 && (
                <span className="text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  {isAr
                    ? `متبقي ${preview.leftoverMinutes} دقيقة غير مستخدمة`
                    : `${preview.leftoverMinutes} min leftover`}
                </span>
              )}
            </div>
            {preview.slots.length === 0 ? (
              <div className="text-xs text-rose-600 font-semibold">
                {isAr ? 'المدة بين البداية والنهاية أصغر من مدة الجلسة الواحدة.' : 'Range is shorter than one session.'}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {preview.slots.map((p) => (
                  <span
                    key={`${p.start}-${p.end}`}
                    className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-xs font-bold text-rose-900"
                  >
                    {formatTime12h(p.start, lang)} — {formatTime12h(p.end, lang)}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-rose-900/80 cursor-pointer">
              <input
                type="checkbox"
                checked={replaceUnbooked}
                onChange={(e) => setReplaceUnbooked(e.target.checked)}
                className="rounded accent-rose-600"
              />
              {isAr
                ? 'استبدال المواعيد الفارغة في هذا اليوم (مع الحفاظ التام على أي موعد محجوز)'
                : 'Replace unbooked slots on this day (booked slots are always preserved)'}
            </label>

            <button
              type="submit"
              disabled={preview.slots.length === 0}
              className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-sm font-bold cursor-pointer"
            >
              {isAr ? 'حفظ المواعيد' : 'Save Partitions'}
            </button>
          </div>
        </form>
      )}

      {/* 4. Add Single Custom Slot Card */}
      {showAddSingle && (
        <form
          onSubmit={handleAddSingle}
          className="bg-white rounded-3xl border border-rose-200 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-bold mb-1">{isAr ? 'من الساعة' : 'Start Time'}</label>
            <input
              type="time"
              required
              value={singleStart}
              onChange={(e) => setSingleStart(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">{isAr ? 'إلى الساعة' : 'End Time'}</label>
            <input
              type="time"
              required
              value={singleEnd}
              onChange={(e) => setSingleEnd(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm font-semibold"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold cursor-pointer"
            >
              {isAr ? 'إضافة الموعد' : 'Add Slot'}
            </button>
            <button
              type="button"
              onClick={() => setShowAddSingle(false)}
              className="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 text-sm font-bold cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </form>
      )}

      {/* 5. Copy/Paste Multi-Date Modal */}
      {showPasteModal && copiedSourceDate && (
        <div className="bg-white rounded-3xl border-2 border-emerald-200 p-5 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-extrabold text-sm flex items-center gap-2 text-emerald-900">
                <ClipboardPaste className="w-4 h-4 text-emerald-600" />
                {isAr
                  ? `لصق جدول يوم (${copiedSourceDate}) على أيام أخرى`
                  : `Paste (${copiedSourceDate}) Schedule to Target Days`}
              </h4>
              <p className="text-xs text-rose-900/60 mt-0.5">
                {isAr
                  ? 'اختاري غداً أو عدة أيام دفعة واحدة — أي حجز قائم لن يتم المساس به.'
                  : 'Pick tomorrow or multiple days — existing client bookings are automatically protected.'}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handlePasteConfirm([addDays(copiedSourceDate, 1)])}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                {isAr ? 'لصق سريع على غداً' : 'Quick Paste to Tomorrow'}
              </button>
              <button
                type="button"
                onClick={() => setShowPasteModal(false)}
                className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {pasteCandidateDates.map((iso) => {
              const { day, month } = formatDayMonth(iso, lang);
              const checked = pasteTargets.includes(iso);
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => togglePasteTarget(iso)}
                  className={`p-2.5 rounded-2xl border text-center transition cursor-pointer ${
                    checked
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-[#fdf8f7] border-rose-100 hover:bg-emerald-50 text-[#2a1f24]'
                  }`}
                >
                  <div className="text-[10px] font-bold opacity-80">{formatWeekdayShort(iso, lang)}</div>
                  <div className="text-sm font-extrabold">{day}</div>
                  <div className="text-[10px] opacity-75">{month}</div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={pasteTargets.length === 0}
              onClick={() => handlePasteConfirm(pasteTargets)}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-bold cursor-pointer"
            >
              {isAr
                ? `لصق على ${pasteTargets.length} يوم مختار`
                : `Paste to ${pasteTargets.length} Selected Day(s)`}
            </button>
          </div>
        </div>
      )}

      {/* 6. Full-Screen Day Schedule Grid */}
      <div className="bg-white rounded-3xl border border-rose-100 p-5 shadow-xs min-h-[52vh]">
        {loading ? (
          <div className="py-16 text-center text-sm text-rose-400 font-bold">
            {isAr ? 'جاري تحميل الجدول...' : 'Loading schedule...'}
          </div>
        ) : slots.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-400 flex items-center justify-center mx-auto">
              <Clock className="w-7 h-7" />
            </div>
            <h4 className="font-extrabold text-base">
              {isAr ? 'لا توجد مواعيد مضافة لهذا اليوم بعد' : 'No time partitions set for this day yet'}
            </h4>
            <p className="text-xs text-rose-900/60 max-w-md mx-auto">
              {isAr
                ? 'اضغطي على "تقسيم مواعيد اليوم تلقائياً" لتحديد بداية ونهاية اليوم ومدة كل جلسة (مثلاً 3 ساعات)، أو انسخي جدول يوم آخر.'
                : 'Click "Generate Day Partitions" to split your working hours (e.g., every 3h), or copy another day.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {slots.map((slot) => (
              <div
                key={slot.id}
                className={`p-5 rounded-2xl border-2 transition flex flex-col justify-between gap-4 ${
                  slot.isBooked
                    ? 'bg-rose-50/70 border-rose-300'
                    : slot.isOpen
                      ? 'bg-white border-emerald-200 hover:border-emerald-300'
                      : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-base font-extrabold text-[#2a1f24]">
                      <Clock className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>
                        {formatTime12h(slot.startTime, lang)} — {formatTime12h(slot.endTime, lang)}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-rose-900/45 mt-1" dir="ltr">
                      {slot.startTime} - {slot.endTime}
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                      slot.isBooked
                        ? 'bg-rose-600 text-white'
                        : slot.isOpen
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {slot.isBooked
                      ? isAr
                        ? 'محجوز'
                        : 'Booked'
                      : slot.isOpen
                        ? isAr
                          ? 'متاح للحجز'
                          : 'Open'
                        : isAr
                          ? 'مغلق'
                          : 'Closed'}
                  </span>
                </div>

                <div className="pt-3 border-t border-rose-100/80 flex items-center justify-between gap-2">
                  <span className="text-xs text-rose-900/55 font-semibold">
                    {slot.isBooked
                      ? isAr
                        ? 'مرتبط بحجز عميلة'
                        : 'Linked to client booking'
                      : isAr
                        ? 'جاهز للحجز (الخطوة 3)'
                        : 'Ready for booking (Step 3)'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={slot.isBooked}
                      onClick={() => handleToggleOpen(slot)}
                      title={slot.isOpen ? (isAr ? 'إغلاق الموعد' : 'Close slot') : isAr ? 'فتح الموعد' : 'Open slot'}
                      className="p-2 rounded-xl border border-rose-100 hover:bg-rose-50 text-rose-700 disabled:opacity-40 cursor-pointer"
                    >
                      {slot.isOpen ? <Lock className="w-4 h-4" /> : <LockOpen className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      disabled={slot.isBooked}
                      onClick={() => handleDeleteSlot(slot)}
                      title={isAr ? 'حذف الموعد' : 'Delete slot'}
                      className="p-2 rounded-xl border border-rose-100 hover:bg-rose-100 text-rose-600 disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
