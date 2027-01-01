using System.Globalization;
using NailsByMarioma.Application.Common.Interfaces;
using NailsByMarioma.Domain.Common;
using NailsByMarioma.Domain.Scheduling;

namespace NailsByMarioma.Application.Scheduling;

public sealed class ScheduleService
{
    private readonly IWorkSlotRepository _slots;
    private readonly IUnitOfWork _unitOfWork;

    public ScheduleService(IWorkSlotRepository slots, IUnitOfWork unitOfWork)
    {
        _slots = slots;
        _unitOfWork = unitOfWork;
    }

    public async Task<Result<IReadOnlyList<WorkSlotAdminDto>>> GetAdminDaySlotsAsync(
        string dateText,
        CancellationToken ct = default)
    {
        if (!TryParseDate(dateText, out var date))
            return Result<IReadOnlyList<WorkSlotAdminDto>>.Failure("صيغة التاريخ غير صحيحة (yyyy-MM-dd) / Invalid date format.");

        var slots = await _slots.GetByDateAsync(date, ct);
        return Result<IReadOnlyList<WorkSlotAdminDto>>.Success(slots.Select(ToAdminDto).ToList());
    }

    public async Task<Result<IReadOnlyList<DaySummaryDto>>> GetRangeSummaryAsync(
        string fromText,
        string toText,
        CancellationToken ct = default)
    {
        if (!TryParseDate(fromText, out var from) || !TryParseDate(toText, out var to) || to < from)
            return Result<IReadOnlyList<DaySummaryDto>>.Failure("نطاق التواريخ غير صحيح / Invalid date range.");

        if (to.DayNumber - from.DayNumber > 62)
            return Result<IReadOnlyList<DaySummaryDto>>.Failure("الحد الأقصى للنطاق 62 يوماً / Maximum range is 62 days.");

        var allSlots = await _slots.GetByDateRangeAsync(from, to, ct);
        var byDate = allSlots.GroupBy(s => s.Date).ToDictionary(g => g.Key, g => g.ToList());

        var result = new List<DaySummaryDto>();
        for (var d = from; d <= to; d = d.AddDays(1))
        {
            if (byDate.TryGetValue(d, out var daySlots))
            {
                var booked = daySlots.Count(s => s.IsBooked);
                var open = daySlots.Count(s => s.IsOpen && !s.IsBooked);
                result.Add(new DaySummaryDto(FormatDate(d), daySlots.Count, open, booked));
            }
            else
            {
                result.Add(new DaySummaryDto(FormatDate(d), 0, 0, 0));
            }
        }

        return Result<IReadOnlyList<DaySummaryDto>>.Success(result);
    }

    public async Task<Result<IReadOnlyList<AvailableSlotDto>>> GetAvailableSlotsAsync(
        string dateText,
        CancellationToken ct = default)
    {
        if (!TryParseDate(dateText, out var date))
            return Result<IReadOnlyList<AvailableSlotDto>>.Failure("صيغة التاريخ غير صحيحة / Invalid date format.");

        var slots = await _slots.GetAvailableByDateAsync(date, ct);
        return Result<IReadOnlyList<AvailableSlotDto>>.Success(
            slots.Select(s => new AvailableSlotDto(
                s.Id,
                FormatDate(s.Date),
                FormatTime(s.StartTime),
                FormatTime(s.EndTime))).ToList());
    }

    public async Task<Result<IReadOnlyList<string>>> GetAvailableDatesAsync(
        string fromText,
        string toText,
        CancellationToken ct = default)
    {
        if (!TryParseDate(fromText, out var from) || !TryParseDate(toText, out var to) || to < from)
            return Result<IReadOnlyList<string>>.Failure("نطاق التواريخ غير صحيح / Invalid date range.");

        var dates = await _slots.GetDatesWithAvailableSlotsAsync(from, to, ct);
        return Result<IReadOnlyList<string>>.Success(dates.Select(FormatDate).ToList());
    }

    public async Task<Result<GenerateDaySlotsResult>> GenerateDaySlotsAsync(
        GenerateDaySlotsRequest request,
        CancellationToken ct = default)
    {
        if (!TryParseDate(request.Date, out var date))
            return Result<GenerateDaySlotsResult>.Failure("صيغة التاريخ غير صحيحة / Invalid date.");

        if (!TryParseTime(request.StartTime, out var startTime) || !TryParseTime(request.EndTime, out var endTime))
            return Result<GenerateDaySlotsResult>.Failure("صيغة الوقت غير صحيحة (HH:mm) / Invalid time format.");

        if (endTime <= startTime)
            return Result<GenerateDaySlotsResult>.Failure("وقت النهاية يجب أن يكون بعد وقت البداية / End time must be after start time.");

        if (request.SessionDurationMinutes is < 15 or > 720)
            return Result<GenerateDaySlotsResult>.Failure("مدة الجلسة يجب أن تكون بين 15 دقيقة و12 ساعة / Session duration must be between 15 and 720 minutes.");

        if (request.BreakMinutes is < 0 or > 240)
            return Result<GenerateDaySlotsResult>.Failure("مدة الاستراحة غير صحيحة / Break duration must be between 0 and 240 minutes.");

        var startMin = startTime.Hour * 60 + startTime.Minute;
        var endMin = endTime.Hour * 60 + endTime.Minute;

        var candidates = new List<(TimeOnly Start, TimeOnly End)>();
        var cursor = startMin;
        var lastSlotEnd = startMin;

        while (cursor + request.SessionDurationMinutes <= endMin)
        {
            var slotStart = new TimeOnly(cursor / 60, cursor % 60);
            var slotEndMin = cursor + request.SessionDurationMinutes;
            var slotEnd = new TimeOnly(slotEndMin / 60, slotEndMin % 60);
            candidates.Add((slotStart, slotEnd));
            lastSlotEnd = slotEndMin;
            cursor = slotEndMin + request.BreakMinutes;
        }

        if (candidates.Count == 0)
            return Result<GenerateDaySlotsResult>.Failure("الوقت المحدد أقصر من مدة الجلسة الواحدة / The time range is shorter than a single session.");

        var leftoverMinutes = endMin - lastSlotEnd;
        var existing = await _slots.GetByDateAsync(date, ct);

        var keptSlots = new List<WorkSlot>();
        if (request.ReplaceUnbooked)
        {
            var toDelete = existing.Where(s => !s.IsBooked).ToList();
            if (toDelete.Count > 0)
                _slots.RemoveRange(toDelete);

            keptSlots.AddRange(existing.Where(s => s.IsBooked));
        }
        else
        {
            keptSlots.AddRange(existing);
        }

        var toCreate = new List<WorkSlot>();
        var skipped = 0;

        foreach (var (s, e) in candidates)
        {
            if (keptSlots.Any(k => k.OverlapsWith(s, e)))
            {
                skipped++;
                continue;
            }

            var newSlot = WorkSlot.Create(date, s, e);
            toCreate.Add(newSlot);
            keptSlots.Add(newSlot);
        }

        if (toCreate.Count > 0)
            await _slots.AddRangeAsync(toCreate, ct);

        await _unitOfWork.SaveChangesAsync(ct);

        var updated = keptSlots.OrderBy(s => s.StartTime).Select(ToAdminDto).ToList();
        return Result<GenerateDaySlotsResult>.Success(
            new GenerateDaySlotsResult(updated, toCreate.Count, skipped, leftoverMinutes));
    }

    public async Task<Result<WorkSlotAdminDto>> AddSingleSlotAsync(
        CreateSingleSlotRequest request,
        CancellationToken ct = default)
    {
        if (!TryParseDate(request.Date, out var date))
            return Result<WorkSlotAdminDto>.Failure("صيغة التاريخ غير صحيحة / Invalid date.");

        if (!TryParseTime(request.StartTime, out var startTime) || !TryParseTime(request.EndTime, out var endTime))
            return Result<WorkSlotAdminDto>.Failure("صيغة الوقت غير صحيحة (HH:mm) / Invalid time format.");

        var existing = await _slots.GetByDateAsync(date, ct);
        if (existing.Any(s => s.OverlapsWith(startTime, endTime)))
            return Result<WorkSlotAdminDto>.Failure("هذا الوقت يتعارض مع معاد آخر في نفس اليوم / This slot overlaps with an existing slot.");

        var slot = WorkSlot.Create(date, startTime, endTime);
        await _slots.AddAsync(slot, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        return Result<WorkSlotAdminDto>.Success(ToAdminDto(slot));
    }

    public async Task<Result<WorkSlotAdminDto>> ToggleSlotOpenAsync(
        Guid slotId,
        bool isOpen,
        CancellationToken ct = default)
    {
        var slot = await _slots.GetByIdAsync(slotId, ct);
        if (slot is null)
            return Result<WorkSlotAdminDto>.Failure("الموعد غير موجود / Slot not found.");

        slot.SetOpen(isOpen);
        await _unitOfWork.SaveChangesAsync(ct);

        return Result<WorkSlotAdminDto>.Success(ToAdminDto(slot));
    }

    public async Task<Result> DeleteSlotAsync(Guid slotId, CancellationToken ct = default)
    {
        var slot = await _slots.GetByIdAsync(slotId, ct);
        if (slot is null)
            return Result.Failure("الموعد غير موجود / Slot not found.");

        if (slot.IsBooked)
            return Result.Failure("لا يمكن حذف موعد محجوز لعميلة / Cannot delete a booked slot.");

        _slots.Remove(slot);
        await _unitOfWork.SaveChangesAsync(ct);
        return Result.Success();
    }

    public async Task<Result<CopyDayScheduleResult>> CopyDayScheduleAsync(
        CopyDayScheduleRequest request,
        CancellationToken ct = default)
    {
        if (!TryParseDate(request.SourceDate, out var sourceDate))
            return Result<CopyDayScheduleResult>.Failure("تاريخ اليوم المصدر غير صحيح / Invalid source date.");

        if (request.TargetDates is null || request.TargetDates.Count == 0)
            return Result<CopyDayScheduleResult>.Failure("اختاري يوماً واحداً على الأقل للصق الجدول / Select at least one target date.");

        var targetDates = new List<DateOnly>();
        foreach (var dt in request.TargetDates.Distinct())
        {
            if (!TryParseDate(dt, out var parsed))
                return Result<CopyDayScheduleResult>.Failure($"تاريخ غير صحيح: {dt} / Invalid target date: {dt}");

            if (parsed != sourceDate)
                targetDates.Add(parsed);
        }

        if (targetDates.Count == 0)
            return Result<CopyDayScheduleResult>.Failure("اختاري يوماً مختلفاً عن اليوم المصدر / Choose at least one date different from the source date.");

        if (targetDates.Count > 31)
            return Result<CopyDayScheduleResult>.Failure("الحد الأقصى للنسخ في المرة الواحدة 31 يوماً / Maximum 31 target dates per copy.");

        var sourceSlots = await _slots.GetByDateAsync(sourceDate, ct);
        if (sourceSlots.Count == 0)
            return Result<CopyDayScheduleResult>.Failure("اليوم المصدر لا يحتوي على مواعيد لنسخها / Source day has no slots to copy.");

        var template = sourceSlots
            .OrderBy(s => s.StartTime)
            .Select(s => (s.StartTime, s.EndTime))
            .ToList();

        var totalCreated = 0;
        var totalSkipped = 0;

        foreach (var targetDate in targetDates)
        {
            var existing = await _slots.GetByDateAsync(targetDate, ct);
            var kept = new List<WorkSlot>();

            if (request.ReplaceUnbooked)
            {
                var unbooked = existing.Where(s => !s.IsBooked).ToList();
                if (unbooked.Count > 0)
                    _slots.RemoveRange(unbooked);

                kept.AddRange(existing.Where(s => s.IsBooked));
            }
            else
            {
                kept.AddRange(existing);
            }

            var newSlots = new List<WorkSlot>();
            foreach (var (s, e) in template)
            {
                if (kept.Any(k => k.OverlapsWith(s, e)))
                {
                    totalSkipped++;
                    continue;
                }

                var created = WorkSlot.Create(targetDate, s, e);
                newSlots.Add(created);
                kept.Add(created);
                totalCreated++;
            }

            if (newSlots.Count > 0)
                await _slots.AddRangeAsync(newSlots, ct);
        }

        await _unitOfWork.SaveChangesAsync(ct);

        return Result<CopyDayScheduleResult>.Success(
            new CopyDayScheduleResult(targetDates.Count, totalCreated, totalSkipped));
    }

    private static WorkSlotAdminDto ToAdminDto(WorkSlot s)
        => new(s.Id, FormatDate(s.Date), FormatTime(s.StartTime), FormatTime(s.EndTime), s.IsOpen, s.IsBooked, s.ActiveAppointmentId);

    private static bool TryParseDate(string value, out DateOnly date)
        => DateOnly.TryParseExact(value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out date);

    private static bool TryParseTime(string value, out TimeOnly time)
        => TimeOnly.TryParseExact(value, "HH:mm", CultureInfo.InvariantCulture, DateTimeStyles.None, out time);

    private static string FormatDate(DateOnly d) => d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
    private static string FormatTime(TimeOnly t) => t.ToString("HH:mm", CultureInfo.InvariantCulture);
}
