using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using NailsByMarioma.Application.Scheduling;

namespace NailsByMarioma.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class ScheduleController : ControllerBase
{
    private readonly ScheduleService _schedule;

    public ScheduleController(ScheduleService schedule) => _schedule = schedule;

    [Authorize(Roles = "Admin,SuperAdmin")]
    [HttpGet("day")]
    public async Task<IActionResult> GetAdminDay([FromQuery] string date, CancellationToken ct)
    {
        var result = await _schedule.GetAdminDaySlotsAsync(date, ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(new { error = result.Error });
    }

    [Authorize(Roles = "Admin,SuperAdmin")]
    [HttpGet("summary")]
    public async Task<IActionResult> GetRangeSummary([FromQuery] string from, [FromQuery] string to, CancellationToken ct)
    {
        var result = await _schedule.GetRangeSummaryAsync(from, to, ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(new { error = result.Error });
    }

    [Authorize(Roles = "Admin,SuperAdmin")]
    [HttpPost("generate")]
    public async Task<IActionResult> GenerateDay([FromBody] GenerateDaySlotsRequest request, CancellationToken ct)
    {
        var result = await _schedule.GenerateDaySlotsAsync(request, ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(new { error = result.Error });
    }

    [Authorize(Roles = "Admin,SuperAdmin")]
    [HttpPost("slots")]
    public async Task<IActionResult> AddSlot([FromBody] CreateSingleSlotRequest request, CancellationToken ct)
    {
        var result = await _schedule.AddSingleSlotAsync(request, ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(new { error = result.Error });
    }

    [Authorize(Roles = "Admin,SuperAdmin")]
    [HttpPatch("slots/{id:guid}")]
    public async Task<IActionResult> ToggleSlot(Guid id, [FromBody] ToggleSlotOpenRequest request, CancellationToken ct)
    {
        var result = await _schedule.ToggleSlotOpenAsync(id, request.IsOpen, ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(new { error = result.Error });
    }

    [Authorize(Roles = "Admin,SuperAdmin")]
    [HttpDelete("slots/{id:guid}")]
    public async Task<IActionResult> DeleteSlot(Guid id, CancellationToken ct)
    {
        var result = await _schedule.DeleteSlotAsync(id, ct);
        return result.IsSuccess ? NoContent() : BadRequest(new { error = result.Error });
    }

    [Authorize(Roles = "Admin,SuperAdmin")]
    [HttpPost("copy")]
    public async Task<IActionResult> CopyDay([FromBody] CopyDayScheduleRequest request, CancellationToken ct)
    {
        var result = await _schedule.CopyDayScheduleAsync(request, ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(new { error = result.Error });
    }

    [HttpGet("available")]
    public async Task<IActionResult> GetAvailable([FromQuery] string date, CancellationToken ct)
    {
        var result = await _schedule.GetAvailableSlotsAsync(date, ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(new { error = result.Error });
    }

    [HttpGet("available-dates")]
    public async Task<IActionResult> GetAvailableDates([FromQuery] string from, [FromQuery] string to, CancellationToken ct)
    {
        var result = await _schedule.GetAvailableDatesAsync(from, to, ct);
        return result.IsSuccess ? Ok(result.Value) : BadRequest(new { error = result.Error });
    }
}
