using NailsByMarioma.Domain.Users;

namespace NailsByMarioma.Application.Common.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<User?> GetByPhoneAsync(string normalizedPhone, CancellationToken cancellationToken = default);
    Task<bool> ExistsByPhoneAsync(string normalizedPhone, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<User>> GetByRolesAsync(IEnumerable<UserRole> roles, CancellationToken cancellationToken = default);
    Task AddAsync(User user, CancellationToken cancellationToken = default);
}
