using NailsByMarioma.Application.Auth;
using NailsByMarioma.Application.Scheduling;

namespace NailsByMarioma.Application;

public static class DependencyInjection
{
    public static void AddApplicationServices(Action<Type> registerScoped)
    {
        registerScoped(typeof(AuthService));
        registerScoped(typeof(ScheduleService));
    }
}
