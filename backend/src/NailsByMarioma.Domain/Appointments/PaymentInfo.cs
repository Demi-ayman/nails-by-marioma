using NailsByMarioma.Domain.Common;

namespace NailsByMarioma.Domain.Appointments;

public sealed class PaymentInfo
{
    public PaymentStatus Status { get; private set; }
    public PaymentMethod PreferredMethod { get; private set; }
    public PaymentMethod? PaidMethod { get; private set; }
    public decimal? Amount { get; private set; }
    public DateTime? PaidAtUtc { get; private set; }

    private PaymentInfo() { } // EF Core

    public PaymentInfo(PaymentMethod preferredMethod, decimal? amount = null)
    {
        if (amount is < 0)
            throw new DomainException("المبلغ لا يمكن أن يكون سالباً / Amount cannot be negative.");

        Status = PaymentStatus.Unpaid;
        PreferredMethod = preferredMethod;
        Amount = amount;
    }

    public PaymentInfo MarkAsPaid(PaymentMethod method, decimal? amount = null)
    {
        if (!Enum.IsDefined(method))
            throw new DomainException("يجب اختيار طريقة الدفع (كاش / إنستاباي / محفظة) / Payment method is required.");

        if (amount is < 0)
            throw new DomainException("المبلغ لا يمكن أن يكون سالباً / Amount cannot be negative.");

        return new PaymentInfo
        {
            Status = PaymentStatus.Paid,
            PreferredMethod = PreferredMethod,
            PaidMethod = method,
            Amount = amount ?? Amount,
            PaidAtUtc = DateTime.UtcNow
        };
    }

    public PaymentInfo MarkAsUnpaid()
    {
        return new PaymentInfo
        {
            Status = PaymentStatus.Unpaid,
            PreferredMethod = PreferredMethod,
            PaidMethod = null,
            Amount = Amount,
            PaidAtUtc = null
        };
    }
}
