using Aula.Api.Features.Admin;
using Aula.Api.Features.Auth;
using Aula.Api.Features.Enrollment;

namespace Aula.Api.Features;

/// <summary>
/// The API's route table: one line per area. A new slice is added to its area's module; its name,
/// summary and responses stay in the slice.
/// </summary>
public static class ApiEndpoints
{
    public static IEndpointRouteBuilder MapApiEndpoints(this IEndpointRouteBuilder app)
    {
        var api = app.MapGroup("/api");
        api.MapAuth();
        api.MapEnrollment();
        api.MapAdmin();

        return app;
    }
}
