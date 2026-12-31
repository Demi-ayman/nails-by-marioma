using NailsByMarioma.Domain.Users;

namespace NailsByMarioma.Application.Auth;

public sealed record RegisterClientRequest(
    string FullName,
    string PhoneNumber,
    string Password);

public sealed record LoginRequest(
    string PhoneNumber,
    string Password);

public sealed record CreateStaffUserRequest(
    string FullName,
    string PhoneNumber,
    string Password,
    UserRole Role);

public sealed record CreateClientByAdminRequest(
    string FullName,
    string PhoneNumber,
    string? Password = null);

public sealed record UserSummaryDto(
    Guid Id,
    string FullName,
    string PhoneNumber,
    string Role,
    bool IsActive,
    DateTime CreatedAtUtc);

public sealed record AuthResponse(
    string AccessToken,
    UserSummaryDto User);
