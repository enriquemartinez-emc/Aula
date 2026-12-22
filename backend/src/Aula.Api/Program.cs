using System.Text.Json.Serialization;
using Aula.Api.Features.ChangeSection;
using Aula.Api.Features.ConfirmEnrollment;
using Aula.Api.Features.DropCourse;
using Aula.Api.Features.GetCurrentStudent;
using Aula.Api.Features.GetEligibleCourses;
using Aula.Api.Features.Login;
using Aula.Api.Features.Logout;
using Aula.Api.Shared.Auth;
using Aula.Api.Shared.Persistence;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// Add service defaults & Aspire client integrations.
builder.AddServiceDefaults();

// Retries off: they forbid queries inside a hand-opened transaction, which the enrollment writes need.
builder.AddNpgsqlDbContext<AppDbContext>("aula", settings => settings.DisableRetry = true);

// Add services to the container.
builder.Services.AddProblemDetails();
builder.Services.AddCookieSessions();
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
    // Keeps the OpenAPI schema as plain integers (no "number or string" unions in the generated client).
    options.SerializerOptions.NumberHandling = JsonNumberHandling.Strict;
    // A body missing courseIds (or sending null) is a 400, not a NullReferenceException.
    options.SerializerOptions.RespectNullableAnnotations = true;
    options.SerializerOptions.RespectRequiredConstructorParameters = true;
});

// Development throws on a bad request body (and the handler turns it into a 500); production returns 400.
// Same behavior everywhere.
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = false);

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
app.UseExceptionHandler();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

// Development always prepares its database. Anywhere else it has to be asked for: seeding creates an
// account with a public password.
if (app.Environment.IsDevelopment() || app.Configuration.GetValue<bool>("Database:SeedDemoData"))
{
    await app.InitializeDatabaseAsync();
}

app.MapLogin();
app.MapLogout();
app.MapGetCurrentStudent();
app.MapGetEligibleCourses();
app.MapConfirmEnrollment();
app.MapChangeSection();
app.MapDropCourse();

app.MapDefaultEndpoints();

app.UseFileServer();

// The frontend routes on the client, so reloading one of its pages must still get index.html.
// An unknown API path stays a 404 instead of getting that page.
app.MapFallback("/api/{**path}", () => TypedResults.NotFound());
app.MapFallbackToFile("index.html");

app.Run();
