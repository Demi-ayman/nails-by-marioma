using NailsByMarioma.Domain.Common;

namespace NailsByMarioma.Domain.Appointments;

public sealed class Appointment : AggregateRoot
{
    private readonly List<DesignImage> _designImages = [];

    public Guid WorkSlotId { get; private set; }
    public Guid ClientId { get; private set; }
    public AttendanceStatus AttendanceStatus { get; private set; }
    public PaymentInfo Payment { get; private set; } = null!;
    public string? ClientNotes { get; private set; }
    public string? AdminNotes { get; private set; }
    public IReadOnlyCollection<DesignImage> DesignImages => _designImages.AsReadOnly();

    private Appointment() { } // EF Core

    private Appointment(Guid workSlotId, Guid clientId, PaymentMethod preferredMethod, decimal? amount, string? clientNotes)
    {
        WorkSlotId = workSlotId;
        ClientId = clientId;
        AttendanceStatus = AttendanceStatus.Booked;
        Payment = new PaymentInfo(preferredMethod, amount);
        ClientNotes = clientNotes?.Trim();
    }

    public static Appointment Create(
        Guid workSlotId,
        Guid clientId,
        PaymentMethod preferredMethod,
        decimal? amount = null,
        string? clientNotes = null)
        => new(workSlotId, clientId, preferredMethod, amount, clientNotes);

    public void UpdateAttendanceStatus(AttendanceStatus newStatus)
    {
        if (!Enum.IsDefined(newStatus))
            throw new DomainException("حالة الحضور غير صالحة / Invalid attendance status.");

        AttendanceStatus = newStatus;
    }

    public void MarkPaid(PaymentMethod method, decimal? amount = null)
        => Payment = Payment.MarkAsPaid(method, amount);

    public void MarkUnpaid()
        => Payment = Payment.MarkAsUnpaid();

    public void UpdateAdminNotes(string? notes)
        => AdminNotes = notes?.Trim();

    public void AddDesignImage(string storagePath, string url, bool isPrimary)
    {
        if (_designImages.Count >= 4)
            throw new DomainException("الحد الأقصى للصور هو 4 صور / Maximum 4 design images allowed.");

        _designImages.Add(new DesignImage(Id, storagePath, url, isPrimary));
    }
}
