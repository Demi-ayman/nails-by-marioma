using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using NailsByMarioma.Application.Common.Interfaces;
using NailsByMarioma.Domain.Users;

namespace NailsByMarioma.Infrastructure.Persistence;

public static class DbInitializer
{
    public static async Task InitializeAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher>();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();

        await db.Database.EnsureCreatedAsync();

        var superAdminPhone = User.NormalizePhone(config["Seed:SuperAdminPhone"] ?? "01000000001");
        var superAdminPass = config["Seed:SuperAdminPassword"] ?? "Super@1234";

        if (!await db.Users.AnyAsync(u => u.PhoneNumber == superAdminPhone))
        {
            db.Users.Add(User.CreateSuperAdmin(
                "Super Admin (Developer)",
                superAdminPhone,
                hasher.Hash(superAdminPass)));
        }

        var mariomaPhone = User.NormalizePhone(config["Seed:AdminPhone"] ?? "01000000002");
        var mariomaPass = config["Seed:AdminPassword"] ?? "Marioma@1234";

        if (!await db.Users.AnyAsync(u => u.PhoneNumber == mariomaPhone))
        {
            db.Users.Add(User.CreateAdmin(
                "Marioma (Admin)",
                mariomaPhone,
                hasher.Hash(mariomaPass)));
        }

        await db.SaveChangesAsync();
    }
}
