using NailsByMarioma.Domain.Common;

namespace NailsByMarioma.Domain.Scheduling;

public sealed class WorkSlot : AggregateRoot
{
    public DateOnly Date { get; private set; }
    public TimeOnly StartTime { get; private set; }
    public TimeOnly EndTime { get; private set; }
    public bool IsOpen { get; private set; } = true;
    public Guid? ActiveAppointmentId { get; private set; }

    public bool IsBooked => ActiveAppointmentId.HasValue;

    private WorkSlot() { } // EF Core

    private WorkSlot(DateOnly date, TimeOnly startTime, TimeOnly endTime)
    {
        if (endTime <= startTime)
            throw new DomainException("وقت النهاية يجب أن يكون بعد وقت البداية / End time must be after start time.");

        Date = date;
        StartTime = startTime;
        EndTime = endTime;
        IsOpen = true;
    }

    public static WorkSlot Create(DateOnly date, TimeOnly startTime, TimeOnly endTime)
        => new(date, startTime, endTime);

    public bool OverlapsWith(TimeOnly start, TimeOnly end)
        => StartTime < end && start < EndTime;

    public void Reserve(Guid appointmentId)
    {
        if (!IsOpen)
            throw new DomainException("هذا الموعد مغلق / This slot is closed.");

        if (IsBooked)
            throw new DomainException("هذا الموعد محجوز بالفعل / This slot is already booked.");

        ActiveAppointmentId = appointmentId;
    }

    public void Release()
    {
        ActiveAppointmentId = null;
    }

    public void SetOpen(bool isOpen)
    {
        if (!isOpen && IsBooked)
            throw new DomainException("لا يمكن إغلاق موعد محجوز / Cannot close a booked slot.");
        IsOpen = isOpen;
    }
}
