using Microsoft.EntityFrameworkCore;
using NailsByMarioma.Application.Common.Interfaces;
using NailsByMarioma.Domain.Scheduling;

namespace NailsByMarioma.Infrastructure.Persistence.Repositories;

public sealed class WorkSlotRepository : IWorkSlotRepository
{
    private readonly AppDbContext _db;

    public WorkSlotRepository(AppDbContext db) => _db = db;

    public Task<WorkSlot?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        => _db.WorkSlots.FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

    public async Task<IReadOnlyList<WorkSlot>> GetByDateAsync(DateOnly date, CancellationToken cancellationToken = default)
        => await _db.WorkSlots
            .Where(s => s.Date == date)
            .OrderBy(s => s.StartTime)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<WorkSlot>> GetByDateRangeAsync(DateOnly from, DateOnly to, CancellationToken cancellationToken = default)
        => await _db.WorkSlots
            .Where(s => s.Date >= from && s.Date <= to)
            .OrderBy(s => s.Date)
            .ThenBy(s => s.StartTime)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<WorkSlot>> GetAvailableByDateAsync(DateOnly date, CancellationToken cancellationToken = default)
        => await _db.WorkSlots
            .Where(s => s.Date == date && s.IsOpen && s.ActiveAppointmentId == null)
            .OrderBy(s => s.StartTime)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<DateOnly>> GetDatesWithAvailableSlotsAsync(DateOnly from, DateOnly to, CancellationToken cancellationToken = default)
        => await _db.WorkSlots
            .Where(s => s.Date >= from && s.Date <= to && s.IsOpen && s.ActiveAppointmentId == null)
            .Select(s => s.Date)
            .Distinct()
            .OrderBy(d => d)
            .ToListAsync(cancellationToken);

    public Task AddAsync(WorkSlot slot, CancellationToken cancellationToken = default)
        => _db.WorkSlots.AddAsync(slot, cancellationToken).AsTask();

    public Task AddRangeAsync(IEnumerable<WorkSlot> slots, CancellationToken cancellationToken = default)
        => _db.WorkSlots.AddRangeAsync(slots, cancellationToken);

    public void Remove(WorkSlot slot) => _db.WorkSlots.Remove(slot);

    public void RemoveRange(IEnumerable<WorkSlot> slots) => _db.WorkSlots.RemoveRange(slots);
}
