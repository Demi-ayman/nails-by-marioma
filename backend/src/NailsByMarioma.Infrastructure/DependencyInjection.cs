using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using NailsByMarioma.Application.Common.Interfaces;
using NailsByMarioma.Infrastructure.Identity;
using NailsByMarioma.Infrastructure.Persistence;
using NailsByMarioma.Infrastructure.Persistence.Repositories;

namespace NailsByMarioma.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var provider = configuration["DatabaseProvider"] ?? "Sqlite";
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? "Data Source=nails_by_marioma.db";

        services.AddDbContext<AppDbContext>(options =>
        {
            if (provider.Equals("PostgreSQL", StringComparison.OrdinalIgnoreCase))
            {
                options.UseNpgsql(connectionString);
            }
            else
            {
                options.UseSqlite(connectionString);
            }
        });

        services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<AppDbContext>());
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IWorkSlotRepository, WorkSlotRepository>();

        var jwtSection = configuration.GetSection(JwtOptions.SectionName);
        services.Configure<JwtOptions>(opts =>
        {
            opts.Secret = jwtSection["Secret"] ?? string.Empty;
            opts.Issuer = jwtSection["Issuer"] ?? "NailsByMarioma";
            opts.Audience = jwtSection["Audience"] ?? "NailsByMariomaClient";
            if (int.TryParse(jwtSection["ExpiryDays"], out var days))
            {
                opts.ExpiryDays = days;
            }
        });
        services.AddSingleton<IPasswordHasher, BcryptPasswordHasher>();
        services.AddSingleton<IJwtTokenGenerator, JwtTokenGenerator>();

        return services;
    }
}
