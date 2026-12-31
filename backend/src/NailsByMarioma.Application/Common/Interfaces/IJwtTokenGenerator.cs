using NailsByMarioma.Domain.Users;

namespace NailsByMarioma.Application.Common.Interfaces;

public interface IJwtTokenGenerator
{
    string GenerateToken(User user);
}
