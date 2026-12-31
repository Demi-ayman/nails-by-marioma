using NailsByMarioma.Domain.Common;

namespace NailsByMarioma.Domain.Users;

public sealed class User : AggregateRoot
{
    public string FullName { get; private set; } = string.Empty;
    public string PhoneNumber { get; private set; } = string.Empty;
    public string PasswordHash { get; private set; } = string.Empty;
    public UserRole Role { get; private set; }
    public bool IsActive { get; private set; } = true;

    private User() { } // EF Core

    private User(string fullName, string phoneNumber, string passwordHash, UserRole role)
    {
        if (string.IsNullOrWhiteSpace(fullName))
            throw new DomainException("الاسم مطلوب / Full name is required.");

        var normalizedPhone = NormalizePhone(phoneNumber);
        if (string.IsNullOrWhiteSpace(normalizedPhone) || normalizedPhone.Length < 10)
            throw new DomainException("رقم الواتساب غير صحيح / Invalid WhatsApp phone number.");

        if (string.IsNullOrWhiteSpace(passwordHash))
            throw new DomainException("كلمة المرور مطلوبة / Password is required.");

        FullName = fullName.Trim();
        PhoneNumber = normalizedPhone;
        PasswordHash = passwordHash;
        Role = role;
        IsActive = true;
    }

    public static User CreateClient(string fullName, string phoneNumber, string passwordHash)
        => new(fullName, phoneNumber, passwordHash, UserRole.Client);

    public static User CreateAdmin(string fullName, string phoneNumber, string passwordHash)
        => new(fullName, phoneNumber, passwordHash, UserRole.Admin);

    public static User CreateSuperAdmin(string fullName, string phoneNumber, string passwordHash)
        => new(fullName, phoneNumber, passwordHash, UserRole.SuperAdmin);

    public void UpdateName(string fullName)
    {
        if (string.IsNullOrWhiteSpace(fullName))
            throw new DomainException("الاسم مطلوب / Full name is required.");
        FullName = fullName.Trim();
    }

    public void SetActive(bool isActive) => IsActive = isActive;

    public static string NormalizePhone(string raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return string.Empty;
        var digits = new string(raw.Where(char.IsDigit).ToArray());

        // Auto-normalize Egyptian local mobile numbers (01xxxxxxxxx -> 201xxxxxxxxx)
        if (digits.Length == 11 && digits.StartsWith("01"))
            return "2" + digits;

        return digits;
    }
}
