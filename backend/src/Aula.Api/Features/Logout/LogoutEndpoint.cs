using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Http.HttpResults;

namespace Aula.Api.Features.Logout;

public static class LogoutEndpoint
{
    public static IEndpointRouteBuilder MapLogout(this IEndpointRouteBuilder app)
    {
        // Anonymous on purpose: signing out an expired session should still clear the cookie.
        // The cast matters: with only HttpContext it would bind as a RequestDelegate and drop the result.
        app.MapPost("/api/auth/logout", (Delegate)Handle)
            .WithName("Logout")
            .WithTags("Auth")
            .WithSummary("End the session")
            .AllowAnonymous();

        return app;
    }

    private static async Task<NoContent> Handle(HttpContext http)
    {
        await http.SignOutAsync();
        return TypedResults.NoContent();
    }
}
