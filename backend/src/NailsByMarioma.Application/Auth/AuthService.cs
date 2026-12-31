using NailsByMarioma.Application.Common.Interfaces;
using NailsByMarioma.Domain.Common;
using NailsByMarioma.Domain.Users;

namespace NailsByMarioma.Application.Auth;

public sealed class AuthService
{
    private readonly IUserRepository _users;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenGenerator _jwtTokenGenerator;

    public AuthService(
        IUserRepository users,
        IUnitOfWork unitOfWork,
        IPasswordHasher passwordHasher,
        IJwtTokenGenerator jwtTokenGenerator)
    {
        _users = users;
        _unitOfWork = unitOfWork;
        _passwordHasher = passwordHasher;
        _jwtTokenGenerator = jwtTokenGenerator;
    }

    public async Task<Result<AuthResponse>> RegisterClientAsync(
        RegisterClientRequest request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 4)
            return Result<AuthResponse>.Failure("كلمة المرور يجب أن تكون 4 أحرف على الأقل / Password must be at least 4 characters.");

        var normalizedPhone = User.NormalizePhone(request.PhoneNumber);
        if (await _users.ExistsByPhoneAsync(normalizedPhone, cancellationToken))
            return Result<AuthResponse>.Failure("رقم الواتساب مسجل بالفعل، يمكنك تسجيل الدخول / This WhatsApp number is already registered.");

        var user = User.CreateClient(
            request.FullName,
            normalizedPhone,
            _passwordHasher.Hash(request.Password));

        await _users.AddAsync(user, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<AuthResponse>.Success(ToAuthResponse(user));
    }

    public async Task<Result<AuthResponse>> LoginAsync(
        LoginRequest request,
        CancellationToken cancellationToken = default)
    {
        var normalizedPhone = User.NormalizePhone(request.PhoneNumber);
        var user = await _users.GetByPhoneAsync(normalizedPhone, cancellationToken);

        if (user is null || !_passwordHasher.Verify(request.Password, user.PasswordHash))
            return Result<AuthResponse>.Failure("رقم الهاتف أو كلمة المرور غير صحيحة / Invalid phone number or password.");

        if (!user.IsActive)
            return Result<AuthResponse>.Failure("هذا الحساب موقوف حالياً / This account is deactivated.");

        return Result<AuthResponse>.Success(ToAuthResponse(user));
    }

    public async Task<Result<UserSummaryDto>> CreateStaffUserAsync(
        CreateStaffUserRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.Role is not (UserRole.Admin or UserRole.SuperAdmin))
            return Result<UserSummaryDto>.Failure("يمكن إضافة Admin أو SuperAdmin فقط / Only Admin or SuperAdmin roles are allowed.");

        if (string.IsNullOrWhiteSpace(request.Password) || request.Password.Length < 6)
            return Result<UserSummaryDto>.Failure("كلمة المرور يجب أن تكون 6 أحرف على الأقل / Password must be at least 6 characters.");

        var normalizedPhone = User.NormalizePhone(request.PhoneNumber);
        if (await _users.ExistsByPhoneAsync(normalizedPhone, cancellationToken))
            return Result<UserSummaryDto>.Failure("رقم الهاتف مسجل بالفعل / Phone number is already registered.");

        var hash = _passwordHasher.Hash(request.Password);
        var user = request.Role == UserRole.SuperAdmin
            ? User.CreateSuperAdmin(request.FullName, normalizedPhone, hash)
            : User.CreateAdmin(request.FullName, normalizedPhone, hash);

        await _users.AddAsync(user, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<UserSummaryDto>.Success(ToSummary(user));
    }

    public async Task<Result<UserSummaryDto>> CreateClientByAdminAsync(
        CreateClientByAdminRequest request,
        CancellationToken cancellationToken = default)
    {
        var normalizedPhone = User.NormalizePhone(request.PhoneNumber);
        if (await _users.ExistsByPhoneAsync(normalizedPhone, cancellationToken))
            return Result<UserSummaryDto>.Failure("العميلة مسجلة بالفعل بهذا الرقم / A client with this WhatsApp number already exists.");

        var rawPassword = string.IsNullOrWhiteSpace(request.Password)
            ? normalizedPhone[^Math.Min(6, normalizedPhone.Length)..]
            : request.Password;

        var user = User.CreateClient(
            request.FullName,
            normalizedPhone,
            _passwordHasher.Hash(rawPassword));

        await _users.AddAsync(user, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Result<UserSummaryDto>.Success(ToSummary(user));
    }

    public async Task<IReadOnlyList<UserSummaryDto>> GetUsersByRolesAsync(
        IEnumerable<UserRole> roles,
        CancellationToken cancellationToken = default)
    {
        var users = await _users.GetByRolesAsync(roles, cancellationToken);
        return users.Select(ToSummary).ToList();
    }

    public async Task<UserSummaryDto?> GetCurrentUserAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var user = await _users.GetByIdAsync(userId, cancellationToken);
        return user is null ? null : ToSummary(user);
    }

    private AuthResponse ToAuthResponse(User user)
        => new(_jwtTokenGenerator.GenerateToken(user), ToSummary(user));

    private static UserSummaryDto ToSummary(User user)
        => new(user.Id, user.FullName, user.PhoneNumber, user.Role.ToString(), user.IsActive, user.CreatedAtUtc);
}
