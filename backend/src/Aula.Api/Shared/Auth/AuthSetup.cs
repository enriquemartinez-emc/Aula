using System.Security.Claims;
using System.Threading.RateLimiting;
using Aula.Api.Shared.Http;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;

namespace Aula.Api.Shared.Auth;

public static class AuthSetup
{
    public const string LoginRateLimitPolicy = "login";
    public const string StudentPolicy = "student";
    public const string AdminPolicy = "admin";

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
                    return context.Response.WriteAsJsonAsync(
                        new RejectionResponse(nameof(Forbidden))
                    );
                };

                // A cookie from before sessions had a role: end it, so its owner signs in again.
                options.Events.OnValidatePrincipal = async context =>
                {
                    if (context.Principal?.HasClaim(c => c.Type == ClaimTypes.Role) != true)
                    {
                        context.RejectPrincipal();
                        await context.HttpContext.SignOutAsync();
                    }
                };
            });

        services
            .AddAuthorizationBuilder()
            .AddPolicy(StudentPolicy, policy => policy.RequireRole(nameof(Role.Student)))
            .AddPolicy(AdminPolicy, policy => policy.RequireRole(nameof(Role.Admin)));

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

    /// <summary>Requires a signed-in account, of either role.</summary>
    public static TBuilder RequireSession<TBuilder>(this TBuilder builder)
        where TBuilder : IEndpointConventionBuilder =>
        builder.RequireAuthorization().Rejects(StatusCodes.Status401Unauthorized);

    public static TBuilder RequireStudent<TBuilder>(this TBuilder builder)
        where TBuilder : IEndpointConventionBuilder => builder.RequireRole(StudentPolicy);

    public static TBuilder RequireAdmin<TBuilder>(this TBuilder builder)
        where TBuilder : IEndpointConventionBuilder => builder.RequireRole(AdminPolicy);

    private static TBuilder RequireRole<TBuilder>(this TBuilder builder, string policy)
        where TBuilder : IEndpointConventionBuilder =>
        builder
            .RequireAuthorization(policy)
            .Rejects(StatusCodes.Status401Unauthorized)
            .Rejects(StatusCodes.Status403Forbidden);

    // Documents an answer the authorization middleware gives before the endpoint runs.
    private static TBuilder Rejects<TBuilder>(this TBuilder builder, int statusCode)
        where TBuilder : IEndpointConventionBuilder =>
        builder.WithMetadata(
            new ProducesResponseTypeMetadata(
                statusCode,
                typeof(RejectionResponse),
                ["application/json"]
            )
        );
}
