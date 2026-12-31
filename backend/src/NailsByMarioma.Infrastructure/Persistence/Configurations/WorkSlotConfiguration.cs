using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using NailsByMarioma.Domain.Scheduling;

namespace NailsByMarioma.Infrastructure.Persistence.Configurations;

public sealed class WorkSlotConfiguration : IEntityTypeConfiguration<WorkSlot>
{
    public void Configure(EntityTypeBuilder<WorkSlot> builder)
    {
        builder.ToTable("work_slots");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Date).IsRequired();
        builder.Property(x => x.StartTime).IsRequired();
        builder.Property(x => x.EndTime).IsRequired();
        builder.Property(x => x.IsOpen).IsRequired();
        builder.Property(x => x.ActiveAppointmentId);
        builder.Property(x => x.CreatedAtUtc).IsRequired();

        builder.HasIndex(x => new { x.Date, x.StartTime }).IsUnique();
        builder.HasIndex(x => x.ActiveAppointmentId).IsUnique();
    }
}
