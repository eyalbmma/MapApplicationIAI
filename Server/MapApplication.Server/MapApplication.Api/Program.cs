using MapApplication.Infrastructure.DependencyInjection;
using MapApplication.Application.Interfaces.Services;
using MapApplication.Application.Services;
using MapApplication.Api.Middleware;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ✅ מחבר את שכבת ה-JSON DB (Repository + Options)
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddScoped<IPolygonService, PolygonService>();
builder.Services.AddScoped<IObjectService, ObjectService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact", policy =>
        policy.WithOrigins("http://localhost:5174")
              .AllowAnyHeader()
              .AllowAnyMethod());
});
var app = builder.Build();
app.UseCors("AllowReact");


if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
