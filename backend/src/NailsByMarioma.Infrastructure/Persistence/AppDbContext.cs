using Microsoft.EntityFrameworkCore;
using NailsByMarioma.Application.Common.Interfaces;
using NailsByMarioma.Domain.Appointments;
using NailsByMarioma.Domain.Scheduling;
using NailsByMarioma.Domain.Users;

namespace NailsByMarioma.Infrastructure.Persistence;

public sealed class AppDbContext : DbContext, IUnitOfWork
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<WorkSlot> WorkSlots => Set<WorkSlot>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public DbSet<DesignImage> DesignImages => Set<DesignImage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
        base.OnModelCreating(modelBuilder);
    }
}
