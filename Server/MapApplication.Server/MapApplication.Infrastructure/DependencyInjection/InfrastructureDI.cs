using MapApplication.Application.Interfaces.Persistence;
using MapApplication.Infrastructure.Options;
using MapApplication.Infrastructure.Persistence.Repositories;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace MapApplication.Infrastructure.DependencyInjection
{
    public static class InfrastructureDI
    {
        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            services.Configure<JsonDbOptions>(configuration.GetSection("JsonDb"));

            services.AddSingleton(typeof(IRepository<>), typeof(JsonRepository<>));

            return services;
        }
    }
}
