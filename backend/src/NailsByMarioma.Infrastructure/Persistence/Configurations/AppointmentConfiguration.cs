using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using NailsByMarioma.Domain.Appointments;
using NailsByMarioma.Domain.Scheduling;
using NailsByMarioma.Domain.Users;

namespace NailsByMarioma.Infrastructure.Persistence.Configurations;

public sealed class AppointmentConfiguration : IEntityTypeConfiguration<Appointment>
{
    public void Configure(EntityTypeBuilder<Appointment> builder)
    {
        builder.ToTable("appointments");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.AttendanceStatus).HasConversion<int>().IsRequired();
        builder.Property(x => x.ClientNotes).HasMaxLength(1000);
        builder.Property(x => x.AdminNotes).HasMaxLength(1000);
        builder.Property(x => x.CreatedAtUtc).IsRequired();

        builder.OwnsOne(x => x.Payment, payment =>
        {
            payment.Property(p => p.Status).HasColumnName("payment_status").HasConversion<int>().IsRequired();
            payment.Property(p => p.PreferredMethod).HasColumnName("preferred_payment_method").HasConversion<int>().IsRequired();
            payment.Property(p => p.PaidMethod).HasColumnName("paid_payment_method").HasConversion<int?>();
            payment.Property(p => p.Amount).HasColumnName("payment_amount").HasPrecision(10, 2);
            payment.Property(p => p.PaidAtUtc).HasColumnName("paid_at_utc");
        });

        builder.HasOne<WorkSlot>()
            .WithMany()
            .HasForeignKey(x => x.WorkSlotId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<User>()
            .WithMany()
            .HasForeignKey(x => x.ClientId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(x => x.DesignImages)
            .WithOne()
            .HasForeignKey(i => i.AppointmentId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public sealed class DesignImageConfiguration : IEntityTypeConfiguration<DesignImage>
{
    public void Configure(EntityTypeBuilder<DesignImage> builder)
    {
        builder.ToTable("design_images");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.StoragePath).IsRequired().HasMaxLength(500);
        builder.Property(x => x.Url).IsRequired().HasMaxLength(1000);
        builder.Property(x => x.IsPrimary).IsRequired();
        builder.Property(x => x.UploadedAtUtc).IsRequired();
    }
}
