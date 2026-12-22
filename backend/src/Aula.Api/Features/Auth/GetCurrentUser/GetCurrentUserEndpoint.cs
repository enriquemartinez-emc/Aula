using System.Diagnostics;
using System.Security.Claims;
using Aula.Api.Shared.Auth;
using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Features.Auth.GetCurrentUser;

public static class GetCurrentUserEndpoint
{
    public static IEndpointRouteBuilder MapGetCurrentUser(this IEndpointRouteBuilder app)
    {
        app.MapGet("/me", Handle)
            .WithName("GetCurrentUser")
            .WithTags("Auth")
            .WithSummary("The signed-in student or admin")
            .RequireSession();

        return app;
    }

    private static async Task<
        Results<Ok<GetCurrentUserResponse>, JsonHttpResult<RejectionResponse>>
    > Handle(ClaimsPrincipal user, AppDbContext db, HttpContext http, CancellationToken ct)
    {
        var accountId = user.GetAccountId();
        var current = user.GetRole() switch
        {
            Role.Student => await db
                .Students.AsNoTracking()
                .Where(s => s.Id == accountId)
                .Select(s => new GetCurrentUserResponse(
                    s.Id,
                    s.Name,
                    s.Email,
                    Role.Student,
                    s.CurrentSemester
                ))
                .SingleOrDefaultAsync(ct),
            Role.Admin => await db
                .Admins.AsNoTracking()
                .Where(a => a.Id == accountId)
                .Select(a => new GetCurrentUserResponse(a.Id, a.Name, a.Email, Role.Admin, null))
                .SingleOrDefaultAsync(ct),
            _ => throw new UnreachableException(),
        };

        if (current is null)
        {
            // The account is gone but its cookie isn't: end that session.
            await http.SignOutAsync();
            return TypedResults.Json(
                new RejectionResponse(nameof(NotAuthenticated)),
                statusCode: StatusCodes.Status401Unauthorized
            );
        }

        return TypedResults.Ok(current);
    }
}
