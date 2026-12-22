using Aula.Api.Shared.Auth;
using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Features.Auth.Login;

public static class LoginEndpoint
{
    public static IEndpointRouteBuilder MapLogin(this IEndpointRouteBuilder app)
    {
        app.MapPost("/login", Handle)
            .WithName("Login")
            .WithTags("Auth")
            .WithSummary("Sign in with email and password")
            .AllowAnonymous()
            .RequireRateLimiting(AuthSetup.LoginRateLimitPolicy)
            .Produces<RejectionResponse>(StatusCodes.Status401Unauthorized)
            .Produces<RejectionResponse>(StatusCodes.Status429TooManyRequests);

        return app;
    }

    private static async Task<Results<NoContent, JsonHttpResult<RejectionResponse>>> Handle(
        LoginRequest request,
        AppDbContext db,
        HttpContext http,
        CancellationToken ct
    )
    {
        // Load
        var email = CredentialRules.NormalizeEmail(request.Email);
        var credential = await db
            .Students.AsNoTracking()
            .Where(student => student.Email == email)
            .Select(student => new Credential(student.Id, Role.Student, student.PasswordHash))
            .SingleOrDefaultAsync(ct)
            ?? await db
                .Admins.AsNoTracking()
                .Where(admin => admin.Email == email)
                .Select(admin => new Credential(admin.Id, Role.Admin, admin.PasswordHash))
                .SingleOrDefaultAsync(ct);

        // Validate
        var outcome = CredentialRules.Verify(credential, request.Password);

        // Reject
        if (outcome is not LoginOutcome.Authenticated authenticated)
        {
            return TypedResults.Json(
                new RejectionResponse(nameof(LoginOutcome.InvalidCredentials)),
                statusCode: StatusCodes.Status401Unauthorized
            );
        }

        // Commit
        await http.SignInAsync(
            SessionClaims.CreatePrincipal(authenticated.AccountId, authenticated.Role)
        );

        return TypedResults.NoContent();
    }
}
