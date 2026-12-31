using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NailsByMarioma.Application.Auth;
using NailsByMarioma.Domain.Users;

namespace NailsByMarioma.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class UsersController : ControllerBase
{
    private readonly AuthService _authService;

    public UsersController(AuthService authService) => _authService = authService;

    [Authorize(Roles = "Admin,SuperAdmin")]
    [HttpGet("clients")]
    public async Task<IActionResult> GetClients(CancellationToken ct)
    {
        var clients = await _authService.GetUsersByRolesAsync([UserRole.Client], ct);
        return Ok(clients);
    }

    [Authorize(Roles = "Admin,SuperAdmin")]
    [HttpPost("clients")]
    public async Task<IActionResult> CreateClient([FromBody] CreateClientByAdminRequest request, CancellationToken ct)
    {
        var result = await _authService.CreateClientByAdminAsync(request, ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(new { error = result.Error });
    }

    [Authorize(Roles = "SuperAdmin")]
    [HttpGet("staff")]
    public async Task<IActionResult> GetStaff(CancellationToken ct)
    {
        var staff = await _authService.GetUsersByRolesAsync([UserRole.Admin, UserRole.SuperAdmin], ct);
        return Ok(staff);
    }

    [Authorize(Roles = "SuperAdmin")]
    [HttpPost("staff")]
    public async Task<IActionResult> CreateStaff([FromBody] CreateStaffUserRequest request, CancellationToken ct)
    {
        var result = await _authService.CreateStaffUserAsync(request, ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(new { error = result.Error });
    }
}
