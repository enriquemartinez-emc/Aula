using Aula.Api.Features;
using Aula.Api.Shared.Auth;
using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;

var builder = WebApplication.CreateBuilder(args);

// Services, one concern per line.
builder.AddServiceDefaults();
builder.AddPersistence();
builder.AddHttpApi();
builder.AddCookieSessions();

var app = builder.Build();

// Pipeline. The order matters: errors first, then who is calling, then the endpoints.
app.UseExceptionHandler();
app.UseCookieSessions();

await app.PrepareDatabaseAsync();

// Endpoints.
app.MapApiDocs();
app.MapApiEndpoints();
app.MapDefaultEndpoints();
app.MapFrontend();

await app.RunAsync();
