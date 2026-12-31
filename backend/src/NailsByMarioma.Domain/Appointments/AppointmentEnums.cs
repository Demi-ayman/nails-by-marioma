namespace NailsByMarioma.Domain.Appointments;

public enum AttendanceStatus
{
    Booked = 1,          // محجوز
    ArrivedAdmitted = 2, // وصلت / دخلت
    Completed = 3,       // مكتمل
    Absent = 4,          // غائبة
    Cancelled = 5        // ملغي
}

public enum PaymentStatus
{
    Unpaid = 1, // غير مدفوع
    Paid = 2    // مدفوع
}

public enum PaymentMethod
{
    Cash = 1,     // كاش
    InstaPay = 2, // إنستاباي
    Wallet = 3    // محفظة
}
