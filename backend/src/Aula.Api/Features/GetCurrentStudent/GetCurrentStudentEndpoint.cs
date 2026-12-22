using System.Security.Claims;
using Aula.Api.Shared.Auth;
using Aula.Api.Shared.Http;
using Aula.Api.Shared.Persistence;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Aula.Api.Features.GetCurrentStudent;

public static class GetCurrentStudentEndpoint
{
    public static IEndpointRouteBuilder MapGetCurrentStudent(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/auth/me", Handle)
            .WithName("GetCurrentStudent")
            .WithTags("Auth")
            .WithSummary("The signed-in student")
            .RequireAuthorization()
            .Produces<RejectionResponse>(StatusCodes.Status401Unauthorized);

        return app;
    }

    private static async Task<
        Results<Ok<GetCurrentStudentResponse>, JsonHttpResult<RejectionResponse>>
    > Handle(ClaimsPrincipal user, AppDbContext db, HttpContext http, CancellationToken ct)
    {
        var studentId = user.GetStudentId();
        var student = await db
            .Students.AsNoTracking()
            .Where(s => s.Id == studentId)
            .Select(s => new GetCurrentStudentResponse(s.Id, s.Name, s.Email, s.CurrentSemester))
            .SingleOrDefaultAsync(ct);

        if (student is null)
        {
            // The account is gone but its cookie isn't: end that session.
            await http.SignOutAsync();
            return TypedResults.Json(
                new RejectionResponse(nameof(NotAuthenticated)),
                statusCode: StatusCodes.Status401Unauthorized
            );
        }

        return TypedResults.Ok(student);
    }
}
