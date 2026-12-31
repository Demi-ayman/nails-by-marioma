using Microsoft.EntityFrameworkCore;
using NailsByMarioma.Application.Common.Interfaces;
using NailsByMarioma.Domain.Users;

namespace NailsByMarioma.Infrastructure.Persistence.Repositories;

public sealed class UserRepository : IUserRepository
{
    private readonly AppDbContext _db;

    public UserRepository(AppDbContext db) => _db = db;

    public Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        => _db.Users.FirstOrDefaultAsync(u => u.Id == id, cancellationToken);

    public Task<User?> GetByPhoneAsync(string normalizedPhone, CancellationToken cancellationToken = default)
        => _db.Users.FirstOrDefaultAsync(u => u.PhoneNumber == normalizedPhone, cancellationToken);

    public Task<bool> ExistsByPhoneAsync(string normalizedPhone, CancellationToken cancellationToken = default)
        => _db.Users.AnyAsync(u => u.PhoneNumber == normalizedPhone, cancellationToken);

    public async Task<IReadOnlyList<User>> GetByRolesAsync(IEnumerable<UserRole> roles, CancellationToken cancellationToken = default)
    {
        var roleList = roles.ToList();
        return await _db.Users
            .Where(u => roleList.Contains(u.Role))
            .OrderByDescending(u => u.CreatedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public Task AddAsync(User user, CancellationToken cancellationToken = default)
        => _db.Users.AddAsync(user, cancellationToken).AsTask();
}
