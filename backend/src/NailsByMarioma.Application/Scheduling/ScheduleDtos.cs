namespace NailsByMarioma.Application.Scheduling;

public sealed record WorkSlotAdminDto(
    Guid Id,
    string Date,
    string StartTime,
    string EndTime,
    bool IsOpen,
    bool IsBooked,
    Guid? ActiveAppointmentId);

public sealed record AvailableSlotDto(
    Guid Id,
    string Date,
    string StartTime,
    string EndTime);

public sealed record DaySummaryDto(
    string Date,
    int TotalSlots,
    int OpenSlots,
    int BookedSlots);

public sealed record GenerateDaySlotsRequest(
    string Date,
    string StartTime,
    string EndTime,
    int SessionDurationMinutes,
    int BreakMinutes = 0,
    bool ReplaceUnbooked = true);

public sealed record GenerateDaySlotsResult(
    IReadOnlyList<WorkSlotAdminDto> Slots,
    int CreatedCount,
    int SkippedDueToExisting,
    int LeftoverMinutes);

public sealed record CreateSingleSlotRequest(
    string Date,
    string StartTime,
    string EndTime);

public sealed record ToggleSlotOpenRequest(bool IsOpen);

public sealed record CopyDayScheduleRequest(
    string SourceDate,
    List<string> TargetDates,
    bool ReplaceUnbooked = true);

public sealed record CopyDayScheduleResult(
    int TargetDatesProcessed,
    int TotalSlotsCreated,
    int SkippedOverlaps);
