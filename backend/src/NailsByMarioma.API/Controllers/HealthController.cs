using Microsoft.AspNetCore.Mvc;

namespace NailsByMarioma.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class HealthController : ControllerBase
{
    private readonly IConfiguration _config;

    public HealthController(IConfiguration config) => _config = config;

    [HttpGet]
    public IActionResult Get() => Ok(new
    {
        status = "healthy",
        app = "Nails by Marioma API",
        databaseProvider = _config["DatabaseProvider"] ?? "Sqlite",
        timestampUtc = DateTime.UtcNow
    });
}
