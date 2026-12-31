using NailsByMarioma.Domain.Common;

namespace NailsByMarioma.Domain.Appointments;

public sealed class DesignImage : Entity
{
    public Guid AppointmentId { get; private set; }
    public string StoragePath { get; private set; } = string.Empty;
    public string Url { get; private set; } = string.Empty;
    public bool IsPrimary { get; private set; }
    public DateTime UploadedAtUtc { get; private set; } = DateTime.UtcNow;

    private DesignImage() { } // EF Core

    internal DesignImage(Guid appointmentId, string storagePath, string url, bool isPrimary)
    {
        if (string.IsNullOrWhiteSpace(url))
            throw new DomainException("رابط الصورة مطلوب / Image URL is required.");

        AppointmentId = appointmentId;
        StoragePath = storagePath;
        Url = url;
        IsPrimary = isPrimary;
    }
}
