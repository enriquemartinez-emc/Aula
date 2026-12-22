using System.Threading.RateLimiting;
using Aula.Api.Shared.Http;
using Microsoft.AspNetCore.Authentication.Cookies;

namespace Aula.Api.Shared.Auth;

public static class AuthSetup
{
    public const string LoginRateLimitPolicy = "login";

    /// <summary>Cookie sessions for the same-origin SPA: no tokens reach JavaScript.</summary>
    public static WebApplicationBuilder AddCookieSessions(this WebApplicationBuilder builder)
    {
        var services = builder.Services;

        services
            .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
            .AddCookie(options =>
            {
                options.Cookie.Name = "aula.session";
                options.Cookie.HttpOnly = true;
                options.Cookie.SameSite = SameSiteMode.Strict;
                options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
                options.ExpireTimeSpan = TimeSpan.FromHours(8);
                options.SlidingExpiration = true;

                // An API answers with a status, never with a redirect to a login page.
                options.Events.OnRedirectToLogin = context =>
                {
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    return context.Response.WriteAsJsonAsync(
                        new RejectionResponse(nameof(NotAuthenticated))
                    );
                };
                options.Events.OnRedirectToAccessDenied = context =>
                {
                    context.Response.StatusCode = StatusCodes.Status403Forbidden;
                    return Task.CompletedTask;
                };
            });

        services.AddAuthorization();

        var loginAttempts = builder.Configuration.GetValue("Auth:LoginAttemptsPerMinute", 10);

        services.AddRateLimiter(options =>
        {
            options.AddPolicy(LoginRateLimitPolicy, context =>
                RateLimitPartition.GetFixedWindowLimiter(
                    context.Connection.RemoteIpAddress?.ToString() ?? string.Empty,
                    _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = loginAttempts,
                        Window = TimeSpan.FromMinutes(1),
                    }
                )
            );
            options.OnRejected = async (context, ct) =>
            {
                context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
                await context.HttpContext.Response.WriteAsJsonAsync(
                    new RejectionResponse(nameof(TooManyAttempts)),
                    ct
                );
            };
        });

        return builder;
    }

    /// <summary>Reads the session on each request. The rate limiter guards login.</summary>
    public static WebApplication UseCookieSessions(this WebApplication app)
    {
        app.UseRateLimiter();
        app.UseAuthentication();
        app.UseAuthorization();

        return app;
    }

    /// <summary>Requires a signed-in student and documents the 401 that comes otherwise.</summary>
    public static TBuilder RequireSession<TBuilder>(this TBuilder builder)
        where TBuilder : IEndpointConventionBuilder =>
        builder
            .RequireAuthorization()
            .WithMetadata(
                new ProducesResponseTypeMetadata(
                    StatusCodes.Status401Unauthorized,
                    typeof(RejectionResponse),
                    ["application/json"]
                )
            );
}
