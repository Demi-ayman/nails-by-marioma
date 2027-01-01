using NailsByMarioma.Domain.Scheduling;

namespace NailsByMarioma.Application.Common.Interfaces;

public interface IWorkSlotRepository
{
    Task<WorkSlot?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<WorkSlot>> GetByDateAsync(DateOnly date, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<WorkSlot>> GetByDateRangeAsync(DateOnly from, DateOnly to, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<WorkSlot>> GetAvailableByDateAsync(DateOnly date, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<DateOnly>> GetDatesWithAvailableSlotsAsync(DateOnly from, DateOnly to, CancellationToken cancellationToken = default);
    Task AddAsync(WorkSlot slot, CancellationToken cancellationToken = default);
    Task AddRangeAsync(IEnumerable<WorkSlot> slots, CancellationToken cancellationToken = default);
    void Remove(WorkSlot slot);
    void RemoveRange(IEnumerable<WorkSlot> slots);
}
